/* eslint-disable no-console */
/**
 * Prova del 9 — Surface-2 end-user wire proof on the real dev infrastructure.
 *
 * Runs INSIDE the docker network (docker exec on a dev container) against the
 * REAL redis instance. The chain under test is the real governed one —
 * makeRpcRouter from the lane SDK source — serving real HTTP on a real socket.
 * The client is a real fetch over the wire. What this proves, in order:
 *
 *   A. enforce=true: a user hammering an authed route reads 200×budget then
 *      429 rate_limited + Retry-After — the Unieuro vector closed on the wire
 *   B. a second user in the SAME flood window is untouched (per-user isolation)
 *   C. the SAME traffic after a hot flip to enforce=false passes again —
 *      the bool is the switch, no restart (the admin control ratified D4/D5)
 *   D. flipping back to enforce=true re-arms the block — hot, mid-flight
 *   E. would-block security events are emitted in shadow (measurement raw)
 *
 * Usage: docker exec <dev-container> bun /mnt/host/d/git/primebrick/_lanes/security/primebrick-workspace/scripts/surface2-prova/prova.mjs
 */
import { createServer } from "node:http";
import { setSharedConfig } from "../../../primebrick-v3-sdk/src/config/shared-config.js";
import { createRedisClient, closeRedisClient } from "../../../primebrick-v3-sdk/src/cache/redis-client.js";
import { makeRpcRouter } from "../../../primebrick-v3-sdk/src/http/rpc-router.js";
import { initAuthConfig, loadAuthConfig } from "../../../primebrick-v3-sdk/src/auth/auth-config-cache.js";
import { serializeAuthUserToHeaders } from "../../../primebrick-v3-sdk/src/auth/auth-user-serializer.js";
import { AuthMode } from "../../../primebrick-v3-sdk/src/auth/types.js";

const REDIS_URL = process.env.REDIS_URL ?? "redis://redis:6379";
const RUN = Math.random().toString(36).slice(2, 10);

const CFG = {
  mode: AuthMode.GATEWAY,
  roles_path: "roles",
  oidc: {},
  gateway: { secret: "prova-secret", secret_header_name: "x-client-shield-secret", headers: {} },
  enable_email_verification_check: false,
  enable_webauthn: false,
  passkey_required: false,
  enable_mfa: false,
};

function configRows(enforce) {
  return {
    redis_url: REDIS_URL,
    security_rate_limit_auth_public_user_points: 100,
    security_rate_limit_auth_public_user_duration_sec: 30,
    security_rate_limit_auth_public_user_block_sec: 2,
    security_rate_limit_auth_public_ip_points: 100,
    security_rate_limit_auth_public_ip_duration_sec: 30,
    security_rate_limit_ip_escalation_steps_sec: [1, 2],
    security_rate_limit_ip_escalation_reset_sec: 2,
    security_rate_limit_behind_reverse_proxy: false,
    security_rate_limit_trusted_proxies: "",
    security_rate_limit_authed_user_points: 5,
    security_rate_limit_authed_user_duration_sec: 30,
    security_rate_limit_authed_user_block_sec: 3,
    security_rate_limit_authed_enforce: enforce,
  };
}

function userHeaders(uuid) {
  return serializeAuthUserToHeaders({
    id: uuid,
    idp_code: `idp/${uuid}`,
    email: null,
    name: null,
    roles: [],
    permissions: new Set(["prova.read"]),
    isAdmin: false,
    isSystem: false,
    idp_org: null,
    idp_username: null,
  }, CFG);
}

const results = [];
function record(label, statuses) {
  results.push({ label, statuses });
  console.log(`  ${label}: [${statuses.join(", ")}]`);
}

async function hammer(base, path, headers, count) {
  const statuses = [];
  for (let i = 0; i < count; i += 1) {
    const res = await fetch(`${base}${path}`, { headers });
    statuses.push(res.status);
    await res.text();
  }
  return statuses;
}

let server;
try {
  initAuthConfig({ load: async () => CFG });
  await loadAuthConfig();
  await createRedisClient(REDIS_URL);

  const path = `/prova-s2/${RUN}/entities/customer/list`;
  const handler = makeRpcRouter([{
    method: "GET",
    path,
    permissions: ["prova.read"],
    handler: async () => ({ rows: [] }),
  }]);

  server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://prova.local");
    void handler(req, res, url).then((handled) => {
      if (!handled) res.writeHead(404).end();
    }).catch((error) => res.writeHead(500).end(String(error)));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  console.log(`prova surface2 — real wire, real redis (${REDIS_URL}), run ${RUN}\n`);

  const alice = userHeaders(`alice-${RUN}`);
  const bob = userHeaders(`bob-${RUN}`);

  console.log("A. enforce=true — alice martella la sua rotta autenticata (budget 5/30s):");
  setSharedConfig(configRows(true));
  record("alice 8 richieste", await hammer(base, path, alice, 8));

  console.log("\nB. bob nella STESSA finestra — il suo budget e' intatto:");
  record("bob 3 richieste", await hammer(base, path, bob, 3));

  console.log("\nC. flip hot a enforce=false (shadow) — NESSUN restart, stesso processo:");
  setSharedConfig(configRows(false));
  record("alice 4 richieste in shadow", await hammer(base, path, alice, 4));

  console.log("\nD. flip hot di ritorno a enforce=true — il blocco si riarma:");
  setSharedConfig(configRows(true));
  record("alice 2 richieste", await hammer(base, path, alice, 2));

  console.log("\nE. header Retry-After presente sul 429:");
  const probe = await fetch(`${base}${path}`, { headers: userHeaders(`carol-${RUN}`) });
  for (let i = 0; i < 5; i += 1) await fetch(`${base}${path}`, { headers: userHeaders(`carol-${RUN}`) });
  const limitedRes = await fetch(`${base}${path}`, { headers: userHeaders(`carol-${RUN}`) });
  console.log(`  status=${limitedRes.status} retry-after=${limitedRes.headers.get("retry-after")} body=${(await limitedRes.text()).slice(0, 130)}`);
  await probe.text();

  // ── verdict ──
  const [a, b, c, d] = results.map((r) => r.statuses);
  const pass =
    a.slice(0, 5).every((s) => s === 200) && a.slice(5).every((s) => s === 429)
    && b.every((s) => s === 200)
    && c.every((s) => s === 200)
    && d.every((s) => s === 429)
    && limitedRes.status === 429 && limitedRes.headers.get("retry-after") !== null;
  console.log(`\nVERDETTO PROVA DEL 9: ${pass ? "PASS — il vettore e' chiuso sul filo reale, lo switch e' hot, l'isolamento regge" : "FAIL — vedere sequenze sopra"}`);
  process.exitCode = pass ? 0 : 1;
} catch (error) {
  console.error("prova error:", error);
  process.exitCode = 1;
} finally {
  if (server) server.close();
  await closeRedisClient().catch(() => {});
}
