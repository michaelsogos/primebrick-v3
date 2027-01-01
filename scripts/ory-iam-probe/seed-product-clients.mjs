#!/usr/bin/env node
/**
 * seed-product-clients.mjs — declarative idempotent seed of the PRODUCT
 * OAuth clients in hydra. These are infrastructure assets, never ad-hoc
 * fixtures: the exact shapes derive from the measured chains
 * (login-chain.spec.mjs interactive class, frontier.spec.mjs machine class).
 *
 * Idempotency contract: create-if-absent, drift-repair-if-present, zero
 * duplicates. Client secrets are generated ONCE, persisted in the gitignored
 * .ory-dev-secrets.json beside this script, stable across reruns and
 * restarts (dev-class secrets per the ratified compose header — production
 * secrets are the installer's job, out of lane scope).
 *
 * Exact field ownership: redirect_uris/audience values are the dev-topology
 * seeds — E2 (Lancelot orchestration rewire) owns their final form and will
 * refine them when the real callback/audience wiring lands. The server-side
 * orchestration captures the code headlessly (measured chain), so the
 * redirect_uri is a registration formality, never a browser destination.
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const HYDRA_ADMIN = process.env.HYDRA_ADMIN ?? "http://localhost:4445";
const SECRETS_FILE = join(HERE, ".ory-dev-secrets.json");

function loadSecrets() {
  if (existsSync(SECRETS_FILE)) return JSON.parse(readFileSync(SECRETS_FILE, "utf8"));
  const generated = {
    "primebrick-login": randomBytes(24).toString("hex"),
    "primebrick-machine-facade": randomBytes(24).toString("hex"),
  };
  writeFileSync(SECRETS_FILE, JSON.stringify(generated, null, 2) + "\n", { mode: 0o600 });
  return generated;
}

const DESIRED = (secrets) => ({
  "primebrick-login": {
    client_id: "primebrick-login",
    client_secret: secrets["primebrick-login"],
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    scope: "openid offline_access",
    token_endpoint_auth_method: "client_secret_post",
    redirect_uris: ["http://localhost:3001/api/v1/auth/oidc/callback"],
    // R3.5-B — the people plane is audience-bound at issuance: the consent
    // injection (ory-login orchestrator) can only grant what the allowlist
    // admits, and hydra preserves the binding across refresh. Canonical
    // resource-id: PRIMEBRICK_API_AUDIENCE in machine-profile.service.ts.
    audience: ["https://api.primebrick.local"],
  },
  "primebrick-machine-facade": {
    client_id: "primebrick-machine-facade",
    client_secret: secrets["primebrick-machine-facade"],
    grant_types: ["client_credentials"],
    response_types: [],
    scope: "",
    token_endpoint_auth_method: "client_secret_post",
    audience: ["https://mcp.primebrick.local"],
  },
});

async function admin(path, { method = "GET", body } = {}) {
  const res = await fetch(`${HYDRA_ADMIN}${path}`, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await res.json(); } catch { /* non-json */ }
  return { status: res.status, body: json };
}

function drift(existing, desired) {
  // drift = any desired field differing in the live object. Secret never
  // compared (hydra never returns it) — it is pinned at creation time and
  // stable by construction; drift repair never rotates it.
  for (const [key, value] of Object.entries(desired)) {
    if (key === "client_secret") continue;
    const live = existing[key];
    if (Array.isArray(value)) {
      if (!Array.isArray(live) || JSON.stringify([...live].sort()) !== JSON.stringify([...value].sort())) return key;
    } else if (live !== value) return key;
  }
  return null;
}

const secrets = loadSecrets();
const desired = DESIRED(secrets);
let failures = 0;

for (const [id, shape] of Object.entries(desired)) {
  const got = await admin(`/admin/clients/${encodeURIComponent(id)}`);
  if (got.status === 404) {
    const created = await admin("/admin/clients", { method: "POST", body: shape });
    if (created.status === 201) console.log(`  seeded ${id} (created)`);
    else { console.error(`  FAIL seeding ${id}: ${created.status} ${JSON.stringify(created.body ?? {}).slice(0, 140)}`); failures++; }
  } else if (got.status === 200) {
    const drifted = drift(got.body, shape);
    if (!drifted) console.log(`  ${id} already exact — no-op`);
    else {
      const updated = await admin(`/admin/clients/${encodeURIComponent(id)}`, { method: "PUT", body: { ...shape, client_secret: undefined } });
      if (updated.status === 200) console.log(`  ${id} drift-repaired (field: ${drifted})`);
      else { console.error(`  FAIL drift repair ${id}: ${updated.status} ${JSON.stringify(updated.body ?? {}).slice(0, 140)}`); failures++; }
    }
  } else {
    console.error(`  FAIL reading ${id}: ${got.status}`);
    failures++;
  }
}

if (failures) { console.error(`seed-product-clients: ${failures} failure(s)`); process.exit(1); }
console.log("seed-product-clients: all product clients exact");
