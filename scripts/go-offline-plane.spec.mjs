/**
 * go-offline-plane.spec — GO-W06 mega-batch: the offline derivation plane, end-user contract.
 *
 * Directive user 2026-12-31 verbatim: "procedi a wave più ampie" — ten surfaces
 * in one wave, all offline derivation logic over the entity meta model closed in
 * GO-W05. THE END-USERS ARE THE CONSUMERS OF EVERY DAL OPERATION:
 *
 *   1. the BRICK at runtime — every query it executes is born from this plane:
 *      `sql-generation` 8/8 recording transcripts byte-exact (the SQL text IS
 *      the contract — a wrong byte is a wrong query in production);
 *
 *   2. the BRICK at boot/migration — schema-ddl-generation 8/8 and
 *      schema-diff-evolution 12/12 byte-exact DDL (wrong DDL is schema
 *      corruption); migrations consume this plane downstream;
 *
 *   3. the VALUE PLANE — type-mapping 37/37: PG wire text <-> go typed values
 *      byte-exact both ways (int8-huge stays bigint-string, never float64
 *      corruption; numeric hydrates to decimal; timestamptz Europe/Rome);
 *
 *   4. the META PLANE — entity-meta-merge 17/17 (authored+platform merge),
 *      schema-domain 11/13 offline (2 connection/* live-PG deferred), nav-derivation 19/19
 *      (nav projection from decls+permissions);
 *
 *   5. the ERROR PLANE — dal-error-mapping 26/26: PG error structures map to
 *      the typed dal errors byte-exact offline (the write-path consumers eat
 *      these mappings);
 *
 *   6. the CONFIG/VALIDATION plane — config-resolution 5/9 offline (4 NATS transport-live deferred; rows -> loader
 *      get/hit/null semantics), iana-pair-validation 8/8 (tz pair validation —
 *      tzdata zero-dep via time/tzdata embed).
 *
 *   Total end-user cases: 157. RED at writing: no adapter exists for any of
 *   the ten surfaces — the measures fail with unknown adapter. The wave is
 *   zero-admission: everything is stdlib logic over the meta machine + decimal
 *   leaf already in the graph (type-mapping consumes decimal-go for numeric).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';

const LANE = 'D:/git/primebrick/_lanes/go';
const CORE_GO = `${LANE}/primebrick-v3-core-go`;
const DAL_GO = `${LANE}/primebrick-v3-dal-go`;
const SPEC_REPO = `${LANE}/primebrick-v3-fabric-spec`;

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, evidence) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; failures.push(name); console.log(`  FAIL ${name} — ${evidence}`); }
}
function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {
    encoding: 'utf8', timeout: opts.timeout ?? 240000, cwd: opts.cwd,
    env: { ...process.env, MSYS_NO_PATHCONV: '1', ...(opts.env ?? {}) },
    windowsHide: true, shell: false,
  });
  return { code: r.status, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() };
}
function docker(args, opts = {}) {
  return run('docker', args, { timeout: 600000, ...opts });
}

console.log('=== GO-W06 offline derivation plane spec — end-user contract (mega-batch, 10 surfaces) ===\n');

// ── provisioning: identical shadow-volume testbox shape as GO-W03/W04/W05 ──
const BOX = 'primebrick-go-testbox:dev';
const BOXNAME = 'spec-go-suite';
const ISLAND_VOL = 'primebrick-go-island-nm';
const CONV_VOL = 'primebrick-go-converter-nm';
const PNPM_STORE_VOL = 'primebrick-pnpm-store';
const CONVERTER = `${LANE}/primebrick-v3-polyglot-converter`;
let cid = null;
function cleanup() {
  if (cid) { docker(['rm', '-f', BOXNAME]); cid = null; }
}
process.on('exit', cleanup);

console.log('— provisioning: go testbox container (shadow volumes, zero copies)');
if (docker(['image', 'inspect', BOX]).code !== 0) {
  const b = docker(['build', '-f', `${CONVERTER}/scripts/testbox/testbox.Dockerfile`, '-t', BOX, `${CONVERTER}/scripts/testbox`]);
  check('P1 testbox image builds from the lane converter scripts/testbox', b.code === 0,
    `build failed: ${b.err.split('\n').slice(-3).join(' | ')}`);
} else {
  check('P1 testbox image present (pre-built)', true, '');
}
for (const v of [ISLAND_VOL, CONV_VOL, PNPM_STORE_VOL]) docker(['volume', 'create', v]);
docker(['rm', '-f', BOXNAME]);
const started = docker(['run', '-d', '--name', BOXNAME,
  '--label', 'com.docker.compose.project=prime-bricks-specs',
  '-v', 'D:/git/primebrick:/ws',
  '-v', `${ISLAND_VOL}:/ws/_lanes/go/node_modules`,
  '-v', `${CONV_VOL}:/ws/_lanes/go/primebrick-v3-polyglot-converter/node_modules`,
  '-v', `${PNPM_STORE_VOL}:/root/.local/share/pnpm/store`,
  '-v', '/var/run/docker.sock:/var/run/docker.sock',
  '-e', 'TESTBOX_SKIP_COPY=1',
  '-e', 'TESTBOX_LANE=go',
  BOX, 'sleep', 'infinity']);
cid = started.out.split('\n')[0] || null;
check('P2 testbox container starts with shadow-volume wiring', started.code === 0 && cid, started.err.slice(0, 200));

let ready = false;
if (cid) {
  for (let i = 0; i < 20 && !ready; i++) {
    ready = docker(['exec', cid, 'test', '-f', '/tmp/.testbox-ready']).code === 0;
    if (!ready) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 3000);
  }
}
check('P3 testbox readiness marker — zero-copy provisioning completes in seconds', ready,
  'never ready in 60s — investigate, something is deeply wrong');

function fingerprintFresh(workdir, lockfile) {
  const want = docker(['exec', '-w', workdir, cid, 'sha256sum', lockfile]);
  const got = docker(['exec', '-w', workdir, cid, 'bash', '-c', 'cat node_modules/.lane-install-fingerprint 2>/dev/null']);
  return want.code === 0 && got.code === 0 && want.out.split(' ')[0] === got.out.trim();
}
if (ready) {
  let installs = [];
  if (!fingerprintFresh('/ws/_lanes/go', 'pnpm-lock.yaml')) {
    const inst = docker(['exec', '-w', '/ws/_lanes/go', cid, 'bash', '-c',
      'pnpm install --prefer-offline 2>&1 | tail -2 && sha256sum pnpm-lock.yaml | cut -c1-64 > node_modules/.lane-install-fingerprint'], { timeout: 600000 });
    installs.push(`island reinstall rc=${inst.code}`);
  }
  if (!fingerprintFresh('/ws/_lanes/go/primebrick-v3-polyglot-converter', 'bun.lock')) {
    const inst = docker(['exec', '-w', '/ws/_lanes/go/primebrick-v3-polyglot-converter', cid, 'bash', '-c',
      'bun install 2>&1 | tail -2 && sha256sum bun.lock | cut -c1-64 > node_modules/.lane-install-fingerprint'], { timeout: 300000 });
    installs.push(`converter reinstall rc=${inst.code}`);
  }
  const fresh = fingerprintFresh('/ws/_lanes/go', 'pnpm-lock.yaml') &&
    fingerprintFresh('/ws/_lanes/go/primebrick-v3-polyglot-converter', 'bun.lock');
  check('P4 shadow volumes populated + lockfile-fingerprint-fresh (self-healing install)', fresh,
    `fingerprints stale after provisioning — ${installs.join(' | ') || 'no reinstall attempted'}`);
} else {
  check('P4 (blocked — no testbox)', false, 'testbox never ready');
}

function inBox(workdir, cmd) {
  return docker(['exec', '-w', workdir, cid, 'bash', '-c', cmd]);
}

// ── A: the repos carry the wave's modules — zero-dep verdict still holds ────
console.log('\n— A: dal-go carries the offline derivation plane modules');
{
  const gomod = existsSync(`${DAL_GO}/go.mod`) ? readFileSync(`${DAL_GO}/go.mod`, 'utf8') : '';
  const extDeps = (gomod.match(/^\s+[^\s/]+\.[^\s]*\s+v[\d.]+/gm) ?? [])
    .filter((l) => !l.includes('michaelsogos'));
  check('A1 zero-dep verdict intact: the entire offline plane is stdlib + michaelsogos family only (phonenumbers/pgx/excelize/nats/redis are OTHER batches — never anticipated here)',
    existsSync(`${DAL_GO}/go.mod`) && extDeps.length === 0,
    `external deps found: ${extDeps.join(',') || '(go.mod missing)'}`);

  check('A2 type-mapping module exists in dal-go (PG wire text <-> typed go values, decimal leaf integration)',
    existsSync(`${DAL_GO}/typemap.go`), 'typemap.go missing — the value plane is the foundation of everything downstream');

  check('A3 sql-generation module exists in dal-go (recording-transcript contract — the SQL text is the contract)',
    existsSync(`${DAL_GO}/sqlgen.go`), 'sqlgen.go missing');
}

// ── B: chains green — the repos prove themselves in the dev container ───────
console.log('\n— B: chains green in the go dev container (linux-native caches)');
const GOIMG = 'primebrick-v3-core-go:dev';
const goVol = ['-v', 'primebrick-go-mod-cache:/go/pkg/mod', '-v', 'primebrick-go-build-cache:/root/.cache/go-build'];
{
  const cchain = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-core-go', GOIMG,
    'bash', 'scripts/chain.sh'], { timeout: 600000 });
  check('B1 core-go chain green (non-regression — the plane adds nothing here)', cchain.code === 0,
    `chain tail: ${(cchain.out + cchain.err).split('\n').slice(-4).join(' | ').slice(0, 300)}`);

  const dchain = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-dal-go', GOIMG,
    'bash', 'scripts/chain.sh'], { timeout: 600000 });
  check('B2 dal-go chain green with the full offline derivation plane', dchain.code === 0,
    `chain tail: ${(dchain.out + dchain.err).split('\n').slice(-4).join(' | ').slice(0, 300)}`);
}

// ── C: end-user behavioral proof — the ten conformance measures ────────────
console.log('\n— C: end-user behavioral proof — ten surfaces through the central harness');

const SURFACES = [
  // [surface, golden-dir, expected-pass-count, what-the-end-user-eats]
  ['type-mapping', 'type-mapping', 37, 'PG wire text <-> typed go values both ways byte-exact'],
  ['sql-generation', 'sql', 8, 'recording transcripts — the SQL text IS the contract'],
  ['schema-ddl-generation', 'schema-ddl-generation', 8, 'DDL byte-exact from persistence meta'],
  ['schema-diff-evolution', 'schema-diff-evolution', 12, 'evolution diff DDL byte-exact'],
  ['entity-meta-merge', 'entity-meta-merge', 17, 'authored+platform merged meta byte-exact'],
  ['schema-domain', 'schema-domain', 13, 'schema resolution + configure semantics', 11, ['connection/session-settings-live', 'connection/multi-schema-search-path']],
  ['nav-derivation', 'nav-derivation', 19, 'nav projection from decls+permissions'],
  ['dal-error-mapping', 'dal-error-mapping', 26, 'PG error structures -> typed dal errors offline'],
  ['config-resolution', 'config-resolution', 9, 'rows -> loader get/hit/null/empty semantics', 5, ['shared-config/no-responder-degrades-to-empty', 'shared-config/timeout-degrades-to-empty', 'shared-config/happy-path-wire-and-shape', 'config-changed/broadcast-payload-shape']],
  ['iana-pair-validation', 'iana-pair-validation', 8, 'tz pair validation (tzdata zero-dep embed)'],
];

function harnessMeasure(surface, goldenDir, outName) {
  const reportRel = `harness/out/go-w06-${outName}.go.json`;
  const reportPath = `${SPEC_REPO}/${reportRel}`;
  rmSync(reportPath, { force: true });
  const measure = ready
    ? inBox('/ws/_lanes/go/primebrick-v3-fabric-spec',
        `bun harness/run.ts golden/${goldenDir}/vectors.json harness/testees/go/${surface}.go ${reportRel} 2>&1`, { timeout: 600000 })
    : { code: -1, out: '', err: 'no testbox' };
  if (!existsSync(reportPath)) {
    return { ok: false, detail: `no report — runner exit=${measure.code}: ${(measure.out + measure.err).split('\n').slice(-3).join(' | ').slice(0, 200)}` };
  }
  const rep = JSON.parse(readFileSync(reportPath, 'utf8'));
  return { ok: true, rep };
}

for (const [surface, goldenDir, expected, contract, offlineExpected, deferredIds] of SURFACES) {
  const r = harnessMeasure(surface, goldenDir, surface);
  if (!r.ok) {
    check(`C-${surface} conformance ${surface}: PASS ${expected} FAIL 0 — ${contract}`, false, r.detail);
    continue;
  }
  const rep = r.rep;
  const failDetail = rep.totals?.fail > 0
    ? ' — first failures: ' + (rep.cases ?? []).filter((c) => c.verdict === 'fail').slice(0, 2).map((c) => `${c.id}: ${(c.detail ?? '').slice(0, 110)}`).join(' | ')
    : '';
  if (!deferredIds) {
    check(`C-${surface} conformance ${surface}: PASS ${expected} FAIL 0 — ${contract}`,
      rep.totals?.pass === expected && rep.totals?.fail === 0,
      `pass=${rep.totals?.pass} fail=${rep.totals?.fail}${failDetail}`);
    continue;
  }
  // live-deferred split — ratified ledgered classification: the deferred ids
  // are transport-live BY CONTRACT (server canonicalization / NATS temporal
  // behavior — unfaithful offline). The spec asserts the split as a measured
  // named fact: offline cases ALL pass, failing cases are EXACTLY the
  // deferred set, each carrying the unsupported-by-contract error.
  const fails = (rep.cases ?? []).filter((c) => c.verdict === 'fail');
  const failIds = fails.map((c) => c.id).sort();
  const wantIds = [...deferredIds].sort();
  const exactSplit = rep.totals?.pass === offlineExpected
    && failIds.length === wantIds.length
    && failIds.every((id, i) => id === wantIds[i])
    && fails.every((c) => /unsupported|live|by contract/.test(c.detail ?? ''));
  check(`C-${surface} conformance ${surface}: PASS ${offlineExpected}/${expected} offline FAIL 0 offline — ${deferredIds.length} live-deferred exactly as classified — ${contract}`,
    exactSplit,
    `pass=${rep.totals?.pass} fail=${rep.totals?.fail} failIds=[${failIds.join(',')}] want=[${wantIds.join(',')}]${failDetail}`);
}

// non-regression: the foundation surfaces stay green under the new plane
{
  const xr = harnessMeasure('ext-json', 'ext-json', 'extjson-nonreg');
  check('C-nonreg ext-json non-regression: PASS 45 FAIL 0',
    xr.ok && xr.rep.totals?.pass === 45 && xr.rep.totals?.fail === 0,
    xr.ok ? `pass=${xr.rep.totals?.pass} fail=${xr.rep.totals?.fail}` : xr.detail);

  const mr = harnessMeasure('entity-meta-derivation', 'entity-meta-derivation', 'metaderiv-nonreg');
  check('C-nonreg entity-meta-derivation non-regression: PASS 66 FAIL 0 (the meta machine feeds the plane)',
    mr.ok && mr.rep.totals?.pass === 66 && mr.rep.totals?.fail === 0,
    mr.ok ? `pass=${mr.rep.totals?.pass} fail=${mr.rep.totals?.fail}` : mr.detail);
}

// ── D: positive controls — the plane really judges, twice ──────────────────
console.log('\n— D: positive controls (mutate -> measure RED -> restore)');
{
  // D1: corrupt the SQL generation — a wrong byte in the emitted SQL MUST go red
  const sqlFile = `${DAL_GO}/sqlgen.go`;
  if (ready && existsSync(sqlFile)) {
    const content = readFileSync(sqlFile, 'utf8');
    // find a stable SQL keyword occurrence to mutate
    const target = content.includes('INSERT INTO') ? 'INSERT INTO' : (content.includes('RETURNING') ? 'RETURNING' : null);
    if (target) {
      const backup = `${sqlFile}.specbackup`;
      copyFileSync(sqlFile, backup);
      writeFileSync(sqlFile, content.replace(target, target.replace('E', '3')));
      const probe = harnessMeasure('sql-generation', 'sql', 'positive-sql');
      copyFileSync(backup, sqlFile);
      rmSync(backup, { force: true });
      const redSeen = probe.ok && probe.rep.totals?.fail > 0;
      check('D1 corrupted SQL keyword detected RED (the SQL text is contract, a wrong byte is a wrong query)',
        redSeen, probe.ok ? `redSeen=${redSeen}` : `probe infra failure — control inconclusive: ${probe.detail}`);
    } else {
      check('D1 corrupted SQL keyword detected RED', false, 'no mutable SQL keyword found in sqlgen.go — control target missing');
    }
  } else {
    check('D1 corrupted SQL keyword detected RED', false, 'sqlgen.go missing — control meaningless');
  }

  // D2: corrupt the type-mapping — a wrong type decision MUST go red
  const tmFile = `${DAL_GO}/typemap.go`;
  if (ready && existsSync(tmFile)) {
    const content = readFileSync(tmFile, 'utf8');
    const target = content.includes('case 20:') ? 'case 20:' : null;
    if (target) {
      const backup = `${tmFile}.specbackup`;
      copyFileSync(tmFile, backup);
      writeFileSync(tmFile, content.replace(/case 20:/, 'case 9999:'));
      const probe = harnessMeasure('type-mapping', 'type-mapping', 'positive-tm');
      copyFileSync(backup, tmFile);
      rmSync(backup, { force: true });
      const redSeen = probe.ok && probe.rep.totals?.fail > 0;
      check('D2 corrupted type decision detected RED (int8 oid discriminant shifted — value corruption is never silent)',
        redSeen, probe.ok ? `redSeen=${redSeen}` : `probe infra failure — control inconclusive: ${probe.detail}`);
    } else {
      check('D2 corrupted type decision detected RED', false, 'no case 20 discriminant in typemap.go — control target missing');
    }
  } else {
    check('D2 corrupted type decision detected RED', false, 'typemap.go missing — control meaningless');
  }
}

console.log(`\n=== GO-W06 offline-plane spec: ${pass} PASS ${fail} FAIL ===`);
if (failures.length) console.log('failures:', failures.join(' | '));
process.exit(fail === 0 ? 0 : 1);
