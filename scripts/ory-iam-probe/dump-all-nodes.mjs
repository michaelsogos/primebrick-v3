const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
const email = `dump-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: pj, body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const f0 = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const l0 = await (await fetch(`${PUB}/self-service/login?flow=${f0.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
const sf = await (await fetch(`${PUB}/self-service/settings/api`, { headers: { ...j, Authorization: `Bearer ${l0.session_token}` } })).json();
console.log('settings flow groups:', [...new Set(sf.ui.nodes.map(n => n.group))]);
console.log('settings nodes:', sf.ui.nodes.map(n => `${n.group}/${n.attributes?.name ?? n.type}`).join(' '));
const lf = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
console.log('login flow groups:', [...new Set(lf.ui.nodes.map(n => n.group))]);
console.log('login nodes:', lf.ui.nodes.map(n => `${n.group}/${n.attributes?.name ?? n.type}`).join(' '));
// also: browser-variant settings flow, for comparison — does it differ?
const bfRes = await fetch(`${PUB}/self-service/settings/browser`, { headers: { ...j, Authorization: `Bearer ${l0.session_token}` }, redirect: 'manual' }); const bf = await bfRes.json().catch(() => null);
if (bf?.ui) console.log('browser settings groups:', [...new Set(bf.ui.nodes.map(n => n.group))], bf.ui.nodes.filter(n=>n.group==='webauthn').length, 'webauthn nodes');
else console.log('browser settings flow: no JSON (redirect or error)');
