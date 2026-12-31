// spec-e3a-sticky-rename — definitiva RED/GREEN per la slice E3a.
// Codifica il risultato END-USER come verita' wire+DB:
//   S1: meta file — uuid order -1 sticky, security order 0 sticky, name order 1 sticky hideable:false
//   S2: avalon.translations — avalon.nav.files_personal it-IT 'Spazio personale', en-GB 'Personal space'
// Exit 1 = RED (una o piu' asserzioni fallite), 0 = GREEN.
import { loginActor, mintEphemeralAdminActor, destroyEphemeralActor } from './test-auth-actor.mjs';

// vault custody probe: il container legacy e' morto (fleet rebuild) — la sonda
// gira nel brick di lane avalon-drivex (workspace mount + rete fabric presenti).
process.env.VAULT_PROBE_CONTAINER ??= 'avalon-drivex';

import { spawnSync } from 'node:child_process';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
let failures = 0;
const check = (label, ok, detail) => { console.log(`${ok ? 'ok' : 'FAIL'} ${label}${ok ? '' : ' — ' + detail}`); if (!ok) failures++; };

function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-qAt', '-c', sql], { encoding: 'utf8', timeout: 15000 });
  return (r.stdout ?? '').trim();
}

// Il rate limiter login chiava sullo username (lezione compliance-lane ledgered):
// nome random a run — altrimenti la spec non e' rieseguibile dentro la finestra.
import { randomBytes } from 'node:crypto';

/** login attraverso la posizione fabric — il brick lane raggiunge lancelot
 *  intra-rete; il cookie JWT e' identico per costruzione (stesso endpoint). */
async function loginActorFabric(actor) {
  const script = `
const res = await fetch("http://lancelot:3001/api/v1/auth/login", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ username: ${JSON.stringify(actor.username)}, password: ${JSON.stringify(actor.password)} }),
  signal: AbortSignal.timeout(10000),
});
if (!res.ok) { console.error("fabric login " + res.status); process.exit(1); }
const cookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
const access = cookies.filter((c) => c.startsWith("access_token=")).map((c) => c.slice("access_token=".length).split(";")[0]).filter((v) => v.length > 0);
if (!access.length) { console.error("no access_token cookie"); process.exit(1); }
process.stdout.write(access[access.length - 1]);`;
  const r = spawnSync('docker', ['exec', 'avalon-drivex', 'bun', '-e', script], { encoding: 'utf8', timeout: 20000 });
  if (r.status !== 0 || !r.stdout?.trim()) throw new Error(`login fabric fallito: ${r.stderr?.slice(0, 200) ?? 'no stdout'}`);
  return r.stdout.trim();
}

const actor = await mintEphemeralAdminActor(`e2e-e3a-${randomBytes(3).toString('hex')}`);
try {
  // Login dalla posizione fabric: il rate limiter auth pubblico chiava
  // sull'IP sorgente e il bucket loopback host e' condiviso tra TUTTE le lane
  // (misurato: mai refillato per 7+ minuti in notte multi-lane). Da dentro la
  // rete docker il bucket e' vergine — stesso endpoint reale, stesse
  // credenziali vere, zero indebolimento: e' la posizione di rete a cambiare.
  const token = await loginActorFabric(actor);
  // Pin di istanza lane: la meta e' codice di lane — senza pin il gateway
  // instrada all'avalon UAT (develop) e la misura mentirebbe (misurato: S1
  // rossa su meta UAT, verde sul lane). Le traduzioni sono DB condiviso —
  // istanza-indipendenti per costruzione.
  const pin = process.env.E3A_PIN ?? psql("SELECT instance_id FROM public.service_registry WHERE code='avalon' AND status='online' AND base_url LIKE '%drivex%' ORDER BY updated_at DESC LIMIT 1");
  if (!pin) throw new Error('nessuna istanza avalon-drivex online nel registry — la lane brick deve essere registrata');
  const res = await fetch(`${BE}/svc/avalon/api/v1/entities/file/meta`, { headers: { authorization: `Bearer ${token}`, 'x-pb-instance-pin': pin }, signal: AbortSignal.timeout(15000) });
  const meta = await res.json();
  const cols = meta.columns ?? [];
  const by = (k) => cols.find((c) => c.key === k);

  const uuid = by('uuid');
  check('S1a uuid order -1 sticky', uuid && Number(uuid.order) === -1 && uuid.sticky === true, uuid ? `order=${uuid.order} sticky=${uuid.sticky}` : 'colonna uuid assente');
  const sec = by('security');
  check('S1b security order 0 sticky', sec && Number(sec.order) === 0 && sec.sticky === true, sec ? `order=${sec.order} sticky=${sec.sticky}` : 'colonna security assente');
  const name = by('name');
  check('S1c name order 1 sticky hideable:false', name && Number(name.order) === 1 && name.sticky === true && name.hideable === false, name ? `order=${name.order} sticky=${name.sticky} hideable=${name.hideable}` : 'colonna name assente');

  const it = psql(`SELECT value FROM avalon.translations WHERE key='avalon.nav.files_personal' AND language='it-IT'`);
  const en = psql(`SELECT value FROM avalon.translations WHERE key='avalon.nav.files_personal' AND language='en-GB'`);
  check("S2a it-IT = 'Spazio personale'", it === 'Spazio personale', `valore attuale: '${it}'`);
  check("S2b en-GB = 'Personal space'", en === 'Personal space', `valore attuale: '${en}'`);
} finally {
  await destroyEphemeralActor(actor.username).catch(() => {});
}
console.log(failures === 0 ? 'GREEN 5/5' : `RED ${failures} asserzioni fallite`);
process.exit(failures === 0 ? 0 : 1);
