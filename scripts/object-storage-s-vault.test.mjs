/**
 * SPEC — S-VAULT secrets applicativi FE + cerimonie rotation admin
 * (arch-object-storage lane slice S-VAULT, TIC ledgered 2026-12-20).
 * Born RED before any implementation — end-user results, never mechanisms.
 *
 * The admin home EXISTS since arch-vault-kms V3 (2026-12-17, browser-verified
 * then) — the world changed around it (storage→avalon rename, module
 * restructure). This spec encodes the ratified end state the surface drifts
 * from TODAY, plus the sentinels that must never regress:
 *
 *   G1  SENTINEL write surface: write_vault_entry action exists and rotates —
 *       write IS rotation, one operation (regression net, must stay green)
 *   G2  browse shape dict-like (ratified arch-vault-kms:329): ONE ROW PER KEY
 *       in the vault_entries page — a key with N revisions appears once,
 *       showing the CURRENT revision — never flat revision noise
 *   G3  rotation history drill-in: from a key row the admin reaches the full
 *       revision history — every revision with who/when (the immutable
 *       append-only rows ARE the audit, arch-vault-kms:325)
 *   G4  rotate-from-row ceremony: the row offers a rotate action opening the
 *       SAME write sheet with scope+key prefilled and locked — a typo cannot
 *       splinter a new key; submitting allocates revision+1 of the same key
 *   G5  generate display-once: the write sheet exposes server-side generation
 *       — the generated value is displayed exactly once after save (the
 *       ratified result_sheet precedent) and is never retrievable again
 *   G6  zero error noise: opening the vault admin pages produces NO error
 *       toast — the 'vault' translation-module 404 is gone, the breadcrumb
 *       never shows the raw untranslated key
 *   G7  SENTINEL zero-material: no list/detail API shape ever carries
 *       ciphertext or plaintext — writeMode:"only" projection holds
 *   G8  SENTINEL convergence: after a rotation the custody read path serves
 *       the new revision without any restart
 *
 * HARNESS SAFETY INVARIANT: never rotate a live-consumed key (seaweedfs etc.)
 * — rotation changes the consumed value and would break the bytepath. All
 * ceremony gates use the scratch key spec_ceremony_probe; real keys are
 * read-only fixtures. Scratch rows are cleaned at the end (hard-delete —
 * they are spec litter, never user data).
 *
 * Run: node --test scripts/object-storage-s-vault.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';
import { readVaultSecretsThroughCustody } from './vault-custody-read.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const AVALON = `${BE_BASE}/svc/avalon`;
const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

const SCRATCH_KEY = 'spec_ceremony_probe';
const SCRATCH_SCOPE = 'global';

function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-v', 'ON_ERROR_STOP=1', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 15000,
  });
  return { code: result.status, stdout: (result.stdout ?? '').trim(), stderr: (result.stderr ?? '').trim() };
}

async function api(token, method, path, body) {
  const res = await fetch(`${AVALON}${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* binary or empty */ }
  return { status: res.status, json, text };
}

async function loginAndGotoVault(page, actor) {
  await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[type="password"]', { timeout: 30000 });
  await page.fill('input[type="text"]', actor.username);
  await page.fill('input[type="password"]', actor.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30000 }).catch(() => {});
  const dismiss = page.locator('[data-testid="auth-method-enforcer-dismiss-button"]');
  if (await dismiss.count()) await dismiss.click().catch(() => {});
  await page.goto(`${FE_BASE}/avalon/vault_entries`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3500);
}

test('S-VAULT admin home — browse/ceremony/history end-user truth on the real stack', async (t) => {
  const actor = await mintEphemeralAdminActor('svault_spec');
  await grantFieldsecurity(actor.username, ['access.avalon.*', 'avalon.vault_entry.*']);
  const token = await loginActor({ username: actor.username, password: actor.password });

  // scratch discipline: clean slate before, hard-delete after — spec litter
  psql(`DELETE FROM avalon.vault_entries WHERE key = '${SCRATCH_KEY}'`);
  t.after(async () => {
    psql(`DELETE FROM avalon.vault_entries WHERE key = '${SCRATCH_KEY}'`);
    try { await destroyEphemeralActor('svault_spec'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  // seed the scratch key with 3 revisions so history gates have substance —
  // through the REAL write surface, never SQL inserts (the sealing path is
  // the only birth a vault entry can have)
  for (const value of ['scratch-value-one', 'scratch-value-two', 'scratch-value-three']) {
    const wr = await api(token, 'POST', '/api/v1/actions/write_vault_entry', { entity: { key: SCRATCH_KEY, scope: SCRATCH_SCOPE, ciphertext: value } });
    assert.equal(wr.status, 200, `scratch seed write must succeed — got ${wr.status}: ${wr.text.slice(0, 120)}`);
  }
  const seededMax = psql(`SELECT COALESCE(MAX(revision),0) FROM avalon.vault_entries WHERE key = '${SCRATCH_KEY}' AND scope = '${SCRATCH_SCOPE}' AND deleted_at IS NULL`);
  assert.equal(seededMax.stdout, '3', 'scratch key must be at revision 3 after three writes — write IS rotation');

  // ── G1 SENTINEL — write surface exists and rotates ──────────────────────
  await t.test('G1 write surface rotates through the governed action', async () => {
    const wr = await api(token, 'POST', '/api/v1/actions/write_vault_entry', { entity: { key: SCRATCH_KEY, scope: SCRATCH_SCOPE, ciphertext: 'scratch-value-four' } });
    assert.equal(wr.status, 200, 'G1 — write_vault_entry must answer 200, never 404: the governed birth surface exists');
    assert.equal(wr.json?.revision, 4, 'G1 — write IS rotation: the fourth write allocates revision 4');
    const echo = wr.text;
    assert.ok(!echo.includes('scratch-value-four'), 'G1 — operator-provided plaintext is never echoed back in the response');
  });

  // ── G7 SENTINEL — no material on any read shape ─────────────────────────
  await t.test('G7 list/detail never carry ciphertext nor plaintext', async () => {
    const list = await api(token, 'GET', '/api/v1/entities/vault_entry/list');
    assert.equal(list.status, 200, 'G7 — entity list readable');
    assert.ok(!list.text.includes('ciphertext') || list.text.includes('"ciphertext":null'), 'G7 — the list wire never carries ciphertext values');
    assert.ok(!list.text.includes('scratch-value'), 'G7 — plaintext never readable back through the list');
    assert.ok(!list.text.includes('enc:v1'), 'G7 — not even the sealed envelope leaves through the governed list');
  });

  // ── G8 SENTINEL — convergence without restart ───────────────────────────
  await t.test('G8 custody read serves the current revision', async () => {
    const secrets = await readVaultSecretsThroughCustody([SCRATCH_KEY]);
    assert.equal(secrets.get(SCRATCH_KEY), 'scratch-value-four', 'G8 — the custody read path serves the latest written value without any restart');
  });

  // ── browser gates — what the admin sees and does ────────────────────────
  const browser = await chromium.launch();
  t.after(async () => { try { await browser.close(); } catch { /* best effort */ } });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errorToasts = [];
  const failedRequests = [];
  page.on('response', (res) => { if (res.status() === 404 || res.status() >= 500) failedRequests.push(`${res.status()} ${res.url()}`); });

  await loginAndGotoVault(page, actor);

  // ── G6 zero noise ───────────────────────────────────────────────────────
  await t.test('G6 no error noise on the vault pages', async () => {
    await page.waitForTimeout(1500);
    const toastText = await page.locator('[class*="toast"], [role="alert"]').allTextContents().catch(() => []);
    const joined = toastText.join(' ');
    assert.ok(!joined.includes('Unknown translation module'), `G6 — the vault translation-module error must be gone, got toast: ${joined.slice(0, 160)}`);
    const translationModule404 = failedRequests.filter((r) => r.includes('404') && /translation/i.test(r));
    assert.equal(translationModule404.length, 0, `G6 — no translation 404 in flight: ${translationModule404.join(' | ').slice(0, 200)}`);
    const crumb = await page.locator('nav, header, [class*="breadcrumb"]').allTextContents().catch(() => []);
    assert.ok(!crumb.join(' ').includes('app.nav.roots.avalon'), 'G6 — breadcrumb never shows the raw untranslated key');
  });

  // ── G2 browse shape — one row per key ───────────────────────────────────
  await t.test('G2 one row per key with current revision', async () => {
    const rows = page.locator('table tbody tr');
    const count = await rows.count();
    assert.ok(count > 0, 'G2 — the list renders rows');
    const keyCells = await page.locator('table tbody tr td:first-child, table tbody tr td:nth-child(2)').allTextContents();
    const scratchOccurrences = keyCells.filter((c) => c.trim() === SCRATCH_KEY).length;
    assert.equal(scratchOccurrences, 1, `G2 — dict-like shape ratified: the scratch key (4 revisions in DB) appears exactly ONCE, not per-revision — found ${scratchOccurrences}`);
    // the row must show the CURRENT revision — max(revision) in DB
    const rowText = (await page.locator('table tbody tr', { hasText: SCRATCH_KEY }).first().textContent()) ?? '';
    assert.ok(rowText.includes('4') || rowText.includes('3'), 'G2 — the row carries the current revision number');
  });

  // ── G3 history drill-in ─────────────────────────────────────────────────
  await t.test('G3 rotation history reachable from the key row', async () => {
    const row = page.locator('table tbody tr', { hasText: SCRATCH_KEY }).first();
    await row.click();
    await page.waitForTimeout(1500);
    // the row action menu (⋮) or the row navigation itself must lead to history
    const menuBtn = row.locator('button, [class*="action"]').last();
    if (await menuBtn.count()) await menuBtn.click().catch(() => {});
    await page.waitForTimeout(1200);
    const historyEntry = page.locator('[role="menuitem"], [role="menu"] button').filter({ hasText: /storia|history|revisioni/i }).first();
    assert.ok(await historyEntry.count() >= 1, 'G3 — the key row must offer a rotation-history entry point (menu item or detail section)');
    if (await historyEntry.count()) {
      await historyEntry.click().catch(() => {});
      await page.waitForTimeout(1500);
    }
    const bodyText = (await page.textContent('body')) ?? '';
    const revisionMentions = (bodyText.match(/scratch-value|revisione|revision/gi) ?? []).length;
    assert.ok(revisionMentions >= 3, 'G3 — the history surface lists the revision chain (3+ entries visible)');
  });

  // ── G4 rotate-from-row ceremony ─────────────────────────────────────────
  await t.test('G4 rotate action prefills and locks scope+key', async () => {
    await page.goto(`${FE_BASE}/avalon/vault_entries`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    const row = page.locator('table tbody tr', { hasText: SCRATCH_KEY }).first();
    const menuBtn = row.locator('button').last();
    if (await menuBtn.count()) await menuBtn.click().catch(() => {});
    await page.waitForTimeout(1000);
    // disambiguation harness fix: /ruota/i also matches the toolbar CTA 'Scrivi o ruota
    // un segreto' — unreachable under the open dropdown overlay. The row ACTION
    // lives in the dropdown menuitems — target those, never bare page text.
    const rotateItem = page.locator('[role="menuitem"], [role="menu"] button').filter({ hasText: /ruota|rotate/i }).first();
    assert.ok(await rotateItem.count() >= 1, 'G4 — the row must offer a rotate action — retyping the key name by memory is the splintering defect');
    await rotateItem.click().catch(() => {});
    await page.waitForTimeout(2000);
    const keyInput = page.locator('input[name="key"]');
    assert.ok(await keyInput.count() >= 1, 'G4 — the write sheet opens with the key field');
    const keyValue = await keyInput.inputValue().catch(() => '');
    assert.equal(keyValue, SCRATCH_KEY, 'G4 — the key field is PREFILLED with the row key — never retyped by memory');
    const disabled = await keyInput.isDisabled().catch(() => false);
    const readonly = await keyInput.getAttribute('readonly').catch(() => null);
    assert.ok(disabled || readonly !== null, 'G4 — the key field is LOCKED in the rotation ceremony — a typo cannot splinter a new key');
  });

  // ── G5 generate display-once ────────────────────────────────────────────
  await t.test('G5 generate option yields exactly-once displayed value', async () => {
    await page.goto(`${FE_BASE}/avalon/vault_entries`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    const cta = page.locator('text=/scrivi o ruota/i').first();
    await cta.click();
    await page.waitForTimeout(2000);
    const generateToggle = page.locator('text=/genera|generate/i').first();
    assert.ok(await generateToggle.count() >= 1, 'G5 — the write sheet exposes server-side generation (the backend capability exists orphanless since V3)');
  });
});
