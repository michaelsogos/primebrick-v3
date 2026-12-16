/**
 * S4.5 — credential issuance UX end-user contract (design ratificato sessione 6:
 * la create/rotate sono le CRUD counterpart — sheet guidata da meta pagina,
 * issuance È create.single via crud_action, after-save-success ricarica il
 * contenuto sheet dal chunk remote, pattern recovery-codes di piattaforma —
 * KMS piece 11 consumer #2).
 *
 * End-user results, never mechanism:
 *
 *  G1 — the create CTA rides issuance: served meta actions carry create.single
 *       whose endpoint IS the issuance route — no naked entity create exists
 *       where an admin could hand-type a secret
 *  G2 — the create route declaration serves the journal: presentation sheet,
 *       form placements WITHOUT the secret column (hand-typed secrets are
 *       impossible by construction), and the after-create-success declaration
 *       pointing at the remote secret sheet
 *  G3 — the remote sheet is real: nav.sheets declares it AND its component
 *       chunk serves actual JS bytes via module-assets (a declared-but-404
 *       chunk is a broken journal, not a pass)
 *  G4 — rotation is a real end-user recovery: rotate returns the new secret
 *       exactly once; the OLD secret is rejected on a real signed PutObject
 *       and the NEW secret succeeds — recovery-is-rotation, verifiable physics
 *  G5 — regression anchor: issuance still issues and the secret never appears
 *       on any read afterwards (the writeMode contract is unbroken)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mintEphemeralAdminActor, loginActor } from './test-auth-actor.mjs';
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

async function putObject(accessKeyId, secretKey, bucket, key) {
  const client = new S3Client({
    endpoint: 'http://127.0.0.1:3001/svc/storage/s3',
    region: 'us-east-1',
    credentials: { accessKeyId, secretAccessKey: secretKey },
    forcePathStyle: true,
  });
  try {
    await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: 'credential-ux spec probe' }));
    return { ok: true };
  } catch (e) {
    return { ok: false, code: e?.Code ?? e?.name ?? 'unknown' };
  }
}

test('credential issuance UX — the recovery-codes journal end-to-end', async (t) => {
  const actor = await mintEphemeralAdminActor();
  const token = await loginActor(actor);
  assert.ok(token, 'admin login must succeed');

  const nsCode = `ux${randomBytes(5).toString('hex')}`;
  const ns = await apiJson(token, 'POST', '/svc/storage/api/v1/entities/namespace', {
    entity: { code: nsCode, display_name: `cred-ux spec ${nsCode}`, visibility: 'private', description: 'credential ux spec' },
  });
  assert.equal(ns.status, 201, `namespace create: ${ns.status} ${ns.text.slice(0, 150)}`);

  // G1 — create.single IS issuance: served meta actions for s3_credential.
  const meta = await apiJson(token, 'GET', '/svc/storage/api/v1/entities/s3_credential/meta');
  assert.equal(meta.status, 200, `meta must serve, got ${meta.status}`);
  const actions = meta.json?.actions ?? [];
  const createSingle = actions.find((a) => a.op === 'create.single');
  assert.ok(createSingle, 'G1 sharpness: create.single must exist in the actions contract');
  assert.equal(createSingle.enabled, true, 'G1: create.single must be enabled — issuance is the birth of a credential');
  assert.ok(
    (createSingle.endpoint?.path ?? '').includes('issue_s3_credential'),
    `G1: create.single endpoint must BE the issuance route (crud_action claim) — got ${createSingle.endpoint?.path ?? 'none'}`,
  );

  // G2 — the create route declaration serves the journal shape.
  const navRow = psql(`SELECT COALESCE(endpoints::text, '') FROM public.service_registry WHERE code = 'storage'`);
  assert.ok(navRow.length > 100, 'G2 sharpness: storage nav declaration must be registered');
  const createRoute = psql(`SELECT COUNT(*) FROM public.service_registry WHERE code = 'storage' AND endpoints::text LIKE '%/system/storage/s3_credentials/create%'`);
  assert.ok(Number(createRoute) >= 1, 'G2: the create route must be declared (the archetype renders it)');
  assert.ok(navRow.includes('"presentation":"sheet"') || navRow.includes('"presentation": "sheet"'),
    'G2: the create route must declare presentation sheet — the journal opens in the host sheet surface');
  assert.ok(navRow.includes('credential_secret') || navRow.includes('credential-secret'),
    'G2: the after-create-success declaration must point at the remote secret sheet');
  const secretInCreateForm = psql(`SELECT COUNT(*) FROM public.service_registry WHERE code = 'storage' AND endpoints::text ~ '/system/storage/s3_credentials/create.{0,2000}secret_key_ciphertext'`);
  assert.equal(Number(secretInCreateForm), 0,
    'G2: the create form placements must NEVER include the secret column — hand-typed secrets are impossible by construction');

  // G3 — the remote sheet exists and serves real bytes.
  assert.ok(navRow.includes('"sheets"'), 'G3 sharpness: nav.sheets must be declared');
  const assetsProbe = await apiJson(token, 'GET', '/svc/storage/api/v1/module-assets/storage-sheets.js');
  assert.equal(assetsProbe.status, 200,
    `G3: the sheet chunk must serve real JS bytes via module-assets — a declared-but-404 chunk is a broken journal (got ${assetsProbe.status})`);
  assert.ok((assetsProbe.text ?? '').length > 500, 'G3: the chunk must be non-trivial real content');
  assert.ok((assetsProbe.text ?? '').includes('mountSheet'),
    'G3: the chunk must export the mountSheet entry contract');

  // G4 — rotation is real end-user recovery.
  const issue = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/issue_s3_credential', {
    entity: {  
      label: `rotateme-${nsCode}`, namespace_code: nsCode,
      permissions: ['storage.upload', 'storage.download'],
    },
  });
  assert.equal(issue.status, 200, `issuance: ${issue.status} ${issue.text.slice(0, 200)}`);
  const oldKey = issue.json.access_key_id;
  const oldSecret = issue.json.secret_key;
  const uuid = issue.json.uuid;

  // sharpness: the OLD pair works BEFORE rotation — otherwise the rejection proves nothing
  const before = await putObject(oldKey, oldSecret, nsCode, 'probe-before.txt');
  assert.equal(before.ok, true, `G4 sharpness: the old credential must work BEFORE rotation (got ${before.code ?? 'ok'})`);

  const rotate = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/rotate_s3_credential', { uuid });
  assert.equal(rotate.status, 200,
    `G4: the rotate endpoint must exist and succeed — end-user recovery is rotation (got ${rotate.status}: ${rotate.text.slice(0, 150)})`);
  assert.ok(rotate.json?.secret_key && rotate.json.secret_key !== oldSecret,
    'G4: rotation must return a NEW secret exactly once in its response');
  assert.equal(rotate.json?.access_key_id, oldKey,
    'G4: the access key id survives rotation — the machine identity is stable, only the secret rotates');

  const afterOld = await putObject(oldKey, oldSecret, nsCode, 'probe-old.txt');
  assert.equal(afterOld.ok, false,
    'G4: the OLD secret must be rejected after rotation — recovery-is-rotation means the old secret dies');
  const afterNew = await putObject(oldKey, rotate.json.secret_key, nsCode, 'probe-new.txt');
  assert.equal(afterNew.ok, true,
    `G4: the NEW secret must sign real PutObjects immediately (got ${afterNew.code ?? 'fail'})`);

  // G5 — regression: the secret never appears on reads after the journal.
  const detail = await apiJson(token, 'GET', `/svc/storage/api/v1/entities/s3_credential/${uuid}`);
  assert.equal(detail.status, 200);
  const detailRow = detail.json?.entity ?? detail.json ?? {};
  assert.equal(detailRow.secret_key_ciphertext, undefined,
    'G5: after the journal the secret is never retrievable — writeMode contract unbroken');
});
