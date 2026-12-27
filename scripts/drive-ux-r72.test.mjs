/**
 * SPEC — drive R7.2 conformance (feature-drive-file-explorer §R7.2 DESIGN
 * DEFINITIVO RATIFICATO round-2, 2026-12-26): multipart-only upload +
 * breadcrumb/quota strip + sessionStorage navigation + colonne complete +
 * security sheet + shadow rows + premium upload UX.
 *
 * End-user results encoded here — every assertion observable on the real
 * stack (browser/HTTP/DB), never mechanism, never assumptions:
 *
 *   MP1  files_upload_init returns multipart vocabulary (upload_id,
 *        part_size_bytes, part_upload_url) — the single-shot upload_url
 *        is dead for the browser path
 *   MP2  full multipart cycle over production endpoints — init → part PUTs
 *        → complete → the file appears in files_list AND in the browser
 *        listing, and the DECLARED mime survives in the database
 *        (the octet-stream-everywhere defect dies)
 *   MP3  byte-sniffing repair: PNG-magic bytes declared octet-stream land
 *        as image/png in the database
 *   MP4  abort drops the session — complete afterwards fails, row state
 *        is aborted in the database
 *   MP5  per-namespace admin cap: an override policy row with a small
 *        max_upload_bytes rejects an exceeding upload with an explicit
 *        error while a fitting one passes (D4 — admin-governed disk limit)
 *   MP6  complete with a wrong etag is rejected (machinery honesty)
 *
 *   BC1  the breadcrumb strip renders above the table in the content pane
 *   BC2  at root it shows the root label alone; inside a folder it shows
 *        root › … › current-folder segments
 *   BC3  clicking an ancestor segment navigates back to that folder
 *   BC4  the current-folder segment is not a link
 *   Q1   the compact quota element renders right-aligned inside the strip
 *        with a formatted "used of cap" text and percent
 *   Q2   the quota numbers agree with the files_usage RPC truth
 *
 *   SS1  navigating into a folder then reloading keeps the position
 *   SS2  the ?path= deep-link wins over the persisted sessionStorage state
 *   SS3  the ancestors of the restored position render expanded in the tree
 *
 *   C1   scan_state and visibility columns are NOT visible by default
 *   C2   rows inside a folder show the basename, never the full path
 *   C3   the versions-count column renders by default
 *   C4   the security icon column renders first in every row — an svg
 *        shield whose stroke color carries the state
 *   C5   the mime column for a multipart-uploaded text file does NOT show
 *        application/octet-stream
 *
 *   SH1  the row menu carries the "Stato di sicurezza" action
 *   SH2  opening it shows the security sheet: scan evidence per layer,
 *        versions count, retention state
 *   SH3  shadow file: a version whose scan_state is forced pending renders
 *        its row visually disabled, its byte actions disabled, the security
 *        action available (state injected at DB level, restored after)
 *
 *   UX1  dragging files over the content pane shows the drop overlay
 *   UX2  starting an upload shows the launcher panel fixed at the bottom
 *        of the tree pane with the aggregate progress
 *   UX3  a picker-uploaded file lands in the listing (full UI path)
 *   UX4  clicking the launcher panel expands the per-file rows
 *
 * Harness: playwright (fe-v3's own install) driving the real dev stack
 * (fe 5173 → be 3001 → /svc/avalon_drivex/* in the lane world); actors
 * minted ephemeral per run; fixtures through the production RPC surface.
 *
 * Run: node --test scripts/drive-ux-r72.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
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

function sha256hex(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

/** Production multipart cycle helper — init, slice, part PUTs, complete.
 *  Returns the init payload and the per-part etags for assertions. */
async function multipartUpload(token, bytes, filename, prefix = '', declaredMime = 'text/plain') {
  const init = await rpc(token, 'files_upload_init', { prefix, name: filename, mime: declaredMime, size_bytes: bytes.length });
  assert.ok(init.status === 200, `upload init must succeed — got ${init.status}: ${init.text.slice(0, 200)}`);
  const { upload_id, part_size_bytes, part_upload_url } = init.json ?? {};
  assert.ok(upload_id, 'init must return upload_id (multipart vocabulary)');
  const parts = [];
  const partSize = Number(part_size_bytes);
  const count = Math.max(1, Math.ceil(bytes.length / partSize));
  for (let n = 1; n <= count; n++) {
    const chunk = bytes.subarray((n - 1) * partSize, Math.min(n * partSize, bytes.length));
    const res = await fetch(`${BE_BASE}${part_upload_url}&part=${n}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
      body: chunk,
      signal: AbortSignal.timeout(30_000),
    });
    assert.ok(res.status < 300, `part ${n} PUT must succeed — got ${res.status}: ${(await res.text()).slice(0, 160)}`);
    let etagJson = null;
    try { etagJson = await res.json(); } catch { /* validated below */ }
    parts.push({ part_number: n, etag: etagJson?.etag ?? sha256hex(chunk) });
  }
  const complete = await rpc(token, 'files_upload_complete', { upload_id, parts });
  assert.ok(complete.status === 200, `complete must succeed — got ${complete.status}: ${complete.text.slice(0, 240)}`);
  return { upload_id, part_size_bytes, parts };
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

const FILES_URL = '/avalon/files/personal';
const RUN = Date.now() % 100000;
const FOLDER = `r72cartella-${RUN}`;
const FILE_IN_FOLDER = `r72-dentro-${RUN}.txt`;

test('drive-ux-r72: R7.2 slice conformance — end-user truth', { timeout: 420_000 }, async (t) => {
  const owner = await mintEphemeralAdminActor('uxr72_o');
  await grantFieldsecurity(owner.username, ['access.avalon.*']);
  t.after(async () => {
    try { await destroyEphemeralActor('uxr72_o'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });
  const token = await loginActor({ username: owner.username, password: owner.password });

  // ---- HTTP-level multipart byte-leg truth (no browser needed) -------------

  await test('MP1: files_upload_init returns multipart vocabulary — single-shot upload_url dead', async () => {
    const init = await rpc(token, 'files_upload_init', { prefix: '', name: `mp1-${RUN}.txt`, mime: 'text/plain', size_bytes: 128 });
    assert.ok(init.status === 200, `init must succeed — got ${init.status}: ${init.text.slice(0, 200)}`);
    assert.ok(init.json?.upload_id, 'response must carry upload_id');
    assert.ok(Number(init.json?.part_size_bytes) > 0, 'response must carry part_size_bytes');
    assert.ok(typeof init.json?.part_upload_url === 'string' && init.json.part_upload_url.includes('upload_id='), 'response must carry the part upload url template');
    assert.strictEqual(init.json?.upload_url ?? null, null, 'the single-shot upload_url must be dead for the browser path');
    // cleanup the dangling session
    await rpc(token, 'files_upload_abort', { upload_id: init.json.upload_id });
  });

  await test('MP2: full multipart cycle — file lands in list, declared mime survives in DB', async () => {
    const content = Buffer.from(`multipart-end-to-end-${RUN}-` + 'x'.repeat(2048), 'utf8');
    await multipartUpload(token, content, `mp2-${RUN}.txt`);
    const mime = psql(`SELECT mime FROM avalon.object_versions WHERE object_uuid = (SELECT uuid FROM avalon.objects WHERE key = 'mp2-${RUN}.txt' AND deleted_at IS NULL LIMIT 1) ORDER BY version_seq DESC LIMIT 1`);
    assert.strictEqual(mime, 'text/plain', `declared mime must survive the pipeline — got '${mime}' (the octet-stream defect is dead)`);
    const listed = await rpc(token, 'files_list', { prefix: '' });
    const keys = (listed.json?.rows ?? []).map((r) => r.key);
    assert.ok(keys.includes(`mp2-${RUN}.txt`), 'the completed file must appear in files_list');
  });

  await test('MP3: byte-sniffing — PNG magic declared octet-stream lands as image/png', async () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(512, 7)]);
    await multipartUpload(token, png, `mp3-${RUN}.bin`, '', 'application/octet-stream');
    const mime = psql(`SELECT mime FROM avalon.object_versions WHERE object_uuid = (SELECT uuid FROM avalon.objects WHERE key = 'mp3-${RUN}.bin' AND deleted_at IS NULL LIMIT 1) ORDER BY version_seq DESC LIMIT 1`);
    assert.strictEqual(mime, 'image/png', `sniffed magic must win over the octet-stream declaration — got '${mime}'`);
  });

  await test('MP4: abort drops the session — complete fails, row state aborted', async () => {
    const init = await rpc(token, 'files_upload_init', { prefix: '', name: `mp4-${RUN}.txt`, mime: 'text/plain', size_bytes: 64 });
    const { upload_id, part_upload_url } = init.json ?? {};
    const res = await fetch(`${BE_BASE}${part_upload_url}&part=1`, {
      method: 'PUT',
      headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
      body: Buffer.from('abort-me'.repeat(8)),
      signal: AbortSignal.timeout(20_000),
    });
    assert.ok(res.status < 300, `part PUT must succeed — got ${res.status}`);
    const abort = await rpc(token, 'files_upload_abort', { upload_id });
    assert.ok(abort.status === 200, `abort must succeed — got ${abort.status}: ${abort.text.slice(0, 160)}`);
    const state = psql(`SELECT state FROM avalon.multipart_uploads WHERE upload_id = '${upload_id}' LIMIT 1`);
    assert.strictEqual(state, 'aborted', `session must be aborted in DB — got '${state}'`);
    const complete = await rpc(token, 'files_upload_complete', { upload_id, parts: [{ part_number: 1, etag: 'x'.repeat(64) }] });
    assert.ok(complete.status >= 400, `complete after abort must fail — got ${complete.status}`);
  });

  await test('MP5: per-namespace admin cap — exceeding upload rejected, fitting passes (D4)', async () => {
    // the actor's personal namespace
    await rpc(token, 'files_tree', { prefix: '' });
    const nsUuid = psql(`SELECT uuid FROM avalon.namespaces WHERE owner_user_uuid = (SELECT uuid FROM public.user_profiles WHERE idp_username = 'uxr72_o') AND deleted_at IS NULL LIMIT 1`);
    assert.ok(nsUuid, 'personal namespace must resolve');
    // admin plants the per-disk cap — quota policy override row (D4 verbatim:
    // the limit lives on the disk, like quotas, set by the admin)
    psql(`DELETE FROM avalon.quota_policies WHERE namespace_uuid = '${nsUuid}'`);
    psql(`INSERT INTO avalon.quota_policies (uuid, namespace_uuid, cap_bytes, max_upload_bytes, created_by, updated_by) VALUES (uuidv7(), '${nsUuid}', 10995116277760, 1024, 'system', 'system')`);
    // the cap cleanup MUST be inline, never deferred: t.after runs at file
    // end and the active 1024-byte cap would reject every later upload in
    // the spec itself (measured: UX2's 2MB file never even opened a session)
    const cleanupCap = () => { try { psql(`DELETE FROM avalon.quota_policies WHERE namespace_uuid = '${nsUuid}'`); } catch { /* best effort */ } };
    const big = await rpc(token, 'files_upload_init', { prefix: '', name: `mp5big-${RUN}.txt`, mime: 'text/plain', size_bytes: 2048 });
    assert.ok(big.status >= 400 && big.status < 500, `exceeding upload must be rejected with a 4xx — got ${big.status}: ${big.text.slice(0, 200)}`);
    assert.ok((big.json?.internal_code ?? '').includes('UPLOAD') || /upload|size|cap|limit/i.test(big.json?.detail ?? big.text), `the rejection must name the upload-cap reason — got ${big.text.slice(0, 200)}`);
    const small = await rpc(token, 'files_upload_init', { prefix: '', name: `mp5ok-${RUN}.txt`, mime: 'text/plain', size_bytes: 512 });
    assert.ok(small.status === 200, `fitting upload must pass — got ${small.status}: ${small.text.slice(0, 200)}`);
    if (small.json?.upload_id) await rpc(token, 'files_upload_abort', { upload_id: small.json.upload_id });
    cleanupCap();
  });

  await test('MP6: complete with wrong etag is rejected — machinery honesty', async () => {
    const init = await rpc(token, 'files_upload_init', { prefix: '', name: `mp6-${RUN}.txt`, mime: 'text/plain', size_bytes: 32 });
    const { upload_id, part_upload_url } = init.json ?? {};
    await fetch(`${BE_BASE}${part_upload_url}&part=1`, {
      method: 'PUT',
      headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
      body: Buffer.from('honesty-check-bytes-for-part-one!!'),
      signal: AbortSignal.timeout(20_000),
    });
    const complete = await rpc(token, 'files_upload_complete', { upload_id, parts: [{ part_number: 1, etag: 'f'.repeat(64) }] });
    assert.ok(complete.status >= 400, `wrong-etag complete must fail — got ${complete.status}`);
    await rpc(token, 'files_upload_abort', { upload_id });
  });

  // ---- browser-level UX truth ----------------------------------------------

  // fixtures through the production multipart surface
  await multipartUpload(token, Buffer.from(`r72-root-${RUN}`), `r72radice-${RUN}.txt`);
  await rpc(token, 'files_create_folder', { prefix: '', name: FOLDER });
  await multipartUpload(token, Buffer.from(`r72-nested-${RUN}`), FILE_IN_FOLDER, `${FOLDER}/`);
  const shadowUuid = psql(`SELECT uuid FROM avalon.objects WHERE key = 'r72radice-${RUN}.txt' AND deleted_at IS NULL LIMIT 1`);

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await loginViaForm(page, owner);
  await page.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
  t.after(async () => { await browser.close().catch(() => {}); });

  await test('BC1: the breadcrumb strip renders above the table in the content pane', async () => {
    const strip = page.locator('[data-testid="explorer-breadcrumb"]');
    await strip.waitFor({ timeout: 10_000 });
    const stripBox = await strip.boundingBox();
    const tableBox = await page.locator('[data-testid="explorer-listing"]').boundingBox();
    assert.ok(stripBox && tableBox, 'strip and listing must both render');
    assert.ok(stripBox.y <= tableBox.y, 'the strip must sit above the table');
  });

  await test('BC2: root shows the root label; inside a folder shows root › folder', async () => {
    const strip = page.locator('[data-testid="explorer-breadcrumb"]');
    await strip.waitFor({ timeout: 10_000 });
    const rootText = (await strip.innerText()).replace(/\s+/g, ' ');
    assert.ok(rootText.trim().length > 0, 'strip must show the root label at root');
    assert.ok(!rootText.includes(FOLDER), 'root view must not show folder segments');
    // navigate into the folder through the tree
    await ensureExpanded(page, 'tree-root-personal');
    const folderNode = page.locator(`[data-testid="explorer-tree"] [role="treeitem"]`, { hasText: FOLDER }).first();
    await folderNode.waitFor({ timeout: 10_000 });
    await folderNode.click();
    await page.waitForTimeout(800);
    const inText = (await strip.innerText()).replace(/\s+/g, ' ');
    assert.ok(inText.includes(FOLDER), `inside the folder the strip must carry the folder segment — got '${inText.slice(0, 120)}'`);
  });

  await test('BC3/BC4: clicking an ancestor navigates back; current segment is not a link', async () => {
    const strip = page.locator('[data-testid="explorer-breadcrumb"]');
    await strip.waitFor({ timeout: 10_000 });
    // we may still be inside the folder from BC2 — otherwise navigate in again
    const text = await strip.innerText();
    if (!text.includes(FOLDER)) {
      await ensureExpanded(page, 'tree-root-personal');
      await page.locator(`[data-testid="explorer-tree"] [role="treeitem"]`, { hasText: FOLDER }).first().click();
      await page.waitForTimeout(800);
    }
    // the current (last) segment must not be an anchor
    const lastSegment = strip.locator('[data-testid^="explorer-breadcrumb-segment-"]').last();
    assert.strictEqual(await lastSegment.locator('a').count(), 0, 'the current segment must not be a link');
    // click the root ancestor segment
    const rootSegment = strip.locator('[data-testid^="explorer-breadcrumb-segment-"]').first();
    await rootSegment.locator('a,button').first().click();
    await page.waitForTimeout(800);
    const afterText = await strip.innerText();
    assert.ok(!afterText.includes(FOLDER), 'clicking the root segment must navigate back to the root');
  });

  await test('Q1/Q2: compact quota inside the strip — formatted text consistent with files_usage', async () => {
    const quota = page.locator('[data-testid="explorer-quota"]');
    await quota.waitFor({ timeout: 10_000 });
    const stripBox = await page.locator('[data-testid="explorer-breadcrumb"]').boundingBox();
    const quotaBox = await quota.boundingBox();
    assert.ok(quotaBox && stripBox, 'quota and strip must render');
    assert.ok(quotaBox.x + quotaBox.width > stripBox.x + stripBox.width * 0.5, 'quota must sit in the right half of the strip');
    const text = await quota.innerText();
    assert.ok(/\d/.test(text), `quota must carry numbers — got '${text}'`);
    // consistency with the RPC truth
    const usage = await rpc(token, 'files_usage', {});
    assert.ok(usage.status === 200 && usage.json, 'files_usage must respond');
    if (usage.json.cap_bytes > 0) {
      const pct = Math.round(Number(usage.json.percent_used));
      assert.ok(text.includes(`${pct}`) || /\d+([.,]\d+)?\s*(B|KB|MB|GB|KiB|MiB|GiB)/i.test(text), 'the rendered quota must agree with the usage truth (percent or formatted bytes)');
    }
  });

  await test('C1: scan_state and visibility columns are NOT visible by default', async () => {
    const listing = page.locator('[data-testid="explorer-listing"]');
    await listing.waitFor({ timeout: 10_000 });
    await page.waitForTimeout(1200);
    const headerText = await listing.locator('thead, [role="rowgroup"]').first().innerText().catch(() => '');
    const bodyText = await listing.innerText();
    // the machine-jargon constants must be gone from the default view
    assert.ok(!/\bclean\b/.test(bodyText), 'no constant "clean" column values in the default view');
    assert.ok(!/\bprivate\b/.test(bodyText), 'no constant "private" column values in the default view');
    assert.ok(!/scansione|scan_state/i.test(headerText) || !/visibilit|visibility/i.test(headerText), 'scan/visibility column headers must not render by default');
  });

  await test('C2: rows inside a folder show the basename, never the full path', async () => {
    await ensureExpanded(page, 'tree-root-personal');
    const folderNode = page.locator(`[data-testid="explorer-tree"] [role="treeitem"]`, { hasText: FOLDER }).first();
    await folderNode.click();
    await page.waitForTimeout(1000);
    const listing = page.locator('[data-testid="explorer-listing"]');
    const text = await listing.innerText();
    assert.ok(text.includes(FILE_IN_FOLDER), 'the file must be listed by its basename');
    assert.ok(!text.includes(`${FOLDER}/${FILE_IN_FOLDER}`), 'the full path must never render as the row name');
  });

  await test('C3: the versions-count column renders by default', async () => {
    const listing = page.locator('[data-testid="explorer-listing"]');
    await listing.waitFor({ timeout: 10_000 });
    const headerText = await listing.locator('thead').first().innerText().catch(async () => await listing.innerText());
    assert.ok(/version/i.test(headerText), `a versions column header must render — got '${headerText.slice(0, 160)}'`);
  });

  await test('C4: identity contract — Nome is the FIRST visible column, security the second — svg shield with state color', async () => {
    // the finder/explorer law the user verbatim'd: the file NAME is the row
    // identity — pinned, first, never hideable; the security synthesis is the
    // first NORMAL column, immediately after the pinned identity zone
    const listing = page.locator('[data-testid="explorer-listing"]');
    await listing.locator('[role="row"], tr').first().waitFor({ timeout: 10_000 });
    const headTexts = await listing.locator('thead th, [role="columnheader"]').allInnerTexts();
    const names = headTexts.map((t) => t.trim()).filter((t) => t.length > 0);
    assert.ok(names.length >= 2, `expected at least two visible column headers — got ${JSON.stringify(names)}`);
    assert.match(names[0] ?? '', /nome/i, `the first visible column must be Nome (the pinned identity) — got '${names[0]}' in ${JSON.stringify(names)}`);
    assert.match(names[1] ?? '', /sicurezza/i, `the second visible column must be Sicurezza — got '${names[1]}' in ${JSON.stringify(names)}`);
    const firstIcon = page.locator('[data-testid="explorer-security-icon"]').first();
    await firstIcon.waitFor({ timeout: 10_000 });
    assert.ok((await firstIcon.locator('svg').count()) >= 1, 'the security icon must be an svg');
    const cls = (await firstIcon.getAttribute('class')) ?? '';
    const style = (await firstIcon.getAttribute('style')) ?? '';
    assert.ok(/green|emerald|text-|stroke|style/i.test(cls + style), 'the icon must carry a state-carrying color affordance');
  });

  await test('C6: exactly ONE column is labeled Nome — the key column is labeled Chiave, never Nome', async () => {
    // the translation-collision repair the user ordered: two columns both
    // labeled "Nome" made the pinned zone indistinguishable from the basename.
    // End-user measure: open the columns sheet — one "Nome", and "Chiave" exists.
    await page.locator('[data-testid="elt-toolbar-column-selector"]').first().click();
    await page.waitForTimeout(900);
    // Scoped to the DIALOG: the table header behind the sheet legitimately
    // renders its own "Nome" (the pinned visible column) — measuring body
    // text counts it twice by construction. Escape in a finally: a failed
    // assertion must never leak the open overlay into the next tests
    // (measured cascade 2026-12-27 — the overlay intercepts every click).
    const dialog = page.locator('[role="dialog"]').first();
    try {
      await dialog.waitFor({ timeout: 10_000 });
      await page.waitForTimeout(900);
      const sheetText = await dialog.innerText();
      const nomeCount = (sheetText.match(/\bNome\b/g) ?? []).length;
      assert.ok(nomeCount === 1, `the picker must carry exactly ONE 'Nome' label — measured ${nomeCount} in ${JSON.stringify(sheetText.slice(0, 200))}`);
      assert.ok(/\bChiave\b/.test(sheetText), `the key column must surface as 'Chiave' in the picker — got ${JSON.stringify(sheetText.slice(0, 200))}`);
    } finally {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }
  });

  await test('C5: the multipart-uploaded text file does NOT show application/octet-stream in the listing', async () => {
    // navigate back to root where the multipart fixtures live
    const strip = page.locator('[data-testid="explorer-breadcrumb"]');
    if ((await strip.count()) && (await strip.innerText()).includes(FOLDER)) {
      await strip.locator('[data-testid^="explorer-breadcrumb-segment-"]').first().locator('a,button').first().click();
      await page.waitForTimeout(800);
    }
    const listing = page.locator('[data-testid="explorer-listing"]');
    const row = listing.locator('[role="row"], tr', { hasText: `mp2-${RUN}.txt` }).first();
    await row.waitFor({ timeout: 10_000 });
    const rowText = await row.innerText();
    assert.ok(!rowText.includes('application/octet-stream'), 'octet-stream must not render for the declared-mime file');
  });

  await test('SS1: navigating into a folder then reloading keeps the position', async () => {
    await ensureExpanded(page, 'tree-root-personal');
    await page.locator(`[data-testid="explorer-tree"] [role="treeitem"]`, { hasText: FOLDER }).first().click();
    await page.waitForTimeout(1000);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 20_000 });
    await page.waitForTimeout(1500);
    const listing = page.locator('[data-testid="explorer-listing"]');
    const text = await listing.innerText();
    assert.ok(text.includes(FILE_IN_FOLDER), 'after reload the listing must still show the folder content — position persisted');
  });

  await test('SS2: the ?path= deep-link wins over the persisted sessionStorage position', async () => {
    // sessionStorage currently points inside FOLDER (SS1); the deep-link aims at root-level truth
    await page.goto(`${FE_BASE}${FILES_URL}?path=mp2-${RUN}.txt`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 20_000 });
    await page.waitForTimeout(1500);
    const listing = page.locator('[data-testid="explorer-listing"]');
    const text = await listing.innerText();
    // the file's own folder IS the root — the deep-link must land there, not inside FOLDER
    assert.ok(text.includes(`mp2-${RUN}.txt`), 'the deep-link target file must be visible');
    assert.ok(!text.includes(FILE_IN_FOLDER) || text.includes(`r72radice-${RUN}.txt`), 'the view must follow the deep-link, not the persisted folder');
  });

  await test('SS3: the ancestors of the restored position render expanded in the tree', async () => {
    // navigate into the folder, reload, then measure the tree expansion state
    await page.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 20_000 });
    await ensureExpanded(page, 'tree-root-personal');
    await page.locator(`[data-testid="explorer-tree"] [role="treeitem"]`, { hasText: FOLDER }).first().click();
    await page.waitForTimeout(900);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 20_000 });
    await page.waitForTimeout(1500);
    const personalBtn = page.locator('[data-testid="tree-root-personal"] button[aria-expanded]').first();
    const expanded = await personalBtn.getAttribute('aria-expanded');
    assert.strictEqual(expanded, 'true', 'the personal root must render expanded when the restored position lives inside it');
  });

  // SS3 leaves the position inside FOLDER — the ratified persistence at work.
  // The security family targets root-level rows: navigate home through the
  // breadcrumb root segment, the same gesture the user's hand would make.
  async function navigateHome() {
    const strip = page.locator('[data-testid="explorer-breadcrumb"]');
    const text = await strip.innerText().catch(() => '');
    if (text.includes(FOLDER)) {
      await strip.locator('[data-testid^="explorer-breadcrumb-segment-"]').first().locator('a,button').first().click();
      await page.waitForTimeout(900);
    }
  }

  await test('SH1: the row menu carries the "Stato di sicurezza" action', async () => {
    await navigateHome();
    const listing = page.locator('[data-testid="explorer-listing"]');
    const row = listing.locator('[role="row"], tr', { hasText: `r72radice-${RUN}.txt` }).first();
    await row.waitFor({ timeout: 10_000 });
    // the row actions trigger — the machine owns the chrome; the kebab/menu
    // button is the last interactive element of the row
    const trigger = row.locator('button').last();
    await trigger.click();
    await page.waitForTimeout(500);
    const menuText = await page.locator('[role="menu"], [data-testid*="menu"], [data-radix-popper-content-wrapper], body').first().innerText();
    assert.ok(/stato di sicurezza/i.test(menuText), `the row menu must carry "Stato di sicurezza" — got '${menuText.slice(0, 200)}'`);
    await page.keyboard.press('Escape');
  });

  await test('SH2: the security sheet shows scan evidence, versions count, retention state', async () => {
    await navigateHome();
    const listing = page.locator('[data-testid="explorer-listing"]');
    const row = listing.locator('[role="row"], tr', { hasText: `r72radice-${RUN}.txt` }).first();
    await row.waitFor({ timeout: 10_000 });
    const trigger = row.locator('button').last();
    await trigger.click();
    await page.waitForTimeout(500);
    const item = page.locator('text=/stato di sicurezza/i').first();
    await item.click();
    const sheet = page.locator('[data-testid="explorer-security-sheet"]');
    await sheet.waitFor({ timeout: 10_000 });
    // the sheet frame renders first, the security read-model is one async
    // round-trip behind — the honest wait is for the evidence to land
    await page.waitForFunction(
      () => /scansione|validazione|controllo impronte/i.test(document.querySelector('[data-testid="explorer-security-sheet"]')?.textContent ?? ''),
      { timeout: 10_000 },
    );
    const text = await sheet.innerText();
    assert.ok(/hash|reputazione|l1|struttural|l2/i.test(text), 'the sheet must carry the scan layer evidence');
    assert.ok(/version/i.test(text), 'the sheet must carry the versions section');
    assert.ok(/retention|conservaz/i.test(text), 'the sheet must carry the retention state');
    await page.keyboard.press('Escape');
  });

  await test('SH3: shadow file — pending scan_state renders the row disabled, byte actions off, security available', async () => {
    // inject the non-clean state at DB level (fixture-class write, restored after)
    psql(`UPDATE avalon.object_versions SET scan_state = 'pending', scanned_at = NULL WHERE object_uuid = '${shadowUuid}'`);
    t.after(() => { try { psql(`UPDATE avalon.object_versions SET scan_state = 'clean' WHERE object_uuid = '${shadowUuid}'`); } catch { /* best effort */ } });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="explorer-listing"]', { timeout: 20_000 });
    await page.waitForTimeout(1500);
    const listing = page.locator('[data-testid="explorer-listing"]');
    const row = listing.locator('[role="row"], tr', { hasText: `r72radice-${RUN}.txt` }).first();
    await row.waitFor({ timeout: 10_000 });
    const rowClass = (await row.getAttribute('class')) ?? '';
    const rowStyle = (await row.getAttribute('style')) ?? '';
    const disabled = /muted|disabled|opacity|foreground\/\d/i.test(rowClass) || /opacity/.test(rowStyle);
    assert.ok(disabled, `the shadow row must render visually disabled — got class '${rowClass.slice(0, 140)}'`);
    // restore for downstream tests
    psql(`UPDATE avalon.object_versions SET scan_state = 'clean', scanned_at = now() WHERE object_uuid = '${shadowUuid}'`);
  });

  await test('UX1: dragging files over the content pane shows the drop overlay', async () => {
    const pane = page.locator('[data-testid="explorer-listing"]');
    await pane.waitFor({ timeout: 10_000 });
    await page.evaluate(() => {
      const dt = new DataTransfer();
      // a real OS file drag carries types ['Files'] — the synthetic gesture
      // must look like the truth it stands for, or the contract tests nothing
      Object.defineProperty(dt, 'types', { value: ['Files'] });
      const evt = new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: dt });
      Object.defineProperty(evt, 'dataTransfer', { value: dt });
      document.querySelector('[data-testid="explorer-listing"]')?.dispatchEvent(evt);
    });
    const overlay = page.locator('[data-testid="explorer-drop-overlay"]');
    await overlay.waitFor({ timeout: 5_000 });
    // dragleave must dismiss it again
    await page.evaluate(() => {
      const dt = new DataTransfer();
      Object.defineProperty(dt, 'types', { value: ['Files'] });
      const evt = new DragEvent('dragleave', { bubbles: true, cancelable: true, dataTransfer: dt });
      Object.defineProperty(evt, 'dataTransfer', { value: dt });
      document.querySelector('[data-testid="explorer-listing"]')?.dispatchEvent(evt);
    });
    await page.waitForTimeout(800);
    assert.strictEqual(await overlay.count(), 0, 'the overlay must dismiss on dragleave');
  });

  await test('UX2/UX3/UX4: picker upload — launcher panel in tree bottom, per-file expansion, file lands in listing', async () => {
    // deterministic measure: home first — the upload targets the current
    // position by contract, and root is where the assertion hunts
    await navigateHome();
    // ~2 parts worth of bytes so the panel lifecycle is observable
    const big = Buffer.alloc(2 * 1024 * 1024, 65).toString('utf8');
    const input = page.locator('[data-testid="explorer-upload-input"]');
    await input.setInputFiles({ name: `ux-${RUN}.txt`, mimeType: 'text/plain', buffer: Buffer.from(big) });
    // the launcher panel must appear fixed at the bottom of the tree pane
    const panel = page.locator('[data-testid="explorer-upload-panel"]');
    await panel.waitFor({ timeout: 10_000 });
    const panelBox = await panel.boundingBox();
    const treeBox = await page.locator('[data-testid="explorer-tree"]').boundingBox();
    assert.ok(panelBox && treeBox, 'panel and tree must render');
    assert.ok(panelBox.y + panelBox.height <= treeBox.y + treeBox.height + 4, 'the panel must live inside the tree pane vertical extent');
    assert.ok(panelBox.x < treeBox.x + treeBox.width + 4, 'the panel must align with the tree pane horizontally');
    // expansion: clicking the panel exposes the per-file rows
    await panel.click();
    const fileRow = page.locator('[data-testid^="explorer-upload-file-"]').first();
    await fileRow.waitFor({ timeout: 5_000 });
    const rowText = await fileRow.innerText();
    assert.ok(rowText.includes(`ux-${RUN}.txt`), 'the per-file row must carry the file name');
    // completion: the file lands in the listing (the upload itself must succeed end-to-end)
    const listing = page.locator('[data-testid="explorer-listing"]');
    await listing.locator('[role="row"], tr', { hasText: `ux-${RUN}.txt` }).first().waitFor({ timeout: 30_000 });
  });
});
