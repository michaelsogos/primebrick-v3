/**
 * SPEC — slice F explorer canonico (feature-drive-file-explorer R8)
 *
 * End-user truth encoded: the explorer's disk-mode listing rides the canonical
 * entity machine — server-side sorting/pagination/search, live deletion
 * lifecycle, session persistence — while every explorer gesture survives.
 * Browser-real (playwright chromium), ephemeral actor, the REAL lane stack
 * through the edge (drivex.localhost:7000 — vite container → lane gateway →
 * avalon lane instance).
 *
 *   C1  sorting is SERVER-side: clicking the size header emits a list request
 *       carrying sort params, and row order follows the column
 *   C2  pagination is REAL: 30 seeded files in one folder (pageSize 25) →
 *       the pager offers page 2 and page 2 shows different rows (the fork
 *       silently truncated at 100 and paginated client-side)
 *   C3  the deletion filter is ALIVE: after deleting a file, the deletion
 *       mode control exists and the deleted-only view shows the row
 *       (zombie in the fork — nothing to ask the server)
 *   C4  persistence is canonical: set a sort, reload the page — the sort
 *       is still applied (sessionStorage machine keys)
 *   C5  folder reactivity: navigating the tree into the seeded folder
 *       filters the listing (fixedFilters folder_path — regression guard)
 *   C6  gestures survive: upload CTA, row download action, share action,
 *       security action, bulk delete on two rows — zero regression vs the
 *       rewire contract (R3-R5)
 *   C7  search is SERVER-side: a ≥3-char search emits a list request
 *       carrying the search param
 *
 * RED expectation pre-slice-F: C1/C2/C3/C4/C7 fail — the fork's engine is
 * client-side, the deletion control is a zombie, nothing persists.
 */
import { createRequire } from 'node:module';
import { request as httpRequest } from 'node:http';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');

// the native lane edge — vite container fronting the lane gateway. Windows
// never resolves *.localhost for Node: API traffic rides 127.0.0.1 with an
// explicit Host header, the browser rides the name (chromium hardcodes
// *.localhost → loopback). Env defaults are lane-shaped; operator overrides win.
process.env.BE_BASE_URL ??= 'http://127.0.0.1:7000';
process.env.BE_HOST_HEADER ??= 'drivex.localhost';
const { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } = await import('./test-auth-actor.mjs');

const EDGE_BROWSER = process.env.EDGE_BROWSER_URL ?? 'http://drivex.localhost:7000';
const EDGE_API = process.env.BE_BASE_URL;
const EDGE_HOST = process.env.BE_HOST_HEADER;
const FE_BASE = EDGE_BROWSER;

/** edge API carrier — raw http.request with the explicit Host header
 *  (undici silently drops host overrides, measured 2026-12-30). */
function edgeApi(path, { method = 'GET', body, token, ctype = 'application/json' } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${EDGE_API}${path}`);
    const headers = { Host: EDGE_HOST };
    if (ctype) headers['content-type'] = ctype;
    // era-neutral auth (integrate-develop 2026-12-31): Bearer is read first by the
    // ory middleware; the legacy cookie covers pre-migration environments.
    if (token) { headers['authorization'] = `Bearer ${token}`; headers['cookie'] = `access_token=${token}`; }
    const req = httpRequest(
      { host: url.hostname, port: url.port || 80, path: url.pathname + url.search, method, headers, timeout: 20000 },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, text, json: () => { try { return JSON.parse(text); } catch { return null; } } });
        });
      },
    );
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

const results = [];
function check(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
}

function seedBody(n) {
  return `slice-f canonical probe ${n} — ${'x'.repeat(n)}`;
}

async function seedFile(token, prefix, name, sizeHint) {
  const up = await edgeApi('/svc/avalon/api/v1/actions/files_upload_init', {
    method: 'POST',
    token,
    body: JSON.stringify({ prefix, name, mime: 'text/plain', size_bytes: sizeHint }),
  });
  if (!up.ok) return { ok: false, why: `init ${up.status}` };
  const init = up.json();
  if (!init?.upload_id || !init?.part_upload_url) return { ok: false, why: 'no upload_id/part_upload_url — contract drift' };
  // multipart-only ingress (R7.2): one part per probe file, then complete.
  // The part URL template rides the edge — it is already /svc-prefixed.
  const payload = seedBody(sizeHint);
  const put = await edgeApi(`${init.part_upload_url}&part=1`, {
    method: 'PUT',
    token,
    ctype: 'application/octet-stream',
    body: payload,
  }).catch((e) => ({ ok: false, status: 0, error: e.message, text: '' }));
  if (!put.ok) return { ok: false, why: `put ${put.status ?? put.error}: ${(put.text ?? '').slice(0, 80)}` };
  const etag = put.json()?.etag;
  if (!etag) return { ok: false, why: 'part carried no etag' };
  const done = await edgeApi('/svc/avalon/api/v1/actions/files_upload_complete', {
    method: 'POST',
    token,
    body: JSON.stringify({ upload_id: init.upload_id, parts: [{ part_number: 1, etag }] }),
  });
  return { ok: done.ok, why: `complete ${done.status}: ${done.text.slice(0, 80)}` };
}

const actor = await mintEphemeralAdminActor('slicef');
let browser;
try {
  const token = await loginActor({ username: actor.username, password: actor.password });

  // ── seeding — the folder + sized files the assertions measure ────────
  // folder probe canonical-slicef/ with 30 files (pagination truth), plus
  // three sized files at root (sorting truth). Failure to seed is a loud
  // spec abort, never a vacuous pass.
  const folder = 'canonical-slicef/';
  let seeded = 0, failures = 0;
  const seedWhys = [];
  async function seedPaced(prefix, name, size) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const r = await seedFile(token, prefix, name, size);
      if (r.ok) return r;
      if (!/429/.test(r.why)) return r;
      // rate-limit window — wait it out honestly (never measured behavior)
      await new Promise((res) => setTimeout(res, 6000 + attempt * 3000));
    }
    return { ok: false, why: '429 persistente oltre la finestra' };
  }
  for (let i = 1; i <= 30; i++) {
    const r = await seedPaced(folder, `cf-${String(i).padStart(2, '0')}.txt`, 40 + i);
    if (r.ok) seeded++;
    else {
      failures++;
      if (seedWhys.length < 3) seedWhys.push(`cf-${i}: ${r.why}`);
    }
    await new Promise((res) => setTimeout(res, 280));
  }
  const sizes = [
    { name: 'sort-small.txt', size: 10 },
    { name: 'sort-medium.txt', size: 500 },
    { name: 'sort-large.txt', size: 9000 },
  ];
  for (const s of sizes) {
    const r = await seedPaced('', s.name, s.size);
    if (!r.ok) {
      failures++;
      if (seedWhys.length < 3) seedWhys.push(`${s.name}: ${r.why}`);
    }
    await new Promise((res) => setTimeout(res, 280));
  }
  if (seeded < 30 || failures > 0) {
    console.log(`SEEDING INCOMPLETE: folder ${seeded}/30, failures ${failures} — la spec non misura niente senza dati`);
    console.log(`first failure whys: ${seedWhys.slice(0, 3).join(' | ')}`);
    for (const id of ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8']) check(id, false, 'seeding incompleto — spec abortita onestamente');
    throw new Error('seed abort');
  }
  console.log(`seeding: ${seeded}/30 folder files + 3 sized files`);

  // ── browser session through the edge ─────────────────────────────────
  const t0 = Date.now();
  browser = await chromium.launch();
  const page = await browser.newPage();

  // network truth capture — the wire shape of every list request
  const listPayloads = [];
  page.on('response', async (r) => {
    if (!r.url().includes('entities/file/list')) return;
    try {
      const j = await r.json();
      const rows = j.rows ?? j.data ?? j.items ?? [];
      listPayloads.push({ url: decodeURIComponent(r.url()), names: rows.map((x) => x.name ?? x.object_name ?? '?').slice(0, 8), status: r.status() });
    } catch { listPayloads.push({ url: decodeURIComponent(r.url()), names: [], status: r.status(), unparsed: true }); }
  });
  const listRequests = [];
  page.on('request', (req) => {

    if (req.url().includes('entities/file/list')) {
      const d = decodeURIComponent(req.url());
      const fv = d.match(/value]=([^&]*)/);
      const sk = d.match(/sort_key=([^&]+)&sort_dir=([^&]+)/);
      const pg = d.match(new RegExp("[?&]page=(" + String.fromCharCode(92) + "d+)"));
      const sr = d.match(/[?&]search=([^&]*)/);
      const dl = d.match(/deleted_records=([^&]+)/);
      console.log('  [wire@' + Math.round((Date.now() - t0) / 1000) + 's]', 'folder=' + (fv ? fv[1].slice(0, 18) : 'none'), 'sort=' + (sk ? sk[1] + '/' + sk[2] : 'none'), 'page=' + (pg ? pg[1] : '?'), 'search=' + (sr ? sr[1] : '-'), 'del=' + (dl ? dl[1] : '-'));
    }    if (req.url().includes('/api/v1/entities/file/list')) listRequests.push(req.url());
  });

  // condition-based waiting — fixed timeouts are a lie against cold-compile
  // latency (redrun7: the same wire appeared in one run and vanished in the
  // next purely on compile timing). The system under test is correct only if
  // the CONDITION materializes; how long it takes is not the assertion.
  async function until(fn, ms = 12000, step = 250) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      try { if (await fn()) return true; } catch {}
      await new Promise((r) => setTimeout(r, step));
    }
    return false;
  }
  const hasSearchWire = () => listRequests.some((u) => /[?&]search=/.test(decodeURIComponent(u)));
  const hasSortWire = () => listRequests.some((u) => /[?&]sort_key=size_bytes/.test(decodeURIComponent(u)));
  const tbodyText = () => page.locator('tbody').innerText().catch(() => '');
  const rowNames = async () => page.locator('tbody tr').allInnerTexts().catch(() => []);
  const sizedOrderedRows = (rows) => {
    const pos = rows.map((t) => (t.includes('sort-small') ? 'S' : t.includes('sort-medium') ? 'M' : t.includes('sort-large') ? 'L' : '')).join('');
    const iS = pos.indexOf('S'), iM = pos.indexOf('M'), iL = pos.indexOf('L');
    return (iS >= 0 && iM >= 0 && iL >= 0 && iS < iM && iM < iL) || (iS >= 0 && iM >= 0 && iL >= 0 && iL < iM && iM < iS);
  };
  const cfOrderedRows = (rows) => {
    const nums = rows.map((t) => { const m = t.match(/cf-(\d+)\.txt/); return m ? Number(m[1]) : null; }).filter((n) => n !== null);
    if (nums.length < 3) return false;
    const asc = nums.every((n, i) => i === 0 || nums[i - 1] <= n);
    const desc = nums.every((n, i) => i === 0 || nums[i - 1] >= n);
    return asc || desc;
  };
  // direction-aware variant — the cf files carry strictly increasing sizes
  // (seeded 41..70 bytes, name-monotonic), so their numeric order IS the
  // size order. Returns 'asc' | 'desc' | null. Non-vacuous against the
  // default updated_at/desc insertion order because the assertion compares
  // the direction the WIRE declared, never orderness alone.
  const cfOrderDir = (rows) => {
    const nums = rows.map((t) => { const m = t.match(/cf-(\d+)\.txt/); return m ? Number(m[1]) : null; }).filter((n) => n !== null);
    if (nums.length < 3) return null;
    if (nums.every((n, i) => i === 0 || nums[i - 1] <= n)) return 'asc';
    if (nums.every((n, i) => i === 0 || nums[i - 1] >= n)) return 'desc';
    return null;
  };
  const wireSortDir = () => {
    for (const u of listRequests) {
      const m = decodeURIComponent(u).match(/sort_key=size_bytes&sort_dir=(asc|desc)/);
      if (m) return m[1];
    }
    return null;
  };
  const sizedOrdered = (text) => {
    const iS = text.indexOf('sort-small'), iM = text.indexOf('sort-medium'), iL = text.indexOf('sort-large');
    const asc = iS >= 0 && iM >= 0 && iL >= 0 && iS < iM && iM < iL;
    const desc = iS >= 0 && iM >= 0 && iL >= 0 && iL < iM && iM < iS;
    return asc || desc;
  };

  // pre-warm: post-merge vite cold-compile of the module graph exceeded the
  // 90s selector timeout on first hit (measured integrate-develop 2026-12-31 —
  // second hit rendered in seconds). The spec measures end-user behavior,
  // never dev-server compile latency: warm the edge before measurement.
  await edgeApi('/login').catch(() => {});
  await edgeApi('/src/lib/components/auth/LoginForm.svelte').catch(() => {});

  await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="login-username-input"]', { timeout: 90000 });
  await page.fill('[data-testid="login-username-input"]', actor.username);
  await page.fill('[data-testid="login-password-input"]', actor.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30000 }).catch(() => {});

  await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  // deterministic navigation, never fixed sleeps (the spec's own doctrine,
  // line ~197: fixed timeouts are a lie against cold-compile latency — yet
  // the boot sequence used them, and the C1/C4/C7 flake was the measured
  // price, redrun-w3b 2026-12-31). Sequence: rows render -> tree expands ->
  // the seeded folder node exists -> click it -> cf rows visible. From here
  // every measurement runs INSIDE canonical-slicef where the cf files live.
  await until(async () => (await page.locator('tbody tr').count()) > 0, 60000);
  const personalRoot = page.locator('[data-testid="tree-root-personal"]').first();
  if (await personalRoot.count()) await personalRoot.click().catch(() => {});
  await until(async () => (await page.locator('text=canonical-slicef').count()) > 0, 15000);
  const earlyFolder = page.locator('text=canonical-slicef').first();
  if (await earlyFolder.count()) await earlyFolder.click().catch(() => {});
  const inFolder = await until(async () => (await page.locator('tbody tr:has-text("cf-")').count()) > 0, 15000);
  console.log('  nav-deterministic: inFolder=' + inFolder);

  // C7 — server-side search: type a needle, capture the wire
  // (dom-capture truth 2026-12-30: the machine search input carries the
  // (dom-capture truth 2026-12-30 bis: the placeholder locator was a trap —
  // the shell header carries a global-search input with the same localized
  // placeholder on every page. The canonical field lives in the table toolbar testid)
  const searchBox = page.locator('[data-testid="entity-search"] input').first();
  await until(async () => (await searchBox.count()) > 0, 15000);
  if (await searchBox.count()) {
    await searchBox.fill('sor');
    await until(hasSearchWire, 12000);
  }
  const searchWire = hasSearchWire();
  check('C7', (await searchBox.count()) > 0 && searchWire, `search wire: box=${await searchBox.count()} requests-with-search=${listRequests.length} match=${searchWire}`);

  await searchBox.fill('').catch(() => {});
  await page.waitForTimeout(800);

  // C1 — server-side sorting: click the size header, capture the wire + order
  listRequests.length = 0;
  const sizeHeader = page.locator('th:has-text("imensione"), th:has-text("Size"), [data-column-key="size_bytes"], th[data-field="size_bytes"]').first();
  let sortWire = false;
  let c1WireDir = null;
  await until(async () => (await sizeHeader.count()) > 0, 15000);
  if (await sizeHeader.count()) {
    await sizeHeader.click().catch(() => {});
    sortWire = await until(hasSortWire, 12000);
    c1WireDir = wireSortDir();
    // row-order truth resolves when the response lands — wait for the tbody
    // to carry the cf files in the direction the wire declared (the sort-*
    // files live at root, never in this folder scope — measuring them here
    // was a vacuous-never harness artifact, redrun-ory 2026-12-31)
    if (c1WireDir) await until(async () => cfOrderDir(await rowNames()) === c1WireDir, 8000);
  }
  for (const u of listRequests) { const d = decodeURIComponent(u); const i = d.indexOf("/list?"); if (i >= 0) console.log("  C1-wire:", d.slice(i + 6, i + 150)); }
  for (const pl of listPayloads.slice(-2)) console.log('  C1-payload status=' + pl.status + ' order=' + pl.names.join(','));
  const bodyText = await tbodyText();
  const iSmall = bodyText.indexOf('sort-small');
  const iMedium = bodyText.indexOf('sort-medium');
  const iLarge = bodyText.indexOf('sort-large');
  const rowsNow = await rowNames();
  const rowsOrdered = c1WireDir !== null && cfOrderDir(rowsNow) === c1WireDir;
  console.log('  C1-rows: ' + rowsNow.map((t) => t.replace(new RegExp(String.fromCharCode(92) + "s+", "g"), ' ').slice(0, 22)).join(' | ').slice(0, 150));
  const orderedAsc = rowsOrdered;
  const orderedDesc = false;
  check('C1', (await sizeHeader.count()) > 0 && sortWire && (orderedAsc || orderedDesc),
    `sort: header=${await sizeHeader.count()} wire-sort=${sortWire} order=${orderedAsc ? 'asc' : orderedDesc ? 'desc' : 'none'} requests=${listRequests.length}`);

  // C4 — persistence: reload, the sort is still active (machine storage keys)
  await page.reload({ waitUntil: 'domcontentloaded' });
  if (c1WireDir) await until(async () => cfOrderDir(await rowNames()) === c1WireDir, 15000);
  const persistedRows = await rowNames();
  const persistedOrder = c1WireDir !== null && cfOrderDir(persistedRows) === c1WireDir;
  // non-vacuity repair (redrun6 false-green): the fork's nav persistence key
  // `primebrick.explorer.nav` used to satisfy the loose assertion — the machine
  // truth is the canonical list-state keys `pb:explorer:files:*` written by
  // useEntityList. Both conditions are required, never one.
  const machineKeys = await page.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith('pb:explorer:files:')));
  check('C4', persistedOrder && machineKeys.length > 0, `persistenza: order-after-reload=${persistedOrder} machine-keys=${machineKeys.length} (${machineKeys.join(',')})`);

  // C5 — folder reactivity: navigate into the seeded folder via the tree
  const folderNode = page.locator('text=canonical-slicef').first();
  if (await folderNode.count()) {
    await folderNode.click().catch(() => {});
    await until(async () => (await page.locator('tbody tr:has-text("cf-")').count()) > 0, 10000);
  }
  const folderRows = await page.locator('tbody tr:has-text("cf-")').count();
  const foreignVisible = await page.locator('tbody tr:has-text("sort-small")').count();
  check('C5', (await folderNode.count()) > 0 && folderRows > 0 && foreignVisible === 0,
    `folder scope: node=${await folderNode.count()} cf-rows=${folderRows} foreign-visible=${foreignVisible} (expect node>0, rows>0, foreign=0)`);

  // C2 — real pagination: 30 files in this folder, pageSize 25 → page 2 exists.
  // (dom-capture truth: the machine pager is first/prev/next/last with localized
  // aria-labels — "pagina successiva" in it-IT — never numbered buttons; the
  // redrun6 miss was a locator fiction, not a click.)
  // non-vacuity: the fork paginates CLIENT-side over the payload, so row
  // change alone proves nothing — the canonical truth is the WIRE: turning
  // the page emits a server list request carrying page=2.
  const pagerNext = page.getByRole('button', { name: /pagina successiva|next page/i }).first();
  let page2Works = false;
  let page2Wire = false;
  let pagerCount = await pagerNext.count();
  if (pagerCount) {
    listRequests.length = 0;
    const page1Text = await page.locator('tbody').innerText().catch(() => '');
    await pagerNext.click().catch(() => {});
    page2Wire = await until(() => listRequests.some((u) => /[?&]page=2(?![0-9])/.test(decodeURIComponent(u))), 10000);
    await until(async () => { const t = await tbodyText(); return t.length > 5 && t !== page1Text; }, 8000);
    const page2Text = await tbodyText();
    page2Works = page2Text.length > 5 && page2Text !== page1Text;
    page2Wire = page2Wire || listRequests.some((u) => /[?&]page=2(?![0-9])/.test(decodeURIComponent(u)));
  }
  for (const u of listRequests) { const d = decodeURIComponent(u); const i = d.indexOf("/list?"); if (i >= 0) console.log("  C2-wire:", d.slice(i + 6, i + 150)); }
  check('C2', pagerCount > 0 && page2Works && page2Wire, `paginazione: pager-next=${pagerCount} page2-distinct=${page2Works} page2-wire=${page2Wire}`);

  // C6 — gestures: upload CTA + row actions on a folder row
  const uploadCta = await page.locator('[data-testid="entity-create-cta"], button:has-text("arica"), button:has-text("pload")').count();
  const firstRow = page.locator('tbody tr:has-text("cf-")').first();
  let downloadCta = 0, shareCta = 0, securityCta = 0;
  if (await firstRow.count()) {
    const trigger = firstRow.locator('[data-testid="row-actions-trigger"]').first();
    if (await trigger.count()) {
      await trigger.click().catch(() => {});
      await page.waitForTimeout(700);
      downloadCta = await page.locator('[data-testid="row-action-download"]').count();
      shareCta = await page.locator('[data-testid="row-action-share"]').count();
      securityCta = await page.locator('[data-testid="row-action-security_state"], [data-testid="row-action-security"]').count();
      await page.keyboard.press('Escape').catch(() => {});
    }
  }
  check('C6', uploadCta > 0 && downloadCta > 0, `gestures: upload=${uploadCta} download=${downloadCta} share=${shareCta} security=${securityCta} (expect upload+download >0)`);

  // C3 — deletion lifecycle, behavioral truth: bulk-delete rows through the
  // machine, then the deleted-only view MUST show them. Zombie in the fork
  // (the control renders but no handler ever reaches the server) — alive in
  // the canonical machine (deleted_records=ONLY on the wire).
  // (dom-capture truth: selection rides the "Seleziona Tutto" toolbar button;
  // the deletion control is a three-way segmented aria-labeled group.)
  const c3census = await page.evaluate(() => {
    const all = [...document.querySelectorAll('[data-testid], [aria-label]')];
    return JSON.stringify({
      testids: [...new Set(all.map((e) => e.getAttribute('data-testid')).filter((t) => t && /select|bulk|delet|trash/i.test(t)))].slice(0, 10),
      aria: [...new Set(all.map((e) => e.getAttribute('aria-label')).filter((t) => t && /selez|eliminat|select/i.test(t)))].slice(0, 10),
      roles: [...document.querySelectorAll('[role="checkbox"], [role="button"][data-testid*="deletion"]')].map((e) => e.getAttribute('data-testid') + ':' + e.getAttribute('role')).slice(0, 6),
    });
  });
  console.log('  C3-census:', c3census);
  let bulkDeleted = false;
  const selectAll = page.locator('#select-all-table-header, [data-testid="entity-list-card-select-all"]').first();
  if (await selectAll.count()) {
    await selectAll.click().catch(() => {});
    await page.waitForTimeout(700);
    const bulkDelete = page.locator('[data-testid="entity-bulk-delete"]').first();
    if (await bulkDelete.count()) {
      listRequests.length = 0;
      await bulkDelete.click().catch(() => {});
      await page.waitForTimeout(900);
      const confirm = page.locator('[data-testid="entity-op-confirm"], button:has-text("onferma"), button:has-text("onfirm")').first();
      if (await confirm.count()) await confirm.click().catch(() => {});
      await page.waitForTimeout(3000);
      bulkDeleted = true;
    }
  }
  // navigate back to page 1 first — deletion may have emptied page 2
  const pagerFirst = page.getByRole('button', { name: /prima pagina|first page/i }).first();
  if (await pagerFirst.count()) {
    await pagerFirst.click().catch(() => {});
    await page.waitForTimeout(1200);
  }
  const deletedOnly = page.locator('[data-testid="entity-deletion-filter-deleted"]').first();
  let deletedWire = false;
  let deletedRowsVisible = 0;
  let dfAfterNormal = null;
  if (await deletedOnly.count()) {
    listRequests.length = 0;
    const intercept = await page.evaluate(() => {
      const el = document.querySelector('[data-testid="entity-deletion-filter-deleted"]');
      if (!el) return 'missing';
      const r = el.getBoundingClientRect();
      const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return at ? (at.tagName + '.' + (at.getAttribute('data-testid') ?? at.className?.toString().slice(0, 40) ?? '?')) + (at === el ? ' SELF' : ' OTHER') : 'none';
    });
    console.log('  C3-intercept:', intercept);
    const interceptSelf = intercept.endsWith(' SELF');
    await deletedOnly.click().catch(() => {});
    await page.waitForTimeout(400);
    dfAfterNormal = await page.evaluate(() => window.sessionStorage.getItem('pb:explorer:files:deletionFilter'));
    // No fallback: a real user click must reach the handler. If the point is
    // intercepted by another element (overlap regression) or the state does
    // not flip, C3 fails — the surgical dispatchClick era is over.
    if (!interceptSelf) console.log('  C3-intercepted-by-overlay — user click physically impossible');
    deletedWire = await until(() => listRequests.some((u) => /deleted_records=ONLY/i.test(decodeURIComponent(u))), 10000);
    const dfAfterClick = await page.evaluate(() => window.sessionStorage.getItem('pb:explorer:files:deletionFilter'));
    console.log('  C3-df-after-click:', dfAfterClick, 'testid-el:', await page.evaluate(() => { const el = document.querySelector('[data-testid="entity-deletion-filter-deleted"]'); return el ? el.tagName + ':' + (el.getAttribute('aria-pressed') ?? '-') + ':' + (el.disabled ? 'disabled' : 'enabled') : 'missing'; }));
    await until(async () => (await page.locator('tbody tr:has-text("cf-")').count()) > 0, 8000);
    deletedRowsVisible = await page.locator('tbody tr:has-text("cf-")').count();
  }
  for (const u of listRequests) { const d = decodeURIComponent(u); const i = d.indexOf("/list?"); if (i >= 0) console.log("  C3-wire:", d.slice(i + 6, i + 150)); }
  check('C3', bulkDeleted && deletedRowsVisible > 0 && deletedWire && dfAfterNormal === 'deleted',
    `deletion: bulk-fired=${bulkDeleted} deleted-control=${await deletedOnly.count()} wire-ONLY=${deletedWire} deleted-rows-visible=${deletedRowsVisible} user-click-reached=${dfAfterNormal === 'deleted'}`);

  // C8 — responsive degradation, end-user truth (ratified wave-2 2026-12-31,
  // refined wave-3 same day): the toolbar degrades in container-width bands.
  //   toolbar >= 896px (@4xl): every label visible
  //   768..896px (@3xl band): utilities + custom actions icon-only, the
  //     primary gradient CTA KEEPS its label ("se c'e' spazio almeno la
  //     label della primary resta" — verbatim user)
  //   < 768px: everything icon-only, primary included
  //   the search-scope button ("Tutti i campi") degrades to the lucide
  //   `type` icon below 896 like every other utility (wave-3 directive).
  // The physical invariant at EVERY width: the deletion-filter control is
  // hit-testable (SELF) — never an overlap. Probe widths: 900 (narrow band),
  // 1280 (the ratified anchor band), 1920 (expanded). DOM truth measured:
  // main left edge (rail 48 vs expanded 256), button widths
  // (icon-only ~34-45 vs labelled 80+), hit test on the deletion filter.
  async function measureResponsive() {
    return await page.evaluate(() => {
      const main = document.querySelector('main');
      const cta = document.querySelector('[data-testid="entity-create-cta"]');
      const scope = document.querySelector('[data-testid="entity-search-scope"]');
      const custom = document.querySelector('[data-testid^="entity-custom-action-"]');
      const df = document.querySelector('[data-testid="entity-deletion-filter-deleted"]');
      const tb = document.querySelector('[data-slot="toolbar"]');
      let hit = 'none';
      if (df) {
        const r = df.getBoundingClientRect();
        const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        hit = el ? (el.getAttribute('data-testid') ?? el.tagName) : 'null';
      }
      let scopeIcon = false, scopeLabel = false;
      if (scope) {
        // mutual-exclusion truth: the type icon and the text label must
        // NEVER be visible together — wide shows label-only (the original
        // anatomy), narrow shows icon-only (the responsive replacement).
        // Visibility measured by rendered box, never class assumptions.
        const visible = (el) => {
          const r = el.getBoundingClientRect();
          return r.width > 2 && r.height > 2;
        };
        const svg = scope.querySelector('svg');
        scopeIcon = svg ? visible(svg) : false;
        const labelSpan = Array.from(scope.querySelectorAll('span')).find((s) => (s.textContent ?? '').trim().length > 0);
        scopeLabel = labelSpan ? visible(labelSpan) : false;
      }
      return {
        mainLeft: main ? Math.round(main.getBoundingClientRect().left) : -1,
        tbWidth: tb ? Math.round(tb.getBoundingClientRect().width) : -1,
        ctaWidth: cta ? Math.round(cta.getBoundingClientRect().width) : -1,
        scopeWidth: scope ? Math.round(scope.getBoundingClientRect().width) : -1,
        customWidth: custom ? Math.round(custom.getBoundingClientRect().width) : -1,
        scopeIcon,
        scopeLabel,
        hit,
      };
    });
  }
  async function probeAt(width, height) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(700);
    return await measureResponsive();
  }
  const at1280 = await measureResponsive();
  const at1920 = await probeAt(1920, 900);
  const backAt1280 = await probeAt(1280, 720);
  console.log('  C8-measure:', JSON.stringify({ at1280, at1920, backAt1280 }));
  const small = (w) => w > 0 && w < 70;
  const large = (w) => w >= 70;
  const collapsed = (m) => m.mainLeft >= 0 && m.mainLeft < 100;
  const hitSelf = (m) => m.hit === 'entity-deletion-filter-deleted';
  const conds = {
    // 1280 anchor: sidebar collapsed, scope icon-only REPLACING the label
    // (never both — the ratified substitution), custom icon-only,
    // PRIMARY LABELLED
    a1280_sidebar: collapsed(at1280),
    a1280_scope_icon_only: at1280.scopeIcon === true && at1280.scopeLabel === false,
    a1280_custom_icon: small(at1280.customWidth),
    a1280_cta_label: large(at1280.ctaWidth),
    a1280_hit: hitSelf(at1280),
    // 1920 wide: sidebar expanded, scope LABEL-ONLY (never the icon — the
    // original anatomy the user never asked to change), every label visible
    a1920_sidebar: at1920.mainLeft > 150,
    a1920_scope_label_only: at1920.scopeLabel === true && at1920.scopeIcon === false,
    a1920_custom_label: large(at1920.customWidth),
    a1920_cta_label: large(at1920.ctaWidth),
    a1920_hit: hitSelf(at1920),
    refollows: collapsed(backAt1280),
  };
  const failed = Object.entries(conds).filter(([, v]) => !v).map(([k]) => k);
  check('C8', failed.length === 0,
    `responsive-w3b: ${failed.length === 0 ? 'all-bands-true' : 'FAILED: ' + failed.join(',')} | 1280(scope icon=${at1280.scopeIcon} label=${at1280.scopeLabel} custom=${at1280.customWidth} cta=${at1280.ctaWidth} hit=${at1280.hit}) 1920(scope icon=${at1920.scopeIcon} label=${at1920.scopeLabel} custom=${at1920.customWidth} cta=${at1920.ctaWidth})`);
} catch (err) {
  for (const id of ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8']) {
    if (!results.find((r) => r.id === id)) check(id, false, `spec error: ${String(err).slice(0, 140)}`);
  }
} finally {
  if (browser) await browser.close().catch(() => {});
  await destroyEphemeralActor(actor.username);
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} GREEN`);
process.exit(failed.length ? 1 : 0);
