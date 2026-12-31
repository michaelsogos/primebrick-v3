// spec-q6 — definitiva RED/GREEN legenda collassabile.
// Ratifica utente verbatim 2026-12-28 notte: "Opzione B" — la legenda della
// quota sparisce dietro un piccolo toggle; click la espande in place;
// occupazione zero a riposo, raggiungibile sempre con un click.
// Verita' END-USER (browser reale, byte veri seedati):
//   L1: a riposo (fresh load) la legenda NON occupa — nessuna voce
//       "correnti/versioni" visibile nella zona quota, la strip e' bassa
//   L2: UN click sul toggle espande in place — entrambe le voci appaiono
//       coi byte veri, il resto dell'anatomia (testo/barra/percentuale) immutato
//   L3: un secondo click ricollassa — le voci spariscono di nuovo
//   L4: il toggle esiste ed e' raggiungibile: button con aria-label TRADOTTA
//       (mai la chiave grezza) — copy tone-of-voice
//   L5: regressione — a riposo testo usato + percentuale + barra restano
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
const RUN = Date.now().toString().slice(-6);
const FILE_NAME = `q6-legend-${RUN}.txt`;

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

test('spec-q6: legenda quota collassabile dietro toggle', { timeout: 300_000 }, async (t) => {
  const actor = await mintEphemeralAdminActor('q6_legend');
  await grantFieldsecurity(actor.username, ['access.avalon.*']);
  t.after(async () => {
    try { await destroyEphemeralActor('q6_legend'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 950 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  await loginViaForm(page, actor);
  await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
  await page.waitForSelector('[data-testid="storage-breakdown-bar"]', { timeout: 15_000 });

  // byte veri — la legenda espansa deve mostrare numeri onesti
  const input = page.locator('[data-testid="explorer-upload-input"]');
  await input.setInputFiles({ name: FILE_NAME, mimeType: 'text/plain', buffer: Buffer.from(`contenuto-unico-${RUN}`, 'utf8') });
  await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_NAME}`, { timeout: 30_000 });
  await page.waitForTimeout(1500);

  const legendProbe = () => page.evaluate(() => {
    const zone = document.querySelector('[data-testid="explorer-quota"]');
    if (!zone) return { error: 'zona quota assente' };
    const text = zone.textContent ?? '';
    return {
      hasCurrent: /correnti|current/i.test(text),
      hasHistory: /cronologia|history/i.test(text),
      zoneHeight: zone.getBoundingClientRect().height,
      text: text.slice(0, 200),
    };
  });

  // ── L1: a riposo la legenda NON occupa ───────────────────────────────
  let restHeight = 0;
  await test('L1: a riposo nessuna voce legenda visibile nella zona quota', async () => {
    const probe = await legendProbe();
    assert.ok(!probe.error, probe.error);
    restHeight = probe.zoneHeight;
    assert.ok(!probe.hasCurrent && !probe.hasHistory,
      `a riposo la legenda e' ancora visibile — occupazione non zero: ${probe.text}`);
  });

  // ── L4: il toggle esiste con aria-label tradotta ─────────────────────
  await test('L4: toggle presente, aria-label tradotta mai chiave grezza', async () => {
    const probe = await page.evaluate(() => {
      const zone = document.querySelector('[data-testid="explorer-quota"]');
      if (!zone) return { error: 'zona quota assente' };
      const btn = zone.querySelector('button[aria-label]');
      if (!btn) return { error: 'toggle assente — nessun button con aria-label nella zona quota' };
      return { aria: btn.getAttribute('aria-label') ?? '', testid: btn.getAttribute('data-testid') ?? '' };
    });
    assert.ok(!probe.error, probe.error);
    assert.ok(!probe.aria.includes('avalon.'), `aria-label e' la chiave grezza (${probe.aria}) — traduzione mancante`);
    assert.ok(probe.aria.length > 8, `aria-label troppo corta o vuota (${probe.aria})`);
  });

  // ── L2: un click espande in place con i byte veri ────────────────────
  await test('L2: un click espande — entrambe le voci coi byte, anatomia immutata', async () => {
    const toggled = await page.evaluate(() => {
      const zone = document.querySelector('[data-testid="explorer-quota"]');
      const btn = zone?.querySelector('button[aria-label]');
      if (!btn) return false;
      btn.click();
      return true;
    });
    assert.ok(toggled, 'toggle non cliccabile — assente');
    await page.waitForTimeout(600);
    const probe = await legendProbe();
    assert.ok(probe.hasCurrent, `dopo il click la voce correnti manca: ${probe.text}`);
    assert.ok(probe.hasHistory, `dopo il click la voce cronologia manca: ${probe.text}`);
    assert.ok(probe.zoneHeight > restHeight, `espansione non in place — altezza invariata (${probe.zoneHeight} vs ${restHeight})`);
    // anatomia intatta: testo usato, percentuale, barra
    const anatomy = await page.evaluate(() => {
      const zone = document.querySelector('[data-testid="explorer-quota"]');
      const bar = document.querySelector('[data-testid="storage-breakdown-bar"]');
      const text = zone?.textContent ?? '';
      return { hasBar: !!bar, hasPct: /%/.test(text), hasDi: /di|of/.test(text) };
    });
    assert.ok(anatomy.hasBar && anatomy.hasPct && anatomy.hasDi, 'anatomia base regredita dopo espansione');
  });

  // ── L3: secondo click ricollassa ─────────────────────────────────────
  await test('L3: secondo click ricollassa a occupazione zero', async () => {
    await page.evaluate(() => {
      const zone = document.querySelector('[data-testid="explorer-quota"]');
      zone?.querySelector('button[aria-label]')?.click();
    });
    await page.waitForTimeout(600);
    const probe = await legendProbe();
    assert.ok(!probe.hasCurrent && !probe.hasHistory, `dopo il secondo click la legenda e ancora visibile: ${probe.text}`);
  });

  // ── L6: il toggle sta a SINISTRA, prima del testo usato (ratifica Q6b) ──
  await test('L6: toggle prima del testo usato, nel lato sinistro della riga', async () => {
    const probe = await page.evaluate(() => {
      const zone = document.querySelector('[data-testid="explorer-quota"]');
      const btn = zone?.querySelector('button[aria-label]');
      if (!zone || !btn) return { error: 'zona o toggle assente' };
      // Q8 shape-independent: il chevron e' l'svg dentro il toggle, il testo
      // della misura si trova ovunque nel DOM della zona (dentro il bottone
      // nella forma Q8 — la sonda precedente misurava solo i text-node figli
      // DIRETTI del wrapper e si rompeva sulla nuova geometria senza che la
      // verita' end-user cambiasse: adattamento strumentale ledgered).
      const svg = btn.querySelector('svg');
      const btnX = (svg ?? btn).getBoundingClientRect().x;
      let textX = null;
      const walker = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (/\d.*\b(di|of)\b/.test(n.textContent) && n.textContent.trim().length > 4) {
          const range = document.createRange();
          range.selectNodeContents(n);
          textX = range.getBoundingClientRect().x;
          break;
        }
      }
      return { btnX, textX };
    });
    assert.ok(!probe.error, probe.error);
    assert.ok(probe.textX !== null, 'testo usato non trovato nella riga del toggle');
    assert.ok(
      probe.btnX < probe.textX,
      `il toggle (x=${probe.btnX.toFixed(0)}) NON precede il testo usato (x=${probe.textX.toFixed(0)}) — la ratifica e' toggle a sinistra prima del testo`,
    );
  });

  // ── Q8: anche il testo di misura e' cliccabile per togglare (ratifica 2026-12-28 sera) ──
  await test('Q8: click sul testo "usati di quota" espande e ricollassa come il chevron', async () => {
    // a questo punto della spec la legenda e' collassata (L3 l'ha richiusa)
    const coords = await page.evaluate(() => {
      const zone = document.querySelector('[data-testid="explorer-quota"]');
      if (!zone) return null;
      // il nodo testo della misura — shape-independent: lo misuro ovunque viva
      // nel DOM, poi il click cade sulle sue coordinate reali. La verita'
      // end-user e' il click sul testo, mai la presenza di un testid.
      const walker = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (/\d.*\b(di|of)\b/.test(n.textContent) && n.textContent.trim().length > 4) {
          const range = document.createRange();
          range.selectNodeContents(n);
          const r = range.getBoundingClientRect();
          if (r.width > 0) return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        }
      }
      return null;
    });
    assert.ok(coords, 'testo usato non trovato nella zona quota');
    await page.mouse.click(coords.x, coords.y);
    await page.waitForTimeout(600);
    let probe = await legendProbe();
    assert.ok(probe.hasCurrent && probe.hasHistory, `click sul testo NON espande la legenda: ${probe.text}`);
    await page.mouse.click(coords.x, coords.y);
    await page.waitForTimeout(600);
    probe = await legendProbe();
    assert.ok(!probe.hasCurrent && !probe.hasHistory, `secondo click sul testo NON ricollassa: ${probe.text}`);
  });

  // ── L5: regressione a riposo — testo+percentuale+barra sempre li' ────
  await test('L5: a riposo anatomia base intatta', async () => {
    const anatomy = await page.evaluate(() => {
      const zone = document.querySelector('[data-testid="explorer-quota"]');
      const bar = document.querySelector('[data-testid="storage-breakdown-bar"]');
      const text = zone?.textContent ?? '';
      return { hasBar: !!bar, hasPct: /%/.test(text), hasDi: /di|of/.test(text) };
    });
    assert.ok(anatomy.hasBar, 'barra assente a riposo');
    assert.ok(anatomy.hasPct, 'percentuale assente a riposo');
    assert.ok(anatomy.hasDi, 'testo "usati di quota" assente a riposo');
  });

  // ── U1: zero InvalidStateError value/file-input nel flusso upload (Q7) ──
  await test('U1: il flusso upload non produce pageerror value su input file', async () => {
    await page.waitForTimeout(1500);
    const hits = pageErrors.filter((e) => e.includes('HTMLInputElement') || e.includes('InvalidStateError'));
    assert.equal(hits.length, 0,
      `pageerror nel flusso upload: ${hits[0]?.slice(0, 200)} — il binding value su input file riscrive il fakepath (Q7)`);
  });

  await page.screenshot({ path: 'temp/q6-spec-final.png' });
  await browser.close();
});
