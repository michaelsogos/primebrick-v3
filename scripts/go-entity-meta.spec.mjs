/**
 * go-entity-meta.spec — GO-W05: entity authoring + meta derivation, end-user contract.
 *
 * THE END-USERS HERE ARE THREE:
 *
 *   1. the BRICK AUTHOR declaring entities in Go — the native authoring form
 *      (D-GO11 ratified: struct tags + embedding + explicit boot registry)
 *      must project byte-exact the same meta the TS decorators project:
 *      `entity-authoring-parity` 3/3 (customer Auditable+Deletable, apikey
 *      audit-only, telemetry plain) — capability columns BEFORE own columns
 *      in parent-first order, semantic pins (version int4, created_at
 *      timestamptz, clock_timestamp()/'system'/uuidv7() defaults, ref
 *      user_profile on the _by columns, varchar(n) from length);
 *
 *   2. the CONSUMER OF THE DERIVATION — every dal operation downstream
 *      (sql-generation, write/read path, migrations) eats the persistence
 *      meta: `entity-meta-derivation` 66/66 on the frozen golden — 25
 *      positive derivations serialized byte-exact (key-sorted, undefined-
 *      dropping, bigint tagged) and 41 validation REFUSALS, all TypeError
 *      class, with the byte-exact contract error texts. The refusal plane
 *      IS the contract: a go dal that accepts a malformed declaration is
 *      a schema-corruption incident in production;
 *
 *   3. the LANE MAINTAINER — the derivation machine is ex-novo in dal-go
 *      (decision GO-W05-D1 ledgered: no same-shaped convertible counterpart
 *      exists — materialize_decl is fixture logic; mirrors the rs/py proven
 *      shape with comparative verification). dal-go must exist as a real
 *      governed repo: chain green (fmt/vet/staticcheck/test/gosec/licenses/
 *      cyclonedx/arch-lint), zero external dependencies beyond core-go and
 *      decimal-go (the ratified graph D-GO2) — the entire machine is stdlib.
 *
 * RED at writing: dal-go is not even cloned in the lane, no derivation
 * machine exists, no adapters exist — the measure cannot compile. Positive
 * controls mutate then restore: derivation logic is hand-written so restore
 * is git checkout, verified byte-exact.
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

console.log('=== GO-W05 entity authoring + meta derivation spec — end-user contract ===\n');

// ── provisioning: identical shadow-volume testbox shape as GO-W03/W04 ──────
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
docker(['rm', '-f', BOXNAME]); // orphan reabsorption — never an error if absent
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

// ── A: repos exist as governed citizenry — scaffold, chain, zero-dep verdict ─
console.log('\n— A: dal-go exists as a governed repo, core-go carries the sequence parser');
{
  check('A1 primebrick-v3-dal-go cloned in lane with governed scaffold (chain.sh + Dockerfile + go.mod v3 module)',
    existsSync(`${DAL_GO}/scripts/chain.sh`) && existsSync(`${DAL_GO}/Dockerfile`) && existsSync(`${DAL_GO}/go.mod`) &&
    readFileSync(`${DAL_GO}/go.mod`, 'utf8').includes('module github.com/michaelsogos/primebrick-v3-dal-go/v3'),
    'dal-go scaffold incomplete — the wave scaffolds it per GO-W01a precedent');

  const gomod = existsSync(`${DAL_GO}/go.mod`) ? readFileSync(`${DAL_GO}/go.mod`, 'utf8') : '';
  const extDeps = (gomod.match(/^\s+[^\s/]+\.[^\s]*\s+v[\d.]+/gm) ?? [])
    .filter((l) => !l.includes('michaelsogos'));
  check('A2 zero-dep verdict: dal-go admits only michaelsogos family deps (core-go/decimal-go) — entire machine is stdlib',
    existsSync(`${DAL_GO}/go.mod`) && extDeps.length === 0,
    `external deps found: ${extDeps.join(',') || '(go.mod missing)'}`);

  const seqFile = `${CORE_GO}/sequence.go`;
  check('A3 core-go carries parseSequencePattern — closed-grammar parser, canonical mirror home (core-py/core-rs shape)',
    existsSync(seqFile) && readFileSync(seqFile, 'utf8').includes('ParseSequencePattern'),
    'sequence.go missing in core-go — the sequence grammar is prerequisite of SequenceField derivation');
}

// ── B: chains green — the repos prove themselves in the dev container ───────
console.log('\n— B: chains green in the go dev container (linux-native caches)');
const GOIMG = 'primebrick-v3-core-go:dev';
const goVol = ['-v', 'primebrick-go-mod-cache:/go/pkg/mod', '-v', 'primebrick-go-build-cache:/root/.cache/go-build'];
{
  const cchain = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-core-go', GOIMG,
    'bash', 'scripts/chain.sh'], { timeout: 600000 });
  check('B1 core-go chain green with the sequence parser surface', cchain.code === 0,
    `chain tail: ${(cchain.out + cchain.err).split('\n').slice(-4).join(' | ').slice(0, 300)}`);

  const dalExists = existsSync(`${DAL_GO}/scripts/chain.sh`);
  const dchain = dalExists
    ? docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-dal-go', GOIMG,
        'bash', 'scripts/chain.sh'], { timeout: 600000 })
    : { code: -1, out: '', err: 'chain.sh missing' };
  check('B2 dal-go chain green with the derivation machine + authoring surface', dchain.code === 0,
    `chain tail: ${(dchain.out + dchain.err).split('\n').slice(-4).join(' | ').slice(0, 300)}`);
}

// ── C: end-user behavioral proof — the conformance measures that matter ────
console.log('\n— C: end-user behavioral proof through the central harness');
{
  const adapterDerivation = existsSync(`${SPEC_REPO}/harness/testees/go/entity-meta-derivation.go`);
  const adapterAuthoring = existsSync(`${SPEC_REPO}/harness/testees/go/entity-authoring-parity.go`);
  // -o /tmp is load-bearing (GO-W04 lesson): a bare `go build` in a main
  // package writes the executable into the testee directory THROUGH the rw
  // bind mount — polluting the host source tree every run.
  const build = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-fabric-spec/harness/testees/go', GOIMG,
    'bash', '-c', 'go build -o /tmp/composite-probe . 2>&1'], { timeout: 300000 });
  check('C1 both adapters exist and the composite testee compiles against dal-go',
    adapterDerivation && adapterAuthoring && build.code === 0,
    `derivation=${adapterDerivation} authoring=${adapterAuthoring} — build: ${(build.out + build.err).split('\n').slice(-3).join(' | ').slice(0, 250)}`);

  // THE measure of the wave: entity-meta-derivation 66/66 — 25 positive
  // derivations byte-exact + 41 TypeError-class refusals with the exact
  // contract texts. The refusal plane IS the contract.
  const reportRel = 'harness/out/go-w05-entity-meta-derivation.go.json';
  const reportPath = `${SPEC_REPO}/${reportRel}`;
  rmSync(reportPath, { force: true });
  const measure = ready
    ? inBox('/ws/_lanes/go/primebrick-v3-fabric-spec',
        `bun harness/run.ts golden/entity-meta-derivation/vectors.json harness/testees/go/entity-meta-derivation.go ${reportRel} 2>&1`, { timeout: 600000 })
    : { code: -1, out: '', err: 'no testbox' };
  if (existsSync(reportPath)) {
    const rep = JSON.parse(readFileSync(reportPath, 'utf8'));
    check('C2 conformance harness entity-meta-derivation go: PASS 66 FAIL 0 (25 positive + 41 refusal byte-exact)',
      rep.totals?.pass === 66 && rep.totals?.fail === 0,
      `pass=${rep.totals?.pass} fail=${rep.totals?.fail}` +
      (rep.totals?.fail > 0 ? ' — first failures: ' + (rep.cases ?? []).filter((c) => c.verdict === 'fail').slice(0, 3).map((c) => `${c.id}: ${(c.detail ?? '').slice(0, 110)}`).join(' | ') : ''));
  } else {
    check('C2 conformance harness entity-meta-derivation go: PASS 66 FAIL 0', false,
      `no report — runner exit=${measure.code}: ${(measure.out + measure.err).split('\n').slice(-3).join(' | ').slice(0, 200)}`);
  }

  // the authoring proof: struct-tag declared entities project byte-exact —
  // the end-user authoring form IS the measured unit, never a side artifact
  const areportRel = 'harness/out/go-w05-authoring-parity.go.json';
  const areportPath = `${SPEC_REPO}/${areportRel}`;
  rmSync(areportPath, { force: true });
  if (ready) {
    inBox('/ws/_lanes/go/primebrick-v3-fabric-spec',
      `bun harness/run.ts golden/entity-authoring-parity/vectors.json harness/testees/go/entity-authoring-parity.go ${areportRel} 2>&1`);
  }
  if (existsSync(areportPath)) {
    const rep = JSON.parse(readFileSync(areportPath, 'utf8'));
    check('C3 conformance harness entity-authoring-parity go: PASS 3 FAIL 0 — struct-tag authoring projects byte-exact',
      rep.totals?.pass === 3 && rep.totals?.fail === 0,
      `pass=${rep.totals?.pass} fail=${rep.totals?.fail}` +
      (rep.totals?.fail > 0 ? ' — detail: ' + (rep.cases ?? []).filter((c) => c.verdict === 'fail').slice(0, 2).map((c) => `${c.id}: ${(c.detail ?? '').slice(0, 150)}`).join(' | ') : ''));
  } else {
    check('C3 conformance harness entity-authoring-parity go: PASS 3 FAIL 0', false, 'no report');
  }

  // non-regression of the shared foundation: ext-json carries the wire both ways
  const xreportRel = 'harness/out/go-w05-extjson-nonreg.go.json';
  const xreportPath = `${SPEC_REPO}/${xreportRel}`;
  rmSync(xreportPath, { force: true });
  if (ready) {
    inBox('/ws/_lanes/go/primebrick-v3-fabric-spec',
      `bun harness/run.ts golden/ext-json/vectors.json harness/testees/go/ext-json.go ${xreportRel} 2>&1`);
  }
  if (existsSync(xreportPath)) {
    const rep = JSON.parse(readFileSync(xreportPath, 'utf8'));
    check('C4 ext-json non-regression: PASS 45 FAIL 0 (the codec under the derivation wire)',
      rep.totals?.pass === 45 && rep.totals?.fail === 0, `pass=${rep.totals?.pass} fail=${rep.totals?.fail}`);
  } else {
    check('C4 ext-json non-regression: PASS 45 FAIL 0', false, 'no report');
  }
}

// ── D: positive controls — the derivation machine really judges ─────────────
console.log('\n— D: positive controls (mutate → measure RED → restore → measure GREEN)');
const DERIVATION_FILE = `${DAL_GO}/meta_derivation.go`;
if (ready && existsSync(DERIVATION_FILE)) {
  // D1: corrupt one byte-exact refusal text — the harness MUST go red: the
  // refusal texts are contract, a machine emitting wrong texts is caught.
  const backup = `${DERIVATION_FILE}.specbackup`;
  copyFileSync(DERIVATION_FILE, backup);
  const original = readFileSync(DERIVATION_FILE, 'utf8');
  const mutated = original.replace('exactly one is allowed', 'exactly 0ne is allowed');
  writeFileSync(DERIVATION_FILE, mutated);
  const probeRel = 'harness/out/go-w05-positive-control.go.json';
  const probePath = `${SPEC_REPO}/${probeRel}`;
  rmSync(probePath, { force: true });
  inBox('/ws/_lanes/go/primebrick-v3-fabric-spec',
    `bun harness/run.ts golden/entity-meta-derivation/vectors.json harness/testees/go/entity-meta-derivation.go ${probeRel} 2>&1`);
  let redSeen = false;
  if (existsSync(probePath)) {
    const rep = JSON.parse(readFileSync(probePath, 'utf8'));
    redSeen = rep.totals?.fail > 0;
  }
  copyFileSync(backup, DERIVATION_FILE);
  rmSync(backup, { force: true });
  check('D1 corrupted refusal text detected RED by the harness (the error texts are contract, never cosmetics)',
    redSeen && mutated !== original, `redSeen=${redSeen}`);
  rmSync(probePath, { force: true });
} else {
  check('D1 corrupted refusal text detected RED by the harness', false,
    `derivation machine missing at ${DERIVATION_FILE} — control meaningless`);
}
{
  // D2: the authoring form really drives the projection — corrupt a struct
  // tag in the fixture entity, authoring parity MUST go red. Restored after.
  const fixtureFile = `${SPEC_REPO}/harness/testees/go/entity-authoring-fixture.go`;
  if (ready && existsSync(fixtureFile)) {
    const backup = `${fixtureFile}.specbackup`;
    copyFileSync(fixtureFile, backup);
    const original = readFileSync(fixtureFile, 'utf8');
    writeFileSync(fixtureFile, original.replace(/type=jsonb/, 'type=text'));
    const probeRel = 'harness/out/go-w05-positive-authoring.go.json';
    const probePath = `${SPEC_REPO}/${probeRel}`;
    rmSync(probePath, { force: true });
    inBox('/ws/_lanes/go/primebrick-v3-fabric-spec',
      `bun harness/run.ts golden/entity-authoring-parity/vectors.json harness/testees/go/entity-authoring-parity.go ${probeRel} 2>&1`);
    let redSeen = false;
    if (existsSync(probePath)) {
      const rep = JSON.parse(readFileSync(probePath, 'utf8'));
      redSeen = rep.totals?.fail > 0;
    }
    copyFileSync(backup, fixtureFile);
    rmSync(backup, { force: true });
    check('D2 corrupted struct tag detected RED by authoring parity (the authoring form drives the projection for real)',
      redSeen, `redSeen=${redSeen}`);
    rmSync(probePath, { force: true });
  } else {
    check('D2 corrupted struct tag detected RED by authoring parity', false,
      `fixture missing at ${fixtureFile} — control meaningless`);
  }
}

console.log(`\n=== GO-W05 spec: ${pass} PASS ${fail} FAIL ===`);
if (failures.length) console.log('failures:', failures.join(' | '));
process.exit(fail === 0 ? 0 : 1);
