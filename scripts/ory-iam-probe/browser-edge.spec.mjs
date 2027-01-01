#!/usr/bin/env node
/**
 * browser-edge.spec.mjs — end-user result spec for the BROWSER-AT-EDGE chain.
 *
 * What this codifies — R-IAM-10 implemented at the supplied edge, as the
 * browser world will live it: the caller carries ONLY the httpOnly cookie
 * `access_token` (never an Authorization header — browsers don't send one).
 * The edge must extract the credential from the cookie, validate it LIVE
 * per-request through hydra introspection (synced, never cached, never
 * offline-only), substitute the frontier JWT — and a revoked token must die
 * on the very next request. Positive evidence only.
 * Run: node scripts/ory-iam-probe/browser-edge.spec.mjs
 */

import { readFileSync } from 'node:fs';

const CHECKS = [];
function check(name, fn) { CHECKS.push([name, fn]); }

async function http(method, url, { headers = {}, body } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { method, headers, body, signal: ctrl.signal, redirect: 'manual' });
    return { status: res.status, body: await res.text() };
  } finally { clearTimeout(t); }
}
function safeJson(t) { try { return JSON.parse(t); } catch { return null; } }
function decodeJwt(token) {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  return { payload: JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) };
}

const HYDRA_PUBLIC = 'http://localhost:4444';
const HYDRA_ADMIN = 'http://localhost:4445';
const EDGE = 'http://localhost:4455';
const BROWSER_PATH = '/browser/probe';
const COOKIE_NAME = 'access_token';
const PROBE_RESOURCE = 'https://probe.primebrick.local/mcp';

// ---- one-time end-user act: a real hydra token exists (client_credentials
// is enough — introspection validates the token itself, not how it was minted).
// The probe-machine client is the probe's fixed bootstrap (setup-frontier.mjs),
// same recipe as frontier.spec.mjs; each grant mints a fresh independent token.
const CLIENT_ID = 'probe-machine';
const CLIENT_SECRET = 'dev-only-probe-machine-secret';
let tokenEvidence = null;
async function mintToken(tag) {
  const res = await http('POST', `${HYDRA_PUBLIC}/oauth2/token`, {
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: CLIENT_ID, client_secret: CLIENT_SECRET, scope: 'probe:echo', audience: PROBE_RESOURCE }).toString(),
  });
  return safeJson(res.body)?.access_token ?? null;
}
async function getToken() {
  if (!tokenEvidence) tokenEvidence = { token: await mintToken('probe') };
  return tokenEvidence;
}
async function edgeWithCookie(cookieValue, path = BROWSER_PATH) {
  const headers = {};
  if (cookieValue !== null) headers['cookie'] = `${COOKIE_NAME}=${cookieValue}`;
  return http('GET', `${EDGE}${path}`, { headers });
}

// --------------------------------------------------------------- the spec

check('1. oathkeeper.yml declares oauth2_introspection: cookie extraction, hydra live, NO cache', () => {
  const yml = readFileSync(new URL('./oathkeeper/oathkeeper.yml', import.meta.url), 'utf8');
  if (!/oauth2_introspection:\s*\n\s*enabled:\s*true/.test(yml)) return 'FAIL — oauth2_introspection not enabled in config';
  if (!/introspection_url:\s*\S*primebrick-hydra:4445\/admin\/oauth2\/introspect/.test(yml)) return 'FAIL — introspection_url missing/hydra-pointing';
  if (!/cookie:\s*access_token/.test(yml)) return 'FAIL — token_from.cookie access_token not configured';
  if (/^\s*cache:/m.test(yml)) return 'FAIL — cache configured: R-IAM-10 is live per-request, caching is a separate undecided decision';
  return 'ok';
});

check('2. access rule browser-plane exists: introspection authenticator + id_token mutator', () => {
  const rules = JSON.parse(readFileSync(new URL('./oathkeeper/access-rules.json', import.meta.url), 'utf8'));
  const rule = rules.find((r) => r.id === 'probe-browser-plane');
  if (!rule) return 'FAIL — rule probe-browser-plane missing';
  if (!rule.authenticators.some((a) => a.handler === 'oauth2_introspection')) return 'FAIL — introspection authenticator not in rule';
  if (!rule.mutators.some((m) => m.handler === 'id_token')) return 'FAIL — id_token mutator not in rule';
  return 'ok';
});

check('3. valid token carried ONLY in cookie traverses the edge — 200', async () => {
  const { token } = await getToken();
  if (!token) return 'FAIL — could not mint probe token';
  const res = await edgeWithCookie(token);
  return res.status === 200 ? 'ok' : `FAIL — edge answered ${res.status}: ${res.body.slice(0, 200)}`;
});

check('4. upstream receives the frontier JWT (signed edge attestation)', async () => {
  const { token } = await getToken();
  const res = await edgeWithCookie(token);
  const echo = safeJson(res.body);
  const authz = echo?.headers?.['authorization'] ?? '';
  if (!authz.startsWith('Bearer ')) return 'FAIL — no Bearer token at upstream';
  const jwt = decodeJwt(authz.slice(7));
  if (!jwt) return 'FAIL — upstream Authorization is not a JWT';
  if (!jwt.payload.iss) return 'FAIL — frontier token carries no issuer';
  return `ok — frontier iss=${jwt.payload.iss} sub=${String(jwt.payload.sub).slice(0, 34)}`;
});

check('5. the original cookie token NEVER reaches upstream as the bearer — passthrough excluded', async () => {
  const { token } = await getToken();
  const res = await edgeWithCookie(token);
  const echo = safeJson(res.body);
  const authz = echo?.headers?.['authorization'] ?? '';
  if (authz.includes(token)) return 'FAIL — the user token itself was forwarded: passthrough family resurrected';
  return 'ok';
});

check('6. request WITHOUT any cookie is denied at the edge', async () => {
  const res = await edgeWithCookie(null);
  return (res.status === 401 || res.status === 403) ? 'ok' : `FAIL — edge answered ${res.status} without credential`;
});

check('7. request with garbage cookie token is denied', async () => {
  const res = await edgeWithCookie('ory_at_garbage-not-a-real-token');
  return (res.status === 401 || res.status === 403) ? 'ok' : `FAIL — edge answered ${res.status} with garbage token`;
});

check('8. REVOCATION is visible on the very next request — R-IAM-10 edge-side', async () => {
  const token = await mintToken('revoke');
  if (!token) return 'FAIL — could not mint revocation-probe token';
  const before = await edgeWithCookie(token);
  if (before.status !== 200) return `FAIL — preconditions broken, pre-revocation status ${before.status}`;
  // revocation is a PUBLIC-endpoint operation in hydra v26 (the admin path
  // answers 404 — measured probe-own bug, honestly fixed here) and requires
  // the owning client's authentication per RFC 7009.
  await http('POST', `${HYDRA_PUBLIC}/oauth2/revoke`, {
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token, client_id: CLIENT_ID, client_secret: CLIENT_SECRET }).toString(),
  });
  const after = await edgeWithCookie(token);
  return (after.status === 401 || after.status === 403)
    ? 'ok — revoked token dies immediately at the edge'
    : `FAIL — revoked token still passes: edge answered ${after.status}`;
});

check('9. chain latency through the edge — p50 under 150ms sanity ceiling (true numbers reported)', async () => {
  const token = await mintToken('latency');
  if (!token) return 'FAIL — could not mint latency token';
  const probe = await edgeWithCookie(token);
  if (probe.status !== 200) return `FAIL — token not valid for latency run (status ${probe.status})`;
  const times = [];
  for (let i = 0; i < 30; i++) {
    const t0 = performance.now();
    const r = await edgeWithCookie(token);
    times.push(performance.now() - t0);
    if (r.status !== 200) return `FAIL — request ${i} broke mid-run: ${r.status}`;
  }
  times.sort((a, b) => a - b);
  const p50 = times[Math.floor(times.length / 2)];
  const max = times[times.length - 1];
  if (p50 >= 150) return `FAIL — p50 ${p50.toFixed(1)}ms over the sanity ceiling (max ${max.toFixed(1)}ms)`;
  return `ok — p50 ${p50.toFixed(1)}ms max ${max.toFixed(1)}ms over 30 sequential requests`;
});

check('10. MEASURED FACTS for the contract artifact (residuo 1): cookie forwarding + introspection claim shape', async () => {
  const token = await mintToken('facts');
  if (!token) return 'FAIL — could not mint facts token';
  const res = await edgeWithCookie(token);
  if (res.status !== 200) return `FAIL — token invalid at edge (status ${res.status})`;
  const echo = safeJson(res.body);
  const cookieUpstream = echo?.headers?.['cookie'] ?? '(none)';
  const authz = echo?.headers?.['authorization'] ?? '';
  const jwt = decodeJwt(authz.replace('Bearer ', ''));
  const claims = jwt ? Object.keys(jwt.payload).sort().join(',') : '(unparseable)';
  console.log(`    FACT cookie upstream: ${cookieUpstream === '(none)' ? 'NOT forwarded' : 'FORWARDED — ' + cookieUpstream.slice(0, 60)}`);
  console.log(`    FACT frontier claims via introspection chain: ${claims}`);
  return 'ok — facts printed for the ledger';
});

// --------------------------------------------------------------- runner
let failures = 0;
for (const [name, fn] of CHECKS) {
  try {
    const verdict = await fn();
    const pass = typeof verdict === 'string' && verdict.startsWith('ok');
    if (!pass) failures++;
    console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${verdict.length > 2 ? ' — ' + verdict : ''}`);
  } catch (e) {
    failures++;
    console.log(`FAIL  ${name} — exception: ${e.message}`);
  }
}
console.log(failures === 0 ? `\n${CHECKS.length}/${CHECKS.length} GREEN` : `\n${failures}/${CHECKS.length} RED`);
process.exit(failures === 0 ? 0 : 1);
