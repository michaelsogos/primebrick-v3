// spec-q5 — definitiva RED/GREEN batch dropzone Q5.
// Ratifiche utente verbatim 2026-12-28 notte:
//   1. z-index overlay dropzone SBAGLIATO: "si vedono in primo piano le sticky
//      cell" — la velatura deve stare IN PRIMO PIANO su tutto il contenuto
//      della tabella (sticky cell z-50, focus frame z-60, header z-70/80
//      misurati in entity-list-table/components/TableRow.svelte:123,222,
//      EntityListTableHeaderRow.svelte:63,68,193, EntityListTableTableView.svelte:250)
//   2. effetto vetro: lo sfondo dietro l'overlay deve essere SFOCATO con lo
//      stesso effetto glass delle toast sonner — meccanica misurata
//      app.css:940-957: backdrop-filter blur(8px)
// Verita' END-USER (misurate nel browser reale, drag sintetico con file):
//   Z1: durante il drag l'overlay e' in primo piano — z-index computato
//       strettamente maggiore di OGNI sticky/z-bearing element della tabella
//   Z2: l'overlay applica un backdrop-filter blur — l'utente vede il vetro
//   Z3: regressione — il bordo dashed primary e l'etichetta col nome cartella
//       restano (la velatura continua a dire DOVE atterrano i file)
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

test('spec-q5: dropzone overlay in primo piano + effetto vetro', { timeout: 300_000 }, async (t) => {
  const actor = await mintEphemeralAdminActor('q5_dropzone');
  await grantFieldsecurity(actor.username, ['access.avalon.*']);
  t.after(async () => {
    try { await destroyEphemeralActor('q5_dropzone'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 950 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await loginViaForm(page, actor);
  await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-listing"]', { timeout: 25_000 });

  // attiva il drag: dragenter sintetico con un DataTransfer che porta Files —
  // la meccanica misurata in ExplorerPage.svelte:440-444 (drag_depth += 1 se
  // dataTransfer.types include 'Files')
  await page.evaluate(() => {
    const listing = document.querySelector('[data-testid="explorer-listing"]');
    const dt = new DataTransfer();
    dt.items.add(new File(['x'], 'probe.txt', { type: 'text/plain' }));
    listing.dispatchEvent(new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: dt }));
  });
  await page.waitForSelector('[data-testid="explorer-drop-overlay"]', { timeout: 8_000 });

  // ── Z1: l'overlay e' in primo piano su TUTTO il contenuto tabella ────
  await test('Z1: z-index overlay maggiore di ogni sticky/z-bearing element della tabella', async () => {
    const probe = await page.evaluate(() => {
      const overlay = document.querySelector('[data-testid="explorer-drop-overlay"]');
      const listing = document.querySelector('[data-testid="explorer-listing"]');
      if (!overlay || !listing) return { error: 'overlay o listing assente' };
      const overlayZ = Number(getComputedStyle(overlay).zIndex) || 0;
      // censimento di TUTTI gli elementi dentro la listing con z-index numerico
      // computato — non solo quelli che mi aspetto: la verita' end-user e'
      // "niente dentro la tabella dipinge sopra la velatura"
      const bearing = [];
      for (const el of listing.querySelectorAll('*')) {
        if (el === overlay || overlay.contains(el)) continue;
        const cs = getComputedStyle(el);
        const z = Number(cs.zIndex);
        if (!Number.isNaN(z) && z > 0 && (cs.position !== 'static')) {
          bearing.push({ z, cls: (el.className?.baseVal ?? el.className ?? '').toString().slice(0, 60), pos: cs.position });
        }
      }
      bearing.sort((a, b) => b.z - a.z);
      return { overlayZ, top: bearing.slice(0, 5), maxZ: bearing.length ? bearing[0].z : 0 };
    });
    assert.ok(!probe.error, probe.error);
    assert.ok(
      probe.overlayZ > probe.maxZ,
      `overlay z=${probe.overlayZ} NON copre il contenuto: esiste z=${probe.maxZ} dentro la tabella (${JSON.stringify(probe.top)}) — le sticky cell restano in primo piano`,
    );
  });

  // ── Z2: effetto vetro — backdrop-filter blur computato ───────────────
  await test('Z2: overlay applica backdrop-filter blur (effetto vetro)', async () => {
    const probe = await page.evaluate(() => {
      const overlay = document.querySelector('[data-testid="explorer-drop-overlay"]');
      if (!overlay) return { error: 'overlay assente' };
      const cs = getComputedStyle(overlay);
      return { backdrop: cs.backdropFilter || cs.webkitBackdropFilter || 'none' };
    });
    assert.ok(!probe.error, probe.error);
    assert.ok(
      probe.backdrop.includes('blur('),
      `nessun blur computato (${probe.backdrop}) — lo sfondo resta leggibile, l'effetto vetro non c'e'`,
    );
  });

  // ── Z3: regressione — bordo dashed + etichetta destinazione ──────────
  await test('Z3: bordo dashed primary e label cartella restano', async () => {
    const probe = await page.evaluate(() => {
      const overlay = document.querySelector('[data-testid="explorer-drop-overlay"]');
      if (!overlay) return { error: 'overlay assente' };
      const cs = getComputedStyle(overlay);
      const label = overlay.querySelector('span');
      return {
        borderStyle: cs.borderStyle,
        borderWidth: cs.borderWidth,
        labelText: label?.textContent?.trim() ?? '',
      };
    });
    assert.ok(!probe.error, probe.error);
    assert.ok(probe.borderStyle.includes('dashed'), `bordo non dashed (${probe.borderStyle}) — la ratifica D5 regredisce`);
    assert.ok(probe.labelText.length > 3, 'etichetta destinazione assente — la velatura non dice piu\' DOVE atterrano i file');
  });

  // screenshot per la prova del 9 — lo stato drag attivo catturato com'e'
  await page.screenshot({ path: 'temp/q5-spec-drag-active.png' });
  await browser.close();
});
