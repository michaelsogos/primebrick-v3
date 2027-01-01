// spec-convict-row-arc — definitiva RED/GREEN per la wave convict-row-arc.
// Codifica il risultato END-USER come lo vede l'utente nel browser reale
// attraverso l'edge (drivex.localhost), mai il meccanismo:
//
//   SC1: la riga convict porta l'ICONA di fail nella colonna scudetto —
//        un svg dentro la cella badge icon-only, mai il trattino "-"
//   SC2: l'icona scudetto NON è dimmed — la riga convict si legge disabilitata
//        ma lo scudo rosso grida il perché, piena intensità
//   SC3: anche una riga pulita porta la sua icona di stato (shield-check) —
//        il valore security arriva per TUTTE le righe, non solo le convict
//   SC4: lo span inline del motivo è MORTO — zero row-invalid-reason nel DOM,
//        il testo rosso sotto il nome non esiste più
//   SC5: hover sullo scudo della convict → tooltip visibile che porta il
//        motivo umano nella lingua dell'utente ("MIME"/"non corrispondente")
//   SC6: il tooltip porta il dettaglio interpolato — "testo semplice"/"PDF",
//        mai placeholder letterali {claimed}/{detected}
//
// Harness: login admin reale attraverso l'edge, explorer personale, la riga
// convict demo scansione-ricevuta-firmata.pdf seedata dalla wave format-
// validation. Zero fixture, zero mock — lo stack reale.
// Exit 1 = RED, 0 = GREEN.

import { createRequire } from 'node:module';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');

const EDGE = 'http://drivex.localhost:7000';
let failures = 0;
const check = (label, ok, detail) => {
  console.log(`${ok ? 'ok' : 'FAIL'} ${label}${ok ? '' : ' — ' + detail}`);
  if (!ok) failures++;
};

let browser;
try {
  browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1500, height: 950 }, locale: 'it-IT' })).newPage();
  await page.goto(`${EDGE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="login-username-input"]', { timeout: 90000 });
  await page.fill('[data-testid="login-username-input"]', 'admin');
  await page.fill('[data-testid="login-password-input"]', 'admin');
  await page.click('[data-testid="login-submit-button"]');
  // the session lands when the url leaves /login — waiting on the input
  // detaching races the SPA transition and can silently never fire
  await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1200);
  await page.goto(`${EDGE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  // rows arrive async — wait for the convict row itself, never a fixed timer
  const convict = page.locator('tr', { hasText: 'scansione-ricevuta-firmata' }).first();
  await convict.waitFor({ state: 'attached', timeout: 30000 });
  await page.waitForTimeout(1500);

  // ---- SC1/SC2/SC4 on the convict row ----
  const convictFacts = await convict.evaluate((tr) => {
    const tds = Array.from(tr.querySelectorAll('td'));
    // the security column is the FIRST narrow cell after the checkbox cell
    const secCell = tds[1];
    const badgeCell = secCell?.querySelector('[data-testid="badge-icon-only-cell"]');
    const svg = badgeCell?.querySelector('svg') ?? secCell?.querySelector('svg');
    return {
      has_badge_icon_cell: !!badgeCell,
      has_svg: !!svg,
      sec_html: (secCell?.innerHTML ?? '').replace(/\s+/g, ' ').slice(0, 260),
      icon_dimmed: !!(badgeCell?.closest('.text-muted-foreground\\/50') || (badgeCell?.parentElement?.className ?? '').includes('muted-foreground/50')),
      wrapper_classes: badgeCell?.parentElement?.className ?? badgeCell?.className ?? '',
      inline_reason_count: tr.querySelectorAll('[data-testid="row-invalid-reason"]').length,
      cell_text: (secCell?.textContent ?? '').trim(),
    };
  });
  check('SC1 convict — icona svg nella cella scudetto (badge icon-only)', convictFacts.has_svg, `svg assente — cella: "${convictFacts.cell_text}" html: ${convictFacts.sec_html.slice(0, 120)}`);
  check('SC2 convict — icona NON dimmed (piena intensità nel mare muto)', convictFacts.has_svg && !convictFacts.icon_dimmed, `wrapper: ${convictFacts.wrapper_classes}`);
  check('SC4 convict — zero span inline del motivo nella riga', convictFacts.inline_reason_count === 0, `${convictFacts.inline_reason_count} span row-invalid-reason ancora presenti`);

  // ---- SC3 clean row icon ----
  const clean = page.locator('tr', { hasText: 'whitepaper-architettura' }).first();
  const cleanFacts = await clean.evaluate((tr) => {
    const tds = Array.from(tr.querySelectorAll('td'));
    const secCell = tds[1];
    return { has_svg: !!secCell?.querySelector('svg'), text: (secCell?.textContent ?? '').trim() };
  }).catch(() => ({ has_svg: false, text: 'row-not-found' }));
  check('SC3 clean — anche la riga pulita porta la sua icona di stato', cleanFacts.has_svg, `svg assente — cella: "${cleanFacts.text}"`);

  // ---- SC5/SC6 tooltip on hover ----
  let tooltipText = '';
  const badgeInConvict = convict.locator('[data-testid="badge-icon-only-cell"]').first();
  if (await badgeInConvict.count()) {
    await badgeInConvict.hover({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1200);
    // bits-ui tooltip content renders in a portal — search document-wide
    tooltipText = await page.evaluate(() => {
      const tips = Array.from(document.querySelectorAll('[data-tooltip-content], [role="tooltip"], .bits-tooltip-content, [data-bits-tooltip-content]'));
      return tips.map((el) => el.textContent?.trim() ?? '').filter(Boolean).join(' | ');
    });
    if (!tooltipText) {
      // fallback: any newly visible floating element carrying the reason vocabulary
      tooltipText = await page.evaluate(() => {
        const all = Array.from(document.querySelectorAll('body > div [class*="tooltip"], body > [class*="tooltip"]'));
        return all.map((el) => el.textContent?.trim() ?? '').filter(Boolean).join(' | ');
      });
    }
  }
  check('SC5 convict — hover scudo → tooltip col motivo umano', /mime|non corrispondente|formato/i.test(tooltipText), `tooltip: "${tooltipText.slice(0, 140)}"`);
  check('SC6 tooltip — dettaglio interpolato, zero placeholder letterali',
    tooltipText.length > 0 && !tooltipText.includes('{claimed}') && !tooltipText.includes('{detected}') && /testo semplice|PDF/i.test(tooltipText),
    `tooltip: "${tooltipText.slice(0, 140)}"`);

  await browser.close();
  browser = null;
} finally {
  if (browser) await browser.close().catch(() => {});
}

console.log(failures ? `\n${failures} FAIL — RED` : '\nGREEN — convict row arc verde');
process.exit(failures ? 1 : 0);
