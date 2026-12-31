/**
 * glitchtip-issues-e2e-proof — end-user spec of the OTLP→envelope translator.
 *
 * The end-user story being proven: an uncaught error in a real brick — fired
 * through the genuine request pipeline — surfaces as an AGGREGATED ISSUE in
 * GlitchTip (the error-tracking crown jewel: grouping, counts, regression
 * workflow), not merely as a raw row in the organization logs view.
 *
 *   G1  the probe error lands in GlitchTip as an ISSUE whose event count
 *       increments — measured as strict before/after delta on the
 *       ProbeErrorCaptureError issue (aggregation shape: reruns hit the
 *       same issue, so the delta is the non-vacuous measure)
 *   G2  the issue's latest event carries the exception intact —
 *       type=ProbeErrorCaptureError, value containing THIS run's marker
 *   G3  the event tags carry the correlation fabric — service=bedivere and
 *       the trace_id of THIS exact fire (strict, immune to past fires)
 *   G4  regression guard — the same error still lands in OpenObserve logs
 *       with the semconv exception attributes (the repointed fan-out must
 *       never starve the OTel-native downstream)
 *
 * RED expectation pre-translator: errors arrive in GlitchTip only as OTLP
 * log rows (org logs view) — no Issue exists, G1-G3 fail; G4 passes already
 * (the OO pipeline is live since the error-capture wave).
 *
 * Run: node --test glitchtip-issues-e2e-proof.test.mjs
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

async function gtFetch(path) {
  return fetch(`${GT}${path}`, {
    headers: { Authorization: `Bearer ${GT_TOKEN}` },
    signal: AbortSignal.timeout(12000),
  }).then((x) => x.json().catch(() => null)).catch(() => null);
}

async function findProbeIssue() {
  const issues = await gtFetch('/api/0/projects/primebrick/primebrick-flotta/issues/');
  if (!Array.isArray(issues)) return null;
  return issues.find((i) => String(i?.metadata?.type ?? '') === 'ProbeErrorCaptureError') ?? null;
}

test('glitchtip issues translation end-to-end', { timeout: 300000 }, async () => {
  const marker = `GTI${Date.now().toString(36)}`;
  const actor = await mintOryEphemeralAdmin(`gti${Date.now().toString(36)}`);
  let fireStatus = 0;
  let traceId = '';

  // misura pre-fire — la baseline del count (null se l'issue non esiste ancora)
  const preIssue = await findProbeIssue();
  const preCount = preIssue ? parseInt(preIssue.count ?? '0', 10) : 0;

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

  if (fireStatus < 500) {
    rec('G0', false, `probe action → ${fireStatus} (500-class atteso — senza fire genuino la spec e' vacua)`);
  } else {
    rec('G0', true, `probe action → ${fireStatus} (errore genuinamente lanciato)`);
  }

  // G1 — issue aggregata con count incrementato (polling per flush batch + translation)
  let postIssue = null;
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline && !postIssue) {
    const cur = await findProbeIssue();
    if (cur && parseInt(cur.count ?? '0', 10) > preCount) postIssue = cur;
    if (!postIssue) await new Promise((r) => setTimeout(r, 6000));
  }
  rec('G1', !!postIssue, `issue ProbeErrorCaptureError aggregata: ${postIssue ? `count ${preCount}→${postIssue.count} (shortId ${postIssue.shortId})` : 'assente o count non incrementato'}`);

  // G2-G3 — l'evento latest dell'issue: eccezione intatta + tags di correlazione
  let latest = null;
  if (postIssue) {
    latest = await gtFetch(`/api/0/issues/${postIssue.id}/events/latest/`);
  }
  const excEntry = latest?.entries?.find?.((e) => e.type === 'exception')?.data?.values?.[0] ?? null;
  const excOk = !!excEntry
    && String(excEntry.type ?? '') === 'ProbeErrorCaptureError'
    && String(excEntry.value ?? '').includes(marker);
  rec('G2', excOk, `evento latest: exception type=${excEntry?.type ?? '?'} value ${String(excEntry?.value ?? '').includes(marker) ? 'porta il marker di questo giro' : 'senza marker'}`);

  const tags = latest?.tags ?? [];
  const tagVal = (k) => tags.find((t) => t.key === k)?.value ?? null;
  const tidHyphen = traceId.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5');
  const svcOk = ['bedivere', 'bedivere-security'].includes(String(tagVal('service') ?? ''));
  const traceOk = [traceId, tidHyphen].includes(String(tagVal('trace_id') ?? ''));
  rec('G3', svcOk && traceOk, `tags correlazione: service=${tagVal('service') ?? '?'} trace_id ${traceOk ? '= questo fire' : `assente/diverso (${tagVal('trace_id') ?? 'null'})`}`);

  // G4 — regression: OO logs ancora nutriti
  let excLog = null;
  const deadline4 = Date.now() + 90_000;
  while (Date.now() < deadline4 && !excLog) {
    const nowUs = Date.now() * 1000;
    const r = await fetch(`${OO}/_search?type=logs`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', Authorization: `Basic ${Buffer.from(OO_AUTH).toString('base64')}` },
      body: JSON.stringify({ query: { sql: `SELECT * FROM "default" WHERE trace_id='${traceId}' AND exception_type='ProbeErrorCaptureError'`, start_time: nowUs - 15 * 60 * 1_000_000, end_time: nowUs + 60 * 1_000_000 }, size: 10 }),
      signal: AbortSignal.timeout(12000),
    }).then((x) => x.json()).catch(() => null);
    excLog = (r?.hits ?? []).find((l) => String(l.exception_type ?? '') === 'ProbeErrorCaptureError') ?? null;
    if (!excLog) await new Promise((r) => setTimeout(r, 5000));
  }
  rec('G4', !!excLog, `regression OO logs: ${excLog ? 'record exception presente — il fan-out OTel nativo non e' + "'" + ' stato affamato' : 'assente — REGRESSIONE pipeline'}`);

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n═══ risultato: ${passed}/${results.length}`);
  if (passed < results.length) throw new Error(`${results.length - passed} assertions fallite`);
});
