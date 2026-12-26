// bedivere-p7-vpat-pipeline.test.mjs — P7 spec: la pipeline viva del VPAT.
//
// Ratifiche utente 2026-12-26 (DECISIONS.md, due righe): scanner = codice di
// test nella machinery E2E, MAI microservizio; coverage census VERITIERO
// obbligatorio — verbatim: "deve stare in piedi, dobbiamo avere il census
// della coverage, dire siamo compliant 100% su queste 3 pagine e non ne hai
// testate 100".
//
// END-USER TRUTH under test (mai meccanismo):
//   M1 — COVERAGE CENSUS VERITIERA: la scansione produce un censimento in cui
//        total = tested + untested, il denominatore è reale (>= 30 pagine),
//        ogni pagina non testata porta il motivo, ogni pagina testata porta
//        risultati axe per-pagina, l'attore di misura è dichiarato.
//   M2 — INTAKE GATE: il deposito scan risponde 401 senza auth, 403 senza
//        grant esplicito, 2xx col grant — mai aperto, mai silenzioso.
//   M3 — RENDER+CUSTODIA AUTOMATICA: dopo il deposito nasce l'artifact VPAT
//        in archivio — riga compliance_artifact con byte_size reale e sha256,
//        template vpat, senza intervento umano intermedio.
//   M4 — DOWNLOAD BYTE-EXACT: l'operatore col grant scarica il PDF VPAT —
//        header %PDF valido, sha256 identico alla custodia.
//   M5 — LA VERITÀ COVERAGE ENTRA NEL DOCUMENTO: il payload della generazione
//        porta i totali coverage identici alla scansione — il documento non
//        può nascere senza il suo denominatore. (La verifica visiva del
//        contenuto è prova del 9, come P5.)
//
// Binding evidence: ai-plans/arch-compliance-center-document-generation.md
// sezione "P7 — CENSUS CLOSURE dettagli + design consolidato".
//
// Run: bun test scripts/bedivere-p7-vpat-pipeline.test.mjs  (real stack required)

import assert from 'node:assert/strict';
import { test, beforeAll, afterAll } from 'bun:test';
import { execSync, spawnSync } from 'node:child_process';
import { randomBytes, createHash } from 'node:crypto';
import { readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mintEphemeralUserActor, mintEphemeralAdminActor, loginActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001'; // vedi test-auth-actor.mjs — IPv6 flake
const FE_REPO = process.env.FE_REPO ?? 'D:/git/primebrick/_lanes/compliance/primebrick-fe-v3';
// Il census deve misurare l'albero SERVITO dal dev server — in dev il checkout
// macchina, mai il branch di corsia (sono identici solo dopo il merge).
const SERVED_ROUTES = process.env.SERVED_ROUTES_ROOT ?? 'D:/git/primebrick/primebrick-fe-v3/src/routes';
const SCAN_SCRIPT = join(FE_REPO, 'scripts', 'vpat-scan.mjs');
const SCAN_OUT = join(tmpdir(), `p7-vpat-scan-${process.pid}.json`);

const SCAN_DEPOSIT_PATH = '/svc/bedivere/api/v1/actions/compliance_vpat_scan_deposit';
// Category-2 service-action verb (ratificato 2026-12-26): il deposito è una
// ACTION della machina di misura, mai un create umano sulla riga di custodia —
// precedenti herald.send.email / avalon.upload.
const DEPOSIT_PERMISSION = 'bedivere.deposit_scan';

const psql = (sql) =>
  execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(label, predicate, budgetMs, pollMs = 4000) {
  const start = Date.now();
  for (;;) {
    const value = await predicate();
    if (value) return value;
    if (Date.now() - start > budgetMs) throw new Error(`TIMEOUT waiting for ${label} after ${budgetMs}ms`);
    await sleep(pollMs);
  }
}

async function apiRaw(token, method, path, body) {
  const attempt = () =>
    fetch(`${BE_BASE}${path}`, {
      method,
      headers: {
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(path.startsWith('/svc/bedivere') && state.bediverePin ? { 'x-pb-instance-pin': state.bediverePin } : {}),
        'content-type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  let res;
  try {
    res = await attempt();
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    res = await attempt();
  }
  const buf = Buffer.from(await res.arrayBuffer());
  let json = null;
  try { json = JSON.parse(buf.toString('utf8')); } catch { /* binary/non-json — status+bytes are the truth */ }
  return { status: res.status, json, bytes: buf, contentType: res.headers.get('content-type') ?? '' };
}

const state = {};

beforeAll(async () => {
  // dev-topology pin: due istanze bedivere convivono in dev (security lane +
  // compliance lane) e il gateway round-robina — la spec misura la verita del
  // prodotto pinnando l'istanza compliance (x-pb-instance-pin e la test door
  // della piattaforma: pin sconosciuto = 502 esplicito, mai false green).
  // Risoluzione identica alla spec P6 verde.
  state.bediverePin = psql(`select instance_id from public.service_registry where code = 'bedivere' and base_url like '%:${process.env.BEDIVERE_COMPLIANCE_PORT ?? '3012'}' and status = 'online' limit 1`);
  assert.ok(state.bediverePin.length > 4, 'istanza bedivere compliance online risolta per il pin');

  // Actors: operator (granted deposit+read), intruder (no grants).
  const opName = `e2e-p7-op-${randomBytes(3).toString('hex')}`;
  const intrName = `e2e-p7-intr-${randomBytes(3).toString('hex')}`;
  // L'operatore è un ADMIN effimero: la scansione deve misurare le pagine come
  // le vede un attore pienamente abilitato — il census nav di /api/v1/modules è
  // access-filtered per costruzione e gli access.* wildcards vivono nel ruolo
  // administrators (lezione smoke-scan 2026-12-26: con l'attore non-admin il
  // census moduli tornava vuoto e la copertura misurava un prodotto ridotto).
  const op = await mintEphemeralAdminActor(opName);
  const intr = await mintEphemeralUserActor(intrName);
  // Grants in ONE call (harness replace-semantics lesson — never two calls)
  // BEFORE the login: il JWT porta i ruoli al momento dell'emissione —
  // garantire dopo il login rende il token cieco al grant (lezione P6:
  // li la spec ri-loggava; qui l'ordine nasce corretto).
  await grantFieldsecurity(opName, [
    DEPOSIT_PERMISSION,
    'bedivere.compliance_artifact.read.all',
    'bedivere.compliance_artifact.read.single',
  ]);
  const loginOp = await loginActor(op);
  const loginIntr = await loginActor(intr);
  const uuidOf = (name) => psql(`select uuid from public.user_profiles where idp_username = '${name}'`);
  state.op = { ...op, username: opName, uuid: uuidOf(opName), token: loginOp.token ?? loginOp };
  state.intruder = { ...intr, username: intrName, uuid: uuidOf(intrName), token: loginIntr.token ?? loginIntr };

  // M1 setup — run the scan suite ONCE (minutes-class, real fleet, real
  // browser). The scan authenticates itself with the operator's credentials —
  // scan actor = deposit actor = the measurement identity the document declares.
  if (existsSync(SCAN_OUT)) rmSync(SCAN_OUT);
  const scanRun = spawnSync('node', [
    SCAN_SCRIPT, '--out', SCAN_OUT, '--base-url', 'http://localhost:5173',
    '--username', opName, '--password', op.password,
    '--routes-root', SERVED_ROUTES,
  ], {
    encoding: 'utf8',
    timeout: 30 * 60 * 1000,
    cwd: FE_REPO,
  });
  state.scanExit = scanRun.status;
  state.scanStderr = (scanRun.stderr ?? '').slice(-2000);
  state.scanStdout = (scanRun.stdout ?? '').slice(-2000);
  if (existsSync(SCAN_OUT)) {
    state.scan = JSON.parse(readFileSync(SCAN_OUT, 'utf8'));
  }
}, 30 * 60 * 1000);

afterAll(async () => {
  try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  try { if (state.op) await destroyEphemeralActor(state.op); } catch { /* best effort */ }
  try { if (state.intruder) await destroyEphemeralActor(state.intruder); } catch { /* best effort */ }
  try { if (existsSync(SCAN_OUT)) rmSync(SCAN_OUT); } catch { /* best effort */ }
}, 120000);

test('M1 — coverage census veritiera nella scansione', () => {
  assert.equal(state.scanExit, 0, `scan suite esce verde — stderr: ${state.scanStderr.slice(-400)}`);
  assert.ok(state.scan, 'scan JSON prodotto');
  const cov = state.scan.coverage;
  assert.ok(cov, 'coverage presente');
  assert.ok(cov.total_pages >= 30, `denominatore reale >= 30 pagine (misurato ${cov.total_pages}) — mai il gioco delle 3 pagine`);
  assert.equal(cov.tested_pages + cov.untested_pages, cov.total_pages, 'total = tested + untested — la somma è la copertura onesta');
  assert.ok(cov.tested_pages > 0, 'almeno una pagina testata');
  assert.ok(Array.isArray(cov.pages) && cov.pages.length === cov.total_pages, 'una riga per pagina censita');
  for (const page of cov.pages.filter((p) => p.status === 'untested')) {
    assert.ok(typeof page.untested_reason === 'string' && page.untested_reason.length > 3, `pagina non testata ${page.route} porta il motivo — mai omissione silenziosa`);
  }
  const testedRows = cov.pages.filter((p) => p.status === 'tested');
  assert.ok(testedRows.length >= 10, 'superficie testata sostanziale (>= 10 pagine)');
  for (const page of testedRows) {
    assert.ok(typeof page.violations === 'number' && typeof page.passes === 'number', `pagina ${page.route} porta risultati axe per-pagina`);
  }
  assert.ok(state.scan.actor?.username, 'attore di misura dichiarato nel documento di scansione');
  assert.ok(state.scan.measured_at, 'istante di misura presente');
});

test('M2 — intake gate: 401 senza auth, 403 senza grant, 2xx col grant', async () => {
  assert.ok(state.scan, 'scan disponibile dal setup M1');
  const depositBody = { scan: state.scan };

  const noAuth = await apiRaw(null, 'POST', SCAN_DEPOSIT_PATH, depositBody);
  assert.equal(noAuth.status, 401, `senza auth è 401 (misurato ${noAuth.status})`);

  const noGrant = await apiRaw(state.intruder.token, 'POST', SCAN_DEPOSIT_PATH, depositBody);
  assert.equal(noGrant.status, 403, `senza grant è 403 (misurato ${noGrant.status})`);

  const granted = await apiRaw(state.op.token, 'POST', SCAN_DEPOSIT_PATH, depositBody);
  assert.ok(granted.status === 200 || granted.status === 202, `col grant è 2xx (misurato ${granted.status}) — body: ${JSON.stringify(granted.json)?.slice(0, 200)}`);
  state.depositResponse = granted.json;
});

test('M3 — render+custodia automatica: artifact VPAT in archivio', async () => {
  // Correlazione per-attore, MAI per-recency: l'operatore è minted fresco a
  // ogni run, quindi una riga col suo requester_user_uuid è DI QUESTO run —
  // la lezione del primo giro (2026-12-26): query per-recency passavano
  // vacuamente sull'artifact dello smoke manuale stantio. Falso verde = bug
  // della spec, non del prodotto.
  const row = await waitFor(
    'artifact vpat in compliance_artifact per QUESTO attore',
    () => {
      const r = psql(`select uuid || '|' || coalesce(bytes::text,'') || '|' || coalesce(document_class,'') || '|' || coalesce(template_code,'') from bedivere.compliance_artifacts where template_code = 'vpat' and requester_user_uuid = '${state.op.uuid}' order by generated_at desc limit 1`);
      return r.length > 5 ? r : null;
    },
    420000,
  );
  const [uuid, byteSize, documentKind, templateCode] = row.split('|');
  assert.ok(Number(byteSize) > 5000, `byte_size reale (${byteSize}) — un VPAT 86 criteri non è mai un filetto`);
  state.artifactUuid = uuid;
  state.artifactByteSize = Number(byteSize);
  const sha = psql(`select sha256 from bedivere.compliance_artifacts where uuid = '${uuid}'`);
  assert.match(sha, /^[0-9a-f]{64}$/, 'sha256 custodia presente');
  state.custodySha = sha;
});

test('M4 — download byte-exact del PDF VPAT', async () => {
  assert.ok(state.artifactUuid, 'artifact da M3');
  const res = await apiRaw(state.op.token, 'POST', `/svc/bedivere/api/v1/actions/compliance_artifact_download`, { uuid: state.artifactUuid });
  assert.equal(res.status, 200, `download 200 (misurato ${res.status})`);
  assert.ok(res.bytes.length > 5000, 'bytes reali scaricati');
  assert.equal(res.bytes.subarray(0, 5).toString('latin1'), '%PDF-', 'header PDF valido');
  const sha = createHash('sha256').update(res.bytes).digest('hex');
  assert.equal(sha, state.custodySha, 'sha256 download == sha256 custodia — byte-exact');

  const intruder = await apiRaw(state.intruder.token, 'POST', `/svc/bedivere/api/v1/actions/compliance_artifact_download`, { uuid: state.artifactUuid });
  assert.equal(intruder.status, 403, 'intruso 403 anche sul VPAT');
});

test('M5 — la verità coverage entra nella generazione', () => {
  assert.ok(state.scan, 'scan dal setup');
  // Stessa correlazione per-attore di M3 — la riga deve essere di QUESTO run.
  const row = psql(`select gr.payload::text from blaise.generation_requests gr join blaise.document_templates dt on dt.uuid = gr.template_uuid where dt.code = 'vpat' and gr.requester_user_uuid = '${state.op.uuid}' order by gr.created_at desc limit 1`);
  assert.ok(row.length > 50, 'generation request vpat persistita');
  const payload = JSON.parse(row);
  const scanInPayload = payload.scan ?? payload;
  assert.ok(scanInPayload.coverage, 'coverage presente nel payload di generazione');
  assert.equal(scanInPayload.coverage.total_pages, state.scan.coverage.total_pages, 'il denominatore nel documento è quello della scansione — mai droppato');
  assert.equal(scanInPayload.coverage.tested_pages, state.scan.coverage.tested_pages, 'tested identico');
  assert.equal(scanInPayload.coverage.untested_pages, state.scan.coverage.untested_pages, 'untested identico');
});
