/**
 * S4.4-security — writeMode:"only" end-user contract (ARCH super-feature,
 * ratified sessione 5g: unified writeMode enum full|once|only, hard-cut of
 * the writeOnce decorator, audit fact-of-change senza valori).
 *
 * End-user results, never mechanism:
 *
 *  G1 — the fieldsecurity census never carries the secret column (the grant
 *       vocabulary cannot offer what must never be granted)
 *  G2 — even a forced/legacy grant row in role_mappings yields NOTHING on the
 *       wire: no plaintext, no ciphertext — column absent in list AND detail.
 *       The value never leaves PG on generic read paths, so no grant can
 *       ever materialize it
 *  G3 — served meta DOES carry the column with the derived write_only fact
 *       (the audit affordance needs it — parallel to secured), and never an
 *       authored lie: the FE learns the column is write-only from meta
 *  G4 — the internal channel is unaffected: issuance + a real signed PutObject
 *       still succeed (the verifier reads through the explicit code-authored
 *       door — svc.find/query — never the generic paths)
 *  G5 — the PII fieldsecurity fabric is intact: CRM customer secured columns
 *       REMAIN in the census (their profile is legitimately grant-gated)
 *  G6 — write-echoes never carry the secret: a direct CRUD update response
 *       does not echo the writeOnly column value back
 *  G7 — writeMode:"once" hard-cut regression: the CRM onboarding pair is
 *       still frozen — an update attempting to change it is rejected exactly
 *       as before the migration (end-user behavior unchanged)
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

test('writeMode:"only" — il secret non viaggia MAI sulle read-path generiche, a prescindere dai grant', async (t) => {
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
    entity: {  
      label: `redaction-${nsCode}`, namespace_code: nsCode,
      permissions: ['storage.upload', 'storage.download'],
    },
  });
  assert.equal(issue.status, 200, `issuance: ${issue.status} ${issue.text.slice(0, 200)}`);
  const accessKeyId = issue.json.access_key_id;

  // G1 — census fieldsecurity: la colonna secret non deve mai apparire.
  // Sharpness anchor: the storage service IS registered (row exists and is
  // fresh — never a vacuous empty-query pass). The fieldsecurity axis itself
  // may be entirely ABSENT: storage's only secured column is the secret, so
  // with write_only exclusion the census legitimately vanishes — you cannot
  // grant what does not exist.
  const registry = psql(`SELECT COALESCE((endpoints->'fieldsecurity')::text, '') FROM public.service_registry WHERE code = 'storage'`);
  assert.ok(psql(`SELECT code FROM public.service_registry WHERE code = 'storage'`).includes('storage'),
    'G1 sharpness: the storage service must be registered — a missing row can never vacuously pass this gate');
  assert.ok(!registry.includes('secret_key_ciphertext'),
    'G1: the secret column must be ABSENT from the storage fieldsecurity census — the vocabulary cannot offer a grant for never-wire material');

  // G2 — grant legacy/malevolo forzato in role_mappings: il wire resta cieco comunque
  await grantFieldsecurity(actor.username, [
    'fieldsecurity.s3_credential.secret_key_ciphertext.read',
    'fieldsecurity.s3_credential.secret_key_ciphertext.export',
  ]);
  t.after(() => revokeFieldsecurityGrants().catch(() => {}));
  const token2 = await loginActor(actor);
  const list = await apiJson(token2, 'GET', '/svc/storage/api/v1/entities/s3_credential/list');
  assert.equal(list.status, 200, `list must succeed, got ${list.status}`);
  const row = rowsOf(list.json).find((r) => r.access_key_id === accessKeyId);
  assert.ok(row, 'the issued credential must appear in the list');
  assert.equal(row.secret_key_ciphertext, undefined,
    'G2: even WITH a forced read grant the wire list must NEVER carry the secret — the value never leaves PG on generic read paths');
  assert.ok(!JSON.stringify(row).includes('enc:v1:'), 'G2: no ciphertext shape anywhere in the wire row');
  const detail = await apiJson(token2, 'GET', `/svc/storage/api/v1/entities/s3_credential/${row.uuid}`);
  const ent = detail.json?.entity ?? detail.json ?? {};
  assert.equal(ent.secret_key_ciphertext, undefined,
    'G2: the detail read must NEVER carry the secret either — grant or no grant');
  assert.ok(!JSON.stringify(ent).includes('enc:v1:'), 'G2: no ciphertext in the detail wire row');

  // G3 — meta servita PORTA la colonna col fatto write_only derivato (affordance audit)
  const meta = await apiJson(token2, 'GET', '/svc/storage/api/v1/entities/s3_credential/meta');
  assert.equal(meta.status, 200, `meta must succeed, got ${meta.status}`);
  const metaCols = meta.json?.columns ?? meta.json?.meta?.columns ?? [];
  const secretCol = metaCols.find((c) => c.key === 'secret_key_ciphertext');
  assert.ok(secretCol, 'G3: the secret column must be present in served meta — the audit affordance cross-references it');
  assert.equal(secretCol.write_only, true,
    'G3: the served meta must carry the DERIVED write_only fact on the column — parallel to secured, never authored');

  // G4 — canale interno intatto: PutObject firmato reale con la credenziale emessa
  const s3 = new S3Client({
    endpoint: `${BE}/svc/storage/s3`, forcePathStyle: true, region: 'us-east-1', maxAttempts: 1,
    credentials: { accessKeyId, secretAccessKey: issue.json.secret_key },
  });
  const payload = randomBytes(1024);
  const key = `redaction/proof-${randomBytes(3).toString('hex')}.bin`;
  await s3.send(new PutObjectCommand({ Bucket: nsCode, Key: key, Body: payload }));
  const digestRow = psql(`SELECT v.sha256 FROM storage.object_versions v JOIN storage.objects o ON o.uuid = v.object_uuid JOIN storage.namespaces n ON n.uuid = o.namespace_uuid WHERE n.code = '${nsCode}' AND o.key = '${key}'`);
  assert.equal(digestRow, createHash('sha256').update(payload).digest('hex'),
    'G4: the internal verifier channel must stay intact — signed ingest works and bytes match sha256');

  // G5 — fabric PII intatta: le colonne secured CRM restano nel censimento
  const crmCensus = psql(`SELECT endpoints->'fieldsecurity' FROM public.service_registry WHERE code = 'crm' ORDER BY updated_at DESC LIMIT 1`);
  assert.ok(crmCensus.length > 10, 'G5 sharpness: the crm fieldsecurity census must exist — never a vacuous pass');
  assert.ok(crmCensus.includes('email') || crmCensus.includes('tax_code'),
    'G5: the CRM PII columns must REMAIN in the census — their grant-gated profile is legitimate and untouched');

  // G6 — echo write-path mai col secret: update CRUD diretto non riecheggia il valore
  const echo = await apiJson(token2, 'PATCH', `/svc/storage/api/v1/entities/s3_credential/${row.uuid}`, {
    entity: { secret_key_ciphertext: `rotated-${randomBytes(8).toString('hex')}` },
  });
  assert.ok(!echo.text.includes('rotated-'),
    'G6: the update echo must NEVER carry the writeOnly value back — write path open, echo blind');

  // G7 — hard-cut regression: writeMode:"once" CRM — onboarding_at resta frozen
  const cust = await apiJson(token, 'POST', '/svc/crm/api/v1/entities/customer', {
    entity: {
      display_name: `wm-regression-${nsCode}`, status: 'ACTIVE',
      // the IanaOf pair writes atomically — instant + zone together
      onboarding_at: new Date('2024-01-15T10:00:00Z').toISOString(), onboarding_time_zone: 'Europe/Rome',
    },
  });
  assert.equal(cust.status, 201, `customer create: ${cust.status} ${cust.text.slice(0, 200)}`);
  const custUuid = cust.json?.entity?.uuid ?? cust.json?.uuid;
  assert.ok(custUuid, 'customer uuid must be present');
  const freeze = await apiJson(token, 'PATCH', `/svc/crm/api/v1/entities/customer/${custUuid}`, {
    entity: { onboarding_at: new Date('2025-06-01T10:00:00Z').toISOString() },
  });
  assert.ok(freeze.status >= 400,
    `G7: writeMode:"once" must still freeze after the hard-cut — updating a set onboarding_at must be rejected, got ${freeze.status}: ${freeze.text.slice(0, 150)}`);
});
