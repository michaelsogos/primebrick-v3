// Measure: TOTP enrollment + MFA login through API flows — the production-realistic path
// (user enrolls in settings, then logins require the second factor).
import crypto from 'node:crypto';
const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 800)}`);

function b32decode(s){const a='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,val=0,o=[];for(const ch of s.replace(/=+$/,'').toUpperCase()){const i=a.indexOf(ch);if(i<0)continue;val=(val<<5)|i;bits+=5;if(bits>=8){o.push((val>>(bits-8))&0xff);bits-=8}}return Buffer.from(o)}
function totp(secret,t=Date.now()){const key=b32decode(secret);const buf=Buffer.alloc(8);buf.writeBigUInt64BE(BigInt(Math.floor(t/1000/30)));const h=crypto.createHmac('sha1',key).update(buf).digest();const off=h[h.length-1]&0xf;return String(((h[off]&0x7f)<<24|h[off+1]<<16|h[off+2]<<8|h[off+3])%1e6).padStart(6,'0')}
const auth = (tok) => ({ 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${tok}` });

// 1. identity + aal1 session
const email = `mfa-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const f1 = await (await fetch(`${PUB}/self-service/login/api`, { headers: { Accept: 'application/json' } })).json();
const l1 = await (await fetch(`${PUB}/self-service/login?flow=${f1.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();
const tok = l1.session_token;
out('1. identity + password login (aal1)', { has_token: Boolean(tok), aal: l1.session?.authenticator_assurance_level });

// 2. settings API flow with the session — find the TOTP enrollment nodes
if (tok) {
  const sfRes = await fetch(`${PUB}/self-service/settings/api`, { headers: auth(tok) });
  const sf = await sfRes.json().catch(() => null);
  const secretNode = sf?.ui?.nodes?.find(n => n.group === 'totp' && (n.attributes?.id === 'totp_secret_key' || n.attributes?.name === 'totp_secret_key'));
  const secret = secretNode?.attributes?.text?.context?.secret ?? secretNode?.attributes?.text?.text ?? null;
  const qrNode = sf?.ui?.nodes?.find(n => n.group === 'totp' && n.meta?.text?.id === 1050004);
  out('2. settings API flow — TOTP enrollment surface', { status: sfRes.status, state: sf?.state, secret_extractable: Boolean(secret), secret_shape: secret ? `len=${secret.length}` : null, totp_node_names: sf?.ui?.nodes?.filter(n=>n.group==='totp').map(n=>`${n.attributes?.name ?? n.type}:${n.attributes?.type ?? ''}`) });

  // 3. enroll: submit the computed code
  if (secret) {
    const en = await fetch(`${PUB}/self-service/settings?flow=${sf.id}`, { method: 'POST', headers: auth(tok),
      body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }) });
    const enBody = await en.json().catch(() => null);
    out('3. TOTP enrollment submit', { status: en.status, state: enBody?.state, error: enBody?.ui?.messages?.[0]?.text ?? null });
  }

  // 4. fresh login on the now-MFA identity: password first — what does the flow demand?
  const f2 = await (await fetch(`${PUB}/self-service/login/api`, { headers: { Accept: 'application/json' } })).json();
  const l2r = await fetch(`${PUB}/self-service/login?flow=${f2.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ method: 'password', identifier: email, password }) });
  const l2 = await l2r.json().catch(() => null);
  out('4. fresh login password-submit on MFA identity', { status: l2r.status, has_token: Boolean(l2?.session_token), aal: l2?.session?.authenticator_assurance_level, flow_continues: Boolean(l2?.id), demanded: l2?.ui?.nodes?.map(n=>n.attributes?.name).filter(n=>n&&n.includes('totp')) });

  // 5. complete the second factor in the same flow
  if (l2?.id && secret) {
    // recover the enrollment secret from step 2 — same secret (enrollment stored it)
    const l3r = await fetch(`${PUB}/self-service/login?flow=${l2.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }) });
    const l3 = await l3r.json().catch(() => null);
    out('5. TOTP second factor in same API flow', { status: l3r.status, has_token: Boolean(l3?.session_token), aal: l3?.session?.authenticator_assurance_level, amr: l3?.session?.authentication_methods?.map(m=>m.method), error: l3?.ui?.messages?.[0]?.text ?? l3?.error?.message ?? null });
  }
}
