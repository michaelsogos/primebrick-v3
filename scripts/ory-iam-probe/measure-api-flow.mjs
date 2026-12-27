// Measure: kratos API flows — the server-driven surface the Lancelot-driver design needs.
// API flows = no cookies, no CSRF, session_token in response. Docs position them for
// native apps; the security rationale (token exposure in browser JS) does not apply
// to a confidential server client holding the material. MEASURE, don't assume.
const PUB = 'http://localhost:4433';
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 600)}`);

// 1. create API login flow — does it exist in v26?
const flowRes = await fetch(`${PUB}/self-service/login/api`, { method: 'GET', headers: { Accept: 'application/json' } });
const flow = await flowRes.json().catch(() => null);
out('1. GET /self-service/login/api', { status: flowRes.status, flow_id: flow?.id?.slice(0, 8), nodes: flow?.ui?.nodes?.length, has_csrf_node: flow?.ui?.nodes?.some(n => n.attributes?.name === 'csrf_token') ?? 'n/a' });

if (flow?.id) {
  // 2. register a user first (admin) then login through the API flow
  const email = `apiflow-${Date.now()}@example.com`;
  const password = 'Probe-Password-123!';
  await fetch(`http://localhost:4434/admin/identities`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }),
  });
  const login = await fetch(`${PUB}/self-service/login?flow=${flow.id}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ method: 'password', identifier: email, password }),
  });
  const loginBody = await login.json().catch(() => null);
  out('2. password login through API flow', {
    status: login.status,
    session_token_present: Boolean(loginBody?.session_token),
    session_token_shape: loginBody?.session_token ? `${loginBody.session_token.slice(0, 10)}… len=${loginBody.session_token.length}` : null,
    session_active: loginBody?.session?.active,
    aal: loginBody?.session?.authenticator_assurance_level,
    cookie_in_response: login.headers.get('set-cookie') ? 'YES (surprising)' : 'no',
  });

  // 3. whoami with the session_token as bearer — server-side validation path
  if (loginBody?.session_token) {
    const whoami = await fetch(`${PUB}/sessions/whoami`, { headers: { Authorization: `Bearer ${loginBody.session_token}`, Accept: 'application/json' } });
    const w = await whoami.json().catch(() => null);
    out('3. whoami with session_token as Bearer', { status: whoami.status, identity_email: w?.identity?.traits?.email, aal: w?.authenticator_assurance_level });
  }
}
