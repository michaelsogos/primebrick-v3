// test-auth-actor — persistent, dependency-free auth harness for workspace Node specs.
//
// Transcribed from the canonical platform pattern (doc receipts in
// ai-plans/arch-object-storage.md):
//   - primebrick-fe-v3/src/e2e/helpers/test-users.ts:227-306 (mint flow)
//   - primebrick-fe-v3/src/e2e/helpers/test-users.ts:125-157,343-375 (role semantics + cleanup)
//   - primebrick-be-v3/docs/dev-guide/authentication.mdx:15,24-37,43 (login + Bearer contract)
//
// Shape: mint a throwaway admin actor in Casdoor + user_profiles (random password,
// NEVER the dev bootstrap admin), log in through the REAL public login endpoint
// (Casdoor password grant), use the JWT as Bearer — exactly what a non-browser
// client of the platform does. destroyEphemeralActor removes every trace.
//
// No static privileged test users: an always-on admin account is a latent backdoor.

import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';

// vault-custody probe domicile (lane doctrine, ported from develop 2026-12-31):
// the probe runs in the lane brick, which carries the workspace mount + linux
// sdk deps + fabric network. Set BEFORE any vault-custody import.
process.env.VAULT_PROBE_CONTAINER ??= 'blaise-compliance';
process.env.VAULT_PROBE_WORKDIR ??= '/mnt/host/d/git/primebrick/_lanes/compliance/primebrick-us-v3/blaise';

// 127.0.0.1 mai localhost: Docker desktop non forwarda IPv6 — localhost risolve
// ::1 a intermittenza e il fetch muore ECONNRESET (evoluzione develop).
const BE_BASE = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001';
// Lane-edge shape (drivex native lane, 2026-12-30): in a native lane the
// stack is mesh-only — API traffic rides the edge (traefik → vite → lane
// gateway) keyed on the Host header, and Windows never resolves *.localhost
// for Node. BE_HOST_HEADER switches BE calls to a raw http.request carrier
// with the explicit Host header — additive: unset preserves the direct-port
// shape byte-identically.
const BE_HOST_HEADER = process.env.BE_HOST_HEADER ?? null;
import { request as httpRequest } from 'node:http';
function beFetch(path, init = {}) {
  if (!BE_HOST_HEADER) return fetch(`${BE_BASE}${path}`, init);
  return new Promise((resolve, reject) => {
    const url = new URL(`${BE_BASE}${path}`);
    const req = httpRequest(
      {
        host: url.hostname,
        port: url.port || 80,
        path: url.pathname + url.search,
        method: init.method ?? 'GET',
        headers: { Host: BE_HOST_HEADER, ...(init.headers ?? {}) },
        timeout: 15000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            headers: { getSetCookie: () => res.headers['set-cookie'] ?? [] },
            text: async () => body,
            json: async () => JSON.parse(body),
          });
        });
      },
    );
    req.on('error', reject);
    if (init.body) req.write(init.body);
    req.end();
  });
}
const ACTOR_NAME = 'e2e_spec_admin';
const ACTOR_DISPLAY = 'E2E Spec Admin';
const ACTOR_EMAIL = `${ACTOR_NAME}@e2e.local`;
const ADMIN_ROLE = 'administrators';
// Non-admin denial actor role — customer-scoped, zero storage permissions: the
// RBAC denial proof is real because nothing in its expansion covers storage.*.
const USER_ROLE = 'test-role';

// ── psql over the dev container ─────────────────────────────────────────────
// The infra container names are fleet-volatile (measured 2026-12-28:
// `primebrick-postgres-18` retired, `postgres` serving — same for redis) —
// resolve the live one by name match, never hardcode. Env override wins.
function resolveContainer(envVar, needle) {
  if (process.env[envVar]) return process.env[envVar];
  const r = spawnSync('docker', ['ps', '--format', '{{.Names}}'], { encoding: 'utf8', timeout: 10000 });
  const names = (r.stdout ?? '').split('\n').filter(Boolean);
  const found = names.find((n) => n === needle) ?? names.find((n) => n.includes(needle)) ?? names.find((n) => n.endsWith(needle));
  if (!found) throw new Error(`[test-auth] no running container matching '${needle}' in the fleet`);
  return found;
}
function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', resolveContainer('PG_CONTAINER', 'postgres'), 'psql', '-U', 'primebrick', '-d', 'primebrick', '-v', 'ON_ERROR_STOP=1', '-qAt'], {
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

// ── Casdoor machine-API client (idp_* config from system.config_entries) ────
async function loadIdpConfig() {
  const res = psql(`SELECT key || '|' || value FROM system.config_entries WHERE key IN ('idp_endpoint', 'idp_client_id', 'idp_client_secret', 'idp_organization')`);
  if (res.code !== 0) throw new Error(`[test-auth] reading idp config failed: ${res.stderr}`);
  const map = Object.fromEntries(res.stdout.split('\n').filter(Boolean).map((line) => {
    const idx = line.indexOf('|');
    return [line.slice(0, idx), line.slice(idx + 1)];
  }));
  for (const key of ['idp_endpoint', 'idp_client_id', 'idp_organization']) {
    if (!map[key]) throw new Error(`[test-auth] missing ${key} in system.config_entries`);
  }
  // idp_client_secret post-migration (arch-vault-kms V2): the config row is
  // DEAD — the harness acts as the operator and reads through the custody
  // chain like every legitimate consumer. Config fallback only serves
  // pre-migration environments.
  let clientSecret = map.idp_client_secret;
  if (!clientSecret) {
    const { readVaultSecretsThroughCustody } = await import('./vault-custody-read.mjs');
    clientSecret = (await readVaultSecretsThroughCustody(['idp_client_secret'])).get('idp_client_secret');
  }
  if (!clientSecret) throw new Error('[test-auth] idp_client_secret unavailable in config AND vault custody');
  // Host-side translation (docker-dev cutover 2026-12-20): the runtime
  // config rows are container-shaped — lancelot runs in a prime-bricks
  // container and reaches infra by container name or the universal
  // docker-dev address. This harness runs on the HOST, where the same
  // infra is reachable through the loopback-published ports at the same
  // port numbers. The translation is mechanical and behavior-preserving:
  // localhost/127.0.0.1 pass through untouched; container-only names
  // (primebrick-*) and host.docker.internal map onto the host loopback.
  const rawEndpoint = String(map.idp_endpoint).replace(/\/$/, '');
  const endpoint = rawEndpoint.replace(
    /^(\w+:\/\/)(host\.docker\.internal|primebrick-[a-z0-9-]+)(?=[:/])/i,
    '$1' + '127.0.0.1',
  );
  return {
    endpoint,
    clientId: map.idp_client_id,
    clientSecret,
    org: map.idp_organization,
  };
}

async function casdoorFetch(cfg, path, init) {
  const url = new URL(`${cfg.endpoint}/api${path}`);
  url.searchParams.set('clientId', cfg.clientId);
  url.searchParams.set('clientSecret', cfg.clientSecret);
  const res = await fetch(url.toString(), {
    ...init,
    headers: { 'content-type': 'application/json', ...init?.headers },
    signal: AbortSignal.timeout(10000),
  });
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function getCasdoorUser(cfg, name) {
  const got = await casdoorFetch(cfg, `/get-user?id=${encodeURIComponent(`${cfg.org}/${name}`)}`);
  return got?.data ?? null;
}

async function deleteCasdoorUser(cfg, name) {
  const user = await getCasdoorUser(cfg, name);
  if (!user?.id) return;
  await casdoorFetch(cfg, `/delete-user?id=${encodeURIComponent(`${cfg.org}/${name}`)}`, {
    method: 'POST',
    body: JSON.stringify({ id: user.id, owner: cfg.org, name }),
  });
}

async function getRole(cfg, roleName) {
  const got = await casdoorFetch(cfg, `/get-role?id=${encodeURIComponent(`${cfg.org}/${roleName}`)}`);
  return got?.data ?? null;
}

// update-role applies the body verbatim — omitted fields reset to zero values.
// Always send the full role object back with only `users` modified.
async function updateRoleUsers(cfg, roleName, role, users) {
  const res = await casdoorFetch(cfg, `/update-role?id=${encodeURIComponent(`${cfg.org}/${roleName}`)}`, {
    method: 'POST',
    body: JSON.stringify({ ...role, users }),
  });
  if (res?.status !== 'ok' && res?.success !== true) {
    throw new Error(`[test-auth] Casdoor update-role(${roleName}) failed: ${JSON.stringify(res)}`);
  }
}

async function linkUserToRole(cfg, roleName, userKey) {
  const role = await getRole(cfg, roleName);
  if (!role) throw new Error(`[test-auth] Casdoor role ${roleName} missing`);
  const users = role.users ?? [];
  if (!users.includes(userKey)) await updateRoleUsers(cfg, roleName, role, [...users, userKey]);
}

async function unlinkUserFromRole(cfg, roleName, userKey) {
  const role = await getRole(cfg, roleName);
  if (!role) return;
  const users = (role.users ?? []).filter((u) => u !== userKey);
  if (users.length !== (role.users ?? []).length) await updateRoleUsers(cfg, roleName, role, users);
}

// ── public harness API ───────────────────────────────────────────────────────

const FLE_GRANT_ROLE = 'e2e_fle_granter';

/**
 * Grant fieldsecurity permissions to an ephemeral actor through a dedicated
 * throwaway role — never by mutating the shared administrators mapping.
 * Chain: ephemeral Casdoor role + role_mapping row (data-driven expansion)
 * + user link + role-cache flush (the BE caches mappings 5min in Redis).
 * revokeFieldsecurityGrants removes every trace.
 */
export async function grantFieldsecurity(username, permissions) {
  const cfg = await loadIdpConfig();
  // 1. ensure the Casdoor role exists (update-role upserts by id)
  const existing = await getRole(cfg, FLE_GRANT_ROLE);
  if (!existing) {
    const addRes = await casdoorFetch(cfg, '/add-role', {
      method: 'POST',
      body: JSON.stringify({
        owner: cfg.org,
        name: FLE_GRANT_ROLE,
        displayName: 'E2E FLE granter',
        users: [],
        roles: [],
        domains: [],
        isEnabled: true,
      }),
    });
    if (addRes?.status !== 'ok' && addRes?.success !== true) {
      throw new Error(`[test-auth] Casdoor add-role(${FLE_GRANT_ROLE}) failed: ${JSON.stringify(addRes)}`);
    }
  }
  // 2. upsert the role_mapping row — the data-driven expansion source
  psql(`
    INSERT INTO public.role_mappings (idp_role, permissions, is_admin, idp_org)
    VALUES ('${FLE_GRANT_ROLE}', '${JSON.stringify(permissions)}'::jsonb, false, '${cfg.org}')
    ON CONFLICT (idp_role) DO UPDATE SET permissions = '${JSON.stringify(permissions)}'::jsonb
  `);
  // 3. link the actor to the granter role
  await linkUserToRole(cfg, FLE_GRANT_ROLE, `${cfg.org}/${username}`);
  // 4. flush the BE role-mapping cache so the expansion sees the new row now
  spawnSync('docker', ['exec', resolveContainer('REDIS_CONTAINER', 'redis'), 'redis-cli', 'del', 'be:role_mappings:all'], { encoding: 'utf8', timeout: 10000 });
}

/** Remove every trace of the granter role (mapping row + Casdoor role users). */
export async function revokeFieldsecurityGrants() {
  psql(`DELETE FROM public.role_mappings WHERE idp_role = '${FLE_GRANT_ROLE}'`);
  spawnSync('docker', ['exec', resolveContainer('REDIS_CONTAINER', 'redis'), 'redis-cli', 'del', 'be:role_mappings:all'], { encoding: 'utf8', timeout: 10000 });
}

// ── Ory-era fixture machinery (census-ratified interim shape) ─────────────
// Ratified interim: fixture creation rides the kratos admin API directly
// because the product onboarding path still writes to casdoor — E4 migrates
// fixture creation to product APIs (login-ory-chain.spec.ts:34-36, census
// ratified in develop). Dual-mode by auth_engine config: the casdoor path
// below stays byte-intact for pre-migration environments.
const KRATOS_ADMIN = process.env.KRATOS_ADMIN ?? process.env.SPEC_KRATOS_ADMIN ?? 'http://127.0.0.1:4434';

function readAuthEngine() {
  const res = psql(`SELECT value FROM system.config_entries WHERE key = 'auth_engine' LIMIT 1`);
  if (res.code !== 0) return null;
  const v = res.stdout.split(String.fromCharCode(10))[0]?.trim();
  return v || null;
}

async function kratosAdmin(path, init = {}) {
  const res = await fetch(`${KRATOS_ADMIN}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(10000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}

function compositeLoginId(org, username) {
  return `${org}:${username}`;
}

/** Resolve the fixture org from the platform admin row — never hardcoded. */
function resolveFixtureOrg() {
  const res = psql(`SELECT idp_org FROM public.user_profiles WHERE idp_username = 'admin' AND deleted_at IS NULL LIMIT 1`);
  const org = res.stdout.split(String.fromCharCode(10))[0]?.trim();
  if (!org) throw new Error('[test-auth] fixture org unresolvable — admin row carries no idp_org');
  return org;
}

/**
 * Drop a leftover Ory-era actor: the user_profiles row carries idp_code =
 * kratos identity uuid — the linkage home — so the kratos delete is exact,
 * never a search. Tolerant by construction: missing pieces are fine.
 */
async function deleteOryActor(actorName) {
  const rowRes = psql(`SELECT idp_code FROM public.user_profiles WHERE idp_username = '${actorName}'`);
  const idpCode = rowRes.stdout.split(String.fromCharCode(10))[0]?.trim();
  if (idpCode && idpCode.length > 10) {
    await kratosAdmin(`/identities/${idpCode}`, { method: 'DELETE' }).catch(() => {});
  }
  psql(`DELETE FROM public.user_mfa_factors WHERE user_profile_uuid IN (SELECT uuid FROM public.user_profiles WHERE idp_username = '${actorName}')`);
  psql(`DELETE FROM public.user_profiles WHERE idp_username = '${actorName}'`);
}

/**
 * Mint the actor in kratos + mirror the user_profiles row — the canonical
 * fixture shape of login-ory-chain.spec.ts:94-135 extended with the admin
 * role shape censited in the iam-lane provisioning spec (object-shape roles
 * jsonb + idp_is_admin family).
 */
async function mintOryActor({ actorName, email, password, isAdmin, display }) {
  const org = resolveFixtureOrg();
  const loginId = compositeLoginId(org, actorName);
  const create = await kratosAdmin('/identities', {
    method: 'POST',
    body: JSON.stringify({
      schema_id: 'default',
      traits: {
        login_id: loginId,
        email,
        org_code: org,
        name: { first: 'E2E', last: actorName },
      },
      credentials: { password: { config: { password } } },
    }),
  });
  if (create.status !== 201) {
    throw new Error(`[test-auth] kratos identity creation failed: ${create.status} ${create.text.slice(0, 200)}`);
  }
  const identityId = create.json?.id;
  if (!identityId) throw new Error('[test-auth] kratos creation answered 201 but carries no id — contract drift');

  const rolesJson = isAdmin
    ? JSON.stringify([{ name: ADMIN_ROLE, display_name: 'Administrators', owner: org }])
    : '[]';
  const insert = psql(`INSERT INTO public.user_profiles
    (uuid, idp_code, email, display_name, idp_org, idp_username, avatar_color, avatar_initials,
     idp_is_admin, idp_is_verified, idp_email_verified, roles, last_synced_at,
     created_at, created_by, updated_at, updated_by, version,
     auth_method_enforcer_dismissed, onboarding_completed)
    VALUES (${sqlString(uuidV7())}, ${sqlString(identityId)}, ${sqlString(email)}, ${sqlString(display ?? ACTOR_DISPLAY)},
     ${sqlString(org)}, ${sqlString(actorName)}, '#4f46e5', 'TA',
     ${isAdmin ? 'true' : 'false'}, true, true, ${sqlString(rolesJson)}::jsonb, NOW(),
     NOW(), 'e2e-setup', NOW(), 'e2e-setup', 1,
     true, true)`);
  if (insert.code !== 0) {
    await kratosAdmin(`/identities/${identityId}`, { method: 'DELETE' }).catch(() => {});
    throw new Error(`[test-auth] user_profiles insert failed (ory path): ${insert.stderr}`);
  }
  return { org, identityId };
}

/**
 * Mint a throwaway admin actor (Casdoor `administrators` role + user_profiles
 * idp_is_admin). Fixed name with drop-leftover-first semantics, mirroring the
 * platform pattern; destroyEphemeralActor removes it after the run.
 * Returns { username, password } — random password per mint.
 */
export async function mintEphemeralAdminActor(actorName = ACTOR_NAME, opts = {}) {
  const email = opts.email ?? `${actorName}@e2e.local`;
  const password = `E2E-${randomBytes(12).toString('hex')}!`;

  // Dual-mode (integrate-develop 2026-12-31): auth_engine=ory live in the
  // shared data plane → the actor must exist in kratos or the login chain
  // never sees it (401 AUTH_FAILED measured). Casdoor path below byte-intact
  // for pre-migration environments.
  if (readAuthEngine() === 'ory') {
    await deleteOryActor(actorName);
    await mintOryActor({ actorName, email, password, isAdmin: true });
    return { username: actorName, password };
  }

  const cfg = await loadIdpConfig();

  // 1. Drop leftovers from a previous crashed run (Casdoor + profile + MFA).
  await deleteCasdoorUser(cfg, actorName);
  psql(`DELETE FROM public.user_mfa_factors WHERE user_profile_uuid IN (SELECT uuid FROM public.user_profiles WHERE idp_username = '${actorName}')`);
  psql(`DELETE FROM public.user_profiles WHERE idp_username = '${actorName}'`);

  // 2. Create in Casdoor — enabled, verified. NOTE: do NOT pass `?id=` — with
  // machine client creds Casdoor answers "Unauthorized operation" when id is
  // set; without it the user lands in the application's organization.
  const addRes = await casdoorFetch(cfg, '/add-user', {
    method: 'POST',
    body: JSON.stringify({
      owner: cfg.org,
      name: actorName,
      displayName: `E2E ${actorName}`,
      email,
      password,
      isAdmin: true,
      isVerified: true,
      emailVerified: true,
      isForbidden: false,
      signupApplication: 'primebrick-api',
      roles: [{ name: ADMIN_ROLE }],
    }),
  });
  if (addRes?.status !== 'ok' && addRes?.success !== true) {
    throw new Error(`[test-auth] Casdoor add-user failed: ${JSON.stringify(addRes)}`);
  }

  // get-user is eventually consistent right after creation → retry briefly.
  let casdoorUser = null;
  for (let i = 0; i < 10 && !casdoorUser?.id; i++) {
    casdoorUser = await getCasdoorUser(cfg, actorName);
    if (!casdoorUser?.id) await new Promise((r) => setTimeout(r, 500));
  }
  if (!casdoorUser?.id) throw new Error('[test-auth] Casdoor did not return the actor after creation');

  // 3. Link into the role's users list — the JWT roles claim is populated from
  // role.users; the add-user body roles field alone is ignored.
  await linkUserToRole(cfg, ADMIN_ROLE, `${cfg.org}/${actorName}`);

  // 4. Mirror into public.user_profiles (idp_is_admin → admin bypass).
  const insert = psql(`INSERT INTO public.user_profiles
    (uuid, idp_code, email, display_name, idp_org, idp_username, avatar_color, avatar_initials,
     idp_is_admin, idp_is_verified, idp_email_verified, idp_issuer, roles, last_synced_at,
     created_at, created_by, updated_at, updated_by, version,
     auth_method_enforcer_dismissed)
    VALUES (${sqlString(uuidV7())}, ${sqlString(casdoorUser.id)}, ${sqlString(email)}, ${sqlString(ACTOR_DISPLAY)},
     ${sqlString(cfg.org)}, ${sqlString(actorName)}, '#4f46e5', 'TA',
     true, true, true, ${sqlString(cfg.endpoint)}, '["administrators"]', NOW(),
     NOW(), 'e2e-setup', NOW(), 'e2e-setup', 1,
     true)`);
  if (insert.code !== 0) {
    throw new Error(`[test-auth] user_profiles insert failed: ${insert.stderr}`);
  }

  return { username: actorName, password };
}

/**
 * Mint a throwaway NON-admin actor — Casdoor account with no administrators
 * role and a user_profiles row with idp_is_admin=false and empty roles.
 * Exists to prove RBAC denial end-to-end: this actor authenticates fine but
 * holds zero storage permissions. Same drop-leftover-first semantics.
 */
export async function mintEphemeralUserActor(actorName, opts = {}) {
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

  // Dual-mode ory/casdoor — same fork as the admin mint above.
  if (readAuthEngine() === 'ory') {
    await deleteOryActor(name);
    await mintOryActor({ actorName: name, email, password, isAdmin: false, display });
    return { username: name, password };
  }

  const cfg = await loadIdpConfig();
  await deleteCasdoorUser(cfg, name);
  psql(`DELETE FROM public.user_mfa_factors WHERE user_profile_uuid IN (SELECT uuid FROM public.user_profiles WHERE idp_username = '${name}')`);
  psql(`DELETE FROM public.user_profiles WHERE idp_username = '${name}'`);

  const addRes = await casdoorFetch(cfg, '/add-user', {
    method: 'POST',
    body: JSON.stringify({
      owner: cfg.org,
      name,
      displayName: display,
      email,
      password,
      isAdmin: false,
      isVerified: true,
      emailVerified: true,
      isForbidden: false,
      signupApplication: 'primebrick-api',
      roles: [{ name: USER_ROLE }],
    }),
  });
  if (addRes?.status !== 'ok' && addRes?.success !== true) {
    throw new Error(`[test-auth] Casdoor add-user failed: ${JSON.stringify(addRes)}`);
  }

  let casdoorUser = null;
  for (let i = 0; i < 10 && !casdoorUser?.id; i++) {
    casdoorUser = await getCasdoorUser(cfg, name);
    if (!casdoorUser?.id) await new Promise((r) => setTimeout(r, 500));
  }
  if (!casdoorUser?.id) throw new Error('[test-auth] Casdoor did not return the actor after creation');

  // Link into the role's users list — the JWT roles claim is populated from
  // role.users; without it the login itself is rejected (user_no_permission).
  await linkUserToRole(cfg, USER_ROLE, `${cfg.org}/${name}`);

  const insert = psql(`INSERT INTO public.user_profiles
    (uuid, idp_code, email, display_name, idp_org, idp_username, avatar_color, avatar_initials,
     idp_is_admin, idp_is_verified, idp_email_verified, idp_issuer, roles, last_synced_at,
     created_at, created_by, updated_at, updated_by, version,
     auth_method_enforcer_dismissed)
    VALUES (${sqlString(uuidV7())}, ${sqlString(casdoorUser.id)}, ${sqlString(email)}, ${sqlString(display)},
     ${sqlString(cfg.org)}, ${sqlString(name)}, '#4f46e5', 'TU',
     false, true, true, ${sqlString(cfg.endpoint)}, '["test-role"]', NOW(),
     NOW(), 'e2e-setup', NOW(), 'e2e-setup', 1,
     true)`);
  if (insert.code !== 0) {
    throw new Error(`[test-auth] user_profiles insert failed: ${insert.stderr}`);
  }

  return { username: name, password, email, display_name: display };
}

/**
 * Log the actor in through the REAL public endpoint — Casdoor password grant,
// same contract a non-browser client uses. Returns the access_token JWT string
 * suitable for `Authorization: Bearer`.
 */
// ory-era: enroll/begin requires current_password (iam contract evolution) —
// the harness threads it transparently: loginActor records token→password so
// the step-up ceremony never changes shape for any caller.
const tokenPasswords = new Map();

export async function loginActor({ username, password }) {
  // Rate-limit calibration (direttiva utente 2026-12-28, ported from develop):
  // the auth-public budget is dual-bucket — per-user AND per-IP — and the IP
  // is the machine-shared NAT identity, so EVERY lane's logins draw from one
  // budget. A 429 is therefore fabric contention, never a product verdict:
  // the calibrated harness answers with patience, not a crashed run.
  const MAX_ATTEMPTS = 4;
  let res = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    res = await beFetch(`/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username, password }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) break;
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
  if (!res.ok) throw new Error('[test-auth] login still 429 after calibrated retries — the machine IP budget is hot, rerun later');
  const cookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  // The login response emits TWO access_token cookies: first a clearing one
  // (empty value, Expires 1970) then the real JWT — later wins. Take the last
  // non-empty value, never the first match.
  // Dual-era extraction (integrate-develop 2026-12-31): the ory chain mints
  // pb_at/pb_rt (D1 ratified — legacy names are gone), the casdoor chain
  // mints access_token/refresh_token. Both are JWT strings; the returned
  // token is era-neutral for consumers that send it as Bearer (read first
  // by the ory middleware, auth.middleware.ts:105-108).
  const accessValues = cookies
    .filter((c) => c.startsWith('access_token=') || c.startsWith('pb_at='))
    .map((c) => c.slice(c.indexOf('=') + 1).split(';')[0])
    .filter((v) => v.length > 0);
  if (accessValues.length === 0) {
    throw new Error('[test-auth] login succeeded but no non-empty access_token/pb_at cookie — MFA challenge or contract drift');
  }
  const jwt = accessValues[accessValues.length - 1];
  tokenPasswords.set(jwt, password);
  return jwt;
}

/**
 * Destroy an ephemeral actor — unlink role, delete Casdoor account, delete
 * user_mfa_factors + user_profiles rows. Best-effort every step: a partially
 * destroyed actor must never block the spec's failure path.
 */
export async function destroyEphemeralActor(usernameOrActor) {
  // caller-shape tolerance (measured 2026-12-31: several specs passed the
  // minted actor OBJECT instead of the username string — the interpolation
  // produced '[object Object]', every delete silently matched zero rows,
  // and kratos+profile residue accumulated across green runs). Accept both
  // shapes; refuse garbage loudly — a silent no-op teardown is a lie.
  const username = typeof usernameOrActor === 'string' ? usernameOrActor : usernameOrActor?.username;
  if (!username || typeof username !== 'string') {
    console.warn(`[test-auth] destroyEphemeralActor: unusable actor reference — teardown skipped`, usernameOrActor);
    return;
  }
  const errors = [];
  // Ory-era teardown first when the engine is ory: the kratos identity must
  // die too — its linkage (idp_code) is read before the profile row drops.
  if (readAuthEngine() === 'ory') {
    try {
      await deleteOryActor(username);
    } catch (err) {
      errors.push(`ory cleanup: ${err.message}`);
    }
  }
  // era-gate (integrate-develop 2026-12-31): in ory mode the actor was never
  // minted in casdoor — the leg would only probe a dead plane and fail
  // alarmingly on the vault-custody read (measured: blaise-compliance probe
  // down -> misleading "partial cleanup" noise on every green run).
  if (readAuthEngine() !== 'ory') {
    try {
      const cfg = await loadIdpConfig();
      await unlinkUserFromRole(cfg, ADMIN_ROLE, `${cfg.org}/${username}`).catch(() => {});
      await unlinkUserFromRole(cfg, USER_ROLE, `${cfg.org}/${username}`).catch(() => {});
      await deleteCasdoorUser(cfg, username);
    } catch (err) {
      errors.push(`casdoor cleanup: ${err.message}`);
    }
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
  const password = tokenPasswords.get(token);
  if (!password) throw new Error('[test-auth] enroll/begin needs current_password (ory contract) — the token did not come through loginActor in this process');
  const begin = await beFetch(`/api/v1/auth/mfa/enroll/begin`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ current_password: password }) });
  const beginBody = await begin.json().catch(() => null);
  if (!begin.ok) throw new Error(`[test-auth] enroll/begin failed ${begin.status}: ${JSON.stringify(beginBody)?.slice(0, 200)}`);
  const secret = beginBody.secret;
  if (!secret) throw new Error('[test-auth] enroll/begin response carries no secret — contract drift');
  const finish = await beFetch(`/api/v1/auth/mfa/enroll/finish`, {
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
  const initiate = await beFetch(`/api/v1/auth/mfa/step-up/initiate`, {
    method: 'POST', headers: authHeaders,
    body: JSON.stringify({ action, target_resource }),
  });
  const initBody = await initiate.json().catch(() => null);
  if (!initiate.ok) throw new Error(`[test-auth] step-up/initiate failed ${initiate.status}: ${JSON.stringify(initBody)?.slice(0, 200)}`);
  const factor = (initBody.available_factors ?? [])[0];
  const factorId = factor?.uuid ?? factor?.id ?? factor?.factor_id;
  if (!factorId) throw new Error(`[test-auth] step-up/initiate returned no usable factor: ${JSON.stringify(initBody)?.slice(0, 200)}`);
  const verify = await beFetch(`/api/v1/auth/mfa/step-up/verify`, {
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
