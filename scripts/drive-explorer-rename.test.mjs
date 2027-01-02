/**
 * SPEC — wave B explorer rename (feature-drive-file-explorer, design
 * ratificato verbatim utente 2027-01-01 notte)
 *
 * End-user truth encoded, browser-real through the native lane edge
 * (drivex.localhost:7000), ephemeral admin actor, self-seeded fixtures:
 *
 *   R1  the row menu carries the rename action; the dialog opens with the
 *       filename input and the extension combo as SEPARATE controls — the
 *       filename half never carries the extension dot (`probe-plain`, not
 *       `probe-plain.txt`);
 *   R2  the dotfile split law: a file named `.probehidden` presents itself
 *       ENTIRELY in the filename half — zero phantom extension;
 *   R3  the cure composition: the mismatch convict's security sheet carries
 *       the resolution action; the dialog it opens shows the human hint
 *       (mentions the recognized type, NEVER the machine key or the words
 *       magic/bytes) and the honest extension preselected (the file IS text
 *       — `.txt` surfaces in the dialog);
 *   R4  the rename round-trips: after confirming, the row carries the new
 *       name — and the restore rename proves the gesture is repeatable.
 *
 * WAVE B2 (ordini verbatim utente 2027-01-01 notte, seconda tornata):
 *
 *   R5  the united anatomy — "le 2 input unite come il SEARCH INPUT e la
 *       cta ALL FIELDS nella ELT toolbar": the filename input and the
 *       extension selector live INSIDE ONE bordered control (the input-
 *       group chrome), the extension trigger geometrically inside the
 *       group's own box — never two separate stacked fields;
 *   R6  the data-driven cure — "se il dato di BLOCCO FILE dice type
 *       mismatch, suggerisci il corretto EXTENSION con la hint del
 *       perché": opening the rename FROM THE ROW MENU on the mismatch
 *       convict surfaces the SAME human hint and the honest preselected
 *       extension the sheet path shows — the trigger is the file's
 *       security state, never the entry point.
 *
 * RED expectation pre-wave-B2: R5 fails (two separate stacked labels, no
 * input-group container anywhere in the dialog) and R6 fails (renameRow
 * passes cure_detected_format null unconditionally — zero hint from the
 * row menu). R1-R4 must stay green — regression net.
 */
import { createRequire } from 'node:module';
import { request as httpRequest } from 'node:http';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');

process.env.BE_BASE_URL ??= 'http://127.0.0.1:7000';
process.env.BE_HOST_HEADER ??= 'drivex.localhost';
const { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } = await import('./test-auth-actor.mjs');

const EDGE_BROWSER = process.env.EDGE_BROWSER_URL ?? 'http://drivex.localhost:7000';
const EDGE_API = process.env.BE_BASE_URL;
const EDGE_HOST = process.env.BE_HOST_HEADER;
const FE_BASE = EDGE_BROWSER;

function edgeApi(path, { method = 'GET', body, token, ctype = 'application/json' } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${EDGE_API}${path}`);
    const headers = { Host: EDGE_HOST };
    if (ctype) headers['content-type'] = ctype;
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

/** seed one file — multipart-only ingress (canonical shape, drive-explorer-
 *  canonical.test.mjs verbatim). `mime` is the DECLARED upload mime; the
 *  convict seeds as `.pdf`-named plain text — the scanner detects text
 *  content against the pdf claim and convicts mime_mismatch. */
async function seedFile(token, name, bodyText, mime = 'text/plain') {
  const up = await edgeApi('/svc/avalon/api/v1/actions/files_upload_init', {
    method: 'POST',
    token,
    body: JSON.stringify({ prefix: '', name, mime, size_bytes: bodyText.length }),
  });
  if (!up.ok) return { ok: false, why: `init ${up.status}` };
  const init = up.json();
  if (!init?.upload_id || !init?.part_upload_url) return { ok: false, why: 'no upload_id/part_upload_url — contract drift' };
  const put = await edgeApi(`${init.part_upload_url}&part=1`, {
    method: 'PUT',
    token,
    ctype: 'application/octet-stream',
    body: bodyText,
  }).catch((e) => ({ ok: false, status: 0, error: e.message, text: '' }));
  if (!put.ok) return { ok: false, why: `put ${put.status ?? put.error}` };
  const etag = put.json()?.etag;
  if (!etag) return { ok: false, why: 'part carried no etag' };
  const done = await edgeApi('/svc/avalon/api/v1/actions/files_upload_complete', {
    method: 'POST',
    token,
    body: JSON.stringify({ upload_id: init.upload_id, parts: [{ part_number: 1, etag }] }),
  });
  return { ok: done.ok, why: `complete ${done.status}: ${done.text.slice(0, 80)}` };
}

async function until(fn, ms = 12000, step = 300) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { if (await fn()) return true; } catch {}
    await new Promise((r) => setTimeout(r, step));
  }
  return false;
}

const actor = await mintEphemeralAdminActor('renameb');
let browser;
try {
  const token = await loginActor({ username: actor.username, password: actor.password });

  // ── seeding — plain txt (round-trip), dotfile (split law), pdf-named
  // text (the mismatch convict the cure measures) ───────────────────────
  const seeds = [
    { name: 'probe-plain.txt', body: 'rename probe plain — textual content xxxxxxxxxxxxxxxx', mime: 'text/plain' },
    { name: '.probehidden', body: 'rename probe dotfile — textual content xxxxxxxxxxxxxxxx', mime: 'text/plain' },
    { name: 'probe-convict.pdf', body: 'rename probe convict — this is plain text wearing a pdf name xxxxxxxxxxxxxxxx', mime: 'application/pdf' },
  ];
  const seedWhys = [];
  let seedFailures = 0;
  for (const s of seeds) {
    let r = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      r = await seedFile(token, s.name, s.body, s.mime);
      if (r.ok) break;
      if (!/429/.test(r.why ?? '')) break;
      await new Promise((res) => setTimeout(res, 6000 + attempt * 3000));
    }
    if (!r?.ok) { seedFailures++; seedWhys.push(`${s.name}: ${r?.why}`); }
    await new Promise((res) => setTimeout(res, 400));
  }
  if (seedFailures > 0) {
    console.log(`SEEDING INCOMPLETE: ${seedFailures} failures — ${seedWhys.join(' | ')}`);
    for (const id of ['R1', 'R2', 'R3', 'R4', 'R5', 'R6']) check(id, false, 'seeding incompleto — spec abortita onestamente');
    throw new Error('seed abort');
  }
  console.log('seeding: 3/3 probe files (plain, dotfile, convict)');

  // wait for the convict to be CONVICTED — the scan is async; polling the
  // object security surface is the honest condition (never a fixed sleep).
  // the convict's uuid comes from the listing wire — read it through the
  // entity list the same way the table does.
  async function findConvictUuid() {
    const r = await edgeApi('/svc/avalon/api/v1/entities/file/list?limit=50', { token });
    if (!r.ok) return null;
    const rows = r.json()?.rows ?? r.json()?.data ?? [];
    const hit = rows.find((x) => (x.name ?? '') === 'probe-convict.pdf');
    return hit?.uuid ?? hit?.object_uuid ?? null;
  }
  const convictUuid = await until(findConvictUuid, 20000, 800).then(async (ok) => ok ? findConvictUuid() : null);
  if (!convictUuid) {
    for (const id of ['R1', 'R2', 'R3', 'R4', 'R5', 'R6']) check(id, false, 'convict uuid mai emerso nella listing — spec abortita');
    throw new Error('convict lookup abort');
  }
  const convicted = await until(async () => {
    const r = await edgeApi('/svc/avalon/api/v1/actions/files_object_security', {
      method: 'POST', token, body: JSON.stringify({ object_uuid: convictUuid }),
    });
    if (!r.ok) return false;
    const j = r.json();
    return j?.scan?.state === 'invalid';
  }, 45000, 1500);
  console.log(`  convict scan state invalid: ${convicted}`);

  // ── browser session through the edge ─────────────────────────────────
  browser = await chromium.launch();
  const page = await browser.newPage();
  await edgeApi('/login').catch(() => {});
  await edgeApi('/src/lib/components/auth/LoginForm.svelte').catch(() => {});
  await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="login-username-input"]', { timeout: 90000 });
  await page.fill('[data-testid="login-username-input"]', actor.username);
  await page.fill('[data-testid="login-password-input"]', actor.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30000 }).catch(() => {});

  await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  await until(async () => (await page.locator('tbody tr').count()) > 0, 60000);

  async function openRenameDialog(rowText) {
    const row = page.locator('tbody tr', { hasText: rowText }).first();
    await row.locator('[data-testid="row-actions-trigger"]').click();
    const item = page.locator('[data-testid="row-action-rename"]').first();
    const visible = await until(async () => item.isVisible().catch(() => false), 5000);
    if (!visible) return false;
    await item.click();
    return until(async () => page.locator('[data-testid="explorer-rename-dialog"]').isVisible().catch(() => false), 5000);
  }

  // R1 — menu carries rename, dialog splits filename/extension — and R5
  // measures the united anatomy inside the SAME open dialog session (the
  // ids are labels, execution order is a cost choice).
  {
    const opened = await openRenameDialog('probe-plain.txt');
    if (!opened) {
      check('R1', false, 'row-action-rename assente dal menu o dialog mai aperta');
      check('R5', false, 'dialog mai aperta — anatomia non misurabile');
    } else {
      const input = page.locator('[data-testid="rename-filename-input"]');
      const value = await input.inputValue().catch(() => '');
      const dialogVisible = await page.locator('[data-testid="explorer-rename-dialog"]').isVisible();
      check('R1', dialogVisible && value === 'probe-plain',
        `dialog ${dialogVisible ? 'aperta' : 'assente'}, filename half="${value}" (atteso "probe-plain" — mai il dot)`);

      // R5 — the united input group: ONE bordered control carries BOTH the
      // filename input and the extension selector; the selector trigger is
      // geometrically INSIDE the group's own box (the ELT search+scope
      // anatomy, never two separate stacked fields). The measure polls:
      // the dialog opens with a transition and the END-USER truth is the
      // settled layout, never a mid-animation frame (misura 2027-01-01:
      // la geometria a riposo è dentro il box, il frame di apertura no).
      const group = page.locator('[data-testid="explorer-rename-dialog"] [data-slot="input-group"]').first();
      const groupCount = await page.locator('[data-testid="explorer-rename-dialog"] [data-slot="input-group"]').count();
      if (groupCount === 0) {
        check('R5', false, 'nessun input-group nella dialog — i due controlli sono campi separati impilati');
      } else {
        const inputInside = (await group.locator('[data-testid="rename-filename-input"]').count()) > 0;
        const combo = group.locator('[role="combobox"]').first();
        const comboInside = (await group.locator('[role="combobox"]').count()) > 0;
        const geomInside = await until(async () => {
          const gb = await group.boundingBox().catch(() => null);
          const cb = comboInside ? await combo.boundingBox().catch(() => null) : null;
          return !!(gb && cb &&
            cb.x >= gb.x - 1 && cb.y >= gb.y - 1 &&
            cb.x + cb.width <= gb.x + gb.width + 1 &&
            cb.y + cb.height <= gb.y + gb.height + 1);
        }, 6000, 250);
        check('R5', inputInside && comboInside && geomInside,
          `input dentro il gruppo=${inputInside}, combo dentro=${comboInside}, combo geometricamente nel box del gruppo=${geomInside}`);
      }
    }
    await page.keyboard.press('Escape');
    await page.locator('[data-testid="rename-cancel"]').click().catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
  }

  // R2 — dotfile split law: `.probehidden` is ALL filename
  {
    const opened = await openRenameDialog('.probehidden');
    if (!opened) {
      check('R2', false, 'dialog mai aperta sul dotfile');
    } else {
      const input = page.locator('[data-testid="rename-filename-input"]');
      const value = await input.inputValue().catch(() => '');
      check('R2', value === '.probehidden',
        `filename half="${value}" (atteso ".probehidden" intero — il leading dot non è mai un separatore)`);
    }
    await page.keyboard.press('Escape');
    await page.locator('[data-testid="rename-cancel"]').click().catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
  }

  // R3 — cure composition: sheet action + honest preselect + human hint
  {
    const row = page.locator('tbody tr', { hasText: 'probe-convict.pdf' }).first();
    await row.locator('[data-testid="row-actions-trigger"]').click().catch(() => {});
    const secItem = page.locator('[data-testid="row-action-security_state"]').first();
    const secVisible = await until(async () => secItem.isVisible().catch(() => false), 5000);
    if (!secVisible) {
      check('R3', false, 'row-action-security_state assente dal menu');
    } else {
      await secItem.click();
      const sheetUp = await until(async () => page.locator('[data-testid="explorer-security-sheet"]').isVisible().catch(() => false), 8000);
      const cureUp = sheetUp && await until(async () => page.locator('[data-testid="security-cure-rename"]').isVisible().catch(() => false), 15000);
      if (!cureUp) {
        check('R3', false, `sheet ${sheetUp ? 'aperto' : 'assente'} ma security-cure-rename mai emerso (scan state invalid=${convicted})`);
      } else {
        await page.locator('[data-testid="security-cure-rename"]').click();
        const dlgUp = await until(async () => page.locator('[data-testid="explorer-rename-dialog"]').isVisible().catch(() => false), 5000);
        if (!dlgUp) {
          check('R3', false, 'il bottone cura non apre la dialog');
        } else {
          const hint = page.locator('[data-testid="rename-filename-field"] p.text-muted-foreground');
          const hintText = (await hint.textContent().catch(() => '')) ?? '';
          const lower = hintText.toLowerCase();
          const human = hintText.length > 10 && !lower.includes('magic') && !lower.includes('mime_mismatch') && !lower.includes('detected_format') && !lower.includes('avalon.files');
          const dlgText = (await page.locator('[data-testid="explorer-rename-dialog"]').textContent().catch(() => '')) ?? '';
          const preselected = dlgText.includes('.txt');
          check('R3', human && preselected,
            `hint umano=${human} ("${hintText.slice(0, 70)}…"), estensione onesta .txt preselezionata=${preselected}`);
        }
      }
      // close the sheet for real — one Escape dismisses the rename dialog,
      // the SECOND Escape (or the sheet close button) dismisses the sheet
      // itself; left open it intercepts every later row-menu click (measured
      // 2027-01-01: the sheet overlay eats the pointer, R4 starves).
      await page.keyboard.press('Escape').catch(() => {});
      await new Promise((r) => setTimeout(r, 350));
      await page.keyboard.press('Escape').catch(() => {});
      await until(async () => !(await page.locator('[data-testid="explorer-security-sheet"]').isVisible().catch(() => false)), 4000);
    }
  }

  // R4 — round-trip: rename probe-plain.txt → probe-renamed.txt → row
  // carries the new name → restore
  {
    const opened = await openRenameDialog('probe-plain.txt');
    if (!opened) {
      check('R4', false, 'dialog mai aperta per il round-trip');
    } else {
      const input = page.locator('[data-testid="rename-filename-input"]');
      await input.fill('probe-renamed');
      await page.locator('[data-testid="rename-confirm"]').click();
      const closed = await until(async () => !(await page.locator('[data-testid="explorer-rename-dialog"]').isVisible().catch(() => true)), 8000);
      const renamed = closed && await until(async () => (await page.locator('tbody tr', { hasText: 'probe-renamed.txt' }).count()) > 0, 15000);
      if (!renamed) {
        check('R4', false, `dialog ${closed ? 'chiusa' : 'mai chiusa'} ma la riga probe-renamed.txt non è mai emersa`);
      } else {
        // restore — the fixture must survive for the next run
        const reopen = await openRenameDialog('probe-renamed.txt');
        if (reopen) {
          await page.locator('[data-testid="rename-filename-input"]').fill('probe-plain');
          await page.locator('[data-testid="rename-confirm"]').click();
          await until(async () => !(await page.locator('[data-testid="explorer-rename-dialog"]').isVisible().catch(() => true)), 8000);
        }
        check('R4', true, `round-trip completo — la riga ha portato probe-renamed.txt e il restore ha riaperto=${reopen}`);
      }
    }
  }

  // R6 — the data-driven cure: the mismatch truth belongs to the FILE, not
  // to the entry point. Opening the rename FROM THE ROW MENU on the convict
  // must surface the same human hint and honest preselection the sheet
  // path shows — the dialog reads the block data by itself.
  {
    const opened = await openRenameDialog('probe-convict.pdf');
    if (!opened) {
      check('R6', false, 'dialog mai aperta dal menu riga sul convict');
    } else {
      // the hint may arrive async (the dialog probes the security state) —
      // polling is the honest condition, never a fixed sleep.
      const hintUp = await until(async () => page.locator('[data-testid="rename-filename-field"] p.text-muted-foreground').isVisible().catch(() => false), 10000);
      const hintText = (await page.locator('[data-testid="rename-filename-field"] p.text-muted-foreground').textContent().catch(() => '')) ?? '';
      const lower = hintText.toLowerCase();
      const human = hintText.length > 10 && !lower.includes('magic') && !lower.includes('mime_mismatch') && !lower.includes('detected_format') && !lower.includes('avalon.files');
      const dlgText = (await page.locator('[data-testid="explorer-rename-dialog"]').textContent().catch(() => '')) ?? '';
      const preselected = dlgText.includes('.txt');
      check('R6', hintUp && human && preselected,
        `hint dal menu riga=${hintUp} umano=${human} ("${hintText.slice(0, 60)}…"), estensione onesta .txt preselezionata=${preselected}`);
    }
    await page.keyboard.press('Escape');
    await page.locator('[data-testid="rename-cancel"]').click().catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
  }
} catch (e) {
  console.log('SPEC ERROR:', e?.message ?? e);
  for (const id of ['R1', 'R2', 'R3', 'R4', 'R5', 'R6']) {
    if (!results.some((r) => r.id === id)) check(id, false, `abortita — ${e?.message ?? 'errore'}`);
  }
} finally {
  if (browser) await browser.close().catch(() => {});
  await destroyEphemeralActor(actor).catch(() => {});
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verdi`);
process.exit(failed.length ? 1 : 0);
