// spec-q1-quota-breakdown — definitiva RED/GREEN per la slice quota-breakdown.
// Ratifiche utente 2026-12-28 (verbatim nel piano):
//   - la quota explorer diventa la StorageBreakdownBar canonica generalizzata:
//     anatomia completa (testo sopra-sx, % sopra-dx, barra stacked, legenda
//     sotto) dentro la strip che diventa una toolbar vera (bg-muted/30)
//   - segmenti: file correnti un blu + cronologia versioni un altro blu;
//     quando il residuo raggiunge la prima soglia alerting (warn_level != none)
//     ENTRAMBI rossi — scuro/chiaro mirror dei blu. MAI ambra.
//   - tree pane stesso grigio toolbar.
// Verita' END-USER codificate:
//   W1: files_usage serve live_bytes+history_bytes+warn_level (regression wire)
//   T1: le chiavi legenda esistono in avalon.translations (en-GB+it-IT)
//   D1: la strip explorer contiene il componente canonico (testid storage-breakdown-bar)
//   D2: la barra ha 2 segmenti nei due blu ratificati (stato sotto-soglia)
//   D3: legenda visibile con 2 voci e byte non nulli
//   D4: testo "usati di quota" e percentuale visibili
//   D5: strip e tree hanno lo STESSO colore di sfondo computato, diverso dal
//       fondo pagina — il grigio toolbar e' un fatto visivo, non una classe
//   D7: stato rosso — override quota minuscolo => entrambi i segmenti rossi
//       mirror; cleanup override alla fine
// Exit 1 = RED, 0 = GREEN. Harness: playwright fe-v3 + psql dinamico.

process.env.VAULT_PROBE_CONTAINER ??= 'avalon-drivex';

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

// il nome del container postgres e' fleet-volatile (misurato 2026-12-28) —
// risoluzione dinamica, mai hardcoded (lezione rs-lane entity-crud-rs).
let pgName = '';
function pgContainer() {
  if (!pgName) {
    const r = spawnSync('docker', ['ps', '--format', '{{.Names}}'], { encoding: 'utf8' });
    const names = (r.stdout ?? '').split('\n').filter(Boolean);
    pgName = names.find((n) => n === 'postgres') ?? names.find((n) => n.includes('postgres')) ?? '';
    if (!pgName) throw new Error('nessun container postgres in flotta');
  }
  return pgName;
}
function psql(sql) {
  const r = spawnSync('docker', ['exec', pgContainer(), 'psql', '-U', 'primebrick', 'primebrick', '-tAc', sql], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql failed: ${(r.stderr ?? '').slice(0, 300)}`);
  return r.stdout.trim();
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

const FILES_URL = '/avalon/files/personal';
const RUN = Date.now() % 100000;
const FILE_NAME = `q1-prova-${RUN}.txt`;
const BLUE_CURRENT = 'rgb(37, 99, 235)';   // #2563eb — file correnti
const BLUE_HISTORY = 'rgb(147, 197, 253)'; // #93c5fd — cronologia versioni
const RED_CURRENT = 'rgb(185, 28, 28)';    // #b91c1c — mirror scuro
const RED_HISTORY = 'rgb(252, 165, 165)';  // #fca5a5 — mirror chiaro

test('spec-q1: quota breakdown canonica nella strip explorer', { timeout: 300_000 }, async (t) => {
  const actor = await mintEphemeralAdminActor('q1_quota');
  await grantFieldsecurity(actor.username, ['access.avalon.*']);
  t.after(async () => {
    try { await destroyEphemeralActor('q1_quota'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await loginViaForm(page, actor);

  // seme end-user: un file caricato due volte — la seconda versione crea
  // cronologia reale, entrambi i segmenti non-zero per costruzione.
  await page.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
  const input = page.locator('[data-testid="explorer-upload-input"]');
  await input.setInputFiles({ name: FILE_NAME, mimeType: 'text/plain', buffer: Buffer.from(`versione-uno-${RUN}`, 'utf8') });
  await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${FILE_NAME}`, { timeout: 30_000 });
  await input.setInputFiles({ name: FILE_NAME, mimeType: 'text/plain', buffer: Buffer.from(`versione-due-piu-lunga-${RUN}`, 'utf8') });
  await page.waitForTimeout(2500); // la seconda versione completa il multipart

  // ── W1: il wire serve la breakdown onesta ────────────────────────────
  await test('W1: files_usage serve live+history+warn_level', async () => {
    const token = await loginActor(actor);
    const pin = psql("SELECT instance_id FROM public.service_registry WHERE code='avalon' AND status='online' AND base_url LIKE '%drivex%' ORDER BY updated_at DESC LIMIT 1");
    const res = await fetch('http://localhost:3001/svc/avalon/api/v1/actions/files_usage', {
      method: 'POST',
      headers: { cookie: `access_token=${token}`, 'x-pb-instance-pin': pin, 'content-type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(res.status, 200, `files_usage status ${res.status}`);
    const usage = await res.json();
    assert.ok('live_bytes' in usage && 'history_bytes' in usage && 'warn_level' in usage, `wire shape: ${Object.keys(usage).join(',')}`);
  });

  // ── T1: le chiavi legenda esistono ───────────────────────────────────
  await test('T1: avalon.files.quota.seg_current/seg_history in en-GB+it-IT', async () => {
    const rows = psql("SELECT key || '|' || language FROM avalon.translations WHERE key IN ('avalon.files.quota.seg_current','avalon.files.quota.seg_history') ORDER BY key, language");
    const lines = rows.split('\n').filter(Boolean);
    assert.equal(lines.length, 4, `attese 4 righe (2 chiavi x 2 lingue), trovate: ${rows}`);
  });

  // ── D1-D5: il DOM della strip sul cammino reale ──────────────────────
  await page.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
  await page.waitForTimeout(2000); // la quota carica asincrona

  await test('D1: la strip contiene il componente canonico storage-breakdown-bar', async () => {
    const count = await page.locator('[data-testid="storage-breakdown-bar"]').count();
    assert.ok(count >= 1, 'nessun storage-breakdown-bar nel DOM explorer');
  });

  await test('D2: due segmenti nei due blu ratificati', async () => {
    const bar = page.locator('[data-testid="storage-breakdown-bar"]').first();
    const colors = await bar.locator('div[style*="background-color"]').evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
    assert.equal(colors.length, 2, `attesi 2 segmenti, trovati ${colors.length}: ${JSON.stringify(colors)}`);
    assert.ok(colors.includes(BLUE_CURRENT), `blu correnti mancante: ${JSON.stringify(colors)}`);
    assert.ok(colors.includes(BLUE_HISTORY), `blu cronologia mancante: ${JSON.stringify(colors)}`);
  });

  await test('D3: legenda visibile con 2 voci', async () => {
    const zone = page.locator('[data-testid="storage-breakdown-bar"]').first().locator('..');
    const dots = await zone.locator('span.rounded-full').count();
    assert.ok(dots >= 2, `pallini legenda < 2: ${dots}`);
  });

  await test('D4: testo usati-di-quota e percentuale visibili', async () => {
    const zone = page.locator('[data-testid="storage-breakdown-bar"]').first().locator('..');
    const text = await zone.innerText();
    assert.match(text, /\d+\s*(B|KB|MB|GB)/i, `testo byte mancante: ${text.slice(0, 120)}`);
    assert.match(text, /%/, `percentuale mancante: ${text.slice(0, 120)}`);
  });

  await test('D5: strip e tree stesso grigio computato, mai trasparente', async () => {
    const probe = await page.evaluate(() => {
      const strip = document.querySelector('[data-testid="explorer-strip"]');
      const tree = document.querySelector('[data-testid="explorer-tree"]');
      if (!strip || !tree) return { error: `strip=${!!strip} tree=${!!tree}` };
      return {
        strip: getComputedStyle(strip).backgroundColor,
        tree: getComputedStyle(tree).backgroundColor,
      };
    });
    assert.ok(!probe.error, `elementi mancanti: ${probe.error}`);
    assert.equal(probe.strip, probe.tree, `strip ${probe.strip} != tree ${probe.tree}`);
    assert.notEqual(probe.strip, 'rgba(0, 0, 0, 0)', 'sfondo strip trasparente — il grigio toolbar non c\'e\'');
  });

  // ── D7: il rosso alla prima soglia — ermetico via override di namespace ──
  await test('D7: warn attivo => entrambi i segmenti rossi mirror', async () => {
    const nsRow = psql(`SELECT namespace_uuid FROM avalon.objects WHERE key LIKE '%${FILE_NAME}' LIMIT 1`);
    assert.ok(nsRow.length > 10, `namespace non risolto per il seme: ${nsRow}`);
    // cap 30 byte: l'uso (due versioni ~50 byte) supera la soglia per costruzione
    psql(`INSERT INTO avalon.quota_policies (namespace_uuid, cap_bytes, created_by, updated_by) VALUES ('${nsRow}', 30, 'system', 'system') ON CONFLICT DO NOTHING`);
    t.after(() => { try { psql(`DELETE FROM avalon.quota_policies WHERE namespace_uuid = '${nsRow}' AND cap_bytes = 30`); } catch { /* best effort */ } });
    try {
      await page.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-testid="storage-breakdown-bar"]', { timeout: 20_000 });
      await page.waitForTimeout(2000);
      const colors = await page.locator('[data-testid="storage-breakdown-bar"]').first().locator('div[style*="background-color"]').evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
      assert.ok(colors.includes(RED_CURRENT), `rosso correnti mancante: ${JSON.stringify(colors)}`);
      assert.ok(colors.includes(RED_HISTORY), `rosso cronologia mancante: ${JSON.stringify(colors)}`);
    } finally {
      // cleanup immediato — nessuna prova successiva eredita il rosso
      try { psql(`DELETE FROM avalon.quota_policies WHERE namespace_uuid = '${nsRow}' AND cap_bytes = 30`); } catch { /* best effort */ }
    }
  });

  await browser.close();
});
