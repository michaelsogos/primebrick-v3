/**
 * drive-s3-grants.test.mjs — END-USER spec of slice S-GRANTS of the drive lane
 * (feature-drive-file-explorer, ratifiche utente verbatim 2026-12-20 — BINDING):
 *
 *  - rights = 4: read/write/delete/share — delete SEPARATE from write
 *  - grantee = user/org/team — NEVER role (RBAC and ACL are orthogonal pure:
 *    RBAC decides capability, ACL decides rows)
 *  - pure additive ACL, no deny: base state file = owner ALL, everything else
 *    NULL (absence, never deny); without rights you don't even SEE the file,
 *    with minimum read you see it
 *  - visibility DEAD as an access mechanism — inert ux label only
 *  - inheritance: files inherit the grants of the (virtual) folders containing
 *    them — grants attach to object XOR (namespace,prefix); resolution = union
 *    of object grants + ancestor-prefix grants, additive only
 *  - no implicit admin bypass — break-glass only via audited object_grant
 *  - team in vocabulary, membership resolution when the orgs lane builds it
 *
 * The two security holes this slice closes (census-confirmed):
 *  - DOWNLOAD hole: anyone with the AVALON_DOWNLOAD RBAC capability downloads
 *    ANY object by guessing the uuid — the org check fails open when the
 *    object or the actor is org-less (bytepath.initDownload)
 *  - UPLOAD hole: anyone with AVALON_UPLOAD writes into another user's
 *    namespace by guessing its uuid (bytepath.initUpload)
 *
 * The user truth after the slice (what this spec measures, HTTP end-user
 * level through the real gateway — RBAC held constant: every actor is an
 * admin, so ONLY the ACL layer discriminates):
 *
 *  G1  owner regression — the owner downloads his own file, bytes exact
 *  G2  explorer-path negative stays tight: stranger B probing files_download_init
 *      on A's object gets 404, never bytes (existence-hiding regression)
 *  G3  DOWNLOAD HOLE CLOSED: B hitting the GENERIC create_presigned_download_url
 *      on A's object uuid gets 404 — before the fix it minted a ticket
 *  G4  UPLOAD HOLE CLOSED: B hitting the GENERIC create_presigned_upload_url
 *      into A's namespace gets 404 — before the fix it minted a ticket
 *  G5  user-grant read: with an object grant [read] for C, C downloads A's
 *      file byte-exact — the grant is honored end-to-end
 *  G6  read-only is not write: C (read-only) cannot mint an upload ticket for
 *      a new version of A's file through the generic surface
 *  G7  write grant: upgrading C to [read,write] lets C upload a new version
 *      of A's file — new version_seq on the SAME object, owner unchanged
 *  G8  delete separation: C with [read,write] cannot delete A's object;
 *      after adding delete he can — write never implies delete
 *  G9  prefix inheritance: a grant on (namespace,'shared-docs/') lets C read
 *      a file he was never object-granted — while a file OUTSIDE the prefix
 *      stays invisible
 *  G10 prefix write inheritance: C drops a NEW file inside the shared prefix
 *      in A's namespace — lands, owner pinned to C, visible in A's listing
 *  G11 org grant: an org-wide grant lets org-mate D read — D never had any
 *      user-grant
 *  G12 existence-hiding indistinguishability: B's answer probing an existing
 *      object is byte-identical in shape to probing a nonexistent uuid —
 *      existence never leaks through the generic surface
 *  G13 owner keeps everything after every grant exists — additive never
 *      subtracts (download + delete own remaining file)
 *
 * Run: node scripts/drive-s3-grants.test.mjs  (host; stack up — never in
 * parallel with other heavyweight specs, doctrine ledgered S-VERSIONING)
 */
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';

function psql(sql) {
  const r = spawnSync('docker', ['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', 'primebrick', '-tAc', sql], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr.slice(0, 300)}`);
  return r.stdout.trim();
}

// ── HTTP helpers — the same wire the browser itself uses ────────────────────
async function rpc(token, action, body) {
  const res = await fetch(`${BE_BASE}/svc/avalon/api/v1/actions/${action}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
    body: JSON.stringify(body ?? {}),
    signal: AbortSignal.timeout(15_000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* raw */ }
  return { status: res.status, json, text };
}

/** Explorer upload path: files_upload_init -> anonymous byte leg -> object_uuid. */
async function uploadBytes(token, prefix, name, content) {
  const bytes = Buffer.from(content, 'utf8');
  const init = await rpc(token, 'files_upload_init', { prefix, name, mime: 'text/plain', size_bytes: bytes.length });
  assert.equal(init.status, 200, `files_upload_init must succeed for fixture: ${init.text.slice(0, 200)}`);
  const up = await fetch(`${BE_BASE}${init.json.upload_url}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
    body: bytes,
    signal: AbortSignal.timeout(15_000),
  });
  const upText = await up.text();
  let upJson = null;
  try { upJson = JSON.parse(upText); } catch { /* raw */ }
  assert.equal(up.status, 200, `byte leg must succeed for fixture: ${upText.slice(0, 200)}`);
  assert.ok(upJson?.object_uuid, `upload must return object_uuid: ${upText.slice(0, 200)}`);
  return upJson.object_uuid;
}

/** Explorer download path: files_download_init -> byte leg -> status+bytes. */
async function downloadBytes(token, objectUuid) {
  const init = await rpc(token, 'files_download_init', { object_uuid: objectUuid });
  if (init.status !== 200) return { status: init.status, body: null, initBody: init.text };
  const dl = await fetch(`${BE_BASE}${init.json.download_url}`, {
    headers: { cookie: `access_token=${token}` },
    signal: AbortSignal.timeout(15_000),
  });
  return { status: dl.status, body: Buffer.from(await dl.arrayBuffer()), initBody: null };
}

/** Insert a grant row directly — the share slice's write path does not exist
 *  yet (ratified scope): the proof inserts what the enforcement must honor. */
function insertObjectGrant(objectUuid, granteeType, granteeId, rights) {
  const id = crypto.randomUUID();
  psql(`INSERT INTO avalon.object_grants (uuid, object_uuid, grantee_type, grantee_id, rights, created_by, updated_by, version) VALUES ('${id}', '${objectUuid}', '${granteeType}', '${granteeId}', '{${rights.join(',')}}', 'spec:s3-grants', 'spec:s3-grants', 1)`);
  return id;
}
function insertPrefixGrant(namespaceUuid, prefix, granteeType, granteeId, rights) {
  const id = crypto.randomUUID();
  psql(`INSERT INTO avalon.object_grants (uuid, object_uuid, namespace_uuid, prefix, grantee_type, grantee_id, rights, created_by, updated_by, version) VALUES ('${id}', NULL, '${namespaceUuid}', '${prefix}', '${granteeType}', '${granteeId}', '{${rights.join(',')}}', 'spec:s3-grants', 'spec:s3-grants', 1)`);
  return id;
}
function updateGrantRights(grantUuid, rights) {
  psql(`UPDATE avalon.object_grants SET rights = '{${rights.join(',')}}' WHERE uuid = '${grantUuid}'`);
}

const ACTORS = ['drive_g3_a', 'drive_g3_b', 'drive_g3_c', 'drive_g3_d'];
const tokens = {};
const uuids = {};
const grantIds = [];
let failures = 0;
const results = [];

async function gate(name, fn) {
  try {
    await fn();
    results.push(`ok   ${name}`);
  } catch (err) {
    failures += 1;
    results.push(`FAIL ${name} — ${String(err.message ?? err).slice(0, 260)}`);
  }
}

// ── fixture setup ────────────────────────────────────────────────────────────
console.log('setup — minting 4 ephemeral actors + login');
for (const name of ACTORS) {
  try { await destroyEphemeralActor(name); } catch { /* leftovers */ }
}
for (const name of ACTORS) {
  const actor = await mintEphemeralAdminActor(name);
  tokens[name] = await loginActor({ username: name, password: actor.password });
  uuids[name] = psql(`SELECT uuid FROM public.user_profiles WHERE idp_username = '${name}'`);
  assert.ok(uuids[name], `user profile must exist for ${name}`);
}

const fixtures = {};
try {
  // A builds his drive: shared-docs/ with report+inherited+delete-me, private-notes/secret
  fixtures.report = await uploadBytes(tokens.drive_g3_a, 'shared-docs/', 'report.pdf', 'AAA-report-v1-content');
  fixtures.inherited = await uploadBytes(tokens.drive_g3_a, 'shared-docs/', 'inherited.txt', 'AAA-inherited-content');
  fixtures.deleteMe = await uploadBytes(tokens.drive_g3_a, 'shared-docs/', 'delete-me.txt', 'AAA-delete-me-content');
  fixtures.secret = await uploadBytes(tokens.drive_g3_a, 'private-notes/', 'secret.pdf', 'AAA-secret-content');
  fixtures.nsA = psql(`SELECT namespace_uuid FROM avalon.objects WHERE uuid = '${fixtures.report}'`);
  assert.ok(fixtures.nsA, 'namespace of A fixtures must resolve');
  // The runtime org of the actors — read from what the platform pinned.
  fixtures.orgUuid = psql(`SELECT org_uuid FROM avalon.objects WHERE uuid = '${fixtures.report}'`);
  console.log('setup complete — fixtures uploaded, namespace + org resolved');

  // ── G1 owner regression ─────────────────────────────────────────────────
  await gate('G1 owner downloads own file byte-exact', async () => {
    const r = await downloadBytes(tokens.drive_g3_a, fixtures.report);
    assert.equal(r.status, 200, `owner download must serve — got ${r.status}`);
    assert.equal(r.body?.toString('utf8'), 'AAA-report-v1-content', 'bytes must be exact');
  });

  // ── G2 explorer-path negative (regression — already true today) ─────────
  await gate('G2 stranger probing explorer download_init gets 404, never bytes', async () => {
    const r = await rpc(tokens.drive_g3_b, 'files_download_init', { object_uuid: fixtures.report });
    assert.equal(r.status, 404, `must be 404 — got ${r.status}: ${r.text.slice(0, 120)}`);
  });

  // ── G3 THE DOWNLOAD HOLE — generic surface ──────────────────────────────
  await gate('G3 stranger on GENERIC create_presigned_download_url gets 404 (hole closed)', async () => {
    const r = await rpc(tokens.drive_g3_b, 'create_presigned_download_url', { object_uuid: fixtures.report });
    assert.equal(r.status, 404, `the hole must be closed with existence-hiding 404 — got ${r.status}: ${r.text.slice(0, 160)}`);
  });

  // ── G4 THE UPLOAD HOLE — generic surface ────────────────────────────────
  await gate('G4 stranger on GENERIC create_presigned_upload_url into A namespace gets 404 (hole closed)', async () => {
    const r = await rpc(tokens.drive_g3_b, 'create_presigned_upload_url', { namespace_uuid: fixtures.nsA, key: 'shared-docs/intrusion.txt', mime: 'text/plain', size_bytes: 10 });
    assert.equal(r.status, 404, `the upload hole must be closed with existence-hiding 404 — got ${r.status}: ${r.text.slice(0, 160)}`);
  });

  // ── G5 user-grant read honored end-to-end ───────────────────────────────
  await gate('G5 object grant [read] lets C download byte-exact', async () => {
    grantIds.push(insertObjectGrant(fixtures.report, 'user', uuids.drive_g3_c, ['read']));
    const r = await downloadBytes(tokens.drive_g3_c, fixtures.report);
    assert.equal(r.status, 200, `grantee download must serve — got ${r.status}`);
    assert.equal(r.body?.toString('utf8'), 'AAA-report-v1-content', 'bytes must be exact');
  });

  // ── G6 read-only is not write ───────────────────────────────────────────
  await gate('G6 read-only C cannot mint upload for a new version of the file', async () => {
    const r = await rpc(tokens.drive_g3_c, 'create_presigned_upload_url', { namespace_uuid: fixtures.nsA, key: 'shared-docs/report.pdf', mime: 'text/plain', size_bytes: 10 });
    assert.equal(r.status, 404, `write must be denied existence-hiding — got ${r.status}: ${r.text.slice(0, 160)}`);
  });

  // ── G7 write grant honored — new version on the same object ─────────────
  await gate('G7 [read,write] lets C upload a new version of the file', async () => {
    const grantUuid = psql(`SELECT uuid FROM avalon.object_grants WHERE object_uuid = '${fixtures.report}' AND grantee_type = 'user' AND grantee_id = '${uuids.drive_g3_c}' AND deleted_at IS NULL`);
    updateGrantRights(grantUuid, ['read', 'write']);
    const init = await rpc(tokens.drive_g3_c, 'create_presigned_upload_url', { namespace_uuid: fixtures.nsA, key: 'shared-docs/report.pdf', mime: 'text/plain', size_bytes: 18 });
    assert.equal(init.status, 200, `write-grantee must mint the upload — got ${init.status}: ${init.text.slice(0, 160)}`);
    const bytes = Buffer.from('CCC-report-v2-by-c', 'utf8');
    const up = await fetch(`${BE_BASE}${init.json.upload_url ?? `/svc/avalon/api/v1/actions/upload_object?ticket=${init.json.ticket}`}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${tokens.drive_g3_c}` },
      body: bytes,
      signal: AbortSignal.timeout(15_000),
    });
    assert.equal(up.status, 200, `byte leg must land — got ${up.status}`);
    const seq = psql(`SELECT count(*) FROM avalon.object_versions WHERE object_uuid = '${fixtures.report}' AND deleted_at IS NULL`);
    assert.equal(Number(seq), 2, `the object must carry exactly 2 live versions — got ${seq}`);
    const owner = psql(`SELECT owner_user_uuid FROM avalon.objects WHERE uuid = '${fixtures.report}'`);
    assert.equal(owner, uuids.drive_g3_a, 'ownership never moves — the object stays A');
  });

  // ── G8 delete separation ────────────────────────────────────────────────
  await gate('G8 write never implies delete — then delete grant opens it', async () => {
    // give C write+read on delete-me via object grant (mirrors the report grants)
    grantIds.push(insertObjectGrant(fixtures.deleteMe, 'user', uuids.drive_g3_c, ['read', 'write']));
    const neg = await rpc(tokens.drive_g3_c, 'files_delete', { object_uuid: fixtures.deleteMe });
    assert.notEqual(neg.status, 200, `delete without the right must fail — got ${neg.status}`);
    const stillThere = psql(`SELECT count(*) FROM avalon.objects WHERE uuid = '${fixtures.deleteMe}' AND deleted_at IS NULL`);
    assert.equal(Number(stillThere), 1, 'the file must survive the denied delete');
    const grantUuid = psql(`SELECT uuid FROM avalon.object_grants WHERE object_uuid = '${fixtures.deleteMe}' AND grantee_id = '${uuids.drive_g3_c}' AND deleted_at IS NULL`);
    updateGrantRights(grantUuid, ['read', 'write', 'delete']);
    const pos = await rpc(tokens.drive_g3_c, 'files_delete', { object_uuid: fixtures.deleteMe });
    assert.equal(pos.status, 200, `delete with the right must succeed — got ${pos.status}: ${pos.text.slice(0, 120)}`);
  });

  // ── G9 prefix inheritance — read ────────────────────────────────────────
  await gate('G9 prefix grant [read] inherits to never-granted files inside, nothing outside', async () => {
    grantIds.push(insertPrefixGrant(fixtures.nsA, 'shared-docs/', 'user', uuids.drive_g3_c, ['read']));
    const inside = await downloadBytes(tokens.drive_g3_c, fixtures.inherited);
    assert.equal(inside.status, 200, `inherited read must serve — got ${inside.status}`);
    assert.equal(inside.body?.toString('utf8'), 'AAA-inherited-content', 'bytes must be exact');
    const outside = await downloadBytes(tokens.drive_g3_c, fixtures.secret);
    assert.notEqual(outside.status, 200, 'a file outside the shared prefix must stay invisible');
  });

  // ── G10 prefix write inheritance — new file in the shared folder ────────
  await gate('G10 write inheriting from prefix: C drops a new file inside shared-docs, A sees it', async () => {
    const grantUuid = psql(`SELECT uuid FROM avalon.object_grants WHERE namespace_uuid = '${fixtures.nsA}' AND prefix = 'shared-docs/' AND grantee_id = '${uuids.drive_g3_c}' AND deleted_at IS NULL`);
    updateGrantRights(grantUuid, ['read', 'write']);
    const init = await rpc(tokens.drive_g3_c, 'create_presigned_upload_url', { namespace_uuid: fixtures.nsA, key: 'shared-docs/by-c.txt', mime: 'text/plain', size_bytes: 12 });
    assert.equal(init.status, 200, `prefix-write must mint — got ${init.status}: ${init.text.slice(0, 160)}`);
    const bytes = Buffer.from('CCC-by-c-new!', 'utf8');
    const up = await fetch(`${BE_BASE}${init.json.upload_url ?? `/svc/avalon/api/v1/actions/upload_object?ticket=${init.json.ticket}`}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${tokens.drive_g3_c}` },
      body: bytes,
      signal: AbortSignal.timeout(15_000),
    });
    assert.equal(up.status, 200, 'the byte leg must land');
    const upJson = await up.json().catch(() => null);
    // owner pinned to the uploader
    const newObj = upJson?.object_uuid ?? psql(`SELECT uuid FROM avalon.objects WHERE namespace_uuid = '${fixtures.nsA}' AND key = 'shared-docs/by-c.txt' AND deleted_at IS NULL`);
    const owner = psql(`SELECT owner_user_uuid FROM avalon.objects WHERE uuid = '${newObj}'`);
    assert.equal(owner, uuids.drive_g3_c, 'the uploader owns what he drops');
    // namespace owner sees it in his listing even though he does not own the file
    const listing = await rpc(tokens.drive_g3_a, 'files_list', { prefix: 'shared-docs/' });
    assert.equal(listing.status, 200, 'owner listing must answer');
    assert.ok(listing.text.includes('by-c.txt'), `A must see the file C dropped in his disk — got ${listing.text.slice(0, 200)}`);
  });

  // ── G11 org grant ───────────────────────────────────────────────────────
  await gate('G11 org-wide [read] grant lets org-mate D download', async () => {
    assert.ok(fixtures.orgUuid && fixtures.orgUuid.length > 10, 'the fixture org must be resolved (platform pins org_uuid)');
    grantIds.push(insertObjectGrant(fixtures.report, 'org', fixtures.orgUuid, ['read']));
    const r = await downloadBytes(tokens.drive_g3_d, fixtures.report);
    assert.equal(r.status, 200, `org grantee download must serve — got ${r.status}`);
    assert.equal(r.body?.toString('utf8').includes('report'), true, 'content of current version served');
  });

  // ── G12 existence-hiding indistinguishability ───────────────────────────
  await gate('G12 probing existing vs nonexistent is byte-shape indistinguishable for strangers', async () => {
    const real = await rpc(tokens.drive_g3_b, 'create_presigned_download_url', { object_uuid: fixtures.secret });
    const ghost = await rpc(tokens.drive_g3_b, 'create_presigned_download_url', { object_uuid: crypto.randomUUID() });
    assert.equal(real.status, ghost.status, `statuses must match — real ${real.status} vs ghost ${ghost.status}`);
    const shape = (t) => t.replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, '<uuid>').replace(/\d+(\.\d+)?/g, '<n>');
    assert.equal(shape(real.text), shape(ghost.text), 'the answer shape must never leak existence');
  });

  // ── G13 owner keeps everything — additive never subtracts ───────────────
  await gate('G13 owner still downloads and deletes his remaining file', async () => {
    const r = await downloadBytes(tokens.drive_g3_a, fixtures.inherited);
    assert.equal(r.status, 200, 'owner download must still serve');
    const del = await rpc(tokens.drive_g3_a, 'files_delete', { object_uuid: fixtures.inherited });
    assert.equal(del.status, 200, `owner delete must serve — got ${del.status}`);
  });
} finally {
  // ── cleanup — grants first (FK-free but hygiene), then actors ────────────
  try { psql(`DELETE FROM avalon.object_grants WHERE created_by = 'spec:s3-grants'`); } catch { /* best effort */ }
  for (const name of ACTORS) {
    try { await destroyEphemeralActor(name); } catch { /* best effort */ }
  }
}

console.log('\n═══ S-GRANTS spec results ═══');
for (const line of results) console.log(line);
console.log(failures === 0 ? '\nGREEN — all gates pass' : `\nRED — ${failures} gate(s) failing`);
process.exit(failures === 0 ? 0 : 1);
