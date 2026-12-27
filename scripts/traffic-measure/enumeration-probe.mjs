// enumeration-probe — misura wire-level del burst machine-paced della
// enumerazione bulk scope='all'. Replica ESATTAMENTE il loop di
// useBulkActions.svelte.ts:118-131: GET /list?page=N&page_size=100 in await
// sequenziale — la stessa sequenza di rete che il browser produrrebbe.
// Misura il pacing (req/sec sostenute dal loop) — il rate è costante
// indipendente dal row count; la durata scala con ceil(rows/200).
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } from "../test-auth-actor.mjs";

const actor = await mintEphemeralAdminActor("e2e_enum_probe");
console.log("attore mintato");
const token = await loginActor({ username: actor.username, password: actor.password });
console.log("sessione attiva");

// loop fedele corretto: page_size 100 (cap server trasversale misurato — 200 rifiutato con 400 su OGNI servizio)
const BASE = "http://localhost:3001/svc/crm/api/v1/entities/customer/list";
const ITERATIONS = 30; // misura il pacing su 30 pagine — il contenuto non conta, il wire cost sì
const samples = [];
let totalRows = null;
for (let page = 1; page <= ITERATIONS; page++) {
  const t0 = performance.now();
  const res = await fetch(`${BASE}?page=${page}&page_size=100`, {
    headers: { cookie: `access_token=${token}`, accept: "application/json" },
  });
  const dt = performance.now() - t0;
  const body = await res.text();
  if (page === 1) {
    try { totalRows = JSON.parse(body).total ?? JSON.parse(body).total_count ?? null; } catch { /* non-json */ }
  }
  samples.push({ page, status: res.status, ms: +dt.toFixed(1) });
}

const okSamples = samples.filter((s) => s.status === 200);
const times = okSamples.map((s) => s.ms).sort((a, b) => a - b);
const median = times[Math.floor(times.length / 2)] ?? 0;
const p95 = times[Math.floor(times.length * 0.95)] ?? 0;
const rate = median > 0 ? +(1000 / median).toFixed(1) : 0;
console.log(JSON.stringify({
  iterations: ITERATIONS,
  statuses: samples.reduce((acc, s) => ({ ...acc, [s.status]: (acc[s.status] ?? 0) + 1 }), {}),
  total_rows_reported: totalRows,
  latency_ms: { min: times[0], median: +median.toFixed(1), p95: +p95.toFixed(1), max: times[times.length - 1] },
  loop_rate_req_per_sec: rate,
  interpretation: `il loop macchina sostiene ~${rate} req/sec; una tabella da 10k righe = 50 pagine = burst continuo di ${Math.ceil(50 / rate)}s a quel rate`,
  first_samples: samples.slice(0, 5),
}, null, 2));

await destroyEphemeralActor(actor.username).catch(() => {});
