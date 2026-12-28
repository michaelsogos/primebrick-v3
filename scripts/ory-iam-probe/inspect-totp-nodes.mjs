const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const email = `insp-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const f = await (await fetch(`${PUB}/self-service/login/api`, { headers: { Accept: 'application/json' } })).json();
const l = await (await fetch(`${PUB}/self-service/login?flow=${f.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
const sf = await (await fetch(`${PUB}/self-service/settings/api`, { headers: { Accept: 'application/json', Authorization: `Bearer ${l.session_token}` } })).json();
for (const n of sf.ui.nodes.filter(n => n.group === 'totp')) {
  console.log(JSON.stringify(n, null, 1).slice(0, 900), '\n---');
}
