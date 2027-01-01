import { createRequire } from 'node:module';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');
const { mintEphemeralAdminActor, destroyEphemeralActor } = await import('./test-auth-actor.mjs');

const EDGE = 'http://drivex.localhost:7000';
const actor = await mintEphemeralAdminActor('prova9coh');
const servedByLog = [];
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  // ZERO pin injection — the whole point of the wave: unpinned browser
  // traffic through the lane edge must be coherent by gateway construction.
  const page = await ctx.newPage();
  page.on('response', (res) => {
    const url = res.url();
    if (url.includes('/svc/avalon/')) {
      servedByLog.push({ path: url.replace(/^.*\/svc\/avalon/, '').slice(0, 55), served_by: res.headers()['x-pb-served-by'] ?? '(absent)', status: res.status() });
    }
  });
  await page.goto(`${EDGE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="login-username-input"]', { timeout: 90000 });
  await page.fill('[data-testid="login-username-input"]', actor.username);
  await page.fill('[data-testid="login-password-input"]', actor.password);
  await page.click('[data-testid="login-submit-button"]');
  await page.waitForSelector('[data-testid="login-username-input"]', { state: 'detached', timeout: 60000 }).catch(() => {});
  await page.goto(`${EDGE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  const t0 = Date.now();
  while ((await page.locator('tbody tr').count()) === 0 && Date.now() - t0 < 30000) await page.waitForTimeout(800);
  await page.waitForTimeout(2000);
  const invalidRows = await page.locator('tbody tr[data-scan-state="invalid"]').count();
  const rowsTotal = await page.locator('tbody tr').count();
  const bodyText = await page.locator('body').innerText().catch(() => '');
  const hasRescan = /ripeti scansione/i.test(bodyText);
  const mismatchReason = /mime|non corrispondente|non valido/i.test(bodyText);
  console.log(`explorer-truth: rows=${rowsTotal} invalid-rows=${invalidRows} rescan-action=${hasRescan} reason-text=${mismatchReason}`);
  await page.screenshot({ path: 'scripts/out/prova9-lane-coherence.png' }).catch(() => {});
  console.log(`xhr-truth: ${servedByLog.length} avalon XHRs`);
  const laneCount = servedByLog.filter((x) => x.served_by === 'avalon-drivex').length;
  const fleetCount = servedByLog.filter((x) => x.served_by === 'avalon').length;
  const absent = servedByLog.length - laneCount - fleetCount;
  for (const x of servedByLog.slice(0, 8)) console.log(`  ${x.status} ${x.served_by} ${x.path}`);
  console.log(`VERDICT: lane=${laneCount} fleet=${fleetCount} absent=${absent} of ${servedByLog.length}`);
} finally {
  if (browser) await browser.close().catch(() => {});
  await destroyEphemeralActor(actor).catch(() => {});
}
