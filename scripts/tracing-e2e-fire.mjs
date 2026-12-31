/**
 * tracing-e2e-fire — the in-fabric half of the GREEN probe (wave TRACING-E2E).
 *
 * Runs INSIDE the docker fabric (docker exec <brick> bun tracing-e2e-fire.mjs)
 * because the dev gateway lancelot-security publishes no host port: the entry
 * hop must traverse the NEW sdk or the trace breaks at internalFetch. Both
 * login AND the traced entity write happen here — the era-Ory session is
 * established with the dev gateway itself, then the probe request carries
 * the session cookies + the W3C traceparent that roots the whole cascade.
 *
 * argv: <username> <password> <traceparent> <marker>
 * env:  FIRE_GW (default http://lancelot-security:3001)
 */
const [username, password, traceparent, marker] = process.argv.slice(2);
if (!username || !password || !traceparent || !marker) {
  console.error('usage: bun tracing-e2e-fire.mjs <username> <password> <traceparent> <marker>');
  process.exit(2);
}
const GW = process.env.FIRE_GW ?? 'http://lancelot-security:3001';

function parseSetCookies(res) {
  const out = {};
  for (const header of res.headers.getSetCookie()) {
    const [pair] = header.split(';');
    const idx = pair.indexOf('=');
    out[pair.slice(0, idx).trim()] = pair.slice(idx + 1);
  }
  return out;
}

// login — era-Ory password chain against the dev gateway itself
const login = await fetch(`${GW}/api/v1/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
  signal: AbortSignal.timeout(15000),
});
if (login.status !== 200) {
  console.log(`fire-status=login-${login.status}`);
  console.log((await login.text()).slice(0, 160));
  process.exit(1);
}
const cookies = parseSetCookies(login);
const cookieHeader = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ');
if (!cookieHeader) {
  console.log('fire-status=no-cookies');
  process.exit(1);
}
console.log('fire-login=ok');

// the traced end-user write — pin the dev bedivere replica for determinism
// (mixed fleet: uat+dev instances share the registry; pinning is the
// platform's own mechanism for exactly this, arch-dynamic-port-fabric S7)
const create = await fetch(`${GW}/svc/bedivere/api/v1/entities/security_anomaly`, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    Cookie: cookieHeader,
    traceparent,
    'x-pb-instance-pin': 'bedivere-security',
  },
  body: JSON.stringify({
    entity: {
      anomaly_type: 'BRUTEFORCE_DISTRIBUTED',
      severity: 'LOW',
      detected_at: new Date().toISOString(),
      subject: marker,
      evidence: { probe: true, marker },
    },
  }),
  signal: AbortSignal.timeout(20000),
});
const body = await create.text();
console.log(`fire-status=${create.status}`);
if (create.status !== 201) console.log(body.slice(0, 200));
process.exit(create.status === 201 ? 0 : 1);
