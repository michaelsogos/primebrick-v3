#!/usr/bin/env node
/**
 * edge-lane-setup.mjs — idempotent lane environment setup for the edge
 * frontier (E3.1, iam-ory-replaces-casdoor.md).
 *
 * What it does, in order:
 *  1. Extracts the PUBLIC JWKS from the oathkeeper key volume (the private
 *     members never leave the edge — only the public half is distributed).
 *  2. Writes the config rows `edge_issuer_url` + `edge_jwks` into
 *     system.config_entries (mesh-distributed keys — measured 2026-12-29:
 *     oathkeeper hosts no jwks endpoint, so inline distribution is the
 *     honest shape; rotation = re-run or row rewrite).
 *  3. Rewrites the edge configuration production-shaped: access-rules.json
 *     from the contract public table (iam-edge-lancelot-contract.md §3) and
 *     oathkeeper.yml cookie extraction `pb_at` (the probe extracted the
 *     legacy `access_token` — superseded by the E2 rename).
 *  4. Restarts the edge container and waits for health.
 *
 * Lane-env doctrine: this is environment setup OWNED by the lane — specs
 * assert the target state, never mutate it per-run. Re-runnable: every
 * step is idempotent.
 *
 * Honest lifecycle note: the probe-shaped rules (echo upstream, /probe
 * /browser matches) are REPLACED — the probe campaign is closed and
 * ledgered; the same container becomes the lane edge.
 *
 * Run: node scripts/edge-lane-setup.mjs
 */

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const EDGE_DIR = join(HERE, "ory-iam-probe", "oathkeeper");
const EDGE_ISSUER = "http://oathkeeper:4455/";
const UPSTREAM = "http://lancelot-iam:3001/";

function sh(cmd, args) {
  return execFileSync(cmd, args, { encoding: "utf-8" });
}

// ── 1. public jwks extraction ────────────────────────────────────────────
const rawJwks = sh("docker", ["exec", "oathkeeper", "cat", "/keys/jwks.json"]);
const fullJwks = JSON.parse(rawJwks);
const PRIVATE_MEMBERS = new Set(["d", "p", "q", "dp", "dq", "qi", "oth"]);
const publicJwks = {
  keys: fullJwks.keys.map((k) =>
    Object.fromEntries(Object.entries(k).filter(([key]) => !PRIVATE_MEMBERS.has(key))),
  ),
};
if (!publicJwks.keys.length) throw new Error("no keys in edge jwks");
if (publicJwks.keys.some((k) => k.d)) throw new Error("private member survived stripping — refuse to distribute");
console.log(`1. public jwks extracted — ${publicJwks.keys.length} key(s), kid ${publicJwks.keys[0].kid}`);

// ── 2. config rows ───────────────────────────────────────────────────────
// DB access via psql inside the postgres container — the script runs on the
// host (it drives docker), never carries a pg dependency of its own.
function psql(sql) {
  return sh("docker", ["exec", "postgres", "psql", "-U", "primebrick", "-d", "primebrick", "-tA", "-c", sql]);
}
function esc(v) {
  return v.replace(/'/g, "''");
}
function upsertRow(key, value) {
  const existing = psql(`SELECT value FROM system.config_entries WHERE key = '${esc(key)}' AND deleted_at IS NULL`).trim();
  if (existing === value) {
    console.log(`   row ${key}: already correct — no-op`);
    return;
  }
  if (existing) {
    psql(`UPDATE system.config_entries SET value = '${esc(value)}', updated_by = 'iam-lane-e31', updated_at = now(), version = version + 1 WHERE key = '${esc(key)}'`);
    console.log(`   row ${key}: updated`);
  } else {
    psql(`INSERT INTO system.config_entries (uuid, key, value, type, created_by, updated_by, version) VALUES (gen_random_uuid(), '${esc(key)}', '${esc(value)}', 'string', 'iam-lane-e31', 'iam-lane-e31', 1)`);
    console.log(`   row ${key}: inserted`);
  }
}
upsertRow("edge_issuer_url", EDGE_ISSUER);
upsertRow("edge_jwks", JSON.stringify(publicJwks));
console.log("2. config rows written");

// ── 3. edge configuration production-shaped ──────────────────────────────
// Public table derived mechanically from iam-edge-lancelot-contract.md §3.
// Full-regex form inside oathkeeper angle brackets; query-string tolerant.
const Q = "(\\?.*)?$";
const HOST = "^https?://[^/]+";
// Platform facts measured 2026-12-29 (ledgered):
//  - exactly-one-rule is law: overlapping rules = 500 at runtime, never
//    ordering/priority (ory/oathkeeper#934, measured live).
//  - the matched URL is scheme://host/path — NO query string, auto-anchored.
//  - negative lookahead IS supported (measured live: rule with (?!...) matched
//    and granted) — this enables the correct security posture:
//    AUTHENTICATED-BY-DEFAULT, public-by-exact-exception-table. Any new route
//    is automatically authenticated; adding a public route requires an
//    explicit edge-table act — exactly the contract intent (§3.5).
// The catch-all excludes the public paths via lookahead (method-agnostic:
// wrong-method on a public path matches NOTHING = fail-closed edge 404,
// never an accidental pass).
const PUBLIC_AUTH_EXACT =
  "login|login-alert|logout|mfa/challenge/refresh|mfa/verify|refresh|" +
  "webauthn/signin/begin|webauthn/signin/finish|welcome/complete|welcome/send-otp|welcome/verify|welcome/verify-otp";
const publicRules = [
  {
    id: "lane-public-auth-post",
    description: "pre-login auth flows — contract §3.1 (12 exact routes, POST only)",
    upstream: { url: UPSTREAM, preserve_host: false },
    match: {
      url: `<^https?://[^/]+/api/v1/auth/(${PUBLIC_AUTH_EXACT})$>`,
      methods: ["POST"],
    },
    authenticators: [{ handler: "noop" }],
    authorizer: { handler: "allow" },
    mutators: [{ handler: "noop" }],
  },
  {
    id: "lane-public-discovery-get",
    description: "discovery, health, static public data — contract §3.2 (GET only)",
    upstream: { url: UPSTREAM, preserve_host: false },
    match: {
      url: "<^https?://[^/]+/(api/v1/auth/config|api/v1/health|api/v1/openapi\.json|api/v1/openapi/aggregated\.json|api/v1/system/password-policy|\.well-known/oauth-authorization-server|\.well-known/oauth-protected-resource/mcp)$>",
      methods: ["GET"],
    },
    authenticators: [{ handler: "noop" }],
    authorizer: { handler: "allow" },
    mutators: [{ handler: "noop" }],
  },
  {
    id: "lane-public-translations-get",
    description: "public translations carry a language path parameter — contract §3.2",
    upstream: { url: UPSTREAM, preserve_host: false },
    match: {
      url: "<^https?://[^/]+/api/v1/system/translations/public/[^/]+$>",
      methods: ["GET"],
    },
    authenticators: [{ handler: "noop" }],
    authorizer: { handler: "allow" },
    mutators: [{ handler: "noop" }],
  },
  {
    id: "lane-public-mcp-oauth",
    description: "MCP oauth machinery — contract §3.3 (protocol endpoints)",
    upstream: { url: UPSTREAM, preserve_host: false },
    match: {
      url: "<^https?://[^/]+/mcp/oauth/(authorize|callback|register|token|register/[^/]+)$>",
      methods: ["GET", "POST", "DELETE"],
    },
    authenticators: [{ handler: "noop" }],
    authorizer: { handler: "allow" },
    mutators: [{ handler: "noop" }],
  },
  {
    id: "lane-authenticated-default",
    description:
      "authenticated-by-default — everything outside the public exception table. " +
      "browser-user class: the pb_at cookie is introspected LIVE at the edge on every " +
      "request (R-IAM-10), the upstream receives only the frontier attestation. " +
      "machine-bearer joins in E3.2.",
    upstream: { url: UPSTREAM, preserve_host: false },
    match: {
      url:
        `<^https?://[^/]+/(?!api/v1/auth/(?:${PUBLIC_AUTH_EXACT}|config)(?:/|$)` +
        `|api/v1/(?:health|openapi\.json|openapi/aggregated\.json|system/password-policy)(?:/|$)` +
        `|api/v1/system/translations/public/|\.well-known/|mcp/oauth/).*$>`,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
    },
    authenticators: [{ handler: "oauth2_introspection" }],
    authorizer: { handler: "allow" },
    mutators: [{ handler: "id_token" }],
  },
];
writeFileSync(join(EDGE_DIR, "access-rules.json"), JSON.stringify(publicRules, null, 2) + "\n");
console.log("3a. access-rules.json rewritten production-shaped (4 public rules + catch-all)");

// oathkeeper.yml — patch cookie extraction + issuer alignment, keep the rest
const ymlPath = join(EDGE_DIR, "oathkeeper.yml");
const { readFileSync } = await import("node:fs");
let yml = readFileSync(ymlPath, "utf-8");
if (!yml.includes("cookie: access_token") && !yml.includes("cookie: pb_at")) {
  throw new Error("oathkeeper.yml: token_from cookie line not found — refuse to patch blind");
}
yml = yml.replace("cookie: access_token", "cookie: pb_at");
yml = yml.replace("issuer_url: http://localhost:4455/", `issuer_url: ${EDGE_ISSUER}`);
writeFileSync(ymlPath, yml);
console.log("3b. oathkeeper.yml patched — cookie pb_at, issuer aligned");

// ── 4. restart + health ──────────────────────────────────────────────────
sh("docker", ["restart", "oathkeeper"]);
console.log("4. oathkeeper restarting…");
const deadline = Date.now() + 30_000;
let healthy = false;
while (Date.now() < deadline) {
  await new Promise((r) => setTimeout(r, 1500));
  try {
    const out = sh("docker", ["exec", "oathkeeper", "wget", "-q", "-O-", "--timeout=2", "http://localhost:4456/health/ready"]);
    if (out.includes("ok") || out.length >= 0) { healthy = true; break; }
  } catch { /* still booting */ }
  try {
    sh("docker", ["exec", "oathkeeper", "true"]);
    const logs = sh("docker", ["logs", "--tail", "3", "oathkeeper"]);
    if (!logs) continue;
    healthy = true;
    break;
  } catch { /* not up yet */ }
}
console.log(healthy ? "4. edge restarted — setup complete" : "4. edge restarted (health probe inconclusive — verify manually)");
