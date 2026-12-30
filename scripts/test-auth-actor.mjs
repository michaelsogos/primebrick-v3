// test-auth-actor — persistent, dependency-free auth harness for workspace Node specs.
//
// Transcribed from the canonical platform pattern (doc receipts in
// ai-plans/arch-object-storage.md):
//   - primebrick-fe-v3/src/e2e/helpers/test-users.ts:227-306 (mint flow)
//   - primebrick-fe-v3/src/e2e/helpers/test-users.ts:125-157,343-375 (role semantics + cleanup)
//   - primebrick-be-v3/docs/dev-guide/authentication.mdx:15,24-37,43 (login + Bearer contract)
//
// Shape (E4 casdoor retirement, iam-lane): mint a throwaway admin actor in
// KRATOS + user_profiles (random password, NEVER the dev bootstrap admin),
// log in through the REAL public login endpoint (the ory chain), use the
// hydra JWT as Bearer — exactly what a non-browser client of the platform
// does. destroyEphemeralActor removes every trace.
//
// No static privileged test users: an always-on admin account is a latent backdoor.
//
// Transition note: the rewrite targets the post-convergence fleet (ory engine).
// Verification against the pre-merge machine fleet is impossible by
// construction — the casdoor-era login cannot see kratos identities. The
// harness is verified against the ory-era lane service via BE_BASE_URL and
// becomes the shared truth at fleet convergence (ledgered iam-casdoor-retirement).

import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';

// vault-custody probe domicile (lane doctrine): the legacy primebrick-avalon-dev
// shape is dead — the probe runs in the lane brick, which carries the workspace
// mount + linux sdk deps + fabric network. Set BEFORE any vault-custody import.
process.env.VAULT_PROBE_CONTAINER ??= 'blaise-compliance';
process.env.VAULT_PROBE_WORKDIR ??= '/mnt/host/d/git/primebrick/_lanes/compliance/primebrick-us-v3/blaise';


const BE_BASE = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001'; // 127.0.0.1 mai localhost: Docker desktop non forwarda IPv6 — localhost risolve ::1 a intermittenza e il fetch muore ECONNRESET
const ACTOR_NAME = 'e2e_spec_admin';
const ACTOR_DISPLAY = 'E2E Spec Admin';
const ACTOR_EMAIL = `${ACTOR_NAME}@e2e.local`;
const ADMIN_ROLE = 'administrators';
// Non-admin denial actor role — customer-scoped, zero storage permissions: the
// RBAC denial proof is real because nothing in its expansion covers storage.*.
const USER_ROLE = 'test-role';

// ── psql over the dev container (same seam the S4.1 spec already uses) ──────
function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', process.env.PG_CONTAINER ?? 'postgres', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-v', 'ON_ERROR_STOP=1', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 15000,
  });
  return { code: result.status, stdout: (result.stdout ?? '').trim(), stderr: (result.stderr ?? '').trim() };
}

function sqlString(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

// uuid v7 (RFC 9562): 48-bit ms timestamp + version/variant + random — matches
// the platform convention (fe-v3 helpers/uuid.ts) without the dependency.
function uuidV7() {
  const ms = Date.now().toString(16).padStart(12, '0').slice(-12);
  const rnd = randomBytes(10).toString('hex'); // 20 hex chars
  const group3 = `7${rnd.slice(0, 3)}`;
  const variantNibble = ((parseInt(rnd[3], 16) & 0x3) | 0x8).toString(16);
  const group4 = `${variantNibble}${rnd.slice(4, 7)}`;
  const group5 = rnd.slice(7, 19);
  return `${ms.slice(0, 8)}-${ms.slice(8, 12)}-${group3}-${group4}-${group5}`;
}

// ── Kratos admin client + ory config (system.config_entries) ──────────────
// The org truth still rides the idp_organization row (organizations are a
// platform-local concept — kratos never modelled them; the composite login_id
// `{org}:{username}` is the credential identifier).
async function loadOryHarnessConfig() {
  const res = psql(`SELECT key || '|' || value FROM system.config_entries WHERE key IN ('ory_kratos_admin_url', 'idp_organization')`);
  if (res.code !== 0) throw new Error(`[test-auth] reading ory config failed: ${res.stderr}`);
  const map = Object.fromEntries(res.stdout.split('\n').filter(Boolean).map((line) => {
    const idx = line.indexOf('|');
    return [line.slice(0, idx), line.slice(idx + 1)];
  }));
  if (!map.idp_organization) throw new Error('[test-auth] missing idp_organization in system.config_entries');
  // Host-side translation identical in spirit to the casdoor-era harness:
  // container-only names map onto the host loopback at the same port numbers.
  const rawAdmin = String(map.ory_kratos_admin_url ?? '').replace(/\/$/, '');
  const kratosAdmin = rawAdmin.replace(
    /^(\w+:\/\/)(host\.docker\.internal|primebrick-[a-z0-9-]+|kratos)(?=[:/])/i,
    '$1' + '127.0.0.1',
  ) || 'http://127.0.0.1:4434';
  return { kratosAdmin, org: map.idp_organization };
}

function compositeLoginId(org, username) {
  return `${org}:${username}`;
}

async function kratosFetch(cfg, path, init) {
  const res = await fetch(`${cfg.kratosAdmin}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...init?.headers },
    signal: AbortSignal.timeout(10000),
  });
  return res;
}

async function createKratosActor(cfg, { username, email, password, displayName }) {
  const loginId = compositeLoginId(cfg.org, username);
  const res = await kratosFetch(cfg, '/identities', {
    method: 'POST',
    body: JSON.stringify({
      schema_id: 'default',
      traits: {
        login_id: loginId,
        email,
        org_code: cfg.org,
        name: { first: displayName, last: '' },
      },
      credentials: { password: { config: { password } } },
    }),
  });
  if (res.status !== 201) {
    throw new Error(`[test-auth] kratos identity creation failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
  }
  return ((await res.json())).id;
}

async function findKratosIdentity(cfg, username) {
  const loginId = compositeLoginId(cfg.org, username);
  const res = await kratosFetch(cfg, `/identities?page_size=250&credentials_identifier=${encodeURIComponent(loginId)}`);
  if (!res.ok) return null;
  const list = await res.json();
  return list.find((i) => i.traits?.login_id === loginId) ?? null;
}

async function deleteKratosActor(cfg, username) {
  const found = await findKratosIdentity(cfg, username);
  if (!found?.id) return;
  await kratosFetch(cfg, `/identities/${found.id}`, { method: 'DELETE' }).catch(() => {});
}

/** roles ride the user_profiles row as the object shape the ory-era login
 *  contract consumes ({name, display_name, owner}) — the casdoor role.users
 *  linkage mechanism is dead; the row IS the linkage home. */
function rolesJsonb(org, names) {
  return JSON.stringify(names.map((name) => ({ name, display_name: name, owner: org })));
}

// ── public harness API ───────────────────────────────────────────────────────

const FLE_GRANT_ROLE = 'e2e_fle_granter';

/**
 * Grant fieldsecurity permissions to an ephemeral actor through a dedicated
 * throwaway role — never by mutating the shared administrators roles.
 * Chain: role_mapping row (data-driven expansion) + role on the actor's
 * user_profiles row + role-cache flush (the BE caches mappings 5min in Redis).
 * revokeFieldsecurityGrants removes every trace.
 */
export async function grantFieldsecurity(username, permissions) {
  const cfg = await loadOryHarnessConfig();
  // 1. upsert the role_mapping row — the data-driven expansion source. In the
  // ory era there is no upstream role object to create: role_mappings IS the
  // role registry the RBAC expansion reads.
  psql(`
    INSERT INTO public.role_mappings (idp_role, permissions, is_admin, idp_org)
    VALUES ('${FLE_GRANT_ROLE}', '${JSON.stringify(permissions)}'::jsonb, false, '${cfg.org}')
    ON CONFLICT (idp_role) DO UPDATE SET permissions = '${JSON.stringify(permissions)}'::jsonb
  `);
  // 2. the granter role rides the actor's user_profiles row — the ory-era
  // linkage home. Merge-shaped: never overwrite roles the actor already carries.
  psql(`
    UPDATE public.user_profiles
       SET roles = (SELECT jsonb_agg(DISTINCT elem) FROM (
             SELECT elem FROM jsonb_array_elements(roles) elem
             UNION
             SELECT '{"name":"${FLE_GRANT_ROLE}","display_name":"${FLE_GRANT_ROLE}","owner":"${cfg.org}"}'::jsonb elem
           ) merged)
     WHERE idp_username = '${username}' AND idp_org = '${cfg.org}'
  `);
  // 3. flush the BE role-mapping cache so the expansion sees the new row now
  spawnSync('docker', ['exec', 'redis', 'redis-cli', 'del', 'be:role_mappings:all'], { encoding: 'utf8', timeout: 10000 });
}

/** Remove every trace of the granter role (mapping row + cache flush). */
export async function revokeFieldsecurityGrants() {
  psql(`DELETE FROM public.role_mappings WHERE idp_role = '${FLE_GRANT_ROLE}'`);
  spawnSync('docker', ['exec', 'redis', 'redis-cli', 'del', 'be:role_mappings:all'], { encoding: 'utf8', timeout: 10000 });
}

/**
 * Mint a throwaway admin actor (kratos identity + user_profiles row carrying
 * the `administrators` role and idp_is_admin). Fixed name with drop-leftover-first semantics, mirroring the
 * platform pattern; destroyEphemeralActor removes it after the run.
 * Returns { username, password } — random password per mint.
 */
export async function mintEphemeralAdminActor(actorName = ACTOR_NAME, opts = {}) {
  const email = opts.email ?? `${actorName}@e2e.local`;
  const cfg = await loadOryHarnessConfig();
  const password = `E2E-${randomBytes(12).toString('hex')}!`;

  // 1. Drop leftovers from a previous crashed run (kratos + profile + MFA).
  await deleteKratosActor(cfg, actorName);
  psql(`DELETE FROM public.user_mfa_factors WHERE user_profile_uuid IN (SELECT uuid FROM public.user_profiles WHERE idp_username = '${actorName}')`);
  psql(`DELETE FROM public.user_profiles WHERE idp_username = '${actorName}'`);

  // 2. Create the identity in kratos — the authentication system of record.
  const identityId = await createKratosActor(cfg, {
    username: actorName,
    email,
    password,
    displayName: `E2E ${actorName}`,
  });

  // 3. Mirror into public.user_profiles — idp_code is the kratos uuid, roles
  // ride the row in the object shape the ory-era login consumes.
  const insert = psql(`INSERT INTO public.user_profiles
    (uuid, idp_code, email, display_name, idp_org, idp_username, avatar_color, avatar_initials,
     idp_is_admin, idp_is_verified, idp_email_verified, roles, last_synced_at,
     created_at, created_by, updated_at, updated_by, version,
     auth_method_enforcer_dismissed, onboarding_completed)
    VALUES (${sqlString(uuidV7())}, ${sqlString(identityId)}, ${sqlString(email)}, ${sqlString(ACTOR_DISPLAY)},
     ${sqlString(cfg.org)}, ${sqlString(actorName)}, '#4f46e5', 'TA',
     true, true, true, ${sqlString(rolesJsonb(cfg.org, [ADMIN_ROLE]))}::jsonb, NOW(),
     NOW(), 'e2e-setup', NOW(), 'e2e-setup', 1,
     true, true)`);
  if (insert.code !== 0) {
    await deleteKratosActor(cfg, actorName).catch(() => {});
    throw new Error(`[test-auth] user_profiles insert failed: ${insert.stderr}`);
  }

  return { username: actorName, password };
}

/**
 * Mint a throwaway NON-admin actor — kratos identity with only the customer-scoped
 * test-role and a user_profiles row with idp_is_admin=false.
 * Exists to prove RBAC denial end-to-end: this actor authenticates fine but
 * holds zero storage permissions. Same drop-leftover-first semantics.
 */
export async function mintEphemeralUserActor(actorName, opts = {}) {
  const cfg = await loadOryHarnessConfig();
  // the username is parameterizable because the be login rate limiter keys on
  // it (user_points per window) — a lockout spec that reuses a fixed name is
  // non-rerunnable inside the block window. Random suffixes keep every run a
  // fresh rate-limit identity. The display name stays FIXED — specs assert on
  // it in the interpolated mail content.
  const name = actorName ?? `e2e_spec_user_${randomBytes(3).toString('hex')}`;
  const display = 'E2E Spec User';
  // opts.email — real-inbox override for delivery proofs that must reach a
  // human mailbox (herald inbox-proof: the recipient IS the end-user result,
  // so the fixture user carries the operator's real address). Default stays
  // the hermetic e2e.local identity.
  const email = opts.email ?? `${name}@e2e.local`;
  const password = `E2E-${randomBytes(12).toString('hex')}!`;

  await deleteKratosActor(cfg, name);
  psql(`DELETE FROM public.user_mfa_factors WHERE user_profile_uuid IN (SELECT uuid FROM public.user_profiles WHERE idp_username = '${name}')`);
  psql(`DELETE FROM public.user_profiles WHERE idp_username = '${name}'`);

  const identityId = await createKratosActor(cfg, {
    username: name,
    email,
    password,
    displayName: display,
  });

  const insert = psql(`INSERT INTO public.user_profiles
    (uuid, idp_code, email, display_name, idp_org, idp_username, avatar_color, avatar_initials,
     idp_is_admin, idp_is_verified, idp_email_verified, roles, last_synced_at,
     created_at, created_by, updated_at, updated_by, version,
     auth_method_enforcer_dismissed, onboarding_completed)
    VALUES (${sqlString(uuidV7())}, ${sqlString(identityId)}, ${sqlString(email)}, ${sqlString(display)},
     ${sqlString(cfg.org)}, ${sqlString(name)}, '#4f46e5', 'TU',
     false, true, true, ${sqlString(rolesJsonb(cfg.org, [USER_ROLE]))}::jsonb, NOW(),
     NOW(), 'e2e-setup', NOW(), 'e2e-setup', 1,
     true, true)`);
  if (insert.code !== 0) {
    await deleteKratosActor(cfg, name).catch(() => {});
    throw new Error(`[test-auth] user_profiles insert failed: ${insert.stderr}`);
  }

  return { username: name, password, email, display_name: display };
}

/**
 * Log the actor in through the REAL public endpoint — the ory password chain,
// same contract a non-browser client uses. Returns the hydra JWT string
 * suitable for `Authorization: Bearer`.
 */
export async function loginActor({ username, password }) {
  // Rate-limit calibration (direttiva utente 2026-12-28): the auth-public budget
  // is dual-bucket — per-user AND per-IP (system.config_entries measured:
  // ip 50pts/300s, user 5pts/300s, escalation block up to 42min) — and the IP
  // is the machine-shared NAT identity 172.19.0.1, so EVERY lane's logins draw
  // from one budget. A 429 is therefore fabric contention, never a product
  // verdict: the calibrated harness answers with patience, not a crashed run.
  // Retry budget is deliberately small — a spec that cannot log in after a
  // full sliding window is measuring a hot machine and should fail honestly.
  const MAX_ATTEMPTS = 4;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const res = await fetch(`${BE_BASE}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username, password }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      if (res.status === 429 && attempt < MAX_ATTEMPTS) {
        // 70s step: longer than the refill cadence, short of the 300s window;
        // the escalation penalty makes hammering suicidal, patience is the fix.
        console.warn(`[test-auth] login 429 (attempt ${attempt}/${MAX_ATTEMPTS}) — fabric budget contention, waiting 70s before retry`);
        await new Promise((r) => setTimeout(r, 70_000));
        continue;
      }
      throw new Error(`[test-auth] login failed with ${res.status}: ${body.slice(0, 300)}`);
    }
    return extractAccessToken(res);
  }
  throw new Error('[test-auth] login still 429 after calibrated retries — the machine IP budget is hot, rerun later');
}
function extractAccessToken(res) {
  const cookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  // The ory-era login emits TWO pb_at cookies per emission (duplicate-emission
  // ledgered iam-casdoor-retirement) — the server reads the FIRST but the
  // LAST non-empty value is the real hydra JWT: take last-wins, never first.
  // access_token fallback: pre-merge casdoor-era shape, transition tolerance
  // until fleet convergence — removed with the retirement completion.
  for (const cookieName of ['pb_at', 'access_token']) {
    const values = cookies
      .filter((c) => c.startsWith(`${cookieName}=`))
      .map((c) => c.slice(cookieName.length + 1).split(';')[0])
      .filter((v) => v.length > 0);
    if (values.length > 0) return values[values.length - 1];
  }
  throw new Error('[test-auth] login succeeded but no non-empty pb_at/access_token cookie — MFA challenge or contract drift');
}

/**
 * Destroy an ephemeral actor — delete the kratos identity, delete
 * user_mfa_factors + user_profiles rows. Best-effort every step: a partially
 * destroyed actor must never block the spec's failure path.
 */
export async function destroyEphemeralActor(username) {
  const errors = [];
  try {
    const cfg = await loadOryHarnessConfig();
    await deleteKratosActor(cfg, username);
  } catch (err) {
    errors.push(`kratos cleanup: ${err.message}`);
  }
  const mfa = psql(`DELETE FROM public.user_mfa_factors WHERE user_profile_uuid IN (SELECT uuid FROM public.user_profiles WHERE idp_username = ${sqlString(username)})`);
  if (mfa.code !== 0) errors.push(`mfa cleanup: ${mfa.stderr}`);
  const profile = psql(`DELETE FROM public.user_profiles WHERE idp_username = ${sqlString(username)}`);
  if (profile.code !== 0) errors.push(`profile cleanup: ${profile.stderr}`);
  if (errors.length > 0) {
    console.warn(`[test-auth] destroyEphemeralActor(${username}) partial cleanup: ${errors.join('; ')}`);
  }
}

// ── Step-up MFA harness — walks the REAL ceremony surface the FE uses ──────
// enroll/begin → enroll/finish (TOTP enrollment, once per actor) →
// step-up/initiate → step-up/verify → action_authorization_token. Never a
// backdoor: the token comes out of the same endpoints a browser drives.

import { createHmac } from 'node:crypto';

function base32Decode(str) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = String(str).replace(/=+$/, '').toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0, value = 0;
  const out = [];
  for (const ch of clean) {
    value = (value << 5) | alphabet.indexOf(ch);
    bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 0xff); bits -= 8; }
  }
  return Buffer.from(out);
}

function totpNow(secret, step = 30, digits = 6) {
  const key = base32Decode(secret);
  const counter = Math.floor(Date.now() / 1000 / step);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const code = ((hmac[offset] & 0x7f) << 24) | (hmac[offset + 1] << 16) | (hmac[offset + 2] << 8) | hmac[offset + 3];
  return String(code % 10 ** digits).padStart(digits, '0');
}

// enrollment is once-per-actor (the platform refuses a second TOTP factor) —
// cache the enrolled secret per bearer token for the process lifetime.
const enrolledSecrets = new Map();

async function ensureTotpEnrolled(token) {
  if (enrolledSecrets.has(token)) return enrolledSecrets.get(token);
  const authHeaders = { 'content-type': 'application/json', authorization: `Bearer ${token}` };
  const begin = await fetch(`${BE_BASE}/api/v1/auth/mfa/enroll/begin`, { method: 'POST', headers: authHeaders, body: '{}' });
  const beginBody = await begin.json().catch(() => null);
  if (!begin.ok) throw new Error(`[test-auth] enroll/begin failed ${begin.status}: ${JSON.stringify(beginBody)?.slice(0, 200)}`);
  const secret = beginBody.secret;
  if (!secret) throw new Error('[test-auth] enroll/begin response carries no secret — contract drift');
  const finish = await fetch(`${BE_BASE}/api/v1/auth/mfa/enroll/finish`, {
    method: 'POST', headers: authHeaders,
    body: JSON.stringify({ enrollment_token: beginBody.enrollment_token, passcode: totpNow(secret), label: 'spec-harness' }),
  });
  if (!finish.ok) {
    const body = await finish.text().catch(() => '');
    throw new Error(`[test-auth] enroll/finish failed ${finish.status}: ${body.slice(0, 200)}`);
  }
  enrolledSecrets.set(token, secret);
  return secret;
}

/**
 * Mint a step-up action-authorization token through the real ceremony:
 * TOTP enrollment (once per actor) → step-up/initiate → step-up/verify with
 * a fresh RFC 6238 code. Returns the single-use token the op endpoints expect
 * in the x-mfa-action-authorization header.
 */
export async function mintStepUpToken(token, { action, target_resource }) {
  const secret = await ensureTotpEnrolled(token);
  const authHeaders = { 'content-type': 'application/json', authorization: `Bearer ${token}` };
  const initiate = await fetch(`${BE_BASE}/api/v1/auth/mfa/step-up/initiate`, {
    method: 'POST', headers: authHeaders,
    body: JSON.stringify({ action, target_resource }),
  });
  const initBody = await initiate.json().catch(() => null);
  if (!initiate.ok) throw new Error(`[test-auth] step-up/initiate failed ${initiate.status}: ${JSON.stringify(initBody)?.slice(0, 200)}`);
  const factor = (initBody.available_factors ?? [])[0];
  const factorId = factor?.uuid ?? factor?.id ?? factor?.factor_id;
  if (!factorId) throw new Error(`[test-auth] step-up/initiate returned no usable factor: ${JSON.stringify(initBody)?.slice(0, 200)}`);
  const verify = await fetch(`${BE_BASE}/api/v1/auth/mfa/step-up/verify`, {
    method: 'POST', headers: authHeaders,
    body: JSON.stringify({ mfa_challenge_token: initBody.mfa_challenge_token, factor_id: factorId, code: totpNow(secret) }),
  });
  const verifyBody = await verify.json().catch(() => null);
  if (!verify.ok) throw new Error(`[test-auth] step-up/verify failed ${verify.status}: ${JSON.stringify(verifyBody)?.slice(0, 200)}`);
  if (!verifyBody.action_authorization_token) throw new Error('[test-auth] step-up/verify carried no action_authorization_token — contract drift');
  return verifyBody.action_authorization_token;
}

// additive exports for browser-driven ceremony specs: the spec types the
// genuine TOTP into the step-up dialog — enrollment and code computation
// must be reachable from the outside, never duplicated.
export { ensureTotpEnrolled, totpNow };
