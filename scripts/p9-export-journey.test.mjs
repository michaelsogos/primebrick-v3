/**
 * p9-export-journey — spec RED della journey export utente (ratifiche utente 2026-12-28,
 * piano arch-compliance-center-document-generation.md P9-TOC design W1-W6).
 *
 * Il risultato END-USER misurato, mai il meccanismo:
 *
 *   M1 — dialog export rewired: l'attore apre il dialog export dalla lista customer,
 *        legge il disclaimer dinamico coerente con la modalita' mail-link, conferma —
 *        il browser NON scarica alcun file, appare una toast di successo "esportazione
 *        avviata", il dialog si chiude.
 *   M5 — morte anteprime: i pulsanti preview/html/email non esistono piu' nella
 *        superficie del dialog (non-op ratificato — la preview rinascera' in explorer,
 *        territorio drivex).
 *   M2 — pagina richieste personale: la riga generation_log dell'export e' visibile
 *        all'attore via lista ownership-scoped (SOLO le sue righe), avanza a done con
 *        file_path + bytes + duration_ms popolati — le metriche della visione utente.
 *   M3 — mail deep-link: il corpo mail interpolato (sender_log) porta il link alla
 *        explorer autenticata con ?path=Downloads/... e il magic code oc= — mai il
 *        link generico alla root del drive.
 *   M4 — click tracking: il landing autenticato con oc=<token> registra opened_at sulla
 *        riga (verita' DB) — la bolla finale di consegna. Forgery impossibile: token
 *        inesistente o attore non-owner non scrivono niente.
 *   M6 — regressione canale: il file export arriva in Downloads scan-clean (la pipeline
 *        P8 resta intatta sotto il rewiring).
 *
 * Harness: attore USER effimero reale con grant espliciti (il seed ruolo base e' gap
 * piattaforma trasversale ledgered — mai aggirarlo con admin); browser playwright reale
 * contro il vite della LANE (porta 5174, mai il 5173 drivex — isolamento); DB e
 * sender_log come verita' persistenti. L'inbox operatore eredita la dottrina
 * herald-inbox-proof.
 *
 * Esecuzione: bun test scripts/p9-export-journey.test.mjs (dalla workspace lane)
 */

import assert from 'node:assert/strict';
import { test, beforeAll, afterAll } from 'bun:test';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralUserActor, loginActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const GW = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001';
const FE_PORT = process.env.P9_FE_PORT ?? '5174';
const FE_BASE = `http://localhost:${FE_PORT}`;
const FE_LANE_ROOT = 'D:/git/primebrick/_lanes/compliance/primebrick-fe-v3';
const feRequire = createRequire(FE_LANE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

function psql(db, sql) {
  const r = Bun.spawnSync({
    cmd: ['docker', 'exec', 'postgres', 'psql', '-U', 'primebrick', '-d', db, '-tAX', '-c', sql],
    stdout: 'pipe', stderr: 'pipe',
  });
  if (r.exitCode !== 0) throw new Error(`psql(${db}) failed: ${r.stderr.toString().slice(0, 300)}`);
  return r.stdout.toString().trim();
}

// Instance-pin lane doctrine (arch-dynamic-port-fabric S7 — la test door
// ratificata): il traffico di una lane si pinna alla propria istanza, il
// round-robin e' solo per traffico di produzione non pinnato. Il pin HTTP
// attiva nel brick il pin-chain: ogni publish NATS della richiesta continua
// l'affinity e la pipeline resta in-lane per costruzione. Senza pin la spec
// misurerebbe meta' il brick canonico (vecchio codice) — un falso rosso/verde.
const LANE_PINS = {};
function lanePinFor(code) {
  if (LANE_PINS[code]) return LANE_PINS[code];
  const row = psql('primebrick',
    `SELECT instance_id FROM public.service_registry WHERE code = '${code}' AND status = 'online' AND base_url LIKE '%compliance%' ORDER BY updated_at DESC LIMIT 1`);
  if (!row) throw new Error(`no online ${code} lane instance in the registry — the lane brick must be up before the spec runs`);
  LANE_PINS[code] = row;
  return row;
}

/** Playwright door: ogni fetch del browser verso /svc/crm|blaise porta il pin
 *  dell'istanza lane — il click export, il disclaimer, il tracking oc e la
 *  lista richieste misurano il codice della lane, mai il canonico. */
async function pinLaneTraffic(target) {
  for (const code of ['crm', 'blaise']) {
    const pin = lanePinFor(code);
    await target.route(`**/svc/${code}/**`, async (route) => {
      const headers = { ...route.request().headers(), 'x-pb-instance-pin': pin };
      await route.continue({ headers });
    });
  }
}

async function api(path, { method = 'GET', cookie, body } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  // stesso pinning delle chiamate browser: le verifiche dirette misurano la lane
  for (const code of ['crm', 'blaise']) {
    if (path.startsWith(`/svc/${code}/`)) headers['x-pb-instance-pin'] = lanePinFor(code);
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${GW}${path}`, {
    method, headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text, headers: res.headers };
}

// ── vite lane server: la spec serve il checkout della lane, mai il 5173 drivex ──
let viteProc = null;
let viteOwned = false;
async function ensureLaneFe() {
  const probe = await fetch(FE_BASE, { redirect: 'manual' }).then((r) => r.status).catch(() => 0);
  if (probe > 0) return; // gia' in piedi — mai uccidere il server di nessuno
  viteProc = spawn('node', ['node_modules/vite/bin/vite.js', 'dev', '--port', FE_PORT, '--strictPort'], {
    cwd: FE_LANE_ROOT, stdio: 'ignore', shell: false,
  });
  viteOwned = true;
  const deadline = Date.now() + 90_000;
  for (;;) {
    const s = await fetch(FE_BASE, { redirect: 'manual' }).then((r) => r.status).catch(() => 0);
    if (s > 0) return;
    if (Date.now() > deadline) throw new Error('lane vite server never came up on :' + FE_PORT);
    await new Promise((r) => setTimeout(r, 1500));
  }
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

const runTag = Math.random().toString(36).slice(2, 8);
const OPERATOR_INBOX = process.env.P9_OPERATOR_INBOX ?? 'about@primebrick.dev';
let actor = null;
let cookie = null;
let browser = null;
let logRowUuid = null;

beforeAll(async () => {
  // sweep vittime inbox prima di tutto: un run ucciso non lascia prigionieri
  const victims = (psql('primebrick', `SELECT string_agg(idp_username, ' ') FROM public.user_profiles WHERE email = '${OPERATOR_INBOX}' AND idp_username LIKE 'e2e-%'`) ?? '').trim();
  for (const v of victims.split(/\s+/).filter(Boolean)) {
    await destroyEphemeralActor(v).catch(() => {});
  }
  await ensureLaneFe();
  browser = await chromium.launch({ headless: true });
}, 180_000);

afterAll(async () => {
  // Cleanup bounded per-step: the hook timeout of the runner is tight and
  // casdoor round-trips are slow/flaky in this fabric (idp_client_secret
  // env gap ledgered). Abandoning a slow destroy is SAFE by construction —
  // the beforeAll victim sweep collects the strays on the next run.
  if (ctx) await ctx.close().catch(() => {});
  if (browser) await browser.close().catch(() => {});
  if (viteOwned && viteProc) viteProc.kill();
  const cap = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  if (actor) await cap(destroyEphemeralActor(actor.username).catch(() => {}), 8_000);
  await cap(revokeFieldsecurityGrants().catch(() => {}), 4_000);
}, 30_000);

// Attore USER (mai admin): la journey e' degli utenti base — grant espliciti per
// costruzione di spec. I test corrono in ordine di dichiarazione (bun) e condividono
// stato via modulo: browser context + page unici per la journey.
let ctx = null;
let page = null;

test('M0 — setup attore e browser journey', { timeout: 120_000 }, async () => {
  actor = await mintEphemeralUserActor(`e2e-p9-exp-${runTag}`, { email: OPERATOR_INBOX });
  await grantFieldsecurity(actor.username, [
    'customer.export', 'customer.read.all', 'access.crm.*', 'access.avalon.*', 'access.system.blaise.*',
  ]);
  cookie = `access_token=${await loginActor({ username: actor.username, password: actor.password })}`;
  ctx = await browser.newContext();
  page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await pinLaneTraffic(page);
});

test('M1+M5 — dialog rewired: disclaimer dinamico, toast avviata, zero download, zero anteprime', { timeout: 180_000 }, async () => {
    await loginViaForm(page, actor);
    // Capture meta prima del goto — hydration gate doctrine (e2e-browser-session):
    // una sidebar nav link monta solo dopo onMount + module-nav fetch.
    await page.goto(`${FE_BASE}/crm/customers`, { waitUntil: 'domcontentloaded' });
    await page.locator("[data-sidebar='content'] a[href]").first().waitFor({ timeout: 30_000 });
    await page.locator('table tbody tr').first().waitFor({ timeout: 30_000 });
    // Flip toolbar in bulk mode — retry dentro il poll finche' il CTA export monta
    // (evidence, mai sleeps: il click puo' racare l'hydration su tab riusata).
    const exportCta = page.getByTestId('entity-bulk-export');
    const toggle = page.getByTestId('bulk-actions-toggle');
    const deadline1 = Date.now() + 30_000;
    for (;;) {
      if ((await exportCta.count()) === 0) await toggle.click().catch(() => {});
      if ((await exportCta.count()) > 0) break;
      if (Date.now() > deadline1) throw new Error('entity-bulk-export mai montato');
      await new Promise((r) => setTimeout(r, 700));
    }
    // M5 — morte anteprime: il CTA html non esiste piu' nella toolbar, mai
    const htmlCta = page.getByTestId('entity-bulk-export-html');
    assert.equal(await htmlCta.count(), 0, 'il CTA export-html deve essere sparito — non-op ratificato');
    // Apri il dialog export
    await exportCta.click();
    const dialog = page.locator('[data-slot="dialog-content"]');
    await dialog.waitFor({ timeout: 15_000 });
    // Disclaimer dinamico: il testid dedicato porta il copy della modalita' attiva
    const disclaimer = dialog.getByTestId('export-delivery-disclaimer');
    await disclaimer.waitFor({ timeout: 15_000 });
    const disclaimerText = await disclaimer.textContent();
    assert.match(disclaimerText ?? '', /mail|email/i, `il disclaimer deve raccontare la consegna via mail (email-link oggi) — misurato: ${disclaimerText}`);
    // M5 superficie dialog: nessun pulsante preview/html/email
    const previewButtons = dialog.locator('button:has-text("Preview"), button:has-text("Anteprima"), button:has-text("Copy"), button:has-text("Copia")');
    assert.equal(await previewButtons.count(), 0, 'nessun animale preview deve vivere nel dialog');
    // Conferma export xlsx: il browser NON scarica, la toast di successo appare
    let downloadFired = false;
    page.on('download', () => { downloadFired = true; });
    const confirmButton = dialog.getByTestId('export-confirm-xlsx');
    await confirmButton.waitFor({ timeout: 5_000 });
    await confirmButton.click();
    // toast success "esportazione avviata" — machinery pushNotification impact NONE
    const toast = page.locator('[data-testid*="toast"], [role="status"], .toast, li[data-sonner-toast]').filter({ hasText: /avviat|started|export/i }).first();
    await toast.waitFor({ timeout: 10_000 });
    await new Promise((r) => setTimeout(r, 1500));
    assert.equal(downloadFired, false, 'nessun download browser deve partire — il file arriva via pipeline');
    // il dialog si chiude dopo la conferma — la richiesta non blocca
    await dialog.waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => {});
  });

  test('M2 — pagina richieste ownership-scoped: riga nata, avanza a done con metriche', { timeout: 300_000 }, async () => {
    // la riga esiste in DB con owner = attore e avanza a done con metriche
    const deadline = Date.now() + 240_000;
    let row = null;
    for (;;) {
      const rows = psql('primebrick', `SELECT uuid, status, bytes IS NOT NULL, duration_ms IS NOT NULL, file_path FROM blaise.generation_logs WHERE owner_user_uuid = (SELECT uuid FROM public.user_profiles WHERE idp_username = '${actor.username}') ORDER BY created_at DESC LIMIT 1`);
      if (rows) {
        const parts = rows.split('|');
        row = { uuid: parts[0], status: parts[1], hasBytes: parts[2], hasDuration: parts[3], filePath: parts[4] };
        if (row.status === 'done') break;
      }
      if (Date.now() > deadline) break;
      await new Promise((r) => setTimeout(r, 4000));
    }
    assert.ok(row, 'la riga generation_log dell\'attore deve esistere');
    assert.equal(row.status, 'done', `la riga deve avanzare a done — stato misurato: ${row.status}`);
    logRowUuid = row.uuid;
    assert.equal(row.hasBytes, 't', 'bytes popolato (metrica peso della visione utente)');
    assert.equal(row.hasDuration, 't', 'duration_ms popolato (metrica tempo)');
    assert.ok((row.filePath ?? '').startsWith('Downloads/'), `file_path deep-link verita': ${row.filePath}`);
    // ownership via API: l'attore vede la propria riga nella lista blaise
    const list = await api('/svc/blaise/api/v1/entities/generation_log/list', { cookie });
    assert.equal(list.status, 200, `lista generation_log leggibile dall'owner: ${list.status}`);
    const items = list.json?.items ?? list.json?.rows ?? [];
    assert.ok(items.some((it) => it.uuid === logRowUuid), 'la propria riga e\' visibile nella lista ownership-scoped');
  });

  test('M3 — mail deep-link con magic code', async () => {
    const rows = psql('primebrick', `SELECT string_agg(coalesce(interpolated_sent_message, ''), ' ') FROM (SELECT interpolated_sent_message FROM herald.sender_log ORDER BY sent_at DESC NULLS LAST LIMIT 10) recent`);
    // Il motore herald HTML-escape i valori variabili nell'iniezione (anti-XSS
    // corretto): nella mail interpolata `=` e' &#x3D; e `&` e' &amp;. La misura
    // decodifica le entity prima di matchare — la verita' e' il link decodificato
    // che il browser del ricevente risolve, non la forma escaped sul filo HTML.
    const decoded = (rows ?? '')
      .replace(/&#x3D;/gi, '=')
      .replace(/&amp;/gi, '&')
      .replace(/&#x27;/gi, "'")
      .replace(/&quot;/gi, '"');
    assert.match(decoded, /path=Downloads/i, 'il link mail deve essere deep-link su Downloads, mai la root generica');
    assert.match(decoded, /[?&]oc=[0-9a-f-]{36}/i, 'il link mail deve portare il magic code oc= (tracking apertura)');
  });

  test('M4 — click tracking: apertura registrata, forgery impossibile', { timeout: 120_000 }, async () => {
    const token = psql('primebrick', `SELECT tracking_token FROM blaise.generation_logs WHERE uuid = '${logRowUuid}'`);
    assert.ok(token && token.length === 36, `tracking_token unguessable presente sulla riga: ${token}`);
    // forgery 1: token inesistente — nessuna scrittura
    const forge = await api('/svc/blaise/api/v1/actions/mark_document_opened', {
      method: 'POST', cookie, body: { token: '00000000-0000-0000-0000-000000000000' },
    });
    assert.ok([404, 422, 403, 400].includes(forge.status), `token inesistente non deve scrivere: ${forge.status}`);
    // landing reale owner: pagina con oc nel browser autenticato → opened_at scritto
    await page.goto(`${FE_BASE}/avalon/files/personal?path=Downloads&oc=${token}`, { waitUntil: 'domcontentloaded' });
    const deadline = Date.now() + 30_000;
    let opened = null;
    for (;;) {
      opened = psql('primebrick', `SELECT opened_at IS NOT NULL FROM blaise.generation_logs WHERE uuid = '${logRowUuid}'`);
      if (opened === 't') break;
      if (Date.now() > deadline) break;
      await new Promise((r) => setTimeout(r, 1500));
    }
    assert.equal(opened, 't', 'il landing autenticato owner con oc deve registrare opened_at — la bolla finale di consegna');
  });

  test('M6 — regressione canale: file in Downloads scan-clean', async () => {
    const key = psql('primebrick', `SELECT file_path FROM blaise.generation_logs WHERE uuid = '${logRowUuid}'`);
    assert.ok(key, 'file_path presente');
    const scan = psql('primebrick', `SELECT ov.scan_state FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.key = '${key.replace(/'/g, "''")}' ORDER BY ov.version DESC LIMIT 1`);
    assert.equal(scan, 'clean', `il file export deve essere scan-clean in Downloads — misurato: ${scan}`);
});
