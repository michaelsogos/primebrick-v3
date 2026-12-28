// M1 — introspection latency profile + revocation propagation timing.
// Input for R-IAM-10 (user ratified: maximum security, synced introspection, overhead accepted).
// Questions: what does per-request introspection cost in practice (p50/p95/p99)?
// How fast does a revocation become visible at introspection (the "subito synced" property)?
const HYDRA_ADMIN = 'http://localhost:4445/admin';
const HYDRA_PUB = 'http://localhost:4444';
const pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 700)}`);

// --- mint a token through the server-driven dance (client_credentials is enough for latency) ---
const client = await (await fetch(`${HYDRA_ADMIN}/clients`, {
  method: 'POST', headers: pj,
  body: JSON.stringify({ client_id: `introspect-probe-${Date.now()}`, client_secret: 'probe-secret', grant_types: ['client_credentials'], token_endpoint_auth_method: 'client_secret_post' }),
})).json();
const tokenRes = await (await fetch(`${HYDRA_PUB}/oauth2/token`, {
  method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'client_credentials', client_id: client.client_id, client_secret: 'probe-secret' }),
})).json();
const token = tokenRes.access_token;
if (!token) { console.log('FATAL no token', tokenRes); process.exit(1); }

const introspect = async (t) => {
  const r = await fetch(`${HYDRA_ADMIN}/oauth2/introspect`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token: t }),
  });
  return r.json();
};

// --- latency profile: N warm calls, sequential (the per-request edge pattern) ---
const N = 200;
const warm = await introspect(token); // warm-up
if (!warm.active) { console.log('FATAL token not active', warm); process.exit(1); }
const times = [];
for (let i = 0; i < N; i++) {
  const t0 = performance.now();
  const r = await introspect(token);
  times.push(performance.now() - t0);
  if (!r.active) { console.log('FATAL inactive mid-run at', i); break; }
}
times.sort((a, b) => a - b);
const pct = (p) => times[Math.min(times.length - 1, Math.floor(times.length * p / 100))].toFixed(1);
const mean = (times.reduce((a, b) => a + b, 0) / times.length).toFixed(1);
out('1. introspection latency — sequential warm, per-request pattern', {
  calls: times.length, min_ms: times[0].toFixed(1), p50_ms: pct(50), p95_ms: pct(95), p99_ms: pct(99), max_ms: times.at(-1).toFixed(1), mean_ms: mean,
});

// --- concurrency burst: 20 parallel (edge under load) ---
const t0b = performance.now();
await Promise.all(Array.from({ length: 20 }, () => introspect(token)));
const burst = performance.now() - t0b;
out('2. burst 20 parallel introspections — wall time', { wall_ms: burst.toFixed(1), per_call_effective_ms: (burst / 20).toFixed(1) });

// --- revocation propagation: revoke -> poll introspect until inactive ---
// client_credentials tokens have no refresh grant; use token-type-specific revoke on access token itself
const t0r = performance.now();
await fetch(`${HYDRA_PUB}/oauth2/revoke`, {
  method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ token, client_id: client.client_id, client_secret: 'probe-secret' }),
});
let inactiveAt = null;
for (let i = 0; i < 40; i++) {
  const r = await introspect(token);
  if (!r.active) { inactiveAt = performance.now() - t0r; break; }
  await new Promise(res => setTimeout(res, 25));
}
out('3. revocation propagation — time from revoke to introspection-inactive', {
  propagation_ms: inactiveAt !== null ? inactiveAt.toFixed(1) : 'NEVER became inactive within 1s — ANOMALY',
  note: 'includes the first introspect call itself; hydra introspection is live state, no cache in path',
});
