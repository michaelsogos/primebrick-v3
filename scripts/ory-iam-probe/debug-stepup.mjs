// Try every plausible step-up invocation shape against a fresh aal1 session — measure, don't guess
import crypto from 'node:crypto';
const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
const email = `st-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: pj, body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const f0 = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const l0 = await (await fetch(`${PUB}/self-service/login?flow=${f0.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
const tok = l0.session_token;
for (const [label, url, headers] of [
  ['aal2 + X-Session-Token', `${PUB}/self-service/login/api?aal=aal2`, { ...j, 'X-Session-Token': tok }],
  ['aal2 + Bearer', `${PUB}/self-service/login/api?aal=aal2`, { ...j, Authorization: `Bearer ${tok}` }],
  ['aal2 + refresh=true + Bearer', `${PUB}/self-service/login/api?aal=aal2&refresh=true`, { ...j, Authorization: `Bearer ${tok}` }],
  ['refresh=true only + Bearer', `${PUB}/self-service/login/api?refresh=true`, { ...j, Authorization: `Bearer ${tok}` }],
]) {
  const r = await fetch(url, { headers });
  const b = await r.json().catch(() => null);
  console.log(`${label} → ${r.status} ${b?.id ? 'flow-id present' : (b?.error?.message ?? '?')}`);
}
