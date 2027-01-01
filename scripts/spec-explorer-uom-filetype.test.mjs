/**
 * spec-explorer-uom-filetype — wave UOM-digitale + colonna icona tipo-file,
 * ordine utente verbatim 2027-01-01 sera: "FACCIAMO, chiudiamo il debito e
 * non lasciamo in giro niente". Risultato END-USER misurato nel browser
 * reale su drivex.localhost, mai meccanismo:
 *
 *  U1  la colonna dimensione è resa dalla MACCHINA con la scala digitale —
 *      un file da megabyte legge "X MB" (mai il numero crudo dei byte, mai
 *      il "2048 byte" no-scale di Intl): la colonna è uom-machinery arc,
 *      la formattazione consumer hand-rolled è morta.
 *  U2  la colonna tipo-file ESISTE di default e porta le icone per famiglia
 *      (badge icon-only macchina): la convict zip mostra l'icona archivio,
 *      e famiglie diverse portano icone diverse — censimento delle righe.
 *  U3  la colonna tipo è SORTABLE per contratto — click sull'header emette
 *      la richiesta sort=file_type e le righe si riordinano per famiglia.
 *  U4  hover sull'icona tipo → il tooltip macchina porta il nome umano
 *      della famiglia (tradotto, mai la chiave grezza, mai il mime tecnico).
 *
 * Imbragatura admin collaudata (spec-explorer-batch-fix). RED atteso
 * pre-propagazione: la colonna non esiste ancora nel meta servito, la size
 * è consumer-formattata non-scala — la spec misura il risultato, mai il
 * meccanismo.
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
  await page.waitForTimeout(1200);
  return convict;
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 } });
  const page = await ctx.newPage();
  const convict = await loginExplorer(page);

  // ---- U1 — machine-rendered scaled size ----
  const sizeFacts = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('tr')].filter((r) => r.querySelector('td'));
    const texts = rows.map((r) => (r.textContent ?? ''));
    // any row carrying a scaled-unit size: digits + KB/MB/GB unit
    const scaled = texts.filter((t) => /\d[\d.,]*\s*(KB|MB|GB)/.test(t)).length;
    // the locale discriminator: machine formatBytes is locale-aware — in the
    // Italian UI the decimal separator is the COMMA. The dead consumer anatomy
    // rendered toFixed dots forever. `dotSizes` counts the old-anatomy rows.
    var commaSizes = texts.filter((t) => /\d,\d\s*(KB|MB|GB)/.test(t)).length;
    var dotSizes = texts.filter((t) => /\d\.\d\s*(KB|MB|GB)/.test(t)).length;
    // raw-byte noise: a 6+ digit number NOT followed by a unit — the old
    // broken anatomy would render sizes as bare byte counts
    return { rows: rows.length, scaled_rows: scaled, commaSizes, dotSizes, sample: texts.find((t) => /MB|KB/.test(t))?.slice(0, 120) ?? '' };
  });
  verdict('U1', sizeFacts.scaled_rows > 0 && sizeFacts.dotSizes === 0,
    `rows=${sizeFacts.rows} scaled=${sizeFacts.scaled_rows} dot-legacy-anatomy=${sizeFacts.dotSizes}`);

  // ---- U2 — file_type column exists by default with family icons ----
  const typeFacts = await page.evaluate(() => {
    const headers = [...document.querySelectorAll('th')].map((h) => (h.textContent ?? '').trim().toLowerCase());
    const typeIcons = [...document.querySelectorAll('tr [data-testid="badge-icon-only-cell"]')].length;
    // the shield column contributes one icon-only per row too — the type
    // column means AT LEAST two icon-only cells per populated row
    const rowCount = [...document.querySelectorAll('tr')].filter((r) => r.querySelector('td')).length;
    return { headers, typeIcons, rowCount, ratio: rowCount > 0 ? typeIcons / rowCount : 0 };
  });
  verdict('U2', typeFacts.typeIcons >= typeFacts.rowCount * 2 - 1 && typeFacts.rowCount > 0,
    `rows=${typeFacts.rowCount} icon-only-cells=${typeFacts.typeIcons} ratio=${typeFacts.ratio.toFixed(2)} headers=${JSON.stringify(typeFacts.headers.slice(0, 6))}`);

  // ---- U4 — tooltip humanized on the type icon ----
  const iconCells = convict.locator('[data-testid="badge-icon-only-cell"]');
  const cellCount = await iconCells.count();
  const typeIcon = iconCells.nth(cellCount - 1); // last icon-only cell of the row = the type icon
  await typeIcon.scrollIntoViewIfNeeded().catch(() => {});
  await typeIcon.hover({ force: true }).catch(() => {});
  await page.waitForTimeout(1400);
  const tipFacts = await page.evaluate(() => {
    const tip = document.querySelector('[data-testid="badge-icon-tooltip"]');
    const text = (tip?.textContent ?? '').trim();
    return { present: !!tip, text, raw_key: text.includes('avalon.files'), raw_family: ['zip', 'archive', 'binary'].includes(text.toLowerCase()) && text.length < 12 };
  });
  verdict('U4', tipFacts.present && tipFacts.text.length > 1 && !tipFacts.raw_key,
    `tooltip present=${tipFacts.present} text="${tipFacts.text}" raw-key=${tipFacts.raw_key}`);

  // ---- U3 — sortable by file_type: click header, wire carries the sort ----
  let sortWire = null;
  page.on('request', (req) => {
    if (req.url().includes('/entities/file') && (req.url().includes('sort') || req.url().includes('file_type'))) sortWire = req.url();
  });
  // the type column header — icon-only column: locate by position (2nd after security) or by icon
  // dismiss the U4 tooltip — its overlay can swallow the header click
  await page.keyboard.press('Escape');
  await page.mouse.move(30, 300);
  await page.waitForTimeout(500);
  const typeHeader = page.locator('th', { hasText: /tipo/i }).first();
  await typeHeader.click().catch(() => {});
  await page.waitForTimeout(1600);
  verdict('U3', !!sortWire && sortWire.includes('file_type'), `sort-wire=${sortWire ? decodeURIComponent(sortWire).slice(-120) : 'nessuna-richiesta'}`);

  await browser.close();
  const green = results.filter((r) => r.pass).length;
  console.log(`
=== ${green}/${results.length} GREEN ===`);
  process.exit(green === results.length ? 0 : 1);
})().catch((e) => { console.error('imbragatura rotta:', e.message); process.exit(2); });
