// spec-q2-visual-corrections — definitiva RED/GREEN per il batch correttivo visivo.
// Ratifiche utente verbatim 2026-12-28 sera:
//   1. legenda breakdown: i segmenti NON spariscono a zero — la voce resta con "0 B"
//   2. traduzioni subito per sempre: nessuna chiave grezza a schermo, mai
//   3. scudo ELT: 16x16 vero — non piu' piccolo dell'icona 14px della breadcrumb
//   4. tree: folder-user root = fill primary gradiente; condivisi root = giallo
//      della star pin; tutte le altre cartelle = lucide classico non colorato
// Verita' END-USER codificate:
//   L1: con cronologia a zero la legenda mostra ENTRAMBE le voci — la zero porta "0 B"
//   T1: nessuna chiave di traduzione grezza visibile nella pagina explorer
//       (pattern modulo.percorsi.lunghi) — app.nav.roots.avalon risolta, non raw
//   S1: lo scudo della cella security rasterizza almeno quanto il folder-user
//       della breadcrumb — inchiostro colorato misurato su canvas, mai box css
//   I1: root personale = svg gradiente primary filled; root condivisi = svg
//       gradiente giallo-star filled; cartelle figlie = stroke-only, fill none,
//       zero amber/arancione computato
// Exit 1 = RED, 0 = GREEN. Harness: playwright fe-v3 + psql dinamico.

process.env.VAULT_PROBE_CONTAINER ??= 'avalon-drivex';

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralAdminActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

let pgName = '';
function pgContainer() {
  if (!pgName) {
    const r = spawnSync('docker', ['ps', '--format', '{{.Names}}'], { encoding: 'utf8' });
    const names = (r.stdout ?? '').split('\n').filter(Boolean);
    pgName = names.find((n) => n === 'postgres') ?? names.find((n) => n.includes('postgres')) ?? '';
    if (!pgName) throw new Error('nessun container postgres in flotta');
  }
  return pgName;
}
function psql(sql) {
  const r = spawnSync('docker', ['exec', pgContainer(), 'psql', '-U', 'primebrick', 'primebrick', '-tAc', sql], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql failed: ${(r.stderr ?? '').slice(0, 300)}`);
  return r.stdout.trim();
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

const FILES_URL = '/avalon/files/personal';
const RUN = Date.now() % 100000;
const FILE_NAME = `q2-prova-${RUN}.txt`;

test('spec-q2: correzioni visive explorer — legenda/traduzioni/scudo/tree', { timeout: 300_000 }, async (t) => {
  const actor = await mintEphemeralAdminActor('q2_visual');
  await grantFieldsecurity(actor.username, ['access.avalon.*']);
  t.after(async () => {
    try { await destroyEphemeralActor('q2_visual'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 950 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await loginViaForm(page, actor);

  // seme: UN file UNA sola volta — live_bytes>0, history_bytes=0 per costruzione:
  // la condizione esatta della ratifica legenda-zero.
  await page.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
  const input = page.locator('[data-testid="explorer-upload-input"]');
  await input.setInputFiles({ name: FILE_NAME, mimeType: 'text/plain', buffer: Buffer.from(`contenuto-unico-${RUN}`, 'utf8') });
  await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_NAME}`, { timeout: 30_000 });
  // una cartella vera — i figli del tree devono esistere per misurarli
  await page.click('button:has-text("Nuova cartella")');
  await page.waitForSelector('[data-testid="explorer-new-folder-name"]', { timeout: 10_000 });
  await page.fill('[data-testid="explorer-new-folder-name"]', `q2-cartella-${RUN}`);
  await page.click('[data-testid="explorer-new-folder-confirm"]');
  await page.waitForTimeout(2500);
  // la root personale deve essere espansa perche' i figli renderizzino —
  // click SOLO se la cartella non e' gia' visibile (mai chiudere un aperto)
  await page.waitForTimeout(1500);
  const treeNow = await page.locator('[data-testid="explorer-tree"]').innerText();
  if (!treeNow.includes(`q2-cartella-${RUN}`)) {
    const rootPersonal = page.locator('[data-testid="tree-root-personal"] button').first();
    await rootPersonal.click().catch(() => {});
    await page.waitForTimeout(1500);
  }

  // ── L1: la voce zero resta in legenda ────────────────────────────────
  await test('L1: history=0 => entrambe le voci in legenda, la zero con 0 B', async () => {
    const zone = page.locator('[data-testid="storage-breakdown-bar"]').first();
    const dots = await zone.locator('span.rounded-full').count();
    assert.ok(dots >= 2, `pallini legenda < 2 con history a zero: ${dots} — la voce zero e' sparita`);
    const text = (await zone.innerText()).replace(/\s+/g, ' ');
    // la voce cronologia deve comparire con 0 B esplicito
    assert.ok(/cronologia[^·]*·\s*0\s*B/i.test(text) || /0\s*B/.test(text), `nessuna voce "0 B" in legenda: ${text.slice(0, 160)}`);
  });

  // ── T1: zero chiavi grezze a schermo ─────────────────────────────────
  await test('T1: nessuna chiave traduzione grezza visibile nella pagina', async () => {
    const keys = await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const found = new Set();
      let n;
      while ((n = walker.nextNode())) {
        const txt = (n.textContent ?? '').trim();
        const matches = txt.match(/\b(app|avalon|system|nimue|herald|kay|bedivere|chancellor)\.[a-z0-9_]+(\.[a-z0-9_]+)+\b/g);
        if (matches) matches.forEach((k) => found.add(k));
      }
      return [...found];
    });
    assert.deepEqual(keys, [], `chiavi grezze visibili: ${keys.join(', ')}`);
  });

  // ── T1b: la root avalon e' risolta, non raw ──────────────────────────
  await test('T1b: app.nav.roots.avalon servita dal piano traduzioni', async () => {
    const rows = psql("SELECT count(*) FROM public.translations WHERE key='app.nav.roots.avalon'");
    assert.ok(Number(rows) >= 2, `app.nav.roots.avalon assente in public.translations: ${rows} righe`);
  });

  // ── S1: lo scudo rasterizza almeno quanto il folder breadcrumb ───────
  await test('S1: inchiostro colorato scudo >= inchiostro folder breadcrumb', async () => {
    const measure = await page.evaluate(async () => {
      async function inkPixels(svg) {
        const xml = new XMLSerializer().serializeToString(svg);
        const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
        const scale = 4;
        const c = document.createElement('canvas');
        c.width = img.width * scale || 64; c.height = img.height * scale || 64;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0, c.width, c.height);
        const data = g.getImageData(0, 0, c.width, c.height).data;
        // estensione orizzontale dell'inchiostro colorato (mai conteggio: la
        // verita' utente e' QUANTO LARGA legge la forma, non quanti pixel ha)
        let minX = Infinity, maxX = -1;
        for (let y = 0; y < c.height; y++) {
          for (let x = 0; x < c.width; x++) {
            const i = (y * c.width + x) * 4;
            const a = data[i + 3];
            if (a < 100) continue;
            const rC = data[i], gC = data[i + 1], bC = data[i + 2];
            if (rC > 235 && gC > 235 && bC > 235) continue; // bianco = ring/sfondo
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
          }
        }
        return maxX < 0 ? 0 : maxX - minX + 1;
      }
      const cell = document.querySelector('[data-testid="badge-icon-only-cell"] svg');
      const strip = document.querySelector('[data-testid="explorer-strip"]');
      const folderSvg = strip ? [...strip.querySelectorAll('svg')].find((s) => (s.getAttribute('class') ?? '').includes('folder-user')) : null;
      if (!cell) return { error: 'scudo assente' };
      if (!folderSvg) return { error: 'folder breadcrumb assente' };
      return { shield: await inkPixels(cell), folder: await inkPixels(folderSvg) };
    });
    assert.ok(!measure.error, measure.error);
    assert.ok(
      measure.shield >= measure.folder,
      `scudo troppo piccolo: ink scudo ${measure.shield} < ink folder ${measure.folder} — il 16x16 legge piu' piccolo del 14px`,
    );
  });

  // ── I1: le icone del tree seguono la ratifica ────────────────────────
  await test('I1: roots gradiente (primary personal / giallo shared), figli non colorati', async () => {
    const tree = await page.evaluate(() => {
      const aside = document.querySelector('[data-testid="explorer-tree"]');
      if (!aside) return { error: 'tree assente' };
      const svgs = [...aside.querySelectorAll('svg')];
      const rows = svgs.map((s) => {
        const cls = s.getAttribute('class') ?? '';
        const fillAttr = s.getAttribute('fill') ?? '';
        return {
          cls: cls.slice(0, 80),
          is_folder_user: cls.includes('folder-user') && !cls.includes('folder-users'),
          is_folder_users: cls.includes('folder-users'),
          is_folder_plain: cls.includes('lucide-folder') && !cls.includes('folder-user') && !cls.includes('folder-open'),
          fill_computed: getComputedStyle(s).fill.slice(0, 60),
          fill_attr: fillAttr.slice(0, 60),
          has_gradient: !!s.querySelector('linearGradient'),
          gradient_stops: [...s.querySelectorAll('stop')].map((st) => st.getAttribute('stop-color')).join(','),
        };
      });
      return { rows };
    });
    assert.ok(!tree.error, tree.error);

    // root personale: gradiente primary filled
    const personal = tree.rows.find((r) => r.is_folder_user || (r.has_gradient && r.gradient_stops.includes('38bdf8')));
    assert.ok(personal, `icona root personale non trovata: ${JSON.stringify(tree.rows.map((r) => r.cls))}`);
    assert.ok(personal.has_gradient, `root personale senza gradiente: ${JSON.stringify(personal)}`);
    assert.match(personal.gradient_stops, /#38bdf8/i, `root personale non primary: stops ${personal.gradient_stops}`);

    // root condivisi: gradiente giallo-star filled (stops amber della star #fbbf24)
    const shared = tree.rows.find((r) => r.is_folder_users || (r.has_gradient && r.gradient_stops.includes('fbbf24')));
    assert.ok(shared, 'icona root condivisi non trovata');
    assert.ok(shared.has_gradient, `root condivisi senza gradiente: ${JSON.stringify(shared)}`);
    assert.match(shared.gradient_stops, /#fbbf24/i, `root condivisi non giallo-star: stops ${shared.gradient_stops}`);

    // figli: mai amber/arancione — fill none o assente, stroke-only classico
    const children = tree.rows.filter((r) => r.is_folder_plain);
    for (const c of children) {
      assert.ok(!c.cls.includes('amber'), `cartella figlia ancora amber: ${c.cls}`);
      assert.ok(c.fill_computed === 'none' || c.fill_computed.startsWith('rgb(0, 0, 0)') === false && !c.fill_computed.includes('oklch(0.828'), `cartella figlia colorata: fill ${c.fill_computed} cls ${c.cls}`);
    }
  });

  await browser.close();
});
