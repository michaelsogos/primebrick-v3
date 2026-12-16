/**
 * S4.5 — scan pipeline L3 ClamAV asincrona + lifecycle effimero — persistent
 * end-user spec (wrapper step 2: RED first).
 *
 * Binding design: ai-plans/arch-object-storage.md — sezione "S4.5 DESIGN
 * DEFINITIVO (2026-12-16)" + T1.d/T1.e/T1.e-bis ratificate + decisioni utente
 * Q1-Q5 del 2026-12-16:
 *  - Q1: scanner + waker insieme, lifecycle dormi/svegliati/spegniti testato
 *    vero in dev; Q2: notifiche FUORI scope (S4.6); Q3: EICAR come vettore;
 *  - Q4 override utente: MAX 2 tentativi totali poi quarantena "fail con
 *    errore" (case_type scan_error) con errore originale persistito completo;
 *  - Q5: né sweep né outbox — publish failure solo loggata.
 *
 * End-user results pinned here (never mechanism): un file caricato resta
 * INSCARICABILE finché l'antivirus non lo verifica; l'antivirus SI ACCENDE DA
 * SOLO quando c'è lavoro e SI SPEGNE DA SOLO quando finisce; un file pulito
 * diventa scaricabile byte-exact; un virus (EICAR) finisce in quarantena e
 * resta bloccato per sempre; una scansione fallita due volte finisce in
 * quarantena nel gruppo "fail con errore" con l'errore completo investigabile.
 *
 * Run: node --test scripts/object-storage-s4-5.test.mjs  (real stack required)
 *
 * ATTENZIONE temporale: il boot freddo dello scanner (clamd carica il DB firme
 * in RAM) può richiedere minuti — i budget temporali sono dimensionati per il
 * caso peggiore documentato, la spec è volutamente lenta ma onesta.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash, randomBytes } from 'node:crypto';
import { S3Client, PutObjectCommand, GetObjectCommand, CreateMultipartUploadCommand, UploadPartCommand, CompleteMultipartUploadCommand } from '@aws-sdk/client-s3';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE = 'http://localhost:3001';
const AVSCAN_CONTAINER = 'primebrick-avscan';
const sha256hex = (buf) => createHash('sha256').update(buf).digest('hex');
const psql = (sql) =>
  execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();
const psqlIgnoreError = (sql) => {
  try { return { ok: true, out: psql(sql) }; } catch (err) { return { ok: false, err: String(err.stderr ?? err.message) }; }
};

// EICAR test vector — standard industria innocuo per costruzione, riconosciuto
// come virus di prova da ogni AV. Concatenato per non letteralmente comporre
// la signature dentro questo file sorgente.
const EICAR = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$' + 'EICAR-STANDARD-ANTIVIRUS-TEST-FILE' + '!$H+H*';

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

function dockerContainerState(name) {
  try {
    return execSync(`docker inspect -f "{{.State.Running}}" ${name}`, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
  } catch {
    return 'missing';
  }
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

function setConfig(key, value) {
  psql(`delete from storage.config_entries where key='${key}'`);
  if (value !== null) {
    psql(`insert into storage.config_entries (key, value, type, reserved) values ('${key}', '${value}', 'string', false)`);
  }
}

test('S4.5 scan pipeline L3: lifecycle effimero + verdict end-to-end sullo stack reale', async (t) => {
  const SCAN_BUDGET_MS = 6 * 60 * 1000; // cold boot clamd worst case + scan
  const WARM_SCAN_BUDGET_MS = 2 * 60 * 1000;
  const IDLE_TIMEOUT_S = 15;

  // ---------- G0 setup: attore effimero + namespace + credenziale M2M ----------
  const actor = await mintEphemeralAdminActor();
  const token = await loginActor(actor);
  assert.ok(token, 'admin login must succeed');
  const nsCode = `s45${randomBytes(4).toString('hex')}`;
  const ns = await apiJson(token, 'POST', '/svc/storage/api/v1/entities/namespace', {
    entity: { code: nsCode, display_name: `S4.5 spec ${nsCode}`, visibility: 'private', description: 's4.5 spec namespace' },
  });
  assert.equal(ns.status, 201, `namespace create must succeed, got ${ns.status}: ${ns.text.slice(0, 200)}`);
  const issue = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/issue_s3_credential', {
    entity: { label: `s45-spec-${nsCode}`, namespace_code: nsCode, permissions: ['storage.upload', 'storage.download'] },
  });
  assert.equal(issue.status, 200, `credential issuance must succeed: ${issue.text.slice(0, 250)}`);
  const cred = { accessKeyId: issue.json.access_key_id, secretAccessKey: issue.json.secret_key };
  const s3 = new S3Client({ endpoint: `${BE}/svc/storage/s3`, forcePathStyle: true, region: 'us-east-1', credentials: cred });

  // ---------- G0b — substrate provisioning + deterministic cold start -------
  // The spec is self-provisioning: images/volume/containers are ensured
  // idempotently. Then the scanner is stopped if running — the lifecycle
  // under test is wake-from-rest, and a warm scanner would race the pending
  // gates (small-file scans complete in ~100ms, empirically verified).
  const provisionScript = fileURLToPath(new URL('../../primebrick-us-v3/scripts/provision-avscan.mjs', import.meta.url));
  execSync(`node "${provisionScript}"`, { stdio: 'inherit' });
  try {
    const running = dockerContainerState(AVSCAN_CONTAINER);
    if (running === 'true') {
      execSync('docker stop primebrick-avscan', { stdio: 'pipe' });
    }
  } catch { /* absent container is fine — provisioning just created it stopped */ }

  // Config flip — L3 ON + idle timeout accelerato. Il finally ripristina SEMPRE:
  // col flag restato on senza scanner ogni upload dev resterebbe pending per sempre.
  setConfig('scan_l3_clamav_enabled', 'true');
  setConfig('avscan_idle_timeout_seconds', String(IDLE_TIMEOUT_S));

  try {
    const versionOfKey = (key) =>
      psql(`select v.uuid, v.scan_state from storage.object_versions v join storage.objects o on o.uuid=v.object_uuid join storage.namespaces n on n.uuid=o.namespace_uuid where n.code='${nsCode}' and o.key='${key}' order by v.created_at desc limit 1`);

    // ---------- G1 — upload file pulito: la risposta NON aspetta la scansione ----------
    const cleanPayload = randomBytes(8192);
    const cleanKey = `spec/clean-${randomBytes(3).toString('hex')}.bin`;
    const putStart = Date.now();
    const put = await s3.send(new PutObjectCommand({ Bucket: nsCode, Key: cleanKey, Body: cleanPayload }));
    assert.equal(put.$metadata.httpStatusCode, 200, 'PutObject must succeed');
    assert.ok(Date.now() - putStart < 20000, 'upload must NOT wait for the scan verdict — async by construction');
    const row1 = versionOfKey(cleanKey).split('|');
    assert.ok(row1[0]?.length > 0, 'object_version row must exist immediately after upload');
    assert.equal(row1[1], 'pending', `scan_state must be 'pending' right after upload — the verdict is async; got '${row1[1]}'`);

    // ---------- G2 — il file pending è INSCARICABILE (fail-closed) ----------
    let pendingDenied = false;
    try {
      await s3.send(new GetObjectCommand({ Bucket: nsCode, Key: cleanKey }));
    } catch (err) {
      pendingDenied = err.$metadata?.httpStatusCode === 403;
    }
    assert.ok(pendingDenied, 'GetObject on a pending object must be denied 403 — serving is fail-closed until clean');

    // ---------- G3 — lo scanner SI ACCENDE DA SOLO (waker lifecycle, zero azione umana) ----------
    await waitFor(
      'scanner container auto-start (waker)',
      async () => dockerContainerState(AVSCAN_CONTAINER) === 'true',
      120000,
    );

    // ---------- G4 — verdetto clean: scaricabile byte-exact, evidenza scan_events ----------
    await waitFor(
      'clean verdict writeback',
      async () => versionOfKey(cleanKey).split('|')[1] === 'clean',
      SCAN_BUDGET_MS,
    );
    const versionUuid = versionOfKey(cleanKey).split('|')[0];
    const l3row = psql(`select result, engine, coalesce(signature_version,'') from storage.scan_events where object_version_uuid='${versionUuid}' and layer='l3_clamav' order by created_at desc limit 1`);
    const [l3result, l3engine, l3sig] = l3row.split('|');
    assert.equal(l3result, 'clean', `l3 scan_event must record the clean verdict; got '${l3result}'`);
    assert.ok(/clamav/i.test(l3engine ?? ''), `l3 engine must stamp clamav (not the internal gates); got '${l3engine}'`);
    assert.ok((l3sig ?? '').length > 0, 'signature_version must be recorded for auditability');
    const scannedAt = psql(`select coalesce(scanned_at::text,'') from storage.object_versions where uuid='${versionUuid}'`);
    assert.ok(scannedAt.length > 0, 'scanned_at must be set with the verdict');
    const get = await s3.send(new GetObjectCommand({ Bucket: nsCode, Key: cleanKey }));
    const gotBytes = Buffer.from(await get.Body.transformToByteArray());
    assert.equal(sha256hex(gotBytes), sha256hex(cleanPayload), 'download after clean must be byte-exact');

    // ---------- G5 — EICAR: infected + quarantena + blocco permanente ----------
    const eicarKey = `spec/eicar-${randomBytes(3).toString('hex')}.com`;
    await s3.send(new PutObjectCommand({ Bucket: nsCode, Key: eicarKey, Body: Buffer.from(EICAR) }));
    await waitFor(
      'infected verdict writeback',
      async () => versionOfKey(eicarKey).split('|')[1] === 'infected',
      WARM_SCAN_BUDGET_MS,
    );
    const eicarVersionUuid = versionOfKey(eicarKey).split('|')[0];
    const evRow = psql(`select result, detail::text from storage.scan_events where object_version_uuid='${eicarVersionUuid}' and layer='l3_clamav' order by created_at desc limit 1`);
    assert.ok(evRow.startsWith('infected'), `l3 scan_event must record infected; got '${evRow.slice(0, 80)}'`);
    assert.ok(/eicar/i.test(evRow), 'the detection detail must carry the signature name (EICAR test signature)');
    const qc = psql(`select case_type, status, coalesce(retention_until::text,'') from storage.quarantine_cases where object_version_uuid='${eicarVersionUuid}' and deleted_at is null`);
    const [qcType, qcStatus, qcRetention] = qc.split('|');
    assert.equal(qcType, 'infected', `quarantine case must be typed infected; got '${qcType}'`);
    assert.equal(qcStatus, 'open', `quarantine case must open for admin triage; got '${qcStatus}'`);
    assert.ok((qcRetention ?? '').length > 0, 'quarantine retention_until must be set (D2 retention governance)');
    let infectedDenied = false;
    try {
      await s3.send(new GetObjectCommand({ Bucket: nsCode, Key: eicarKey }));
    } catch (err) {
      infectedDenied = err.$metadata?.httpStatusCode === 403;
    }
    assert.ok(infectedDenied, 'infected object must stay download-blocked forever');

    // ---------- G6 — scan error: 2 tentativi poi "fail con errore" in quarantena ----------
    // Dev knob documentato: clamd StreamMaxLength=10M < upload cap 64MiB — file
    // 11MiB è upload legale ma non scansionabile: errore clamd deterministico a
    // ogni retry. 10M (non 5M) perché un multipart minimo (5MiB+1) resta
    // scansionabile in dev — il proof positivo multipart non deve essere impossibile.
    const bigPayload = randomBytes(11 * 1024 * 1024);
    const bigKey = `spec/oversize-scan-${randomBytes(3).toString('hex')}.bin`;
    await s3.send(new PutObjectCommand({ Bucket: nsCode, Key: bigKey, Body: bigPayload }));
    await waitFor(
      'error terminal verdict after retry exhaustion',
      async () => versionOfKey(bigKey).split('|')[1] === 'error',
      SCAN_BUDGET_MS,
    );
    const bigVersionUuid = versionOfKey(bigKey).split('|')[0];
    const errCount = psql(`select count(*) from storage.scan_events where object_version_uuid='${bigVersionUuid}' and layer='l3_clamav' and result='error'`);
    assert.equal(Number(errCount), 2, `exactly 2 scan attempts must be recorded (utente: MAX 2 volte); got ${errCount}`);
    const errDetail = psql(`select detail::text from storage.scan_events where object_version_uuid='${bigVersionUuid}' and layer='l3_clamav' and result='error' order by created_at desc limit 1`);
    assert.ok(errDetail.length > 10, 'the original error must persist with full detail for investigation');
    const qcErr = psql(`select case_type, status from storage.quarantine_cases where object_version_uuid='${bigVersionUuid}' and deleted_at is null`);
    const [qcErrType, qcErrStatus] = qcErr.split('|');
    assert.equal(qcErrType, 'scan_error', `error case must group under fail-con-errore (case_type scan_error); got '${qcErrType}'`);
    assert.equal(qcErrStatus, 'open', 'error quarantine case must be open for admin investigation');
    let errorDenied = false;
    try {
      await s3.send(new GetObjectCommand({ Bucket: nsCode, Key: bigKey }));
    } catch (err) {
      errorDenied = err.$metadata?.httpStatusCode === 403;
    }
    assert.ok(errorDenied, 'scan-error object stays download-blocked — unverifiable is never served');

    // ---------- G7 — console quarantena: il payload end-user espone il raggruppamento ----------
    const qlist = await apiJson(token, 'GET', '/svc/storage/api/v1/entities/quarantine_case/list?limit=50');
    assert.equal(qlist.status, 200, `quarantine console list must load; got ${qlist.status}`);
    const rowsText = JSON.stringify(qlist.json);
    assert.ok(rowsText.includes('scan_error'), 'the console payload must expose scan_error cases (fail con errore grouping)');
    assert.ok(rowsText.includes('infected'), 'the console payload must expose infected cases');

    // ---------- G8 — idle self-shutdown: lo scanner SI SPEGNE DA SOLO ----------
    await waitFor(
      'scanner self-shutdown after idle timeout',
      async () => dockerContainerState(AVSCAN_CONTAINER) !== 'true',
      (IDLE_TIMEOUT_S + 90) * 1000,
    );

    // ---------- G9 — re-wake: nuovo upload dopo lo spegnimento riavvia tutto da solo ----------
    const clean2Payload = randomBytes(4096);
    const clean2Key = `spec/rewake-${randomBytes(3).toString('hex')}.bin`;
    await s3.send(new PutObjectCommand({ Bucket: nsCode, Key: clean2Key, Body: clean2Payload }));
    await waitFor(
      'scanner re-wake after self-shutdown',
      async () => dockerContainerState(AVSCAN_CONTAINER) === 'true',
      120000,
    );
    await waitFor(
      're-wake clean verdict',
      async () => versionOfKey(clean2Key).split('|')[1] === 'clean',
      SCAN_BUDGET_MS,
    );

    // ---------- G10 — multipart: nessun path non-gated esiste ----------
    const mpKey = `spec/mp-${randomBytes(3).toString('hex')}.bin`;
    const mpPayload = randomBytes(5 * 1024 * 1024 + 1024); // due parti reali, sotto il limite scan dev
    const createMp = await s3.send(new CreateMultipartUploadCommand({ Bucket: nsCode, Key: mpKey }));
    const part1 = await s3.send(new UploadPartCommand({ Bucket: nsCode, Key: mpKey, UploadId: createMp.UploadId, PartNumber: 1, Body: mpPayload.subarray(0, 5 * 1024 * 1024) }));
    const part2 = await s3.send(new UploadPartCommand({ Bucket: nsCode, Key: mpKey, UploadId: createMp.UploadId, PartNumber: 2, Body: mpPayload.subarray(5 * 1024 * 1024) }));
    await s3.send(new CompleteMultipartUploadCommand({
      Bucket: nsCode, Key: mpKey, UploadId: createMp.UploadId,
      MultipartUpload: { Parts: [{ PartNumber: 1, ETag: part1.ETag }, { PartNumber: 2, ETag: part2.ETag }] },
    }));
    const mpStateImmediate = versionOfKey(mpKey).split('|')[1];
    assert.equal(mpStateImmediate, 'pending', `multipart-complete object must enter the SAME async scan gate; got '${mpStateImmediate}'`);
    await waitFor(
      'multipart scan verdict',
      async () => versionOfKey(mpKey).split('|')[1] === 'clean',
      SCAN_BUDGET_MS,
    );
    const mpGet = await s3.send(new GetObjectCommand({ Bucket: nsCode, Key: mpKey }));
    const mpBytes = Buffer.from(await mpGet.Body.transformToByteArray());
    assert.equal(sha256hex(mpBytes), sha256hex(mpPayload), 'multipart object after clean verdict must download byte-exact — the assembled bytes passed the same scan gate');

    // ---------- G11 — gate strutturale: caso quarantena su versione clean IMPOSSIBILE ----------
    const cleanVersionUuid = versionOfKey(cleanKey).split('|')[0];
    const objUuid = psql(`select object_uuid from storage.object_versions where uuid='${cleanVersionUuid}'`);
    const forced = psqlIgnoreError(`insert into storage.quarantine_cases (object_uuid, object_version_uuid, reason, retention_until) values ('${objUuid}', '${cleanVersionUuid}', 'spec-forced-structural-test', now()+interval '30 days')`);
    assert.ok(!forced.ok, 'inserting a quarantine case for a CLEAN version must be rejected by the structural trigger');
    assert.ok(/clean|infected|error/i.test(forced.err ?? ''), 'the rejection must come from the scan-state enforcement');
  } finally {
    setConfig('scan_l3_clamav_enabled', null);
    setConfig('avscan_idle_timeout_seconds', null);
    await destroyEphemeralActor(actor).catch(() => {});
  }
});
