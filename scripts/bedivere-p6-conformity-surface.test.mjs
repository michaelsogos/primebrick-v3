// bedivere-p6-conformity-surface.test.mjs — P6 spec: la superficie conformita
// e la doppia custodia dei documenti compliance-class.
//
// Ratifiche utente 2026-12-26 (verbatim): "D1-A / D2-A" — bedivere e la casa
// della conformita; i documenti compliance-class hanno DOPPIA custodia: copia
// utente in Downloads (invariata) + copia archivio nel drive protetto del
// brick compliance con postura retention-infinita.
//
// END-USER TRUTH under test (mai meccanismo):
//   M1 — DOPPIA CUSTODIA FELICE: generando il registro GDPR la copia utente
//        resta in Downloads com'e sempre stato E nasce la copia archivio:
//        riga compliance_artifacts in bedivere con metadati veri + bytes in
//        protected-bedivere su avalon.
//   M2 — ARCHIVIO LEGGIBILE: l'operatore SENZA grant prende 403; col grant
//        esplicito legge la lista artifact via entity API. Mai bypass.
//   M3 — DOWNLOAD AUTENTICATO: l'operatore col grant scarica i bytes PDF
//        identici (sha256); senza auth 401, senza grant 403, uuid ignoto
//        404 existence-hiding. MAI bearer/anonymous.
//   M4 — LE FONTI DELLA PAGINA SONO VERITA LEGGIBILE: la proiezione
//        service_registry e le security_anomaly rispondono via entity API
//        col grant — la superficie compone da entity API standard, zero
//        numeri inventati.
//   M5 — NAV SERVITA: il registry porta la leaf conformity di bedivere a
//        /system/bedivere/conformity — la FE deriva il rendering da li.
//   M6 — CUSTODY FAILURE LOUD: artifact oversize ⇒ generation_log porta
//        custody_state='failed' — visibile, mai silenzio.
//   M7 — DOCUMENTI ORDINARI INTOCCATI: document_class null ⇒ zero artifact,
//        custody_state null — la doppia custodia e solo compliance-class.
//
// Binding evidence: ai-plans/arch-compliance-center-document-generation.md
// sezione "P6 — CENSUS CLOSURE pre-spec" — contratto definitivo con ricevute.
//
// Run: bun test scripts/bedivere-p6-conformity-surface.test.mjs  (real stack required)

import assert from 'node:assert/strict';
import { test, beforeAll, afterAll } from 'bun:test';
import { execSync, spawnSync } from 'node:child_process';
import { randomBytes, createHash } from 'node:crypto';
import { mintEphemeralUserActor, loginActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const BLAISE_CONTAINER = 'primebrick-blaise-dev';
const GENERATE_SUBJECT = 'blaise.generate.document';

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

function fabricPublish(subject, payload) {
  const result = spawnSync('docker', ['exec', '-i', BLAISE_CONTAINER, 'bun', 'scripts/fabric-publish.mjs', subject, 'durable', JSON.stringify(payload)], {
    encoding: 'utf8',
    timeout: 60000,
  });
  if (result.status !== 0) throw new Error(`fabricPublish failed: ${(result.stderr ?? '').slice(0, 300)}`);
  return (result.stdout ?? '').trim();
}

const userUuid = (name) => psql(`select uuid from public.user_profiles where idp_username = '${name}'`);

function triggerGeneration(marker, requesterUuid) {
  fabricPublish(GENERATE_SUBJECT, {
    template_code: 'gdpr-registry',
    payload: { tenant_name: 'P6 ' + marker, generated_by: 'p6-spec' },
    requester_user_uuid: requesterUuid,
  });
}

const requestRow = (marker) =>
  psql(`select uuid || '|' || status from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`);

const logRowFor = (reqUuid, cols) =>
  psql(`select ${cols} from blaise.generation_logs where request_uuid = '${reqUuid}' order by created_at desc limit 1`);

const state = {};

beforeAll(async () => {
  const opName = `e2e-p6-op-${randomBytes(3).toString('hex')}`;
  const intruderName = `e2e-p6-intr-${randomBytes(3).toString('hex')}`;
  const op = await mintEphemeralUserActor(opName);
  const intruder = await mintEphemeralUserActor(intruderName);
  const loginOp = await loginActor(op);
  const loginIntr = await loginActor(intruder);
  state.op = { ...op, username: opName, uuid: userUuid(opName), token: loginOp.token ?? loginOp };
  state.intruder = { ...intruder, username: intruderName, uuid: userUuid(intruderName), token: loginIntr.token ?? loginIntr };
  assert.ok(state.op.uuid.length > 10, 'uuid operatore risolto');

  // dev-topology pin: due istanze bedivere convivono in dev (security lane +
  // compliance lane) e il gateway round-robina — la spec misura la verita del
  // prodotto mergiato pinnando l'istanza compliance (x-pb-instance-pin e la
  // test door della piattaforma: pin sconosciuto = 502 esplicito, mai false green).
  state.bediverePin = psql(`select instance_id from public.service_registry where code = 'bedivere' and base_url like '%:${process.env.BEDIVERE_COMPLIANCE_PORT ?? '3012'}' and status = 'online' limit 1`);
  assert.ok(state.bediverePin.length > 4, 'istanza bedivere compliance online risolta per il pin');

  // Arrange: una generazione compliance-class reale per l'operatore.
  state.marker1 = `p6a-${randomBytes(4).toString('hex')}`;
  triggerGeneration(state.marker1, state.op.uuid);
  await waitFor('generazione compliance done', () => requestRow(state.marker1).split('|')[1] === 'done', 180000, 4000);
  state.reqUuid = requestRow(state.marker1).split('|')[0];
  state.logUuid = logRowFor(state.reqUuid, 'uuid');
}, 240000);

afterAll(async () => {
  // Restore dello stato template se M7 lo ha flippato + cleanup attori/grant.
  try { psql(`update blaise.document_templates set document_class = 'compliance' where code = 'gdpr-registry' and deleted_at is null`); } catch { /* best effort */ }
  await revokeFieldsecurityGrants().catch(() => {});
  if (state.op) await destroyEphemeralActor(state.op.username).catch(() => {});
  if (state.intruder) await destroyEphemeralActor(state.intruder.username).catch(() => {});
}, 240000);

// ── M1 — doppia custodia felice ─────────────────────────────────────────────

test('M1 — la generazione compliance produce copia utente E copia archivio in custodia bedivere', async () => {
  // copia utente invariata (la verita T7 non regredisce)
  const userCopy = logRowFor(state.reqUuid, `coalesce(output_object_uuid::text,'<null>') || '|' || coalesce(file_path,'<null>')`);
  const [outputUuid, filePath] = userCopy.split('|');
  assert.ok(outputUuid.length > 30, `la copia utente deve esistere come sempre — output_object_uuid popolato, got ${outputUuid}`);
  assert.match(filePath, /^Downloads\//, `la copia utente resta in Downloads — got ${filePath}`);

  // copia archivio: la riga custody esiste con metadati veri
  const artifact = await waitFor(
    'riga compliance_artifacts per la generazione',
    () => {
      const row = psql(`select uuid || '|' || coalesce(template_code,'<null>') || '|' || coalesce(requester_user_uuid::text,'<null>') || '|' || coalesce(object_uuid::text,'<null>') || '|' || coalesce(sha256,'<null>') from bedivere.compliance_artifacts where generation_log_uuid = '${state.logUuid}' limit 1`);
      return row.length > 10 ? row : null;
    },
    120000,
    3000,
  );
  const [, templateCode, requester, objectUuid, sha256] = artifact.split('|');
  assert.equal(templateCode, 'gdpr-registry', 'il template_code della custodia e quello reale');
  assert.equal(requester, state.op.uuid, 'il requester della custodia e chi ha generato');
  assert.ok(objectUuid.length > 30, 'object_uuid avalon presente');
  assert.match(sha256, /^[0-9a-f]{64}$/, 'sha256 esadecimale presente');

  // i bytes vivono nel namespace protected-bedivere — la custodia fisica
  const nsCheck = psql(`select n.code from avalon.objects o join avalon.namespaces n on n.uuid = o.namespace_uuid where o.uuid = '${objectUuid}'`);
  const [nsCode] = nsCheck.split('|');
  assert.equal(nsCode, 'protected-bedivere', `i bytes archivio devono vivere in protected-bedivere — got ${nsCode}`);
}, 150000);

// ── M2 — archivio leggibile: RBAC, mai bypass ───────────────────────────────

test('M2 — la lista artifact risponde 403 senza grant e 200 col grant esplicito', async () => {
  const denied = await apiRaw(state.op.token, 'GET', '/svc/bedivere/api/v1/entities/compliance_artifact/list?page_size=20');
  assert.equal(denied.status, 403, `senza grant la lista deve essere 403 — got ${denied.status}: ${denied.bytes.toString('utf8').slice(0, 200)}`);

  await grantFieldsecurity(state.op.username, ['bedivere.compliance_artifact.read.all']);
  const relogin = await loginActor({ username: state.op.username, password: state.op.password });
  state.op.token = relogin.token ?? relogin;
  const granted = await apiRaw(state.op.token, 'GET', '/svc/bedivere/api/v1/entities/compliance_artifact/list?page_size=20');
  assert.equal(granted.status, 200, `col grant la lista risponde 200 — got ${granted.status}`);
  const rows = granted.json?.rows ?? [];
  assert.ok(rows.some((r) => r.generation_log_uuid === state.logUuid), "l'artifact della generazione arrangiata compare nella lista");
}, 120000);

// ── M3 — download autenticato, mai bearer ───────────────────────────────────

test('M3 — il download archivio serve i bytes PDF identici all operatore col grant, mai bearer', async () => {
  const artifactUuid = psql(`select uuid from bedivere.compliance_artifacts where generation_log_uuid = '${state.logUuid}' limit 1`);
  assert.ok(artifactUuid.length > 10, 'artifact arrangiato da M1');

  // senza auth → 401
  const anon = await apiRaw(null, 'POST', '/svc/bedivere/api/v1/actions/compliance_artifact_download', { uuid: artifactUuid });
  assert.equal(anon.status, 401, `anonimo deve essere 401 — got ${anon.status}`);

  // intruso senza grant → 403
  const denied = await apiRaw(state.intruder.token, 'POST', '/svc/bedivere/api/v1/actions/compliance_artifact_download', { uuid: artifactUuid });
  assert.equal(denied.status, 403, `senza grant deve essere 403 — got ${denied.status}`);

  // operatore col grant → bytes identici (sha256 della riga custody)
  await grantFieldsecurity(state.op.username, ['bedivere.compliance_artifact.read.single', 'bedivere.compliance_artifact.read.all']);
  const relogin = await loginActor({ username: state.op.username, password: state.op.password });
  state.op.token = relogin.token ?? relogin;
  const ok = await apiRaw(state.op.token, 'POST', '/svc/bedivere/api/v1/actions/compliance_artifact_download', { uuid: artifactUuid });
  assert.equal(ok.status, 200, `download autorizzato 200 — got ${ok.status}: ${ok.bytes.toString('utf8').slice(0, 200)}`);
  assert.ok(ok.bytes.slice(0, 5).toString('latin1') === '%PDF-', 'i bytes sono un PDF vero');
  const expectedSha = psql(`select sha256 from bedivere.compliance_artifacts where uuid = '${artifactUuid}'`);
  const actualSha = createHash('sha256').update(ok.bytes).digest('hex');
  assert.equal(actualSha, expectedSha, 'sha256 dei bytes serviti identico alla verita di custodia');

  // uuid ignoto → 404 existence-hiding
  const missing = await apiRaw(state.op.token, 'POST', '/svc/bedivere/api/v1/actions/compliance_artifact_download', { uuid: crypto.randomUUID() });
  assert.equal(missing.status, 404, `uuid ignoto deve essere 404 — l'esistenza non trapela — got ${missing.status}`);
}, 120000);

// ── M4 — le fonti della pagina sono verita leggibile ────────────────────────

test('M4 — proiezione registry e security_anomaly rispondono via entity API col grant', async () => {
  await grantFieldsecurity(state.op.username, [
    'bedivere.service_registry_ref.read.all',
    'bedivere.security_anomaly.read.all',
  ]);
  const relogin = await loginActor({ username: state.op.username, password: state.op.password });
  state.op.token = relogin.token ?? relogin;

  const registry = await apiRaw(state.op.token, 'GET', '/svc/bedivere/api/v1/entities/service_registry_ref/list?page_size=50');
  assert.equal(registry.status, 200, `la proiezione registry risponde 200 col grant — got ${registry.status}: ${registry.bytes.toString('utf8').slice(0, 200)}`);
  assert.ok((registry.json?.rows ?? []).length > 0, 'il censimento federato porta righe vere della flotta');

  const anomalies = await apiRaw(state.op.token, 'GET', '/svc/bedivere/api/v1/entities/security_anomaly/list?page_size=20');
  assert.equal(anomalies.status, 200, `security_anomaly leggibile col grant — got ${anomalies.status}`);
  assert.ok(Array.isArray(anomalies.json?.rows), 'la risposta e la lista entity standard — vuota o piena che sia, mai numeri inventati');
}, 120000);

// ── M5 — nav servita ────────────────────────────────────────────────────────

test('M5 — il registry porta la leaf conformity di bedivere al path ratificato', () => {
  const nav = psql(`select coalesce(string_agg(endpoints::text, ' '), '') from public.service_registry where code = 'bedivere'`);
  assert.ok(nav.includes('/system/bedivere/conformity'), `la nav servita deve portare /system/bedivere/conformity — la FE deriva il rendering da li`);
});

// ── M6 — custody failure loud ───────────────────────────────────────────────

test('M6 — artifact oversize marca custody_state failed sul generation log, mai silenzio', async () => {
  // arrange: generazione compliance fresca — la custody felice la marca emitted
  const marker = `p6f-${randomBytes(4).toString('hex')}`;
  triggerGeneration(marker, state.op.uuid);
  await waitFor('generazione M6 done', () => requestRow(marker).split('|')[1] === 'done', 180000, 4000);
  const reqUuid = requestRow(marker).split('|')[0];
  await waitFor(
    'custody_state emitted',
    () => logRowFor(reqUuid, `coalesce(custody_state,'<null>')`) === 'emitted',
    120000,
    3000,
  );

  // act: il publisher reale riceve un artifact oversize — il pre-check lo
  // rifiuta LOUD prima del publish (cap transport NATS ~700KB base64)
  const probe = spawnSync('docker', ['exec', '-i', BLAISE_CONTAINER, 'bun', 'scripts/custody-publish-probe.mjs', '--oversize', '--generation-log-uuid', logRowFor(reqUuid, 'uuid')], {
    encoding: 'utf8',
    timeout: 60000,
  });
  assert.equal(probe.status, 0, `la probe del publisher reale esegue — got ${probe.status}: ${(probe.stderr ?? '').slice(0, 200)}`);
  const custody = logRowFor(reqUuid, `coalesce(custody_state,'<null>')`);
  assert.equal(custody, 'failed', `oversize deve marcare custody_state='failed' — visibile nella superficie generazioni, mai silenzio — got ${custody}`);
}, 300000);

// ── M7 — documenti ordinari intoccati ───────────────────────────────────────

test('M7 — document_class null produce zero artifact e custody_state null', async () => {
  psql(`update blaise.document_templates set document_class = null where code = 'gdpr-registry' and deleted_at is null`);
  try {
    const marker = `p6o-${randomBytes(4).toString('hex')}`;
    triggerGeneration(marker, state.op.uuid);
    await waitFor('generazione ordinaria done', () => requestRow(marker).split('|')[1] === 'done', 180000, 4000);
    const reqUuid = requestRow(marker).split('|')[0];
    await sleep(15000); // finestra onesta per una custody che NON deve partire
    const artifactCount = psql(`select count(*) from bedivere.compliance_artifacts where generation_log_uuid in (select uuid from blaise.generation_logs where request_uuid = '${reqUuid}')`);
    assert.equal(artifactCount, '0', 'documento ordinario: zero artifact in custodia');
    const custody = logRowFor(reqUuid, `coalesce(custody_state,'<null>')`);
    assert.equal(custody, '<null>', `documento ordinario: custody_state null — got ${custody}`);
  } finally {
    psql(`update blaise.document_templates set document_class = 'compliance' where code = 'gdpr-registry' and deleted_at is null`);
  }
}, 300000);
