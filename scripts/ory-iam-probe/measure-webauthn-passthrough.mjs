// THE measure: WebAuthn enrollment + passwordless sign-in driven ENTIRELY server-side
// (browser-variant flows played by a server HTTP client) with a software authenticator
// standing in for the browser's navigator.credentials — proof that Lancelot can mediate
// the ceremony: extract challenge → hand to browser → submit the assertion back.
import crypto from 'node:crypto';
const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 650)}`);
const ORIGIN = 'http://localhost:4499';
const b64u = (buf) => Buffer.from(buf).toString('base64url');
const b64uDec = (s) => Buffer.from(s, 'base64url');

// --- minimal CBOR encoder (ints, strings, bytes, maps) ---
const head = (major, len) => { const m = major << 5; if (len < 24) return Buffer.from([m | len]); if (len < 256) return Buffer.from([m | 24, len]); return Buffer.from([m | 25, len >> 8, len & 0xff]); };
const cbor = (v) => {
  if (typeof v === 'number') return head(v >= 0 ? 0 : 1, v >= 0 ? v : -1 - v);
  if (typeof v === 'string') { const b = Buffer.from(v, 'utf8'); return Buffer.concat([head(3, b.length), b]); }
  if (Buffer.isBuffer(v)) return Buffer.concat([head(2, v.length), v]);
  if (v instanceof Map) { const parts = [head(5, v.size)]; for (const [k, x] of v) parts.push(cbor(k), cbor(x)); return Buffer.concat(parts); }
  throw new Error('cbor: unsupported');
};

// --- software authenticator (ES256) ---
function makeCredential(challengeB64, rpId) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const jwk = publicKey.export({ format: 'jwk' });
  const x = b64uDec(jwk.x), y = b64uDec(jwk.y);
  const credId = crypto.randomBytes(32);
  const coseKey = cbor(new Map([[1, 2], [3, -7], [-1, 1], [-2, x], [-3, y]]));
  const rpHash = crypto.createHash('sha256').update(rpId).digest();
  const aaguid = Buffer.alloc(16);
  const credIdLen = Buffer.alloc(2); credIdLen.writeUInt16BE(credId.length);
  const authData = Buffer.concat([rpHash, Buffer.from([0x41]), Buffer.alloc(4), aaguid, credIdLen, credId, coseKey]);
  const attestationObject = cbor(new Map([['fmt', 'none'], ['attStmt', new Map()], ['authData', authData]]));
  const clientDataJSON = JSON.stringify({ type: 'webauthn.create', challenge: challengeB64, origin: ORIGIN, crossOrigin: false });
  return {
    credId, privateKey,
    response: { id: b64u(credId), rawId: b64u(credId), type: 'public-key',
      response: { attestationObject: b64u(attestationObject), clientDataJSON: b64u(Buffer.from(clientDataJSON)) } },
  };
}
function getAssertion(cred, challengeB64, rpId) {
  const rpHash = crypto.createHash('sha256').update(rpId).digest();
  const authData = Buffer.concat([rpHash, Buffer.from([0x01]), Buffer.alloc(4)]);
  const clientDataJSON = JSON.stringify({ type: 'webauthn.get', challenge: challengeB64, origin: ORIGIN, crossOrigin: false });
  const clientHash = crypto.createHash('sha256').update(clientDataJSON).digest();
  const signature = crypto.sign('sha256', Buffer.concat([authData, clientHash]), { key: cred.privateKey, dsaEncoding: 'der' });
  return { id: cred.response.id, rawId: cred.response.rawId, type: 'public-key',
    response: { authenticatorData: b64u(authData), clientDataJSON: b64u(Buffer.from(clientDataJSON)), signature: b64u(signature) } };
}

// --- server-side browser-flow client (cookie jar + csrf echo) ---
function makeClient() {
  const jar = new Map();
  const cookieHeader = () => [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  const harvest = (res) => { for (const sc of res.headers.getSetCookie?.() ?? []) { const [pair] = sc.split(';'); const i = pair.indexOf('='); jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim()); } };
  return { jar,
    get: async (url, extra = {}) => { const r = await fetch(url, { headers: { ...j, cookie: cookieHeader(), ...extra }, redirect: 'manual' }); harvest(r); return r; },
    post: async (url, body, extra = {}) => { const r = await fetch(url, { method: 'POST', headers: { ...pj, cookie: cookieHeader(), ...extra }, body: JSON.stringify(body), redirect: 'manual' }); harvest(r); return r; } };
}

// ================= enrollment =================
const email = `wa-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: pj, body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });
const fa = await (await fetch(`${PUB}/self-service/login/api`, { headers: j })).json();
const la = await (await fetch(`${PUB}/self-service/login?flow=${fa.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: email, password }) })).json();

const c1 = makeClient();
const sfRes = await c1.get(`${PUB}/self-service/settings/browser`, { Authorization: `Bearer ${la.session_token}` });
const sf = await sfRes.json().catch(() => null);
const csrf1 = sf?.ui?.nodes?.find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
const trig = sf?.ui?.nodes?.find(n => n.attributes?.name === 'webauthn_register_trigger')?.attributes?.value;
out('1. settings browser flow server-driven — enrollment surface', { status: sfRes.status, csrf: Boolean(csrf1), trigger_present: Boolean(trig) });

let cred = null;
if (trig) {
  const opts = JSON.parse(trig).publicKey;
  cred = makeCredential(opts.challenge, opts.rp.id);
  const sub = await c1.post(`${PUB}/self-service/settings?flow=${sf.id}`, {
    method: 'webauthn', csrf_token: csrf1, webauthn_register: JSON.stringify(cred.response), webauthn_register_displayname: 'probe-passkey',
  }, { Authorization: `Bearer ${la.session_token}` });
  const subBody = await sub.json().catch(() => null);
  out('2. attestation submitted server-side', { status: sub.status, state: subBody?.state, success_msg: subBody?.ui?.messages?.[0]?.text, error: subBody?.ui?.nodes?.flatMap(n=>n.messages)?.[0]?.text ?? subBody?.error?.message ?? null });
}

// ================= passwordless sign-in =================
if (cred) {
  const c2 = makeClient();
  const lfRes = await c2.get(`${PUB}/self-service/login/browser`);
  const lf = await lfRes.json().catch(() => null);
  const csrf2 = lf?.ui?.nodes?.find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
  const s1 = await c2.post(`${PUB}/self-service/login?flow=${lf.id}`, { method: 'webauthn', csrf_token: csrf2, identifier: email });
  const s1Body = await s1.json().catch(() => null);
  // by design: the identifier submit answers 422 BrowserLocationChangeRequired — the flow,
  // re-fetched, now carries the webauthn_login_trigger node WITH the challenge
  const refetch = await c2.get(`${PUB}/self-service/login/flows?id=${lf.id}`);
  const lf2body = await refetch.json().catch(() => null);
  const loginTrig = lf2body?.ui?.nodes?.find(n => n.attributes?.name === 'webauthn_login_trigger')?.attributes?.value;
  const csrf3 = lf2body?.ui?.nodes?.find(n => n.attributes?.name === 'csrf_token')?.attributes?.value ?? csrf2;
  out('3. identifier+method=webauthn — challenge issued on re-fetch?', { step1_status: s1.status, refetch_status: refetch.status, login_trigger_present: Boolean(loginTrig), nodes: lf2body?.ui?.nodes?.map(n=>`${n.group}/${n.attributes?.name}`).join(' ') ?? null, error: s1Body?.ui?.messages?.[0]?.text ?? null });

  if (loginTrig) {
    const opts = JSON.parse(loginTrig).publicKey;
    const assertion = getAssertion(cred, opts.challenge, opts.rpId ?? 'localhost');
    const s2 = await c2.post(`${PUB}/self-service/login?flow=${lf.id}`, { method: 'webauthn', csrf_token: csrf3, identifier: email, webauthn_login: JSON.stringify(assertion) });
    const cookies = c2.jar.has('ory_kratos_session');
    let body2 = null; try { body2 = await s2.json(); } catch {}
    const nodeMsgs = (body2?.ui?.nodes ?? []).flatMap(n => (n.messages ?? []).map(m => `${n.attributes?.name}: ${m.text}`));
    out('4. assertion submitted — passwordless sign-in', { status: s2.status, session_cookie_set: cookies, redirect: s2.headers.get('location') ?? null, ui_messages: body2?.ui?.messages?.map(m=>m.text) ?? null, node_messages: nodeMsgs.length ? nodeMsgs : null, err: body2?.error?.message ?? null });
    if (cookies) {
      const w = await c2.get(`${PUB}/sessions/whoami`);
      const wb = await w.json().catch(() => null);
      out('5. whoami with the passkey session', { status: w.status, email: wb?.identity?.traits?.email, amr: wb?.authentication_methods?.map(m=>m.method) });
    }
  }
}
