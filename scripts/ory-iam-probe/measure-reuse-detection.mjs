// CLEAN separation: does NORMAL refresh kill the previous AT, or was it the reuse detection?
const HYDRA_ADMIN = 'http://localhost:4445/admin';
const HYDRA_PUB = 'http://localhost:4444';
const pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
const out = (l, v) => console.log(`\n### ${l}\n${JSON.stringify(v, null, 1)?.slice(0, 420)}`);
const post = async (url, body, form = false) => fetch(url, { method: 'POST', headers: form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : pj, body: form ? new URLSearchParams(body) : JSON.stringify(body) });

const cid = `reuse-probe-${Date.now()}`;
await post(`${HYDRA_ADMIN}/clients`, { client_id: cid, client_secret: 'probe-secret', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], redirect_uris: ['http://localhost:4499/callback'], token_endpoint_auth_method: 'client_secret_post', scope: 'openid offline' });
const jar = new Map();
const cookieHeader = () => [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
const harvest = (res) => { for (const sc of res.headers.getSetCookie?.() ?? []) { const [pair] = sc.split(';'); const i = pair.indexOf('='); jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim()); } };
const authz = await fetch(`${HYDRA_PUB}/oauth2/auth?${new URLSearchParams({ client_id: cid, redirect_uri: 'http://localhost:4499/callback', response_type: 'code', scope: 'openid offline', state: 'probe-state-long-enough' })}`, { redirect: 'manual' });
harvest(authz);
const loginCh = new URL(authz.headers.get('location').replace('https://', 'http://'), 'http://localhost:4499').searchParams.get('login_challenge');
const accL = await (await fetch(`${HYDRA_ADMIN}/oauth2/auth/requests/login/accept?login_challenge=${loginCh}`, { method: 'PUT', headers: pj, body: JSON.stringify({ subject: 'reuse-probe-user', remember: false }) })).json();
const redir = await fetch(accL.redirect_to.replace('https://localhost:4444', 'http://localhost:4444'), { headers: { cookie: cookieHeader() }, redirect: 'manual' });
harvest(redir);
const consentCh = new URL(redir.headers.get('location') ?? '', 'http://localhost:4499').searchParams.get('consent_challenge');
const accC = await (await fetch(`${HYDRA_ADMIN}/oauth2/auth/requests/consent/accept?consent_challenge=${consentCh}`, { method: 'PUT', headers: pj, body: JSON.stringify({ grant_scope: ['openid', 'offline'], remember: false }) })).json();
const finalRedir = await fetch(accC.redirect_to.replace('https://localhost:4444', 'http://localhost:4444'), { headers: { cookie: cookieHeader() }, redirect: 'manual' });
const code = new URL(finalRedir.headers.get('location')).searchParams.get('code');
const t1 = await (await post(`${HYDRA_PUB}/oauth2/token`, { grant_type: 'authorization_code', code, redirect_uri: 'http://localhost:4499/callback', client_id: cid, client_secret: 'probe-secret' }, true)).json();

const intro = async (t) => (await post(`${HYDRA_ADMIN}/oauth2/introspect`, { token: t }, true)).json();

// clean chain: refresh once, introspect AT2 BEFORE any malicious reuse
const t2 = await (await post(`${HYDRA_PUB}/oauth2/token`, { grant_type: 'refresh_token', refresh_token: t1.refresh_token, client_id: cid, client_secret: 'probe-secret' }, true)).json();
const clean = await intro(t2.access_token);
out('1. AT2 introspected right after NORMAL refresh (no reuse games)', { active: clean.active, verdict: clean.active ? 'normal refresh does NOT kill the new AT' : 'ANOMALY — even clean refresh kills AT' });
const at1after = await intro(t1.access_token);
out('2. AT1 (predecessor) after the refresh', { active: at1after.active, verdict: at1after.active ? 'old AT survives normal rotation' : 'old AT dies at rotation — semantics to ledger' });

// NOW the malicious reuse: present the dead RT1
const reuse = await post(`${HYDRA_PUB}/oauth2/token`, { grant_type: 'refresh_token', refresh_token: t1.refresh_token, client_id: cid, client_secret: 'probe-secret' }, true);
out('3. dead-RT1 reuse attempt', { status: reuse.status });
const afterReuse = await intro(t2.access_token);
out('4. AT2 introspected AFTER the reuse attempt', { active: afterReuse.active, verdict: afterReuse.active ? 'no chain-kill — reuse only rejects' : 'CHAIN KILLED — hydra reuse detection confirmed: presenting a stolen/used RT revokes the whole grant' });
