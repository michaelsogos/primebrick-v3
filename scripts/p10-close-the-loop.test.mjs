/**
 * p10-close-the-loop — spec RED del giro chiuso export (ordine utente 2026-12-29,
 * piano arch-compliance-center-document-generation.md P10 design W1-W3).
 *
 * Il risultato END-USER misurato, mai il meccanismo:
 *
 *   M1 — navigation + pagina richieste personale: l'attore (grant esplicito della
 *        leaf key, dottrina P9 — il seed ruolo base resta gap piattaforma ledgered)
 *        trova la leaf /blaise/requests nel payload /modules, apre la pagina nel
 *        browser reale, e vede la PROPRIA riga di export — la visibilita' che
 *        l'utente ha chiesto ("se non hai la navigation… io che cazzo vedo?").
 *   M2 — mail chrome conforme all'anatomia famiglia ratificata 2026-12-20: il
 *        render reale di document_ready (render_template_preview — la STESSA
 *        pipeline della dispatch) porta la banda orizzontale in testa, l'icona
 *        56px a sinistra del titolo, il logo orizzontale nel header — e l'URL
 *        del logo risponde 200 ANONIMAMENTE (il mail client non si autentica).
 *
 * Harness: attore USER effimero reale (mai admin — dottrina p9), browser
 * playwright contro il vite della LANE (5174), traffico pinnato alle istanze
 * lane (x-pb-instance-pin — la test door architetturale ratificata).
 *
 * Esecuzione: bun test scripts/p10-close-the-loop.test.mjs (dalla workspace lane)
 */

import assert from 'node:assert/strict';
import { test, beforeAll, afterAll } from 'bun:test';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralUserActor, loginActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const GW = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001';
const FE_PORT = process.env.P10_FE_PORT ?? '5174';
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

// Instance-pin lane doctrine (arch-dynamic-port-fabric S7): il traffico della
// lane si pinna alla propria istanza — senza pin la spec misurerebbe meta' il
// brick canonico pre-P10, un falso rosso/verde per costruzione.
const LANE_PINS = {};
function lanePinFor(code) {
  if (LANE_PINS[code]) return LANE_PINS[code];
  const row = psql('primebrick',
    `SELECT instance_id FROM public.service_registry WHERE code = '${code}' AND status = 'online' AND base_url LIKE '%compliance%' ORDER BY updated_at DESC LIMIT 1`);
  if (!row) throw new Error(`no online ${code} lane instance in the registry — the lane brick must be up before the spec runs`);
  LANE_PINS[code] = row;
  return row;
}

/** Il pin multi-valore (comma-separated, la forma ratificata E5): un header
 *  porta tutte le lane-istanze — per OGNI codice vince la propria istanza
 *  lane. Serve per /api/v1/modules, endpoint di lancelot stesso (mai proxy
 *  /svc/): il census nav è pin-aware ma solo se l'header lo raggiunge —
 *  unpinned vincerebbe il blaise canonico pre-P10 e la leaf sparirebbe. */
function allLanePins() {
  return ['crm', 'blaise', 'herald'].map((c) => lanePinFor(c)).join(',');
}

async function pinLaneTraffic(target) {
  for (const code of ['crm', 'blaise', 'herald']) {
    const pin = lanePinFor(code);
    await target.route(`**/svc/${code}/**`, async (route) => {
      const headers = { ...route.request().headers(), 'x-pb-instance-pin': pin };
      await route.continue({ headers });
    });
  }
  await target.route('**/api/v1/modules**', async (route) => {
    const headers = { ...route.request().headers(), 'x-pb-instance-pin': allLanePins() };
    await route.continue({ headers });
  });
}

async function api(path, { method = 'GET', cookie, body } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  for (const code of ['crm', 'blaise', 'herald']) {
    if (path.startsWith(`/svc/${code}/`)) headers['x-pb-instance-pin'] = lanePinFor(code);
  }
  if (path.startsWith('/api/v1/modules')) headers['x-pb-instance-pin'] = allLanePins();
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

// ── vite lane server: mai il 5173 drivex, mai uccidere server altrui ──
let viteProc = null;
let viteOwned = false;
async function ensureLaneFe() {
  const probe = await fetch(FE_BASE, { redirect: 'manual' }).then((r) => r.status).catch(() => 0);
  if (probe > 0) return;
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
const OPERATOR_INBOX = process.env.P10_OPERATOR_INBOX ?? 'about@primebrick.dev';
let actor = null;
let cookie = null;
let browser = null;
let ctx = null;
let page = null;

beforeAll(async () => {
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
  const cap = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  if (actor) await cap(destroyEphemeralActor(actor.username).catch(() => {}), 8_000);
  await cap(revokeFieldsecurityGrants().catch(() => {}), 4_000);
}, 30_000);

test('M0 — setup attore e browser', { timeout: 120_000 }, async () => {
  actor = await mintEphemeralUserActor(`e2e-p10-nav-${runTag}`, { email: OPERATOR_INBOX });
  await grantFieldsecurity(actor.username, [
    'customer.export', 'customer.read.all', 'access.crm.*', 'access.avalon.*',
    // la chiave derivata della leaf personale richieste — la grant esplicita
    // supplisce il seed ruolo base (gap piattaforma trasversale ledgered)
    'access.blaise.requests',
    // render_template_preview e' read-level sui template herald
    'herald.email_template.read.single',
  ]);
  cookie = `access_token=${await loginActor({ username: actor.username, password: actor.password })}`;
  ctx = await browser.newContext();
  page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await pinLaneTraffic(page);
});

test('M1 — navigation + pagina richieste: leaf nel modules, pagina renderizza la mia riga export', { timeout: 300_000 }, async () => {
  // 1. il payload /modules dell'attore porta la leaf — la voce di navigation
  //    personale che chiude il giro ("se non hai la navigation…")
  const mods = await api('/api/v1/modules', { cookie });
  assert.equal(mods.status, 200, `/modules status ${mods.status}`);
  assert.ok(
    JSON.stringify(mods.json).includes('/blaise/requests'),
    'la leaf /blaise/requests non esiste nel payload /modules — la navigation della pagina richieste personale manca (giro aperto)',
  );

  // 2. un export reale parte — la riga che la pagina deve mostrare
  const exp = await api('/svc/crm/api/v1/entities/customer/export', {
    method: 'POST', cookie,
    body: { file_type: 'xlsx' },
  });
  assert.ok([200, 201, 202].includes(exp.status), `export POST status ${exp.status}: ${exp.text.slice(0, 200)}`);

  // 3. browser reale: login form, poi la pagina richieste renderizza righe
  await loginViaForm(page, actor);
  await page.goto(`${FE_BASE}/blaise/requests`, { waitUntil: 'domcontentloaded' });
  const deadline = Date.now() + 240_000;
  let seen = false;
  for (;;) {
    await page.waitForLoadState('networkidle').catch(() => {});
    const rows = await page.locator('table tbody tr').count();
    if (rows > 0) { seen = true; break; }
    if (Date.now() > deadline) break;
    await page.waitForTimeout(4000);
    await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
  }
  assert.ok(seen, 'la pagina /blaise/requests non mostra alcuna riga — la visibilita end-user manca');
});

test('M2 — mail chrome: banda orizzontale + icona sinistra-titolo + logo, asset anonima 200', { timeout: 120_000 }, async () => {
  const rp = await api('/svc/herald/api/v1/actions/render_template_preview', {
    method: 'POST', cookie,
    body: { template_code: 'document_ready', language_iso: 'en-US', variables: { file_name: 'spec.xlsx', files_link: 'http://localhost/x' } },
  });
  assert.equal(rp.status, 200, `render_template_preview status ${rp.status}: ${rp.text.slice(0, 200)}`);
  const html = rp.json?.html ?? rp.json?.data?.html ?? rp.json?.result?.html ?? '';
  assert.ok(html.length > 0, `render_template_preview senza html — shape: ${Object.keys(rp.json ?? {}).join(',')}`);

  // banda orizzontale in testa — l'anatomia famiglia ratificata
  assert.ok(
    html.includes('pb-band') || /background(-color)?:\s*#2563eb/i.test(html),
    'banda orizzontale assente — il chrome famiglia (banda in testa alla mail) non c\'e\'',
  );
  // icona 56px a sinistra del titolo nella table-row del pattern
  assert.ok(
    /email\/v1\/[a-z0-9-]+\.png/.test(html) && html.includes('width="56"'),
    'icona 56px a sinistra del titolo assente nel chrome del document_ready',
  );
  // il logo orizzontale nel header — oggi spezzato per asset mancante + tunnel morto
  assert.ok(
    html.includes('email/v1/logo-mail.png'),
    'logo orizzontale assente nel header della mail',
  );

  // l'asset logo risponde 200 ANONIMAMENTE attraverso il gateway canonico —
  // il mail client non porta mai sessione; in UAT solo lancelot pubblica la
  // porta host. La sonda lane (3011) isola la diagnosi: lane-200/canonico-401
  // = gap di convergenza flotta (immagine baked pre-P10), entrambe rosse =
  // bug del codice esenzione in consegna.
  const laneProbe = await fetch(`http://127.0.0.1:3011/svc/avalon/api/v1/actions/serve_public_asset?key=${encodeURIComponent('email/v1/logo-mail.png')}`, { redirect: 'manual' }).catch(() => ({ status: 0 }));
  const probe = await fetch(`${GW}/svc/avalon/api/v1/actions/serve_public_asset?key=${encodeURIComponent('email/v1/logo-mail.png')}`, { redirect: 'manual' });
  assert.equal(probe.status, 200, `logo-mail.png non servita anonimamente dal gateway canonico (status ${probe.status}) — il logo resta invisibile nei client mail [diagnosi: lane-gateway status ${laneProbe.status} — ${laneProbe.status === 200 ? 'il codice in consegna e corretto, manca la convergenza flotta canonica' : 'il codice esenzione stesso fallisce'}]`);

  // la superficie PUBBLICA vera — quella che il mail client risolve: il base
  // url configurato in herald (il tunnel dev self-healing), internet →
  // cloudflare → filtro → gateway → avalon. Se il tunnel e' morto le immagini
  // nelle mail si spezzano anche con tutto il resto verde — esattamente il
  // sintomo che l'utente ha misurato ("il logo non si vede").
  const assetsBase = psql('primebrick', "SELECT value FROM herald.config_entries WHERE key = 'assets_base_url'").trim();
  assert.ok(assetsBase.startsWith('http'), `herald.assets_base_url non configurato (${assetsBase}) — le mail non portano alcun logo risolvibile`);
  const publicProbe = await fetch(`${assetsBase}${encodeURIComponent('email/v1/logo-mail.png')}`, { redirect: 'manual' }).catch((err) => ({ status: 0, err }));
  assert.equal(publicProbe.status, 200, `logo-mail.png irraggiungibile attraverso la superficie pubblica configurata (status ${publicProbe.status}) — il tunnel dev e' morto o il filtro non risponde: le immagini nelle mail restano spezzate per ogni client`);
  const iconProbe = await fetch(`${assetsBase}${encodeURIComponent('email/v1/file-check-sky.png')}`, { redirect: 'manual' }).catch(() => ({ status: 0 }));
  assert.equal(iconProbe.status, 200, `file-check-sky.png irraggiungibile pubblicamente (status ${iconProbe.status}) — l'icona del document_ready non si vede nel client`);
});
