/**
 * S4.3 byte-path core — persistent end-user spec (wrapper step 2: RED first).
 *
 * Binding contract: scripts/object-storage-contract/storage-contract.json —
 * byte_path "client → BE /svc/storage → storage service → SeaweedFS ingest →
 * private; NEVER direct object-store write"; tickets random 256-bit sha256-
 * hashed; L1/L2 sync pre-commit gates; serving fail-closed even for admins.
 *
 * End-user results pinned here (never mechanism):
 *  - upload file through the real gateway → bytes land byte-exact, sha256
 *    integrity, metadata committed, scan gates recorded
 *  - download through a ticket URL → byte-exact round-trip
 *  - pending versions are undownloadable by EVERYONE including admins (D1)
 *  - L1 hash-reputation and L2 structural rejections happen BEFORE any
 *    metadata commit
 *  - tickets are use-and-throw capability tokens, hash-only at rest
 *  - org_uuid propagates gateway→service end-to-end (tenant recording)
 *
 * Run: node --test scripts/object-storage-s4-3.test.mjs  (real stack required)
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mintEphemeralAdminActor, mintEphemeralUserActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE = 'http://localhost:3001';
const sha256hex = (buf) => createHash('sha256').update(buf).digest('hex');
const psql = (sql) =>
  execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();

async function api(token, method, path, body, rawBuf) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  let payload;
  if (rawBuf) {
    payload = rawBuf;
    headers['content-type'] = 'application/octet-stream';
  } else if (body !== undefined) {
    payload = JSON.stringify(body);
    headers['content-type'] = 'application/json';
  }
  return fetch(`${BE}${path}`, { method, headers, body: payload, signal: AbortSignal.timeout(30000) });
}
async function apiJson(token, method, path, body) {
  const res = await api(token, method, path, body);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* non-json */
  }
  return { status: res.status, json, text };
}

test('S4.3 byte-path core: static transcription gates + live end-user proof on real stack', async (t) => {
  // ---------- STATIC TRANSCRIPTION GATES ----------
  const sdkRouter = readFileSync('D:/git/primebrick/primebrick-v3-sdk/src/http/rpc-router.ts', 'utf8');
  assert.match(
    sdkRouter,
    /body_format\?:\s*"form"\s*\|\s*"binary"/,
    'SDK RpcRoute.body_format closed union must widen to include "binary" (octet-stream upload kind)',
  );

  const sdkTypes = readFileSync('D:/git/primebrick/primebrick-v3-sdk/src/auth/types.ts', 'utf8');
  assert.match(sdkTypes, /org_uuid/, 'GAP-1: AuthUser must carry org_uuid (tenant key propagation)');
  const sdkSerializer = readFileSync('D:/git/primebrick/primebrick-v3-sdk/src/auth/auth-user-serializer.ts', 'utf8');
  assert.match(
    sdkSerializer,
    /x-user-org-uuid/i,
    'GAP-1: gateway serializer must emit x-user-org-uuid (sealed like every x-user-* header)',
  );

  const beProxy = readFileSync('D:/git/primebrick/primebrick-be-v3/src/modules/proxy/proxy-service.ts', 'utf8');
  assert.match(beProxy, /Buffer\.isBuffer|arrayBuffer|readRawBody|bufferRequestBody/, 'GAP-2: proxy must forward non-JSON bodies as raw bytes, not ext-json re-serialization');
  assert.match(beProxy, /content-type/i, 'GAP-2: client content-type must survive the proxy hop');

  const actionsRoute = readFileSync('D:/git/primebrick/primebrick-us-v3/storage/src/controllers/http/actions-route.ts', 'utf8');
  for (const action of ['create_presigned_upload_url', 'upload_object', 'create_presigned_download_url', 'download_object']) {
    assert.ok(actionsRoute.includes(action), `actions-route must declare the contract byte-path action ${action}`);
  }

  const artifact = readFileSync('scripts/object-storage-contract/storage-schema.sql', 'utf8');
  assert.match(artifact, /threat_intel_hashes/i, 'artifact schema must define the threat_intel_hashes store backing the L1 sync gate');

  // ---------- LIVE END-USER GATES (real stack) ----------
  const admin = await mintEphemeralAdminActor();
  const user = await mintEphemeralUserActor();
  try {
    const adminToken = await loginActor(admin);
    const userToken = await loginActor(user);

    // setup: namespace for uploads
    const nsCode = 's43ns' + randomBytes(3).toString('hex');
    const nsRes = await apiJson(adminToken, 'POST', '/svc/storage/api/v1/entities/namespace', {
      entity: { code: nsCode, display_name: 'S4.3 Spec NS', visibility: 'private', status: 'active' },
    });
    assert.equal(nsRes.status, 201, `namespace setup create must succeed, got ${nsRes.status}: ${nsRes.text.slice(0, 200)}`);
    const nsUuid = nsRes.json?.uuid ?? nsRes.json?.entity?.uuid ?? nsRes.json?.record?.uuid;
    assert.ok(nsUuid, 'namespace uuid must be returned');

    // G1 — RBAC denial: user without storage.upload cannot mint upload tickets
    const denied = await apiJson(userToken, 'POST', '/svc/storage/api/v1/actions/create_presigned_upload_url', {
      namespace_uuid: nsUuid,
      key: 'evil.bin',
      mime: 'application/octet-stream',
      size_bytes: 10,
    });
    assert.equal(denied.status, 403, `non-privileged user must be denied upload ticket issuance (got ${denied.status})`);

    // G2 — anonymous denial
    const anon = await apiJson(null, 'POST', '/svc/storage/api/v1/actions/create_presigned_upload_url', {
      namespace_uuid: nsUuid,
      key: 'x',
      mime: 'application/octet-stream',
      size_bytes: 1,
    });
    assert.equal(anon.status, 401, `anonymous must get 401 (got ${anon.status})`);

    // G3 — ticket issuance: shape + hash-only at rest
    const payload = Buffer.concat([randomBytes(2048), Buffer.from([0xff, 0xfe, 0x00, 0x80, 0x81, 0xc3, 0x28])]); // non-utf8 corruption canary
    const issue = await apiJson(adminToken, 'POST', '/svc/storage/api/v1/actions/create_presigned_upload_url', {
      namespace_uuid: nsUuid,
      key: 'canary.bin',
      mime: 'application/octet-stream',
      size_bytes: payload.length,
    });
    assert.equal(issue.status, 200, `upload ticket issuance must succeed, got ${issue.status}: ${issue.text.slice(0, 300)}`);
    const uploadUrl = issue.json?.upload_url;
    const ticket = issue.json?.ticket;
    assert.ok(typeof uploadUrl === 'string' && uploadUrl.includes('upload_object'), 'response must carry upload_url pointing at upload_object');
    assert.ok(typeof ticket === 'string' && ticket.length >= 48, 'ticket must be a long random capability');
    const stored = psql(`SELECT token_hash FROM storage.access_tickets ORDER BY created_at DESC LIMIT 1`);
    const tokenHash = stored.split('|')[0];
    assert.match(tokenHash ?? '', /^[0-9a-f]{64}$/, 'ticket must be stored as sha256 hash only');
    assert.notEqual(tokenHash, ticket, 'raw ticket must never be persisted');
    assert.equal(sha256hex(Buffer.from(ticket)), tokenHash, 'stored hash must be sha256 of the raw ticket');

    // G4 — garbage ticket rejection
    const badTicket = await api(adminToken, 'PUT', `/svc/storage/api/v1/actions/upload_object?ticket=${'0'.repeat(64)}`, undefined, payload);
    assert.ok([401, 403, 404].includes(badTicket.status), `unknown ticket must be rejected (got ${badTicket.status})`);

    // G5 — the upload itself: byte-exact commit through the real gateway
    const up = await api(adminToken, 'PUT', `/svc/storage/api/v1/actions/upload_object?ticket=${encodeURIComponent(ticket)}`, undefined, payload);
    assert.ok(up.status >= 200 && up.status < 300, `upload must succeed, got ${up.status}: ${(await up.text()).slice(0, 300)}`);
    const objRow = psql(
      `SELECT o.uuid, o.key, coalesce(o.org_uuid::text,''), ov.sha256, ov.size_bytes, ov.scan_state FROM storage.objects o JOIN storage.object_versions ov ON ov.object_uuid = o.uuid WHERE o.key = 'canary.bin' ORDER BY o.created_at DESC LIMIT 1`,
    );
    const [objUuid, objKey, objOrg, objSha, objSize, objScan] = objRow.split('|');
    assert.equal(objKey, 'canary.bin', 'object row must exist after commit');
    assert.equal(objSha, sha256hex(payload), 'committed sha256 must match the uploaded bytes exactly (byte-exactness through every hop)');
    assert.equal(Number(objSize), payload.length, 'committed size must match');
    assert.equal(objScan, 'clean', 'with L1/L2 passed and L3 disabled in dev, the committed version must be clean');

    // G6 — scan events recorded for both sync layers
    const events = psql(
      `SELECT string_agg(layer, ',' ORDER BY layer) FROM storage.scan_events WHERE object_version_uuid = (SELECT uuid FROM storage.object_versions WHERE object_uuid = '${objUuid}' LIMIT 1)`,
    );
    assert.ok(events.includes('l1_hash_reputation'), 'L1 scan event must be recorded');
    assert.ok(events.includes('l2_structural_validation'), 'L2 scan event must be recorded');

    // G7 — use-and-throw: the same ticket cannot upload twice
    const reuse = await api(adminToken, 'PUT', `/svc/storage/api/v1/actions/upload_object?ticket=${encodeURIComponent(ticket)}`, undefined, payload);
    assert.ok(reuse.status >= 400 && reuse.status < 500, `ticket reuse must be rejected (got ${reuse.status})`);

    // G8 — L2 structural rejection: executable magic is policy-rejected pre-commit
    const mzPayload = Buffer.concat([Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00]), randomBytes(512)]);
    const mzIssue = await apiJson(adminToken, 'POST', '/svc/storage/api/v1/actions/create_presigned_upload_url', {
      namespace_uuid: nsUuid,
      key: 'evil.exe',
      mime: 'application/octet-stream',
      size_bytes: mzPayload.length,
    });
    assert.equal(mzIssue.status, 200);
    const mzUp = await api(adminToken, 'PUT', `/svc/storage/api/v1/actions/upload_object?ticket=${encodeURIComponent(mzIssue.json.ticket)}`, undefined, mzPayload);
    assert.ok(mzUp.status >= 400 && mzUp.status < 500, `executable-magic upload must be rejected by L2 (got ${mzUp.status})`);
    assert.equal(psql(`SELECT count(*) FROM storage.objects WHERE key = 'evil.exe'`), '0', 'rejected upload must never commit metadata');

    // G9 — L1 hash reputation rejection: seed the threat store, upload must be refused pre-commit
    const malware = randomBytes(1024);
    const malwareHash = sha256hex(malware);
    psql(`INSERT INTO storage.threat_intel_hashes (sha256, source) VALUES ('${malwareHash}', 'spec-seed') ON CONFLICT DO NOTHING`);
    const l1Issue = await apiJson(adminToken, 'POST', '/svc/storage/api/v1/actions/create_presigned_upload_url', {
      namespace_uuid: nsUuid,
      key: 'malware.bin',
      mime: 'application/octet-stream',
      size_bytes: malware.length,
    });
    assert.equal(l1Issue.status, 200);
    const l1Up = await api(adminToken, 'PUT', `/svc/storage/api/v1/actions/upload_object?ticket=${encodeURIComponent(l1Issue.json.ticket)}`, undefined, malware);
    assert.ok(l1Up.status >= 400 && l1Up.status < 500, `blocklisted-hash upload must be rejected by L1 (got ${l1Up.status})`);
    assert.equal(psql(`SELECT count(*) FROM storage.objects WHERE key = 'malware.bin'`), '0', 'L1-rejected upload must never commit metadata');

    // G10 — org end-to-end: the object recorded the caller org_uuid (GAP-1 header propagation proof)
    const acmeOrg = psql(`SELECT uuid FROM public.organizations LIMIT 1`);
    if (acmeOrg) {
      assert.equal(objOrg, acmeOrg, `object org_uuid must equal the caller organization (GAP-1 end-to-end); got '${objOrg}' vs '${acmeOrg}'`);
    }

    // G11 — download round-trip byte-exact
    const dlIssue = await apiJson(adminToken, 'POST', '/svc/storage/api/v1/actions/create_presigned_download_url', { object_uuid: objUuid });
    assert.equal(dlIssue.status, 200, `download ticket issuance must succeed, got ${dlIssue.status}: ${dlIssue.text.slice(0, 300)}`);
    const dlTicket = dlIssue.json?.ticket;
    assert.ok(dlTicket, 'download ticket must be returned');
    // Ratified semantics (plan :385/:427/:757 — users = "login + ticket", never
    // ticket instead of login): the byte-leg is exercised WITH the session —
    // tickets are defense-in-depth over authentication, browser-native flows
    // (img src, a download) carry cookies same-origin anyway. Anonymous internet
    // sharing belongs ONLY to the published-assets perimeter (future slice).
    const dl = await fetch(`${BE}/svc/storage/api/v1/actions/download_object?ticket=${encodeURIComponent(dlTicket)}`, {
      headers: { cookie: `access_token=${adminToken}` },
      signal: AbortSignal.timeout(30000),
    });
    assert.equal(dl.status, 200, `download with session must succeed, got ${dl.status}`);
    const dlBuf = Buffer.from(await dl.arrayBuffer());
    assert.equal(sha256hex(dlBuf), sha256hex(payload), 'downloaded bytes must be byte-exact the uploaded payload');
    assert.equal(dlBuf.length, payload.length, 'download length must match');

    // G11b — ratified invariant: the anonymous byte-leg MUST be denied even with a
    // valid ticket (the only internet-anonymous surface is the published-assets
    // perimeter). A fresh ticket is minted because tickets are single-use.
    const dlIssue2 = await apiJson(adminToken, 'POST', '/svc/storage/api/v1/actions/create_presigned_download_url', { object_uuid: objUuid });
    assert.equal(dlIssue2.status, 200, 'second download ticket issuance must succeed');
    const anonDl = await fetch(`${BE}/svc/storage/api/v1/actions/download_object?ticket=${encodeURIComponent(dlIssue2.json?.ticket)}`, { signal: AbortSignal.timeout(30000) });
    assert.equal(anonDl.status, 401, `anonymous byte-leg must be denied at the edge even with a valid ticket (got ${anonDl.status}) — published-assets is the only anonymous perimeter`);

    // G12 — serving gate fail-closed: pending versions undownloadable by EVERYONE including admins (D1)
    psql(`UPDATE storage.object_versions SET scan_state = 'pending' WHERE object_uuid = '${objUuid}'`);
    const pendIssue = await apiJson(adminToken, 'POST', '/svc/storage/api/v1/actions/create_presigned_download_url', { object_uuid: objUuid });
    assert.notEqual(pendIssue.status, 200, `download ticket issuance for a pending version must be denied even to admins (got ${pendIssue.status})`);
    psql(`UPDATE storage.object_versions SET scan_state = 'clean' WHERE object_uuid = '${objUuid}'`);
  } finally {
    await destroyEphemeralActor(admin).catch(() => {});
    await destroyEphemeralActor(user).catch(() => {});
  }
});
