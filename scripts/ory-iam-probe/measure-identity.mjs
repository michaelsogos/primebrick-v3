// Exploratory measurement — kratos self-service browser AJAX flows.
// NOT a spec: prints observed behavior for TIC analysis.
const KRATOS = 'http://localhost:4433';
const out = (label, val) => console.log(`\n### ${label}\n${typeof val === 'string' ? val : JSON.stringify(val, null, 1)?.slice(0, 900)}`);

function jar() {
  const cookies = {};
  return {
    absorb(res) {
      const setC = res.headers.getSetCookie?.() || [];
      for (const c of setC) { const [pair] = c.split(';'); const i = pair.indexOf('='); cookies[pair.slice(0, i).trim()] = pair.slice(i + 1); }
      return setC;
    },
    header() { return Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; '); },
    keys() { return Object.keys(cookies); },
  };
}

async function j(path, opts = {}, cj) {
  const headers = { Accept: 'application/json', ...(opts.headers || {}) };
  if (cj) headers.Cookie = cj.header();
  const res = await fetch(KRATOS + path, { ...opts, headers, redirect: 'manual' });
  let body = null; try { body = await res.json(); } catch {}
  return { status: res.status, body, res };
}

const email = `probe-${Date.now()}@example.com`;
const password = 'Probe-Password-1!';

// 1. init registration browser AJAX
const cj = jar();
const init = await j('/self-service/registration/browser', {}, cj);
const setCookies = cj.absorb(init.res);
out('1. registration init status', init.status);
out('1b. set-cookie names', setCookies.map(c => c.split(';')[0].split('=')[0] + ' | flags: ' + c.split(';').slice(1).join(';').trim()));
out('1c. flow type + ui action', { type: init.body?.type, action: init.body?.ui?.action, method: init.body?.ui?.method });
const nodes = init.body?.ui?.nodes || [];
out('1d. node names/types', nodes.map(n => `${n.attributes?.name}(${n.attributes?.type},${n.group})`));
const csrf = nodes.find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
out('1e. csrf token present', !!csrf);

// 2. submit registration
const flowId = init.body?.id;
const regPayload = { method: 'password', csrf_token: csrf, password, traits: { email, name: { first: 'Probe', last: 'User' } } };
const reg = await j(`/self-service/registration?flow=${flowId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(regPayload) }, cj);
cj.absorb(reg.res);
out('2. registration submit status', reg.status);
out('2b. response keys', reg.body ? Object.keys(reg.body) : null);
out('2c. session present?', reg.body?.session ? { id: reg.body.session.id?.slice(0, 8) + '…', active: reg.body.session.active, has_token: !!reg.body.session_token, aal: reg.body.session.authenticator_assurance_level } : 'NO SESSION');
out('2d. identity created?', reg.body?.identity ? { id: reg.body.identity.id?.slice(0, 8) + '…', state: reg.body.identity.state, traits_email: reg.body.identity.traits?.email } : null);
out('2e. cookies now', cj.keys());
if (reg.body?.ui) out('2f. ui messages', reg.body.ui.messages);

// 3. whoami with cookie
const who = await j('/sessions/whoami', {}, cj);
out('3. whoami status', who.status);
out('3b. whoami identity', who.body?.identity ? { email: who.body.identity.traits?.email, aal: who.body.authenticator_assurance_level, auth_methods: who.body.authentication_methods?.map(m => m.method) } : who.body);

// 4. logout
const lo = await j('/self-service/logout/browser', {}, cj);
out('4. logout init status', { status: lo.status, has_logout_url: !!lo.body?.logout_url, has_token: !!lo.body?.logout_token });
if (lo.body?.logout_url) {
  const loRes = await fetch(lo.body.logout_url, { redirect: 'manual', headers: { Cookie: cj.header(), Accept: 'application/json' } });
  out('4b. logout execute status', loRes.status);
  const whoAfter = await j('/sessions/whoami', {}, cj);
  out('4c. whoami after logout', { status: whoAfter.status, code: whoAfter.body?.error?.code, message: whoAfter.body?.error?.message });
}

// 5. login wrong password — anti-enumeration behavior
const cj2 = jar();
const li = await j('/self-service/login/browser', {}, cj2);
cj2.absorb(li.res);
const liNodes = li.body?.ui?.nodes || [];
const csrf2 = liNodes.find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
const wrongLogin = await j(`/self-service/login?flow=${li.body?.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method: 'password', csrf_token: csrf2, identifier: email, password: 'wrong-password' }) }, cj2);
out('5. wrong-password login status', wrongLogin.status);
out('5b. error surface', wrongLogin.body?.ui?.messages?.map(m => ({ id: m.id, type: m.type, text: m.text?.slice(0, 90) })) || Object.keys(wrongLogin.body || {}));

// 6. wrong-password for NONEXISTENT user — same response? (enumeration test)
const cj3 = jar();
const li3 = await j('/self-service/login/browser', {}, cj3);
cj3.absorb(li3.res);
const csrf3 = (li3.body?.ui?.nodes || []).find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
const ghostLogin = await j(`/self-service/login?flow=${li3.body?.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method: 'password', csrf_token: csrf3, identifier: 'nobody-exists@example.com', password: 'wrong-password' }) }, cj3);
out('6. nonexistent-user login status', ghostLogin.status);
out('6b. error surface identical?', JSON.stringify(ghostLogin.body?.ui?.messages) === JSON.stringify(wrongLogin.body?.ui?.messages));

// 7. correct login
const cj4 = jar();
const li4 = await j('/self-service/login/browser', {}, cj4);
cj4.absorb(li4.res);
const csrf4 = (li4.body?.ui?.nodes || []).find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
const okLogin = await j(`/self-service/login?flow=${li4.body?.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method: 'password', csrf_token: csrf4, identifier: email, password }) }, cj4);
cj4.absorb(okLogin.res);
out('7. correct login status', okLogin.status);
out('7b. session returned in body?', okLogin.body?.session ? { has_token: !!okLogin.body.session_token, aal: okLogin.body.session.authenticator_assurance_level } : 'no body session');
out('7c. session cookie set?', cj4.keys());

// 8. duplicate registration — enumeration defense
const cj5 = jar();
const ri = await j('/self-service/registration/browser', {}, cj5);
cj5.absorb(ri.res);
const csrf5 = (ri.body?.ui?.nodes || []).find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
const dup = await j(`/self-service/registration?flow=${ri.body?.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method: 'password', csrf_token: csrf5, password: 'Another-Password-2!', traits: { email, name: { first: 'Dup', last: 'User' } } }) }, cj5);
out('8. duplicate registration status', dup.status);
out('8b. surface', dup.body?.ui?.messages || dup.body?.error || Object.keys(dup.body || {}));

// 9. what verification state is the identity in? (courier blackhole)
const adminList = await fetch('http://localhost:4434/admin/identities').then(r => r.json()).catch(() => null);
const mine = Array.isArray(adminList) ? adminList.find(i => i.traits?.email === email) : null;
out('9. identity admin state', mine ? { state: mine.state, verifiable: mine.verifiable_addresses, recovery: mine.recovery_addresses?.length } : 'not found');
