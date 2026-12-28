#!/usr/bin/env node
/**
 * login-chain.spec.mjs — end-user result spec for the ORCHESTRATED LOGIN CHAIN
 * (residuo 3 of the task-4 TIC audit, ai-plans/iam-ory-replaces-casdoor.md:1509).
 *
 * What this codifies — the design sentence (iam-fe-lancelot-contract.md:40-44)
 * lived as one continuous sequence: "verify → inspect factors → demand step-up
 * → only then tell hydra authenticated". The probe plays Lancelot's future
 * server-side orchestrator role in memory (cookie jar + pending state, never a
 * browser). Tokens must be issued ONLY after the complete mandated
 * authentication; the token subject must be the very principal kratos verified
 * (never a surrogate); the assurance claims must tell the truth about how the
 * user actually authenticated; wrong or incomplete sequences must yield NO
 * tokens and dispose of the OIDC transaction cleanly.
 *
 * The hydra dance starts at login initiation (login_challenge held pending)
 * exactly as the design's pending-state shape requires, and is either
 * completed after full authentication or REJECTED on abort.
 *
 * Run: node scripts/ory-iam-probe/login-chain.spec.mjs
 */

import crypto from 'node:crypto';

const CHECKS = [];
function check(name, fn) { CHECKS.push([name, fn]); }

const KRATOS_PUB = 'http://localhost:4433';
const KRATOS_ADMIN = 'http://localhost:4434/admin';
const HYDRA_PUB = 'http://localhost:4444';
const HYDRA_ADMIN = 'http://localhost:4445/admin';

const J = { Accept: 'application/json' };
const PJ = { 'Content-Type': 'application/json', Accept: 'application/json' };

const FACTS = [];
function fact(label, value) {
  FACTS.push([label, value]);
  console.log(`FACT  ${label}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
}

// ---- TOTP machinery (proven pattern, measure-mfa-login-final.mjs) ----
function b32decode(s) {
  const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0, val = 0;
  const o = [];
  for (const ch of s.replace(/=+$/, '').toUpperCase()) {
    const i = a.indexOf(ch);
    if (i < 0) continue;
    val = (val << 5) | i; bits += 5;
    if (bits >= 8) { o.push((val >> (bits - 8)) & 0xff); bits -= 8; }
  }
  return Buffer.from(o);
}
function totp(secret) {
  const key = b32decode(secret);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 1000 / 30)));
  const h = crypto.createHmac('sha1', key).update(buf).digest();
  const off = h[h.length - 1] & 0xf;
  return String(((h[off] & 0x7f) << 24 | h[off + 1] << 16 | h[off + 2] << 8 | h[off + 3]) % 1e6).padStart(6, '0');
}

// ---- server-side cookie jar for the hydra dance (proven pattern,
// measure-server-side-oidc.mjs): the state hydra expects a browser to carry,
// held in orchestrator memory for the duration of ONE login operation. ----
function makeJar() {
  const jar = new Map();
  return {
    header: () => [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; '),
    harvest(res) {
      for (const sc of res.headers.getSetCookie?.() ?? []) {
        const [pair] = sc.split(';');
        const i = pair.indexOf('=');
        jar.set(pair.slice(0, i), pair.slice(i + 1));
      }
    },
  };
}
const probeFix = (url) => url.replace('https://localhost:4444', 'http://localhost:4444');

async function rawFetch(url, opts = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    return await fetch(probeFix(url), { ...opts, signal: ctrl.signal, redirect: 'manual' });
  } finally { clearTimeout(t); }
}

// ---- one-time fixtures: two real identities and one real hydra client ----
const PASSWORD = 'Probe-Password-123!';
let fixtures = null;

async function createIdentity(loginId, email) {
  const r = await rawFetch(`${KRATOS_ADMIN}/identities`, {
    method: 'POST', headers: PJ,
    body: JSON.stringify({ schema_id: 'default', traits: { login_id: loginId, email }, credentials: { password: { config: { password: PASSWORD } } } }),
  });
  const b = await r.json().catch(() => null);
  return b?.id ?? null;
}

async function kratosPasswordLogin(identifier, password) {
  const flow = await (await rawFetch(`${KRATOS_PUB}/self-service/login/api`, { headers: J })).json();
  const r = await rawFetch(`${KRATOS_PUB}/self-service/login?flow=${flow.id}`, {
    method: 'POST', headers: PJ,
    body: JSON.stringify({ method: 'password', identifier, password }),
  });
  const b = await r.json().catch(() => null);
  return { status: r.status, body: b };
}

async function enrollTotp(sessionToken) {
  const sf = await (await rawFetch(`${KRATOS_PUB}/self-service/settings/api`, { headers: { ...J, Authorization: `Bearer ${sessionToken}` } })).json();
  const secret = sf.ui.nodes.find((n) => n.group === 'totp' && n.attributes?.id === 'totp_secret_key')?.attributes?.text?.text;
  if (!secret) return null;
  const r = await rawFetch(`${KRATOS_PUB}/self-service/settings?flow=${sf.id}`, {
    method: 'POST', headers: { ...PJ, Authorization: `Bearer ${sessionToken}` },
    body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }),
  });
  if (r.status >= 300) return null;
  // trust-but-verify: enrollment must materialize as a totp credential key —
  // a 200/success answer that didn't stick (window flip, validation nuance)
  // is retried once with a fresh code before giving up.
  const probe = await rawFetch(`${KRATOS_ADMIN}/identities`, { headers: J });
  void probe; // list carries no credentials — verification happens in fixtures
  return secret;
}

async function inspectFactors(identityId) {
  const r = await rawFetch(`${KRATOS_ADMIN}/identities/${identityId}`, { headers: J });
  const b = await r.json().catch(() => null);
  const keys = b?.credentials ? Object.keys(b.credentials) : [];
  // MEASURED discriminator (2026-12-28 diag): the `totp` credential key exists
  // ONLY after a successful enrolment, while `webauthn` is a schema container
  // ALWAYS present (identifiers=[email] even with zero passkeys) — key presence
  // cannot inspect passkey enrolment in this response shape (design input,
  // ledgered). The TOTP step-up mandate is therefore inspected by totp-key.
  const secondFactors = keys.filter((k) => k !== 'password' && k !== 'webauthn');
  return { secondFactors, raw: keys, httpStatus: r.status, hadCredentials: Boolean(b?.credentials) };
}

async function setupFixtures() {
  if (fixtures) return fixtures;
  const stamp = Date.now();
  const plainEmail = `chain-plain-${stamp}@example.com`;
  const mfaEmail = `chain-mfa-${stamp}@example.com`;
  // tenancy design (identity-tenancy.spec 9/9): the credential identifier is the
  // org-scoped composite login_id, never the bare email — Lancelot resolves it.
  const plainLoginId = `orga:${plainEmail}`;
  const mfaLoginId = `orga:${mfaEmail}`;

  const plainId = await createIdentity(plainLoginId, plainEmail);
  const mfaId = await createIdentity(mfaLoginId, mfaEmail);

  // enroll TOTP on the MFA identity through the proven settings path
  const boot = await kratosPasswordLogin(mfaLoginId, PASSWORD);
  let totpSecret = boot.body?.session_token ? await enrollTotp(boot.body.session_token) : null;
  if (totpSecret) {
    const check = await inspectFactors(mfaId);
    if (!check.secondFactors.includes('totp')) {
      const boot2 = await kratosPasswordLogin(mfaLoginId, PASSWORD);
      totpSecret = boot2.body?.session_token ? await enrollTotp(boot2.body.session_token) : null;
    }
    fact('mfa fixture enrolment verification', { firstStuck: check.secondFactors.includes('totp'), keys: check.raw });
  }

  // first-party hydra client (ephemeral per run, proven pattern)
  const clientId = `probe-chain-${stamp}`;
  const redirectUri = 'http://localhost:4499/auth/callback';
  const mk = await rawFetch(`${HYDRA_ADMIN}/clients`, {
    method: 'POST', headers: PJ,
    body: JSON.stringify({
      client_id: clientId, client_secret: 'probe-chain-secret-123456789', redirect_uris: [redirectUri],
      grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'],
      scope: 'openid offline_access', token_endpoint_auth_method: 'client_secret_post',
    }),
  });

  fixtures = {
    plainEmail, mfaEmail, plainLoginId, mfaLoginId, plainId, mfaId, totpSecret,
    clientId, clientSecret: 'probe-chain-secret-123456789', redirectUri,
    clientCreated: mk.status === 201,
  };
  return fixtures;
}

// ============================================================================
// THE ORCHESTRATOR — plays Lancelot's future server-side role, in memory.
// One continuous operation: hydra dance starts at initiation, kratos verifies,
// factors decide the step-up mandate, hydra is told "authenticated" only at
// the end — or the challenge is rejected and the transaction dies.
// ============================================================================
async function loginChain(fx, { identifier, password, totpProvider }) {
  const legs = {};
  const t0 = Date.now();
  const mark = (k) => { legs[k] = Date.now() - t0 - Object.values(legs).reduce((a, b) => a + b, 0); };

  // leg 1 — hydra dance starts: authorize server-side, hold login_challenge pending
  const jar = makeJar();
  const authUrl = `${HYDRA_PUB}/oauth2/auth?client_id=${fx.clientId}&redirect_uri=${encodeURIComponent(fx.redirectUri)}&response_type=code&scope=${encodeURIComponent('openid offline_access')}&state=probe-state`;
  const authRes = await rawFetch(authUrl, { headers: { cookie: jar.header() } });
  jar.harvest(authRes);
  const loginLoc = authRes.headers.get('location') ?? '';
  const loginChallenge = new URL(loginLoc, HYDRA_PUB).searchParams.get('login_challenge');
  mark('hydra_dance_start');
  if (!loginChallenge) return { aborted: 'no-login-challenge', legs };

  const rejectChallenge = async (reason) => {
    const rr = await rawFetch(`${HYDRA_ADMIN}/oauth2/auth/requests/login/reject?login_challenge=${loginChallenge}`, {
      method: 'PUT', headers: PJ, body: JSON.stringify({ error: 'access_denied', error_description: reason }),
    });
    return rr.status;
  };

  // leg 2 — kratos verifies the password
  const verify = await kratosPasswordLogin(identifier, password);
  mark('kratos_verify');
  if (verify.status !== 200 || !verify.body?.session_token) {
    const rejectStatus = await rejectChallenge('bad credentials');
    return { aborted: 'bad-password', rejectStatus, kratosStatus: verify.status, legs };
  }
  const sessionToken = verify.body.session_token;
  // MEASURED kratos posture (2026-12-28 diag): on an MFA-enrolled identity the
  // aal1 login response WITHHOLDS the identity entirely (session.identity null,
  // whoami 403) — the machinery itself treats aal1-on-MFA as not-yet-
  // authenticated. identity.id is present for password-only identities, and
  // returns embedded in the aal2 completion for MFA ones.
  let identityId = verify.body.session?.identity?.id ?? null;
  let aal = verify.body.session?.authenticator_assurance_level;
  let amr = verify.body.session?.authentication_methods?.map((m) => m.method) ?? [];

  // leg 3 — FLOW-DRIVEN inspection (measured machinery): the aal2 flow created
  // with this session token IS the truthful answer to "what can this session
  // step up with" — password-only identities get a flow with ZERO second-factor
  // node groups, MFA identities get ['totp', ...]. No admin lookup, no identity
  // resolution needed at inspection time. The same flow is then the step-up flow.
  const upFlowRes = await rawFetch(`${KRATOS_PUB}/self-service/login/api?aal=aal2`, { headers: { ...J, 'X-Session-Token': sessionToken } });
  const upFlow = await upFlowRes.json().catch(() => null);
  mark('factor_inspection');
  if (!upFlow?.id) {
    const rejectStatus = await rejectChallenge('inspection impossible');
    return { aborted: 'inspection-failed', rejectStatus, legs };
  }
  const methods = [...new Set((upFlow.ui?.nodes ?? []).map((n) => n.group))]
    .filter((g) => ['totp', 'webauthn', 'lookup_secret'].includes(g));
  const stepUpMandated = methods.length > 0;

  if (stepUpMandated) {
    // leg 4 — the step-up: in the real world the browser posts the TOTP here;
    // the probe's totpProvider simulates the user. null = user abandons.
    const code = totpProvider ? await totpProvider() : null;
    if (!code) {
      const rejectStatus = await rejectChallenge('step-up abandoned');
      return { aborted: 'stepup-incomplete', rejectStatus, legs };
    }
    const up = await rawFetch(`${KRATOS_PUB}/self-service/login?flow=${upFlow.id}`, {
      method: 'POST', headers: { ...PJ, 'X-Session-Token': sessionToken },
      body: JSON.stringify({ method: 'totp', totp_code: code }),
    });
    const upBody = await up.json().catch(() => null);
    mark('stepup');
    if (up.status !== 200 || upBody?.session?.authenticator_assurance_level !== 'aal2') {
      const rejectStatus = await rejectChallenge('step-up failed');
      return { aborted: 'stepup-failed', rejectStatus, upStatus: up.status, legs };
    }
    aal = upBody.session.authenticator_assurance_level;
    amr = upBody.session.authentication_methods?.map((m) => m.method) ?? amr;
    identityId = upBody.session?.identity?.id ?? identityId;
  }
  if (!identityId) {
    const rejectStatus = await rejectChallenge('subject resolution impossible');
    return { aborted: 'no-subject', rejectStatus, legs };
  }

  // leg 5 — ONLY NOW hydra is told "authenticated": accept with the kratos-
  // verified subject and the truthful assurance values of THIS authentication.
  const accept = await rawFetch(`${HYDRA_ADMIN}/oauth2/auth/requests/login/accept?login_challenge=${loginChallenge}`, {
    method: 'PUT', headers: PJ,
    body: JSON.stringify({
      subject: identityId, remember: false,
      acr: `urn:primebrick:${aal}`, amr,
    }),
  });
  const acceptBody = await accept.json().catch(() => null);
  mark('hydra_login_accept');
  if (!acceptBody?.redirect_to) return { aborted: 'login-accept-failed', acceptStatus: accept.status, acceptError: acceptBody, identityId, legs };

  // leg 6 — follow redirect, accept consent, harvest the code
  const r2 = await rawFetch(acceptBody.redirect_to, { headers: { cookie: jar.header() } });
  jar.harvest(r2);
  const loc = r2.headers.get('location') ?? '';
  let codeUrl = null;
  const consentChallenge = new URL(loc, HYDRA_PUB).searchParams.get('consent_challenge');
  if (new URL(loc, HYDRA_PUB).searchParams.get('code')) codeUrl = loc;
  if (consentChallenge) {
    const ca = await rawFetch(`${HYDRA_ADMIN}/oauth2/auth/requests/consent/accept?consent_challenge=${consentChallenge}`, {
      method: 'PUT', headers: PJ,
      body: JSON.stringify({
        grant_scope: ['openid', 'offline_access'], remember: false,
        session: {
          access_token: { acr: `urn:primebrick:${aal}`, amr },
          id_token: {},
        },
      }),
    });
    const caBody = await ca.json().catch(() => null);
    if (caBody?.redirect_to) {
      const r3 = await rawFetch(caBody.redirect_to, { headers: { cookie: jar.header() } });
      jar.harvest(r3);
      const loc3 = r3.headers.get('location') ?? '';
      if (new URL(loc3, HYDRA_PUB).searchParams.get('code')) codeUrl = loc3;
    }
  }
  mark('consent');
  if (!codeUrl) return { aborted: 'no-code', legs };

  // leg 7 — exchange the code: the tokens are the end of the chain
  const code = new URL(codeUrl, HYDRA_PUB).searchParams.get('code');
  const tokRes = await rawFetch(`${HYDRA_PUB}/oauth2/token`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code', code, redirect_uri: fx.redirectUri,
      client_id: fx.clientId, client_secret: fx.clientSecret,
    }),
  });
  const tokens = await tokRes.json().catch(() => null);
  mark('token_exchange');

  return {
    tokens: tokens?.access_token ? tokens : null,
    tokenStatus: tokRes.status,
    identityId, aal, amr, stepUpMandated, legs,
    totalMs: Date.now() - t0,
  };
}

async function introspect(token) {
  const r = await rawFetch(`${HYDRA_ADMIN}/oauth2/introspect`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token }),
  });
  return r.json().catch(() => null);
}
function decodeJwtPayload(token) {
  try {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
  } catch { return null; }
}

// ============================================================================
// CHECKS — the end-user result, positive evidence only
// ============================================================================

check('chain password-only identity: full continuous sequence issues tokens', async () => {
  const fx = await setupFixtures();
  if (!fx.clientCreated || !fx.plainId) throw new Error('fixture setup failed');
  const res = await loginChain(fx, { identifier: fx.plainLoginId, password: PASSWORD });
  if (!res.tokens?.access_token) throw new Error(`no access token — aborted=${res.aborted ?? 'no'} tokenStatus=${res.tokenStatus}`);
  if (!res.tokens.refresh_token) throw new Error('no refresh token');
  if (!res.tokens.id_token) throw new Error('no id_token');
  globalThis.__plainChain = res;
  return true;
});

check('subject continuity: hydra token subject IS the kratos identity id', async () => {
  const fx = await setupFixtures();
  const res = globalThis.__plainChain;
  const intro = await introspect(res.tokens.access_token);
  if (!intro?.active) throw new Error('token not active at introspection');
  if (intro.sub !== fx.plainId) throw new Error(`subject mismatch: introspection sub=${intro.sub} kratos identity=${fx.plainId}`);
  if (res.identityId !== fx.plainId) throw new Error('orchestrator identity mismatch');
  return true;
});

check('factor inspection: no second factor on plain identity, no step-up demanded', async () => {
  const res = globalThis.__plainChain;
  if (res.stepUpMandated) throw new Error('step-up mandated on a password-only identity — inspection lying');
  if (res.aal !== 'aal1') throw new Error(`expected aal1, got ${res.aal}`);
  return true;
});

check('MFA identity: password verifies at aal1, identity WITHHELD, flow-driven inspection DEMANDS step-up', async () => {
  const fx = await setupFixtures();
  if (!fx.totpSecret) throw new Error('totp enrollment fixture failed');
  const verify = await kratosPasswordLogin(fx.mfaLoginId, PASSWORD);
  if (verify.status !== 200) throw new Error(`password verify failed: ${verify.status}`);
  const aal = verify.body.session?.authenticator_assurance_level;
  if (aal !== 'aal1') throw new Error(`fresh password login should be aal1, got ${aal}`);
  // the measured kratos security posture: aal1 on an MFA identity is NOT yet
  // authenticated — the identity is withheld until the second factor completes.
  if (verify.body.session?.identity?.id) throw new Error('identity embedded in aal1-on-MFA response — posture regression');
  fact('kratos withholds identity at aal1-on-MFA (machinery agrees with the mandate design)', true);
  const upFlow = await (await rawFetch(`${KRATOS_PUB}/self-service/login/api?aal=aal2`, { headers: { ...J, 'X-Session-Token': verify.body.session_token } })).json();
  const methods = [...new Set((upFlow?.ui?.nodes ?? []).map((n) => n.group))].filter((g) => ['totp', 'webauthn', 'lookup_secret'].includes(g));
  if (!methods.includes('totp')) throw new Error(`flow-driven inspection missed totp: ${JSON.stringify(methods)}`);
  fact('flow-driven inspection methods on MFA identity', methods);
  return true;
});

check('chain MFA identity: full continuous sequence WITH step-up issues tokens at aal2', async () => {
  const fx = await setupFixtures();
  const res = await loginChain(fx, {
    identifier: fx.mfaLoginId, password: PASSWORD,
    totpProvider: async () => totp(fx.totpSecret),
  });
  if (!res.tokens?.access_token) throw new Error(`no tokens — aborted=${res.aborted ?? 'no'} detail=${JSON.stringify(res).slice(0, 200)}`);
  if (!res.stepUpMandated) throw new Error('step-up should have been mandated');
  if (res.aal !== 'aal2') throw new Error(`final assurance should be aal2, got ${res.aal}`);
  if (!res.amr?.includes('totp')) throw new Error(`amr should include totp: ${JSON.stringify(res.amr)}`);
  globalThis.__mfaChain = res;
  return true;
});

check('subject continuity MFA path: token subject IS the MFA identity id', async () => {
  const fx = await setupFixtures();
  const intro = await introspect(globalThis.__mfaChain.tokens.access_token);
  if (!intro?.active) throw new Error('token not active');
  if (intro.sub !== fx.mfaId) throw new Error(`subject mismatch: ${intro.sub} vs ${fx.mfaId}`);
  return true;
});

check('truthful assurance: issued artifacts carry the real acr/amr of the authentication', async () => {
  const res = globalThis.__mfaChain;
  const idPayload = decodeJwtPayload(res.tokens.id_token);
  const intro = await introspect(res.tokens.access_token);
  fact('id_token acr', idPayload?.acr ?? 'ABSENT');
  fact('id_token amr', idPayload?.amr ?? 'ABSENT');
  fact('introspection acr', intro?.acr ?? 'ABSENT');
  fact('introspection amr', intro?.amr ?? 'ABSENT');
  const atPayload = decodeJwtPayload(res.tokens.access_token);
  fact('assurance pipe (ext)', { introspection: intro?.ext, at_jwt: atPayload?.ext });
  if (idPayload?.acr !== 'urn:primebrick:aal2') throw new Error(`id_token acr not truthful: ${idPayload?.acr}`);
  if (!Array.isArray(idPayload?.amr) || !idPayload.amr.includes('totp')) throw new Error('id_token amr missing totp');
  // MEASURED 2026-12-28: consent-injected assurance surfaces in the `ext`
  // container of BOTH the JWT access token AND the introspection response.
  // The edge validates via introspection (R-IAM-10) — the ext pipe is how
  // the frontier JWT can carry truthful aal downstream to Lancelot.
  if (intro?.ext?.acr !== 'urn:primebrick:aal2') throw new Error(`introspection ext.acr wrong: ${intro?.ext?.acr} — injection pipe broken`);
  if (!Array.isArray(intro?.ext?.amr) || !intro.ext.amr.includes('totp')) throw new Error('introspection ext.amr missing totp');
  if (atPayload?.ext?.acr !== 'urn:primebrick:aal2') throw new Error('AT-JWT ext.acr missing — machine consumers lose assurance');
  return true;
});

check('NEGATIVE wrong password: chain aborts, NO tokens, challenge rejected cleanly', async () => {
  const fx = await setupFixtures();
  const res = await loginChain(fx, { identifier: fx.plainLoginId, password: 'wrong-password-999' });
  if (res.tokens) throw new Error('tokens issued on wrong password — catastrophic');
  if (res.aborted !== 'bad-password') throw new Error(`unexpected abort reason: ${res.aborted}`);
  if (!res.rejectStatus || res.rejectStatus >= 300) throw new Error(`challenge reject failed: ${res.rejectStatus} — OIDC transaction would hang`);
  fact('reject-on-abort status', res.rejectStatus);
  return true;
});

check('NEGATIVE correct password + step-up abandoned: NO tokens ever issued', async () => {
  const fx = await setupFixtures();
  const res = await loginChain(fx, {
    identifier: fx.mfaLoginId, password: PASSWORD,
    totpProvider: async () => null,
  });
  if (res.tokens) throw new Error('tokens issued despite abandoned step-up — the mandate is not enforced');
  if (res.aborted !== 'stepup-incomplete') throw new Error(`unexpected abort: ${res.aborted}`);
  return true;
});

check('NEGATIVE correct password + WRONG totp: NO tokens, no aal2 promotion', async () => {
  const fx = await setupFixtures();
  const res = await loginChain(fx, {
    identifier: fx.mfaLoginId, password: PASSWORD,
    totpProvider: async () => '000000',
  });
  if (res.tokens) throw new Error('tokens issued on wrong TOTP — catastrophic');
  if (res.aborted !== 'stepup-failed') throw new Error(`unexpected abort: ${res.aborted ?? 'none'}`);
  return true;
});

check('latency: full MFA chain end-to-end inside the interactive-login envelope', async () => {
  const fx = await setupFixtures();
  const res = await loginChain(fx, {
    identifier: fx.mfaLoginId, password: PASSWORD,
    totpProvider: async () => totp(fx.totpSecret),
  });
  if (!res.tokens) throw new Error('chain did not complete for latency measurement');
  fact('total chain ms (7 legs, one continuous operation)', res.totalMs);
  fact('per-leg ms', res.legs);
  if (res.totalMs > 3000) throw new Error(`chain too slow for interactive login: ${res.totalMs}ms`);
  return true;
});

check('EDGE PIPE: frontier JWT minted at the boundary carries truthful assurance (acr/amr) downstream', async () => {
  const fx = await setupFixtures();
  const res = await loginChain(fx, {
    identifier: fx.mfaLoginId, password: PASSWORD,
    totpProvider: async () => totp(fx.totpSecret),
  });
  if (!res.tokens) throw new Error('chain incomplete — cannot measure edge pipe');
  const edge = await fetch('http://localhost:4455/browser/probe', {
    headers: { cookie: `access_token=${res.tokens.access_token}` },
  });
  if (edge.status !== 200) throw new Error(`edge rejected a valid chain token: ${edge.status}`);
  const echo = await edge.json().catch(() => null);
  const authz = echo?.headers?.authorization ?? echo?.headers?.Authorization ?? '';
  const frontier = decodeJwtPayload(authz.replace(/^Bearer\s+/i, ''));
  if (!frontier) throw new Error('no frontier JWT upstream');
  fact('frontier JWT claims at the edge (full chain token)', Object.keys(frontier));
  fact('frontier acr', frontier?.ext?.acr ?? frontier?.acr ?? 'ABSENT');
  fact('frontier amr', frontier?.ext?.amr ?? frontier?.amr ?? 'ABSENT');
  const acr = frontier?.ext?.acr ?? frontier?.acr;
  const amr = frontier?.ext?.amr ?? frontier?.amr;
  if (acr !== 'urn:primebrick:aal2') throw new Error(`frontier acr absent/untruthful: ${acr} — Lancelot cannot tell aal downstream`);
  if (!Array.isArray(amr) || !amr.includes('totp')) throw new Error('frontier amr missing totp');
  return true;
});

// ---- runner (same harness as browser-edge.spec.mjs) ----
let pass = 0, fail = 0;
for (const [name, fn] of CHECKS) {
  try {
    await fn();
    pass++;
    console.log(`GREEN  ${name}`);
  } catch (e) {
    fail++;
    console.log(`RED    ${name} — FAIL — ${e.message?.slice(0, 220)}`);
  }
}
console.log(`\n${pass}/${pass + fail} GREEN`);
process.exit(fail ? 1 : 0);
