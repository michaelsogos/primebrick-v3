/**
 * p11-translation-integrity — spec RED dell'ordine utente 2026-12-29:
 * "Tutto tradotto, non ci deve essere neanche una chiave fuori posto" +
 * "guardati tu col Playwright" + aggiornamento cache automatico a registration.
 *
 * Il risultato END-USER misurato, mai il meccanismo:
 *
 *   M1 — crawl browser italiano: le pagine della journey (nav, home, clienti
 *        + dialog export, /blaise/requests) non mostrano NESSUNA chiave raw
 *        nel testo renderizzato — il sintomo esatto che l'utente vede.
 *   M2 — matrice copertura: ogni chiave presente in qualunque translations
 *        table esiste in TUTTE le 7 lingue canoniche dello schema — la
 *        completezza che "tutto tradotto" significa in pratica.
 *   M3 — contratto freshness: una chiave scritta direttamente in tabella
 *        (la forma dei seed patch, che bypassano il CRUD gateway) diventa
 *        servita nel dict entro 30s SENZA flush manuale della cache.
 *   M4 — contratto floor: una chiave presente solo in en-GB non renderizza
 *        MAI raw in una richiesta it-IT — degrada all'inglese.
 *
 * Esecuzione: bun test scripts/p11-translation-integrity.test.mjs (dalla workspace lane)
 */

import assert from 'node:assert/strict';
import { test, beforeAll, afterAll } from 'bun:test';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralUserActor, loginActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const GW = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001';
const FE_PORT = process.env.P11_FE_PORT ?? '5174';
const FE_BASE = `http://localhost:${FE_PORT}`;
const FE_LANE_ROOT = 'D:/git/primebrick/_lanes/compliance/primebrick-fe-v3';
const feRequire = createRequire(FE_LANE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

function psql(db, sql) {
  // docker exec su Windows flake-a con exitCode≠0 e stderr VUOTO sotto
  // pressione di spawn (misurato in M5: centinaia di exec seriali, il daemon
  // ne rifiuta qualcuno senza messaggio). Un errore SQL vero stampa sempre
  // ERROR: — stderr vuoto = flake di trasporto, retry legittimo; stderr
  // pieno = errore vero, failure immediato.
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = Bun.spawnSync({
      cmd: ['docker', 'exec', 'postgres', 'psql', '-U', 'primebrick', '-d', db, '-tAX', '-c', sql],
      stdout: 'pipe', stderr: 'pipe',
    });
    if (r.exitCode === 0) return r.stdout.toString().trim();
    const err = r.stderr.toString().slice(0, 300);
    if (err.trim().length > 0) throw new Error(`psql failed: ${err}`);
  }
  throw new Error('psql failed: docker exec flake — 3 tentativi a stderr vuoto');
}

// M5 misura centinaia di chiavi: una docker-exec per chiave flake-a sotto
// Windows (misurato: exitCode≠0 a stderr vuoto anche con retry x3 — il daemon
// rifiuta spawn in raffica). La forma corretta: UNA query per schema a monte,
// diff client-side — da ~500 exec a ~10, e il censimento e' piu' veloce di
// un ordine di grandezza.
const SCHEMA_KEYS_CACHE = new Map();
function keysInSchema(schema) {
  if (!SCHEMA_KEYS_CACHE.has(schema)) {
    try {
      const rows = psql('primebrick', `SELECT DISTINCT key FROM ${schema}.translations`).split('\n').filter(Boolean);
      SCHEMA_KEYS_CACHE.set(schema, new Set(rows));
    } catch {
      SCHEMA_KEYS_CACHE.set(schema, new Set()); // schema senza tabella translations = zero chiavi servibili
    }
  }
  return SCHEMA_KEYS_CACHE.get(schema);
}
function keyExists(schema, key) {
  return keysInSchema(schema).has(key);
}

const LANE_PINS = {};
function lanePinFor(code) {
  if (LANE_PINS[code]) return LANE_PINS[code];
  const row = psql('primebrick',
    `SELECT instance_id FROM public.service_registry WHERE code = '${code}' AND status = 'online' AND base_url LIKE '%compliance%' ORDER BY updated_at DESC LIMIT 1`);
  if (!row) throw new Error(`no online ${code} lane instance in the registry`);
  LANE_PINS[code] = row;
  return row;
}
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

const LANCELOT_LANE = process.env.P11_LANCELOT_LANE ?? 'http://127.0.0.1:3011';

async function laneApi(path, { cookie } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${LANCELOT_LANE}${path}`, { method: 'GET', headers, redirect: 'manual' });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text, headers: res.headers };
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
    method, headers, redirect: 'manual',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text, headers: res.headers };
}

// vite lane — mai il 5173 dell'utente, mai uccidere server altrui
let viteProc = null;
async function ensureLaneFe() {
  const probe = await fetch(FE_BASE, { redirect: 'manual' }).then((r) => r.status).catch(() => 0);
  if (probe > 0) return;
  viteProc = spawn('node', ['node_modules/vite/bin/vite.js', 'dev', '--port', FE_PORT, '--strictPort'], {
    cwd: FE_LANE_ROOT, stdio: 'ignore', shell: false,
  });
  const deadline = Date.now() + 90_000;
  for (;;) {
    const s = await fetch(FE_BASE, { redirect: 'manual' }).then((r) => r.status).catch(() => 0);
    if (s > 0) return;
    if (Date.now() > deadline) throw new Error('lane vite never came up');
    await new Promise((r) => setTimeout(r, 1500));
  }
}

/** Il pattern della chiave raw: namespace noto + dot-path minuscolo 2+ segmenti. */
const RAW_KEY_RE = /\b(?:app|system|custom|blaise|herald|avalon|crm|bedivere|nimue|kay|chancellor|galahad|lancelot|drivex|job)(?:\.[a-z0-9_]+){2,}\b/g;

async function visibleRawKeys(page) {
  const text = await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let out = '';
    let node;
    while ((node = walker.nextNode())) {
      const el = node.parentElement;
      if (!el || el.closest('script,style,noscript')) continue;
      out += ' ' + (node.textContent ?? '');
    }
    for (const el of document.querySelectorAll('[placeholder],[aria-label],[title]')) {
      out += ' ' + (el.getAttribute('placeholder') ?? '') + ' ' + (el.getAttribute('aria-label') ?? '') + ' ' + (el.getAttribute('title') ?? '');
    }
    return out;
  });
  const hits = text.match(RAW_KEY_RE) ?? [];
  return [...new Set(hits)].sort();
}

let actor = null;
let cookie = null;
let browser = null;
let context = null;
let page = null;

beforeAll(async () => {
  await ensureLaneFe();
  // mint+grants+login nel hook con budget esteso — bun uccide gli hook a 5s di
  // default e la catena vault-custody del mint impiega ~50s a freddo (misurato).
  // Contratto harness: loginActor({username,password}) risolve il TOKEN nudo.
  // Override per finestre di churn iam (migrazione casdoor→ory): un attore
  // pooled sopravvissuto via env salta il mint senza cambiare il contratto.
  if (process.env.P11_ACTOR_USERNAME && process.env.P11_ACTOR_PASSWORD) {
    actor = { username: process.env.P11_ACTOR_USERNAME, password: process.env.P11_ACTOR_PASSWORD, pooled: true };
  } else {
    actor = await mintEphemeralUserActor();
    await grantFieldsecurity(actor.username, [
      'customer.export', 'customer.read.all', 'access.crm.*', 'access.avalon.*',
      'access.blaise.*', 'access.system.*',
    ]);
  }
  cookie = `access_token=${await loginActor({ username: actor.username, password: actor.password })}`;
  browser = await chromium.launch();
  context = await browser.newContext({ locale: 'it-IT', extraHTTPHeaders: { 'accept-language': 'it-IT,it;q=0.9' } });
  await pinLaneTraffic(context);
  page = await context.newPage();
}, 180_000);

afterAll(async () => {
  try { await browser?.close(); } catch { /* best-effort */ }
  try { if (viteProc) viteProc.kill(); } catch { /* best-effort */ }
  // l'attore pooled (override anti-churn iam) NON e' di proprieta' della spec:
  // mai revocare i suoi grant ne' distruggerlo — sopravvive per i run futuri
  if (actor && !actor.pooled) {
    try { await revokeFieldsecurityGrants(actor.username); } catch { /* best-effort */ }
    try { await destroyEphemeralActor(actor.username); } catch { /* best-effort */ }
  }
  try { psql('primebrick', `DELETE FROM blaise.translations WHERE key LIKE 'blaise.p11probe.%'`); } catch { /* best-effort */ }
}, 180_000);

test('M1 — crawl italiano: nav + home + clienti + dialog export + pagina richieste senza chiavi raw', { timeout: 300_000 }, async () => {
  await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[type="password"]', { timeout: 30_000 });
  await page.fill('input[type="text"]', actor.username);
  await page.fill('input[type="password"]', actor.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30_000 }).catch(() => {});
  const dismiss = page.locator('[data-testid="auth-method-enforcer-dismiss-button"]');
  if (await dismiss.count()) await dismiss.click().catch(() => {});
  await page.waitForTimeout(4000);

  const inventory = {};
  inventory['home+nav'] = await visibleRawKeys(page);

  await page.goto(`${FE_BASE}/crm/customer`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(5000);
  inventory['crm/customer'] = await visibleRawKeys(page);

  const exportBtn = page.locator('[data-testid="elt-export-button"], button:has-text("Export"), button:has-text("Esporta")').first();
  if (await exportBtn.count()) {
    await exportBtn.click().catch(() => {});
    await page.waitForTimeout(2500);
    inventory['export-dialog'] = await visibleRawKeys(page);
    await page.keyboard.press('Escape').catch(() => {});
  }

  await page.goto(`${FE_BASE}/blaise/requests`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(5000);
  inventory['blaise/requests'] = await visibleRawKeys(page);

  const total = Object.values(inventory).flat();
  const report = Object.entries(inventory).map(([where, keys]) => `${where}: [${keys.slice(0, 10).join(', ')}${keys.length > 10 ? ` …+${keys.length - 10}` : ''}]`).join(' | ');
  assert.equal(total.length, 0, `chiavi raw visibili nel browser italiano — ${report}`);
});

test('M2 — matrice copertura: ogni chiave esiste in tutte le 7 lingue canoniche dello schema', { timeout: 120_000 }, async () => {
  const LANGS = ['de-DE', 'en-GB', 'en-US', 'es-ES', 'fr-FR', 'it-IT', 'pt-PT'];
  const schemas = psql('primebrick',
    `SELECT table_schema FROM information_schema.tables WHERE table_name = 'translations' AND table_schema NOT IN ('pg_catalog','information_schema','partman') ORDER BY table_schema`
  ).split('\n').filter(Boolean);
  assert.ok(schemas.length > 0, 'nessuno schema translations trovato — census rotto');
  const gaps = [];
  for (const schema of schemas) {
    const rows = psql('primebrick',
      `SELECT key, string_agg(DISTINCT language, ',' ORDER BY language) AS langs FROM ${schema}.translations GROUP BY key`
    ).split('\n').filter(Boolean);
    for (const row of rows) {
      const pipe = row.lastIndexOf('|');
      const key = row.slice(0, pipe);
      const present = row.slice(pipe + 1).split(',');
      if (key.includes('.p11probe.')) continue;
      const missing = LANGS.filter((l) => !present.includes(l));
      if (missing.length > 0) gaps.push(`${schema}|${key}|manca:${missing.join(',')}`);
    }
  }
  const bySchema = {};
  for (const g of gaps) { const s = g.split('|')[0]; bySchema[s] = (bySchema[s] ?? 0) + 1; }
  assert.equal(gaps.length, 0,
    `copertura incompleta — chiavi con lingue mancanti per schema: ${JSON.stringify(bySchema)} — esempi: ${gaps.slice(0, 6).join(' ; ')}`);
});

test('M3 — contratto freshness: chiave scritta via SQL diretto servita entro 30s senza flush manuale', { timeout: 60_000 }, async () => {
  psql('primebrick', `DELETE FROM blaise.translations WHERE key = 'blaise.p11probe.freshness'`);
  psql('primebrick', `INSERT INTO blaise.translations (key, language, value, created_by, updated_by) VALUES ('blaise.p11probe.freshness', 'it-IT', 'sonda-freschezza-p11', 'p11-spec', 'p11-spec')`);
  const deadline = Date.now() + 30_000;
  let served = false;
  let lastStatus = 0;
  while (Date.now() < deadline) {
    const res = await laneApi(`/api/v1/system/translations/blaise/it-IT`, { cookie });
    lastStatus = res.status;
    const dict = res.json ?? {};
    if (dict['blaise.p11probe.freshness'] === 'sonda-freschezza-p11') { served = true; break; }
    await new Promise((r) => setTimeout(r, 2000));
  }
  psql('primebrick', `DELETE FROM blaise.translations WHERE key = 'blaise.p11probe.freshness'`);
  assert.ok(served, `chiave seed-style mai servita entro 30s (ultimo status ${lastStatus}) — la cache non si aggiorna da sola`);
});

test('M4 — contratto floor: chiave solo-en-GB mai raw in una richiesta it-IT', { timeout: 60_000 }, async () => {
  psql('primebrick', `DELETE FROM blaise.translations WHERE key = 'blaise.p11probe.floor'`);
  psql('primebrick', `INSERT INTO blaise.translations (key, language, value, created_by, updated_by) VALUES ('blaise.p11probe.floor', 'en-GB', 'floor-probe-english', 'p11-spec', 'p11-spec')`);
  const deadline = Date.now() + 30_000;
  let verdict = 'mai-servita';
  while (Date.now() < deadline) {
    const res = await laneApi(`/api/v1/system/translations/blaise/it-IT`, { cookie });
    const dict = res.json ?? {};
    const got = dict['blaise.p11probe.floor'];
    if (got === 'floor-probe-english') { verdict = 'floor-ok'; break; }
    if (got !== undefined) { verdict = `valore-inatteso:${got}`; break; }
    await new Promise((r) => setTimeout(r, 2000));
  }
  psql('primebrick', `DELETE FROM blaise.translations WHERE key = 'blaise.p11probe.floor'`);
  assert.equal(verdict, 'floor-ok', `chiave solo-en-GB in dict it-IT: ${verdict} — senza floor la chiave tecnica raggiunge l'utente italiano raw`);
});

// ─── M5 — censimento statico: ogni chiave che la piattaforma puo' referenziare ─
// Il buco cieco misurato dalla prova del 9 utente (2026-12-29 sera): la matrice
// M2 valida solo chiavi che ESISTONO in almeno una lingua — una chiave mai
// seedata e' invisibile. Qui la verita' si ribalta: l'universo delle chiavi si
// estrae dalle DICHIARAZIONI (registry nav tree ricorsivo, routes census,
// convenzione gruppi <code>.nav.groups.<id>, entity meta label_keys) e ogni
// chiave referenziabile deve ESISTERE nel DB — poi M2 copre le 7 lingue.
test('M5 — censimento statico: ogni chiave referenziata da nav/routes/meta esiste nel DB', { timeout: 300_000 }, async () => {
  const referenced = new Map(); // key -> fonte
  const compositionInputs = new Map(); // pluralKey -> fonte — input di composizione obbligatori
  // 1. registry canonical instances (mai lane — la verita' di produzione)
  const rows = psql('primebrick',
    `SELECT code, endpoints::text FROM public.service_registry WHERE status = 'online' AND base_url NOT LIKE '%compliance%' AND base_url NOT LIKE '%security%' AND base_url NOT LIKE '%drivex%' AND base_url NOT LIKE '%iam%' AND base_url NOT LIKE '%py-%' AND base_url NOT LIKE '%rs-%' AND base_url NOT LIKE '%uix%' AND endpoints IS NOT NULL`
  ).split('\n').filter(Boolean);
  assert.ok(rows.length > 0, 'registry vuoto — census rotto');
  const walkNav = (nodes, code, out, composed = new Set()) => {
    for (const n of nodes ?? []) {
      if (n.label_key && !composed.has(n.label_key)) out.set(n.label_key, `${code}.nav.${n.id ?? '?'}`);
      if (n.kind === 'group' && !n.label_key && n.id) {
        out.set(`${code}.nav.groups.${n.id}`, `${code}.nav.groups-convenzione.${n.id}`);
      }
      if (n.children) walkNav(n.children, code, out, composed);
    }
  };
  const services = [];
  for (const row of rows) {
    const pipe = row.indexOf('|');
    const code = row.slice(0, pipe);
    let endpoints;
    try { endpoints = JSON.parse(row.slice(pipe + 1)); } catch { continue; }
    // forma registry misurata: endpoints.nav = oggetto modulo {nav[], routes[]},
    // endpoints.entities = lista entita' al top level
    const mod = endpoints.nav ?? {};
    services.push({ code, endpoints });
    // composition doctrine (gate REDUNDANT_NAV_SEED, service-lifecycle-subscriber.ts):
    // le label_key di rotte kind list/dict con entity sono COMPOSTE per costruzione —
    // dict = plurale entita', list = app.nav.list_prefix + plurale. Mai seedate,
    // mai esigibili nel DB: l'input di composizione (entities.<entity>.plural) e'
    // cio' che va asserito. Lo raccogliamo a parte sotto.
    const composed = new Set();
    for (const r of mod.routes ?? []) {
      if ((r.kind === 'list' || r.kind === 'dict') && typeof r.entity === 'string' && r.entity) {
        if (r.label_key) composed.add(r.label_key);
        compositionInputs.set(`${code}.entities.${r.entity}.plural::${code}.routes.${r.route ?? r.entity}`);
      } else if (r.label_key) {
        referenced.set(r.label_key, `${code}.routes.${r.route ?? r.id ?? '?'}`);
      }
    }
    walkNav(mod.nav, code, referenced, composed);
  }
  // 2. entity meta label_keys — le colonne renderizzate dalle tabelle generiche
  const schemas = new Set();
  const metaFailures = [];
  for (const { code, endpoints } of services) {
    const schema = code.replace(/^primebrick-/, '');
    schemas.add(schema);
    const entitiesDecl = endpoints.entities;
    const names = Array.isArray(entitiesDecl) ? entitiesDecl.map((e) => (typeof e === 'string' ? e : e?.name ?? e?.entity)).filter(Boolean) : [];
    for (const ent of names) {
      try {
        const res = await api(`/svc/${code}/api/v1/entities/${ent}/meta`, { cookie });
        if (res.status !== 200) {
          // HTTP 400 e' il contratto deliberato della piattaforma per entita' senza
          // meta dichiarato (precedente 2026-12-29: nimue.ai_conversation/ai_message —
          // ownership-scoped nav:false, renderizzate dalla chat custom, MAI dalle
          // tabelle generiche: nessun label_key raggiunge l'utente via meta, niente
          // da censire). Tutto il resto (500/rete/timeout) e' un meta che DOVREBBE
          // servire e non serve — il silenzio qui e' il buco che ha nascosto il
          // debito field-labels per mesi: fallimento rumoroso, mai skip.
          if (res.status !== 400) metaFailures.push(`${code}.${ent} → HTTP ${res.status}`);
          continue;
        }
        const meta = res.json?.meta ?? res.json ?? {};
        const cols = meta.columns ?? meta.fields ?? [];
        for (const col of cols) {
          const lk = col.label_key ?? col.labelKey;
          if (lk) referenced.set(lk, `${code}.meta.${ent}.${col.key ?? col.name ?? '?'}`);
          const tk = col.tooltip_key ?? col.tooltipKey;
          if (tk) referenced.set(tk, `${code}.meta.${ent}.tooltip`);
        }
        if (meta.singular_key) referenced.set(meta.singular_key, `${code}.meta.${ent}.singular`);
        if (meta.plural_key) referenced.set(meta.plural_key, `${code}.meta.${ent}.plural`);
      } catch { metaFailures.push(`${code}.${ent} → eccezione di rete`); }
    }
  }
  // 3. ogni chiave referenziata deve esistere nel DB del suo schema
  const missing = [];
  for (const [key, source] of referenced) {
    if (key.includes('.p11probe.')) continue;
    // app.* e' il namespace condiviso della shell — vive in public.translations
    // (misura: 8715 righe app.* in public, zero schema app nel catalogo)
    const prefix = key.split('.')[0];
    const schema = prefix === 'app' ? 'public' : prefix;
    const exists = keyExists(schema, key) ? '1' : '0';
    if (exists === '0') missing.push(`${key} (${source})`);
  }
  // 4. fe-chunk keys — i chunk module-owned referenziano chiavi col proprio
  //    t() interno: la trappola storage.credential_secret.* (chiavi con prefisso
  //    che NESSUN dict serve) e' stata scoperta solo per ispezione — mai piu'.
  //    Il censimento legge i sorgenti fe del checkout canonico e verifica che
  //    il prefisso di ogni chiave abbia un proprietario che la possa servire.
  const US_CANONICAL = process.env.P11_US_ROOT ?? 'D:/git/primebrick/primebrick-us-v3';
  const feChunkMissing = [];
  const fs = await import('node:fs');
  const path = await import('node:path');
  const dictOwners = new Set(['app', 'system', 'custom']);
  for (const svc of services) dictOwners.add(svc.code.replace(/^primebrick-/, '').replace(/-/g, '_'));
  for (const svc of services) {
    const brick = svc.code.replace(/^primebrick-/, '');
    for (const feRoot of [path.join(US_CANONICAL, brick, 'fe', 'src'), path.join(US_CANONICAL, brick, 'fe')]) {
      if (!fs.existsSync(feRoot)) continue;
      const stack = [feRoot];
      while (stack.length) {
        const dir = stack.pop();
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            if (!['dist', 'node_modules'].includes(entry.name)) stack.push(full);
            continue;
          }
          if (!/\.(svelte|ts|js)$/.test(entry.name)) continue;
          const src = fs.readFileSync(full, 'utf8');
          for (const m of src.matchAll(/\bt\(\s*['`]([a-z][a-z0-9_]+(?:\.[a-z0-9_]+){2,})['`]/g)) {
            const key = m[1];
            const prefix = key.split('.')[0];
            if (!dictOwners.has(prefix)) {
              feChunkMissing.push(`${key} (${brick}/fe — prefisso '${prefix}' senza proprietario: nessun dict la servira' mai)`);
              continue;
            }
            const schema = prefix === 'app' ? 'public' : prefix;
            const exists = keyExists(schema, key) ? '1' : '0';
            if (exists === '0') feChunkMissing.push(`${key} (${brick}/fe)`);
          }
        }
      }
      break;
    }
  }
  assert.equal(feChunkMissing.length, 0,
    `chiavi referenziate dai chunk fe mai seedate o senza proprietario (${feChunkMissing.length}): ${feChunkMissing.slice(0, 10).join(' ; ')}`);

  assert.equal(missing.length, 0,
    `chiavi referenziate mai seedate (${missing.length}): ${missing.slice(0, 10).join(' ; ')}`);
  assert.equal(metaFailures.length, 0,
    `meta endpoint irraggiungibili (${metaFailures.length}) — il censimento e' incompleto e il silenzio nasconde debito: ${metaFailures.slice(0, 8).join(' ; ')}`);

  // composition inputs: ogni rotta entita' compone la label dal plurale — se manca,
  // la chiave raw raggiunge l'utente ESATTAMENTE come una chiave mai seedata
  // (misura utente 2026-12-29: bedivere.settings.nav.sequences raw perche'
  // bedivere.entities.sequence.plural non esisteva).
  const missingInputs = [];
  for (const [compound, source] of compositionInputs) {
    const [pluralKey] = compound.split('::');
    const schema = pluralKey.split('.')[0];
    if (!keyExists(schema, pluralKey)) missingInputs.push(`${pluralKey} (${source})`);
  }
  assert.equal(missingInputs.length, 0,
    `input di composizione mancanti (${missingInputs.length}) — le label entita' non possono comporsi: ${missingInputs.slice(0, 8).join(' ; ')}`);
});

// ─── M6 — module-assets serviti: le pagine module-owned devono rispondere ─────
// La pagina conformita' dell'utente e' morta in 404 perche' il Dockerfile
// produzione non copia fe/dist — ogni brick con pagine proprie deve servirle.
// Misura per-istanza: il gateway fa round-robin fra canonico e lane, quindi una
// sonda singola e' una lotteria — ogni istanza online va provata direttamente
// nel suo container, e il filesystem /app/fe/dist va ispezionato per costruzione.
test('M6 — module-assets: le pagine module-owned dei brick rispondono 200, mai 404', { timeout: 120_000 }, async () => {
  const targets = [
    ['bedivere', 'compliance-pages.js'],
    ['py_boilerplate', 'boilerplate-pages.js'],
  ];
  const failures = [];
  for (const [svc, asset] of targets) {
    // ogni istanza online del servizio — niente lotteria round-robin
    const rows = psql('primebrick',
      `SELECT instance_id, base_url FROM public.service_registry WHERE code='${svc}' AND status='online'`
    ).split('\n').filter(Boolean);
    if (!rows.length) failures.push(`${svc}: nessuna istanza online nel registry`);
    for (const row of rows) {
      const pipe = row.indexOf('|');
      const instanceId = row.slice(0, pipe);
      const baseUrl = row.slice(pipe + 1);
      const cname = baseUrl.match(/^https?:\/\/([a-z0-9_-]+):\d+/i)?.[1];
      // 1. filesystem: il payload deve esistere nel container — shape produzione
      //    (/app/fe/dist) oppure dev-mount lane (workspace montato sotto /mnt/host)
      if (cname && !cname.startsWith('host.')) {
        const fsProbe = Bun.spawnSync({
          cmd: ['docker', 'exec', cname, 'sh', '-c',
            `(ls /app/fe/dist/${asset} 2>/dev/null || ls /mnt/host/d/git/primebrick/_lanes/*/primebrick-us-v3/${svc}/fe/dist/${asset} 2>/dev/null) && echo PRESENT || echo MISSING`],
          stdout: 'pipe', stderr: 'pipe',
        });
        if (!fsProbe.stdout.toString().includes('PRESENT')) {
          failures.push(`${svc}/${asset} assente dal filesystem di ${cname} — immagine senza fe/dist`);
          continue;
        }
      }
      // 2. HTTP via gateway con pin deterministico sull'istanza
      const headers = { Cookie: cookie, 'x-pb-instance-pin': instanceId };
      const res = await fetch(`${GW}/svc/${svc}/api/v1/module-assets/${asset}`, { headers, redirect: 'manual' });
      if (res.status !== 200) failures.push(`${svc}/${asset} @${instanceId.slice(0, 8)} → HTTP ${res.status}`);
    }
  }
  assert.equal(failures.length, 0, `module-assets irraggiungibili: ${failures.join(' ; ')} — la pagina module-owned muore nel browser`);
});
