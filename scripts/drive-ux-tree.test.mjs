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

  await test('T4: expanding the personal root reveals folders INSIDE the root node', async () => {
    const folderSel = `[data-testid="tree-root-personal"] [data-testid="tree-folder-${FOLDER}"]`;
    const rootRow = page.locator('[data-testid="tree-root-personal"] button').first();
    await rootRow.click();
    await page.waitForSelector(folderSel, { timeout: 15_000 });
    await rootRow.click();
    await page.waitForSelector(folderSel, { timeout: 15_000 });
  });

  await test('T5: clicking the shared root shows the shared view (empty state here)', async () => {
    await page.locator('[data-testid="tree-root-shared"] button').first().click();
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
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    await page.waitForSelector(`[data-testid="tree-folder-${FOLDER}"]`, { timeout: 15_000 });
    const lineCount = await page.locator('[data-testid="explorer-tree"] .w-px').count();
    assert.strictEqual(lineCount, 0, `no w-px guide line divs may exist — got ${lineCount}`);
    const borderCount = await page.locator('[data-testid="explorer-tree"] [class*="border-l"]').count();
    assert.strictEqual(borderCount, 0, `no border-l guide containers may exist — got ${borderCount}`);
  });

  await test('T11: every folder row carries a chevron whose state differs open vs closed', async () => {
    // measurement-precision note (never a weakening): the chevron IS the
    // collapse hit-target by ratified design — the row click is expand-only,
    // so the state pair is produced by toggling the chevron itself; this is
    // order-independent (earlier tests may leave the folder either way)
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    const folderRow = page.locator(`[data-testid="tree-folder-${FOLDER}"] button`).first();
    await folderRow.waitFor({ timeout: 15_000 });
    const stateOf = async (loc) => loc.evaluate((el) => {
      const svgs = [...el.querySelectorAll('svg')];
      const chev = svgs.find((s) => (s.getAttribute('class') ?? '').includes('chevron'));
      if (!chev) return 'missing';
      return `${chev.getAttribute('class')}|${getComputedStyle(chev).transform}`;
    });
    const before = await stateOf(folderRow);
    assert.notStrictEqual(before, 'missing', 'the folder row must carry a chevron svg');
    await folderRow.locator('svg').first().click();
    await page.waitForTimeout(400);
    const after = await stateOf(folderRow);
    assert.notStrictEqual(after, before, `the chevron visual state must flip when toggled — before: ${before} after: ${after}`);
    // restore the open state for the dependent tests
    await folderRow.locator('svg').first().click();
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
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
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
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    const folderRow = page.locator(`[data-testid="tree-folder-${FOLDER}"] button`).first();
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
    await folderRow.click(); // select+expand — the ratified gesture
    await page.waitForTimeout(400);
    const after = await measure();
    assert.ok(after, 'chevron still present');
    assert.notStrictEqual(after.color, before.color, `the selected+open chevron must leave the muted color — before ${before.color} after ${after.color}`);
    // the emphasis must land on the foreground text color — near-black in
    // the light theme, never the muted grey
    const rgb = after.color.match(/\d+/g)?.map(Number) ?? [255, 255, 255];
    assert.ok(rgb[0] + rgb[1] + rgb[2] < 240, `the selected chevron color must be foreground-dark — got ${after.color}`);
  });

  await test('T19: expanding a truly empty folder shows the italic "Cartella Vuota!" leaf', async () => {
    // user verbatim: leaf in italico — and only for TRULY empty folders
    // (zero subfolders AND zero files — never lie about file-only folders)
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    const emptyRow = page.locator(`[data-testid="tree-folder-${FOLDER_EMPTY}"] button`).first();
    await emptyRow.waitFor({ timeout: 15_000 });
    await emptyRow.click();
    const leaf = page.locator('[data-testid="tree-empty-leaf"]');
    await leaf.waitFor({ timeout: 15_000 });
    const text = await leaf.innerText();
    assert.strictEqual(text.trim(), 'Cartella Vuota!', `the leaf must carry the verbatim text — got: ${text}`);
    const style = await leaf.evaluate((el) => getComputedStyle(el).fontStyle);
    assert.strictEqual(style, 'italic', `the leaf must render in italic — got ${style}`);
  });

  await ctx.close();
  await browser.close();
});
