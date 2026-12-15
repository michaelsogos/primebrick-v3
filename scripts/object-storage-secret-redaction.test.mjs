/**
 * S4.4-security — secret wire-never redaction: the HMAC secret material of an
 * S3 credential must NEVER travel on any wire response, regardless of grants.
 *
 * End-user contract (ratified storage-contract credential_governance
 * secret_display = "shown_once_at_creation_never_retrievable_via_ui"; industry
 * unanimous AWS/MinIO/R2/B2; ISO 27002 5.17; NIST 800-53 IA-5(g); OWASP
 * secrets management separation of admin/consumer roles):
 *
 *  G1 — the fieldsecurity census never carries the secret column (the grant
 *       vocabulary cannot offer what must never be granted)
 *  G2 — even a forced/legacy grant row in role_mappings yields NOTHING on the
 *       wire: no plaintext, no ciphertext — column absent in list AND detail
 *  G3 — entity meta served to the FE does not expose the secret column
 *  G4 — the internal channel is unaffected: issuance + a real signed PutObject
 *       still succeed (the verifier is the one legitimate consumer — OWASP
 *       automated delivery — and must never be blinded by the redaction)
 *  G5 — the PII fieldsecurity fabric is intact: CRM customer secured columns
 *       REMAIN in the census (their profile is legitimately grant-gated)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mintEphemeralAdminActor, loginActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const BE = 'http://127.0.0.1:3001';

function psql(sql) {
  const r = spawnSync('docker', ['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql], { encoding: 'utf8', timeout: 15000 });
  return (r.stdout ?? '').trim();
}

async function apiJson(token, method, path, body) {
  const res = await fetch(`${BE}${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}

function rowsOf(payload) {
  return payload.rows ?? payload.entities ?? payload.items ?? [];
}

test('S4.4-security: il secret HMAC non viaggia MAI sul wire, a prescindere dai grant', async (t) => {
  const actor = await mintEphemeralAdminActor();
  const token = await loginActor(actor);
  assert.ok(token, 'admin login must succeed');

  // setup: namespace + credential reale emessa dalla action canonica
  const nsCode = `sr${randomBytes(5).toString('hex')}`;
  const ns = await apiJson(token, 'POST', '/svc/storage/api/v1/entities/namespace', {
    entity: { code: nsCode, display_name: `redaction spec ${nsCode}`, visibility: 'private', description: 'secret redaction spec' },
  });
  assert.equal(ns.status, 201, `namespace create: ${ns.status} ${ns.text.slice(0, 150)}`);
  const issue = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/issue_s3_credential', {
    label: `redaction-${nsCode}`, namespace_code: nsCode,
    permissions: ['storage.upload', 'storage.download'],
  });
  assert.equal(issue.status, 200, `issuance: ${issue.status} ${issue.text.slice(0, 200)}`);
  const accessKeyId = issue.json.access_key_id;

  // G1 — census fieldsecurity: la colonna secret non deve mai apparire
  const census = psql(`SELECT endpoints->'fieldsecurity' FROM public.service_registry WHERE code = 'storage' ORDER BY updated_at DESC LIMIT 1`);
  assert.ok(census.length > 10, 'G1 sharpness: the storage fieldsecurity census must exist — an empty query result can never vacuously pass this gate');
  assert.ok(!census.includes('secret_key_ciphertext'),
    'G1: the secret column must be ABSENT from the storage fieldsecurity census — the vocabulary cannot offer a grant for never-wire material');

  // G2 — grant legacy/malevolo forzato in role_mappings: il wire resta cieco comunque
  await grantFieldsecurity(actor.username, [
    'fieldsecurity.s3_credential.secret_key_ciphertext.read',
    'fieldsecurity.s3_credential.secret_key_ciphertext.export',
  ]);
  t.after(() => revokeFieldsecurityGrants().catch(() => {}));
  // re-login: i permessi si risolvono a login/hydration
  const token2 = await loginActor(actor);
  const list = await apiJson(token2, 'GET', '/svc/storage/api/v1/entities/s3_credential/list');
  assert.equal(list.status, 200, `list must succeed, got ${list.status}`);
  const row = rowsOf(list.json).find((r) => r.access_key_id === accessKeyId);
  assert.ok(row, 'the issued credential must appear in the list');
  assert.equal(row.secret_key_ciphertext, undefined,
    'G2: even WITH a forced read grant the wire list must NEVER carry the secret — no plaintext, no ciphertext');
  assert.ok(!JSON.stringify(row).includes('enc:v1:'), 'G2: no ciphertext shape anywhere in the wire row');
  const detail = await apiJson(token2, 'GET', `/svc/storage/api/v1/entities/s3_credential/${row.uuid}`);
  const ent = detail.json?.entity ?? detail.json ?? {};
  assert.equal(ent.secret_key_ciphertext, undefined,
    'G2: the detail read must NEVER carry the secret either — grant or no grant');
  assert.ok(!JSON.stringify(ent).includes('enc:v1:'), 'G2: no ciphertext in the detail wire row');

  // G3 — meta servita al FE non espone la colonna
  const meta = await apiJson(token2, 'GET', '/svc/storage/api/v1/entities/s3_credential/meta');
  assert.equal(meta.status, 200, `meta must succeed, got ${meta.status}`);
  assert.ok(!JSON.stringify(meta.json).includes('secret_key_ciphertext'),
    'G3: entity meta served to the FE must not expose the never-wire column — a permanently-empty UI column is nonsense');

  // G4 — canale interno intatto: PutObject firmato reale con la credenziale emessa
  const s3 = new S3Client({
    endpoint: `${BE}/svc/storage/s3`, forcePathStyle: true, region: 'us-east-1', maxAttempts: 1,
    credentials: { accessKeyId, secretAccessKey: issue.json.secret_key },
  });
  const payload = randomBytes(1024);
  const key = `redaction/proof-${randomBytes(3).toString('hex')}.bin`;
  await s3.send(new PutObjectCommand({ Bucket: nsCode, Key: key, Body: payload }));
  const digestRow = psql(`SELECT encode(v.sha256, 'hex') FROM storage.object_versions v JOIN storage.objects o ON o.uuid = v.object_uuid JOIN storage.namespaces n ON n.uuid = o.namespace_uuid WHERE n.code = '${nsCode}' AND o.key = '${key}'`);
  assert.equal(digestRow, createHash('sha256').update(payload).digest('hex'),
    'G4: the internal verifier channel must stay intact — signed ingest works and bytes match sha256');

  // G5 — fabric PII intatta: le colonne secured CRM restano nel censimento
  const crmCensus = psql(`SELECT endpoints->'fieldsecurity' FROM public.service_registry WHERE code = 'crm' ORDER BY updated_at DESC LIMIT 1`);
  assert.ok(crmCensus.length > 10, 'G5 sharpness: the crm fieldsecurity census must exist — never a vacuous pass');
  assert.ok(crmCensus.includes('email') || crmCensus.includes('tax_code'),
    'G5: the CRM PII columns must REMAIN in the census — their grant-gated profile is legitimate and untouched');
});
