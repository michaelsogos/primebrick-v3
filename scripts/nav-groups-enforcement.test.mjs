/**
 * nav-groups-enforcement — the user-ratified nav doctrine (2026-12-20, verbatim):
 * "la NAV NON PUO ESSERE MAI A 2 COLONNE, la 2° colonna serve a definire
 * cartelle di navigazione, mai leaf" — OPZIONE A ratified: hard enforcement.
 *
 * User correction (2026-12-20, verbatim): "esiste un preciso default a colonna 2
 * che se non viene dichiarato finisce tutto li! calderone unico, ed è questo che
 * mi aspettavo! sibling di settings propri" — the enforcement is NOT rejection:
 * the platform already materializes a catch-all group (`operational_area`,
 * sibling of the structural `settings` group) for entity-derived leaves. The
 * corruption is that AUTHORED loose leaves bypass the potting. The doctrine:
 * unassigned leaves ALWAYS land in the catch-all — loose leaves at module root
 * are impossible by construction, because the derivation pots them.
 *
 * End-user encoding, three families:
 *   A. BROWSER — avalon's children column in the launcher shows ONLY folders:
 *      no loose leaf labels, clicking any row never navigates, and the leaves
 *      live INSIDE the operational catch-all folder (one cascade step down).
 *   B. ENFORCEMENT MACHINE — the sdk potting derivation moves root-level
 *      leaves into the catch-all group, preserving order, merging into an
 *      existing one, never touching authored groups.
 *   C. LIVE PAYLOAD — avalon's registered nav (the discovery document the
 *      launcher consumes) carries ZERO leaves at module root.
 *
 * Run: node --test scripts/nav-groups-enforcement.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mintEphemeralAdminActor, destroyEphemeralActor, grantFieldsecurity } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const { createRequire } = await import('node:module');
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

async function loginViaForm(page, actor) {
  await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[type="password"]', { timeout: 30_000 });
  await page.fill('input[type="text"]', actor.username);
  await page.fill('input[type="password"]', actor.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 30_000 });
}

test('nav groups doctrine — end-user + enforcement', async (t) => {
  const actor = await mintEphemeralAdminActor('navgrp');
  await grantFieldsecurity(actor.username, ['access.avalon.*']);
  const browser = await chromium.launch({ headless: false });
  t.after(async () => {
    await browser.close().catch(() => {});
    await destroyEphemeralActor(actor.username).catch(() => {});
  });

  const ctx = await browser.newContext({ locale: 'it-IT' });
  const page = await ctx.newPage();
  await loginViaForm(page, actor);
  await page.goto(`${FE_BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);

  // open the launcher and descend into avalon — root rows carry no
  // data-node-id, the column-0 row is found by its resolved label
  await page.locator('[data-testid="app-launcher-trigger"]').click();
  await page.waitForSelector('[data-launcher-row]', { timeout: 10_000 });
  const avalonRow = page.locator('[data-launcher-col="0"] [data-launcher-row]', { hasText: 'Avalon' }).first();
  await avalonRow.click();
  await page.waitForTimeout(800);

  await t.test('A1: loose leaf labels never appear in avalon children column', async () => {
    // the corruption as the user saw it: flat leaves floating in the column.
    // These are the italian labels of avalon leaves — at module children level
    // they must be absent; they live inside the catch-all folder now.
    for (const leafLabel of ['I miei file', 'Vault personale', 'Quarantena', 'Segreti del vault']) {
      // ONLY the children column measures the doctrine — leaves inside an
      // open folder one cascade step down are exactly where they belong.
      const inChildrenColumn = await page.locator(`[data-launcher-col="1"] [data-launcher-row]`, { hasText: leafLabel }).count();
      assert.equal(inChildrenColumn, 0, `loose leaf '${leafLabel}' must never sit in avalon's children column — the doctrine`);
    }
  });

  await t.test('A2: the children column rows are folders — clicking never navigates', async () => {
    const rows = page.locator('[data-launcher-col="1"] [data-launcher-row]');
    const count = await rows.count();
    assert.ok(count > 0, 'avalon children rows must exist');
    const urlBefore = page.url();
    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      if (!(await row.isVisible().catch(() => false))) continue;
      await row.click();
      await page.waitForTimeout(350);
      assert.equal(page.url(), urlBefore, `row ${i} in avalon's children column navigated — only folders may sit there, and folders never navigate`);
    }
  });

  await t.test('A3: the leaves live INSIDE the operational catch-all — one cascade step down', async () => {
    // the calderone: undeclared leaves land in the operational-area group,
    // the sibling of settings the user expects. Open it and descend.
    const potFolder = page.locator('[data-launcher-col="1"] [data-launcher-row]', { hasText: /operazioni|operations/i }).first();
    const potExists = await potFolder.count();
    assert.ok(potExists > 0, 'the operational catch-all folder must exist in avalon children column — the calderone the user expects');
    await potFolder.click();
    await page.waitForTimeout(600);
    const deeperFiles = await page.locator('[data-launcher-col="2"] [data-launcher-row]', { hasText: 'I miei file' }).count();
    assert.ok(deeperFiles > 0, `'I miei file' must be reachable INSIDE the operational catch-all — grouping reorganizes, never hides`);
  });

  await t.test('B1: the sdk derivation pots root-level leaves into the catch-all — enforcement by construction', async () => {
    const { pathToFileURL } = await import('node:url');
    const mod = await import(pathToFileURL('D:/git/primebrick/primebrick-v3-sdk/dist/http/derive-entity-nav.js').href).catch(() => null);
    const pot = mod?.potUnassignedNavLeaves;
    assert.ok(typeof pot === 'function', 'potUnassignedNavLeaves must be exported by the sdk — it is the enforcement machine');

    // a tree carrying the corruption: loose leaves mixed with an authored group
    const corrupt = [
      { id: 'loose_a', label_key: 'a', href: '/testmod/a', icon: 'file', order: 1 },
      { kind: 'group', id: 'authored', label_key: 'g', icon: 'folder', children: [{ id: 'nested', label_key: 'n', href: '/testmod/n', icon: 'file' }] },
      { id: 'loose_b', label_key: 'b', href: '/testmod/b', icon: 'file', order: 2, default: true },
    ];
    const potted = pot(corrupt, { module_code: 'testmod', self_rooted: true });

    // no leaf survives at root — every root node is a group
    const rootLeaves = potted.filter((n) => n.kind !== 'group');
    assert.equal(rootLeaves.length, 0, `no leaf may survive at module root; got: ${JSON.stringify(rootLeaves.map((n) => n.id))}`);

    // the authored group is untouched — nested leaves inside groups never move
    const authored = potted.find((n) => n.id === 'authored');
    assert.ok(authored, 'the authored group must survive');
    assert.equal((authored.children ?? []).length, 1, 'authored group children untouched');

    // both loose leaves landed in the catch-all, order preserved, default flag intact
    const potGroup = potted.find((n) => n.kind === 'group' && n.id === 'operational_area');
    assert.ok(potGroup, 'the operational_area catch-all must materialize');
    const potChildIds = (potGroup.children ?? []).map((n) => n.id);
    assert.deepEqual(potChildIds, ['loose_a', 'loose_b'], `loose leaves inside the catch-all in original order; got: ${JSON.stringify(potChildIds)}`);
    const pottedDefault = (potGroup.children ?? []).find((n) => n.id === 'loose_b');
    assert.equal(pottedDefault.default, true, 'the default flag rides along — landing algebra unaffected');

    // precedence: a declared default_operational_group absorbs instead of operational_area
    const pottedCrm = pot(corrupt, { module_code: 'crm', default_operational_group: 'customer_management', self_rooted: true });
    const cmGroup = pottedCrm.find((n) => n.kind === 'group' && n.id === 'customer_management');
    assert.ok(cmGroup, 'default_operational_group wins over operational_area — the crm precedence');
    assert.equal((cmGroup.children ?? []).length, 2, 'both loose leaves land in the declared default group');

    // shared-system modules: untouched — the owner folder IS the container
    const untouched = pot(corrupt, { module_code: 'job', self_rooted: false });
    assert.equal(untouched.filter((n) => n.kind !== 'group').length, 2, 'system-participating modules keep root leaves — the owner folder is their catch-all');

    // merge, never duplicate: an existing operational_area absorbs
    const withExisting = [
      { kind: 'group', id: 'operational_area', label_key: 'app.nav.groups.operational_area', children: [{ id: 'already', label_key: 'x', href: '/testmod/x', icon: 'file' }] },
      { id: 'loose_c', label_key: 'c', href: '/testmod/c', icon: 'file' },
    ];
    const merged = pot(withExisting, { module_code: 'testmod', self_rooted: true });
    const potGroups = merged.filter((n) => n.kind === 'group' && n.id === 'operational_area');
    assert.equal(potGroups.length, 1, 'never duplicate the catch-all');
    const mergedIds = (potGroups[0].children ?? []).map((n) => n.id);
    assert.ok(mergedIds.includes('already') && mergedIds.includes('loose_c'), `existing children preserved + loose absorbed; got: ${JSON.stringify(mergedIds)}`);
  });

  await t.test('B2: the LIVE registered nav of avalon carries zero leaves at module root', async () => {
    // cookies are port-agnostic — the session rides the gateway directly
    const res = await ctx.request.get(`${BE_BASE}/api/v1/modules`);
    assert.equal(res.status(), 200, `modules discovery must answer; got ${res.status()}`);
    const payload = await res.json();
    const list = Array.isArray(payload?.modules) ? payload.modules : Array.isArray(payload) ? payload : [];
    const avalon = list.find((m) => m && (m.id === 'avalon' || m.code === 'avalon'));
    assert.ok(avalon, 'avalon must be registered');
    const tree = avalon.nav?.nav ?? avalon.nav ?? [];
    assert.ok(Array.isArray(tree) && tree.length > 0, 'avalon nav tree must exist');
    const rootLeaves = tree.filter((n) => n.kind !== 'group' && n.href);
    assert.equal(rootLeaves.length, 0, `the registered truth: zero loose leaves at avalon root; got: ${JSON.stringify(rootLeaves.map((n) => n.id))}`);
    const potGroup = tree.find((n) => n.kind === 'group' && n.id === 'operational_area');
    assert.ok(potGroup, 'the operational_area catch-all must be present in the registered nav');
    const potHrefs = (potGroup.children ?? []).map((n) => n.href);
    assert.ok(potHrefs.includes('/avalon/files/personal'), `the explorer leaf lives inside the catch-all; got: ${JSON.stringify(potHrefs)}`);
  });
});
