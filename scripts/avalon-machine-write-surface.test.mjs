/**
 * avalon-machine-write-surface — la definizione eseguibile di "un brick deposita
 * file nel proprio disco autogestito e nessun utente può toccarlo" (T2 della
 * campagna document-generation).
 *
 * END-USER TRUTH under test (mai meccanismo):
 *   A — il brick Blaise deposita un file vero nel suo disco firmando con la
 *       propria identità di servizio, il file attraversa la pipeline di scan
 *       reale (antivirus acceso), e il brick lo rilegge byte-per-byte identico.
 *   B — un utente — anche admin — che sonda l'oggetto o il disco del brick
 *       riceve un diniego existence-hiding identico al non-esistente: non può
 *       nemmeno imparare che il disco esiste.
 *   C — l'enforcement macchina è fisico: il chiamante non può nominare il disco
 *       di un altro (injection respinta), un altro servizio scrive solo nel
 *       proprio disco e non legge quello altrui, traffico non firmato muretto 401.
 *
 * Binding evidence: ai-plans/arch-compliance-center-document-generation.md
 * sezione "T2 — CENSUS-CLOSURE write-surface avalon per brick" — provenance
 * machinery esistente (internalFetch/signInternalRequest/verifyInternalRequest),
 * bytepath ticketed esistente, muro verifyAuthGatewayResolved su traffico senza
 * utente, existence-hiding ratificato in bytepath.ts:573-575.
 *
 * Run: node --test scripts/avalon-machine-write-surface.test.mjs  (real stack required)
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync, spawnSync } from 'node:child_process';
import { randomBytes, createHash } from 'node:crypto';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE = 'http://localhost:3001';
const AVALON_MESH = 'http://primebrick-avalon-dev:3009';
const BLAISE_CONTAINER = 'primebrick-blaise-dev';
// Path relativo: il WorkingDir del container E' la directory del servizio —
// cosi' niente path-mangling MSYS ne' quoting shell (argv array sempre).
const PROBE = 'scripts/fabric-bytepath-probe.mjs';

const psql = (sql) =>
  execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(label, predicate, budgetMs, pollMs = 3000) {
  const start = Date.now();
  for (;;) {
    const value = await predicate();
    if (value) return value;
    if (Date.now() - start > budgetMs) throw new Error(`TIMEOUT waiting for ${label} after ${budgetMs}ms`);
    await sleep(pollMs);
  }
}

/** Esegue il probe firmato dentro il container blaise — posizione di rete reale,
 *  key material reale, identità di firma selezionata dagli args. */
/** Esegue un batch di operazioni firmate dentro il container blaise — un solo
 *  bootstrap vault (il costo virtiofs si paga una volta), N operazioni.
 *  Ritorna [{ status, json, text }] allineato con ops. */
function fabricProbe(ops) {
  const result = spawnSync('docker', ['exec', '-i', BLAISE_CONTAINER, 'bun', PROBE, JSON.stringify({ ops })], {
    encoding: 'utf8',
    timeout: 90000,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error) throw new Error(`fabricProbe spawn failed: ${result.error.message}`);
  if (result.status !== 0) {
    throw new Error(`fabricProbe exit ${result.status}: ${(result.stderr ?? '').slice(0, 300)}`);
  }
  const arr = JSON.parse((result.stdout ?? '').trim());
  return arr.map((r) => {
    let json = null;
    try { json = JSON.parse(r.body); } catch { /* binary/non-json */ }
    return { status: r.status, json, text: r.body };
  });
}

async function apiJson(token, method, path, body) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  let payload;
  if (body !== undefined) {
    payload = JSON.stringify(body);
    headers['content-type'] = 'application/json';
  }
  const res = await fetch(`${BE}${path}`, { method, headers, body: payload, signal: AbortSignal.timeout(30000) });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}

// Il contenuto depositato: un sorgente template typst-shaped — il tipo di file
// che Blaise depositerà davvero al boot (T3), mai un blob inventato.
const RUN = randomBytes(4).toString('hex');
const OBJECT_KEY = `templates/spec-probe-${RUN}.typ`;
const CONTENT = `#let tenant = sys.inputs.at("tenant", default: "primebrick")\n#align(center)[= Registro trattamenti — #tenant]\n\nProbe ${RUN}\n`;
const BYTES = Buffer.from(CONTENT, 'utf8');
const SHA256 = createHash('sha256').update(BYTES).digest('hex');

let objectUuid = null;

test('A1 — machine_upload_init come blaise: 200 con ticket emesso', async () => {
  const [r] = fabricProbe([{
    op: 'init-upload', service: 'blaise', base: AVALON_MESH,
    key: OBJECT_KEY, mime: 'text/x-typst', size_bytes: BYTES.length,
  }]);
  assert.equal(r.status, 200, `init-upload status ${r.status}: ${r.text.slice(0, 200)}`);
  assert.ok(r.json?.ticket, 'ticket presente nella risposta');
  assert.ok(r.json?.upload_url, 'upload_url presente nella risposta');
});

test('A2 — upload bytes firmato: object committato, pipeline scan innescata', async () => {
  const [init, put] = fabricProbe([
    { op: 'init-upload', service: 'blaise', base: AVALON_MESH, key: OBJECT_KEY, mime: 'text/x-typst', size_bytes: BYTES.length },
    { op: 'put-bytes', service: 'blaise', base: AVALON_MESH, ticket_from: 0, hex: BYTES.toString('hex') },
  ]);
  assert.equal(init.status, 200, `init-upload status ${init.status}: ${init.text.slice(0, 200)}`);
  assert.equal(put.status, 200, `put-bytes status ${put.status}: ${put.text.slice(0, 200)}`);
  assert.ok(put.json?.object_uuid, 'object_uuid nella risposta');
  objectUuid = put.json.object_uuid;
});

test('A3 — il file attraversa la pipeline scan reale fino a scan_state clean', async () => {
  assert.ok(objectUuid, 'A2 deve aver prodotto object_uuid');
  const state = await waitFor('scan_state clean', () => {
    const row = psql(`select v.scan_state from avalon.object_versions v join avalon.objects o on o.uuid = v.object_uuid where o.uuid = '${objectUuid}' order by v.version_seq desc limit 1`);
    return row === 'clean' ? row : null;
  }, 180000, 5000);
  assert.equal(state, 'clean');
});

test('A4 — il brick rilegge il file byte-exact attraverso machine_download', async () => {
  assert.ok(objectUuid, 'A2 deve aver prodotto object_uuid');
  const [init, dl] = fabricProbe([
    { op: 'init-download', service: 'blaise', base: AVALON_MESH, object_uuid: objectUuid },
    { op: 'download', service: 'blaise', base: AVALON_MESH, ticket_from: 0 },
  ]);
  assert.equal(init.status, 200, `init-download status ${init.status}: ${init.text.slice(0, 200)}`);
  assert.ok(init.json?.download_url || init.json?.ticket, 'download ticket emesso');
  assert.equal(dl.status, 200, `download status ${dl.status}`);
  const got = Buffer.from(dl.text, 'base64');
  assert.equal(createHash('sha256').update(got).digest('hex'), SHA256, 'bytes riletti non identici a quelli depositati');
});

test('A5 — witness DB: il disco protected-blaise è nato autogestito e il file ci vive dentro', async () => {
  assert.ok(objectUuid, 'A2 deve aver prodotto object_uuid');
  const ns = psql(`select code || '|' || coalesce(owning_module,'<null>') || '|' || coalesce(owner_user_uuid::text,'<null>') || '|' || visibility from avalon.namespaces where uuid = (select namespace_uuid from avalon.objects where uuid = '${objectUuid}')`);
  const [code, owningModule, owner, visibility] = ns.split('|');
  assert.equal(code, 'protected-blaise', `namespace code inatteso: ${code}`);
  assert.equal(owningModule, 'blaise', 'owning_module deve essere il brick proprietario');
  assert.equal(owner, '<null>', 'un disco del brick non ha mai un utente proprietario');
  assert.equal(visibility, 'private');
  const key = psql(`select key from avalon.objects where uuid = '${objectUuid}'`);
  assert.equal(key, OBJECT_KEY);
});

test('A6 — witness attore: scrittura macchina senza owner umano, attribuibile a blaise via catena ticket', async () => {
  assert.ok(objectUuid, 'A2 deve aver prodotto object_uuid');
  // L'oggetto nasce senza proprietario umano — la dottrina bytepath stessa
  // ("a machine upload has no human owner", actions-route.ts): una scrittura
  // macchina si riconosce come tale, mai confondibile con quella di un utente.
  const owner = psql(`select coalesce(owner_user_uuid::text,'<null>') from avalon.objects where uuid = '${objectUuid}'`);
  assert.equal(owner, '<null>', 'una scrittura macchina non porta mai un utente proprietario');
  // L'attribuzione compliance-grade vive nella catena del ticket: il ticket di
  // upload consumato persiste (use_count) e il suo created_by E' l'attore del
  // mint — service:blaise, verificato nel dev vivo. L'enforcement strutturale
  // (solo blaise scrive in protected-blaise) la rende mai ambigua.
  const ticket = psql(`select created_by from avalon.access_tickets where operation = 'upload' and upload_key = '${OBJECT_KEY}' and use_count >= 1 order by created_at desc limit 1`);
  assert.equal(ticket, 'service:blaise', `il ticket di upload deve attribuire la scrittura a service:blaise, trovato: ${ticket}`);
});

test('B1 — un utente anche admin che sonda l\u2019oggetto riceve diniego existence-hiding', async () => {
  assert.ok(objectUuid, 'A2 deve aver prodotto object_uuid');
  const actor = await mintEphemeralAdminActor();
  try {
    const token = await loginActor(actor);
    const probe = await apiJson(token, 'POST', '/svc/avalon/api/v1/actions/create_presigned_download_url', { object_uuid: objectUuid });
    assert.equal(probe.status, 404, `utente admin deve ricevere 404 existence-hiding, ottenuto ${probe.status}: ${probe.text.slice(0, 150)}`);
    assert.equal(probe.json?.internal_code ?? probe.json?.error?.internal_code, 'OBJECT_NOT_FOUND');
  } finally {
    await destroyEphemeralActor(actor);
  }
});

test('B2 — un utente non può scrivere nel disco del brick nemmeno nominandolo', async () => {
  const nsUuid = psql(`select uuid from avalon.namespaces where code = 'protected-blaise'`);
  assert.ok(nsUuid, 'il namespace protected-blaise deve esistere (creato dalla fase A)');
  const actor = await mintEphemeralAdminActor();
  try {
    const token = await loginActor(actor);
    const probe = await apiJson(token, 'POST', '/svc/avalon/api/v1/actions/create_presigned_upload_url', {
      namespace_uuid: nsUuid.trim(),
      key: 'templates/attack.typ',
      mime: 'text/plain',
      size_bytes: 10,
    });
    assert.equal(probe.status, 404, `scrittura utente nel disco brick deve essere 404 existence-hiding, ottenuto ${probe.status}: ${probe.text.slice(0, 150)}`);
  } finally {
    await destroyEphemeralActor(actor);
  }
});

test('C1 — injection di namespace_uuid estraneo nella machine surface: respinta', async () => {
  const [r] = fabricProbe([{
    op: 'init-upload', service: 'blaise', base: AVALON_MESH,
    key: 'templates/injection.typ', mime: 'text/plain', size_bytes: 5,
    extra: { namespace_uuid: randomBytes(16).toString('hex') },
  }]);
  assert.ok(r.status >= 400 && r.status < 500, `injection di namespace deve essere respinta 4xx, ottenuto ${r.status}: ${r.text.slice(0, 150)}`);
});

test('C2 — un altro servizio scrive solo nel proprio disco e non legge quello di blaise', async () => {
  assert.ok(objectUuid, 'A2 deve aver prodotto object_uuid');
  const [deposit, put, crossRead] = fabricProbe([
    { op: 'init-upload', service: 'herald', base: AVALON_MESH, key: 'templates/herald-probe.typ', mime: 'text/x-typst', size_bytes: BYTES.length },
    { op: 'put-bytes', service: 'herald', base: AVALON_MESH, ticket_from: 0, hex: BYTES.toString('hex') },
    { op: 'init-download', service: 'herald', base: AVALON_MESH, object_uuid: objectUuid },
  ]);
  assert.equal(deposit.status, 200, `herald deve poter depositare nel proprio disco: ${deposit.status}`);
  assert.equal(put.status, 200, `put-bytes herald status ${put.status}: ${put.text.slice(0, 200)}`);
  const heraldNs = psql(`select n.code from avalon.namespaces n join avalon.objects o on o.namespace_uuid = n.uuid where o.uuid = '${put.json.object_uuid}'`);
  assert.equal(heraldNs, 'protected-herald', `herald deve scrivere in protected-herald, trovato: ${heraldNs}`);
  assert.equal(crossRead.status, 404, `herald che legge l'oggetto di blaise deve ricevere 404 existence-hiding, ottenuto ${crossRead.status}`);
});

test('C3 — traffico non firmato verso la machine surface: muro 401 al transport edge', async () => {
  const [r] = fabricProbe([{ op: 'raw-unsigned', url: `${AVALON_MESH}/api/v1/actions/machine_upload_init`, method: 'POST' }]);
  assert.equal(r.status, 401, `unsigned deve essere 401, ottenuto ${r.status}`);
  assert.match(r.text, /AUTH_SIGNATURE_MISSING/, 'il diniego deve essere il muro provenance del transport edge');
});
