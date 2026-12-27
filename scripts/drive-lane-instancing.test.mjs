/**
 * SPEC — R7.1f lane-instancing dei servizi (feature-drive-file-explorer)
 *
 * End-user truth encoded: a lane owns its own service instances — the lane
 * avalon serves LANE code behind its own service code (avalon-drivex) while
 * the SHARED avalon stays alive and untouched; the lane vite rewrites the
 * service prefix so the browser's meta fetch visibly rides the lane path.
 *
 *   L1  /svc/avalon-drivex/api/v1/entities/file/meta → 200 (lane-code proof:
 *       develop does not serve the file meta — only lane code can answer 200)
 *   L1b the shared avalon is alive at the same time — coexistence, never
 *       clobbering (any non-502/503 answer = registered and serving)
 *   L2  browser network: the explorer's meta fetch URL carries
 *       /svc/avalon-drivex/ — the FE rewrite end-user proof
 *   L3  the scan_state column renders in the browser through the lane path
 *
 * Run: node scripts/drive-lane-instancing.test.mjs
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE ?? 'http://localhost:5173';
const BE_BASE = process.env.BE_BASE ?? 'http://localhost:3001';
const LANE_SVC = 'avalon_drivex';

const results = [];
function check(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
}
async function probe(path, token) {
  const res = await fetch(`${BE_BASE}${path}`, {
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
  });
  return res.status;
}

const actor = await mintEphemeralAdminActor('lane-instancing');
try {
  const token = await loginActor({ username: actor.username, password: actor.password });

  // ── L1 — the lane instance serves lane code behind its own service code ──
  const laneMeta = await probe(`/svc/${LANE_SVC}/api/v1/entities/file/meta`, token);
  check('L1', laneMeta === 200, `GET /svc/${LANE_SVC}/entities/file/meta → ${laneMeta} (expect 200 — lane code proof)`);

  // ── L1b — the shared avalon is alive simultaneously — coexistence ──
  const sharedStatus = await probe('/svc/avalon/api/v1/entities/file/meta', token);
  const sharedAlive = sharedStatus !== 502 && sharedStatus !== 503;
  check('L1b', sharedAlive, `shared avalon answers ${sharedStatus} (expect anything but 502/503 — never clobbered)`);

  // ── seed one real file THROUGH THE LANE PATH — the table renders rows only
  // when the listing is non-empty, and the write riding /svc/avalon_drivex/
  // is itself lane proof (write ops reach the lane instance too) ──
  const up = await fetch(`${BE_BASE}/svc/${LANE_SVC}/api/v1/actions/files_upload_init`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
    body: JSON.stringify({ prefix: '', name: 'lane-probe.txt', mime: 'text/plain', size_bytes: 10 }),
  });
  const init = await up.json();
  if (init?.upload_url) {
    await fetch(`${BE_BASE}${init.upload_url.replace(/http:\/\/localhost:\d+/, '')}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
      body: 'hello lane',
    }).catch(() => {});
  }

  // ── L2/L3 — browser-real through the lane vite ──
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const metaUrls = [];
    page.on('request', (r) => {
      if (r.url().includes('entities/file/meta')) metaUrls.push(r.url());
    });
    await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
    await page.fill('input[type="text"]', actor.username);
    await page.fill('input[type="password"]', actor.password);
    await page.click('button[type="submit"]');
    await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30000 }).catch(() => {});
    await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    await page.locator('[data-testid="tree-root-personal"]').first().click().catch(() => {});
    await page.waitForTimeout(3000);

    const laneHits = metaUrls.filter((u) => u.includes(`/svc/${LANE_SVC}/`)).length;
    check('L2', laneHits > 0, `browser meta fetch rides the lane path: lane-urls=${laneHits} of ${metaUrls.length} (expect >0 — the FE rewrite)`);

    const scanCol = await page.locator('th:has-text("cansione"), th:has-text("Scansione"), th:has-text("Scan"), [data-column-key="scan_state"]').count();
    check('L3', scanCol > 0, `scan_state column rendered through the lane path: headers=${scanCol} (expect >0)`);
  } finally {
    await browser.close();
  }
} catch (err) {
  for (const id of ['L1', 'L1b', 'L2', 'L3']) {
    if (!results.some((r) => r.id === id)) check(id, false, `spec error: ${err}`);
  }
} finally {
  await destroyEphemeralActor(actor).catch(() => {});
}
const passed = results.filter((r) => r.ok).length;
console.log(`\n${passed}/${results.length} GREEN`);
process.exit(passed === results.length && results.length === 4 ? 0 : 1);
