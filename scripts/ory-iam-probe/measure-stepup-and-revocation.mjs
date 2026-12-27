// Final measures of this round:
// A. aal2 step-up completion — with the existing session presented, as designed
// B. hydra token revocation semantics — introspection before/after revoke, latency
import crypto from 'node:crypto';
const KPUB = 'http://localhost:4433', KADMIN = 'http://localhost:4434/admin';
const HPUB = 'http://localhost:4444', HADMIN = 'http://localhost:4445/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 700)}`);
function b32decode(s){const a='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,val=0,o=[];for(const ch of s.replace(/=+$/,'').toUpperCase()){const i=a.indexOf(ch);if(i<0)continue;val=(val<<5)|i;bits+=5;if(bits>=8){o.push((val>>(bits-8))&0xff);bits-=8}}return Buffer.from(o)}
function totp(secret){const key=b32decode(secret);const buf=Buffer.alloc(8);buf.writeBigUInt64BE(BigInt(Math.floor(Date.now()/1000/30)));const h=crypto.createHmac('sha1',key).update(buf).digest();const off=h[h.length-1]&0xf;return String(((h[off]&0x7f)<<24|h[off+1]<<16|h[off+2]<<8|h[off+3])%1e6).padStart(6,'0')}

// --- A. step-up
const email = `su-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${KADMIN}/identities`, { method: 'POST', headers: pj, body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const f0 = await (await fetch(`${KPUB}/self-service/login/api`, { headers: j })).json();
const l0 = await (await fetch(`${KPUB}/self-service/login?flow=${f0.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
const sf = await (await fetch(`${KPUB}/self-service/settings/api`, { headers: { ...j, Authorization: `Bearer ${l0.session_token}` } })).json();
const secret = sf.ui.nodes.find(n => n.group === 'totp' && n.attributes?.id === 'totp_secret_key')?.attributes?.text?.text;
await fetch(`${KPUB}/self-service/settings?flow=${sf.id}`, { method: 'POST', headers: { ...pj, Authorization: `Bearer ${l0.session_token}` }, body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }) });
const bear = { ...j, Authorization: `Bearer ${l0.session_token}` };
const up = await fetch(`${KPUB}/self-service/login/api?aal=aal2`, { headers: { ...j, 'X-Session-Token': l0.session_token } });
const upf = await up.json().catch(() => null);
out('DEBUG stepup flow creation', { status: up.status, has_id: Boolean(upf?.id), err: upf?.error?.message });
if (upf?.id) {
  const r = await fetch(`${KPUB}/self-service/login?flow=${upf.id}`, { method: 'POST', headers: { ...pj, 'X-Session-Token': l0.session_token }, body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }) });
  const b = await r.json().catch(() => null);
  out('A. aal2 step-up WITH session presented', { status: r.status, aal: b?.session?.authenticator_assurance_level, amr: b?.session?.authentication_methods?.map(m=>m.method), has_token: Boolean(b?.session_token), same_session_id: b?.session?.id === l0.session?.id, error: b?.error?.message ?? null });
}

// --- B. hydra revocation semantics: full dance then introspect/revoke/introspect
const jar = new Map();
const harvest = (res) => { for (const sc of res.headers.getSetCookie?.() ?? []) { const [pair] = sc.split(';'); const i = pair.indexOf('='); jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim()); } };
const fix = (u) => u.replace('https://localhost:4444', 'http://localhost:4444');
const hget = async (url) => { const r = await fetch(fix(url), { headers: { cookie: [...jar.entries()].map(([k,v])=>`${k}=${v}`).join('; ') }, redirect: 'manual' }); harvest(r); return r; };
const cid = `probe-rev-${Date.now()}`, ruri = 'http://localhost:4499/auth/callback';
await fetch(`${HADMIN}/clients`, { method: 'POST', headers: pj, body: JSON.stringify({ client_id: cid, client_secret: 'probe-secret-123456789', redirect_uris: [ruri], grant_types: ['authorization_code','refresh_token'], response_types: ['code'], scope: 'openid offline_access probe:echo', token_endpoint_auth_method: 'client_secret_post' }) });
const au = await hget(`${HPUB}/oauth2/auth?client_id=${cid}&redirect_uri=${encodeURIComponent(ruri)}&response_type=code&scope=${encodeURIComponent('openid offline_access probe:echo')}&state=probe-state-12345678`);
out('DEBUG authorize response', { status: au.status, location: (au.headers.get('location') ?? 'null').slice(0, 200) });
const lc = new URL(au.headers.get('location') ?? '', HPUB).searchParams.get('login_challenge');
out('DEBUG challenge extraction', { lc_present: Boolean(lc) });
const la = await (await fetch(`${HADMIN}/oauth2/auth/requests/login/accept?login_challenge=${lc}`, { method: 'PUT', headers: pj, body: JSON.stringify({ subject: 'rev-user@example.com', remember: false }) })).json();
if (!la?.redirect_to) { out('DEBUG login accept response', la); process.exit(1); }
const r2 = await hget(la.redirect_to);
const cc = new URL(r2.headers.get('location') ?? '', HPUB).searchParams.get('consent_challenge');
if (!cc) { out('DEBUG consent redirect', { status: r2.status, location: r2.headers.get('location') }); }
const ca = await (await fetch(`${HADMIN}/oauth2/auth/requests/consent/accept?consent_challenge=${cc}`, { method: 'PUT', headers: pj, body: JSON.stringify({ grant_scope: ['openid','offline_access','probe:echo'], remember: false }) })).json();
const r3 = await hget(ca.redirect_to);
const code = new URL(r3.headers.get('location') ?? '', HPUB).searchParams.get('code');
const tok = await (await fetch(`${HPUB}/oauth2/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: ruri, client_id: cid, client_secret: 'probe-secret-123456789' }) })).json();
const introspect = async (token) => {
  const t0 = performance.now();
  const r = await fetch(`${HADMIN}/oauth2/introspect`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token }) });
  const ms = performance.now() - t0;
  const b = await r.json().catch(() => null);
  return { active: b?.active, ms: Math.round(ms * 10) / 10 };
};
const before = await introspect(tok.access_token);
// revoke the REFRESH token (the logout action candidate)
await fetch(`${HPUB}/oauth2/revoke`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token: tok.refresh_token, client_id: cid, client_secret: 'probe-secret-123456789' }) });
const afterAccess = await introspect(tok.access_token);
// does the refresh token still work after revocation?
const rt = await fetch(`${HPUB}/oauth2/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: tok.refresh_token, client_id: cid, client_secret: 'probe-secret-123456789' }) });
out('B. hydra revocation semantics', {
  introspect_before: before,
  introspect_access_after_refresh_revoke: afterAccess,
  refresh_grant_after_revoke_status: rt.status,
  note: 'if access stays active: offline JWKS validation cannot see logout — the core trade-off',
});
