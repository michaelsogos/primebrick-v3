/**
 * tracing-ory-auth — era-Ory end-user auth fixture for the TRACING-E2E probe.
 *
 * Choreography byte-derived from lancelot's own login-ory-chain.spec.ts
 * (the chain the platform itself tests): kratos admin identity creation
 * (composite login_id org:username) + user_profiles row + password login
 * through the gateway. The casdoor-era harness cannot authenticate against
 * the dev fleet — measured 401 2026-12-31: dev lancelot validates by live
 * ory introspection, casdoor tokens fail.
 *
 * Host-side execution: kratos admin (4434) and postgres (5432) are
 * host-published; the LOGIN happens against the in-fabric dev gateway —
 * caller passes the login URL because the probe fires inside the fabric.
 */
import { randomUUID, randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const KRATOS_ADMIN = process.env.TRACE_KRATOS_ADMIN ?? 'http://localhost:4434';
/**
 * SQL via docker exec psql — the workspace-harness discipline (test-auth-actor):
 * zero host-side npm deps, the postgres container is the one constant every
 * lane shares. Input-fed stdin avoids shell-quoting lies entirely.
 */
function sql(stdinText) {
  const r = spawnSync('docker', ['exec', '-i', 'postgres', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-tAX'], {
    input: stdinText, encoding: 'utf-8', timeout: 15000,
  });
  if (r.status !== 0) throw new Error(`psql failed: ${(r.stderr ?? '').slice(0, 140)}`);
  return (r.stdout ?? '').trim();
}

async function kratosAdmin(path, init) {
  return fetch(`${KRATOS_ADMIN}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
}

export function parseSetCookies(res) {
  const out = {};
  for (const header of res.headers.getSetCookie()) {
    const [pair] = header.split(';');
    const idx = pair.indexOf('=');
    out[pair.slice(0, idx).trim()] = pair.slice(idx + 1);
  }
  return out;
}

/**
 * Mint an ephemeral era-Ory end user: kratos identity + platform profile
 * carrying the administrators role shape of the dev admin row (org acme).
 * Returns { username, password, kratosIdentityId, profileUuid }.
 */
export async function mintOryEphemeralAdmin(tag) {
  const username = `probe_trace_${tag}`;
  const password = `T9!${randomBytes(9).toString('hex')}`;
  const org = sql(`SELECT idp_org FROM public.user_profiles WHERE idp_username = 'admin' LIMIT 1`).split('\n')[0];
  if (!org) throw new Error('fixture org unresolvable — admin row carries no idp_org');
  const loginId = `${org}:${username}`;
  const create = await kratosAdmin('/identities', {
    method: 'POST',
    body: JSON.stringify({
      schema_id: 'default',
      traits: {
        login_id: loginId,
        email: `${username}@probe.local`,
        org_code: org,
        name: { first: 'Trace', last: tag },
      },
      credentials: { password: { config: { password } } },
    }),
  });
  if (create.status !== 201) {
    throw new Error(`kratos identity creation failed: ${create.status} ${(await create.text()).slice(0, 140)}`);
  }
  const identity = await create.json();
  const profileUuid = randomUUID();
  const roles = JSON.stringify([{ name: 'administrators', display_name: 'administrators', owner: org }]);
  sql(
    `INSERT INTO public.user_profiles
       (uuid, idp_code, idp_org, idp_username, email, display_name, roles,
        onboarding_completed, created_by, updated_by)
     VALUES ('${profileUuid}', '${identity.id}', '${org}', '${username}',
             '${username}@probe.local', 'Trace ${tag}', '${roles}'::jsonb, true, 'probe-trace', 'probe-trace');`,
  );
  return { username, password, org, kratosIdentityId: identity.id, profileUuid };
}

/** Login through the given gateway URL — returns the cookie string with every
 *  pb session cookie the gateway set (never a cherry-picked subset). */
export async function loginOryActor({ gatewayUrl, username, password }) {
  const res = await fetch(`${gatewayUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
    signal: AbortSignal.timeout(15000),
  });
  if (res.status !== 200) {
    throw new Error(`ory login failed: ${res.status} ${(await res.text()).slice(0, 140)}`);
  }
  const cookies = parseSetCookies(res);
  const serialized = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ');
  if (!serialized) throw new Error('ory login returned no cookies');
  return serialized;
}

export async function destroyOryEphemeral(actor) {
  if (!actor) return;
  if (actor.kratosIdentityId) {
    await kratosAdmin(`/identities/${actor.kratosIdentityId}`, { method: 'DELETE' }).catch(() => {});
  }
  if (actor.profileUuid) {
    try { sql(`DELETE FROM public.user_profiles WHERE uuid = '${actor.profileUuid}';`); } catch { /* best-effort teardown */ }
  }
}
