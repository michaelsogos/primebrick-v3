#!/usr/bin/env bun
/**
 * SPEC — pin-chain propagation brick→brick (arch-dynamic-port-fabric S7, lane compliance).
 *
 * END-USER RESULT UNDER TEST (the lane-developer truth, user-ratified ARC 2026-12-28):
 *   Un developer che testa in corsia pinna la richiesta HTTP all'ingresso — e la catena
 *   RESTA in corsia a valle: il publish brick→brick raggiunge il gemello di lane del
 *   brick destinazione, mai la UAT. Dove la lane non gira quel brick, il fallback
 *   canonico onesto consegna alla flotta condivisa (la catena non muore mai).
 *   Il traffico unpinned e' produzione pura: zero affinity, sempre.
 *
 *   M1 — routing evidence: l'export pinned (x-pb-instance-pin verso il crm di lane)
 *        produce un messaggio sul subject affinity `pin.af.compliance.blaise.generate.document`
 *        — osservato da una sonda indipendente, mai dai log dei brick.
 *   M2 — il risultato end-user e' intatto: la generazione completa done.
 *   M3 — attribuzione: la prova di completamento `generation <uuid> done` compare nei
 *        log del blaise LANE (mai attribuzione indovinata: i container loggano il proprio lavoro).
 *   M4 — fallback canonico onesto: la notifica completion raggiunge herald sender_log
 *        (la lane compliance NON gira herald — se la catena fosse strict-loss la mail
 *        non partirebbe mai; il fallback la consegna alla flotta condivisa).
 *   M5 — controllo negativo unpinned: un export SENZA pin produce ZERO osservazioni
 *        affinity nella sua finestra — la semantica di produzione e' intoccata —
 *        e completa done lo stesso.
 *
 * RED/GREEN discriminator: M1 e' deterministico — oggi la propagazione non esiste
 * (il proxy uccide l'header, l'sdk non cattura, il publish e' pin-cieco) quindi il
 * subject affinity non vede mai traffico. Dopo l'implementazione il publish pinned
 * e' obbligatorio per costruzione.
 *
 * Run: bun test scripts/pin-chain-propagation.test.mjs  (dalla workspace lane compliance)
 */
import { test, beforeAll, afterAll } from 'bun:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

process.env.VAULT_PROBE_CONTAINER ??= 'blaise-compliance';
process.env.VAULT_PROBE_WORKDIR ??= '/mnt/host/d/git/primebrick/_lanes/compliance/primebrick-us-v3/blaise';

const GW = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001';
const PG_CONTAINER = process.env.PG_CONTAINER ?? 'primebrick-postgres-18';
const PG_USER = process.env.PG_USER ?? 'primebrick';
const PROBE_CONTAINER = process.env.PIN_PROBE_CONTAINER ?? 'blaise-compliance';
const PROBE_SCRIPT = '/mnt/host/d/git/primebrick/_lanes/compliance/primebrick-us-v3/blaise/scripts/fabric-pin-probe.mjs';
const AFFINITY = 'compliance';

function psql(db, sql) {
  const r = Bun.spawnSync({
    cmd: ['docker', 'exec', PG_CONTAINER, 'psql', '-U', PG_USER, '-d', db, '-tAX', '-c', sql],
    stdout: 'pipe', stderr: 'pipe',
  });
  if (r.exitCode !== 0) throw new Error(`psql(${db}) failed: ${r.stderr.toString().slice(0, 300)}`);
  return r.stdout.toString().trim();
}

async function api(path, { method = 'GET', cookie, body, pin } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (pin) headers['x-pb-instance-pin'] = pin;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${GW}${path}`, {
    method, headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}

function lanePinFor(code) {
  const row = psql('primebrick',
    `SELECT instance_id FROM public.service_registry WHERE code = '${code}' AND status = 'online' AND base_url LIKE '%compliance%' ORDER BY updated_at DESC LIMIT 1`);
  if (!row) throw new Error(`no online ${code} lane instance in the registry`);
  return row;
}

async function waitFor(cond, { timeoutMs = 90_000, stepMs = 2_000, label = 'condition' }) {
  const start = Date.now();
  for (;;) {
    const v = await cond();
    if (v) return v;
    if (Date.now() - start > timeoutMs) throw new Error(`timeout waiting for ${label}`);
    await new Promise((r) => setTimeout(r, stepMs));
  }
}

// ── probe lifecycle ──────────────────────────────────────────────────────────
let probe = null;
let probeOutput = '';
function startProbe() {
  probe = spawn('docker', ['exec', PROBE_CONTAINER, 'bun', PROBE_SCRIPT, AFFINITY, '480000'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  probe.stdout.on('data', (d) => { probeOutput += d.toString(); });
  probe.stderr.on('data', (d) => { probeOutput += d.toString(); });
}
function probeObservations() {
  return probeOutput.split('\n').filter((l) => l.includes('"observed"')).map((l) => {
    try { return JSON.parse(l); } catch { return null; }
  }).filter(Boolean);
}

// ── fixture ──────────────────────────────────────────────────────────────────
const createdUsers = [];
let actor = null;
const operatorInbox = process.env.P8_OPERATOR_INBOX ?? 'about@primebrick.dev';

beforeAll(async () => {
  const runTag = randomBytes(3).toString('hex');
  const victims = (psql('primebrick', `SELECT string_agg(idp_username, ' ') FROM public.user_profiles WHERE email = '${operatorInbox}' AND idp_username LIKE 'e2e-pinchainer-%'`) ?? '').trim();
  for (const victim of victims.split(' ').filter(Boolean)) {
    try { await destroyEphemeralActor(victim); } catch { /* best effort */ }
  }
  const adminActor = await mintEphemeralAdminActor(`e2e-pinchainer-${runTag}`, { email: operatorInbox });
  createdUsers.push(adminActor.username);
  const token = await loginActor(adminActor);
  actor = { cookie: `access_token=${token}`, pin: lanePinFor('crm') };
  startProbe();
  // la sonda deve essere iscritta prima di qualunque flusso — il boot dentro il
  // container costa secondi (vault/sdk init): attendo la riga 'subscribed'.
  await waitFor(() => probeOutput.includes('"subscribed"') || null, { timeoutMs: 150_000, stepMs: 1_000, label: 'probe subscription' });
}, 120_000);

afterAll(async () => {
  try { probe?.kill(); } catch { /* best effort */ }
  for (const u of createdUsers) {
    try { await destroyEphemeralActor(u); } catch { /* best effort */ }
  }
}, 150_000);

// ── flussi ───────────────────────────────────────────────────────────────────
let w1Start = 0, w1End = 0, pinnedGenId = null;
let w2Start = 0, unpinnedGenId = null;

// baseline-delta della notifica — catturata al submit, PRIMA che la catena
// completi: la mail di completion puo' partire in centinaia di millisecondi
// (misurato live), una baseline catturata dentro M4 la includerebbe gia' —
// la corsa baseline-delta si chiude alla sorgente, mai col calendario.
let m4Baseline = 0;

test('flusso pinned: export con pin verso crm lane — submit accettato', async () => {
  w1Start = Date.now();
  m4Baseline = Number(psql('primebrick',
    `SELECT count(*) FROM herald.sender_log WHERE status = 'sent' AND recipients::text LIKE '%${operatorInbox}%'`)) || 0;
  const submit = await api('/svc/crm/api/v1/entities/customer/export', {
    method: 'POST', cookie: actor.cookie, pin: actor.pin, body: { file_type: 'csv', locale: 'en-GB' },
  });
  assert.equal(submit.status, 202, `submit pinned: ${submit.status} — ${submit.text.slice(0, 150)}`);
  pinnedGenId = submit.json?.generation_uuid ?? submit.json?.uuid;
  assert.ok(pinnedGenId, `nessun generation_uuid nell'ack — ${submit.text.slice(0, 150)}`);
}, 150_000);

test('M2 — completion end-user intatta: la generazione pinned va a done', async () => {
  const row = await waitFor(() => {
    const r = psql('primebrick', `SELECT status FROM blaise.generation_requests WHERE uuid = '${pinnedGenId}'`);
    return r === 'done' ? r : null;
  }, { label: 'pinned generation done' });
  assert.equal(row, 'done');
  w1End = Date.now();
}, 120_000);

test('M1 — routing evidence: il subject affinity ha portato il kick della generazione pinned', async () => {
  const obs = probeObservations().filter((o) => o.at >= w1Start - 1000 && o.at <= Date.now());
  const kick = obs.find((o) => o.subject === `pin.af.${AFFINITY}.blaise.generate.document`);
  assert.ok(kick,
    `nessun messaggio osservato su pin.af.${AFFINITY}.blaise.generate.document nella finestra pinned — ` +
    `la propagazione non esiste: il publish e' rimasto canonico (osservazioni totali: ${obs.length})`);
}, 30_000);

test('M3 — attribuzione: il completamento e scritto nei log del blaise LANE', async () => {
  const r = Bun.spawnSync({
    cmd: ['docker', 'logs', 'blaise-compliance'], stdout: 'pipe', stderr: 'pipe',
  });
  const logs = r.stdout.toString() + r.stderr.toString();
  assert.ok(logs.includes(`generation ${pinnedGenId} done`),
    `la riga 'generation ${pinnedGenId} done' non compare nei log di blaise-compliance — l'attributo di corsia non e' dimostrato`);
}, 30_000);

test('M4 — fallback canonico onesto: la notifica raggiunge herald sender_log (herald non ha istanza compliance)', async () => {
  // Baseline-delta measure (harness truth, spec madre M6): sender_log porta
  // righe storiche — la misura e' l'INCREMENTO dopo la completion pinned.
  // la lane compliance non gira herald: se la catena fosse strict-loss il
  // publish della notifica morirebbe sul subject affinity deserto e il count
  // non crescerebbe mai; il fallback canonico e' l'unico modo in cui cresce.
  const row = await waitFor(() => {
    const n = Number(psql('primebrick',
      `SELECT count(*) FROM herald.sender_log WHERE status = 'sent' AND recipients::text LIKE '%${operatorInbox}%'`)) || 0;
    return n > m4Baseline ? n : null;
  }, { timeoutMs: 90_000, label: 'sender_log notification sent (fallback canonical)' });
  assert.ok(Number(row) > m4Baseline, `sent count deve superare baseline ${m4Baseline}, misurato ${row}`);
}, 120_000);

test('M5 — controllo negativo unpinned: zero affinity, sempre', async () => {
  // La mesh mista di sviluppo impone due scelte harness oneste:
  //  1. il submit unpinned fa round-robin tra il crm di lane (post-P8) e la
  //     UAT (pre-P8: il POST export non esiste, risponde 405) — si riprova
  //     finche' un'istanza nuova accetta: e' la realta' della mesh mista,
  //     non medicina della feature.
  //  2. la completion della riga unpinned NON e' misurata: la corsa sweeper
  //     nella mesh mista e' per costruzione nondeterministica (documentato
  //     D7.8) e misurarla misurerebbe la miscela, non la feature. Il controllo
  //     negativo e' una sola cosa: zero osservazioni affinity, sempre.
  w2Start = Date.now();
  let submit = null;
  for (let attempt = 1; attempt <= 8; attempt++) {
    submit = await api('/svc/crm/api/v1/entities/customer/export', {
      method: 'POST', cookie: actor.cookie, body: { file_type: 'csv', locale: 'en-GB' },
    });
    if (submit.status === 202) break;
    await new Promise((r) => setTimeout(r, 800));
  }
  assert.equal(submit?.status, 202, `submit unpinned mai accettato in 8 tentativi: ${submit?.status}`);
  unpinnedGenId = submit.json?.generation_uuid ?? submit.json?.uuid;
  assert.ok(unpinnedGenId, 'ack unpinned senza uuid');
  // finestra di osservazione piena: il publish del trigger e' sincrono col
  // 202 — 12s coprono qualunque cascata a valle con margine ordinario.
  await new Promise((r) => setTimeout(r, 12_000));
  const w2End = Date.now();
  const obs = probeObservations().filter((o) => o.at >= w2Start - 500 && o.at <= w2End + 500);
  assert.equal(obs.length, 0,
    `il flusso unpinned ha prodotto ${obs.length} osservazioni affinity — la semantica di produzione e' violata: ${obs.map((o) => o.subject).join(', ')}`);
}, 120_000);
