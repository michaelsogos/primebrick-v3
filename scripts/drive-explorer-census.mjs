/**
 * CENSUS probe — explorer page first-sight (R9 Atto 1, TIC empirica).
 * Measures the REAL rendering of the merged world, never memory:
 * screenshots + DOM geometry + network, surface by surface.
 * Output: temp/census/*.png + temp/census/evidence.json
 * Run: node scripts/drive-explorer-census.mjs
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const OUT = 'D:/git/primebrick/_lanes/drivex/temp/census';
mkdirSync(OUT, { recursive: true });
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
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
  try { json = JSON.parse(text); } catch { /* text */ }
  return { status: res.status, json, text };
}
async function uploadFixture(token, bytesLen, filename, mime, prefix = '') {
  const bytes = Buffer.alloc(bytesLen, 65);
  const init = await rpc(token, 'files_upload_init', { prefix, name: filename, mime, size_bytes: bytesLen });
  if (init.status !== 200) throw new Error(`upload init ${filename}: ${init.status} ${init.text.slice(0, 200)}`);
  const up = await fetch(`${BE_BASE}${init.json.upload_url}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
    body: bytes,
    signal: AbortSignal.timeout(20_000),
  });
  if (up.status >= 300) throw new Error(`byte leg ${filename}: ${up.status}`);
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

const evidence = { surfaces: {}, network_issues: [], console: [] };
const RUN = Date.now() % 100000;

const owner = await mintEphemeralAdminActor('census_o');
const viewer = await mintEphemeralAdminActor('census_v');
await grantFieldsecurity(owner.username, ['access.avalon.*']);
await grantFieldsecurity(viewer.username, ['access.avalon.*']);

try {
  const ownerToken = await loginActor({ username: owner.username, password: owner.password });
  await uploadFixture(ownerToken, 238000, 'Contratto-cliente-alfa.pdf', 'application/pdf');
  await uploadFixture(ownerToken, 45200, 'logo-primebrick.png', 'image/png');
  await uploadFixture(ownerToken, 1200, 'note.txt', 'text/plain');
  await uploadFixture(ownerToken, 890000, 'fattura-2026-001.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  await rpc(ownerToken, 'files_create_folder', { prefix: '', name: 'Documenti' });
  await rpc(ownerToken, 'files_create_folder', { prefix: 'Documenti/', name: 'Contratti' });
  await rpc(ownerToken, 'files_create_folder', { prefix: 'Documenti/', name: 'Fatture' });
  await uploadFixture(ownerToken, 156000, 'contratto-quadro.pdf', 'application/pdf', 'Documenti/Contratti/');
  await uploadFixture(ownerToken, 98000, 'fattura-acme-dicembre.pdf', 'application/pdf', 'Documenti/Fatture/');
  await uploadFixture(ownerToken, 67000, 'report-annuale.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Documenti/');
  await rpc(ownerToken, 'files_create_folder', { prefix: '', name: 'Foto vacanze' });
  await rpc(ownerToken, 'files_create_folder', { prefix: '', name: 'Archivio' });
  await rpc(ownerToken, 'files_create_folder', { prefix: 'Archivio/', name: '2024' });
  await rpc(ownerToken, 'files_create_folder', { prefix: 'Archivio/2024/', name: 'Gennaio' });
  await uploadFixture(ownerToken, 34000, 'estratto-conto-gennaio.pdf', 'application/pdf', 'Archivio/2024/Gennaio/');
  await rpc(ownerToken, 'files_create_folder', { prefix: '', name: 'cartella-dal-nome-veramente-lunghissimo-che-trabocca-' + RUN });
  await rpc(ownerToken, 'files_create_folder', { prefix: '', name: 'Progetto Alpha' });
  await uploadFixture(ownerToken, 78000, 'specifica-tecnica.pdf', 'application/pdf', 'Progetto Alpha/');
  await uploadFixture(ownerToken, 23000, 'budget.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Progetto Alpha/allegati/');
  const sharedFileUuid = await uploadFixture(ownerToken, 51000, 'presentazione.pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
  const viewerUuid = psql(`SELECT uuid FROM public.user_profiles WHERE idp_username = 'census_v'`);
  const nsUuid = psql(`SELECT namespace_uuid FROM avalon.objects WHERE key = 'Progetto Alpha/specifica-tecnica.pdf' LIMIT 1`);
  await rpc(ownerToken, 'files_grant', { namespace_uuid: nsUuid, prefix: 'Progetto Alpha/', grantee_type: 'user', grantee_id: viewerUuid, rights: ['read'] });
  await rpc(ownerToken, 'files_grant', { object_uuid: sharedFileUuid, grantee_type: 'user', grantee_id: viewerUuid, rights: ['read'] });

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') evidence.console.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
  page.on('response', (r) => { if (r.status() >= 400) evidence.network_issues.push(`${r.status()} ${r.request().method()} ${r.url().slice(0, 160)}`); });

  await loginViaForm(page, owner);
  await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
  await page.waitForTimeout(2500);

  await page.screenshot({ path: `${OUT}/s1-first-sight-root.png` });
  evidence.surfaces.s1_root = await page.evaluate(() => {
    const out = {};
    const toolbarBtns = [...document.querySelectorAll('[data-testid="explorer-listing"] button')].map((b) => {
      const r = b.getBoundingClientRect();
      return { testid: b.getAttribute('data-testid'), text: (b.textContent || '').trim().slice(0, 40), y: Math.round(r.y), x: Math.round(r.x), visible: r.width > 0 };
    }).filter((b) => b.visible);
    out.toolbar_buttons = toolbarBtns;
    out.toolbar_bands = [...new Set(toolbarBtns.map((b) => b.y))].sort((a, b) => a - b);
    out.columns = [...document.querySelectorAll('[data-testid="explorer-listing"] thead th')].map((th) => {
      const r = th.getBoundingClientRect();
      return { text: (th.textContent || '').trim().slice(0, 40), width: Math.round(r.width), x: Math.round(r.x) };
    });
    out.rows = [...document.querySelectorAll('[data-testid="explorer-listing"] tbody tr')].slice(0, 5).map((tr) => {
      const svgs = tr.querySelectorAll('svg').length;
      const firstCell = tr.querySelector('td');
      return {
        text: (tr.textContent || '').trim().slice(0, 60),
        svg_count: svgs,
        first_cell_html: firstCell ? firstCell.innerHTML.slice(0, 250) : null,
      };
    });
    out.tree = {
      roots: [...new Set([...document.querySelectorAll('[data-testid^="tree-root-"]')].map((el) => el.getAttribute('data-testid')))],
      divider_present: !!document.querySelector('[data-testid="explorer-tree"] hr, [data-testid="explorer-tree"] [role="separator"]'),
      node_count: document.querySelectorAll('[data-testid="explorer-tree"] button[aria-expanded]').length,
    };
    const listing = document.querySelector('[data-testid="explorer-listing"]');
    const footer = document.querySelector('[data-testid="elt-range-label"]');
    if (listing && footer) {
      out.footer_gap = Math.round(listing.getBoundingClientRect().bottom - footer.getBoundingClientRect().bottom);
    }
    out.pagination_text = footer ? (footer.textContent || '').trim() : null;
    return out;
  });

  await page.locator('[data-testid="explorer-tree"] button:has-text("Documenti")').first().click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/s2-inside-documenti.png` });
  evidence.surfaces.s2_documenti = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('[data-testid="explorer-listing"] tbody tr')].map((tr) => {
      const nameCell = tr.querySelector('td');
      return {
        name: (nameCell?.textContent || '').trim().slice(0, 50),
        row_html_excerpt: tr.innerHTML.slice(0, 350),
      };
    });
    return { row_count: rows.length, rows };
  });

  await page.locator('[data-testid="explorer-tree"] button:has-text("Foto vacanze")').first().click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/s3-empty-folder.png` });
  evidence.surfaces.s3_empty = await page.evaluate(() => {
    const empty = document.querySelector('[data-testid="explorer-listing"]');
    return { body_text: (empty?.textContent || '').trim().slice(0, 300) };
  });

  await page.locator('[data-testid="tree-root-shared"]').first().click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/s4-shared-owner-view.png` });

  const docBtn = page.locator('[data-testid="explorer-tree"] button:has-text("Documenti")').first();
  if (await docBtn.count()) await docBtn.click();
  await page.waitForTimeout(800);
  const beforeReload = await page.evaluate(() => document.querySelector('[data-testid="explorer-listing"] tbody')?.textContent?.slice(0, 80) ?? '');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 20_000 });
  await page.waitForTimeout(2000);
  const afterReload = await page.evaluate(() => document.querySelector('[data-testid="explorer-listing"] tbody')?.textContent?.slice(0, 80) ?? '');
  evidence.surfaces.s5_reload = { before: beforeReload, after: afterReload, position_kept: beforeReload === afterReload };
  await page.screenshot({ path: `${OUT}/s5-after-reload.png` });

  await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 20_000 });
  await page.waitForTimeout(1500);
  evidence.surfaces.s6_chrome = await page.evaluate(() => {
    const els = [...document.querySelectorAll('[data-testid="explorer-listing"] [data-testid]')].map((el) => {
      const r = el.getBoundingClientRect();
      return { testid: el.getAttribute('data-testid'), tag: el.tagName.toLowerCase(), y: Math.round(r.y), visible: r.width > 0 && r.height > 0, text: (el.textContent || '').trim().slice(0, 30) };
    }).filter((e) => e.visible && e.testid);
    const seen = new Set();
    return els.filter((e) => { if (seen.has(e.testid)) return false; seen.add(e.testid); return true; }).slice(0, 40);
  });

  const firstRowMenuBtn = page.locator('[data-testid="explorer-listing"] tbody tr').first().locator('button').last();
  await firstRowMenuBtn.click().catch(() => {});
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/s7-row-menu.png` });
  evidence.surfaces.s7_row_menu = await page.evaluate(() => {
    return [...document.querySelectorAll('[role="menu"] [data-testid], [role="menuitem"]')].map((el) => ({
      testid: el.getAttribute('data-testid'), text: (el.textContent || '').trim().slice(0, 40),
    }));
  });
  await page.keyboard.press('Escape');

  const rowsLoc = page.locator('[data-testid="explorer-listing"] tbody tr');
  const n = await rowsLoc.count();
  if (n >= 2) {
    for (let i = 0; i < 2; i++) {
      const cb = rowsLoc.nth(i).locator('[aria-label*="select" i], button[role="checkbox"], [data-testid*="select"]').first();
      await cb.click().catch(() => {});
      await page.waitForTimeout(300);
    }
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}/s8-bulk-selection.png` });
    evidence.surfaces.s8_bulk = await page.evaluate(() => {
      return [...document.querySelectorAll('[data-testid="explorer-listing"] button')].map((b) => {
        const r = b.getBoundingClientRect();
        return { testid: b.getAttribute('data-testid'), text: (b.textContent || '').trim().slice(0, 30), y: Math.round(r.y), visible: r.width > 0 };
      }).filter((b) => b.visible);
    });
  }

  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page2 = await ctx2.newPage();
  page2.setDefaultTimeout(20_000);
  await loginViaForm(page2, viewer);
  await page2.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  await page2.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 }).catch(() => {});
  await page2.waitForTimeout(2000);
  await page2.screenshot({ path: `${OUT}/s9-zero-state-personal.png` });
  evidence.surfaces.s9_zero = await page2.evaluate(() => ({
    listing_text: (document.querySelector('[data-testid="explorer-listing"]')?.textContent || '').trim().slice(0, 300),
  }));

  await page2.locator('[data-testid="tree-root-shared"]').first().click();
  await page2.waitForTimeout(1500);
  await page2.screenshot({ path: `${OUT}/s10-shared-inbox.png` });
  evidence.surfaces.s10_shared = await page2.evaluate(() => ({
    listing_text: (document.querySelector('[data-testid="explorer-listing"]')?.textContent || '').trim().slice(0, 300),
  }));

  await browser.close();
} finally {
  try { await destroyEphemeralActor('census_o'); } catch { /* best effort */ }
  try { await destroyEphemeralActor('census_v'); } catch { /* best effort */ }
  try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
}

writeFileSync(`${OUT}/evidence.json`, JSON.stringify(evidence, null, 2));
console.log('census done — evidence.json + screenshots in temp/census');
console.log(`console issues: ${evidence.console.length}, network issues: ${evidence.network_issues.length}`);
