// THE definitive measure: the real MFA user journey through API flows, end to end.
// fresh login (password) → aal1 session → step-up flow (aal2) → totp → aal2 session.
import crypto from 'node:crypto';
const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 600)}`);
function b32decode(s){const a='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,val=0,o=[];for(const ch of s.replace(/=+$/,'').toUpperCase()){const i=a.indexOf(ch);if(i<0)continue;val=(val<<5)|i;bits+=5;if(bits>=8){o.push((val>>(bits-8))&0xff);bits-=8}}return Buffer.from(o)}
function totp(secret){const key=b32decode(secret);const buf=Buffer.alloc(8);buf.writeBigUInt64BE(BigInt(Math.floor(Date.now()/1000/30)));const h=crypto.createHmac('sha1',key).update(buf).digest();const off=h[h.length-1]&0xf;return String(((h[off]&0x7f)<<24|h[off+1]<<16|h[off+2]<<8|h[off+3])%1e6).padStart(6,'0')}

// enroll (proven path)
const email = `final-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: pj, body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const f0 = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const l0 = await (await fetch(`${PUB}/self-service/login?flow=${f0.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
const sf = await (await fetch(`${PUB}/self-service/settings/api`, { headers: { ...j, Authorization: `Bearer ${l0.session_token}` } })).json();
const secret = sf.ui.nodes.find(n => n.group === 'totp' && n.attributes?.id === 'totp_secret_key')?.attributes?.text?.text;
await fetch(`${PUB}/self-service/settings?flow=${sf.id}`, { method: 'POST', headers: { ...pj, Authorization: `Bearer ${l0.session_token}` }, body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }) });

// 1. FRESH login — brand-new flow, password only
const f1 = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const l1 = await (await fetch(`${PUB}/self-service/login?flow=${f1.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
out('1. fresh login password-only on MFA identity', { aal: l1.session?.authenticator_assurance_level, amr: l1.session?.authentication_methods?.map(m=>m.method), has_token: Boolean(l1.session_token) });

// 2. step-up flow for THAT fresh session, complete with totp
const up = await (await fetch(`${PUB}/self-service/login/api?aal=aal2`, { headers: { ...j, 'X-Session-Token': l1.session_token } })).json();
const r = await fetch(`${PUB}/self-service/login?flow=${up.id}`, { method: 'POST', headers: { ...pj, 'X-Session-Token': l1.session_token }, body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }) });
const b = await r.json().catch(() => null);
out('2. step-up completion with TOTP', { status: r.status, aal: b?.session?.authenticator_assurance_level, amr: b?.session?.authentication_methods?.map(m=>m.method), same_session: b?.session?.id === l1.session?.id, error: b?.error?.message ?? b?.ui?.messages?.[0]?.text ?? null });

// 3. and the wrong-code behavior — brute-force surface shape
const up2 = await (await fetch(`${PUB}/self-service/login/api?aal=aal2`, { headers: { ...j, 'X-Session-Token': l1.session_token } })).json();
if (up2?.id) {
  const wrong = await fetch(`${PUB}/self-service/login?flow=${up2.id}`, { method: 'POST', headers: { ...pj, 'X-Session-Token': l1.session_token }, body: JSON.stringify({ method: 'totp', totp_code: '000000' }) });
  const wb = await wrong.json().catch(() => null);
  out('3. wrong TOTP code', { status: wrong.status, error_node: wb?.ui?.nodes?.flatMap(n=>n.messages)?.[0]?.text ?? wb?.ui?.messages?.[0]?.text ?? null });
}
