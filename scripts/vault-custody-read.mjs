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
  const probeBody = [
    "import { VaultSecrets, RedisMeshRootStore, MeshDekCustody, syncMeshFromInfra, anchorExistsPg, createRedisClient } from '@primebrick/sdk';",
    "import pg from 'pg';",
    "const pool = new pg.Pool({ connectionString: 'postgres://primebrick:primebrick_dev@localhost:5432/primebrick' });",
    "const execute = async (sql, params) => { const r = await pool.query(sql, params); return { rows: r.rows }; };",
    "const redis = await createRedisClient('redis://localhost:6379');",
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
  const probe = spawnSync('bun', ['-e', probeBody], {
    encoding: 'utf8',
    timeout: 45000,
    cwd: new URL('../../primebrick-us-v3/storage', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  });
  if (probe.status !== 0) return new Map();
  try {
    const line = probe.stdout.trim().split('\n').pop() ?? '{}';
    return new Map(Object.entries(JSON.parse(line)));
  } catch { return new Map(); }
}
