/**
 * SPEC — drive UX-TREE conformance (feature-drive-file-explorer, lane
 * feature/drive-explorer-elt) — the tree structure ratified binding:
 * roots are the product SECTIONS, never the technical disk name.
 *
 * Born RED before any implementation (workflow: spec first, never weakened).
 *
 * End-user results encoded here — every assertion observable on the real
 * stack (browser/HTTP/DB), never mechanism, never assumptions:
 *
 *   T1  the aside tree shows TWO root nodes inside the tree structure:
 *       the personal root (i18n label, folder-user icon rendered as svg)
 *       and the shared root (folder-users icon rendered as svg)
 *   T2  the invented artifacts are gone: no tree-disk-* element exists
 *       anywhere; the technical disk name ("Personal") never appears in
 *       the aside; no disconnected explorer-nav-shared button exists
 *   T3  clicking the personal root shows the disk-root listing (the file
 *       uploaded at root is visible) — the filter-controller gesture at
 *       the root level
 *   T4  expanding the personal root reveals the user's folders INSIDE the
 *       root node — the root is the disk, the folders are its content
 *   T5  clicking the shared root shows the shared-with-me view (empty
 *       state for a user with no shares) — and the node is structurally
 *       inside the tree (role="tree" descendant), never a loose button
 *   T6  a file genuinely shared to the viewer appears as a leaf INSIDE
 *       the expanded shared root — the second root carries file children
 *       (ratifica S-SHARE: "file+cartelle")
 *   T7  regression — clicking a folder inside the personal root filters
 *       the listing exactly as before (the Windows-Explorer gesture)
 *
 * Harness: playwright (fe-v3's own install) driving the real dev stack
 * (fe 5173 → be 3001 → /svc/avalon/*); actors minted ephemeral per run;
 * fixtures uploaded through the production RPC surface; the share created
 * through the production files_grant action.
 *
 * Run: node --test scripts/drive-ux-tree.test.mjs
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

async function rpc(token, action, body, service = 'avalon') {
  const res = await fetch(`${BE_BASE}/svc/${service}/api/v1/actions/${action}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* errors as text */ }
  return { status: res.status, json, text };
}

async function uploadFixture(token, bytes, filename, prefix = '') {
  const size = Buffer.byteLength(bytes);
  const init = await rpc(token, 'files_upload_init', { prefix, name: filename, mime: 'text/plain', size_bytes: size });
  assert.ok(init.status === 200, `upload init must succeed — got ${init.status}: ${init.text.slice(0, 200)}`);
  const up = await fetch(`${BE_BASE}${init.json.upload_url}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
    body: Buffer.from(bytes, 'utf8'),
    signal: AbortSignal.timeout(20_000),
  });
  assert.ok(up.status < 300, `byte leg must succeed — got ${up.status}: ${(await up.text()).slice(0, 160)}`);
  return psql(`SELECT uuid FROM avalon.objects WHERE key = '${prefix}${filename}' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`);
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

const FILES_URL = '/avalon/files/personal';
const RUN = Date.now() % 100000;
const FILE_ROOT = `radice-${RUN}.txt`;
const FILE_SHARED = `condiviso-${RUN}.txt`;
const FOLDER = `cartella-${RUN}`;
const FILE_IN_FOLDER = `dentro-${RUN}.txt`;

test('drive-ux-tree: explorer tree conformance — end-user structure', { timeout: 300_000 }, async (t) => {
  const owner = await mintEphemeralAdminActor('uxtree_o');
  const viewer = await mintEphemeralAdminActor('uxtree_v');
  await grantFieldsecurity(owner.username, ['access.avalon.*']);
  await grantFieldsecurity(viewer.username, ['access.avalon.*']);
  t.after(async () => {
    try { await destroyEphemeralActor('uxtree_o'); } catch { /* best effort */ }
    try { await destroyEphemeralActor('uxtree_v'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  // fixtures through the production surface — owner uploads at root, inside
  // a folder, and shares one file to the viewer
  const ownerToken = await loginActor({ username: owner.username, password: owner.password });
  await uploadFixture(ownerToken, `root-${RUN}`, FILE_ROOT);
  await uploadFixture(ownerToken, `nested-${RUN}`, FILE_IN_FOLDER, `${FOLDER}/`);
  const sharedUuid = await uploadFixture(ownerToken, `shared-${RUN}`, FILE_SHARED);
  const viewerUuid = psql(`SELECT uuid FROM public.user_profiles WHERE idp_username = 'uxtree_v'`);
  assert.ok(viewerUuid, 'viewer user uuid must exist');
  const g = await rpc(ownerToken, 'files_grant', { object_uuid: sharedUuid, grantee_type: 'user', grantee_id: viewerUuid, rights: ['read'] });
  assert.ok(g.status < 300, `grant must succeed — got ${g.status}: ${g.text.slice(0, 200)}`);
  // T8 fixture: a folder shared by prefix carrying BOTH a real file and the
  // empty-folder marker machinery — the marker must never surface as a file
  const FOLDER_SHARED = `condivisa-${RUN}`;
  await rpc(ownerToken, 'files_create_folder', { prefix: '', name: FOLDER_SHARED });
  await uploadFixture(ownerToken, `inside-${RUN}`, `interno-${RUN}.txt`, `${FOLDER_SHARED}/`);
  const nsUuid = psql(`SELECT namespace_uuid FROM avalon.objects WHERE key = '${FOLDER_SHARED}/interno-${RUN}.txt' LIMIT 1`);
  assert.ok(nsUuid, 'shared folder namespace must resolve');
  const gp = await rpc(ownerToken, 'files_grant', { namespace_uuid: nsUuid, prefix: `${FOLDER_SHARED}/`, grantee_type: 'user', grantee_id: viewerUuid, rights: ['read'] });
  assert.ok(gp.status < 300, `prefix grant must succeed — got ${gp.status}: ${gp.text.slice(0, 200)}`);

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await loginViaForm(page, owner);
  await page.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });

  await test('T1: two roots inside the tree — personal and shared, each with an icon svg', async () => {
    const personal = page.locator('[data-testid="tree-root-personal"]');
    const shared = page.locator('[data-testid="tree-root-shared"]');
    await personal.waitFor({ timeout: 10_000 });
    await shared.waitFor({ timeout: 10_000 });
    assert.ok(await personal.locator('svg').first().count() >= 1, 'personal root must render an icon svg');
    assert.ok(await shared.locator('svg').first().count() >= 1, 'shared root must render an icon svg');
    // structural membership — the roots live INSIDE the tree role, never loose buttons
    assert.strictEqual(await page.locator('[data-testid="explorer-tree"] [role="tree"] [data-testid="tree-root-personal"]').count(), 1, 'personal root must be inside the tree structure');
    assert.strictEqual(await page.locator('[data-testid="explorer-tree"] [role="tree"] [data-testid="tree-root-shared"]').count(), 1, 'shared root must be inside the tree structure');
  });

  await test('T2: invented artifacts dead — no tree-disk-*, no "Personal" text, no loose shared button', async () => {
    assert.strictEqual(await page.locator('[data-testid^="tree-disk-"]').count(), 0, 'no tree-disk element may exist');
    assert.strictEqual(await page.locator('[data-testid="explorer-nav-shared"]').count(), 0, 'the disconnected shared button must not exist');
    const asideText = await page.locator('[data-testid="explorer-tree"]').innerText();
    assert.ok(!asideText.includes('Personal'), `the technical disk name must never surface — got: ${asideText.slice(0, 200)}`);
  });

  await test('T3: clicking the personal root shows the disk-root listing', async () => {
    // a genuine round trip, never vacuous: switch away to the shared view
    // first, then the personal root click must bring the disk files back
    await page.locator('[data-testid="tree-root-shared"] button').first().click();
    await page.waitForSelector('[data-testid="explorer-listing"]', { timeout: 10_000 });
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_ROOT}`, { timeout: 15_000 });
  });

  await test('T4: expanding the personal root reveals folders INSIDE the root node', async () => {
    // the Windows-Explorer gesture ratified: rows are select+expand, never
    // collapse-on-click — the folders live inside the root from first paint
    // (zero-click discovery) and re-clicking the root must never hide them
    const folderSel = `[data-testid="tree-root-personal"] [data-testid="tree-folder-${FOLDER}"]`;
    const rootRow = page.locator('[data-testid="tree-root-personal"] button').first();
    await rootRow.click();
    await page.waitForSelector(folderSel, { timeout: 15_000 });
    await rootRow.click();
    await page.waitForSelector(folderSel, { timeout: 15_000 });
  });

  await test('T5: clicking the shared root shows the shared view (empty state here)', async () => {
    await page.locator('[data-testid="tree-root-shared"] button').first().click();
    // owner shared TO the viewer — owner's own shared-with-me is empty
    await page.waitForSelector('[data-testid="explorer-listing"]', { timeout: 10_000 });
    const listingText = await page.locator('[data-testid="explorer-listing"]').innerText();
    assert.ok(!listingText.includes(FILE_ROOT), 'the shared view must not show own disk files');
  });

  await test('T7 regression: clicking a folder inside the personal root filters the listing', async () => {
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    await page.waitForSelector(`[data-testid="tree-root-personal"] [data-testid="tree-folder-${FOLDER}"]`, { timeout: 15_000 });
    await page.locator(`[data-testid="tree-folder-${FOLDER}"] button`).first().click();
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_IN_FOLDER}`, { timeout: 15_000 });
    const listingText = await page.locator('[data-testid="explorer-listing"]').innerText();
    assert.ok(!listingText.includes(FILE_ROOT), 'root file must not show inside the folder filter');
  });

  await test('T6: a file shared to the viewer appears as a leaf inside the expanded shared root', async () => {
    const ctx2 = await browser.newContext();
    const page2 = await ctx2.newPage();
    page2.setDefaultTimeout(20_000);
    await loginViaForm(page2, viewer);
    await page2.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
    await page2.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
    await page2.locator('[data-testid="tree-root-shared"] button').first().click();
    await page2.waitForSelector(`[data-testid="tree-root-shared"] >> text=${FILE_SHARED}`, { timeout: 15_000 });
    // T8: the folder-marker machinery never leaks as a file — the shared
    // folder node carries the real file and never a `.folder` leaf
    const folderNode = page2.locator(`[data-testid="tree-root-shared"] [data-testid="tree-shared-folder-condivisa-${RUN}"]`);
    await folderNode.waitFor({ timeout: 15_000 });
    await page2.waitForSelector(`[data-testid="tree-shared-folder-condivisa-${RUN}"] >> text=interno-${RUN}.txt`, { timeout: 10_000 });
    const sharedTreeText = await page2.locator('[data-testid="tree-root-shared"]').innerText();
    assert.ok(!sharedTreeText.includes('.folder'), `the folder marker must never surface in the tree — got: ${sharedTreeText.slice(0, 300)}`);
    const listingText2 = await page2.locator('[data-testid="explorer-listing"]').innerText();
    assert.ok(!listingText2.includes('.folder'), `the folder marker must never surface in the listing either — got: ${listingText2.slice(0, 300)}`);
    await ctx2.close();
  });

  await ctx.close();
  await browser.close();
});
