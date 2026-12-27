const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
function makeClient() {
  const jar = new Map();
  const cookieHeader = () => [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  const harvest = (res) => { for (const sc of res.headers.getSetCookie?.() ?? []) { const [pair] = sc.split(';'); const i = pair.indexOf('='); jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim()); } };
  return { jar,
    get: async (url, extra = {}) => { const r = await fetch(url, { headers: { ...j, cookie: cookieHeader(), ...extra }, redirect: 'manual' }); harvest(r); return r; },
    post: async (url, body, extra = {}) => { const r = await fetch(url, { method: 'POST', headers: { ...pj, cookie: cookieHeader(), ...extra }, body: JSON.stringify(body), redirect: 'manual' }); harvest(r); return r; } };
}
// any identity enrolled earlier — grab latest from admin
const ids = await (await fetch(`${ADMIN}/identities`, { headers: j })).json();
const withWa = [];
for (const id of ids) { const full = await (await fetch(`${ADMIN}/identities/${id.id}`, { headers: j })).json(); if (full.credentials?.webauthn) withWa.push(full.traits.email); }
console.log('identities with webauthn credential:', withWa);
const email = withWa.at(-1);
if (!email) { console.log('none'); process.exit(0); }
const c = makeClient();
const lf = await (await c.get(`${PUB}/self-service/login/browser`)).json();
const csrf = lf?.ui?.nodes?.find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
const s1 = await c.post(`${PUB}/self-service/login?flow=${lf.id}`, { method: 'webauthn', csrf_token: csrf, identifier: email });
const body = await s1.json().catch(() => null);
console.log('step1 status:', s1.status);
console.log('step1 body keys:', Object.keys(body ?? {}));
console.log(JSON.stringify(body, null, 1).slice(0, 1200));
