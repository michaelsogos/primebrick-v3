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
const ids = await (await fetch(`${ADMIN}/identities`, { headers: j })).json();
let email = null;
for (const id of ids) { const full = await (await fetch(`${ADMIN}/identities/${id.id}`, { headers: j })).json(); if (full.credentials?.webauthn?.identifiers?.length) email = full.traits.email; }
console.log('identity with real webauthn identifiers:', email);
const c = makeClient();
const lf = await (await c.get(`${PUB}/self-service/login/browser`)).json();
const csrf = lf?.ui?.nodes?.find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
const s1 = await c.post(`${PUB}/self-service/login?flow=${lf.id}`, { method: 'webauthn', csrf_token: csrf, identifier: email });
const body = await s1.json().catch(() => null);
console.log('step1 status:', s1.status, '| flow state:', body?.state);
for (const n of (body?.ui?.nodes ?? [])) {
  const v = typeof n.attributes?.value === 'string' ? n.attributes.value.slice(0, 130) : '';
  console.log(` ${n.group}/${n.attributes?.name ?? n.type} [${n.attributes?.type}] ${v}`);
}
console.log('flow-level messages:', JSON.stringify(body?.ui?.messages ?? []));
