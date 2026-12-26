import crypto from 'node:crypto';
const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
function b32decode(s){const a='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,val=0,o=[];for(const ch of s.replace(/=+$/,'').toUpperCase()){const i=a.indexOf(ch);if(i<0)continue;val=(val<<5)|i;bits+=5;if(bits>=8){o.push((val>>(bits-8))&0xff);bits-=8}}return Buffer.from(o)}
function totp(secret){const key=b32decode(secret);const buf=Buffer.alloc(8);buf.writeBigUInt64BE(BigInt(Math.floor(Date.now()/1000/30)));const h=crypto.createHmac('sha1',key).update(buf).digest();const off=h[h.length-1]&0xf;return String(((h[off]&0x7f)<<24|h[off+1]<<16|h[off+2]<<8|h[off+3])%1e6).padStart(6,'0')}

const email = `raw-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: pj, body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const f0 = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const l0 = await (await fetch(`${PUB}/self-service/login?flow=${f0.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
const sf = await (await fetch(`${PUB}/self-service/settings/api`, { headers: { ...j, Authorization: `Bearer ${l0.session_token}` } })).json();
const secret = sf.ui.nodes.find(n => n.group === 'totp' && n.attributes?.id === 'totp_secret_key')?.attributes?.text?.text;
await fetch(`${PUB}/self-service/settings?flow=${sf.id}`, { method: 'POST', headers: { ...pj, Authorization: `Bearer ${l0.session_token}` }, body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }) });

// now the RAW fresh login on the enrolled identity — full body, no cherry-picking
const f1 = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const r = await fetch(`${PUB}/self-service/login?flow=${f1.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) });
const body = await r.json().catch(() => null);
console.log('### raw password-login response on MFA identity, status', r.status);
console.log('top-level keys:', Object.keys(body ?? {}));
console.log(JSON.stringify({ ...body, session: body?.session ? { ...body.session, identity: '(truncated)' } : undefined, session_token: body?.session_token ? '(present)' : undefined }, null, 1).slice(0, 2400));

// and then: with the aal1 session in hand, request aal2 upgrade
if (body?.session_token) {
  const f2 = await fetch(`${PUB}/self-service/login/api?aal=aal2`, { headers: { ...j, Authorization: `Bearer ${body.session_token}` } });
  const fb2 = await f2.json().catch(() => null);
  console.log('\n### aal2 upgrade flow creation WITH existing session — status', f2.status);
  if (fb2?.id) {
    const r2 = await fetch(`${PUB}/self-service/login?flow=${fb2.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }) });
    const b2 = await r2.json().catch(() => null);
    console.log('### totp submit in upgrade flow — status', r2.status, 'aal:', b2?.session?.authenticator_assurance_level, 'amr:', JSON.stringify(b2?.session?.authentication_methods?.map(m=>m.method)), 'has_token:', Boolean(b2?.session_token));
  } else console.log(JSON.stringify(fb2, null, 1).slice(0, 500));
}
