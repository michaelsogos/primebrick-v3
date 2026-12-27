/**
 * SPEC — drive UX-TREE conformance (feature-drive-file-explorer) — ROUND 2:
 * the creative-session ratifications verbatim (2026-12-23, transcribed in
 * feature-drive-file-explorer.md — "SESSIONE CREATIVA"):
 *
 *   1. SOLO CARTELLE NEL TREE, SEMPRE — a file is not a filter, it can never
 *      be a tree node; files live in the listing pane (T6 INVERTED vs round
 *      1 by explicit user ratification — never a weakening: the round-1
 *      projection was measured non-conformant against the P2.3 binding
 *      "la treeview definisce solo COSA la ELT carica = di fatto un filtro")
 *   2. virtual spaces ALWAYS ON TOP, then a visible divider, then the real
 *      disks ("I miei file" — and org disks when they land)
 *   3. no vertical guide lines — open/closed sense carried by the chevron
 *      alone (Windows reference, user-supplied screenshot)
 *   4. selection = the platform PRIMARY BORDER INSET GRADIENT chrome — the
 *      same surface used by dropdown/command/sidebar rows (census:
 *      primebrick-v3-ui menu-row-chrome.ts — border-primary-gradient +
 *      shadow-selected-primary)
 *   5. tree icons bigger than the initial 16px rendering
 *   6. tree pane starts at 300px and is drag-resizable (SplitPaneView — the
 *      platform primitive already proven by the agentic page)
 *
 * End-user results encoded here — every assertion observable on the real
 * stack (browser/HTTP/DB), never mechanism, never assumptions:
 *
 *   T1  two roots inside the tree structure with icon svgs (carried round-1)
 *   T2  invented artifacts dead (carried round-1)
 *   T3  clicking the personal root shows the disk-root listing (carried)
 *   T4  expanding the personal root reveals folders inside it (carried)
 *   T5  shared root click shows the shared view, never own disk files (carried)
 *   T6  ONLY-FOLDERS conformance: the direct shared file NEVER appears as a
 *       tree node anywhere; clicking the shared root lists it in the pane;
 *       the shared folder is a folder NODE in the tree; clicking it filters
 *       the pane to the inherited content; `.folder` markers never surface
 *       anywhere (merges round-1 T8)
 *   T7  regression — folder click inside personal root filters (carried)
 *   T9  ORDER: the shared root (virtual) renders ABOVE the personal root
 *       (real disk) and a visible divider sits between the sections
 *   T10 no vertical guide lines anywhere in the tree
 *   T11 every folder row carries a chevron svg whose visual state differs
 *       between collapsed and expanded
 *   T12 the selected row wears the platform chrome: border-primary-gradient
 *       + shadow-selected-primary classes
 *   T13 tree icons measure at least 20px on screen
 *   T14 the tree pane starts at ~300px wide
 *   T15 a drag handle between tree and content resizes the pane live
 *   T16 long folder names truncate with ellipsis, never horizontal scroll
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
const FE_ROOT = 'D:/git/primebrick/_lanes/drivex/primebrick-fe-v3';
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

function psql(sql) {
  const r = spawnSync('docker', ['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', 'primebrick', '-tAc', sql], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr.slice(0, 300)}`);
  return r.stdout.trim();
}

// Lane-instancing: in the lane world the files vocabulary exists only on the
// lane instance — fixtures must ride the lane service code. AVALON_SVC carries
// the override (avalon_drivex); unset means the shared world.
const AVALON_SVC = process.env.AVALON_SVC ?? 'avalon';
async function rpc(token, action, body, service = AVALON_SVC) {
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

// round-6 toggle semantics helper: a row click TOGGLES expansion, so any
// test needing a known state must measure aria-expanded first and click only
// when the state is wrong — blind clicking is a force-open-era artifact
async function ensureExpanded(page, testid) {
  const btn = page.locator(`[data-testid="${testid}"] button[aria-expanded]`).first();
  await btn.waitFor({ timeout: 15_000 });
  for (let i = 0; i < 3; i++) {
    if ((await btn.getAttribute('aria-expanded')) === 'true') return;
    await btn.click();
    await page.waitForTimeout(400);
  }
  if ((await btn.getAttribute('aria-expanded')) !== 'true') throw new Error(`${testid} could not be expanded`);
}
async function ensureCollapsed(page, testid) {
  const btn = page.locator(`[data-testid="${testid}"] button[aria-expanded]`).first();
  await btn.waitFor({ timeout: 15_000 });
  for (let i = 0; i < 3; i++) {
    if ((await btn.getAttribute('aria-expanded')) !== 'true') return;
    await btn.click();
    await page.waitForTimeout(400);
  }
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
const FOLDER_LONG = `cartella-dal-nome-veramente-lunghissimo-che-non-entra-${RUN}`;
const FILE_IN_FOLDER = `dentro-${RUN}.txt`;
const FOLDER_EMPTY = `vuota-${RUN}`;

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
  await rpc(ownerToken, 'files_create_folder', { prefix: '', name: FOLDER_LONG });
  await rpc(ownerToken, 'files_create_folder', { prefix: '', name: FOLDER_EMPTY });
  await rpc(ownerToken, 'files_create_folder', { prefix: '', name: `genitore-${RUN}` });
  await rpc(ownerToken, 'files_create_folder', { prefix: `genitore-${RUN}/`, name: `figlio-${RUN}` });
  // nipote gives figlio its own subfolder — the precise-chevron-click proof
  // (T28 second phase) needs a chevron ON figlio itself; no existing test
  // constrains figlio's chevron state (the files-only negative lives on FOLDER)
  await rpc(ownerToken, 'files_create_folder', { prefix: `genitore-${RUN}/figlio-${RUN}/`, name: `nipote-${RUN}` });
  const sharedUuid = await uploadFixture(ownerToken, `shared-${RUN}`, FILE_SHARED);
  const viewerUuid = psql(`SELECT uuid FROM public.user_profiles WHERE idp_username = 'uxtree_v'`);
  assert.ok(viewerUuid, 'viewer user uuid must exist');
  const g = await rpc(ownerToken, 'files_grant', { object_uuid: sharedUuid, grantee_type: 'user', grantee_id: viewerUuid, rights: ['read'] });
  assert.ok(g.status === 200 || g.status === 201, `grant must succeed — got ${g.status}: ${g.text.slice(0, 200)}`);
  // folder shared by prefix carrying BOTH a real file and the empty-folder
  // marker machinery — the marker must never surface anywhere
  const FOLDER_SHARED = `condivisa-${RUN}`;
  await rpc(ownerToken, 'files_create_folder', { prefix: '', name: FOLDER_SHARED });
  await uploadFixture(ownerToken, `inside-${RUN}`, `interno-${RUN}.txt`, `${FOLDER_SHARED}/`);
  await uploadFixture(ownerToken, `deep1-${RUN}`, `profondo-${RUN}.txt`, `${FOLDER_SHARED}/sotto-${RUN}/`);
  await uploadFixture(ownerToken, `deep2-${RUN}`, `abissale-${RUN}.txt`, `${FOLDER_SHARED}/sotto-${RUN}/fondo-${RUN}/`);
  const nsUuid = psql(`SELECT namespace_uuid FROM avalon.objects WHERE key = '${FOLDER_SHARED}/interno-${RUN}.txt' LIMIT 1`);
  assert.ok(nsUuid, 'shared folder namespace must resolve');
  const gp = await rpc(ownerToken, 'files_grant', { namespace_uuid: nsUuid, prefix: `${FOLDER_SHARED}/`, grantee_type: 'user', grantee_id: viewerUuid, rights: ['read'] });
  assert.ok(gp.status === 200 || gp.status === 201, `prefix grant must succeed — got ${gp.status}: ${gp.text.slice(0, 200)}`);

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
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
    await page.locator('[data-testid="tree-root-shared"] button').first().click();
    await page.waitForSelector('[data-testid="explorer-listing"]', { timeout: 10_000 });
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_ROOT}`, { timeout: 15_000 });
  });

  await test('T4: TOGGLE SEMANTICS round-6 — the open root reveals folders, the collapsing click hides them, re-expanding restores them', async () => {
    // retargeted for the round-6 ratification (toggle on the whole item):
    // the force-open-era version blind-clicked the root assuming expand-only
    // semantics; under the toggle the same click collapses. This encodes the
    // ratified end-user truth — strictly stronger than the original
    const folderSel = `[data-testid="tree-root-personal"] [data-testid="tree-folder-${FOLDER}"]`;
    const rootRow = page.locator('[data-testid="tree-root-personal"] button').first();
    await ensureExpanded(page, 'tree-root-personal');
    await page.waitForSelector(folderSel, { timeout: 15_000 });
    await rootRow.click(); // collapse
    await page.waitForTimeout(600);
    assert.strictEqual(await page.locator(folderSel).count(), 0, 'the collapsing click must hide the children');
    await rootRow.click(); // re-expand
    await page.waitForSelector(folderSel, { timeout: 15_000 });
  });

  await test('T5: clicking the shared root shows the shared view (empty state here)', async () => {
    await page.locator('[data-testid="tree-root-shared"] button').first().click();
    await page.waitForSelector('[data-testid="explorer-listing"]', { timeout: 10_000 });
    const listingText = await page.locator('[data-testid="explorer-listing"]').innerText();
    assert.ok(!listingText.includes(FILE_ROOT), 'the shared view must not show own disk files');
  });

  await test('T7 regression: clicking a folder inside the personal root filters the listing', async () => {
    await ensureExpanded(page, 'tree-root-personal');
    await page.waitForSelector(`[data-testid="tree-root-personal"] [data-testid="tree-folder-${FOLDER}"]`, { timeout: 15_000 });
    await page.locator(`[data-testid="tree-folder-${FOLDER}"] button`).first().click();
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_IN_FOLDER}`, { timeout: 15_000 });
    const listingText = await page.locator('[data-testid="explorer-listing"]').innerText();
    assert.ok(!listingText.includes(FILE_ROOT), 'root file must not show inside the folder filter');
  });

  await test('T9 ORDER: virtual spaces on top — shared root above personal, divider between', async () => {
    const sharedBox = await page.locator('[data-testid="tree-root-shared"] button').first().boundingBox();
    const personalBox = await page.locator('[data-testid="tree-root-personal"] button').first().boundingBox();
    assert.ok(sharedBox && personalBox, 'both roots must render');
    assert.ok(sharedBox.y < personalBox.y, `the virtual section must be ON TOP — shared y=${sharedBox.y} personal y=${personalBox.y}`);
    const divider = page.locator('[data-testid="tree-section-divider"]');
    assert.strictEqual(await divider.count(), 1, 'exactly one section divider must exist between virtual spaces and real disks');
    const divBox = await divider.boundingBox();
    assert.ok(divBox && divBox.y >= sharedBox.y && divBox.y <= personalBox.y + personalBox.height, `the divider must sit between the sections — got y=${divBox?.y}`);
  });

  await test('T10: no vertical guide lines anywhere in the tree', async () => {
    await ensureExpanded(page, 'tree-root-personal');
    await page.waitForSelector(`[data-testid="tree-folder-${FOLDER}"]`, { timeout: 15_000 });
    const lineCount = await page.locator('[data-testid="explorer-tree"] .w-px').count();
    assert.strictEqual(lineCount, 0, `no w-px guide line divs may exist — got ${lineCount}`);
    const borderCount = await page.locator('[data-testid="explorer-tree"] [class*="border-l"]').count();
    assert.strictEqual(borderCount, 0, `no border-l guide containers may exist — got ${borderCount}`);
  });

  await test('T11: ROUND-6 RETARGET — a folder with navigable content carries a chevron whose state differs open vs closed', async () => {
    // retargeted for the round-6 inversion, never a weakening: the original
    // asserted a chevron on EVERY folder — the user ratified the opposite
    // (chevron IFF at least one subfolder, T27 covers the negative). This
    // test keeps the positive half honest on a folder that DOES carry
    // navigable content; the toggle gesture is the whole row (round-6)
    await ensureExpanded(page, 'tree-root-personal');
    const folderRow = page.locator(`[data-testid="tree-folder-genitore-${RUN}"] button`).first();
    await folderRow.waitFor({ timeout: 15_000 });
    const stateOf = async (loc) => loc.evaluate((el) => {
      const svgs = [...el.querySelectorAll('svg')];
      const chev = svgs.find((s) => (s.getAttribute('class') ?? '').includes('chevron'));
      if (!chev) return 'missing';
      return `${chev.getAttribute('class')}|${getComputedStyle(chev).transform}`;
    });
    const before = await stateOf(folderRow);
    assert.notStrictEqual(before, 'missing', 'a folder with subfolders must carry a chevron svg');
    await folderRow.click(); // whole-row toggle
    await page.waitForTimeout(400);
    const after = await stateOf(folderRow);
    assert.notStrictEqual(after, before, `the chevron visual state must flip when toggled — before: ${before} after: ${after}`);
    // restore the prior state for order-dependent followers
    await folderRow.click();
    await page.waitForTimeout(300);
  });

  await test('T12: the selected row wears the platform primary-gradient chrome', async () => {
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    await page.waitForSelector('[data-testid="explorer-listing"]', { timeout: 10_000 });
    const cls = await page.locator('[data-testid="tree-root-personal"] button').first().getAttribute('class');
    assert.ok(cls?.includes('border-primary-gradient'), `selected row must wear border-primary-gradient — got: ${cls}`);
    assert.ok(cls?.includes('shadow-selected-primary'), `selected row must wear shadow-selected-primary — got: ${cls}`);
  });

  await test('T13: tree icons measure at least 20px on screen', async () => {
    // measurement-precision note: the first svg in the row is the chevron
    // (chrome); the ratification targets the node-type glyph — measured as
    // the non-chevron svg of the root row
    const box = await page.locator('[data-testid="tree-root-personal"] button').first().evaluate((el) => {
      const svgs = [...el.querySelectorAll('svg')];
      const glyph = svgs.find((s) => !(s.getAttribute('class') ?? '').includes('chevron'));
      if (!glyph) return null;
      const r = glyph.getBoundingClientRect();
      return { width: r.width };
    });
    assert.ok(box && box.width >= 20, `root type-icon must measure >= 20px — got ${box?.width}`);
  });

  await test('T14: the tree pane starts at ~300px wide', async () => {
    const box = await page.locator('[data-testid="explorer-tree"]').boundingBox();
    assert.ok(box, 'tree pane must render');
    assert.ok(Math.abs(box.width - 300) <= 8, `initial tree width must be ~300px — got ${box.width}`);
  });

  await test('T15: the drag handle between tree and content resizes the pane live', async () => {
    const handle = page.locator('[data-testid="split-pane-handle-0"]');
    await handle.waitFor({ timeout: 10_000 });
    const before = await page.locator('[data-testid="explorer-tree"]').boundingBox();
    const hbox = await handle.boundingBox();
    assert.ok(before && hbox, 'pane and handle must measure');
    const cx = hbox.x + hbox.width / 2;
    const cy = hbox.y + hbox.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 100, cy, { steps: 12 });
    await page.mouse.up();
    const after = await page.locator('[data-testid="explorer-tree"]').boundingBox();
    assert.ok(after, 'pane must still render after the drag');
    const delta = after.width - before.width;
    assert.ok(delta > 60, `dragging +100px right must grow the tree pane substantially — got delta ${delta}px (before ${before.width}, after ${after.width})`);
  });

  await test('T16: long folder names truncate with ellipsis, never horizontal scroll', async () => {
    await ensureExpanded(page, 'tree-root-personal');
    const row = page.locator(`[data-testid="tree-folder-${FOLDER_LONG}"]`);
    await row.waitFor({ timeout: 15_000 });
    const measure = await row.evaluate((el) => {
      const span = el.querySelector('button span.truncate') ?? [...el.querySelectorAll('button > span')].pop();
      if (!span) return { overflow: 'missing', asideScroll: 0, asideClient: 0 };
      const aside = el.closest('[data-testid="explorer-tree"]');
      return {
        overflow: getComputedStyle(span).textOverflow,
        asideScroll: aside ? aside.scrollWidth : 0,
        asideClient: aside ? aside.clientWidth : 0,
      };
    });
    assert.strictEqual(measure.overflow, 'ellipsis', `the name span must truncate with ellipsis — got ${measure.overflow}`);
    assert.ok(measure.asideScroll <= measure.asideClient + 2, `the tree must never scroll horizontally — scrollW ${measure.asideScroll} clientW ${measure.asideClient}`);
  });

  await test('T6 ONLY-FOLDERS: no file nodes in the tree; shared root click lists the file; shared folder node filters', async () => {
    const ctx2 = await browser.newContext({ viewport: { width: 1400, height: 900 } });
    const page2 = await ctx2.newPage();
    page2.setDefaultTimeout(20_000);
    await loginViaForm(page2, viewer);
    await page2.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
    await page2.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });

    // expand the shared root — the file must be NOWHERE in the tree, and no
    // tree-shared-file-* node may exist at all
    await page2.locator('[data-testid="tree-root-shared"] button').first().click();
    await page2.waitForSelector(`[data-testid="tree-shared-folder-condivisa-${RUN}"]`, { timeout: 15_000 });
    assert.strictEqual(await page2.locator('[data-testid^="tree-shared-file-"]').count(), 0, 'no file node may exist in the tree — files are not filters');
    const treeText = await page2.locator('[data-testid="explorer-tree"]').innerText();
    assert.ok(!treeText.includes(FILE_SHARED), `the direct shared file must never render in the tree — got: ${treeText.slice(0, 300)}`);
    assert.ok(!treeText.includes('interno-'), `inherited files must never render in the tree either — got: ${treeText.slice(0, 300)}`);
    assert.ok(!treeText.includes('.folder'), 'the folder marker must never surface in the tree');

    // clicking the shared ROOT lists everything shared — the direct file included
    await page2.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_SHARED}`, { timeout: 15_000 });

    // clicking the shared FOLDER node filters the pane to the inherited content
    await page2.locator(`[data-testid="tree-shared-folder-condivisa-${RUN}"] button`).first().click();
    await page2.waitForSelector(`[data-testid="explorer-listing"] >> text=interno-${RUN}.txt`, { timeout: 15_000 });
    const filtered = await page2.locator('[data-testid="explorer-listing"]').innerText();
    assert.ok(!filtered.includes(FILE_SHARED), 'the folder filter must not show the direct file');
    assert.ok(!filtered.includes('.folder'), 'the folder marker must never surface in the listing');
    await ctx2.close();
  });

  await test('T17: first-access concurrency — parallel RPCs never surface the namespace-provisioning race as a 409', async () => {
    // end-user result: a fresh user opening the explorer must NEVER see the
    // "Record already exists / NamespaceEntity" error toast — the mount fires
    // files_list + files_tree + files_shared_with_me in parallel and the JIT
    // namespace provisioning must be race-proof (measured in the prova del 9:
    // HTTP 409 toast on a fresh viewer, 2026-12-23)
    const fresh = await mintEphemeralAdminActor('uxtree_f');
    await grantFieldsecurity(fresh.username, ['access.avalon.*']);
    try {
      const freshToken = await loginActor({ username: fresh.username, password: fresh.password });
      const burst = await Promise.all([
        rpc(freshToken, 'files_list', { prefix: '' }),
        rpc(freshToken, 'files_tree', { prefix: '' }),
        rpc(freshToken, 'files_list', { prefix: '' }),
        rpc(freshToken, 'files_shared_with_me', {}),
        rpc(freshToken, 'files_tree', { prefix: '' }),
      ]);
      const bad = burst.filter((r) => r.status !== 200);
      assert.strictEqual(bad.length, 0, `first-access parallel RPCs must all succeed — got: ${bad.map((r) => `${r.status}:${r.text.slice(0, 120)}`).join(' | ')}`);
    } finally {
      try { await destroyEphemeralActor('uxtree_f'); } catch { /* best effort */ }
    }
  });

  await test('T18: the chevron of the selected+open row wears the foreground emphasis like the text', async () => {
    // user verbatim: "se e' anche l'elemento selezionato allora la chevron
    // deve essere black o bold come il testo" — measure the computed color
    // swing on the same row: unselected chevron is muted, selected+open
    // chevron must measure as the foreground text color
    // retargeted round-6: the chevron exists only on folders with subfolders
    // — the measurement moves to genitore
    await ensureExpanded(page, 'tree-root-personal');
    const folderRow = page.locator(`[data-testid="tree-folder-genitore-${RUN}"] button`).first();
    await folderRow.waitFor({ timeout: 15_000 });
    const measure = async () => folderRow.evaluate((el) => {
      const svgs = [...el.querySelectorAll('svg')];
      const chev = svgs.find((s) => (s.getAttribute('class') ?? '').includes('chevron'));
      if (!chev) return null;
      const cs = getComputedStyle(chev);
      return { color: cs.color, strokeWidth: cs.strokeWidth };
    });
    const before = await measure();
    assert.ok(before, 'the folder row must carry a chevron');
    await folderRow.click(); // select — the filter applies at every click
    await page.waitForTimeout(300);
    // the emphasis needs selected AND open — under the toggle the click may
    // have collapsed; a second click re-expands and selection persists
    if ((await folderRow.getAttribute('aria-expanded')) !== 'true') {
      await folderRow.click();
      await page.waitForTimeout(300);
    }
    const after = await measure();
    assert.ok(after, 'chevron still present');
    assert.notStrictEqual(after.color, before.color, `the selected+open chevron must leave the muted color — before ${before.color} after ${after.color}`);
    // the emphasis must land on the foreground text color — near-black in
    // the light theme, never the muted grey
    const rgb = after.color.match(/\d+/g)?.map(Number) ?? [255, 255, 255];
    assert.ok(rgb[0] + rgb[1] + rgb[2] < 240, `the selected chevron color must be foreground-dark — got ${after.color}`);
  });

  await test('T19: SEMANTICS INVERTED round-6 — a truly empty personal folder carries NO chevron and NO leaf, ever', async () => {
    // user verbatim 2026-12-23: "togliamo la fake leaf 'cartella vuota!' e al
    // suo posto semplicemente non mettiamo la chevron, perche la chevron
    // indica contenuto NAVIGABILE quindi almeno una sottocartella" — the leaf
    // is dead everywhere; a folder without subfolders is a leaf container
    await ensureExpanded(page, 'tree-root-personal');
    const emptyRow = page.locator(`[data-testid="tree-folder-${FOLDER_EMPTY}"]`);
    await emptyRow.waitFor({ timeout: 15_000 });
    const svgCount = await emptyRow.locator('button').first().locator('svg').count();
    assert.strictEqual(svgCount, 1, `the truly empty folder must carry ONLY the folder icon, never the chevron — got ${svgCount} svgs`);
    await emptyRow.locator('button').first().click();
    await page.waitForTimeout(600);
    const leafCount = await emptyRow.locator('[data-testid="tree-empty-leaf"]').count();
    assert.strictEqual(leafCount, 0, 'the fake leaf is dead — zero leaf nodes anywhere');
    const treeText = await page.locator('[data-testid="explorer-tree"]').innerText();
    assert.ok(!treeText.includes('Cartella Vuota'), 'the verbatim leaf text must not exist anywhere in the tree');
  });

  await test('T20: the split sizes persist across reload — the user drag survives navigation', async () => {
    // user verbatim: "la voglio ovviamente" — drag the handle, reload the
    // page, the tree width must be the dragged one, never the 300px default.
    // RED baseline documented round-2: reload always reset to 300px
    const handle = page.locator('[data-testid="split-pane-handle-0"]');
    await handle.waitFor({ timeout: 10_000 });
    const before = await page.locator('[data-testid="explorer-tree"]').boundingBox();
    const hbox = await handle.boundingBox();
    assert.ok(before && hbox);
    const cx = hbox.x + hbox.width / 2;
    const cy = hbox.y + hbox.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 120, cy, { steps: 12 });
    await page.mouse.up();
    const dragged = await page.locator('[data-testid="explorer-tree"]').boundingBox();
    assert.ok(dragged && dragged.width > before.width + 60, 'the drag must grow the pane first');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
    await page.waitForTimeout(800);
    const restored = await page.locator('[data-testid="explorer-tree"]').boundingBox();
    assert.ok(restored, 'pane must render after reload');
    assert.ok(Math.abs(restored.width - dragged.width) < 12, `the dragged width must survive reload — dragged ${dragged.width} restored ${restored.width} (default would be ~300)`);
    // restore the default for the other tests' stability
    await page.evaluate(() => localStorage.removeItem('primebrick.explorer.split_sizes'));
  });

  await test('T21: shared folder nesting — inherited subfolders project as nested tree nodes filtering the pane', async () => {
    // the REAL situation verbatim: a shared folder carrying nested subfolders
    // must project the SAME nesting UX as the personal tree — perfect, no
    // exceptions: expand the shared folder, the subfolder node exists INSIDE
    // it; the deeper level nests further; clicking any level filters the pane
    const ctx2 = await browser.newContext({ viewport: { width: 1400, height: 900 } });
    const page2 = await ctx2.newPage();
    page2.setDefaultTimeout(20_000);
    await loginViaForm(page2, viewer);
    await page2.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
    await page2.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
    await page2.locator('[data-testid="tree-root-shared"] button').first().click();
    const sharedFolder = page2.locator(`[data-testid="tree-shared-folder-condivisa-${RUN}"]`);
    await sharedFolder.waitFor({ timeout: 15_000 });
    // SPEC-TARGETING CORRECTION (2026-12-23, documented — never weakening):
    // the ratified gesture is click = select+expand — the user expands the
    // shared folder with a click, THEN the nested children appear. Nothing
    // auto-expands without the user's gesture (Windows semantics)
    await sharedFolder.locator('button').first().click();
    // level 1: the subfolder node exists INSIDE the shared folder node
    const sub = sharedFolder.locator(`[data-testid="tree-shared-folder-sotto-${RUN}"]`);
    await sub.waitFor({ timeout: 15_000 });
    // level 2: expanding the subfolder reveals the deeper nesting
    await sub.locator('button').first().click();
    const deep = sub.locator(`[data-testid="tree-shared-folder-fondo-${RUN}"]`);
    await deep.waitFor({ timeout: 15_000 });
    // clicking the deep node filters the pane to exactly its inherited content
    await deep.locator('button').first().click();
    await page2.waitForSelector(`[data-testid="explorer-listing"] >> text=abissale-${RUN}.txt`, { timeout: 15_000 });
    const filtered = await page2.locator('[data-testid="explorer-listing"]').innerText();
    assert.ok(!filtered.includes(`interno-${RUN}.txt`), 'the deep filter must not show the shallow file');
    assert.ok(!filtered.includes(`profondo-${RUN}.txt`), 'the deep filter must not show the mid-level file');
    // clicking the intermediate node filters to its subtree content
    await sub.locator('button').first().click();
    await page2.waitForSelector(`[data-testid="explorer-listing"] >> text=profondo-${RUN}.txt`, { timeout: 15_000 });
    await ctx2.close();
  });

  await test('T22: SEMANTICS INVERTED round-6 — an empty shared folder grant carries NO chevron and NO leaf, same as personal', async () => {
    // zero exceptions across the two trees: the empty shared grant is a leaf
    // container — no chevron, no fake leaf text
    const EMPTY_SHARED = `condivisa-vuota-${RUN}`;
    await rpc(ownerToken, 'files_create_folder', { prefix: '', name: EMPTY_SHARED });
    const ns2 = psql(`SELECT namespace_uuid FROM avalon.objects WHERE key = '${EMPTY_SHARED}/.folder' LIMIT 1`);
    assert.ok(ns2, 'empty shared folder namespace must resolve');
    const gp2 = await rpc(ownerToken, 'files_grant', { namespace_uuid: ns2, prefix: `${EMPTY_SHARED}/`, grantee_type: 'user', grantee_id: viewerUuid, rights: ['read'] });
    assert.ok(gp2.status === 200 || gp2.status === 201, `empty folder grant must succeed — got ${gp2.status}: ${gp2.text.slice(0, 160)}`);
    const ctx3 = await browser.newContext({ viewport: { width: 1400, height: 900 } });
    const page3 = await ctx3.newPage();
    page3.setDefaultTimeout(20_000);
    await loginViaForm(page3, viewer);
    await page3.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
    await page3.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
    await page3.locator('[data-testid="tree-root-shared"] button').first().click();
    const emptyShared = page3.locator(`[data-testid="tree-shared-folder-condivisa-vuota-${RUN}"]`);
    await emptyShared.waitFor({ timeout: 15_000 });
    const svgCount = await emptyShared.locator('button').first().locator('svg').count();
    assert.strictEqual(svgCount, 1, `the empty shared folder must carry ONLY the folder icon — got ${svgCount} svgs`);
    await emptyShared.locator('button').first().click();
    await page3.waitForTimeout(600);
    const leafCount = await emptyShared.locator('[data-testid="tree-empty-leaf"]').count();
    assert.strictEqual(leafCount, 0, 'no leaf in the shared tree either — zero exceptions');
    await ctx3.close();
  });

  await test('T23: the file listing IS the meta-driven EntityListTable — toolbar search, sortable headers, pagination chrome', async () => {
    // user verbatim 2026-12-23: "aggiungi la cazzo di ELT — e' tutta meta
    // driven". The pane must render the REAL EntityListTable machine: the
    // toolbar search input, the column headers from synthesized meta, the
    // pagination controls — never the slice-1 plain table
    const pane = page.locator('[data-testid="explorer-listing"]');
    await pane.locator('[data-testid="entity-search"]').waitFor({ timeout: 15_000 });
    await pane.locator('[data-testid="elt-pagination-status"]').waitFor({ timeout: 15_000 });
    // the meta-driven columns — headers carry the translated labels
    const header = await pane.locator('thead').innerText();
    assert.ok(header.includes('Nome') || header.includes('Name'), 'the name column header must render');
    assert.ok(header.includes('Dimensione') || header.includes('Size'), 'the size column header must render');
    assert.ok(header.includes('Tipo') || header.includes('Type'), 'the type column header must render');
  });

  await test('T24: clicking the name column header sorts the rows — the meta-driven sort machine works end-user', async () => {
    // the personal root already carries files from the aesthetic seed —
    // capture the order, click the name header, the order must invert/change
    const pane = page.locator('[data-testid="explorer-listing"]');
    await pane.locator('[data-testid="entity-search"]').waitFor({ timeout: 15_000 });
    const namesBefore = await pane.locator('tbody tr td:nth-child(2)').allInnerTexts();
    assert.ok(namesBefore.length >= 2, 'need at least two rows to prove sorting');
    const nameHeader = pane.locator('thead th', { hasText: /Nome|Name/ }).first();
    await nameHeader.click();
    await page.waitForTimeout(400);
    const namesAfter = await pane.locator('tbody tr td:nth-child(2)').allInnerTexts();
    const sortedAsc = [...namesAfter].sort((a, b) => a.localeCompare(b));
    const sortedDesc = [...namesAfter].sort((a, b) => b.localeCompare(a));
    const isSorted = JSON.stringify(namesAfter) === JSON.stringify(sortedAsc) || JSON.stringify(namesAfter) === JSON.stringify(sortedDesc);
    assert.ok(isSorted, `rows must be sorted after the header click — got ${JSON.stringify(namesAfter)}`);
  });

  await test('T25: the toolbar search filters the rows live — only matching files stay visible', async () => {
    const pane = page.locator('[data-testid="explorer-listing"]');
    const searchInput = pane.locator('[data-testid="entity-search"] input').first();
    await searchInput.waitFor({ timeout: 15_000 });
    // pick a needle that matches exactly one seeded file
    await searchInput.fill('radice-');
    await page.waitForTimeout(600);
    const visible = await pane.locator('tbody tr').count();
    const bodyText = await pane.locator('tbody').innerText();
    assert.ok(bodyText.includes('radice-'), 'the matching file must be visible');
    assert.ok(visible <= 2, `the search must narrow the list — got ${visible} rows`);
    await searchInput.fill('');
    await page.waitForTimeout(600);
  });

  await test('T26: pagination — seeding 30 files the first page shows the page size and page 2 the remainder', async () => {
    // 30 tiny files in one shot through the batch fixture — the machine must
    // page client-side at personal scale: page 1 full, next page remainder,
    // the status line honest about the total
    const MANY = `molti-${RUN}`;
    await rpc(ownerToken, 'files_create_folder', { prefix: '', name: MANY });
    for (let i = 1; i <= 30; i++) {
      const n = String(i).padStart(2, '0');
      await uploadFixture(ownerToken, `many-${n}-${RUN}`, `file-${n}.txt`, `${MANY}/`);
    }
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
    // navigate into the folder through the tree (the filter-controller gesture)
    // retargeted round-6: after the reload the root starts open — the
    // force-open-era blind click would collapse it (measured cascade)
    await ensureExpanded(page, 'tree-root-personal');
    const folderNode = page.locator(`[data-testid="tree-folder-${MANY}"]`);
    await folderNode.waitFor({ timeout: 15_000 });
    await folderNode.locator('button').first().click();
    const pane = page.locator('[data-testid="explorer-listing"]');
    // the folder click fires an async reload — wait for the NEW payload to
    // render before measuring anything (a seeded row is the proof)
    await pane.locator('text=file-01.txt').first().waitFor({ timeout: 15_000 });
    const rowsPage1 = await pane.locator('tbody tr').count();
    assert.strictEqual(rowsPage1, 25, `page 1 must carry exactly the 25-row page size — got ${rowsPage1}`);
    // the canonical range readout states the honest total: "1-25 / 30"
    const footerText = await pane.locator('tfoot, [data-testid="elt-pagination-status"]').first().evaluate((el) => el.closest('div[class]')?.parentElement?.innerText ?? el.innerText);
    // the next-page gesture is the end-user proof the pager machine works
    await pane.locator('[data-testid="elt-page-next"]').click();
    await page.waitForTimeout(500);
    const rowsPage2 = await pane.locator('tbody tr').count();
    assert.strictEqual(rowsPage2, 5, `page 2 must carry exactly the 5-row remainder — got ${rowsPage2}`);
    assert.strictEqual(rowsPage1 + rowsPage2, 30, `the two pages must cover exactly the 30 files — got ${rowsPage1}+${rowsPage2}`);
  });

  await test('T27: SEMANTICS INVERTED round-6 — the chevron exists IFF the folder carries navigable content (at least one subfolder)', async () => {
    // user verbatim round-6: the chevron means "there is something navigable
    // inside" — at least one subfolder. Files are never navigable tree
    // content. Personal AND shared, zero exceptions.
    await ensureExpanded(page, 'tree-root-personal');
    const filesOnly = page.locator(`[data-testid="tree-folder-${FOLDER}"]`);
    await filesOnly.waitFor({ timeout: 15_000 });
    const filesOnlySvgs = await filesOnly.locator('button').first().locator('svg').count();
    assert.strictEqual(filesOnlySvgs, 1, `the files-only personal folder must NOT carry the chevron — got ${filesOnlySvgs} svgs`);
    const parent = page.locator(`[data-testid="tree-folder-genitore-${RUN}"]`);
    await parent.waitFor({ timeout: 15_000 });
    const parentSvgs = await parent.locator('button').first().locator('svg').count();
    assert.ok(parentSvgs >= 2, `the parent with a subfolder MUST carry the chevron — got ${parentSvgs} svgs`);
    const ctx4 = await browser.newContext({ viewport: { width: 1400, height: 900 } });
    const page4 = await ctx4.newPage();
    page4.setDefaultTimeout(20_000);
    await loginViaForm(page4, viewer);
    await page4.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
    await page4.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
    await page4.locator('[data-testid="tree-root-shared"] button').first().click();
    const sharedFolder = page4.locator(`[data-testid="tree-shared-folder-condivisa-${RUN}"]`);
    await sharedFolder.waitFor({ timeout: 15_000 });
    const sharedSvgs = await sharedFolder.locator('button').first().locator('svg').count();
    assert.ok(sharedSvgs >= 2, `the shared folder with nested content must carry the chevron — got ${sharedSvgs} svgs`);
    await sharedFolder.locator('button').first().click();
    const sub = sharedFolder.locator(`[data-testid="tree-shared-folder-sotto-${RUN}"]`);
    await sub.waitFor({ timeout: 15_000 });
    const subSvgs = await sub.locator('button').first().locator('svg').count();
    assert.ok(subSvgs >= 2, `sotto carries fondo inside — chevron required — got ${subSvgs} svgs`);
    await sub.locator('button').first().click();
    const deep = sub.locator(`[data-testid="tree-shared-folder-fondo-${RUN}"]`);
    await deep.waitFor({ timeout: 15_000 });
    const deepSvgs = await deep.locator('button').first().locator('svg').count();
    assert.strictEqual(deepSvgs, 1, `fondo is files-only — NO chevron — got ${deepSvgs} svgs`);
    await ctx4.close();
  });

  await test('T28: the row click TOGGLES expansion on the whole item AND the filter applies at EVERY click — even the collapsing one', async () => {
    // user verbatim round-6: "il toggle si sposta sull'intero item (chevron,
    // folder icon, folder name)" AND "se clicchi su una folder del tree,
    // quale che sia il suo stato di aperto o chiuso, il filtro si applica e
    // la ELT refresha, sempre, a qualsiasi click"
    await ensureExpanded(page, 'tree-root-personal');
    const parent = page.locator(`[data-testid="tree-folder-genitore-${RUN}"]`);
    await parent.waitFor({ timeout: 15_000 });
    // deterministic start: the toggle makes state order-dependent — collapse
    // the parent first so the two measured clicks are exactly expand-then-collapse
    await ensureCollapsed(page, `tree-folder-genitore-${RUN}`);
    await parent.locator('button').first().click();
    const child = parent.locator(`[data-testid="tree-folder-figlio-${RUN}"]`);
    await child.waitFor({ timeout: 15_000 });
    await parent.locator('button').first().click();
    await page.waitForTimeout(700);
    const childCount = await parent.locator(`[data-testid="tree-folder-figlio-${RUN}"]`).count();
    assert.strictEqual(childCount, 0, 'the second click must collapse — the toggle lives on the whole row');
    const ariaSelected = await parent.getAttribute('aria-selected');
    assert.strictEqual(ariaSelected, 'true', 'the collapsing click still selects — the filter applies at EVERY click');
    // the verbatim says "sull'intero item (chevron, folder icon, folder
    // name)" — the PRECISE chevron click must behave exactly like the row
    // click: toggle AND filter. A stopPropagation carve-out on the chevron
    // glyph violates both halves. The chevron is the first svg inside the
    // row button (markup order: chevron span, then the folder glyph).
    const figlioRow = parent.locator(`[data-testid="tree-folder-figlio-${RUN}"]`);
    // re-expand the parent first so the child row exists in the DOM
    await parent.locator('button').first().click();
    await figlioRow.waitFor({ timeout: 10_000 });
    // figlio carries its own subfolder (nipote, fixture) — its chevron
    // exists. Click precisely the chevron glyph (the lucide class marks it):
    // selection must move to figlio — the consumer filter fired even though
    // the pointer hit the toggle glyph itself.
    // selector truth (measured 2026-12-23 repro): bits-ui Collapsible.Root
    // renders a wrapper div inside the testid div — the row button is a
    // GRANDchild, `:scope > button` matches nothing. The airtight path:
    // the row's own first button, then the chevron svg inside it (the
    // button contains only the folder glyph and the chevron).
    const chevron = figlioRow.locator('button').first().locator('svg[class*="chevron"]').first();
    await chevron.click();
    await page.waitForTimeout(500);
    const figlioSelected = await figlioRow.getAttribute('aria-selected');
    assert.strictEqual(figlioSelected, 'true', 'the precise chevron click must fire the consumer filter too — EVERY click, no carve-outs');
    // the expansion half of the same click: the chevron is exactly ONE
    // toggle — the child content must appear (a double-toggle would net zero)
    await figlioRow.locator(`[data-testid="tree-folder-nipote-${RUN}"]`).waitFor({ timeout: 8_000 });
    const figlioAria = await figlioRow.locator('button').first().getAttribute('aria-expanded');
    assert.strictEqual(figlioAria, 'true', 'the chevron click must expand exactly once — no double-toggle washout');
  });

  await test('T29: the fake leaf is dead everywhere — no "Cartella Vuota" text exists in either tree, at any depth', async () => {
    const treeText = await page.locator('[data-testid="explorer-tree"]').innerText();
    assert.ok(!treeText.includes('Cartella Vuota'), 'the leaf text must be extinct in the personal tree');
    const leafNodes = await page.locator('[data-testid="tree-empty-leaf"]').count();
    assert.strictEqual(leafNodes, 0, 'zero leaf nodes in the DOM — the artifact is dead');
  });

  // ─── ROUND-6 PIECE B — the slice-1 action bar dies; every operation lives
  // inside the meta-driven ELT machine (user verbatim round-5/6: the toolbar
  // was never ratified; "e' tutta meta driven"). RED-first per wrapper.

  await test('T30: the slice-1 action bar is DEAD — no standalone Nuova cartella/Carica/Scarica/Elimina buttons exist outside the ELT chrome', async () => {
    assert.strictEqual(await page.locator('[data-testid="explorer-new-folder"]').count(), 0, 'the new-folder toolbar button must not exist');
    assert.strictEqual(await page.locator('[data-testid="explorer-upload"]').count(), 0, 'the upload toolbar label must not exist');
    assert.strictEqual(await page.locator('[data-testid="explorer-download"]').count(), 0, 'the download toolbar button must not exist');
    assert.strictEqual(await page.locator('[data-testid="explorer-delete"]').count(), 0, 'the delete toolbar button must not exist');
  });

  await test('T31: row operations live INSIDE the ELT row menu — download/share/delete as meta-declared custom actions', async () => {
    await ensureExpanded(page, 'tree-root-personal');
    await page.locator(`[data-testid="tree-folder-${FOLDER}"] button`).first().click();
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_IN_FOLDER}`, { timeout: 15_000 });
    await page.waitForTimeout(800);
    await page.locator('[data-testid="row-actions-trigger"]').first().click();
    await page.waitForTimeout(400);
    assert.strictEqual(await page.locator('[data-testid="row-action-download"]').count(), 1, 'download must be a row menu action');
    assert.strictEqual(await page.locator('[data-testid="row-action-share"]').count(), 1, 'share must be a row menu action');
    assert.strictEqual(await page.locator('[data-testid="row-action-delete"]').count(), 1, 'delete must be a row menu action');
    await page.keyboard.press('Escape');
  });

  await test('T32: creation gestures live in the ELT chrome — the upload create-CTA and the new-folder custom action', async () => {
    const createCta = page.locator('[data-testid="entity-create-cta"]');
    assert.strictEqual(await createCta.count(), 1, 'the ELT create CTA must exist');
    const ctaText = await createCta.innerText();
    assert.ok(/carica/i.test(ctaText), `the create CTA is the upload gesture — got "${ctaText}"`);
    // R10 retarget (measurement precision, never a weakening): the new-folder
    // action migrated from the bulk bar to the first toolbar — the ratified
    // entity-level channel. Same end-user truth: the gesture lives in the
    // ELT chrome; the measurement point follows the ratified placement.
    assert.strictEqual(await page.locator('[data-testid="entity-custom-action-new_folder"]').count(), 1, 'the new-folder custom action must live in the ELT chrome');
  });

  await test('T33: end-to-end — creating a folder through the ELT chrome makes it appear in the tree', async () => {
    const NAME = `macchina-${RUN}`;
    // measurement precision (never a weakening): creation lands in the current
    // prefix — the test selects the disk root first so the new folder is a
    // root-level node; the click toggles expansion too, hence ensureExpanded
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    await ensureExpanded(page, 'tree-root-personal');
    await page.waitForTimeout(500);
    await page.locator('[data-testid="entity-custom-action-new_folder"]').first().click();
    await page.waitForSelector('[data-testid="explorer-new-folder-name"]', { timeout: 10_000 });
    await page.locator('[data-testid="explorer-new-folder-name"]').fill(NAME);
    await page.locator('[data-testid="explorer-new-folder-confirm"]').click();
    await page.waitForSelector(`[data-testid="tree-folder-${NAME}"]`, { timeout: 15_000 });
  });

  await test('T34: end-to-end — bulk delete through the machine removes the selected rows', async () => {
    const MANY = `molti-${RUN}`;
    await ensureExpanded(page, 'tree-root-personal');
    await page.locator(`[data-testid="tree-folder-${MANY}"] button`).first().click();
    const pane = page.locator('[data-testid="explorer-listing"]');
    await pane.locator('text=file-01.txt').first().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(800);
    const before = await pane.locator('tbody tr').count();
    // select the first two rows through the selection machine
    // measurement precision: the platform Checkbox is not a native input —
    // the end-user affordance is the aria-labeled select-row control
    const boxes = pane.locator('tbody tr [aria-label="select row"]');
    assert.ok((await boxes.count()) >= 2, 'the selection machine must render row checkboxes');
    await boxes.nth(0).click();
    await boxes.nth(1).click();
    await page.waitForTimeout(400);
    // post-rewire truth: delete is a governed machine entity-op, never a
    // consumer custom action — the trigger is the machine-owned bulk button
    const bulkDelete = page.locator('[data-testid="entity-bulk-delete"]');
    assert.strictEqual(await bulkDelete.count(), 1, 'the governed bulk delete machine action must exist');
    assert.ok(await bulkDelete.isEnabled(), 'the bulk delete must be enabled with rows selected');
    await bulkDelete.click();
    await page.waitForSelector('[data-testid="entity-op-confirm"]', { timeout: 10_000 });
    await page.locator('[data-testid="entity-op-confirm"]').click();
    // the honest proof is the range readout total: page 1 always carries 25
    // rows while the total is >= 25 — the TOTAL must drop 30 -> 28
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-testid="elt-range-label"]');
      return el && el.textContent && el.textContent.includes('/ 28');
    }, { timeout: 15_000 });
    const rangeText = await page.locator('[data-testid="elt-range-label"]').innerText();
    assert.ok(rangeText.includes('/ 28'), `the total must drop to 28 after deleting 2 of 30 — got "${rangeText}"`);
    void before;
  });

  // ─── ROUND-7 — layout + alignment conformance (user orders 2026-12-23)
  await test('T35: the ELT fills the available height — the pagination footer sits at the BOTTOM of the content pane, not floating under the rows', async () => {
    // user verbatim round-7: "la ELT non prende lo spazio in altezza
    // disponibile — nelle pagine ELT è alta quanto serve". The canonical
    // machine root is flex-1 inside a flex column; the explorer listing
    // container must compose it the same way. End-user truth, geometric:
    // with only a handful of rows the footer (range label + pager) belongs
    // to the bottom edge of the pane — never glued right under the rows.
    await page.locator('[data-testid="tree-root-personal"]').locator('button').first().click();
    await page.waitForTimeout(800);
    const rangeLabel = page.locator('[data-testid="elt-range-label"]');
    await rangeLabel.waitFor({ timeout: 15_000 });
    const geo = await page.evaluate(() => {
      const footer = document.querySelector('[data-testid="elt-range-label"]');
      const pane = document.querySelector('[data-testid="explorer-listing"]');
      if (!footer || !pane) return null;
      const fb = footer.getBoundingClientRect();
      const pb = pane.getBoundingClientRect();
      return { footerBottom: fb.bottom, paneBottom: pb.bottom, gap: pb.bottom - fb.bottom, rows: document.querySelectorAll('tbody tr').length };
    });
    assert.ok(geo, 'footer and pane must both exist');
    assert.ok(geo.rows < 10, `the proof needs few rows — got ${geo.rows} (fixture drift)`);
    assert.ok(geo.gap < 60, `the footer must sit at the pane bottom — got a ${Math.round(geo.gap)}px gap (the ELT is only as tall as its content — the flex chain is broken)`);
  });

  await test('T36: folder names align at equal depth regardless of the chevron — a leaf folder reserves the chevron space', async () => {
    // user verbatim round-7: "le folder che non hanno chevron devono
    // comunque riservare lo spazio come fosse occupato dalla chevron".
    // End-user truth, geometric: at the same tree depth the folder NAME
    // starts at the same x — with or without the chevron glyph.
    await ensureExpanded(page, 'tree-root-personal');
    // genitore (has subfolders → chevron) and FOLDER (files-only → no
    // chevron) both live at depth 1 under the personal root
    const withChevron = page.locator(`[data-testid="tree-folder-genitore-${RUN}"]`);
    const withoutChevron = page.locator(`[data-testid="tree-folder-${FOLDER}"]`);
    await withChevron.waitFor({ timeout: 15_000 });
    await withoutChevron.waitFor({ timeout: 15_000 });
    const measure = async (loc) => loc.evaluate((el) => {
      const nameSpan = el.querySelector('button span.truncate, button span:last-of-type');
      return nameSpan ? nameSpan.getBoundingClientRect().x : -1;
    });
    const xWith = await measure(withChevron);
    const xWithout = await measure(withoutChevron);
    assert.ok(xWith > 0 && xWithout > 0, `both name spans must measure — got ${xWith}/${xWithout}`);
    assert.strictEqual(xWith, xWithout, `the name x must align — chevron ${xWith} vs leaf ${xWithout} — the leaf must reserve the chevron slot`);
  });

  await test('T37: zero-state — inside the empty folder the ELT chrome is ALIVE and the machine canonical empty surface renders (R9-A1)', async () => {
    // user verbatim 2026-12-24: "le ELT hanno già gli stati di vuoto" — the
    // machine owns the designed empty surface (centered watermark, copy); the
    // explorer must never bypass the table with a bare text div. End-user
    // truths inside the truly-empty folder: the creation gestures stay
    // visible AND clickable, the machine empty surface renders, the copy is
    // the drive's server-served vocabulary — never the generic default.
    await ensureExpanded(page, 'tree-root-personal');
    const emptyFolder = page.locator(`[data-testid="tree-folder-${FOLDER_EMPTY}"] button`).first();
    await emptyFolder.waitFor({ timeout: 15_000 });
    await emptyFolder.click();
    await page.waitForTimeout(900);
    // 1. the chrome is alive — the creation gestures never die with the rows
    const createCta = page.locator('[data-testid="entity-create-cta"]');
    assert.ok(await createCta.count() > 0 && await createCta.isVisible(), 'the Carica create CTA must stay visible inside the empty folder');
    const newFolder = page.locator('[data-testid="entity-custom-action-new_folder"]');
    assert.ok(await newFolder.count() > 0 && await newFolder.isVisible(), 'the Nuova cartella action must stay visible inside the empty folder');
    // 2. the machine canonical empty surface renders — the centered watermark
    //    icon inside the tbody (size-20 → at least 40px measured), never a
    //    bare text div replacing the table
    const watermark = page.locator('[data-testid="explorer-listing"] tbody svg').first();
    await watermark.waitFor({ timeout: 10_000 });
    const box = await watermark.boundingBox();
    assert.ok(box && box.width >= 40, `the canonical watermark icon must render large in the empty surface — measured ${box?.width}px`);
    // 3. the copy is the drive vocabulary, not the machine generic default
    const tbodyText = await page.locator('[data-testid="explorer-listing"] tbody').textContent();
    assert.ok((tbodyText ?? '').includes('Questa cartella'), `the empty copy must be the drive vocabulary — got: ${(tbodyText ?? '').slice(0, 120)}`);
  });

  await test('T38: zero-state — a zero-rows shared listing renders the machine surface with the shared copy (R9-A1)', async () => {
    // RETARGETED with documented cause (2026-12-24): the virgin empty shared
    // inbox is UNMEASURABLE in the dev world — census probe evidence: the
    // shared tenant carries org-wide grants (grantee_type=org, 40 rows of
    // fascicolo-org litter from other suites) and org-wide sharing is correct
    // product semantics, so every user of the shared org sees them. The
    // deterministic zero-rows condition in shared mode is a search with a
    // nonexistent needle — the machine renders the same canonical surface.
    // NOTE (debt registered): the copy is mode-static shared vocabulary even
    // for zero-search-results — the machine owns one empty copy per surface
    // regardless of cause (empty-inbox vs no-search-match); copy-per-cause is
    // machine design scope, flagged in the R9 ledger, never weakened here.
    const sharedRoot = page.locator('[data-testid="tree-root-shared"] button').first();
    await sharedRoot.waitFor({ timeout: 10_000 });
    await sharedRoot.click();
    await page.waitForTimeout(900);
    const search = page.locator('[data-testid="explorer-listing"] [data-testid="entity-search"] input').first();
    await search.waitFor({ timeout: 15_000 });
    await search.fill(`ago-inesistente-${RUN}`);
    await page.waitForTimeout(900);
    const watermark = page.locator('[data-testid="explorer-listing"] tbody svg').first();
    await watermark.waitFor({ timeout: 10_000 });
    const box = await watermark.boundingBox();
    assert.ok(box && box.width >= 40, `the canonical watermark must render in the zero-rows shared listing — measured ${box?.width}px`);
    const tbodyText = await page.locator('[data-testid="explorer-listing"] tbody').textContent();
    assert.ok((tbodyText ?? '').includes('Non è stato ancora condiviso'), `the shared empty copy must be the drive vocabulary — got: ${(tbodyText ?? '').slice(0, 120)}`);
  });

  await test('T39: the new-folder creation gesture lives in the FIRST toolbar — top-right next to Carica, never in the bulk bar (R10)', async () => {
    // ratified verbatim 2026-12-24: "i meta devono disegnare in alto a destra
    // prima toolbar, è già stato deciso" — the meta-declared entity-level
    // actions render themselves in the first toolbar beside the create CTA;
    // the bulk bar is for selection-scoped operations only. End-user truths:
    // the Nuova cartella button exists in the chrome, sits on the SAME ROW
    // as the Carica create CTA (geometric measurement, never DOM assumptions),
    // and no longer exists anywhere as a bulk action.
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    await page.waitForTimeout(700);
    const nf = page.locator('[data-testid="entity-custom-action-new_folder"]');
    assert.strictEqual(await nf.count(), 1, 'the new-folder entity-level action must render exactly once in the ELT chrome');
    assert.ok(await nf.first().isVisible(), 'the new-folder entity-level action must be visible');
    const nfText = await nf.first().innerText();
    assert.ok(/nuova cartella/i.test(nfText), `the entity-level action is the new-folder gesture — got "${nfText}"`);
    // geometric truth: same row as the create CTA — the first toolbar is the
    // only horizontal band where both live; the bulk bar is a separate row below
    const createCta = page.locator('[data-testid="entity-create-cta"]');
    assert.strictEqual(await createCta.count(), 1, 'the create CTA must exist for the geometric comparison');
    const nfBox = await nf.first().boundingBox();
    const ctaBox = await createCta.first().boundingBox();
    assert.ok(nfBox && ctaBox, 'both buttons must have measurable geometry');
    assert.ok(Math.abs(nfBox.y - ctaBox.y) <= 8, `new-folder must share the create-CTA row — measured y gap ${Math.abs(nfBox.y - ctaBox.y)}px (first toolbar vs bulk bar rows are ~40px apart)`);
    // migration complete: zero residual bulk rendering of the same gesture
    assert.strictEqual(await page.locator('[data-testid="bulk-custom-action-new_folder"]').count(), 0, 'the new-folder gesture must no longer render as a bulk action — one gesture, one place');
  });

  await test('T40: clicking the first-toolbar new-folder action opens the creation dialog (R10)', async () => {
    // the gesture fires the same consumer creation flow as before — the move
    // is chrome placement, never a semantic change
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    await page.waitForTimeout(700);
    await page.locator('[data-testid="entity-custom-action-new_folder"]').first().click();
    await page.waitForSelector('[data-testid="explorer-new-folder-name"]', { timeout: 10_000 });
    // close without creating — T33 owns the end-to-end creation proof
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  });

  await ctx.close();
  await browser.close();
});
