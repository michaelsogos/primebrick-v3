/**
 * journal-e2e-fire — in-fabric half of the journal wave probe.
 *
 * Same choreography as tracing-e2e-fire but the create body is a payload
 * vessel: marker (visibility proof), evidence.password (redaction proof —
 * HUNTER2 must NEVER appear in any capture), evidence.big (cap proof —
 * 8KB of filler must arrive truncated at the capture boundary).
 *
 * argv: <username> <password> <traceparent> <marker>
 */
const [username, password, traceparent, marker] = process.argv.slice(2);
if (!username || !password || !traceparent || !marker) {
  console.error('usage: bun journal-e2e-fire.mjs <username> <password> <traceparent> <marker>');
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
      evidence: {
        probe: true,
        marker,
        password: 'HUNTER2-journal-redaction-proof',
        big: 'x'.repeat(8192),
      },
    },
  }),
  signal: AbortSignal.timeout(20000),
});
console.log(`fire-status=${create.status}`);
console.log((await create.text()).slice(0, 120).replace(/\n/g, ' '));
