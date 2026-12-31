/**
 * error-capture-fire — the in-fabric half of the error-pipeline probe.
 *
 * Same choreography as tracing-e2e-fire (login against the dev gateway inside
 * the fabric), but the probe request is the ops smoke-test action that throws
 * a shaped error: POST /svc/bedivere/api/v1/actions/probe_error_capture.
 * The request is EXPECTED to fail 500-class — the failure IS the signal.
 *
 * argv: <username> <password> <traceparent> <marker>
 * env:  FIRE_GW (default http://lancelot-security:3001)
 */
const [username, password, traceparent, marker] = process.argv.slice(2);
if (!username || !password || !traceparent || !marker) {
  console.error('usage: bun error-capture-fire.mjs <username> <password> <traceparent> <marker>');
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

const login = await fetch(`${GW}/api/v1/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
  signal: AbortSignal.timeout(15000),
});
if (login.status !== 200) {
  console.log(`fire-status=login-${login.status}`);
  process.exit(1);
}
const cookies = parseSetCookies(login);
const cookieHeader = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ');
if (!cookieHeader) {
  console.log('fire-status=no-cookies');
  process.exit(1);
}
console.log('fire-login=ok');

const res = await fetch(`${GW}/svc/bedivere/api/v1/actions/probe_error_capture`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    cookie: cookieHeader,
    traceparent,
    'x-pb-instance-pin': 'bedivere-security',
  },
  body: JSON.stringify({ marker }),
  signal: AbortSignal.timeout(20000),
});
// 500-class is the DESIGNED outcome — the probe throws by construction.
console.log(`fire-status=${res.status}`);
console.log((await res.text()).slice(0, 160).replace(/\n/g, ' '));
