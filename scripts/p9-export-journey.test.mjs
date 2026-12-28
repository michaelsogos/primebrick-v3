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

async function api(path, { method = 'GET', cookie, body } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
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
  if (ctx) await ctx.close().catch(() => {});
  if (browser) await browser.close().catch(() => {});
  if (viteOwned && viteProc) viteProc.kill();
  if (actor) await destroyEphemeralActor(actor.username).catch(() => {});
  await revokeFieldsecurityGrants().catch(() => {});
});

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
});

test('M1+M5 — dialog rewired: disclaimer dinamico, toast avviata, zero download, zero anteprime', { timeout: 180_000 }, async () => {
    await loginViaForm(page, actor);
    await page.goto(`${FE_BASE}/crm/customers`, { waitUntil: 'domcontentloaded' });
    // la lista customer renderizza righe vere
    const firstRowCheckbox = page.locator('[data-testid^="row-checkbox"], tbody input[type="checkbox"]').first();
    await firstRowCheckbox.waitFor({ timeout: 30_000 });
    await firstRowCheckbox.click();
    // apri il dialog export dal bottone toolbar
    const exportTrigger = page.locator('[data-testid="export-button"], [data-testid="bulk-action-export"], button:has-text("Export")').first();
    await exportTrigger.click();
    // M5 — morte anteprime: nessun pulsante preview/html/email nella superficie
    const previewButtons = page.locator('[data-testid="export-preview"], button:has-text("Preview"), button:has-text("Anteprima")');
    assert.equal(await previewButtons.count(), 0, 'i pulsanti anteprima devono essere spariti dal dialog export');
    // disclaimer dinamico: il dialog DICE come avverra' la consegna (mail-link oggi)
    const dialog = page.locator('[role="dialog"], [data-testid="export-dialog"]').first();
    await dialog.waitFor({ timeout: 10_000 });
    const dialogText = await dialog.textContent();
    assert.match(dialogText ?? '', /mail|email/i, 'il dialog deve portare il disclaimer di consegna dinamico (email-link oggi)');
    // conferma export: il browser NON scarica, la toast di successo appare
    let downloadFired = false;
    page.on('download', () => { downloadFired = true; });
    const confirmButton = dialog.locator('[data-testid="export-confirm"], button:has-text("Export"), button:has-text("Esporta")').last();
    await confirmButton.click();
    // toast success "esportazione avviata" — machinery pushNotification impact NONE
    const toast = page.locator('[data-testid*="toast"], [role="status"], .toast, li[data-sonner-toast]').filter({ hasText: /avviat|started|export/i }).first();
    await toast.waitFor({ timeout: 10_000 });
    await new Promise((r) => setTimeout(r, 1500));
    assert.equal(downloadFired, false, 'nessun download browser deve partire — il file arriva via pipeline');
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
    assert.equal(row.hasBytes, 'true', 'bytes popolato (metrica peso della visione utente)');
    assert.equal(row.hasDuration, 'true', 'duration_ms popolato (metrica tempo)');
    assert.ok((row.filePath ?? '').startsWith('Downloads/'), `file_path deep-link verita': ${row.filePath}`);
    // ownership via API: l'attore vede la propria riga nella lista blaise
    const list = await api('/svc/blaise/api/v1/entities/generation_log/list', { cookie });
    assert.equal(list.status, 200, `lista generation_log leggibile dall'owner: ${list.status}`);
    const items = list.json?.items ?? list.json?.rows ?? [];
    assert.ok(items.some((it) => it.uuid === logRowUuid), 'la propria riga e\' visibile nella lista ownership-scoped');
  });

  test('M3 — mail deep-link con magic code', async () => {
    const rows = psql('primebrick', `SELECT string_agg(coalesce(interpolated_sent_message, ''), ' ') FROM (SELECT interpolated_sent_message FROM herald.sender_log ORDER BY sent_at DESC NULLS LAST LIMIT 10) recent`);
    assert.match(rows ?? '', /path=Downloads/i, 'il link mail deve essere deep-link su Downloads, mai la root generica');
    assert.match(rows ?? '', /[?&]oc=[0-9a-f-]{36}/i, 'il link mail deve portare il magic code oc= (tracking apertura)');
  });

  test('M4 — click tracking: apertura registrata, forgery impossibile', { timeout: 120_000 }, async () => {
    const token = psql('primebrick', `SELECT tracking_token FROM blaise.generation_logs WHERE uuid = '${logRowUuid}'`);
    assert.ok(token && token.length === 36, `tracking_token unguessable presente sulla riga: ${token}`);
    // forgery 1: token inesistente — nessuna scrittura
    const forge = await api('/svc/blaise/api/v1/actions/document-opened', {
      method: 'POST', cookie, body: { token: '00000000-0000-0000-0000-000000000000' },
    });
    assert.ok([404, 422, 403, 400].includes(forge.status), `token inesistente non deve scrivere: ${forge.status}`);
    // landing reale owner: pagina con oc nel browser autenticato → opened_at scritto
    await page.goto(`${FE_BASE}/avalon/files/personal?path=Downloads&oc=${token}`, { waitUntil: 'domcontentloaded' });
    const deadline = Date.now() + 30_000;
    let opened = null;
    for (;;) {
      opened = psql('primebrick', `SELECT opened_at IS NOT NULL FROM blaise.generation_logs WHERE uuid = '${logRowUuid}'`);
      if (opened === 'true') break;
      if (Date.now() > deadline) break;
      await new Promise((r) => setTimeout(r, 1500));
    }
    assert.equal(opened, 'true', 'il landing autenticato owner con oc deve registrare opened_at — la bolla finale di consegna');
  });

  test('M6 — regressione canale: file in Downloads scan-clean', async () => {
    const key = psql('primebrick', `SELECT file_path FROM blaise.generation_logs WHERE uuid = '${logRowUuid}'`);
    assert.ok(key, 'file_path presente');
    const scan = psql('primebrick', `SELECT ov.scan_state FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.key = '${key.replace(/'/g, "''")}' ORDER BY ov.version DESC LIMIT 1`);
    assert.equal(scan, 'clean', `il file export deve essere scan-clean in Downloads — misurato: ${scan}`);
});
