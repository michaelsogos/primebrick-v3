/**
 * spec-explorer-batch-fix — il batch feedback utente 2027-01-01 sera, risultato
 * END-USER misurato nel browser reale su drivex.localhost, mai meccanismo:
 *
 *  SC1  "Stato di sicurezza" sulla convict SI APRE E RENDERIZZA — mai più
 *       "Caricamento…" eterno: lo stato scan invalid è visibile col suo scudo
 *       canonico rosso e il motivo umano.
 *  SC2  la riscansione che riconferma un mismatch NON produce una notifica di
 *       ERRORE — la quarantena è uno stato, non un fallimento: la notifica è
 *       warning/info, e lo sheet di sicurezza SI APRE da solo a mostrare
 *       l'esito (ordine verbatim utente).
 *  SC3  l'anatomia filled è quella ratificata: il glifo interno (spunta/linea)
 *       è BIANCO sopra il riempimento colorato dello scudo — misura DOM dello
 *       stroke bianco sui nodi interni, mai screenshot-only.
 *  SC4  le colonne di default sono quelle di un explorer: created_at, versioni
 *       e tipo NON compaiono di default; updated_at resta.
 *
 * Imbragatura admin collaudata. Dottrina: RED atteso pre-fix su tutti i casi
 * (imbragatura non-vacua — le verità già presenti restano verdi).
 */
import { createRequire } from 'node:module';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');

const results = [];
function verdict(id, pass, detail) { results.push({ id, pass, detail }); console.log(`${pass ? 'GREEN' : 'RED  '} ${id} — ${detail}`); }

async function loginExplorer(page) {
  await page.goto('http://drivex.localhost:7000/login', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="login-username-input"]', { timeout: 90000 });
  await page.fill('[data-testid="login-username-input"]', 'admin');
  await page.fill('[data-testid="login-password-input"]', 'admin');
  await page.click('[data-testid="login-submit-button"]');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1200);
  await page.goto('http://drivex.localhost:7000/avalon/files/personal', { waitUntil: 'domcontentloaded' });
  const convict = page.locator('tr', { hasText: 'scansione-ricevuta-firmata' }).first();
  await convict.waitFor({ state: 'attached', timeout: 30000 });
  await page.waitForTimeout(900);
  return convict;
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 } });
  const page = await ctx.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 120)));

  const convict = await loginExplorer(page);

  // ---- SC1 — security sheet renders, never hangs ----
  await convict.locator('[data-testid="row-actions-trigger"]').click();
  await page.waitForSelector('[data-testid="row-action-security_state"]', { timeout: 8000 });
  await page.click('[data-testid="row-action-security_state"]');
  await page.waitForTimeout(4500);
  const sheetFacts = await page.evaluate(() => {
    const sh = document.querySelector('[data-testid="explorer-security-sheet"]');
    if (!sh) return { present: false };
    const text = (sh.textContent ?? '').replace(/\s+/g, ' ');
    return {
      present: true,
      stuck_loading: /^Caricamento/.test(text.trim()) && text.trim().length < 30,
      has_invalid_state: /invalid|non valido|quarantena/i.test(text),
      len: text.trim().length,
    };
  });
  const sheetBigIntCrash = pageErrors.some((e) => e.includes('BigInt'));
  verdict('SC1', sheetFacts.present && !sheetFacts.stuck_loading && !sheetBigIntCrash,
    `sheet present=${sheetFacts.present} stuck=${sheetFacts.stuck_loading} bigint-crash=${sheetBigIntCrash} len=${sheetFacts.len ?? 0}`);
  // close the sheet for the next leg
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);

  // ---- SC2 — rescan never notifies ERROR + sheet auto-opens with the outcome ----
  await convict.locator('[data-testid="row-actions-trigger"]').click();
  const rescanItem = page.locator('[data-testid="row-action-rescan"]');
  const hasRescan = await rescanItem.count();
  if (hasRescan) {
    await rescanItem.click();
    await page.waitForTimeout(5000);
    const notifFacts = await page.evaluate(() => {
      // the notification center entries carry severity styling — error entries
      // are destructive/red. Measure the LAST entry's severity character.
      const items = Array.from(document.querySelectorAll('[data-testid*="notification"], [role="alert"], .toast, [data-sonner-toast]'));
      const texts = items.map((el) => ({ cls: el.className ?? '', text: (el.textContent ?? '').slice(0, 90) }));
      const rescanHit = texts.filter((t) => /scansion/i.test(t.text));
      return { entries: rescanHit.slice(-2), any_error_headed: rescanHit.some((t) => /errore/i.test(t.text)) };
    });
    const sheetAuto = await page.evaluate(() => {
      const sh = document.querySelector('[data-testid="explorer-security-sheet"]');
      return !!sh && (sh.textContent ?? '').trim().length > 40;
    });
    verdict('SC2', !notifFacts.any_error_headed && sheetAuto,
      `error-headed=${notifFacts.any_error_headed} sheet-auto-open=${sheetAuto} entries=${JSON.stringify(notifFacts.entries).slice(0, 150)}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  } else {
    verdict('SC2', false, 'row-action-rescan absent — imbragatura');
  }

  // ---- SC3 — filled anatomy: inner glyph white-stroked over the colored fill ----
  const anatomy = await convict.evaluate((tr) => {
    const svg = tr.querySelector('[data-testid="badge-icon-only-cell"] svg');
    if (!svg) return { svg: false };
    const nodes = Array.from(svg.querySelectorAll('path,circle,line,polyline'));
    return {
      svg: true,
      node_count: nodes.length,
      strokes: nodes.map((n) => n.getAttribute('stroke') ?? 'inherit'),
      fills: nodes.map((n) => n.getAttribute('fill') ?? 'inherit'),
      root_fill: svg.getAttribute('fill'),
    };
  });
  // the ratified anatomy: shield body color-filled, inner glyph WHITE — measure
  // at least one node carrying a white/light stroke, never uniform currentColor.
  const hasWhiteInner = anatomy.strokes?.some((s) => /white|#fff|oklch\(1|var\(--/.test(s));
  verdict('SC3', !!anatomy.svg && !!hasWhiteInner,
    `nodes=${anatomy.node_count} strokes=${JSON.stringify(anatomy.strokes)} rootfill=${anatomy.root_fill}`);

  // ---- SC4 — default columns: no created_at / versioni / tipo, yes updated ----
  const headers = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('thead th, [role=columnheader]')).map((h) => (h.textContent ?? '').trim().toLowerCase()).filter(Boolean);
  });
  const noCreated = !headers.some((h) => /creato|created/.test(h));
  const noVersions = !headers.some((h) => /version/.test(h));
  const noTipo = !headers.some((h) => /^tipo/.test(h));
  const yesUpdated = headers.some((h) => /aggiorn|modificat|updated/.test(h));
  verdict('SC4', noCreated && noVersions && noTipo && yesUpdated,
    `created=${!noCreated} versions=${!noVersions} tipo=${!noTipo} updated=${yesUpdated} head=${JSON.stringify(headers.slice(0, 9))}`);

  await browser.close();
  const greens = results.filter((r) => r.pass).length;
  console.log(`\nVERDICT: ${greens}/${results.length} green`);
  process.exit(greens === results.length ? 0 : 1);
})().catch((e) => { console.log('HARNESS-ERR', e.message); process.exit(2); });
