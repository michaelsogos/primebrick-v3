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
/** Live fleet resolution — the infra container names are fleet-volatile
 *  (measured: primebrick-postgres-18 retired, plain `postgres` serving).
 *  Resolve by name match like test-auth-actor does, never hardcode. */
function resolveLiveContainer(needle) {
  const r = spawnSync('docker', ['ps', '--format', '{{.Names}}'], { encoding: 'utf8', timeout: 10000 });
  const names = (r.stdout ?? '').split('\n').filter(Boolean);
  return names.find((n) => n === needle) ?? names.find((n) => n.endsWith(needle)) ?? names.find((n) => n.includes(needle)) ?? null;
}

export async function readVaultSecretsThroughCustody(keys, { timeoutMs = 120000 } = {}) {
  // docker-dev doctrine (post-release 2026-12-23): node_modules is linux-native
  // everywhere, the Windows host NEVER executes — the probe runs inside the
  // avalon dev container (sdk linked, linux bindings present). Connection
  // strings are container-shaped: infra is reachable by container name on the
  // shared docker network, never localhost.
  const pgName = process.env.VAULT_PROBE_PG ?? resolveLiveContainer('postgres') ?? 'postgres';
  const redisName = process.env.VAULT_PROBE_REDIS ?? resolveLiveContainer('redis') ?? 'redis';
  const probeBody = [
    "import { VaultSecrets, RedisMeshRootStore, MeshDekCustody, syncMeshFromInfra, anchorExistsPg, createRedisClient } from '@primebrick/sdk';",
    "import pg from 'pg';",
    `const pool = new pg.Pool({ connectionString: 'postgres://primebrick:primebrick_dev@${pgName}:5432/primebrick' });`,
    "const execute = async (sql, params) => { const r = await pool.query(sql, params); return { rows: r.rows }; };",
    `const redis = await createRedisClient('redis://${redisName}:6379');`,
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
  // dev-shape qualification (fleet drift 2026-12-30): the legacy `avalon`
  // container is production-shaped (dist-only, no workspace tree) — the
  // probe needs a dev container carrying the source tree + linked sdk.
  // Candidates are qualified empirically: the first avalon* container whose
  // workspace path exists wins; env override bypasses qualification.
  function qualifies(name) {
    const q = spawnSync('docker', [
      'exec', '-i', name,
      'sh', '-c', 'ls "${WORKSPACE_ROOT_IN_CONTAINER:-/mnt/host/d/git/primebrick}/primebrick-us-v3/avalon/package.json" >/dev/null 2>&1',
    ], { encoding: 'utf8', timeout: 10000 });
    return q.status === 0;
  }
  const probeContainer = process.env.VAULT_PROBE_CONTAINER ?? (() => {
    const r = spawnSync('docker', ['ps', '--format', '{{.Names}}'], { encoding: 'utf8', timeout: 10000 });
    const candidates = (r.stdout ?? '').split('\n').filter((n) => n.includes('avalon'));
    return candidates.find(qualifies) ?? candidates[0] ?? 'avalon';
  })();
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
