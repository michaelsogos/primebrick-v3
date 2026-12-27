// Inspect: what shape do webauthn nodes take in kratos API flows — the pass-through feasibility surface
const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };

const email = `wa-insp-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: pj, body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const f0 = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const l0 = await (await fetch(`${PUB}/self-service/login?flow=${f0.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();

// settings flow — webauthn enrollment surface
const sf = await (await fetch(`${PUB}/self-service/settings/api`, { headers: { ...j, Authorization: `Bearer ${l0.session_token}` } })).json();
const waNodes = sf.ui.nodes.filter(n => n.group === 'webauthn' || (n.attributes?.name ?? '').includes('webauthn'));
console.log('### settings flow webauthn nodes');
for (const n of waNodes) console.log(JSON.stringify(n, null, 1).slice(0, 1500), '\n---');

// login flow — webauthn signin surface
const lf = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const waLogin = lf.ui.nodes.filter(n => n.group === 'webauthn' || (n.attributes?.name ?? '').includes('webauthn'));
console.log('\n### login flow webauthn nodes');
for (const n of waLogin) console.log(JSON.stringify(n, null, 1).slice(0, 1200), '\n---');
