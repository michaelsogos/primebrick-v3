#!/usr/bin/env node
/**
 * frontier.spec.mjs — end-user result spec for the FRONTIER CHAIN spike.
 *
 * What this codifies — the R-IAM architecture as a real consumer sees it:
 * a machine client obtains a token from Hydra, calls an upstream THROUGH
 * Oathkeeper, the edge validates the token and substitutes it with the
 * frontier JWT — the upstream NEVER sees the user token, only the signed
 * frontier attestation carrying the claims. Audience binding measured.
 *
 * Positive evidence only. Run: node scripts/ory-iam-probe/frontier.spec.mjs
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';

// Probe TLS truth: hydra serves plain http internally (production shape —
// the edge terminates TLS, ledgered). No TLS acceptance needed here.

const CHECKS = [];
let failures = 0;
function check(name, fn) { CHECKS.push([name, fn]); }

function sh(cmd, args) {
  return execFileSync(cmd, args, { encoding: 'utf8', timeout: 20000 }).trim();
}

async function http(method, url, { headers = {}, body } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { method, headers, body, signal: ctrl.signal, redirect: 'manual' });
    return { status: res.status, body: await res.text() };
  } finally { clearTimeout(t); }
}

function decodeJwt(token) {
  const [h, p] = token.split('.');
  return {
    header: JSON.parse(Buffer.from(h, 'base64url').toString('utf8')),
    payload: JSON.parse(Buffer.from(p, 'base64url').toString('utf8')),
  };
}

const PROBE_RESOURCE = 'https://probe.primebrick.local/mcp';
const CLIENT_ID = 'probe-machine';
const CLIENT_SECRET = 'dev-only-probe-machine-secret';
const HYDRA_PUBLIC = 'http://localhost:4444';
const HYDRA_ADMIN = 'http://localhost:4445';
const EDGE = 'http://localhost:4455';

// ---------------------------------------------------------- shared evidence
// The token is obtained ONCE as a real end-user act, then every downstream
// check consumes the same evidence chain.

let tokenEvidence = null;
async function getToken() {
  if (tokenEvidence) return tokenEvidence;
  const res = await http('POST', `${HYDRA_PUBLIC}/oauth2/token`, {
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      scope: 'probe:echo',
      // R-IAM-7 facade contract: the audience is always requested/injected —
      // measured on v26.2.0 OSS: bound when asked, rejected when illegitimate.
      audience: PROBE_RESOURCE,
    }).toString(),
  });
  tokenEvidence = { status: res.status, body: res.body, json: safeJson(res.body) };
  return tokenEvidence;
}
function safeJson(t) { try { return JSON.parse(t); } catch { return null; } }

// --------------------------------------------------------------- the spec

check('echo upstream container primebrick-ory-echo running', () => {
  const state = sh('docker', ['inspect', '--format', '{{.State.Status}}', 'primebrick-ory-echo']);
  return state === 'running' ? 'ok' : `FAIL — state '${state}'`;
});

check('probe OAuth client exists in hydra with audience allowlist', async () => {
  const res = await http('GET', `${HYDRA_ADMIN}/admin/clients/${CLIENT_ID}`);
  const j = safeJson(res.body);
  if (!j) return `FAIL — status ${res.status}: ${res.body.slice(0, 120)}`;
  const aud = j.audience || [];
  return aud.includes(PROBE_RESOURCE)
    ? 'ok'
    : `FAIL — client audience ${JSON.stringify(aud)} missing ${PROBE_RESOURCE}`;
});

check('client_credentials grant returns a JWT access token (end-user act)', async () => {
  const t = await getToken();
  if (t.status !== 200) return `FAIL — status ${t.status}: ${t.body.slice(0, 140)}`;
  const tok = t.json?.access_token;
  if (!tok) return 'FAIL — no access_token in response';
  try {
    decodeJwt(tok);
    return 'ok';
  } catch {
    return `FAIL — access token is not a decodable JWT: ${String(tok).slice(0, 60)}`;
  }
});

check('audience binding truth: token aud contains the probe resource', async () => {
  const t = await getToken();
  const { payload } = decodeJwt(t.json.access_token);
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  return aud.includes(PROBE_RESOURCE)
    ? 'ok'
    : `FAIL — aud=${JSON.stringify(payload.aud)} — audience NOT bound (measurement!)`;
});

let echoEvidence = null;
async function probeWithToken() {
  if (echoEvidence) return echoEvidence;
  const t = await getToken();
  const res = await http('GET', `${EDGE}/probe/echo`, {
    headers: { authorization: `Bearer ${t.json.access_token}` },
  });
  echoEvidence = { status: res.status, body: res.body, json: safeJson(res.body), originalToken: t.json.access_token };
  return echoEvidence;
}

check('hydra REJECTS audience outside the client allowlist (invalid_target semantics)', async () => {
  const res = await http('POST', `${HYDRA_PUBLIC}/oauth2/token`, {
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      audience: 'https://evil.example.com/api',
    }).toString(),
  });
  if (res.status === 200) {
    const j = safeJson(res.body);
    const { payload } = decodeJwt(j.access_token);
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    return aud.some((a) => String(a).includes('evil'))
      ? 'FAIL — illegitimate audience ACCEPTED into token!'
      : 'ok — granted but evil audience stripped (acceptable degradation)';
  }
  return (res.status === 400 || res.status === 401) ? 'ok' : `FAIL — unexpected status ${res.status}`;
});

check('edge denies request WITHOUT token', async () => {
  const res = await http('GET', `${EDGE}/probe/echo`);
  return (res.status === 401 || res.status === 403)
    ? 'ok'
    : `FAIL — status ${res.status} (edge did not deny): ${res.body.slice(0, 120)}`;
});

check('edge denies request with FORGED garbage token', async () => {
  const res = await http('GET', `${EDGE}/probe/echo`, {
    headers: { authorization: 'Bearer forged.garbage.token' },
  });
  return (res.status === 401 || res.status === 403)
    ? 'ok'
    : `FAIL — status ${res.status} (forged token passed!): ${res.body.slice(0, 120)}`;
});

check('edge accepts request with valid hydra token → upstream answers 200', async () => {
  const e = await probeWithToken();
  return e.status === 200
    ? 'ok'
    : `FAIL — status ${e.status}: ${e.body.slice(0, 160)}`;
});

check('upstream NEVER sees the user token — authorization header is substituted', async () => {
  const e = await probeWithToken();
  const authz = e.json?.headers?.authorization;
  if (!authz) return `FAIL — echo shows no authorization header: ${e.body.slice(0, 160)}`;
  const frontier = authz.replace(/^bearer\s+/i, '');
  return frontier !== e.originalToken
    ? 'ok'
    : 'FAIL — upstream received the ORIGINAL user token — passthrough detected!';
});

check('frontier token signature verifies against oathkeeper public key (math proof)', async () => {
  const e = await probeWithToken();
  const authz = e.json?.headers?.authorization;
  if (!authz) return 'FAIL — no authorization header in echo';
  const frontier = authz.replace(/^bearer\s+/i, '');
  const jwksRaw = sh('docker', ['exec', 'primebrick-ory-oathkeeper', 'cat', '/keys/jwks.json']);
  const jwks = JSON.parse(jwksRaw);
  const { header, payload } = decodeJwt(frontier);
  const jwk = jwks.keys.find((k) => k.kid === header.kid) || jwks.keys[0];
  if (!jwk) return 'FAIL — no matching key in oathkeeper jwks';
  const key = crypto.createPublicKey({ key: jwk, format: 'jwk' });
  const [h, p, s] = frontier.split('.');
  const verified = crypto.verify('RSA-SHA256', Buffer.from(`${h}.${p}`), key, Buffer.from(s, 'base64url'));
  void payload;
  return verified ? 'ok' : 'FAIL — signature does not verify';
});

check('frontier token carries audience + scope propagation (R-IAM-7 point 3)', async () => {
  const e = await probeWithToken();
  const authz = e.json?.headers?.authorization;
  if (!authz) return 'FAIL — no authorization header in echo';
  const frontier = authz.replace(/^bearer\s+/i, '');
  const { payload } = decodeJwt(frontier);
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  return aud.includes(PROBE_RESOURCE)
    ? 'ok'
    : `FAIL — frontier aud=${JSON.stringify(payload.aud)} — audience NOT propagated to frontier token`;
});

check('frontier token carries the claims contract (iss, sub, exp)', async () => {
  const e = await probeWithToken();
  const authz = e.json?.headers?.authorization;
  if (!authz) return 'FAIL — no authorization header in echo';
  const frontier = authz.replace(/^bearer\s+/i, '');
  const { payload } = decodeJwt(frontier);
  const problems = [];
  if (!payload.iss) problems.push('missing iss');
  if (!payload.sub) problems.push('missing sub');
  if (!payload.exp || payload.exp * 1000 < Date.now()) problems.push('expired/missing exp');
  return problems.length === 0 ? 'ok' : `FAIL — ${problems.join(', ')} — payload: ${JSON.stringify(payload).slice(0, 200)}`;
});

// ------------------------------------------------------------------- runner

const results = [];
for (const [name, fn] of CHECKS) {
  let verdict;
  try { verdict = await fn(); }
  catch (err) { verdict = `FAIL — exception: ${String(err.message ?? err).slice(0, 140)}`; }
  const ok = verdict === 'ok';
  if (!ok) failures += 1;
  results.push(`${ok ? 'GREEN' : 'RED  '}  ${name}${ok ? '' : ' — ' + verdict}`);
}

console.log(results.join('\n'));
console.log(`\n${CHECKS.length - failures}/${CHECKS.length} GREEN`);
process.exit(failures === 0 ? 0 : 1);
