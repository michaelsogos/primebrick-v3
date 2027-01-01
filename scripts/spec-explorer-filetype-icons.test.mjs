/**
 * spec-explorer-filetype-icons — wave A icone rappresentative + ordinamento
 * sticky, ordini utente verbatim 2027-01-01 notte: "quelle icone che ti ho
 * trovato sono icone di merda, non sono rappresentative" + "la colonna icone
 * e' ovviamente sticky, non deselezionabile, come sicurezza — prima c'e'
 * sicurezza indice zero, poi l'icona indice uno e poi il nome indice due".
 * Le icone di riferimento sono quelle dell'export dialog (Bootstrap Icons
 * filetype — ExportDialog.svelte:8-9) — forme riempite rappresentative del
 * tipo reale, mai i contorni generici lucide. Risultato END-USER misurato
 * nel browser reale, mai meccanismo:
 *
 *  I1  ORDINE COLONNE — scudetto sicurezza, poi subito icona tipo, poi subito
 *      nome file: la catena badge-badge-testo in ogni riga.
 *  I2  ICONE RAPPRESENTATIVE — l'icona tipo e' una forma RIEMPITA (l'anatomia
 *      bootstrap: fill=currentColor, zero stroke). L'anatomia lucide a
 *      contorno (fill=none stroke) e' morta nella colonna tipo.
 *  I3  NON-DESELEZIONABILE — nello sheet colonne la riga Tipo non porta un
 *      toggle abilitato (come sicurezza e nome).
 *  I4  GRANULARITA' — hover sull'icona tipo della convict porta un nome
 *      umano, mai la chiave grezza avalon.files.*.
 *
 * Imbragatura admin collaudata (spec-explorer-uom-filetype).
 */
import { createRequire } from 'node:module';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');

const results = [];
function verdict(id, pass, detail) { results.push({ id, pass, detail }); console.log((pass ? 'GREEN' : 'RED  ') + ' ' + id + ' — ' + detail); }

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
  await page.waitForTimeout(1500);
  return convict;
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 } });
  const page = await ctx.newPage();
  const convict = await loginExplorer(page);

  // ---- I1 — chain: two adjacent badge cells followed by the name text cell ----
  const orderFacts = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('tr')].filter((r) => r.querySelector('td'));
    if (rows.length === 0) return { rows: 0 };
    let chainOk = 0;
    let detail = null;
    for (const r of rows) {
      const cs = [...r.querySelectorAll('td')];
      const isBadge = (c) => !!c && !!c.querySelector('[data-testid="badge-icon-only-cell"]');
      let ok = false;
      for (let i = 0; i + 2 < cs.length; i++) {
        if (isBadge(cs[i]) && isBadge(cs[i + 1]) && (cs[i + 2].textContent ?? '').trim().length > 3) { ok = true; break; }
      }
      if (ok) chainOk++;
      if (!detail) detail = cs.slice(0, 6).map((c, i) => ({ i, b: isBadge(c), t: (c.textContent ?? '').trim().length }));
    }
    return { rows: rows.length, chainOk, detail };
  });
  verdict('I1', orderFacts.rows > 0 && orderFacts.chainOk >= orderFacts.rows - 1,
    'rows=' + orderFacts.rows + ' chain-ok=' + orderFacts.chainOk + ' detail=' + JSON.stringify(orderFacts.detail));

  // ---- I2 — representative filled icons, zero lucide-stroke in type cell ----
  const iconFacts = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('tr')].filter((r) => r.querySelector('td'));
    const facts = [];
    for (const r of rows.slice(0, 12)) {
      const cs = [...r.querySelectorAll('td')];
      // the type cell = the SECOND badge-bearing cell in the chain
      const badgeCells = cs.filter((c) => c.querySelector('[data-testid="badge-icon-only-cell"]'));
      const typeCell = badgeCells[1] ?? null;
      if (!typeCell) continue;
      const svg = typeCell.querySelector('svg');
      if (!svg) { facts.push({ kind: 'no-svg' }); continue; }
      const fill = svg.getAttribute('fill');
      const stroke = svg.getAttribute('stroke');
      facts.push({ fill, stroke });
    }
    const lucideStroke = facts.filter((f) => f.fill === 'none' || ((f.stroke ?? '').length > 0)).length;
    const filled = facts.filter((f) => (f.fill ?? '').length > 0 && f.fill !== 'none').length;
    return { total: facts.length, lucideStroke, filled, sample: facts[0], nosvg: facts.filter((f) => f.kind === 'no-svg').length };
  });
  verdict('I2', iconFacts.total > 0 && iconFacts.lucideStroke === 0 && iconFacts.filled > 0,
    'cells=' + iconFacts.total + ' filled=' + iconFacts.filled + ' lucide-stroke-residue=' + iconFacts.lucideStroke + ' nosvg=' + iconFacts.nosvg + ' sample=' + JSON.stringify(iconFacts.sample));

  // ---- I3 — non-deselectable: in the columns sheet the Tipo row carries no enabled toggle ----
  let pickerFacts = { found: false };
  try {
    const btn = page.locator('[data-testid="elt-toolbar-column-selector"]').first();
    if (await btn.count() > 0) {
      await btn.click();
      await page.waitForTimeout(1000);
      pickerFacts = await page.evaluate(() => {
        const all = [...document.querySelectorAll('label, li, [role="menuitem"], [role="checkbox"], div')];
        const tipoRows = all.filter((el) => {
          const t = (el.textContent ?? '').trim().toLowerCase();
          return t === 'tipo';
        });
        const tipoRow = tipoRows[0] ?? null;
        let toggleState = 'absent';
        if (tipoRow) {
          const container = tipoRow.closest('label,li,div') ?? tipoRow;
          const cb = container.querySelector('input[type="checkbox"], [role="checkbox"], [role="switch"]') ?? tipoRow.querySelector('input,[role="checkbox"],[role="switch"]');
          if (!cb) toggleState = 'no-toggle';
          else if (cb.disabled || cb.getAttribute('aria-disabled') === 'true' || cb.hasAttribute('data-disabled') || (cb.dataset && cb.dataset.disabled !== undefined)) toggleState = 'disabled';
          else toggleState = 'ENABLED';
        }
        return { found: true, tipoPresent: !!tipoRow, toggleState };
      });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
  } catch (e) { pickerFacts = { found: false, error: String(e).slice(0, 60) }; }
  verdict('I3', pickerFacts.found === true && pickerFacts.toggleState !== 'ENABLED',
    'found=' + pickerFacts.found + ' tipo-present=' + pickerFacts.tipoPresent + ' toggle=' + pickerFacts.toggleState + ' err=' + (pickerFacts.error ?? ''));

  // ---- I4 — granularity: convict type tooltip carries a human name, never raw keys ----
  const iconCells = convict.locator('[data-testid="badge-icon-only-cell"]');
  const cellCount = await iconCells.count();
  let tooltipText = '';
  try {
    const typeIcon = iconCells.nth(cellCount - 1);
    await typeIcon.scrollIntoViewIfNeeded().catch(() => {});
    await typeIcon.hover({ force: true }).catch(() => {});
    await page.waitForTimeout(1400);
    tooltipText = await page.evaluate(() => {
      const tip = document.querySelector('[data-testid="badge-icon-tooltip"]');
      return (tip?.textContent ?? '').trim();
    });
  } catch (e) { tooltipText = 'hover-failed: ' + String(e).slice(0, 80); }
  const granPassed = tooltipText.length > 2 && !/avalon\.files\./.test(tooltipText);
  verdict('I4', granPassed, 'cells=' + cellCount + ' tooltip="' + tooltipText.slice(0, 140) + '"');

  await browser.close();
  const reds = results.filter((r) => !r.pass).length;
  console.log('');
  console.log((results.length - reds) + '/' + results.length + ' GREEN — ' + reds + ' RED');
  process.exit(reds > 0 ? 1 : 0);
})().catch((e) => { console.error('HARNESS-FAIL', e); process.exit(2); });
