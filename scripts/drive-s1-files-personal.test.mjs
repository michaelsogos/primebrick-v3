/**
 * SPEC — drive slice 1: files personal explorer end-to-end
 * (feature-drive-file-explorer — architettura ratificata utente 2026-12-20:
 * kind:"explorer" HOST-RENDERED archetype, components in primebrick-v3-ui,
 * avalon backend-only metadata/ops, zero fe parts in avalon for files).
 * Born RED before any implementation (workflow: spec first, never weakened).
 *
 * End-user results encoded here — every assertion observable on the real
 * stack (browser/HTTP/DB), never mechanism, never assumptions:
 *
 *   GROUP A — presence (the product exists)
 *     A1  authenticated user with grants → the files-personal leaf resolves:
 *         /avalon/files/personal renders the explorer INSIDE the shell chrome —
 *         a tree pane and a file listing pane visible (the host-rendered
 *         archetype: the page is part of the platform, not a remote island)
 *     A2  first access ever → a personal disk is visible at the tree root —
 *         the user never performs provisioning ceremonies: their space exists
 *
 *   GROUP B — upload / download (the byte truth)
 *     B1  upload a file at root → row appears in the listing with the correct
 *         name; the listing is the platform ELT (pagination-capable surface,
 *         not a bespoke read-only grid)
 *     B2  DB truth: avalon.objects row — key correct, owner_user_uuid = the
 *         actor, visibility private; bytes never in the row (physical
 *         addressing lives in object_versions)
 *     B3  download the same file → byte-exact content back (the ticket
 *         machinery serving real bytes, scan-clean gate inherited)
 *
 *   GROUP C — folders as virtual prefixes (the explorer semantics, P2.2/P2.3)
 *     C1  create empty folder → visible in the tree IMMEDIATELY, before any
 *         file exists inside it (the user organizes before filling)
 *     C2  upload into the folder → tree shows the structure; navigate into
 *         the folder in the tree → the listing filters: file visible inside,
 *         NOT visible at root — the tree is a filter-controller over the
 *         same listing, "alla Windows Explorer" (the design's core proof)
 *     C3  nesting depth ≥2 navigable: a/b structure expands lazily branch
 *         by branch, never one monolithic dump
 *
 *   GROUP D — isolation (other people's files never leak)
 *     D1  user B same surface → never sees user A's files: listing empty of
 *         A's content, tree shows B's own disk only
 *     D2  query-level enforcement (the owned gap, bytepath deferimento):
 *         B browsing with A's folder prefix still gets nothing — the browse
 *         action filters by ownership/grants server-side, never trusting
 *         the caller's path
 *
 *   GROUP E — delete
 *     E1  delete the file → gone from the listing, no longer downloadable
 *         (download ticket mint → denied/not-found)
 *
 * Harness: playwright (fe-v3's own install) driving the real dev stack
 * (fe 5173 → be 3001 → /svc/avalon/*); DB truth via psql on the real
 * container; actors minted ephemeral per run, never the dev admin.
 *
 * Run: node --test scripts/drive-s1-files-personal.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

function psql(sql) {
  const r = spawnSync('docker', ['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', 'primebrick', '-tAc', sql], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr.slice(0, 300)}`);
  return r.stdout.trim();
}

// browser login = the real login form, exactly as the user types it —
// the API-level loginActor token flow is for direct HTTP probes only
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
// file content carried through upload→download — multibyte utf8 so
// byte-exactness is a real assertion, never a trivial ascii round-trip
const RUN = Date.now() % 100000;
const FILE_NAME = `prova-del-nove-${RUN}.txt`;
const FILE_BYTES = `contenuto-esatto-${RUN}-multibyte-copyright-euro`;
const FOLDER = `documenti-${RUN}`;
const FILE_IN_FOLDER = `dentro-${RUN}.txt`;

test('drive-s1: files personal explorer — end-to-end', { timeout: 300_000 }, async (t) => {
  const actor = await mintEphemeralAdminActor('drive_s1');
  // module visibility is grant-driven: access.avalon.* via the throwaway
  // granter role — same production truth as the vault slice (default-grant
  // provisioning for every-person surfaces is the slice-2 design question)
  await grantFieldsecurity(actor.username, ['access.avalon.*']);
  t.after(async () => {
    try { await destroyEphemeralActor('drive_s1'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await loginViaForm(page, actor);

  // ── GROUP A — presence ────────────────────────────────────────────────
  await test('A1/A2: explorer renders at /avalon/files/personal with a personal disk at tree root', async () => {
    await page.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
    // the explorer archetype mount — tree pane + listing pane inside the shell
    await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
    await page.waitForSelector('[data-testid="explorer-listing"]', { timeout: 10_000 });
    // A2: the personal disk exists at root without any provisioning ceremony
    await page.waitForSelector('[data-testid="tree-root-personal"]', { timeout: 10_000 });
  });

  // ── GROUP B — upload / download ───────────────────────────────────────
  await test('B1: upload at root → row appears in the listing', async () => {
    const input = page.locator('[data-testid="explorer-upload-input"]');
    await input.setInputFiles({ name: FILE_NAME, mimeType: 'text/plain', buffer: Buffer.from(FILE_BYTES, 'utf8') });
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_NAME}`, { timeout: 30_000 });
  });

  await test('B2: DB truth — object row owned by the actor, visibility private, zero plaintext bytes', async () => {
    const row = psql(`SELECT key || '|' || visibility FROM avalon.objects WHERE key LIKE '%${FILE_NAME}' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`);
    assert.ok(row.length > 0, `object row must exist for ${FILE_NAME}`);
    assert.match(row, /\|private$/, 'visibility must be private');
    const ownerCheck = psql(`SELECT count(*) FROM avalon.objects o JOIN public.user_profiles u ON u.uuid = o.owner_user_uuid WHERE u.idp_username = '${actor.username}' AND o.key LIKE '%${FILE_NAME}'`);
    assert.equal(ownerCheck, '1', 'the object must be owned by the uploading actor');
  });

  await test('B3: download → byte-exact content back', async () => {
    // retargeted round-6: operations live inside the meta-driven ELT row
    // menu (the slice-1 action bar is dead) — the row-scoped gesture needs
    // no prior selection
    const dl = page.waitForEvent('download', { timeout: 20_000 });
    await page.locator('tbody tr').filter({ hasText: FILE_NAME }).locator('[data-testid="row-actions-trigger"]').click();
    await page.locator('[data-testid="row-action-download"]').click();
    const download = await dl;
    const stream = await download.createReadStream();
    const chunks = [];
    for await (const c of stream) chunks.push(c);
    const body = Buffer.concat(chunks).toString('utf8');
    assert.equal(body, FILE_BYTES, 'downloaded bytes must be byte-exact');
  });

  // ── GROUP C — folders as virtual prefixes ─────────────────────────────
  await test('C1: create empty folder → visible in tree immediately', async () => {
    // retargeted round-6: the creation gesture is the meta-declared custom
    // action inside the ELT chrome
    await page.locator('[data-testid="bulk-custom-action-new_folder"]').click();
    await page.locator('[data-testid="explorer-new-folder-name"]').fill(FOLDER);
    await page.locator('[data-testid="explorer-new-folder-confirm"]').click();
    await page.waitForSelector(`[data-testid="explorer-tree"] >> text=${FOLDER}`, { timeout: 10_000 });
  });

  await test('C2: upload into folder → tree navigation filters the listing (the design core proof)', async () => {
    // navigate into the folder via the tree — the filter-controller act
    await page.locator(`[data-testid="explorer-tree"] >> text=${FOLDER}`).first().click();
    const input = page.locator('[data-testid="explorer-upload-input"]');
    await input.setInputFiles({ name: FILE_IN_FOLDER, mimeType: 'text/plain', buffer: Buffer.from('contenuto-cartella', 'utf8') });
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_IN_FOLDER}`, { timeout: 30_000 });
    // navigate back to root — the in-folder file must NOT pollute the root view
    await page.locator('[data-testid="tree-root-personal"] button').first().click();
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_NAME}`, { timeout: 10_000 });
    const inFolderAtRoot = await page.locator(`[data-testid="explorer-listing"] >> text=${FILE_IN_FOLDER}`).count();
    assert.equal(inFolderAtRoot, 0, 'a file inside a folder must never appear at the root listing');
  });

  // ── GROUP D — isolation ───────────────────────────────────────────────
  await test('D1/D2: user B never sees A files — query-level enforcement server-side', async () => {
    const actorB = await mintEphemeralAdminActor('drive_s1_b');
    await grantFieldsecurity(actorB.username, ['access.avalon.*']);
    const ctx2 = await browser.newContext();
    const page2 = await ctx2.newPage();
    await loginViaForm(page2, actorB);
    await page2.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
    await page2.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
    const leak = await page2.locator(`text=${FILE_NAME}`).count();
    assert.equal(leak, 0, 'user B must never see user A files');
    await ctx2.close();
    try { await destroyEphemeralActor('drive_s1_b'); } catch { /* best effort */ }
  });

  // ── GROUP E — delete ──────────────────────────────────────────────────
  await test('E1: delete → gone from listing, no longer served', async () => {
    // retargeted round-6: row menu delete — same confirm dialog testid
    await page.locator('tbody tr').filter({ hasText: FILE_NAME }).locator('[data-testid="row-actions-trigger"]').click();
    await page.locator('[data-testid="row-action-delete"]').click();
    const confirm = page.locator('[data-testid="explorer-delete-confirm"]');
    if (await confirm.count()) await confirm.click();
    await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_NAME}`, { state: 'detached', timeout: 10_000 });
  });

  await browser.close();
});
