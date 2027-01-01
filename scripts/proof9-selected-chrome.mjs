/**
 * PROVA DEL 9 — selected-chrome wave: real browser as admin on the lane edge.
 * Captures the visual truth of the selected state: sidebar active row, tree
 * selected folder (new sidebar-metrics spacing), app-launcher popover selected
 * item — one composite screenshot per surface into out/.
 * Read-only: zero mutations beyond navigation clicks.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');

process.env.BE_BASE_URL ??= 'http://127.0.0.1:7000';
process.env.BE_HOST_HEADER ??= 'drivex.localhost';
const { mintEphemeralAdminActor, destroyEphemeralActor } = await import('./test-auth-actor.mjs');

const EDGE = process.env.EDGE_BROWSER_URL ?? 'http://drivex.localhost:7000';
const OUT = fileURLToPath(new URL('../out/', import.meta.url));
mkdirSync(OUT, { recursive: true });

let actor = null;
let browser = null;
try {
  actor = await mintEphemeralAdminActor('proof9chrome');
  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.goto(`${EDGE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="login-username-input"]', { timeout: 90000 });
  await page.fill('[data-testid="login-username-input"]', actor.username);
  await page.fill('[data-testid="login-password-input"]', actor.password);
  await page.click('[data-testid="login-submit-button"]');
  await page.waitForSelector('[data-testid="login-username-input"]', { state: 'detached', timeout: 60000 }).catch(() => {});

  await page.goto(`${EDGE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);

  // select a tree folder so the selected chrome shows in the tree
  const treeRow = page.locator('[role="treeitem"] button').first();
  if ((await treeRow.count()) > 0) {
    await treeRow.click().catch(() => {});
    await page.waitForTimeout(900);
  }
  await page.screenshot({ path: `${OUT}proof9-chrome-explorer.png` });
  console.log('captured explorer (sidebar active + tree selected)');

  // app-launcher popover with the selected app
  await page.click('[data-testid="app-launcher-trigger"]', { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}proof9-chrome-popover.png` });
  console.log('captured popover (app-launcher selected item)');

  await browser.close();
  browser = null;
} finally {
  if (browser) await browser.close().catch(() => {});
  if (actor) await destroyEphemeralActor(actor).catch(() => {});
}
console.log('proof9 done');
