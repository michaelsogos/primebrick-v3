/**
 * SPEC — selected-state chrome app-level + tree spacing (wave 2027-01-01, ordine utente verbatim)
 *
 * End-user truth encoded: the SELECTED state of popovers and navigations
 * carries a 3px gradient border on the LEFT ONLY — never top/right/bottom —
 * and a light gradient shade as background ONLY on the inner-left (a
 * horizontal wash fading right), never inset glows contaminating the other
 * three sides. Explorer tree rows breathe like app-sidebar rows: same row
 * height (32px), same horizontal padding (8px+).
 *
 *   C1 sidebar active nav row — computed: border-left-width 3px; top/right/
 *      bottom border-width 0; box-shadow carries NO inset; background-image
 *      first layer is the horizontal wash (to right)
 *   C2 popover selected item (combo-select open, current value selected) —
 *      same chrome contract
 *   C3 tree selected row — same chrome contract + height ~32px + padding
 *      inline >= 8px (sidebar metrics, verbatim ratification)
 *   C4 non-selected rows carry NO left gradient border and NO wash — the
 *      selected chrome is exclusive
 *
 * RED expectation pre-fix: the 3px border exists already (old shape) but
 * box-shadow carries inset glows (the contamination) and the wash layer is
 * absent — C1/C2/C3 fail on those points; tree rows measure 24px-ish height
 * with 4px padding. C4 passes — proving the harness non-vacuous.
 */
import { createRequire } from 'node:module';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');

process.env.BE_BASE_URL ??= 'http://127.0.0.1:7000';
process.env.BE_HOST_HEADER ??= 'drivex.localhost';
const { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } = await import('./test-auth-actor.mjs');

const EDGE_BROWSER = process.env.EDGE_BROWSER_URL ?? 'http://drivex.localhost:7000';

const results = [];
function check(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
}

/** measured chrome facts of one element — the contract surface, never classes */
async function measureChrome(locator) {
  return locator.evaluate((el) => {
    const cs = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    return {
      border_left_width: cs.borderLeftWidth,
      border_top_width: cs.borderTopWidth,
      border_right_width: cs.borderRightWidth,
      border_bottom_width: cs.borderBottomWidth,
      box_shadow: cs.boxShadow,
      background_image: cs.backgroundImage,
      padding_left: cs.paddingLeft,
      padding_right: cs.paddingRight,
      height: box.height,
    };
  });
}

/** the verbatim contract asserted on the measured facts */
function chromeFactsOk(m) {
  const leftOk = m.border_left_width === '3px';
  const otherBordersDead =
    m.border_top_width === '0px' && m.border_right_width === '0px' && m.border_bottom_width === '0px';
  const noInset = !m.box_shadow.includes('inset');
  const layers = m.background_image.split('linear-gradient').length - 1;
  const firstLayerIsWash = m.background_image.startsWith('linear-gradient(to right');
  return { leftOk, otherBordersDead, noInset, layers, firstLayerIsWash, all: leftOk && otherBordersDead && noInset && firstLayerIsWash };
}

let actor = null;
let browser = null;
try {
  actor = await mintEphemeralAdminActor('selchrome');

  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  // real form login — the same harness as drive-explorer-preview (cookie
  // injection is a lie: the edge mints the session through the login chain)
  await page.goto(`${EDGE_BROWSER}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="login-username-input"]', { timeout: 90000 });
  await page.fill('[data-testid="login-username-input"]', actor.username);
  await page.fill('[data-testid="login-password-input"]', actor.password);
  await page.click('[data-testid="login-submit-button"]');
  await page.waitForSelector('[data-testid="login-username-input"]', { state: 'detached', timeout: 60000 }).catch(() => {});
  await page.goto(`${EDGE_BROWSER}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);

  // ── C1 — sidebar active nav row ────────────────────────────────────────
  const navCount = await page.locator('[data-active="true"]').count();
  if (navCount > 0) {
    const m = await measureChrome(page.locator('[data-active="true"]').first());
    const f = chromeFactsOk(m);
    check('C1', f.all, `sidebar active: left=${m.border_left_width} t/r/b=${m.border_top_width}/${m.border_right_width}/${m.border_bottom_width} inset=${m.box_shadow.includes('inset')} layers=${f.layers} wash-first=${f.firstLayerIsWash}`);
  } else {
    check('C1', false, 'no [data-active=true] nav row found — harness broken');
  }

  // ── C2 — popover selected item: the sidebar app-launcher marks the active
  // app aria-selected + selected surface inside its popover (census:
  // SidebarAppLauncher.svelte:664-673) — deterministic, always present ──────
  let c2done = false;
  try {
    await page.click('[data-testid="app-launcher-trigger"]', { timeout: 5000 });
    await page.waitForTimeout(900);
    const sel = page.locator('[data-testid="app-launcher-apps"] [aria-selected="true"]').first();
    if ((await sel.count()) > 0 && (await sel.isVisible().catch(() => false))) {
      const m = await measureChrome(sel);
      const f = chromeFactsOk(m);
      check('C2', f.all, `popover selected: left=${m.border_left_width} t/r/b=${m.border_top_width}/${m.border_right_width}/${m.border_bottom_width} inset=${m.box_shadow.includes('inset')} wash-first=${f.firstLayerIsWash}`);
      c2done = true;
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  } catch { /* fallthrough */ }
  if (!c2done) check('C2', false, 'app-launcher selected item not measurable — harness incomplete');

  // ── C3 — tree selected row: chrome + sidebar metrics ──────────────────
  const treeRows = page.locator('[role="treeitem"] button');
  if ((await treeRows.count()) > 0) {
    await treeRows.first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(800);
    const selectedRow = page.locator('[role="treeitem"][aria-selected="true"] button').first();
    const target = (await selectedRow.count()) > 0 ? selectedRow : treeRows.first();
    const m = await measureChrome(target);
    const f = chromeFactsOk(m);
    const heightOk = m.height >= 30.5 && m.height <= 33.5;
    const paddingOk = parseFloat(m.padding_left) >= 7.5 && parseFloat(m.padding_right) >= 7.5;
    check('C3', f.all && heightOk && paddingOk, `tree selected: left=${m.border_left_width} inset=${m.box_shadow.includes('inset')} wash-first=${f.firstLayerIsWash} height=${m.height.toFixed(1)}px padL=${m.padding_left} padR=${m.padding_right}`);
  } else {
    check('C3', false, 'no tree row found — harness broken');
  }

  // ── C4 — non-selected rows carry no left chrome ────────────────────────
  const anyInactive = page.locator('[role="treeitem"][aria-selected="false"] button').first();
  if ((await anyInactive.count()) > 0) {
    const m = await measureChrome(anyInactive);
    const noWash = !m.background_image.startsWith('linear-gradient(to right');
    const noLeftGradientBorder = m.border_left_width !== '3px';
    check('C4', noWash && noLeftGradientBorder, `inactive row: left=${m.border_left_width} bg-start=${m.background_image.slice(0, 50)}`);
  } else {
    check('C4', false, 'no inactive row found — harness incomplete');
  }

  await browser.close();
  browser = null;
} catch (err) {
  check('HARNESS', false, `fatal: ${err.message}`);
} finally {
  if (browser) await browser.close().catch(() => {});
  if (actor) await destroyEphemeralActor(actor).catch(() => {});
}

const pass = results.filter((r) => r.ok).length;
console.log(`\n${pass}/${results.length} PASS`);
process.exit(pass === results.length && results.length > 0 ? 0 : 1);
