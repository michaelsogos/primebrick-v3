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
export async function readVaultSecretsThroughCustody(keys, { timeoutMs = 120000 } = {}) {
  // docker-dev doctrine (post-release 2026-12-23): node_modules is linux-native
  // everywhere, the Windows host NEVER executes — the probe runs inside the
  // avalon dev container (sdk linked, linux bindings present). Connection
  // strings are container-shaped: infra is reachable by container name on the
  // shared docker network, never localhost.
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
  // argv-positional passing: the body travels as $1 untouched — never manual
  // quoting. (`docker exec -w` is refused by this runtime — cd inside sh.)
  // dev-stack v1.1 repair (drivex-lane, cross-lane note to vault lane): the legacy
  // probe container primebrick-avalon-dev was killed in the fleet migration — the
  // probe target is now configurable; lane containers carry WORKSPACE_ROOT_IN_CONTAINER
  // in their env (inherited by docker exec), the machine fallback keeps the old path.
  const probeContainer = process.env.VAULT_PROBE_CONTAINER ?? 'primebrick-avalon-dev';
  const probe = spawnSync('docker', [
    'exec', '-i', probeContainer,
    'sh', '-c', 'cd "${WORKSPACE_ROOT_IN_CONTAINER:-/mnt/host/d/git/primebrick}/primebrick-us-v3/avalon" && exec bun --conditions=development -e "$1"', 'probe', probeBody,
  ], {
    encoding: 'utf8',
    timeout: timeoutMs, // virtiofs wall measured 2026-12-26: trivial redis probe alone >10s under parallel-lane load; the full chain legitimately needs minutes. 45s was wishful.
  });
  if (probe.status !== 0) return new Map();
  try {
    const line = probe.stdout.trim().split('\n').pop() ?? '{}';
    return new Map(Object.entries(JSON.parse(line)));
  } catch { return new Map(); }
}
