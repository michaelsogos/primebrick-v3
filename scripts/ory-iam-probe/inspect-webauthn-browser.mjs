// Inspect browser-variant webauthn node shapes — the challenge format for pass-through
const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
const email = `wab-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: pj, body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const f0 = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const l0 = await (await fetch(`${PUB}/self-service/login?flow=${f0.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
const sfRes = await fetch(`${PUB}/self-service/settings/browser`, { headers: { ...j, Authorization: `Bearer ${l0.session_token}` }, redirect: 'manual' });
const sf = await sfRes.json().catch(() => null);
for (const n of (sf?.ui?.nodes ?? []).filter(n => n.group === 'webauthn')) {
  console.log('### settings webauthn node');
  console.log(JSON.stringify(n, null, 1).slice(0, 1800), '\n---');
}
