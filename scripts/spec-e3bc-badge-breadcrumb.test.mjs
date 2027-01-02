// spec-e3bc-badge-breadcrumb — definitiva RED/GREEN per la slice E3b+E3c.
// Codifica il risultato END-USER come verita' wire:
//   W1: meta file colonna security — type 'badge', order 0, sticky, hideable:false,
//       header_label_hidden:true, icon 'shield', badge values icon-only (icona
//       presente, nessuna label_key) — la convergenza nella macchina canonica
//   W2: scan_state badge — label_key E icona presenti (la forma completa pill+icona)
//   W3: righe files_list — il campo security e' servito e rispecchia scan_state
// Exit 1 = RED, 0 = GREEN.

process.env.VAULT_PROBE_CONTAINER ??= 'avalon-drivex';

import { spawnSync } from 'node:child_process';

let failures = 0;
const check = (label, ok, detail) => { console.log(`${ok ? 'ok' : 'FAIL'} ${label}${ok ? '' : ' — ' + detail}`); if (!ok) failures++; };

function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-qAt', '-c', sql], { encoding: 'utf8', timeout: 15000 });
  return (r.stdout ?? '').trim();
}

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

// Login come admin reale (dev-seed): i file personali sono owner-scoped e un
// attore effimero avrebbe il drive vuoto — la misura W3 richiede le 30 righe
// seedate di Prime Admin. Precedente: seed-prime-admin-files.mjs.
const token = await loginActorFabric({ username: 'admin', password: 'admin' });
{
  const pin = process.env.E3BC_PIN ?? psql("SELECT instance_id FROM public.service_registry WHERE code='avalon' AND status='online' AND base_url LIKE '%drivex%' ORDER BY updated_at DESC LIMIT 1");
  if (!pin) throw new Error('nessuna istanza avalon-drivex online nel registry');

  const headers = { cookie: `access_token=${token}`, 'x-pb-instance-pin': pin };

  // ── W1+W2: la meta servita dall'istanza di LANE ──────────────────────
  const metaRes = await fetch('http://localhost:3001/svc/avalon/api/v1/entities/file/meta', { headers, signal: AbortSignal.timeout(10000) });
  if (!metaRes.ok) throw new Error(`meta file ${metaRes.status}`);
  const meta = await metaRes.json();
  const columns = meta.columns ?? meta.meta?.columns ?? [];
  const security = columns.find((c) => c.key === 'security');
  check('W1a security type badge (convergenza, mai security_icon)', security?.type === 'badge', `type=${security?.type}`);
  check('W1b security order 0 sticky hideable:false', security?.order === 0 && security?.sticky === true && security?.hideable === false, `order=${security?.order} sticky=${security?.sticky} hideable=${security?.hideable}`);
  // wave B3 (ordine verbatim utente 2027-01-02): "Non serve icone nell'header!
  // non l'ho mai chiesta!" — il glyph decorativo muore nella meta: la colonna
  // icon-only e' un badge stretto, l'header e' aria pura. header_label_hidden
  // resta (caption soppressa, sr-only per a11y); icon NON deve piu' esistere.
  check('W1c security header_label_hidden:true e NESSUNA icona header (wave B3)', security?.header_label_hidden === true && security?.icon === undefined, `hidden=${security?.header_label_hidden} icon=${security?.icon}`);
  const secValues = security?.badge?.values ?? {};
  const secEntry = secValues.clean;
  check('W1d badge security icon-only: icona presente, nessuna label', !!secEntry?.icon && !secEntry?.label_key && !secEntry?.label_text, `clean=${JSON.stringify(secEntry)}`);
  const allIconOnly = Object.values(secValues).length > 0 && Object.values(secValues).every((v) => v.icon && !v.label_key);
  check('W1e tutti i valori security sono icon-only', allIconOnly, JSON.stringify(secValues).slice(0, 120));

  const scanState = columns.find((c) => c.key === 'scan_state');
  const scanEntry = scanState?.badge?.values?.clean;
  check('W2 scan_state forma completa: label_key E icona nella pill', !!scanEntry?.label_key && !!scanEntry?.icon, `clean=${JSON.stringify(scanEntry)}`);

  // ── W3: le righe servono security = scan_state ───────────────────────
  const listRes = await fetch('http://localhost:3001/svc/avalon/api/v1/actions/files_list', {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ prefix: '' }),
    signal: AbortSignal.timeout(10000),
  });
  if (!listRes.ok) throw new Error(`files_list ${listRes.status}`);
  const list = await listRes.json();
  const rows = list.rows ?? [];
  const withScan = rows.filter((r) => r.scan_state);
  check('W3a righe presenti per la misura', withScan.length > 0, `rows=${rows.length}`);
  const mirrorOk = withScan.length > 0 && withScan.every((r) => r.security === r.scan_state);
  check('W3b security servito e mirror di scan_state su tutte le righe', mirrorOk, withScan.length ? `security=${withScan[0].security} scan_state=${withScan[0].scan_state}` : 'nessuna riga');
}

if (failures > 0) { console.log(`RED — ${failures} asserzioni fallite`); process.exit(1); }
console.log('GREEN — tutte le asserzioni passano');
