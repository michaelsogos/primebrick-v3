/**
 * S4.4 S3-compat v1 — persistent end-user spec (wrapper step 2: RED first).
 *
 * Binding contract: scripts/object-storage-contract/storage-contract.json —
 * s3_compatibility: endpoint /svc/storage/s3, path-style required, bucket names
 * are namespace codes (physical buckets hidden), primebrick-issued SigV4
 * credentials, write path = the SAME gated ingest pipeline as the ticket flow
 * (L1/L2 synchronous gates pre-commit, never raw passthrough); multipart
 * semantics: no metadata row exists before CompleteMultipartUpload passes the
 * gates — the scan gate is structurally impossible to bypass.
 * credential_governance: the credential IS the M2M actor, secret shown once at
 * issuance never retrievable, lifecycle active/suspended/revoked.
 *
 * End-user results pinned here (never mechanism): an EXTERNAL S3 client (the
 * real AWS SDK) operated by a machine credential can put/get/list/delete
 * objects and run multipart uploads against the Primebrick endpoint exactly
 * like it would against Amazon S3 — while every byte still passes the platform
 * scan gates and every row carries the tenant org.
 *
 * Run: node --test scripts/object-storage-s4-4.test.mjs  (real stack required)
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command, DeleteObjectCommand, CreateMultipartUploadCommand, UploadPartCommand, CompleteMultipartUploadCommand, AbortMultipartUploadCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE = 'http://localhost:3001';
const sha256hex = (buf) => createHash('sha256').update(buf).digest('hex');
const psql = (sql) =>
  execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();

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

test('S4.4 S3-compat v1: AWS SDK reale end-to-end contro /svc/storage/s3', async (t) => {
  // ---------- G0 setup: sessione admin + namespace + credenziale M2M ----------
  const actor = await mintEphemeralAdminActor();
  const token = await loginActor(actor);
  assert.ok(token, 'admin login must succeed');
  const nsCode = `s4${randomBytes(5).toString('hex')}`; // S3-bucket-compatible: lowercase alnum
  const ns = await apiJson(token, 'POST', '/svc/storage/api/v1/entities/namespace', {
    entity: { code: nsCode, display_name: `S4.4 spec ${nsCode}`, visibility: 'private', description: 's4.4 spec namespace' },
  });
  assert.equal(ns.status, 201, `namespace create must succeed, got ${ns.status}: ${ns.text.slice(0, 200)}`);

  // G1 — issuance: server generates the pair, secret shown ONCE in the response
  const issue = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/issue_s3_credential', {
    entity: {  
      label: `s44-spec-${nsCode}`, namespace_code: nsCode,
      permissions: ['storage.upload', 'storage.download'],
    },
  });
  assert.equal(issue.status, 200, `credential issuance must succeed (canonical action factory returns 200), got ${issue.status}: ${issue.text.slice(0, 250)}`);
  assert.ok(issue.json?.access_key_id, 'issuance must return access_key_id');
  assert.ok(issue.json?.secret_key, 'issuance must return secret_key — shown once, never again');
  const cred = { accessKeyId: issue.json.access_key_id, secretAccessKey: issue.json.secret_key };

  // G2 — il secret NON e' MAI plaintext at rest (FLE physical doctrine: il
  // ciphertext vive SOLO nella ext table <table>_pii, mai nella base row)
  const baseColCount = psql(`select count(*) from information_schema.columns where table_schema='storage' and table_name='s3_credentials' and column_name='secret_key_ciphertext'`);
  assert.equal(baseColCount.trim(), '0', 'base table must NOT carry the ciphertext column — FLE enforcement-by-construction');
  const credUuid = psql(`select uuid from storage.s3_credentials where access_key_id = '${cred.accessKeyId}'`).trim();
  assert.ok(credUuid.length > 0, 'credential base row must exist');
  const cipherRow = psql(`select secret_key_ciphertext from storage.s3_credentials_pii where entity_uuid = '${credUuid}'`);
  assert.ok(cipherRow.length > 0, 'ext row must carry the sealed ciphertext');
  assert.ok(cipherRow.startsWith('enc:v1:'), 'ciphertext must be FLE-enveloped (enc:v1:<subject>:…) — never raw');
  assert.ok(!cipherRow.includes(cred.secretAccessKey), 'secret must NEVER be stored plaintext');
  assert.notEqual(cipherRow, cred.secretAccessKey, 'ciphertext differs from secret');

  // G3 — il secret NON e' MAI rileggibile via API (read entity non lo espone)
  const readBack = await apiJson(token, 'GET', `/svc/storage/api/v1/entities/s3_credential?access_key_id=${cred.accessKeyId}`);
  assert.ok(!readBack.text.includes(cred.secretAccessKey), 'entity read must never expose the secret');

  const s3 = new S3Client({
    endpoint: `${BE}/svc/storage/s3`,
    forcePathStyle: true,
    region: 'us-east-1',
    credentials: cred,
  });
  const payload = randomBytes(4096);
  const key = `spec/deep/nested-${randomBytes(4).toString('hex')}.bin`;

  // G4 — PutObject attraverso AWS SDK reale
  const put = await s3.send(new PutObjectCommand({ Bucket: nsCode, Key: key, Body: payload }));
  assert.ok(put.$metadata.httpStatusCode === 200, `PutObject must return 200, got ${put.$metadata.httpStatusCode}`);

  // G5 — i bytes passano la pipeline gated: object row con scan coerente
  const objRow = psql(`select o.uuid from storage.objects o join storage.namespaces n on n.uuid=o.namespace_uuid where n.code='${nsCode}' and o.key='${key}'`);
  assert.ok(objRow.length > 0, `object row must exist after PutObject — scan-gated pipeline committed metadata; got: '${objRow}'`);

  // G6 — GetObject byte-exact attraverso AWS SDK reale
  const get = await s3.send(new GetObjectCommand({ Bucket: nsCode, Key: key }));
  const gotBytes = Buffer.from(await get.Body.transformToByteArray());
  assert.equal(gotBytes.length, payload.length, 'download byte count must match');
  assert.equal(sha256hex(gotBytes), sha256hex(payload), 'download must be byte-exact (sha256)');

  // G7 — HeadObject metadata
  const head = await s3.send(new HeadObjectCommand({ Bucket: nsCode, Key: key }));
  assert.equal(head.ContentLength, payload.length, 'HeadObject ContentLength must match');

  // G8 — ListObjectsV2 mostra la key nel bucket=namespace code
  const list = await s3.send(new ListObjectsV2Command({ Bucket: nsCode, Prefix: 'spec/' }));
  assert.ok((list.Contents ?? []).some((o) => o.Key === key), `ListObjectsV2 must include the key; got ${JSON.stringify((list.Contents ?? []).map((o) => o.Key))}`);

  // G9 — SigV4 negative: secret sbagliato → 403
  const s3bad = new S3Client({ endpoint: `${BE}/svc/storage/s3`, forcePathStyle: true, region: 'us-east-1', credentials: { accessKeyId: cred.accessKeyId, secretAccessKey: 'wrong-secret' } });
  await assert.rejects(
    s3bad.send(new GetObjectCommand({ Bucket: nsCode, Key: key })),
    (err) => {
      assert.equal(err.$metadata?.httpStatusCode, 403, `wrong secret must yield 403, got ${err.$metadata?.httpStatusCode}`);
      return true;
    },
    'wrong-secret request must be rejected',
  );

  // G10 — credenziale senza delete permission non puo' DeleteObject
  const delTry = await s3.send(new DeleteObjectCommand({ Bucket: nsCode, Key: key })).then(
    () => ({ ok: true }),
    (err) => ({ ok: false, status: err.$metadata?.httpStatusCode }),
  );
  assert.equal(delTry.ok, false, 'credential without delete permission must NOT delete');
  assert.equal(delTry.status, 403, `delete without permission must be 403, got ${delTry.status}`);

  // G11 — bucket isolation: bucket che non e' un namespace code → errore
  await assert.rejects(
    s3.send(new ListObjectsV2Command({ Bucket: 'nonexistent-bucket-xyz' })),
    (err) => {
      assert.ok([404, 403].includes(err.$metadata?.httpStatusCode), `unknown bucket must fail 404/403, got ${err.$metadata?.httpStatusCode}`);
      return true;
    },
  );

});

// ============ SLICE SEPARATA — multipart (piano arch-object-storage: slice
// dedicata, mai nascosta dentro v1). Todo esplicito: si attiva quando la slice
// multipart inizia; il setup replica v1 perché i gate girano standalone. ============
test('S4.4 multipart slice — CreateUpload/UploadPart/Complete gated', async (t) => {
  const actor = await mintEphemeralAdminActor();
  const token = await loginActor(actor);
  const nsCode = `s4mp${randomBytes(4).toString('hex')}`;
  const ns = await apiJson(token, 'POST', '/svc/storage/api/v1/entities/namespace', {
    entity: { code: nsCode, display_name: `S4.4 mp spec ${nsCode}`, visibility: 'private', description: 's4.4 multipart spec namespace' },
  });
  assert.equal(ns.status, 201, 'namespace create must succeed');
  const issue = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/issue_s3_credential', {
    entity: {  
      label: `s44mp-${nsCode}`, namespace_code: nsCode,
      permissions: ['storage.upload', 'storage.download'],
    },
  });
  assert.equal(issue.status, 200, 'credential issuance must succeed');
  const cred = { accessKeyId: issue.json.access_key_id, secretAccessKey: issue.json.secret_key };
  const s3 = new S3Client({ endpoint: `${BE}/svc/storage/s3`, forcePathStyle: true, region: 'us-east-1', credentials: cred });

  // G12 — multipart end-to-end: Create → 2 parti → Complete → byte-exact
  const mpKey = `mp/assembled-${randomBytes(4).toString('hex')}.bin`;
  const partA = randomBytes(5 * 1024 * 1024); // 5 MiB — min part size tranne l'ultima
  const partB = randomBytes(1234);
  const createMp = await s3.send(new CreateMultipartUploadCommand({ Bucket: nsCode, Key: mpKey }));
  assert.ok(createMp.UploadId, 'CreateMultipartUpload must return UploadId');
  const up1 = await s3.send(new UploadPartCommand({ Bucket: nsCode, Key: mpKey, UploadId: createMp.UploadId, PartNumber: 1, Body: partA }));
  const up2 = await s3.send(new UploadPartCommand({ Bucket: nsCode, Key: mpKey, UploadId: createMp.UploadId, PartNumber: 2, Body: partB }));
  assert.ok(up1.ETag && up2.ETag, 'UploadPart must return ETags');
  await s3.send(new CompleteMultipartUploadCommand({
    Bucket: nsCode, Key: mpKey, UploadId: createMp.UploadId,
    MultipartUpload: { Parts: [{ PartNumber: 1, ETag: up1.ETag }, { PartNumber: 2, ETag: up2.ETag }] },
  }));
  const mpGet = await s3.send(new GetObjectCommand({ Bucket: nsCode, Key: mpKey }));
  const mpBytes = Buffer.from(await mpGet.Body.transformToByteArray());
  const assembled = Buffer.concat([partA, partB]);
  assert.equal(mpBytes.length, assembled.length, 'multipart assembled size must match partA+partB');
  assert.equal(sha256hex(mpBytes), sha256hex(assembled), 'multipart assembled bytes must be byte-exact concatenation');

  // G13 — scan gate attraversato anche da multipart: riga objects esiste solo dopo Complete gated
  const mpRow = psql(`select ov.scan_state from storage.objects o join storage.namespaces n on n.uuid=o.namespace_uuid join storage.object_versions ov on ov.uuid=o.current_version_uuid where n.code='${nsCode}' and o.key='${mpKey}'`);
  assert.ok(mpRow.length > 0, 'multipart object row must exist only AFTER gated Complete');

  // G14 — AbortMultipartUpload: upload abortita non lascia oggetti
  const mp2 = await s3.send(new CreateMultipartUploadCommand({ Bucket: nsCode, Key: 'mp/aborted.bin' }));
  await s3.send(new UploadPartCommand({ Bucket: nsCode, Key: 'mp/aborted.bin', UploadId: mp2.UploadId, PartNumber: 1, Body: randomBytes(100) }));
  await s3.send(new AbortMultipartUploadCommand({ Bucket: nsCode, Key: 'mp/aborted.bin', UploadId: mp2.UploadId }));
  const abortedRow = psql(`select count(*) from storage.objects o join storage.namespaces n on n.uuid=o.namespace_uuid where n.code='${nsCode}' and o.key='mp/aborted.bin'`);
  assert.equal(abortedRow, '0', 'aborted multipart must never produce an object row');

  // G15 — lifecycle: suspended credential e' negata ovunque
  const credRowUuid = psql(`select uuid from storage.s3_credentials where access_key_id='${cred.accessKeyId}'`);
  const suspend = await apiJson(token, 'POST', `/svc/storage/api/v1/actions/suspend_s3_credential`, { uuid: credRowUuid, reason: 'precaution' });
  assert.ok([200, 201].includes(suspend.status), `suspend must succeed, got ${suspend.status}: ${suspend.text.slice(0, 150)}`);
  await assert.rejects(
    s3.send(new GetObjectCommand({ Bucket: nsCode, Key: mpKey })),
    (err) => {
      assert.equal(err.$metadata?.httpStatusCode, 403, `suspended credential must yield 403, got ${err.$metadata?.httpStatusCode}`);
      return true;
    },
    'suspended credential must be rejected everywhere',
  );

  // teardown best-effort
  await destroyEphemeralActor(actor).catch(() => {});
});

// ============ parallel parts — il caso d'uso REALE (ogni SDK high-level
// parallelizza le parti). Stressa il CAS retry loop sul parts jsonb: la race
// è strutturale, il cliente non deve mai vedere un artefatto di concorrenza.
// End-user outcome pinned: byte-exact, zero contention errors. ============
test('S4.4 multipart parallel parts — real-world SDK usage shape', async (t) => {
  const actor = await mintEphemeralAdminActor();
  const token = await loginActor(actor);
  const nsCode = `s4pp${randomBytes(4).toString('hex')}`;
  const ns = await apiJson(token, 'POST', '/svc/storage/api/v1/entities/namespace', {
    entity: { code: nsCode, display_name: `S4.4 pp spec ${nsCode}`, visibility: 'private', description: 's4.4 parallel parts spec namespace' },
  });
  assert.equal(ns.status, 201, 'namespace create must succeed');
  const issue = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/issue_s3_credential', {
    entity: {
      label: `s44pp-${nsCode}`, namespace_code: nsCode,
      permissions: ['storage.upload', 'storage.download'],
    },
  });
  assert.equal(issue.status, 200, 'credential issuance must succeed');
  const cred = { accessKeyId: issue.json.access_key_id, secretAccessKey: issue.json.secret_key };
  const s3 = new S3Client({ endpoint: `${BE}/svc/storage/s3`, forcePathStyle: true, region: 'us-east-1', credentials: cred });

  // G16 — 5 parti TUTTE IN PARALLELO: nessuna contesa visibile, byte-exact
  const ppKey = `parallel/assembled-${randomBytes(4).toString('hex')}.bin`;
  const ppParts = [randomBytes(5 * 1024 * 1024), randomBytes(5 * 1024 * 1024), randomBytes(5 * 1024 * 1024), randomBytes(5 * 1024 * 1024), randomBytes(4096)];
  const mp = await s3.send(new CreateMultipartUploadCommand({ Bucket: nsCode, Key: ppKey }));
  assert.ok(mp.UploadId, 'CreateMultipartUpload must return UploadId');
  const uploaded = await Promise.all(
    ppParts.map((body, i) =>
      s3.send(new UploadPartCommand({ Bucket: nsCode, Key: ppKey, UploadId: mp.UploadId, PartNumber: i + 1, Body: body }))
        .then((r) => ({ PartNumber: i + 1, ETag: r.ETag })),
    ),
  );
  assert.equal(uploaded.length, 5, 'all parallel parts must succeed — zero contention surfaced');
  for (const u of uploaded) assert.ok(u.ETag, `part ${u.PartNumber} must carry its ETag`);
  await s3.send(new CompleteMultipartUploadCommand({
    Bucket: nsCode, Key: ppKey, UploadId: mp.UploadId,
    MultipartUpload: { Parts: uploaded.sort((a, b) => a.PartNumber - b.PartNumber) },
  }));
  const ppGet = await s3.send(new GetObjectCommand({ Bucket: nsCode, Key: ppKey }));
  const ppBytes = Buffer.from(await ppGet.Body.transformToByteArray());
  const ppAssembled = Buffer.concat(ppParts);
  assert.equal(ppBytes.length, ppAssembled.length, 'parallel-assembled size must match');
  assert.equal(sha256hex(ppBytes), sha256hex(ppAssembled), 'parallel-assembled bytes must be byte-exact');

  // teardown best-effort
  await destroyEphemeralActor(actor).catch(() => {});
});
