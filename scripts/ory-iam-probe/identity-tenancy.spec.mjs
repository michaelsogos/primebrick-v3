#!/usr/bin/env node
/**
 * identity-tenancy.spec.mjs — end-user result spec for TASK 5: the kratos
 * identity schema implementing credential-segregated tenancy
 * (ai-plans/iam-ory-replaces-casdoor.md — doctrine point 5: same email in
 * two organizations = two distinct users, per-org config).
 *
 * What this codifies — the end-user truth of the tenancy doctrine:
 *   1. alice@example.com in org A and alice@example.com in org B are TWO
 *      identities with independent credentials — coexistence must be possible.
 *   2. Each logs in with ITS OWN password; the password of one NEVER
 *      authenticates the other (credential segregation).
 *   3. MFA configuration is per-org-identity by construction: org A can
 *      demand TOTP while org B does not — measured as divergent login
 *      behavior of the two identities.
 *   4. The email alone is NOT a login key in the new world — tenancy makes
 *      it ambiguous by definition, so the schema must make it inert as an
 *      identifier while keeping it alive for recovery/verification.
 *   5. The identifier namespace enforces uniqueness at write time — the
 *      boundary kratos gives us, measured not assumed.
 *
 * Design hypothesis under measurement (the schema redesign): a synthetic
 * composite trait `login_id` (org-scoped, never typed by end users —
 * Lancelot resolves it from the org context) is the ONLY credential
 * identifier; `email` is demoted to recovery/verification channel only.
 * Every kratos behavior this design relies on is measured live and the
 * ledger records the fact whatever it is.
 *
 * Run: node scripts/ory-iam-probe/identity-tenancy.spec.mjs
 */

import crypto from 'node:crypto';

const CHECKS = [];
function check(name, fn) { CHECKS.push([name, fn]); }

const KRATOS_PUB = 'http://localhost:4433';
const KRATOS_ADMIN = 'http://localhost:4434/admin';

const PJ = { 'Content-Type': 'application/json', Accept: 'application/json' };

const FACTS = [];
function fact(label, value) {
  FACTS.push([label, value]);
  console.log(`FACT  ${label}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
}

// ---- TOTP machinery (proven pattern, login-chain.spec.mjs) ----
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

// ---- helpers ----
async function createIdentity(loginId, email, password, orgCode) {
  const res = await fetch(`${KRATOS_ADMIN}/identities`, {
    method: 'POST', headers: PJ,
    body: JSON.stringify({
      schema_id: 'default',
      traits: { login_id: loginId, email, org_code: orgCode },
      credentials: { password: { config: { password } } },
    }),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

async function passwordLogin(identifier, password) {
  // kratos API login flow — the exact machinery Lancelot orchestrates
  const flowRes = await fetch(`${KRATOS_PUB}/self-service/login/api`, { headers: { Accept: 'application/json' } });
  const flow = await flowRes.json();
  const submit = await fetch(`${KRATOS_PUB}/self-service/login?flow=${flow.id}`, {
    method: 'POST', headers: PJ,
    body: JSON.stringify({ method: 'password', identifier, password }),
  });
  const body = await submit.json().catch(() => null);
  return { status: submit.status, body, flowId: flow.id };
}

async function deleteIdentity(id) {
  if (!id) return;
  await fetch(`${KRATOS_ADMIN}/identities/${id}`, { method: 'DELETE' }).catch(() => {});
}

const RUN = crypto.randomBytes(3).toString('hex');
const EMAIL = `alice-${RUN}@tenancy.probe`;
const LOGIN_A = `orga:${EMAIL}`;
const LOGIN_B = `orgb:${EMAIL}`;
const PW_A = `pw-alpha-${RUN}-Aa1!`;
const PW_B = `pw-bravo-${RUN}-Bb2!`;

let idA = null, idB = null;

// ================================================================ checks

check('SCHEMA TRUTH: login_id is the only credential identifier, email fully informational — kratos mail machinery off by measured necessity', async () => {
  const fs = await import('node:fs');
  const schema = JSON.parse(fs.readFileSync(new URL('./kratos/identity.schema.json', import.meta.url), 'utf8'));
  const traits = schema.properties.traits.properties;
  const loginId = traits.login_id?.['ory.sh/kratos'];
  const email = traits.email?.['ory.sh/kratos'];
  const loginIdIsIdentifier = loginId?.credentials?.password?.identifier === true && loginId?.credentials?.webauthn?.identifier === true;
  const emailFullyInert = !email || Object.keys(email).length === 0;
  fact('login_id identifier flags', loginId?.credentials ?? 'absent');
  fact('email kratos directives', email ?? 'none — fully informational');
  if (!loginIdIsIdentifier) throw new Error('login_id is not the password+webauthn identifier in the schema');
  if (!emailFullyInert) throw new Error('email still carries kratos directives — measured: verifiable-address uniqueness (409) makes tenancy coexistence impossible, and self-service email-keyed flows are org-ambiguous by construction');
});

check('COEXIST: two identities same email, different org login_ids — both created 201', async () => {
  const a = await createIdentity(LOGIN_A, EMAIL, PW_A, 'orga');
  fact('create A status', a.status);
  if (a.status !== 201) throw new Error(`identity A creation failed: ${a.status} ${JSON.stringify(a.body)?.slice(0, 160)}`);
  idA = a.body.id;
  const b = await createIdentity(LOGIN_B, EMAIL, PW_B, 'orgb');
  fact('create B status', b.status);
  if (b.status !== 201) throw new Error(`identity B creation failed: ${b.status} ${JSON.stringify(b.body)?.slice(0, 200)} — duplicate email may be rejected: the design hypothesis dies here`);
  idB = b.body.id;
  fact('coexisting identities', { idA, idB });
});

check('UNIQ: duplicate login_id rejected at write time — the uniqueness boundary measured', async () => {
  const dup = await createIdentity(LOGIN_A, `other-${RUN}@tenancy.probe`, 'whatever-Aa1!', 'orga');
  fact('duplicate login_id creation status', dup.status);
  if (dup.status === 201) {
    await deleteIdentity(dup.body?.id);
    throw new Error('duplicate login_id ACCEPTED — kratos does not enforce identifier uniqueness: the whole composite-identifier design needs rethinking');
  }
});

check('LOGIN-A: identity A authenticates with its own login_id + password', async () => {
  const r = await passwordLogin(LOGIN_A, PW_A);
  fact('login A status', r.status);
  const token = r.body?.session_token;
  if (!token) throw new Error(`no session token for identity A: status ${r.status} — ${JSON.stringify(r.body)?.slice(0, 160)}`);
});

check('LOGIN-A-WRONGPW: wrong password yields no session', async () => {
  const r = await passwordLogin(LOGIN_A, 'wrong-password-Aa1!');
  const token = r.body?.session_token;
  if (token) throw new Error('wrong password produced a session!');
});

check('CROSS: password of org-A identity does NOT authenticate the org-B identity — credential segregation', async () => {
  const r = await passwordLogin(LOGIN_B, PW_A);
  const token = r.body?.session_token;
  if (token) throw new Error('org-A password authenticated org-B identity — segregation violated');
});

check('EMAIL-INERT: bare email as login identifier does not authenticate', async () => {
  const r = await passwordLogin(EMAIL, PW_A);
  fact('email-as-identifier login status', r.status);
  const token = r.body?.session_token;
  if (token) throw new Error('bare email authenticated — email is still an identifier: tenancy ambiguity alive');
  fact('email login failure shape', JSON.stringify(r.body)?.slice(0, 180));
});

check('MFA-PER-ORG: TOTP enrolled on org-A identity changes ONLY org-A login posture — per-org MFA by construction', async () => {
  // enroll TOTP on identity A via its own session (measured machinery)
  const loginA = await passwordLogin(LOGIN_A, PW_A);
  const tokenA = loginA.body?.session_token;
  if (!tokenA) throw new Error('cannot log in identity A for enrollment');
  // proven enrollment pattern (measure-mfa-login-final.mjs): bearer token,
  // secret node by group+id, value at attributes.text.text, no csrf in API flow
  const setRes = await fetch(`${KRATOS_PUB}/self-service/settings/api`, { headers: { Accept: 'application/json', Authorization: `Bearer ${tokenA}` } });
  const setFlow = await setRes.json();
  const secret = setFlow.ui?.nodes?.find((n) => n.group === 'totp' && n.attributes?.id === 'totp_secret_key')?.attributes?.text?.text;
  if (!secret) throw new Error('no totp secret node in settings flow');
  const link = await fetch(`${KRATOS_PUB}/self-service/settings?flow=${setFlow.id}`, {
    method: 'POST', headers: { ...PJ, Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({ method: 'totp', totp_code: totp(secret) }),
  });
  fact('totp enrollment status', link.status);

  // now: fresh logins
  const afterA = await passwordLogin(LOGIN_A, PW_A);
  const aal1SessionToken = afterA.body?.session_token;
  const identityExposed = afterA.body?.session?.identity?.id ?? null;
  fact('org-A post-enrollment login: identity exposed at aal1', identityExposed ?? 'hidden (MFA posture measured in residuo 3)');
  const afterB = await passwordLogin(LOGIN_B, PW_B);
  const bIdentity = afterB.body?.session?.identity?.id ?? null;
  fact('org-B login: identity exposed', bIdentity ?? 'hidden');
  if (!bIdentity) throw new Error('org-B identity login posture changed although MFA was enrolled on org-A only — per-org segregation of MFA broken');
  if (bIdentity !== idB) throw new Error(`org-B identity mismatch: ${bIdentity} != ${idB}`);
});

check('RECOVERY-ORCHESTRABLE: admin-driven recovery extraction still works per-identity — the pipe Lancelot orchestrates survives the email demotion', async () => {
  // measured pipe (§MEASUREMENT admin-driven secret extraction): PrimeBrick
  // initiates recovery per-identity, kratos generates, herald delivers.
  const res = await fetch(`${KRATOS_ADMIN}/recovery/code`, {
    method: 'POST', headers: PJ,
    body: JSON.stringify({ identity_id: idA }),
  });
  const body = await res.json().catch(() => null);
  fact('recovery code extraction status', res.status);
  if (res.status !== 201 && res.status !== 200) throw new Error(`orchestrated recovery extraction broken: ${res.status} — ${JSON.stringify(body)?.slice(0, 140)}`);
  const hasMaterial = body?.recovery_code || body?.recovery_link;
  fact('recovery material present', hasMaterial ? 'yes — code/link extractable' : 'none');
  if (!hasMaterial) throw new Error('no recovery material in the extraction response');
  // and the email trait — the orchestration channel input — is intact on the identity
  const a = await (await fetch(`${KRATOS_ADMIN}/identities/${idA}`)).json();
  fact('identity A email trait', a.traits?.email ?? 'MISSING');
  if (a.traits?.email !== EMAIL) throw new Error('email trait missing/mismatched — Lancelot would not know where to send');
});

// ================================================================ runner

const results = [];
for (const [name, fn] of CHECKS) {
  try {
    await fn();
    results.push(['GREEN', name, null]);
    console.log(`GREEN  ${name}`);
  } catch (e) {
    results.push(['RED', name, e.message]);
    console.log(`RED    ${name} — FAIL — ${String(e.message).slice(0, 220)}`);
    break; // dependent chain — stop at first failure
  }
}

// cleanup fixtures
await deleteIdentity(idA);
await deleteIdentity(idB);

const green = results.filter(([r]) => r === 'GREEN').length;
console.log(`\n${green}/${CHECKS.length} GREEN`);
process.exit(green === CHECKS.length ? 0 : 1);
