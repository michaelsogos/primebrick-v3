// Measure: can the OIDC authorization-code dance be driven ENTIRELY server-to-server
// against hydra, with zero browser participation? This is the core feasibility question
// of R-IAM-9's uniform-driver refinement: Lancelot executes everything; the browser
// only posts credentials to Lancelot and receives the final session cookie.
const PUB = 'http://localhost:4444';
const ADMIN = 'http://localhost:4445/admin';
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 700)}`);

// tiny cookie jar — the state hydra expects a browser to carry, held in server memory
// for the duration of ONE login operation, never touching any browser
const jar = new Map();
const cookieHeader = () => [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
const harvest = (res) => { for (const sc of res.headers.getSetCookie?.() ?? []) { const [pair] = sc.split(';'); const i = pair.indexOf('='); jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim()); } };
const probeFix = (url) => url.replace('https://localhost:4444', 'http://localhost:4444');
const get = async (url) => { const r = await fetch(probeFix(url), { headers: { cookie: cookieHeader() }, redirect: 'manual' }); harvest(r); return r; };

// 1. first-party web client
const clientId = `probe-ssoidc-${Date.now()}`;
const redirectUri = 'http://localhost:4499/auth/callback';
const mk = await fetch(`${ADMIN}/clients`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ client_id: clientId, client_secret: 'probe-secret-123456789', redirect_uris: [redirectUri],
    grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], scope: 'openid offline_access probe:echo', token_endpoint_auth_method: 'client_secret_post' }) });
out('1. create web client', { status: mk.status });

// 2. authorize — server-side GET, expect redirect to login with login_challenge
const authUrl = `${PUB}/oauth2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent('openid offline_access probe:echo')}&state=probe-state-1`;
const authRes = await get(authUrl);
const loginLoc = authRes.headers.get('location') ?? '';
const loginChallenge = new URL(loginLoc, PUB).searchParams.get('login_challenge');
out('2. GET /oauth2/auth server-side', { status: authRes.status, redirect_target_host: loginLoc ? new URL(loginLoc, PUB).host : null, login_challenge_present: Boolean(loginChallenge), cookies_in_jar: jar.size });

// 3. accept the login challenge — hydra ADMIN api, telling hydra who authenticated
//    (in the real design: subject comes AFTER kratos verified the credentials)
let loginAccept;
if (loginChallenge) {
  const r = await fetch(`${ADMIN}/oauth2/auth/requests/login/accept?login_challenge=${loginChallenge}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subject: 'probe-user@example.com', remember: false, acr: 'urn:primebrick:aal1', amr: ['pwd'] }) });
  loginAccept = await r.json().catch(() => null);
  out('3. accept login challenge (admin API)', { status: r.status, has_redirect_to: Boolean(loginAccept?.redirect_to) });
}

// 4. follow redirect back to hydra — expect consent challenge (or straight to code)
let consentChallenge = null, codeUrl = null;
if (loginAccept?.redirect_to) {
  const r = await get(loginAccept.redirect_to);
  const loc = r.headers.get('location') ?? '';
  const u = new URL(loc, PUB);
  consentChallenge = u.searchParams.get('consent_challenge');
  if (u.searchParams.get('code')) codeUrl = loc;
  out('4. follow login redirect', { status: r.status, consent_challenge_present: Boolean(consentChallenge), direct_code: Boolean(codeUrl) });
}

// 5. accept consent — grant the scopes the client asked
if (consentChallenge) {
  const r = await fetch(`${ADMIN}/oauth2/auth/requests/consent/accept?consent_challenge=${consentChallenge}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ grant_scope: ['openid', 'offline_access', 'probe:echo'], remember: false,
      session: { id_token: { email: 'probe-user@example.com' }, access_token: { role: 'probe' } } }) });
  const accept = await r.json().catch(() => null);
  if (accept?.redirect_to) {
    const r2 = await get(accept.redirect_to);
    const loc2 = r2.headers.get('location') ?? '';
    if (new URL(loc2, PUB).searchParams.get('code')) codeUrl = loc2;
  }
  out('5. accept consent (admin API) + follow', { status: r.status, code_obtained: Boolean(codeUrl) });
}

// 6. exchange the code at the token endpoint — confidential client, server-side
if (codeUrl) {
  const code = new URL(codeUrl, PUB).searchParams.get('code');
  const r = await fetch(`${PUB}/oauth2/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirectUri, client_id: clientId, client_secret: 'probe-secret-123456789' }) });
  const tok = await r.json().catch(() => null);
  out('6. POST /oauth2/token code exchange', { status: r.status, has_access_token: Boolean(tok?.access_token), has_refresh_token: Boolean(tok?.refresh_token), id_token_len: tok?.id_token?.length, expires_in: tok?.expires_in });
}
