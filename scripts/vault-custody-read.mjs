/**
 * vault-custody-read — shared harness primitive (arch-vault-kms lane).
 *
 * Reads live vault values THROUGH the real custody chain in a spawned bun
 * process: redis mesh rendezvous → MeshDekCustody → DEK unwrap → VaultSecrets
 * open. This is the ONLY legitimate way a test harness touches a migrated
 * secret: plaintext no longer exists anywhere readable in the database —
 * config rows are dead, audit deltas are scrubbed — so a harness acting as
 * the operator must become a custody consumer like every other consumer.
 *
 * Used by: vault-m10-config-secrets spec (decrypt-and-probe ground truth),
 * test-auth-actor (idp machine credentials post-migration).
 */
import { spawnSync } from 'node:child_process';

/**
 * @param {string[]} keys — vault keys (global scope)
 * @returns {Promise<Map<string, string>>} key → plaintext, missing keys absent
 */
export async function readVaultSecretsThroughCustody(keys) {
  // Post-cutover (2026-12-24): node_modules are linux-native shadow volumes —
  // host bun can no longer resolve @primebrick/sdk (measured EACCES on the
  // pnpm store). The probe migrates INSIDE the dev container, where the deps
  // resolve and the infra is reachable by container-network names — host
  // execution of sdk consumers is dead by doctrine, never by accident.
  const probeBody = [
    "import { VaultSecrets, RedisMeshRootStore, MeshDekCustody, syncMeshFromInfra, anchorExistsPg, createRedisClient } from '@primebrick/sdk';",
    "import pg from 'pg';",
    "const pool = new pg.Pool({ connectionString: 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick' });",
    "const execute = async (sql, params) => { const r = await pool.query(sql, params); return { rows: r.rows }; };",
    "const redis = await createRedisClient('redis://primebrick-redis:6379');",
    "const mesh = new RedisMeshRootStore();",
    "await syncMeshFromInfra(mesh, { redisGet: async (k) => redis.get(k), anchorExists: () => anchorExistsPg(execute) });",
    "const custody = new MeshDekCustody(mesh);",
    "const vault = new VaultSecrets({ execute, resolveDek: (input) => custody.resolveDek(input) });",
    "await vault.load();",
    `const keys = ${JSON.stringify(keys)};`,
    "const out = {};",
    "for (const k of keys) { const v = vault.get(k); if (v !== null) out[k] = v; }",
    "console.log(JSON.stringify(out));",
    "process.exit(0);",
  ].join('\n');
  // Timeout margin: the mesh rendezvous + DEK unwrap chain measured 26s on
  // an idle stack and exceeded 45s under load (T7 spec setup failure,
  // 2026-12-24) — 45s was marginal by construction, not by accident.
  // Container + workdir are overridable: the legacy primebrick-avalon-dev
  // container shape is dead (2026-12-27 fleet rebuild) — any container with
  // the workspace mount, sdk deps and fabric network works. Lane specs set
  // VAULT_PROBE_CONTAINER to their own lane brick.
  const probeContainer = process.env.VAULT_PROBE_CONTAINER ?? 'primebrick-avalon-dev';
  const probeWorkdir = process.env.VAULT_PROBE_WORKDIR ?? '/mnt/host/d/git/primebrick/primebrick-us-v3/avalon';
  const probe = spawnSync('docker', ['exec', '-i', '-w', probeWorkdir, probeContainer, 'bun', '-e', probeBody], {
    encoding: 'utf8',
    timeout: 150000,
  });
  if (probe.status !== 0) {
    console.error(`[vault-custody-read] probe failed status=${probe.status} signal=${probe.signal ?? '-'} stderr=${(probe.stderr ?? '').slice(-300)}`);
    return new Map();
  }
  try {
    const line = probe.stdout.trim().split('\n').pop() ?? '{}';
    return new Map(Object.entries(JSON.parse(line)));
  } catch { return new Map(); }
}
