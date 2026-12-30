/**
 * security-anomaly-export-template-proof — SPEC DEFINITIVA end-user del
 * completamento superficie export GDPR su security_anomaly (follow-up T6.1,
 * piano arch-security-detection-alerting-breach-response).
 *
 * Cosa certifica questa spec, dal punto di vista dell'utente e dell'auditor:
 *
 *   M1 — il click export su security_anomaly è un ack immediato: POST
 *        /svc/bedivere/api/v1/entities/security_anomaly/export risponde 202
 *        con l'identità della generazione. Senza sessione 401.
 *   M2 — la generazione COMPLETA: generation_logs raggiunge done con
 *        output_object_uuid e path Downloads/ — il template door del brick
 *        owner serve il layout (era il RED: "export template missing").
 *   M3 — il contenuto è vero: i byte csv scaricati dalla porta user-context
 *        di avalon portano le 7 colonne della superficie meta (anomaly_type,
 *        severity, actor, ip, subject, service_code, detected_at) e le righe
 *        sono esattamente quelle che l'admin vede in list — mai di più, mai di meno.
 *   M4 — il percorso binario xlsx è vivo: export file_type=xlsx completa e i
 *        byte iniziano col magic PK zip di un xlsx valido (stesso template,
 *        doppia derivazione del motore).
 *   M5 — bonus di catena: la pull di 65+ righe supera la soglia mass-export
 *        configurata (50) — l'anomalia MASS_EXPORT nasce nella pull door,
 *        la via di detection mai dimostrata live prima d'ora.
 *
 * Esecuzione: bun test scripts/security-anomaly-export-template-proof.test.mjs
 * Precondizione di determinismo: esattamente UNA istanza bedivere online
 * (la lane) — verificata in beforeAll, mai assunta.
 */

import assert from 'node:assert/strict';
import { test, beforeAll, afterAll } from 'bun:test';
import { randomBytes } from 'node:crypto';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const GW = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001';
const PG_CONTAINER = process.env.PG_CONTAINER ?? 'postgres';
const PG_USER = process.env.PG_USER ?? 'primebrick';

function psql(db, sql) {
  const r = Bun.spawnSync({
    cmd: ['docker', 'exec', PG_CONTAINER, 'psql', '-U', PG_USER, '-d', db, '-tAX', '-c', sql],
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

async function waitFor(cond, { timeoutMs = 120_000, stepMs = 2_000, label = 'condition' } = {}) {
  const start = Date.now();
  for (;;) {
    const v = await cond();
    if (v) return v;
    if (Date.now() - start > timeoutMs) throw new Error(`timeout waiting for ${label}`);
    await new Promise((r) => setTimeout(r, stepMs));
  }
}

/** Scarica i byte dell'artifact dalla porta user-context di avalon — mai
 *  magic-link anonimi (dottrina p8). */
async function downloadArtifact(cookie, objectUuid) {
  const dl = await waitFor(async () => {
    const r = await api('/svc/avalon/api/v1/actions/create_presigned_download_url', {
      method: 'POST', cookie, body: { object_uuid: objectUuid },
    });
    if (r.status === 200 || r.status === 201) return r;
    if (r.status === 403 && r.text.includes('SCAN_GATE')) return null;
    throw new Error(`download ticket: ${r.status} ${r.text.slice(0, 150)}`);
  }, { label: 'download ticket (scan writeback)', timeoutMs: 90_000, stepMs: 3_000 });
  const ticketUrl = dl.json?.url ?? dl.json?.download_url;
  assert.ok(ticketUrl, 'download ticket url present');
  const fileRes = await fetch(ticketUrl.startsWith('http') ? ticketUrl : `${GW}${ticketUrl}`, {
    headers: { Cookie: cookie },
  });
  assert.equal(fileRes.status, 200, `file download: ${fileRes.status}`);
  return Buffer.from(await fileRes.arrayBuffer());
}

/** Sottomette un export e attende il done — ritorna { generationId, filePath, objectUuid }. */
async function exportToDone(cookie, fileType) {
  const submit = await api('/svc/bedivere/api/v1/entities/security_anomaly/export', {
    method: 'POST', cookie, body: { file_type: fileType, locale: 'en-GB' },
  });
  assert.equal(submit.status, 202, `submit ${fileType}: ${submit.status} ${submit.text.slice(0, 200)}`);
  const generationId = submit.json?.generation_uuid ?? submit.json?.uuid;
  assert.ok(generationId, 'generation id in ack');
  const doneRow = await waitFor(() => {
    const r = psql('primebrick', `SELECT status, file_path, output_object_uuid FROM blaise.generation_logs WHERE request_uuid = '${generationId}'`);
    return r.startsWith('done') ? r : null;
  }, { label: `generation ${fileType} to reach done`, timeoutMs: 300_000 });
  const [, filePath, objectUuid] = doneRow.split('|');
  assert.ok(filePath?.startsWith('Downloads/'), `delivery path must be user Downloads, got ${filePath}`);
  assert.ok(objectUuid?.length > 10, 'output object uuid must be present');
  return { generationId, filePath, objectUuid };
}

let admin = null;
let runStartedAt = 0;
const createdUsers = [];

beforeAll(async () => {
  // Precondizione di determinismo: UNA sola istanza bedivere online — era-mix
  // renderebbe la misura una lotteria (lezione misurata ieri).
  const online = psql('primebrick', `SELECT count(*) FROM public.service_registry WHERE code = 'bedivere' AND status = 'online'`);
  assert.equal(Number(online), 1, `exactly one online bedivere instance required for determinism, got ${online}`);

  runStartedAt = Date.now();
  const runTag = randomBytes(3).toString('hex');
  const adminActor = await mintEphemeralAdminActor(`e2e-t61-admin-${runTag}`);
  createdUsers.push(adminActor.username);
  const token = await loginActor(adminActor);
  admin = { cookie: `access_token=${token}`, actor: adminActor };
}, 120_000);

afterAll(async () => {
  for (const u of createdUsers) {
    try { await destroyEphemeralActor(u); } catch { /* best effort */ }
  }
}, 120_000);

// ── M1 — il click export è un ack immediato ─────────────────────────────────

test('M1 — POST export: 401 anonimo, 202 con generation id per admin', async () => {
  const anon = await api('/svc/bedivere/api/v1/entities/security_anomaly/export', {
    method: 'POST', body: { file_type: 'csv' },
  });
  assert.equal(anon.status, 401, `anonymous must be 401, got ${anon.status}`);

  const submit = await api('/svc/bedivere/api/v1/entities/security_anomaly/export', {
    method: 'POST', cookie: admin.cookie, body: { file_type: 'csv', locale: 'en-GB' },
  });
  assert.equal(submit.status, 202, `admin submit: ${submit.status} ${submit.text.slice(0, 200)}`);
  assert.ok(submit.json?.generation_uuid ?? submit.json?.uuid, 'generation id in ack');
}, 60_000);

// ── M2+M3 — la generazione completa e il contenuto csv è la verità di lista ──

test('M2+M3 — csv done in Downloads, 7 colonne meta, righe = visibilità list', async () => {
  const { objectUuid } = await exportToDone(admin.cookie, 'csv');
  const csvBytes = await downloadArtifact(admin.cookie, objectUuid);
  const csv = csvBytes.toString('utf-8');
  const lines = csv.trim().split('\n');
  assert.ok(lines.length > 1, 'csv must carry header + data rows');

  // La superficie meta è di 7 colonne — la riga header le porta tutte
  // (label umanizzate o tradotte, mai i tag template grezzi).
  const header = lines[0].toLowerCase();
  for (const col of ['anomaly_type', 'severity', 'actor', 'ip', 'subject', 'service_code', 'detected_at']) {
    const humanized = col.replace(/_/g, ' ');
    assert.ok(
      header.includes(col) || header.includes(humanized),
      `header must carry column '${col}' (or its humanized label), got: ${lines[0].slice(0, 250)}`,
    );
  }
  assert.ok(!lines[0].includes('{#'), 'template tags must never leak into output');

  // Verità di visibilità: righe export = righe che l'admin vede in list.
  // La list pagina al massimo 50 per volta (page_size_options del meta) —
  // la misura onesta pagina fino ad esaurimento, come farebbe l'utente.
  let listTotal = 0;
  for (let page = 1; page <= 20; page++) {
    const list = await api(`/svc/bedivere/api/v1/entities/security_anomaly/list?page_size=50&page=${page}`, {
      cookie: admin.cookie,
    });
    assert.equal(list.status, 200, `list page ${page}: ${list.status} ${list.text.slice(0, 150)}`);
    const pageRows = list.json?.rows ?? list.json?.items ?? [];
    listTotal += pageRows.length;
    if (pageRows.length < 50) break;
  }
  const csvDataRows = lines.length - 1;
  assert.equal(csvDataRows, listTotal,
    `export rows (${csvDataRows}) must equal list visibility (${listTotal}) — never more, never less`);

  // Contenuto sensato: le anomalie reali portano i tipi chiusi del vocabolario.
  assert.ok(/CREDENTIAL_SPRAYING|BRUTEFORCE_DISTRIBUTED|MASS_EXPORT/.test(csv),
    'csv must carry real anomaly rows from the closed vocabulary');
}, 360_000);

// ── M4 — il percorso binario xlsx deriva dallo stesso template ───────────────

test('M4 — xlsx done, bytes con magic PK zip valido', async () => {
  const { objectUuid } = await exportToDone(admin.cookie, 'xlsx');
  const bytes = await downloadArtifact(admin.cookie, objectUuid);
  assert.ok(bytes.length > 1000, `xlsx artifact suspiciously small: ${bytes.length}`);
  assert.equal(bytes[0], 0x50, 'xlsx magic byte 1 (P)');
  assert.equal(bytes[1], 0x4b, 'xlsx magic byte 2 (K)');
  assert.equal(bytes[2], 0x03, 'xlsx magic byte 3');
  assert.equal(bytes[3], 0x04, 'xlsx magic byte 4');
}, 360_000);

// ── M5 — bonus: la mass-export detection è scattata sulle pull reali del run ──

test('M5 — la mass-export detection è scattata sulle pull reali di questo run', async () => {
  const threshold = Number(psql('primebrick',
    `SELECT value FROM system.config_entries WHERE key = 'security_mass_export_threshold'`) || '50');
  const rowCount = Number(psql('primebrick',
    `SELECT count(*) FROM bedivere.security_anomalies WHERE deleted_at IS NULL`));
  assert.ok(rowCount >= threshold,
    `precondition: table rows (${rowCount}) must exceed threshold (${threshold}) for this proof`);

  // Gli export di M1/M2/M4 in questo run hanno gia' tirato pull da 65+ righe —
  // ognuna oltre soglia. La dedup intake sopprime i report dimensionali identici
  // dentro il cooldown (stesso attore + stessa entita' — lezione misurata sugli
  // attacchi credenziali), quindi la misura onesta e' la finestra del run:
  // almeno UNA anomalia MASS_EXPORT nata da quando il run e' partito, con
  // evidence che porta rows_exported oltre soglia — la via di detection mai
  // dimostrata live prima di questa spec.
  const anomaly = await waitFor(() => {
    const r = psql('primebrick',
      `SELECT uuid, evidence->>'rows_exported' FROM bedivere.security_anomalies WHERE anomaly_type = 'MASS_EXPORT' AND detected_at > to_timestamp(${runStartedAt / 1000}) ORDER BY detected_at DESC LIMIT 1`);
    return r.length > 0 ? r : null;
  }, { label: 'MASS_EXPORT anomaly within this run window', timeoutMs: 30_000 });
  const rowsExported = Number(anomaly.split('|')[1]);
  assert.ok(rowsExported > threshold,
    `anomaly evidence rows_exported (${rowsExported}) must exceed threshold (${threshold})`);
}, 120_000);
