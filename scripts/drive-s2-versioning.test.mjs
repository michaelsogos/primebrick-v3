/**
 * SPEC — drive slice 2: versioning — re-upload same file keeps history
 * (feature-drive-file-explorer — ratifica utente 2026-12-20 verbatim:
 * "Sostituisci + conserva storia" — re-upload = nuova version_seq attraverso
 * la stessa scan pipeline, pointer flip atomico, versioni precedenti
 * recuperabili. Il gap: bytepath.ts:312-321 lancia 409 OBJECT_KEY_CONFLICT
 * "versioning lands with the explorer slice" — QUESTA e' la slice).
 * Born RED before any implementation (workflow: spec first, never weakened).
 *
 * End-user results encoded — every assertion observable on the real stack
 * (browser/HTTP/DB), never mechanism, never assumptions:
 *
 *   V1  control: upload a file — appears once in the listing
 *   V2  CORE: re-upload the same name with different content — no error
 *       surfaces, the listing still shows EXACTLY ONE row with that name
 *       (never a duplicate, never a ghost)
 *   V3  download the file — the NEW content comes back byte-exact (the
 *       replacement is real, not cosmetic)
 *   V4  DB truth: exactly ONE live object row for the key; exactly TWO
 *       version rows seq 1+2; current_version_uuid points at seq 2;
 *       every version scan-clean; sizes match the real contents
 *   V5  RECOVERY capability: files_versions lists both versions newest-first;
 *       files_download_version of the seq-1 version returns the ORIGINAL
 *       bytes byte-exact — "conserva storia" without recovery is a lie,
 *       the capability must exist end-to-end (UI visibility is a later slice)
 *   V6  folder variant: same versioning behavior inside a subfolder key path
 *   V7  isolation: user B's same-name file has its own independent version
 *       chain — A's versions never leak into B's files_versions
 *   V8  delete-then-reupload semantics: after deleting, re-uploading the
 *       same name creates a FRESH object (new uuid, seq restarts at 1) —
 *       the deleted object keeps its own history for lifecycle-lane undelete,
 *       never the twain shall merge
 *
 * Run: node --test scripts/drive-s2-versioning.test.mjs  (from workspace root)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

function psql(sql) {
  const r = spawnSync('docker', ['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', 'primebrick', '-tAc', sql], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr.slice(0, 300)}`);
  return r.stdout.trim();
}

async function loginViaForm(page, actor) {
  await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[type="password"]', { timeout: 30_000 });
  await page.fill('input[type="text"]', actor.username);
  await page.fill('input[type="password"]', actor.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30_000 }).catch(() => {});
  const dismiss = page.locator('[data-testid="auth-method-enforcer-dismiss-button"]');
  if (await dismiss.count()) await dismiss.click().catch(() => {});
}

/** Authenticated RPC probe against the avalon action surface through the BE
 *  proxy — the same path the browser itself uses. */
async function rpc(token, action, body) {
  const res = await fetch(`${BE_BASE}/svc/avalon/api/v1/actions/${action}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* byte legs or errors as text */ }
  return { status: res.status, json, text };
}

const FILES_URL = '/avalon/files/personal';
const RUN = Date.now() % 100000;
const FILE_NAME = `versione-${RUN}.txt`;
// v1/v2 deliberately different lengths — size_bytes per version is asserted
const V1_BYTES = `prima-versione-${RUN}`;
const V2_BYTES = `seconda-versione-${RUN}-piu-lunga-della-prima-per-taglie-diverse`;
const FOLDER = `fascicolo-${RUN}`;
const FILE_IN_FOLDER = `interno-${RUN}.txt`;

test('drive-s2: versioning — re-upload keeps history, recovery exists', { timeout: 300_000 }, async (t) => {
  const actor = await mintEphemeralAdminActor('drive_s2');
  await grantFieldsecurity(actor.username, ['access.avalon.*']);
  t.after(async () => {
    try { await destroyEphemeralActor('drive_s2'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await loginViaForm(page, actor);
  await page.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });

  // ── V1 control: the first upload appears ──────────────────────────────
  await test('V1: upload the file — row appears in the listing', async () => {
    const input = page.locator('[data-testid="explorer-upload-input"]');
    await input.setInputFiles({ name: FILE_NAME, mimeType: 'text/plain', buffer: Buffer.from(V1_BYTES, 'utf8') });
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_NAME}`, { timeout: 30_000 });
  });

  // ── V2 CORE: re-upload same name — the row updates, exactly one row ───
  await test('V2: re-upload same name with different content — the listing row shows the NEW size, exactly ONE row exists', async () => {
    const input = page.locator('[data-testid="explorer-upload-input"]');
    await input.setInputFiles({ name: FILE_NAME, mimeType: 'text/plain', buffer: Buffer.from(V2_BYTES, 'utf8') });
    // the end-user observable truth: the listing renders the file size —
    // v2 is deliberately longer than v1, so the row must come to show the
    // NEW size. Pre-fix the byte leg 409s and this text NEVER appears:
    // this is the non-vacuous assertion (a proof that cannot fail proves
    // nothing — row-count alone passed vacuously even while the upload died).
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${Buffer.byteLength(V2_BYTES)} B`, { timeout: 15_000 });
    const rows = await page.locator(`[data-testid="explorer-listing"] >> text=${FILE_NAME}`).count();
    assert.equal(rows, 1, `exactly one row must exist after re-upload — got ${rows} (duplicate or ghost)`);
    // and the stale size of v1 must be gone from the row — no zombie state
    const stale = await page.locator(`[data-testid="explorer-listing"] >> text=${Buffer.byteLength(V1_BYTES)} B`).count();
    assert.equal(stale, 0, 'the v1 size must disappear — the replacement is visible, not just committed');
  });

  // ── V3: the download serves the NEW content ───────────────────────────
  await test('V3: download — byte-exact NEW content back', async () => {
    // retargeted round-6: the row menu download — no prior selection needed
    const dl = page.waitForEvent('download', { timeout: 20_000 });
    await page.locator('tbody tr').filter({ hasText: FILE_NAME }).locator('[data-testid="row-actions-trigger"]').click();
    await page.locator('[data-testid="row-action-download"]').click();
    const download = await dl;
    const stream = await download.createReadStream();
    const chunks = [];
    for await (const c of stream) chunks.push(c);
    const body = Buffer.concat(chunks).toString('utf8');
    assert.equal(body, V2_BYTES, `download must serve the NEW content — got: ${body.slice(0, 80)}`);
  });

  // ── V4: DB truth — one object, two versions, pointer on the second ────
  await test('V4: DB truth — exactly 1 live object row, exactly 2 version rows seq 1+2, pointer on seq 2, both scan-clean', async () => {
    const objRows = psql(`SELECT count(*) FROM avalon.objects WHERE key LIKE '%${FILE_NAME}' AND deleted_at IS NULL`);
    assert.equal(objRows, '1', `exactly one live object row — got ${objRows}`);
    const seqs = psql(`SELECT string_agg(version_seq::text, ',' ORDER BY version_seq) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.key LIKE '%${FILE_NAME}' AND ov.deleted_at IS NULL`);
    assert.equal(seqs, '1,2', `version sequences must be exactly 1,2 — got "${seqs}"`);
    const pointer = psql(`SELECT ov.version_seq FROM avalon.objects o JOIN avalon.object_versions ov ON ov.uuid = o.current_version_uuid WHERE o.key LIKE '%${FILE_NAME}' AND o.deleted_at IS NULL`);
    assert.equal(pointer, '2', `current_version_uuid must point at version_seq 2 — got "${pointer}"`);
    const scans = psql(`SELECT string_agg(DISTINCT scan_state, ',') FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.key LIKE '%${FILE_NAME}'`);
    assert.equal(scans, 'clean', `every version must pass its own scan gate — got "${scans}"`);
    const sizes = psql(`SELECT string_agg(size_bytes::text, ',' ORDER BY version_seq) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.key LIKE '%${FILE_NAME}' AND ov.deleted_at IS NULL`);
    assert.equal(sizes, `${Buffer.byteLength(V1_BYTES)},${Buffer.byteLength(V2_BYTES)}`, `per-version sizes must be the real byte lengths — got "${sizes}"`);
  });

  // ── V5: RECOVERY — the history is retrievable end-to-end ─────────────
  await test('V5: files_versions lists both versions newest-first, files_download_version recovers the ORIGINAL bytes byte-exact', async () => {
    const token = await loginActor(actor);
    const objectUuid = psql(`SELECT uuid FROM avalon.objects WHERE key LIKE '%${FILE_NAME}' AND deleted_at IS NULL LIMIT 1`);
    assert.ok(objectUuid.length > 10, 'object uuid must exist');
    const vers = await rpc(token, 'files_versions', { object_uuid: objectUuid });
    assert.equal(vers.status, 200, `files_versions must answer 200 — got ${vers.status}: ${vers.text.slice(0, 200)}`);
    const list = vers.json?.versions ?? vers.json;
    assert.ok(Array.isArray(list) && list.length === 2, `exactly 2 versions listed — got ${JSON.stringify(list).slice(0, 200)}`);
    assert.ok(list[0].version_seq === 2 && list[1].version_seq === 1, `newest-first ordering — got seqs ${list.map((v) => v.version_seq).join(',')}`);
    const seq1VersionUuid = list[1].version_uuid;
    assert.ok(seq1VersionUuid, 'the seq-1 version_uuid must be listed');
    const dl = await rpc(token, 'files_download_version', { version_uuid: seq1VersionUuid });
    assert.equal(dl.status, 200, `files_download_version must answer 200 — got ${dl.status}: ${dl.text.slice(0, 200)}`);
    const downloadUrl = dl.json?.download_url;
    assert.ok(downloadUrl, 'a download_url must be minted for the old version');
    const bytes = await fetch(`${BE_BASE}${downloadUrl}`, { headers: { cookie: `access_token=${token}` }, signal: AbortSignal.timeout(15_000) });
    assert.equal(bytes.status, 200, `the byte leg must serve the old version — got ${bytes.status}`);
    const body = await bytes.text();
    assert.equal(body, V1_BYTES, `the recovered bytes must be the ORIGINAL content — got: ${body.slice(0, 80)}`);
  });

  // ── V6: folder variant — versioning inside a subfolder key path ───────
  await test('V6: same versioning behavior inside a subfolder — path keys version identically', async () => {
    // retargeted round-6: creation through the ELT chrome machine
    await page.locator('[data-testid="bulk-custom-action-new_folder"]').click();
    await page.locator('[data-testid="explorer-new-folder-name"]').fill(FOLDER);
    await page.locator('[data-testid="explorer-new-folder-confirm"]').click();
    await page.waitForSelector(`[data-testid="explorer-tree"] >> text=${FOLDER}`, { timeout: 10_000 });
    await page.locator(`[data-testid="explorer-tree"] >> text=${FOLDER}`).first().click();
    const input = page.locator('[data-testid="explorer-upload-input"]');
    await input.setInputFiles({ name: FILE_IN_FOLDER, mimeType: 'text/plain', buffer: Buffer.from('prima-in-cartella', 'utf8') });
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_IN_FOLDER}`, { timeout: 30_000 });
    await input.setInputFiles({ name: FILE_IN_FOLDER, mimeType: 'text/plain', buffer: Buffer.from('seconda-in-cartella-diversa', 'utf8') });
    await page.waitForTimeout(2500);
    const rows = await page.locator(`[data-testid="explorer-listing"] >> text=${FILE_IN_FOLDER}`).count();
    assert.equal(rows, 1, `exactly one row in the folder after re-upload — got ${rows}`);
    const seqs = psql(`SELECT string_agg(version_seq::text, ',' ORDER BY version_seq) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.key LIKE '%${FILE_IN_FOLDER}' AND ov.deleted_at IS NULL`);
    assert.equal(seqs, '1,2', `folder-resident file must version identically — got "${seqs}"`);
    // back to root for the isolation and delete phases
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
  });

  // ── V7: isolation — B's chain is independent, A never leaks ───────────
  await test('V7: user B same-name file has its own chain — A versions never leak into B files_versions', async () => {
    const actorB = await mintEphemeralAdminActor('drive_s2_b');
    await grantFieldsecurity(actorB.username, ['access.avalon.*']);
    try {
      const tokenB = await loginActor(actorB);
      // B uploads the same file name in his own space
      const up = await rpc(tokenB, 'files_upload_init', { prefix: '', name: FILE_NAME, mime: 'text/plain', size_bytes: Buffer.byteLength('contenuto-di-b') });
      assert.equal(up.status, 200, `B upload init must succeed — got ${up.status}`);
      const putUrl = up.json?.upload_url;
      const put = await fetch(`${BE_BASE}${putUrl}`, { method: 'PUT', headers: { cookie: `access_token=${tokenB}` }, body: Buffer.from('contenuto-di-b'), signal: AbortSignal.timeout(15_000) });
      assert.ok(put.status < 300, `B byte leg must succeed — got ${put.status}`);
      // B sees exactly one version on HIS object — never A's two
      const bObj = psql(`SELECT o.uuid FROM avalon.objects o JOIN public.user_profiles u ON u.uuid = o.owner_user_uuid WHERE u.idp_username = '${actorB.username}' AND o.key LIKE '%${FILE_NAME}' AND o.deleted_at IS NULL LIMIT 1`);
      assert.ok(bObj.length > 10, 'B object must exist');
      const versB = await rpc(tokenB, 'files_versions', { object_uuid: bObj });
      assert.equal(versB.status, 200, `B files_versions must answer — got ${versB.status}`);
      const listB = versB.json?.versions ?? versB.json;
      assert.ok(Array.isArray(listB) && listB.length === 1, `B chain must have exactly 1 version — got ${JSON.stringify(listB).slice(0, 150)}`);
      // and B can never enumerate A's object versions — existence never leaks
      const aObj = psql(`SELECT o.uuid FROM avalon.objects o JOIN public.user_profiles u ON u.uuid = o.owner_user_uuid WHERE u.idp_username = '${actor.username}' AND o.key LIKE '%${FILE_NAME}' AND o.deleted_at IS NULL LIMIT 1`);
      const probe = await rpc(tokenB, 'files_versions', { object_uuid: aObj });
      assert.ok(probe.status === 404 || probe.status === 403, `B probing A versions must be denied — got ${probe.status}`);
    } finally {
      try { await destroyEphemeralActor('drive_s2_b'); } catch { /* best effort */ }
    }
  });

  // ── V8: delete-then-reupload — fresh object, fresh chain ──────────────
  await test('V8: delete then re-upload — a FRESH object is born, seq restarts at 1, the dead chain stays dead', async () => {
    // oracle precision (2026-12-20 hardening): the same file NAME exists in
    // user B's namespace by V7 construction — a bare key LIKE picks arbitrary
    // rows across namespaces. The oracle must pin THE ACTOR's object, newest
    // first, or the fresh-birth comparison measures B's never-deleted row.
    const oldUuid = psql(`SELECT o.uuid FROM avalon.objects o JOIN public.user_profiles u ON u.uuid = o.owner_user_uuid WHERE u.idp_username = '${actor.username}' AND o.key LIKE '%${FILE_NAME}' AND o.deleted_at IS NULL ORDER BY o.created_at DESC LIMIT 1`);
    // delete through the browser surface — the user act
    // retargeted round-6: the row menu delete — same confirm dialog
    await page.locator('tbody tr').filter({ hasText: FILE_NAME }).locator('[data-testid="row-actions-trigger"]').click();
    await page.locator('[data-testid="row-action-delete"]').click();
    const confirm = page.locator('[data-testid="explorer-delete-confirm"]');
    if (await confirm.count()) await confirm.click();
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_NAME}`, { state: 'detached', timeout: 10_000 });
    // re-upload the same name — this must never collide with the dead row
    const input = page.locator('[data-testid="explorer-upload-input"]');
    await input.setInputFiles({ name: FILE_NAME, mimeType: 'text/plain', buffer: Buffer.from('terzo-ciclo-di-vita', 'utf8') });
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_NAME}`, { timeout: 30_000 });
    const newUuid = psql(`SELECT o.uuid FROM avalon.objects o JOIN public.user_profiles u ON u.uuid = o.owner_user_uuid WHERE u.idp_username = '${actor.username}' AND o.key LIKE '%${FILE_NAME}' AND o.deleted_at IS NULL ORDER BY o.created_at DESC LIMIT 1`);
    assert.notEqual(newUuid, oldUuid, 're-upload after delete must create a FRESH object — never resurrect the dead chain');
    const seqs = psql(`SELECT string_agg(version_seq::text, ',' ORDER BY version_seq) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.uuid = '${newUuid}' AND ov.deleted_at IS NULL`);
    assert.equal(seqs, '1', `the fresh chain restarts at seq 1 — got "${seqs}"`);
  });

  await browser.close();
});
