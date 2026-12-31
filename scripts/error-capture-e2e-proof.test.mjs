/**
 * error-capture-e2e-proof — end-user spec of the error-capture pipeline.
 *
 * The end-user story being proven: an uncaught error in a real brick — fired
 * through the genuine request pipeline (gateway login, real session, real
 * proxied action) — surfaces everywhere the operator looks:
 *
 *   E1  the probe request fails 500-class: the error is genuinely thrown
 *   E2  the OpenObserve TRACE of the request carries the failure — the
 *       bedivere span of the probe operation with error status/exception
 *       evidence, in OUR trace (the injected traceparent)
 *   E3  the OpenObserve LOGS carry the semconv exception attributes —
 *       exception.type=ProbeErrorCaptureError + exception.stacktrace present
 *   E4  the SAME error arrives in GlitchTip — visible in the organization
 *       logs with error level (the OTel-native downstream proof: zero vendor
 *       coupling in the bricks, the collector fan-out does the feeding)
 *
 * RED expectation pre-implementation: E1 passes (probe exists), E2-E4 fail
 * (pipeline never wired). The polling windows account for batch flush.
 *
 * Run: node --test error-capture-e2e-proof.test.mjs   (host — orchestrates
 * docker exec halves like the tracing spec does)
 */
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mintOryEphemeralAdmin, destroyOryEphemeral } from './tracing-ory-auth.mjs';

const OO = 'http://100.119.124.7:30580/api/default';
const OO_AUTH = 'root@primebrick.local:Observability-banco-2026';
const GT = 'http://100.119.124.7:30274';
const GT_TOKEN = process.env.GT_TOKEN ?? 'f963f67a243bf4bab5cfc14db69148baca688d1ce2ebd46997d320d5a694687a';

const results = [];
function rec(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
}

async function ooQuery(sql, type = 'logs') {
  const nowUs = Date.now() * 1000;
  const r = await fetch(`${OO}/_search?type=${type}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: `Basic ${Buffer.from(OO_AUTH).toString('base64')}` },
    body: JSON.stringify({ query: { sql, start_time: nowUs - 15 * 60 * 1_000_000, end_time: nowUs + 60 * 1_000_000 }, size: 50 }),
    signal: AbortSignal.timeout(12000),
  }).then((x) => x.json()).catch(() => null);
  return r?.hits ?? [];
}

test('error-capture pipeline end-to-end', { timeout: 300000 }, async () => {
  const marker = `ECP${Date.now().toString(36)}`;
  const actor = await mintOryEphemeralAdmin(`ecp${Date.now().toString(36)}`);
  let fireStatus = 0;
  let traceId = '';
  try {
    const hex = (n) => [...Array(n)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
    traceId = hex(32);
    const tp = `00-${traceId}-${hex(16)}-01`;
    const fire = spawnSync('docker', ['exec', 'bedivere-security', 'bun',
      '/mnt/host/d/git/primebrick/_lanes/security/primebrick-workspace/scripts/error-capture-fire.mjs',
      actor.username, actor.password, tp, marker], { encoding: 'utf-8', timeout: 90000 });
    const out = `${fire.stdout ?? ''}`;
    const m = out.match(/fire-status=(\d+)/);
    fireStatus = m ? parseInt(m[1], 10) : 0;
  } finally {
    await destroyOryEphemeral(actor).catch(() => {});
  }

  rec('E1', fireStatus >= 500, `probe action → ${fireStatus} (500-class atteso: l'errore e' genuinamente lanciato)`);

  // E2-E3 — OpenObserve trace + logs (polling: flush batch)
  let traceError = null;
  let excLog = null;
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline && (!traceError || !excLog)) {
    if (!traceError && traceId) {
      const spans = await ooQuery(`SELECT * FROM "default" WHERE trace_id='${traceId}'`, 'traces').catch(() => []);
      traceError = spans.find((s) => String(s.operation_name ?? '').includes('probe_error_capture')
        && String(s.attr_service_name ?? s.service_name ?? '') !== 'lancelot'
        && (String(s.span_status ?? '').toUpperCase() === 'ERROR'
          || String(s.events ?? '').includes('exception'))) ?? null;
    }
    if (!excLog) {
      // correlazione stretta per trace_id — la prova e' immune da evidenze
      // di fire precedenti: conta solo QUESTO giro della sonda.
      const logs = await ooQuery(`SELECT * FROM "default" WHERE trace_id='${traceId}' AND exception_type='ProbeErrorCaptureError'`, 'logs').catch(() => []);
      excLog = logs.find((l) => String(l.exception_type ?? '') === 'ProbeErrorCaptureError'
        && String(l.exception_stacktrace ?? '').length > 40
        && String(l.severity_number ?? '') === '17') ?? null;
    }
    if (!traceError || !excLog) await new Promise((r) => setTimeout(r, 5000));
  }
  rec('E2', !!traceError, `span errore probe nella traccia OO: ${traceError ? 'presente con evidenza errore' : 'assente'}`);
  rec('E3', !!excLog, `log OO con exception.type=ProbeErrorCaptureError / marker: ${excLog ? 'presente' : 'assente'}`);

  // E4 — GlitchTip org logs (polling)
  let gtLog = null;
  const deadline2 = Date.now() + 90_000;
  while (Date.now() < deadline2 && !gtLog) {
    const r = await fetch(`${GT}/api/0/organizations/primebrick/logs/?query=${encodeURIComponent(marker)}`, {
      headers: { Authorization: `Bearer ${GT_TOKEN}` },
      signal: AbortSignal.timeout(12000),
    }).then((x) => x.json().catch(() => null)).catch(() => null);
    const rows = Array.isArray(r) ? r : [];
    { const tid0 = traceId.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5');
      gtLog = rows.find((l) => String(l.traceID ?? '') === tid0) ?? null; }
    // scan diretta — il query param potrebbe non filtrare: il traceID e' la correlazione definitiva
    if (!gtLog) {
      const all = await fetch(`${GT}/api/0/organizations/primebrick/logs/`, {
        headers: { Authorization: `Bearer ${GT_TOKEN}` },
        signal: AbortSignal.timeout(12000),
      }).then((x) => x.json().catch(() => null)).catch(() => null);
      if (Array.isArray(all)) {
        const tid = traceId.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5');
        // strict: solo il traceID di QUESTO fire — mai il nome classe
        // (record di fire precedenti non devono poter contaminare la prova)
        gtLog = all.find((l) => String(l.traceID ?? '') === tid) ?? null;
      }
    }
    if (!gtLog) await new Promise((r) => setTimeout(r, 6000));
  }
  rec('E4', !!gtLog, `errore visibile in GlitchTip logs: ${gtLog ? `presente (level=${gtLog.level ?? '?'})` : 'assente'}`);

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n═══ risultato: ${passed}/${results.length}`);
  if (passed < results.length) throw new Error(`${results.length - passed} assertions fallite`);
});
