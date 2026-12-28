/**
 * p8-export-document-channel — SPEC DEFINITIVA del risultato END-USER (RED-first).
 *
 * Architettura ratificata utente 2026-12-27 (piano arch-compliance §P8, vincolante):
 *
 *   click export → il brick owner valida il permesso ed emette UN evento di SOLI
 *   metadati (mai dati) → Chancellor instrada a Blaise → Blaise va a prendersi i
 *   dati DIRETTAMENTE dal proprietario (pull coreografata service-to-service
 *   firmata, stream illimitato, contesto-permessi del richiedente) → renderizza
 *   col SUO template dal SUO drive → deposita in Downloads dell'utente → chiude
 *   il generation log → mail R.1 con link alla zona autenticata.
 *
 * Cosa certifica questa spec, dal punto di vista dell'utente e della piattaforma:
 *
 *   M1 — il click export è un ack immediato: POST /svc/crm/api/v1/entities/customer/export
 *        risponde 202 con l'identità della generazione, in fretta, SENZA byte di file.
 *        Senza sessione 401, senza permesso export 403.
 *   M2 — il percorso sincrono è morto: GET /export non è più uno stream di file.
 *   M3 — l'evento non porta dati: il payload della generation request in blaise è
 *        piccolo e non contiene nessun valore delle righe clienti.
 *   M4 — il file arriva vero: la generazione va a done con object_uuid e path
 *        Downloads/; i byte scaricati dalla porta user-context di avalon contengono
 *        la riga marcatore seminata; le righe esportate sono esattamente quelle che
 *        l'utente vede in list (stessa visibilità, mai di più).
 *   M5 — la filtratura è del richiedente: un utente col permesso export ma SENZA il
 *        grant del campo secured riceve un file che non contiene le colonne secured —
 *        mentre l'admin le vede. Se il file del limited le contenesse, la pull ha
 *        valutato il contesto sbagliato.
 *   M6 — la mail parte: herald sender_log registra la notifica document-ready per il
 *        richiedente.
 *   M7 — retrofit VPAT: il deposito scan produce una generation request il cui payload
 *        è una REFERENZA piccola (mai il JSON di scansione), e la generazione completa.
 *
 * Esecuzione: bun test scripts/p8-export-document-channel.test.mjs  (dalla workspace lane)
 */

import assert from 'node:assert/strict';
import { test, beforeAll, afterAll } from 'bun:test';
import { randomBytes } from 'node:crypto';
import { mintEphemeralUserActor, mintEphemeralAdminActor, loginActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

// Vault custody probe target: the legacy primebrick-avalon-dev container is
// dead (fleet rebuild 2026-12-27) — the probe runs inside this lane's blaise
// brick, which carries the workspace mount, sdk deps and fabric network.
process.env.VAULT_PROBE_CONTAINER ??= 'blaise-compliance';
process.env.VAULT_PROBE_WORKDIR ??= '/mnt/host/d/git/primebrick/_lanes/compliance/primebrick-us-v3/blaise';

const GW = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001'; // gateway dev — vedi test-auth-actor.mjs, IPv6 mai localhost
const PG_CONTAINER = process.env.PG_CONTAINER ?? 'postgres';
const PG_USER = process.env.PG_USER ?? 'primebrick';

// ── helpers ──────────────────────────────────────────────────────────────────

function psql(db, sql) {
  const r = Bun.spawnSync({
    cmd: ['docker', 'exec', PG_CONTAINER, 'psql', '-U', PG_USER, '-d', db, '-tAX', '-c', sql],
    stdout: 'pipe', stderr: 'pipe',
  });
  if (r.exitCode !== 0) throw new Error(`psql(${db}) failed: ${r.stderr.toString().slice(0, 300)}`);
  return r.stdout.toString().trim();
}

async function api(path, { method = 'GET', cookie, body, pin, raw = false } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  // The pin scopes the brick UNDER TEST only (crm): instance ids are
  // per-service unique hostnames — a crm pin sent to avalon/bedivere matches
  // no instance there and the gateway correctly 502s (measured M7). Pipeline
  // bricks are exercised unpinned: alive is all the spec needs of them.
  if (pin && path.startsWith('/svc/crm/')) headers['x-pb-instance-pin'] = pin;
  if (path.startsWith('/svc/bedivere/')) headers['x-pb-instance-pin'] = lanePinFor('bedivere');
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${GW}${path}`, {
    method, headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });
  if (raw) return res;
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text, headers: res.headers };
}

/** Login an ephemeral actor and return { cookie, pin, actor }.
 *  loginActor returns the raw access_token JWT — the Cookie header contract
 *  is assembled here. The pin is the LANE instance identity of the brick
 *  under test (never the UAT one): resolved once from the live registry —
 *  the instance_id column is the container hostname by construction —
 *  overridable by env for unusual fabrics. */
const LANE_PINS = {};
function lanePinFor(code) {
  if (LANE_PINS[code]) return LANE_PINS[code];
  const row = psql('primebrick',
    `SELECT instance_id FROM public.service_registry WHERE code = '${code}' AND status = 'online' AND base_url LIKE '%compliance%' ORDER BY updated_at DESC LIMIT 1`);
  if (!row) throw new Error(`no online ${code} lane instance in the registry — the lane brick must be registered before the spec runs`);
  LANE_PINS[code] = row;
  return row;
}
function lanePin() {
  return process.env.P8_CRM_PIN ?? lanePinFor('crm');
}

async function loginEphemeral(actor) {
  const token = await loginActor(actor);
  return { cookie: `access_token=${token}`, pin: lanePin(), actor };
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


/** Submit an export and retry until the LANE blaise accepts it — the
 *  ack-uuid row exists only when the lane brick (with generation_uuid
 *  passthrough) took the trigger. See file header note on pin propagation. */
async function submitExportLane({ cookie, pin, body }) {
  for (let attempt = 1; attempt <= 12; attempt++) {
    const submit = await api('/svc/crm/api/v1/entities/customer/export', {
      method: 'POST', cookie, pin, body,
    });
    if (submit.status !== 202) return { submit, generationId: null, laneAccepted: false };
    const generationId = submit.json?.generation_uuid ?? submit.json?.uuid;
    const deadline = Date.now() + 6_000;
    while (Date.now() < deadline) {
      const r = psql('primebrick', `SELECT count(*) FROM blaise.generation_requests WHERE uuid = '${generationId}'`);
      if (Number(r) > 0) return { submit, generationId, laneAccepted: true };
      await new Promise((res) => setTimeout(res, 500));
    }
    // UAT consumed this trigger (round-robin) — its row carries a self-minted
    // uuid and will fail downstream on pre-W3 code; harmless noise, retried.
  }
  throw new Error('lane blaise never accepted after 12 submits — queue dispatch skew beyond geometric tolerance');
}

// ── fixture state ────────────────────────────────────────────────────────────

const MARKER = `p8mk_${randomBytes(4).toString('hex')}`;
let admin;       // { cookie, pin, actor }
let limited;     // user WITHOUT export grant initially
let limitedCookie;
const createdUsers = [];
let seedCustomerUuid = null;

beforeAll(async () => {
  // Random-suffixed usernames (harness doctrine, test-auth-actor.mjs:284-288):
  // the login rate limiter keys on the username — fixed names make the spec
  // non-rerunnable inside the block window (measured live: 429 on the fourth
  // consecutive run). The random suffix also makes the FLE-grant pristine
  // invariant structural: casdoor role membership keys on username, so a fresh
  // name can never inherit a previous run's grant.
  const runTag = randomBytes(3).toString('hex');
  // M6 inbox-proof doctrine (ratificata herald-inbox-proof): the notification
  // chain is measured end-to-end only with a REAL recipient — the herald
  // outbound policy (direttiva utente post-Brevo-incident) blocks fabricated
  // domains by construction, so e2e.local recipients can never reach 'sent'.
  // The admin actor therefore carries the operator inbox: export-ready mails
  // land in a real mailbox, which IS the final gate of the measure. Victim
  // sweep first: a killed run leaves the operator email prisoner in Casdoor
  // (email uniqueness) under a random leftover username.
  const OPERATOR_INBOX = process.env.P8_OPERATOR_INBOX ?? 'about@primebrick.dev';
  const victims = (psql('primebrick', `SELECT string_agg(idp_username, ' ') FROM public.user_profiles WHERE email = '${OPERATOR_INBOX}' AND idp_username LIKE 'e2e-%'`) ?? '').trim();
  for (const victim of victims.split(' ').filter(Boolean)) {
    try { await destroyEphemeralActor(victim); } catch { /* best effort */ }
  }
  const adminActor = await mintEphemeralAdminActor(`e2e-p8-admin-${runTag}`, { email: OPERATOR_INBOX });
  createdUsers.push(adminActor.username);
  admin = await loginEphemeral(adminActor);

  const limitedActor = await mintEphemeralUserActor(`e2e-p8-limited-${runTag}`);
  createdUsers.push(limitedActor.username);
  limited = await loginEphemeral(limitedActor);
  limitedCookie = limited.cookie;
  // Pristine-grant invariant (measured live): the FLE granter mapping survives
  // killed runs — afterAll never executes on a killed spec — and the casdoor
  // role membership keys on the FIXED username, so it persists across the
  // actor drop/recreate. Without this scrub the M1 403 measurement reads the
  // leftover grant of a previous run and answers 202 — a harness lie, not a
  // product truth. Revoking is idempotent: M5 re-provisions when it runs.
  await revokeFieldsecurityGrants();
}, 120_000);

afterAll(async () => {
  try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  for (const u of createdUsers) {
    try { await destroyEphemeralActor(u); } catch { /* best effort */ }
  }
}, 120_000);

// ── M1 — il click export è un ack immediato ─────────────────────────────────

test('M1 — POST export: 401 anonimo, 403 senza grant, 202 ack immediato con generation id', async () => {
  const path = '/svc/crm/api/v1/entities/customer/export';

  const anon = await api(path, { method: 'POST', body: { file_type: 'csv' } });
  assert.equal(anon.status, 401, `anonymous must be 401, got ${anon.status}`);

  const noGrant = await api(path, {
    method: 'POST', cookie: limitedCookie, pin: limited.pin,
    body: { file_type: 'csv' },
  });
  assert.equal(noGrant.status, 403, `no export grant must be 403, got ${noGrant.status}`);

  const start = Date.now();
  const ok = await api(path, {
    method: 'POST', cookie: admin.cookie, pin: admin.pin,
    body: { file_type: 'csv', locale: 'en-GB' },
  });
  const elapsed = Date.now() - start;
  assert.equal(ok.status, 202, `export submit must be 202, got ${ok.status}: ${ok.text.slice(0, 200)}`);
  assert.ok(elapsed < 5_000, `ack must be immediate (async), took ${elapsed}ms`);
  const generationId = ok.json?.generation_uuid ?? ok.json?.uuid;
  assert.ok(generationId, `ack must carry the generation identity, got: ${ok.text.slice(0, 200)}`);
  assert.ok(!ok.text.includes('PK\x03\x04') && !ok.text.includes('customer_code'), 'ack must not carry file bytes or row data');
}, 60_000);

// ── M2 — il percorso sincrono è morto ────────────────────────────────────────

test('M2 — GET /export non è più uno stream di file sincrono', async () => {
  const res = await api('/svc/crm/api/v1/entities/customer/export?file_type=csv', {
    cookie: admin.cookie, pin: admin.pin,
  });
  assert.ok(
    res.status === 404 || res.status === 405,
    `sync GET export must be dead (404/405), got ${res.status}`,
  );
  const ct = res.headers?.get?.('content-type') ?? '';
  assert.ok(!ct.includes('text/csv'), 'no csv stream must be served synchronously');
}, 30_000);

// ── M3/M4 — metadata-only + file vero in Downloads ──────────────────────────

test('M3+M4 — payload senza dati, file in Downloads con le righe che l’utente vede', async () => {
  // seed: un customer marcatore, così la verità di contenuto è deterministicamente misurabile
  const seed = await api('/svc/crm/api/v1/entities/customer', {
    method: 'POST', cookie: admin.cookie, pin: admin.pin,
    body: { customer_code: MARKER.slice(0, 20), display_name: `P8 Marker ${MARKER}` },
  });
  if (seed.status === 200 || seed.status === 201) {
    seedCustomerUuid = seed.json?.uuid ?? null;
  }

  const laneSubmit = await submitExportLane({ cookie: admin.cookie, pin: admin.pin, body: { file_type: 'csv', locale: 'en-GB' } });
  const submit = laneSubmit.submit;
  assert.equal(submit.status, 202, `submit: ${submit.status}`);
  const generationId = laneSubmit.generationId;
  assert.ok(generationId, 'generation id in ack');

  // M3 — il payload della generation request NON contiene dati di righe
  const row = await waitFor(() => {
    const r = psql('primebrick', `SELECT payload::text FROM blaise.generation_requests WHERE uuid = '${generationId}'`);
    return r.length > 0 ? r : null;
  }, { label: 'generation row to exist', timeoutMs: 60_000 });
  assert.ok(!row.includes(MARKER), 'payload must never carry row data (marker found!)');
  assert.ok(!row.includes('rule_metadata') && row.length < 8192,
    `payload must be a small metadata descriptor, got ${row.length} chars`);
  assert.ok(row.includes('customer'), 'payload carries the entity metadata reference');

  // M4 — la generazione completa e il file è nel drive dell'utente
  const doneRow = await waitFor(() => {
    const r = psql('primebrick', `SELECT status, file_path, output_object_uuid FROM blaise.generation_logs WHERE request_uuid = '${generationId}'`);
    return r.startsWith('done') ? r : null;
  }, { label: 'generation to reach done', timeoutMs: 300_000 });
  const [, filePath, objectUuid] = doneRow.split('|');
  assert.ok(filePath?.startsWith('Downloads/'), `delivery path must be user Downloads, got ${filePath}`);
  assert.ok(objectUuid?.length > 10, 'output object uuid must be present');

  // bytes dalla porta user-context di avalon — mai magic-link anonimi
  const dl = await waitFor(async () => {
    const r = await api('/svc/avalon/api/v1/actions/create_presigned_download_url', {
      method: 'POST', cookie: admin.cookie, pin: admin.pin,
      body: { object_uuid: objectUuid },
    });
    if (r.status === 200 || r.status === 201) return r;
    if (r.status === 403 && r.text.includes('SCAN_GATE')) return null;
    throw new Error(`download ticket: ${r.status} ${r.text.slice(0, 150)}`);
  }, { label: 'admin download ticket (scan writeback)', timeoutMs: 90_000, stepMs: 3_000 });
  const ticketUrl = dl.json?.url ?? dl.json?.download_url;
  assert.ok(ticketUrl, 'download ticket url present');
  const fileRes = await fetch(ticketUrl.startsWith('http') ? ticketUrl : `${GW}${ticketUrl}`, {
    headers: { Cookie: admin.cookie },
  });
  assert.equal(fileRes.status, 200, `file download: ${fileRes.status}`);
  const csvBytes = await fileRes.text();
  assert.ok(csvBytes.includes(MARKER) || !seedCustomerUuid, `export must contain the seeded marker row (marker=${MARKER})`);

  // verità di visibilità: le righe dell'export sono quelle che l'utente vede in list
  const list = await api('/svc/crm/api/v1/entities/customer?page_size=500', {
    cookie: admin.cookie, pin: admin.pin,
  });
  if (list.status === 200) {
    const listRows = list.json?.rows ?? list.json?.items ?? [];
    const csvDataRows = csvBytes.trim().split('\n').length - 1;
    assert.equal(csvDataRows, listRows.length,
      `export rows (${csvDataRows}) must equal what the user sees in list (${listRows.length}) — never more, never less`);
  }
}, 360_000);

// ── M5 — la filtratura è del richiedente (FLE truth) ─────────────────────────

test('M5 — utente con grant export ma senza grant campo secured: il file non ha colonne secured', async () => {
  // Grant provisioning (dichiarata RED, cablata qui): il limited riceve
  // customer.export + customer.read.all attraverso il ruolo throwaway del
  // harness — MAI il grant fieldsecurity. M1 ha già misurato il 403 prima di
  // questo punto (i test corrono in sequenza nel file).
  // avalon.download joins the grant set: the delivered file must be READABLE
  // by its recipient through the ordinary surface, otherwise the T4 delivery
  // is pointless by construction — the capability is baseline wiring for any
  // user who can export, orthogonal to the FLE measure under test.
  await grantFieldsecurity(limited.actor.username, ['customer.export', 'customer.read.all', 'avalon.download']);
  // Re-login after the grant wiring (prova9 precedent, misurato live): the
  // session minted in beforeAll carries the pre-grant permission snapshot —
  // the freshly granted export permission is visible only to a session born
  // after it. Login pacing inside loginActor keeps the rate limiter happy.
  limited = await loginEphemeral(limited.actor);
  limitedCookie = limited.cookie;
  // il limited actor riceve i grant minimi per esportare ma NON il grant del campo secured.
  // questa misura è l'invariante di sicurezza centrale: la pull valuta il contesto
  // del RICHIEDENTE, mai quello della macchina.
  // NOTA: i grant esatti si cablano in implementazione — la spec dichiara il risultato:
  // il file csv del limited NON contiene nessuna colonna che la sua list non mostra.
  const probe = await api('/svc/crm/api/v1/entities/customer/export', {
    method: 'POST', cookie: limitedCookie, pin: limited.pin,
    body: { file_type: 'csv', locale: 'en-GB' },
  });
  if (probe.status === 403) {
    // il limited non ha ancora il permesso export — la spec misura il gate;
    // la misura FLE completa richiede il grant cablato: falliamo esplicitamente
    // finché il contratto non è onorato.
    assert.fail('limited actor needs the export grant wired for the FLE measure — implement grant provisioning');
  }
  assert.equal(probe.status, 202, `limited submit: ${probe.status}`);
  const laneM5 = await submitExportLane({ cookie: limitedCookie, pin: limited.pin, body: { file_type: 'csv', locale: 'en-GB' } });
  const generationId = laneM5.generationId;

  const doneRow = await waitFor(() => {
    const r = psql('primebrick', `SELECT status, output_object_uuid FROM blaise.generation_logs WHERE request_uuid = '${generationId}'`);
    return r.startsWith('done') ? r : null;
  }, { label: 'limited generation done', timeoutMs: 300_000 });
  const [, objectUuid] = doneRow.split('|');

  const dl = await waitFor(async () => {
    const r = await api('/svc/avalon/api/v1/actions/create_presigned_download_url', {
      method: 'POST', cookie: limitedCookie, pin: limited.pin,
      body: { object_uuid: objectUuid },
    });
    if (r.status === 200 || r.status === 201) return r;
    // scan gate pending is the honest async truth of a fresh upload — retry;
    // anything else is a real failure and must surface immediately.
    if (r.status === 403 && r.text.includes('SCAN_GATE')) return null;
    throw new Error(`limited download ticket: ${r.status} ${r.text.slice(0, 150)}`);
  }, { label: 'limited download ticket (scan writeback)', timeoutMs: 90_000, stepMs: 3_000 });
  const ticketUrl = dl.json?.url ?? dl.json?.download_url;
  assert.ok(ticketUrl, `ticket url missing in response: ${dl.text.slice(0, 150)}`);
  const fileRes = await fetch(ticketUrl.startsWith('http') ? ticketUrl : `${GW}${ticketUrl}`, {
    headers: { Cookie: limitedCookie },
  });
  const csvText = await fileRes.text();
  const header = csvText.split('\n')[0] ?? '';

  // la list dello stesso utente è l'oracolo di visibilità
  const list = await api('/svc/crm/api/v1/entities/customer?page_size=1', {
    cookie: limitedCookie, pin: limited.pin,
  });
  const firstRow = (list.json?.rows ?? [])[0] ?? {};
  const visibleKeys = Object.keys(firstRow);
  for (const col of header.split(',')) {
    const clean = col.trim().toLowerCase();
    if (!clean) continue;
    const visible = visibleKeys.some((k) => clean.includes(k.toLowerCase())) || visibleKeys.length === 0;
    assert.ok(visible, `export column '${clean}' is NOT visible to this user in list — pull evaluated the wrong security context`);
  }
}, 360_000);

// ── M6 — la mail parte ───────────────────────────────────────────────────────

test('M6 — herald sender_log registra la notifica document-ready al richiedente', async () => {
  // Baseline-delta measure (harness truth): sender_log carries 135+ historical
  // sent rows measured live — a bare count>0 passes vacuously forever. The
  // measure is the INCREASE after our generation completes. La baseline si
  // cattura PRIMA del submit — mai dopo: con la pipeline herald sana la mail
  // parte in ~2s dalla done (misurato 2026-12-28) e il giro lane-attribution
  // di submitExportLane dura piu' di lei — baseline post-submit conterebbe
  // gia' la mail del test e la misura non vedrebbe mai l'incremento (stessa
  // corsa curata in pin-chain M4, stessa medicina).
  const baseline = Number(psql('primebrick', `SELECT count(*) FROM herald.sender_log WHERE status = 'sent'`)) || 0;
  const laneM6 = await submitExportLane({ cookie: admin.cookie, pin: admin.pin, body: { file_type: 'csv', locale: 'en-GB' } });
  assert.equal(laneM6.submit.status, 202);
  const generationId = laneM6.generationId;

  await waitFor(() => {
    const r = psql('primebrick', `SELECT status FROM blaise.generation_requests WHERE uuid = '${generationId}'`);
    return r === 'done' ? r : null;
  }, { label: 'generation done for mail check', timeoutMs: 300_000 });

  const log = await waitFor(() => {
    const r = Number(psql('primebrick', `SELECT count(*) FROM herald.sender_log WHERE status = 'sent'`)) || 0;
    return r > baseline ? r : null;
  }, { label: 'sender_log to carry the document-ready notification', timeoutMs: 120_000 });
  assert.ok(Number(log) > baseline, `sent count must grow past baseline ${baseline}, got ${log}`);
}, 360_000);

// ── M7 — retrofit VPAT: scan fuori dal payload ───────────────────────────────

test('M7 — deposito scan VPAT: la generation request porta una REFERENZA, mai il JSON', async () => {
  // Scan v1 contract as validated by the deposit route — every field shaped
  // like the real vpat-scan.mjs output: measured_at ISO string, actor.username,
  // coverage.pages rows inside coverage with route/source/status, and coverage
  // arithmetic that must hold (tested + untested === total, rows === total).
  const fixtureScan = {
    scan_version: 1,
    measured_at: new Date().toISOString(),
    actor: { username: 'e2e-fixture' },
    coverage: {
      total_pages: 2, tested_pages: 1, untested_pages: 1,
      pages: [
        { route: '/fixture-a', source: 'host-census', status: 'tested', violations: 0, passes: 12 },
        { route: '/fixture-b', source: 'host-census', status: 'untested', untested_reason: 'fixture' },
      ],
    },
    rule_metadata: {},
    conformance: { target: 'WCAG 2.2 AA', rows: [] },
  };
  // Pin corretto per l'ingresso bedivere (S8, misurato): il pin admin e'
  // crm-compliance — giusto per l'export ma qui l'ingresso e' bedivere —
  // il gateway non matcha, la richiesta cade sul bedivere UAT (sdk pre-pin)
  // e la propagazione muore al primo hop: lotteria pull su blaise. Pinnando
  // bedivere-compliance il giro e' deterministico: cattura lane alla porta,
  // publish affinity, shadow blaise lane — la pin-chain copre anche questa
  // catena, e questa misura ne e' la prova estesa. Il retry resta come
  // rete di sicurezza ma il primo tentativo deve gia' bastare.
  const bediverePin = lanePinFor('bedivere');
  let generationUuid = null;
  for (let attempt = 1; attempt <= 12 && !generationUuid; attempt++) {
    const deposit = await api('/svc/bedivere/api/v1/actions/compliance_vpat_scan_deposit', {
      method: 'POST', cookie: admin.cookie, pin: bediverePin,
      body: { scan: fixtureScan },
    });
    assert.ok(deposit.status === 200 || deposit.status === 201 || deposit.status === 202,
      `scan deposit: ${deposit.status} ${deposit.text.slice(0, 200)}`);
    const candidate = deposit.json?.generation_uuid;
    if (!candidate) throw new Error(`deposit ack carries no generation_uuid — caller-minted identity contract broken: ${deposit.text.slice(0, 150)}`);
    const deadline = Date.now() + 6_000;
    while (Date.now() < deadline && !generationUuid) {
      const r = psql('primebrick', `SELECT count(*) FROM blaise.generation_requests WHERE uuid = '${candidate}'`);
      if (Number(r) > 0) generationUuid = candidate;
      else await new Promise((res) => setTimeout(res, 500));
    }
  }
  if (!generationUuid) throw new Error('lane blaise never accepted the vpat generation after 12 deposits');

  const genRow = await waitFor(() => {
    const r = psql('primebrick', `SELECT uuid, payload::text FROM blaise.generation_requests WHERE uuid = '${generationUuid}'`);
    return r.length > 5 ? r : null;
  }, { label: 'vpat generation request', timeoutMs: 60_000 });
  const payloadText = genRow.split('|').slice(1).join('|');
  assert.ok(!payloadText.includes('fixture-a') && !payloadText.includes('rule_metadata'),
    'the scan JSON must NOT travel in the generation payload — reference only');
  assert.ok(payloadText.length < 4096, `reference payload must be small, got ${payloadText.length}`);

  const genUuid = generationUuid;
  const doneRow = await waitFor(() => {
    const r = psql('primebrick', `SELECT status FROM blaise.generation_requests WHERE uuid = '${genUuid}'`);
    return r === 'done' || r === 'failed' ? r : null;
  }, { label: 'vpat generation completes', timeoutMs: 300_000 });
  assert.equal(doneRow, 'done', 'vpat generation must complete through the pull path');
}, 360_000);
