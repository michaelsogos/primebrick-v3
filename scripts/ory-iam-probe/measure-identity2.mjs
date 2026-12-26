const KRATOS = 'http://localhost:4433';
function jar() {
  const cookies = {};
  return {
    absorb(res) { for (const c of (res.headers.getSetCookie?.() || [])) { const [pair] = c.split(';'); const i = pair.indexOf('='); cookies[pair.slice(0, i).trim()] = pair.slice(i + 1); } },
    header() { return Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; '); },
  };
}
async function j(path, opts = {}, cj) {
  const headers = { Accept: 'application/json', ...(opts.headers || {}) };
  if (cj) headers.Cookie = cj.header();
  const res = await fetch(KRATOS + path, { ...opts, headers, redirect: 'manual' });
  let body = null; try { body = await res.json(); } catch {}
  return { status: res.status, body, res };
}
const email = `probe2-${Date.now()}@example.com`, password = 'Probe-Password-1!';
const cj = jar();
const init = await j('/self-service/registration/browser', {}, cj); cj.absorb(init.res);
const csrf = init.body.ui.nodes.find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
const reg = await j(`/self-service/registration?flow=${init.body.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method: 'password', csrf_token: csrf, password, traits: { email, name: { first: 'P', last: 'U' } } }) }, cj);
console.log('### A. continue_with after registration');
console.log(JSON.stringify(reg.body?.continue_with, null, 1)?.slice(0, 600));

// login then whoami with session cookie
const cj2 = jar();
const li = await j('/self-service/login/browser', {}, cj2); cj2.absorb(li.res);
const csrf2 = li.body.ui.nodes.find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
const ok = await j(`/self-service/login?flow=${li.body.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method: 'password', csrf_token: csrf2, identifier: email, password }) }, cj2);
cj2.absorb(ok.res);
console.log('\n### B. login response keys + session shape');
console.log(JSON.stringify({ keys: Object.keys(ok.body || {}), session_keys: ok.body?.session ? Object.keys(ok.body.session) : null, session_token_field: ok.body?.session_token ?? 'ABSENT' }, null, 1)?.slice(0, 500));
const who = await j('/sessions/whoami', {}, cj2);
console.log('\n### C. whoami with session cookie:', who.status);
console.log(JSON.stringify({ email: who.body?.identity?.traits?.email, aal: who.body?.authenticator_assurance_level, methods: who.body?.authentication_methods, expires: who.body?.expires_at, idle: who.body?.authenticated_at }, null, 1)?.slice(0, 500));

// session cookie properties
const setC = ok.res.headers.getSetCookie?.() || [];
console.log('\n### D. ory_kratos_session cookie flags');
console.log(setC.find(c => c.includes('ory_kratos_session'))?.split(';').slice(1).map(s => s.trim()).join(' | '));

// logout real: init then execute
const lo = await j('/self-service/logout/browser', {}, cj2);
console.log('\n### E. logout flow:', { status: lo.status, has_url: !!lo.body?.logout_url });
if (lo.body?.logout_url) {
  const r = await fetch(lo.body.logout_url, { redirect: 'manual', headers: { Cookie: cj2.header(), Accept: 'application/json' } });
  const after = await j('/sessions/whoami', {}, cj2);
  console.log('execute status:', r.status, '| whoami after:', after.status);
}

// verification flow: what does the verification email trigger? measure verification init
const vi = await j('/self-service/verification/browser', {}, cj2);
console.log('\n### F. verification flow init:', vi.status, '| nodes:', vi.body?.ui?.nodes?.map(n => n.attributes?.name).filter(Boolean));
