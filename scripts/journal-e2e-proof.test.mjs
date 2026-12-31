/**
 * journal-e2e-proof — end-user spec of the full-chain journal requirement.
 *
 * The end-user story: one real operation fired through the genuine pipeline
 * must be readable in OpenObserve as a JOURNAL, not a skeleton — every hop
 * shows what went in and what came out, with the operation's own data:
 *
 *   J1  the bedivere SERVER span carries the REQUEST payload — the marker
 *       the client actually sent is visible in the capture
 *   J2  the same span carries the RESPONSE payload — what came back
 *   J3  the lancelot CLIENT span (the internal hop) carries payloads too —
 *       the journal does not skip the middle of the chain
 *   J4  the NATS publish span carries the event payload — what was emitted
 *       on the bus is visible, not just "a publish happened"
 *   J5  REDACTION: the password value HUNTER2-... NEVER appears in any
 *       captured payload of the trace — redacted at capture time, structurally
 *   J6  CAP: the 8KB filler never appears whole — capture is bounded, the
 *       captured payload is cut at the cap with a truncation marker
 *
 * RED expectation pre-implementation: J1-J6 all fail — zero payload capture
 * exists anywhere in the chain today (census: grep-verified).
 *
 * Run: node --test journal-e2e-proof.test.mjs
 */
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mintOryEphemeralAdmin, destroyOryEphemeral } from './tracing-ory-auth.mjs';

const OO = 'http://100.119.124.7:30580/api/default';
const OO_AUTH = 'root@primebrick.local:Observability-banco-2026';
const SECRET = 'HUNTER2-journal-redaction-proof';

const results = [];
function rec(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
}

async function ooSpans(traceId) {
  const nowUs = Date.now() * 1000;
  const sql = `SELECT * FROM "default" WHERE trace_id='${traceId}'`;
  const r = await fetch(`${OO}/_search?type=traces`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: `Basic ${Buffer.from(OO_AUTH).toString('base64')}` },
    body: JSON.stringify({ query: { sql, start_time: nowUs - 15 * 60 * 1_000_000, end_time: nowUs + 60 * 1_000_000 }, size: 50 }),
    signal: AbortSignal.timeout(12000),
  }).then((x) => x.json()).catch(() => null);
  return r?.hits ?? [];
}

test('journal payload capture end-to-end', { timeout: 240000 }, async () => {
  const marker = `JR${Date.now().toString(36)}`;
  const actor = await mintOryEphemeralAdmin(`jr${Date.now().toString(36)}`);
  let fireStatus = 0;
  let traceId = '';
  try {
    const hex = (n) => [...Array(n)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
    traceId = hex(32);
    const tp = `00-${traceId}-${hex(16)}-01`;
    const fire = spawnSync('docker', ['exec', 'bedivere-security', 'bun',
      '/mnt/host/d/git/primebrick/_lanes/security/primebrick-workspace/scripts/journal-e2e-fire.mjs',
      actor.username, actor.password, tp, marker], { encoding: 'utf-8', timeout: 90000 });
    const out = `${fire.stdout ?? ''}`;
    const m = out.match(/fire-status=(\d+)/);
    fireStatus = m ? parseInt(m[1], 10) : 0;
    if (!out.includes('fire-login=ok')) console.log('fire out:', out.slice(0, 200));
  } finally {
    await destroyOryEphemeral(actor).catch(() => {});
  }
  if (fireStatus !== 201) {
    rec('J0', false, `fire non riuscito: ${fireStatus} — la spec misura solo una richiesta riuscita`);
    throw new Error('fire failed');
  }

  // polling — gli spans arrivano a batch
  let spans = [];
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    spans = await ooSpans(traceId);
    const hasServer = spans.some((s) => String(s.span_kind ?? '') === '2'
      && String(s.operation_name ?? '').startsWith('POST /api/v1/entities/security_anomaly'));
    const hasPublish = spans.some((s) => String(s.operation_name ?? '').includes('nats.publish'));
    if (hasServer && hasPublish && spans.length >= 5) break;
    await new Promise((r) => setTimeout(r, 5000));
  }
  const allJson = JSON.stringify(spans);
  // span matching per kind (2=SERVER, 3=CLIENT, 4=PRODUCER) — il service
  // name flattening di OO è inconsistente tra span dello stesso processo
  // (misurato empiricamente), il kind è il discriminante strutturale.
  const bedivereServer = spans.find((s) => String(s.span_kind ?? '') === '2'
    && String(s.operation_name ?? '').startsWith('POST /api/v1/entities/security_anomaly'));
  const lancelotClient = spans.find((s) => String(s.span_kind ?? '') === '3'
    && String(s.operation_name ?? '').includes('/api/v1/entities/security_anomaly'));
  const natsPublish = spans.find((s) => String(s.operation_name ?? '').includes('nats.publish'));

  const spanText = (s) => (s ? JSON.stringify(s) : '');
  rec('J1', !!bedivereServer && spanText(bedivereServer).includes(marker),
    `server span bedivere con request payload: ${bedivereServer ? (spanText(bedivereServer).includes(marker) ? 'marker visibile' : 'span presente ma payload assente') : 'span assente'}`);
  // J2 — la response 201 eco' il subject col marker nel corpo creato: la
  // sanitizzazione per-valore preserva la struttura, il marker sopravvive
  rec('J2', !!bedivereServer && String(bedivereServer.http_response_body ?? '').includes(marker),
    `server span con response payload: ${String(bedivereServer?.http_response_body ?? '').includes(marker) ? 'eco della creazione visibile' : 'assente'}`);
  rec('J3', !!lancelotClient && String(lancelotClient.http_request_body ?? '').includes(marker),
    `client span lancelot con payload: ${lancelotClient ? (String(lancelotClient.http_request_body ?? '').includes(marker) ? 'visibile' : 'span presente ma payload assente') : 'span assente'}`);
  rec('J4', !!natsPublish && spanText(natsPublish).includes(marker),
    `nats publish span con payload evento: ${natsPublish ? (spanText(natsPublish).includes(marker) ? 'visibile' : 'span presente ma payload assente') : 'span assente'}`);
  rec('J5', !allJson.includes(SECRET),
    `redaction: il segreto ${allJson.includes(SECRET) ? 'APPARE IN CHIARO — VIOLAZIONE' : 'non appare mai in chiaro'}`);
  rec('J6', !allJson.includes('x'.repeat(4096)),
    `cap: il filler 8KB ${allJson.includes('x'.repeat(4096)) ? 'appare intero — capture illimitata' : 'troncato al cap'}`);

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n═══ risultato: ${passed}/${results.length}`);
  if (passed < results.length) throw new Error(`${results.length - passed} assertions fallite`);
});
