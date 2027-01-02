/**
 * SPEC — wave B3 explorer anatomy conformity (feature-drive-file-explorer,
 * ordini verbatim utente 2027-01-02, screenshot vivo)
 *
 * End-user truth encoded, browser-real through the native lane edge
 * (drivex.localhost:7000), ephemeral admin actor, self-seeded fixtures:
 *
 *   A1  icon columns have a HARD MAX width — "le colonne ICONE devono avere
 *       un MAX, non si possono estendere a caso per riempire gli SPAZI,
 *       sia shield e file icone": the security shield column and the
 *       file-type icon column measure narrow-fixed (≤ 56px) whatever the
 *       viewport width — never stretching to fill spare horizontal space;
 *   A2  NO icons in the column headers — "Non serve icone nell'header, non
 *       l'ho mai chiesta": the header cells of the icon columns carry zero
 *       rendered glyphs (the sr-only label survives for assistive tech —
 *       that is not a rendered icon);
 *   A3  the mismatch cure hint is an INPUT HINT — wave B4 ordine verbatim:
 *       "la hint del rename è una HINT di input! non un banner alert a
 *       parte! testo 'Il contenuto rilevato del file corrisponde a
 *       {format}', di solito sotto la input senza grafiche particolari se
 *       non quelle già previste": the hint renders as the plain machinery
 *       hint line INSIDE the field wrapper, after the control in DOM
 *       order, matching the "Il contenuto rilevato del file corrisponde a"
 *       template with the human format name — and ZERO alert-banner
 *       anatomy survives anywhere in the dialog (no tinted border/box);
 *   A4  the extension selector is uncrowded — "2 ICONE nello spazio di
 *       100px": the closed embedded trigger renders at most 2 glyphs
 *       (the file-type icon of the value + the dropdown caret) — the
 *       clear affordance does not live in the compact embedded trigger;
 *   A5  the rename dialog is canonical field anatomy — "il titolo non è
 *       un titolo, il testo dentro la text box inizia dal bordo, PrimeField
 *       e FormField te li sei persi": the filename control is wrapped by a
 *       REAL wired label element (PrimeField machinery — never a bare
 *       span), the input text starts at least 8px off the border (the
 *       canonical px-3 = 12px of input-anatomy.md), and the dialog carries
 *       a description line under the title reading exactly "Puoi rinominare
 *       il file o cambiarne il tipo." (wave B4 ordine verbatim — replaces
 *       "Cambia il nome del file e la sua estensione").
 *
 * RED expectation pre-wave-B3: every requirement fails on the merged B2
 * anatomy — the columns stretch, the headers carry DynamicIcon glyphs,
 * the hint is the long em-dash sentence, the trigger renders 3 glyphs,
 * the dialog has a bare span for a label and zero input padding.
 * The wave-B rename spec (drive-explorer-rename.test.mjs) is the
 * regression net and must stay green after the wave.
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

const actor = await mintEphemeralAdminActor('anatb3');
let browser;
try {
  const token = await loginActor({ username: actor.username, password: actor.password });

  // ── seeding — one plain file for the row geometry, one pdf-named-text
  // convict for the mismatch hint/selector anatomy ──────────────────────
  const seeds = [
    { name: 'anat-probe.txt', body: 'anatomy probe plain — textual content xxxxxxxxxxxxxxxx', mime: 'text/plain' },
    { name: 'anat-convict.pdf', body: 'anatomy probe convict — this is plain text wearing a pdf name xxxxxxxxxxxxxxxx', mime: 'application/pdf' },
  ];
  let seedFailures = 0;
  for (const s of seeds) {
    let r = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      r = await seedFile(token, s.name, s.body, s.mime);
      if (r.ok) break;
      if (!/429/.test(r.why ?? '')) break;
      await new Promise((res) => setTimeout(res, 6000 + attempt * 3000));
    }
    if (!r?.ok) seedFailures++;
    await new Promise((res) => setTimeout(res, 400));
  }
  if (seedFailures > 0) {
    for (const id of ['A1', 'A2', 'A3', 'A4', 'A5']) check(id, false, 'seeding incompleto — spec abortita onestamente');
    throw new Error('seed abort');
  }
  console.log('seeding: 2/2 probe files (plain, convict)');

  async function findConvictUuid() {
    const r = await edgeApi('/svc/avalon/api/v1/entities/file/list?limit=50', { token });
    if (!r.ok) return null;
    const rows = r.json()?.rows ?? r.json()?.data ?? [];
    const hit = rows.find((x) => (x.name ?? '') === 'anat-convict.pdf');
    return hit?.uuid ?? hit?.object_uuid ?? null;
  }
  const convictUuid = await until(findConvictUuid, 20000, 800).then(async (ok) => ok ? findConvictUuid() : null);
  if (convictUuid) {
    await until(async () => {
      const r = await edgeApi('/svc/avalon/api/v1/actions/files_object_security', {
        method: 'POST', token, body: JSON.stringify({ object_uuid: convictUuid }),
      });
      if (!r.ok) return false;
      return r.json()?.scan?.state === 'invalid';
    }, 45000, 1500);
  }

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

  // A1 + A2 — the icon columns geometry and header anatomy, measured on
  // the FIRST body row (checkbox col 0, security col 1, file-type col 2 —
  // the ratified sticky chain) and the matching header cells.
  {
    const measured = await until(async () => {
      return await page.evaluate(() => {
        const row = document.querySelector('tbody tr');
        if (!row) return null;
        const cells = Array.from(row.querySelectorAll('td'));
        if (cells.length < 4) return null;
        const sec = cells[1].getBoundingClientRect();
        const typ = cells[2].getBoundingClientRect();
        const heads = Array.from(document.querySelectorAll('thead th'));
        const secHead = heads[1] ?? null;
        const typHead = heads[2] ?? null;
        return {
          secW: sec.width, typW: typ.width,
          secHeadSvgs: secHead ? secHead.querySelectorAll('svg').length : -1,
          typHeadSvgs: typHead ? typHead.querySelectorAll('svg').length : -1,
          secHeadW: secHead ? secHead.getBoundingClientRect().width : -1,
          typHeadW: typHead ? typHead.getBoundingClientRect().width : -1,
        };
      }).catch(() => null);
    }, 15000, 500);
    const geom = await page.evaluate(() => {
      const row = document.querySelector('tbody tr');
      if (!row) return null;
      const cells = Array.from(row.querySelectorAll('td'));
      const heads = Array.from(document.querySelectorAll('thead th'));
      return {
        secW: cells[1]?.getBoundingClientRect().width ?? -1,
        typW: cells[2]?.getBoundingClientRect().width ?? -1,
        secHeadSvgs: heads[1] ? heads[1].querySelectorAll('svg').length : -1,
        typHeadSvgs: heads[2] ? heads[2].querySelectorAll('svg').length : -1,
        secHeadHtml: heads[1] ? heads[1].innerHTML.slice(0, 400) : '',
        typHeadHtml: heads[2] ? heads[2].innerHTML.slice(0, 400) : '',
        secIconW: (() => { const s = cells[1]?.querySelector('svg'); return s ? s.getBoundingClientRect().width : -1; })(),
        secIconH: (() => { const s = cells[1]?.querySelector('svg'); return s ? s.getBoundingClientRect().height : -1; })(),
        typIconW: (() => { const s = cells[2]?.querySelector('svg'); return s ? s.getBoundingClientRect().width : -1; })(),
        typIconH: (() => { const s = cells[2]?.querySelector('svg'); return s ? s.getBoundingClientRect().height : -1; })(),
      };
    }).catch(() => null);
    if (!measured || !geom) {
      check('A1', false, 'geometria colonne mai misurabile — tabella assente');
      check('A2', false, 'header mai misurabile — tabella assente');
    } else {
      const MAX = 56;
      check('A1', geom.secW > 0 && geom.secW <= MAX && geom.typW > 0 && geom.typW <= MAX,
        `security col ${Math.round(geom.secW)}px, file-type col ${Math.round(geom.typW)}px (max ratificato ${MAX}px — mai estensibili a riempire lo spazio)`);
      // emendamento B3-FIX (verbatim utente 2027-01-02): lo SHIELD nel
      // header security e' lo stato ratificato pre-B3 e voluto — l'ordine
      // 'niente icone in header' riguardava il glyph file generico di
      // file_type, mai lo shield. Atteso: security=1 svg (lo shield),
      // file-type=0.
      // A6 — dimensione icone nelle righe (verbatim utente 2027-01-02:
      // '20x20 anche sui file'): shield E filetype entrambe 20x20 misurati
      // nel DOM, mai 16.
      check('A6', geom.secIconW === 20 && geom.secIconH === 20 && geom.typIconW === 20 && geom.typIconH === 20,
        `icone riga: shield=${geom.secIconW}x${geom.secIconH}, filetype=${geom.typIconW}x${geom.typIconH} (attese 20x20 entrambe — verbatim utente: 20x20 anche sui file)`);
      check('A2', geom.secHeadSvgs === 1 && geom.typHeadSvgs === 0,
        `svg in header security=${geom.secHeadSvgs} (atteso 1 — lo shield ratificato), header file-type=${geom.typHeadSvgs} (atteso 0 — il glyph generico mai chiesto resta morto). SEC-HTML: ${geom.secHeadHtml} | TYP-HTML: ${geom.typHeadHtml}`);
    }
  }

  // A5 — canonical dialog anatomy on the plain file (label wiring, input
  // padding, description) — measured in the SAME open session as A4.
  async function openRenameDialog(rowText) {
    const row = page.locator('tbody tr', { hasText: rowText }).first();
    await row.locator('[data-testid="row-actions-trigger"]').click();
    const item = page.locator('[data-testid="row-action-rename"]').first();
    const visible = await until(async () => item.isVisible().catch(() => false), 5000);
    if (!visible) return false;
    await item.click();
    return until(async () => page.locator('[data-testid="explorer-rename-dialog"]').isVisible().catch(() => false), 5000);
  }

  {
    const opened = await openRenameDialog('anat-probe.txt');
    if (!opened) {
      check('A5', false, 'dialog mai aperta sul file plain');
      check('A4', false, 'dialog mai aperta — trigger non misurabile');
    } else {
      // wait for the open transition to settle — the end-user truth is the
      // settled anatomy, never a mid-animation frame (misura 2027-01-01).
      await until(async () => {
        return await page.evaluate(() => {
          const dlg = document.querySelector('[data-testid="explorer-rename-dialog"]');
          const input = dlg?.querySelector('[data-testid="rename-filename-input"]');
          if (!input) return false;
          const r = input.getBoundingClientRect();
          return r.width > 50 && r.height > 10;
        }).catch(() => false);
      }, 6000, 250);

      const anatomy = await page.evaluate(() => {
        const dlg = document.querySelector('[data-testid="explorer-rename-dialog"]');
        if (!dlg) return null;
        const input = dlg.querySelector('[data-testid="rename-filename-input"]');
        if (!input) return null;
        const labels = Array.from(dlg.querySelectorAll('label'));
        const wired = labels.some((l) => l.htmlFor && l.htmlFor === input.id && input.id !== '');
        const pl = parseFloat(getComputedStyle(input).paddingLeft || '0');
        const desc = dlg.querySelector('[data-slot="dialog-description"]');
        return {
          labelCount: labels.length,
          wired,
          inputId: input.id,
          paddingLeft: pl,
          hasDescription: !!desc,
          descText: (desc?.textContent ?? '').trim(),
          headerHtml: dlg.querySelector('[data-slot="dialog-header"]')?.innerHTML?.slice(0, 400) ?? 'no-header-slot',
          dlgHtmlHead: dlg.innerHTML.slice(0, 500),
        };
      }).catch(() => null);
      if (!anatomy) {
        check('A5', false, 'anatomia dialog non misurabile');
      } else {
        const descOk = anatomy.descText === 'Puoi rinominare il file o cambiarne il tipo.';
        check('A5', anatomy.wired && anatomy.paddingLeft >= 8 && anatomy.hasDescription && descOk,
          `label reale wired al controllo=${anatomy.wired} (label trovate=${anatomy.labelCount}, input id="${anatomy.inputId}"), padding-left input=${anatomy.paddingLeft}px (canonico 12px, mai testo al bordo), description="${anatomy.descText.slice(0, 70)}" esatta=${descOk} (wave B4 verbatim: "Puoi rinominare il file o cambiarne il tipo.")${anatomy.hasDescription ? '' : ' — header slot dom: ' + anatomy.headerHtml.slice(0, 200)}`);
      }

      // A4 — the uncrowded embedded trigger: glyphs inside the closed
      // extension selector trigger, measured settled.
      const triggerMeasure = await page.evaluate(() => {
        const dlg = document.querySelector('[data-testid="explorer-rename-dialog"]');
        if (!dlg) return null;
        const trigger = dlg.querySelector('[role="combobox"]');
        if (!trigger) return null;
        return {
          count: trigger.querySelectorAll('svg').length,
          anatomy: Array.from(trigger.querySelectorAll('svg')).map((s) => {
            const btn = s.closest('button');
            return (s.getAttribute('class') ?? '').split(' ').filter((c) => c.includes('lucide') || c.startsWith('size')).join('.') + (btn ? '/btn:' + (btn.getAttribute('aria-label') ?? '').slice(0, 30) : '/nobtn');
          }),
          html: trigger.innerHTML.slice(0, 400),
        };
      }).catch(() => null);
      const triggerGlyphs = triggerMeasure?.count ?? -1;
      check('A4', triggerGlyphs >= 0 && triggerGlyphs <= 2,
        `glyph nel trigger chiuso=${triggerGlyphs} (attesi ≤ 2: icona tipo + caret — lo spazio di 100px non ne stipa mai 3)${triggerGlyphs > 2 ? ' — anatomy: ' + JSON.stringify(triggerMeasure?.anatomy) : ''}`);

      await page.keyboard.press('Escape');
      await page.locator('[data-testid="rename-cancel"]').click().catch(() => {});
      await new Promise((r) => setTimeout(r, 400));
    }
  }

  // A3 — the cure hint as INPUT HINT on the convict (wave B4): inside the
  // field wrapper, after the control in DOM order, plain machinery line,
  // zero alert-banner anatomy anywhere in the dialog.
  {
    const opened = await openRenameDialog('anat-convict.pdf');
    if (!opened) {
      check('A3', false, 'dialog mai aperta sulla convict');
    } else {
      const measure = async () => page.evaluate(() => {
        const dlg = document.querySelector('[data-testid="explorer-rename-dialog"]');
        if (!dlg) return { error: 'no dialog' };
        const banners = dlg.querySelectorAll('[class*="border-amber"], [class*="bg-amber"]').length;
        const field = dlg.querySelector('[data-testid="rename-filename-field"]');
        if (!field) return { error: 'no field wrapper', banners };
        const control = field.querySelector('[data-testid="rename-filename-input"]') ?? field.querySelector('input');
        const hintP = [...field.querySelectorAll('p')].find((p) => (p.textContent ?? '').toLowerCase().includes('contenuto rilevato'));
        if (!hintP) return { error: 'no hint line inside field', banners, fieldHtml: field.innerHTML.slice(0, 300) };
        const following = control ? Boolean(control.compareDocumentPosition(hintP) & Node.DOCUMENT_POSITION_FOLLOWING) : false;
        const plain = hintP.tagName === 'P' && hintP.className.includes('text-muted-foreground') && !hintP.className.includes('border');
        return { text: (hintP.textContent ?? '').trim(), following, plain, banners };
      });
      let probe = await measure();
      const deadline = Date.now() + 10000;
      while (probe.error && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 350));
        probe = await measure();
      }
      if (probe.error) {
        check('A3', false, `hint input-form mai emerso: ${probe.error} — banner residui=${probe.banners ?? '?'}${probe.fieldHtml ? ' field dom: ' + probe.fieldHtml.slice(0, 160) : ''}`);
      } else {
        const templateOk = /contenuto rilevato del file corrisponde a \S+/i.test(probe.text);
        check('A3', templateOk && probe.following && probe.plain && probe.banners === 0,
          `hint "${probe.text.slice(0, 110)}" — template=${templateOk}, sotto-il-controllo=${probe.following}, linea-piana-machinery=${probe.plain}, banner-nella-dialog=${probe.banners} (atteso: template nuovo, hint sotto la input, zero banner alert)`);
      }
      await page.keyboard.press('Escape');
      await page.locator('[data-testid="rename-cancel"]').click().catch(() => {});
    }
  }
} finally {
  if (browser) await browser.close().catch(() => {});
  await destroyEphemeralActor(actor).catch(() => {});
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} green`);
process.exit(failed.length > 0 ? 1 : 0);
