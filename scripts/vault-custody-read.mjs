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
 *
 * Canonical probe resolution (security-lane, 2026-12-28 — cross-lane synthesis
 * ratified by the user): the pre-DevStack hardcoded probe target (legacy
 * machine-dev container name + machine-checkout path) died in the fleet
 * rename, and two lanes repaired it privately in divergent shapes (compliance:
 * env overrides; drivex: env override + WORKSPACE_ROOT_IN_CONTAINER cd) —
 * both unmerged, both keeping the dead default. This canonical version
 * subsumes both: env overrides keep the exact same names and win first,
 * then zero-config DISCOVERY finds a live probe target in the dev fleet,
 * then honest failure with a stderr diagnostic. Spec:
 * scripts/vault-custody-read.test.mjs.
 */
import { spawnSync } from 'node:child_process';

function docker(args, timeoutMs = 20000) {
  const r = spawnSync('docker', args, { encoding: 'utf8', timeout: timeoutMs });
  return { ok: r.status === 0, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() };
}

/** The workspace root inside a dev container: WORKSPACE_ROOT_IN_CONTAINER
 *  env when the image carries it (devstack-created lanes), else the first
 *  bind-mount destination under /mnt/host/ (hand-created lane containers
 *  pre-1.1 carry no env but always mount the lane root — measured:
 *  bedivere-security). Returns null when neither exists. */
function workspaceRootInside(container) {
  const envProbe = docker(['exec', '-i', container, 'sh', '-c', 'printf %s "${WORKSPACE_ROOT_IN_CONTAINER:-}"']);
  if (envProbe.ok && envProbe.out) return envProbe.out;
  const mounts = docker(['inspect', container, '--format', '{{range .Mounts}}{{.Destination}}\n{{end}}']);
  if (mounts.ok) {
    const hit = mounts.out.split('\n').map((s) => s.trim()).find((d) => /^\/mnt\/host\//.test(d));
    if (hit) return hit;
  }
  return null;
}

/** The first brick dir under `<root>/primebrick-us-v3` whose node_modules
 *  resolve @primebrick/sdk — the probe dies of module resolution anywhere
 *  else, so candidacy is proven, never guessed. Polyglot lanes (rs/py/cs)
 *  carry no us-v3 sdk tree and never match — correct by construction. */
function sdkCapableWorkdir(container, root) {
  const scan = docker(['exec', '-i', container, 'sh', '-c',
    `cd "${root}/primebrick-us-v3" 2>/dev/null && for d in */; do [ -e "\${d}node_modules/@primebrick/sdk" ] && printf %s "\$d" && break; done`,
  ]);
  if (scan.ok && scan.out) return `${root}/primebrick-us-v3/${scan.out.replace(/\/$/, '')}`;
  return null;
}

/**
 * resolveVaultProbeTarget — exported for the spec and for diagnostics.
 * Resolution order:
 *  1. VAULT_PROBE_CONTAINER env override (the compliance/drivex shape —
 *     backward compatible); VAULT_PROBE_WORKDIR optional, derived when absent.
 *  2. Zero-config discovery: running members of the prime-bricks-dev group,
 *     first one with a workspace mount AND an sdk-capable brick dir.
 *  3. null — the caller reports honestly.
 * @returns {Promise<{container: string, workdir: string} | null>}
 */
export async function resolveVaultProbeTarget() {
  const overrideContainer = process.env.VAULT_PROBE_CONTAINER;
  if (overrideContainer) {
    const overrideWorkdir = process.env.VAULT_PROBE_WORKDIR;
    if (overrideWorkdir) return { container: overrideContainer, workdir: overrideWorkdir };
    const running = docker(['inspect', '-f', '{{.State.Running}}', overrideContainer]);
    if (!running.ok || running.out.trim() !== 'true') return null;
    const root = workspaceRootInside(overrideContainer);
    if (!root) return null;
    const workdir = sdkCapableWorkdir(overrideContainer, root);
    return workdir ? { container: overrideContainer, workdir } : null;
  }
  const members = docker(['ps', '--filter', 'label=com.docker.compose.project=prime-bricks-dev', '--format', '{{.Names}}']);
  if (!members.ok || !members.out) return null;
  for (const name of members.out.split('\n').map((s) => s.trim()).filter(Boolean)) {
    if (/^primebrick-/.test(name)) continue; // legacy/infra names are never lane devs
    const root = workspaceRootInside(name);
    if (!root) continue;
    const workdir = sdkCapableWorkdir(name, root);
    if (workdir) return { container: name, workdir };
  }
  return null;
}

/**
 * @param {string[]} keys — vault keys (global scope)
 * @returns {Promise<Map<string, string>>} key → plaintext, missing keys absent
 */
export async function readVaultSecretsThroughCustody(keys, { timeoutMs = 320000 } = {}) {
  // docker-dev doctrine (post-release 2026-12-23): node_modules is linux-native
  // everywhere, the Windows host NEVER executes — the probe runs inside a dev
  // container (sdk linked, linux bindings present). Connection strings are
  // container-shaped: infra is reachable by container name on the shared
  // docker network, never localhost.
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
  const target = await resolveVaultProbeTarget();
  if (!target) {
    console.error('[vault-custody-read] no probe target: set VAULT_PROBE_CONTAINER[/WORKDIR] or boot a lane dev container (dev-stack lane <brick> <slug>) — discovery found no sdk-capable dev container running');
    return new Map();
  }
  // argv-positional passing: the body travels as $1 untouched — never manual
  // quoting. cd inside sh: portable across hand-created and devstack-created
  // containers alike, immune to host-shell path conversion of -w arguments.
  const probe = spawnSync('docker', [
    'exec', '-i', target.container,
    'sh', '-c', `cd "${target.workdir}" && exec bun --conditions=development -e "$1"`, 'probe', probeBody,
  ], {
    encoding: 'utf8',
    timeout: timeoutMs, // distribution measured 2026-12-28 under 3-lane parallel load: 39s/47s/58s for the full chain — 150s dies in load peaks (status=143 systematic), 320s covers the measured tail. Fast-path is 101ms when the fabric is idle: the variance IS the environment, never the chain.
  });
  if (probe.status !== 0) {
    console.error(`[vault-custody-read] probe failed in ${target.container} status=${probe.status} signal=${probe.signal ?? '-'} stderr=${(probe.stderr ?? '').slice(-300)}`);
    return new Map();
  }
  try {
    const line = probe.stdout.trim().split('\n').pop() ?? '{}';
    return new Map(Object.entries(JSON.parse(line)));
  } catch { return new Map(); }
}
