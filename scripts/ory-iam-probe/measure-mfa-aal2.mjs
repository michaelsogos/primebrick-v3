// Measure: does creating the API login flow with ?aal=aal2 force the second factor?
// And: what does the aal1-completing login mean for MFA enforcement — who enforces, where?
import crypto from 'node:crypto';
const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 800)}`);
function b32decode(s){const a='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,val=0,o=[];for(const ch of s.replace(/=+$/,'').toUpperCase()){const i=a.indexOf(ch);if(i<0)continue;val=(val<<5)|i;bits+=5;if(bits>=8){o.push((val>>(bits-8))&0xff);bits-=8}}return Buffer.from(o)}
function totp(secret,t=Date.now()){const key=b32decode(secret);const buf=Buffer.alloc(8);buf.writeBigUInt64BE(BigInt(Math.floor(t/1000/30)));const h=crypto.createHmac('sha1',key).update(buf).digest();const off=h[h.length-1]&0xf;return String(((h[off]&0x7f)<<24|h[off+1]<<16|h[off+2]<<8|h[off+3])%1e6).padStart(6,'0')}
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };

// enroll an identity with TOTP via the settings path (proven working in measure-mfa-api-flow)
const email = `aal2-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: pj, body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const f0 = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const l0 = await (await fetch(`${PUB}/self-service/login?flow=${f0.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
const sf = await (await fetch(`${PUB}/self-service/settings/api`, { headers: { ...j, Authorization: `Bearer ${l0.session_token}` } })).json();
const secret = sf.ui.nodes.find(n => n.group === 'totp' && n.attributes?.id === 'totp_secret_key')?.attributes?.text?.text;
await fetch(`${PUB}/self-service/settings?flow=${sf.id}`, { method: 'POST', headers: { ...pj, Authorization: `Bearer ${l0.session_token}` }, body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }) });
out('0. enrolled identity with TOTP', { secret_len: secret?.length });

// 1. login flow created WITH aal=aal2 request — password submit
const fA = await (await fetch(`${PUB}/self-service/login/api?aal=aal2`, { headers: j })).json();
const lAr = await fetch(`${PUB}/self-service/login?flow=${fA.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) });
const lA = await lAr.json().catch(() => null);
out('1. flow requested aal2 — password submit', { status: lAr.status, has_token: Boolean(lA?.session_token), aal: lA?.session?.authenticator_assurance_level, flow_id_in_response: Boolean(lA?.id), totp_demanded: lA?.ui?.nodes?.filter(n=>n.attributes?.name?.includes('totp')).map(n=>n.attributes.name), state: lA?.state, messages: lA?.ui?.messages?.map(m=>m.text) });

// 2. complete the second factor in that same flow
if (lA?.id && !lA?.session_token) {
  const lBr = await fetch(`${PUB}/self-service/login?flow=${lA.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }) });
  const lB = await lBr.json().catch(() => null);
  out('2. submit TOTP in the aal2-requested flow', { status: lBr.status, has_token: Boolean(lB?.session_token), aal: lB?.session?.authenticator_assurance_level, amr: lB?.session?.authentication_methods?.map(m=>m.method), error: lB?.ui?.messages?.[0]?.text ?? lB?.error?.message ?? null });
}

// 3. the aal1 escape question: flow WITHOUT aal param completes at aal1 even for MFA identity.
// Does whoami expose the aal so Lancelot/hydra glue can enforce? (the enforcement-point question)
const fC = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const lC = await (await fetch(`${PUB}/self-service/login?flow=${fC.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
if (lC.session_token) {
  const w = await (await fetch(`${PUB}/sessions/whoami`, { headers: { ...j, Authorization: `Bearer ${lC.session_token}` } })).json();
  out('3. whoami on the aal1 session (MFA identity)', { aal: w.authenticator_assurance_level, amr: w.authentication_methods?.map(m=>m.method), identity_has_totp: Boolean(w.identity?.credentials ? 'admin-only' : undefined) });
}
