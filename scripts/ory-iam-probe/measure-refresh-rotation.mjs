// D4 measure — hydra refresh-token rotation semantics, behavioral.
// Questions: (1) does a refresh grant return a NEW refresh token? (2) is the
// OLD refresh token dead after use (rotation+revocation)? (3) chain behavior
// on second rotation. TTL sliding-vs-absolute cross-checked in source/docs.
const HYDRA_ADMIN = 'http://localhost:4445/admin';
const HYDRA_PUB = 'http://localhost:4444';
const KRATOS_ADMIN = 'http://localhost:4434/admin';
const pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 500)}`);
const post = async (url, body, form = false) => fetch(url, { method: 'POST', headers: form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : pj, body: form ? new URLSearchParams(body) : JSON.stringify(body) });

// --- full server-driven dance to obtain AT+RT (client + login/consent accept) ---
const cid = `rt-probe-${Date.now()}`;
await post(`${HYDRA_ADMIN}/clients`, { client_id: cid, client_secret: 'probe-secret', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], redirect_uris: ['http://localhost:4499/callback'], token_endpoint_auth_method: 'client_secret_post', scope: 'openid offline' });
const jar = new Map();
const cookieHeader = () => [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
const harvest = (res) => { for (const sc of res.headers.getSetCookie?.() ?? []) { const [pair] = sc.split(';'); const i = pair.indexOf('='); jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim()); } };
const authz = await fetch(`${HYDRA_PUB}/oauth2/auth?${new URLSearchParams({ client_id: cid, redirect_uri: 'http://localhost:4499/callback', response_type: 'code', scope: 'openid offline', state: 'probe-state-long-enough' })}`, { redirect: 'manual' });
harvest(authz);
const loginCh = new URL(authz.headers.get('location').replace('https://', 'http://'), 'http://localhost:4499').searchParams.get('login_challenge');
const accL = await (await fetch(`${HYDRA_ADMIN}/oauth2/auth/requests/login/accept?login_challenge=${loginCh}`, { method: 'PUT', headers: pj, body: JSON.stringify({ subject: 'rt-probe-user', remember: false }) })).json();
const redir = await fetch(accL.redirect_to.replace('https://localhost:4444', 'http://localhost:4444'), { headers: { cookie: cookieHeader() }, redirect: 'manual' });
harvest(redir);
const consentCh = new URL(redir.headers.get('location') ?? '', 'http://localhost:4499').searchParams.get('consent_challenge');
const accC = await (await fetch(`${HYDRA_ADMIN}/oauth2/auth/requests/consent/accept?consent_challenge=${consentCh}`, { method: 'PUT', headers: pj, body: JSON.stringify({ grant_scope: ['openid', 'offline'], remember: false }) })).json();
const finalRedir = await fetch(accC.redirect_to.replace('https://localhost:4444', 'http://localhost:4444'), { headers: { cookie: cookieHeader() }, redirect: 'manual' });
const code = new URL(finalRedir.headers.get('location')).searchParams.get('code');
const t1 = await (await post(`${HYDRA_PUB}/oauth2/token`, { grant_type: 'authorization_code', code, redirect_uri: 'http://localhost:4499/callback', client_id: cid, client_secret: 'probe-secret' }, true)).json();
out('1. initial grant', { has_access: Boolean(t1.access_token), has_refresh: Boolean(t1.refresh_token), expires_in: t1.expires_in, rt_prefix: t1.refresh_token?.slice(0, 14) });

if (!t1.refresh_token) { console.log('FATAL: no refresh token — offline scope missing?'); process.exit(1); }

// --- first refresh ---
const r1 = await post(`${HYDRA_PUB}/oauth2/token`, { grant_type: 'refresh_token', refresh_token: t1.refresh_token, client_id: cid, client_secret: 'probe-secret' }, true);
const t2 = await r1.json();
out('2. first refresh grant', { status: r1.status, new_access: Boolean(t2.access_token), NEW_refresh_returned: Boolean(t2.refresh_token), rt_rotated: t2.refresh_token ? t2.refresh_token !== t1.refresh_token : 'n/a' });

// --- reuse the OLD refresh token — rotation revocation test ---
const reuse = await post(`${HYDRA_PUB}/oauth2/token`, { grant_type: 'refresh_token', refresh_token: t1.refresh_token, client_id: cid, client_secret: 'probe-secret' }, true);
const reuseBody = await reuse.json().catch(() => null);
out('3. OLD refresh token reuse after rotation', { status: reuse.status, rejected: reuse.status !== 200, error: reuseBody?.error ?? null, hint: 'rejected=rotation revokes the ancestor; accepted=non-rotating semantics' });

// --- second chain link: use RT2, then check RT2 dies too ---
if (t2.refresh_token) {
  const r2 = await post(`${HYDRA_PUB}/oauth2/token`, { grant_type: 'refresh_token', refresh_token: t2.refresh_token, client_id: cid, client_secret: 'probe-secret' }, true);
  const t3 = await r2.json();
  const reuse2 = await post(`${HYDRA_PUB}/oauth2/token`, { grant_type: 'refresh_token', refresh_token: t2.refresh_token, client_id: cid, client_secret: 'probe-secret' }, true);
  out('4. chain continues — RT2 rotates to RT3, RT2 then dead?', { rt3_returned: Boolean(t3.refresh_token), rt2_reuse_status: reuse2.status });
}

// --- introspect the newest AT for expiry math ---
const intr = await (await post(`${HYDRA_ADMIN}/oauth2/introspect`, { token: t2.access_token }, true)).json();
out('5. introspection of refreshed access token', { active: intr.active, exp: intr.exp, iat: intr.iat, ttl_sec: intr.exp && intr.iat ? intr.exp - intr.iat : null });
