// spec-q4 — definitiva RED/GREEN batch visivo Q4.
// Ratifiche utente verbatim 2026-12-28 notte:
//   1. REVERT bordo: "rimettiamo il bordo verticale — era una prova, e' meglio con"
//   2. shadow person folder-users: deve leggersi come persona — la falce aperta
//      riempita era illeggibile; costruzione corretta = persona intera dietro,
//      coperta dalla fronte (layering), mai fill di path aperto
//   3. breadcrumb al TOP della strip, mai verticalmente centrata
// Verita' END-USER:
//   B2: la linea del separatore split e' DI NUOVO visibile a riposo
//   I4: lo shadow posteriore e' una persona intera riempita (cerchio testa +
//       cupola spalle chiusi nel tono chiaro) disegnata PRIMA della fronte
//   V1: la breadcrumb sta al top della strip — il suo bordo superiore coincide
//       col bordo superiore della zona contenuto strip (tolleranza 8px)
// Exit 1 = RED, 0 = GREEN.

process.env.VAULT_PROBE_CONTAINER ??= 'avalon-drivex';

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mintEphemeralAdminActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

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

test('spec-q4: bordo ripristinato + shadow persona + breadcrumb top', { timeout: 300_000 }, async (t) => {
  const actor = await mintEphemeralAdminActor('q4_visual');
  await grantFieldsecurity(actor.username, ['access.avalon.*']);
  t.after(async () => {
    try { await destroyEphemeralActor('q4_visual'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 950 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await loginViaForm(page, actor);
  await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
  await page.waitForSelector('[data-testid="storage-breakdown-bar"]', { timeout: 15_000 });

  // ── B2: la linea del separatore e' tornata visibile ─────────────────
  await test('B2: linea separatore visibile a riposo (revert della prova)', async () => {
    const probe = await page.evaluate(() => {
      const sep = document.querySelector('[data-testid="split-pane-handle-0"]');
      if (!sep) return { error: 'separatore assente' };
      const line = sep.firstElementChild;
      if (!line) return { error: 'linea interna assente' };
      return { bg: getComputedStyle(line).backgroundColor };
    });
    assert.ok(!probe.error, probe.error);
    const invisible = probe.bg === 'rgba(0, 0, 0, 0)' || probe.bg === 'transparent';
    assert.ok(!invisible, `la linea e' ancora nascosta (${probe.bg}) — il revert non e' avvenuto`);
  });

  // ── I4: lo shadow posteriore e' una persona intera dietro la fronte ──
  await test('I4: shadow = persona intera riempita tono chiaro, prima della fronte in document order', async () => {
    const probe = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="tree-root-shared"]');
      if (!root) return { error: 'root shared assente' };
      const icon = [...root.querySelectorAll('svg')].find((s) => s.querySelector('linearGradient'));
      if (!icon) return { error: 'icona gradiente assente' };
      const shapes = [...icon.querySelectorAll('path, circle')].map((el) => ({
        tag: el.tagName.toLowerCase(),
        fill: el.getAttribute('fill') ?? '',
        d: el.getAttribute('d') ?? '',
        cx: el.getAttribute('cx'), cy: el.getAttribute('cy'),
      }));
      return { shapes };
    });
    assert.ok(!probe.error, probe.error);
    // la costruzione a layering: testa posteriore piena + cupola posteriore piena
    const rearHead = probe.shapes.find((s) => s.tag === 'circle' && Number(s.cx) >= 16 && s.fill !== '' && s.fill !== 'none');
    assert.ok(rearHead, `testa shadow piena assente — shapes: ${JSON.stringify(probe.shapes.map((s) => [s.tag, s.cx, s.fill.slice(0, 20)]))}`);
    const rearDome = probe.shapes.find((s) => s.tag === 'path' && s.d.startsWith('M22 22a4') && s.fill !== '' && s.fill !== 'none');
    assert.ok(rearDome, 'cupola shadow piena assente — lo shadow non risulta una persona intera riempita');
    // document order: entrambe PRIMA delle forme della fronte (testa cx13)
    const idxRearHead = probe.shapes.indexOf(rearHead);
    const idxRearDome = probe.shapes.indexOf(rearDome);
    const idxFrontHead = probe.shapes.findIndex((s) => s.tag === 'circle' && Number(s.cx) === 13);
    assert.ok(idxFrontHead > idxRearHead && idxFrontHead > idxRearDome, 'lo shadow deve essere disegnato PRIMA della fronte (layering) — altrimenti copre lui');
    // il vecchio path aperto riempito NON deve piu' esistere come fill
    const openSliver = probe.shapes.find((s) => s.d.startsWith('M22 22A4') && s.fill !== '' && s.fill !== 'none');
    assert.ok(!openSliver, 'il path aperto a falce riempito esiste ancora — la causa geometrica non rimossa');
  });

  // ── V1: breadcrumb al top della strip ────────────────────────────────
  await test('V1: breadcrumb allineata al top, non centrata', async () => {
    const probe = await page.evaluate(() => {
      const strip = document.querySelector('[data-testid="explorer-strip"]');
      const crumb = document.querySelector('[data-testid="explorer-breadcrumb"]');
      if (!strip || !crumb) return { error: 'strip o breadcrumb assente' };
      const sr = strip.getBoundingClientRect();
      const cr = crumb.getBoundingClientRect();
      return { stripTop: sr.top, stripH: sr.height, crumbTop: cr.top, crumbH: cr.height, delta: cr.top - sr.top };
    });
    assert.ok(!probe.error, probe.error);
    assert.ok(
      probe.delta <= 8,
      `breadcrumb non al top: dista ${probe.delta.toFixed(1)}px dal bordo superiore della strip (altezza strip ${probe.stripH.toFixed(0)}px, breadcrumb ${probe.crumbH.toFixed(0)}px) — risulta centrata`,
    );
  });

  await browser.close();
});
