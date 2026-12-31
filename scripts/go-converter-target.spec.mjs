/**
 * go-converter-target.spec — GO-W03: the converter target `go` wave, end-user contract.
 *
 * THE END-USERS HERE ARE THREE:
 *
 *   1. the FUTURE BRICK AUTHOR consuming `primebrick-v3-core-go` — the public API
 *      (`core.ParseExtJSON`, `core.SerializeExtJSON`, `core.Value` and the whole
 *      typed value model) must stay byte-identical in shape and behavior while
 *      the implementation underneath becomes converter-generated: the consumer
 *      never learns that the pure logic moved into `internal/generated/`, and
 *      the conformance harness (the byte-exact judge) proves it with the same
 *      45/45 green measured on the hand-written port;
 *
 *   2. the LANE MAINTAINER — the conversion pipeline gains the third language
 *      lane: `generate/verify/coverage --lang go` execute inside the lane
 *      testbox container (never on the host), the generated artifact is sacred
 *      (byte-identical regeneration or RED — a hand-edit is detectable), the
 *      coverage report accounts every symbol of the TS reference module as
 *      fragment or excluded-with-motivation, never unresolved, and the ledger
 *      invalidation stops the pipeline fail-closed when source or pipeline
 *      drift invalidates a fragment hash;
 *
 *   3. the SIBLING LANES (cs/rs) — their lanes must be untouched: `verify`
 *      (cs) and `verify --lang rs` stay byte-identical GREEN on the same
 *      converter codebase — the go extension is additive, never a mutation
 *      of the existing emission paths.
 *
 * Measurement doctrine: the converter executes INSIDE the lane testbox
 * container (cross-lane user decision D1-b 2026-12-24). The dependency trees
 * are linux-native shadow volumes mounted at their exact node_modules paths
 * (ratified doctrine 2026-12-21: "install solo in-container; node_modules dev
 * = shadow linux-native volume, host mai consumato" — dev-stack.mjs:299-310
 * mechanism) — installed once in-container, NEVER copied: the cs-style tmpfs
 * copy-per-start was measured wrong for this lane (276MB of small files
 * through the virtiofs bind, ~312s cold, machine-destroying under concurrent
 * lane load — GO-W03 failure ledger 2026-12-31). The lane workload through
 * the pure bind measured ~11s total (typecheck 5.1s / generate 1.4s /
 * verify 1.3s / scoped tests 3.3s): sources on bind, dependencies and
 * compilation artifacts on linux-native volumes — the hybrid verdict of
 * RS-W62/CS-W63. Go compilation artifacts live in linux-native cache
 * volumes, never on the NTFS bind (RS-W62 measured: write ~90x, read ~447x).
 *
 * RED at writing: the converter knows only `--lang cs|rs` — every downstream
 * check fails honestly. Positive controls mutate then restore: regeneration
 * is deterministic, so restore-by-regeneration is exact by construction.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const LANE = 'D:/git/primebrick/_lanes/go';
const CONVERTER = `${LANE}/primebrick-v3-polyglot-converter`;
const CORE_GO = `${LANE}/primebrick-v3-core-go`;
const SPEC_REPO = `${LANE}/primebrick-v3-fabric-spec`;
const GENERATED = `${CORE_GO}/internal/generated/extjson.go`;
const LEDGER = `${CONVERTER}/fragment-ledger-go.json`;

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

console.log('=== GO-W03 converter target go spec — end-user contract ===\n');

// ── testbox provisioning: one long-lived container per spec run ─────────────
// Shadow-volume shape (GO-W03 redesign 2026-12-31, doctrine DECISIONS
// 2026-12-21): the dependency trees live in linux-native named volumes
// mounted at their exact node_modules paths — installed once in-container,
// never copied, never consumed from the host. Zero copy storms, zero virtiofs
// contention with sibling lanes. The fingerprint of each lockfile is written
// inside the volume at install time; drift triggers a self-healing reinstall
// in-container — cache invalidation is a hash comparison, milliseconds.
// Anti-orphan by construction: deterministic container name, force-removed
// before start — even a killed spec process can never leave a residue the
// next run does not reabsorb.
const BOX = 'primebrick-go-testbox:dev';
const BOXNAME = 'spec-go-suite';
const ISLAND_VOL = 'primebrick-go-island-nm';
const CONV_VOL = 'primebrick-go-converter-nm';
const PNPM_STORE_VOL = 'primebrick-pnpm-store';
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
// readiness physics after the redesign: with zero copies the entrypoint
// touches the marker immediately — seconds, never minutes. A slow readiness
// here is itself the anomaly signal.
let ready = false;
if (cid) {
  for (let i = 0; i < 20 && !ready; i++) {
    ready = docker(['exec', cid, 'test', '-f', '/tmp/.testbox-ready']).code === 0;
    if (!ready) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 3000);
  }
}
if (!ready && cid) {
  const logs = docker(['logs', cid]);
  const state = docker(['inspect', cid, '--format', '{{.State.Status}} exit={{.State.ExitCode}}']);
  console.log(`  evidence: container state=${state.out} logs=${(logs.out + logs.err).slice(0, 300) || '(empty)'}`);
}
check('P3 testbox readiness marker — zero-copy provisioning completes in seconds', ready,
  'never ready in 60s — with zero copies readiness is immediate: investigate, something is deeply wrong');

// P4: dependency volumes populated and fingerprint-fresh — self-healing
// reinstall in-container when the lockfile drifts (never a copy, always a
// native install). One-time cost measured 2026-12-31: island 87s cold
// (including the reference repos' prepare-tsc), converter 0.8s.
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
const CONV_IN_BOX = '/ws/_lanes/go/primebrick-v3-polyglot-converter';

// ── A: the conversion pipeline knows the go lane ────────────────────────────
console.log('\n— A: converter pipeline `--lang go` (in-container)');
if (ready) {
  const tc = inBox(CONV_IN_BOX, 'bun run typecheck 2>&1');
  check('A1 converter typecheck green in-container', tc.code === 0, tc.out.split('\n').slice(-3).join(' | ').slice(0, 300));

  // A2 honest scope: the lane-relevant unit tests — lang-filter (the go
  // dispatch cases), go-emit (this wave's contract suite), rs-emit (the
  // fragment-first sibling whose shape go mirrors), skeleton (the shared
  // emission substrate). The remaining ~28 test files are the cs lane's deep
  // type-graph machinery — they re-load the reference graphs once per file
  // (the heavy workload the cs tmpfs-copy was born for) and their green is
  // the cs lane's own measurement duty in the cs lane, never this lane's.
  const bt = inBox(CONV_IN_BOX, 'bun test test/lang-filter.test.ts test/go-emit.test.ts test/rs-emit.test.ts test/skeleton.test.ts 2>&1 | tail -8');
  const btPass = bt.out.match(/(\d+) pass/);
  const btFail = bt.out.match(/(\d+) fail/);
  check('A2 lane-scoped converter unit tests green in-container (lang-filter/go-emit/rs-emit/skeleton)',
    bt.code === 0 && btPass && Number(btPass[1]) > 0 && btFail && Number(btFail[1]) === 0,
    `exit=${bt.code} tail: ${bt.out.split('\n').slice(-3).join(' | ').slice(0, 200)}`);

  const gen = inBox(CONV_IN_BOX, 'bun run generate --lang go 2>&1');
  check('A3 generate --lang go writes the artifact', gen.code === 0 && existsSync(GENERATED),
    `exit=${gen.code}: ${(gen.out + gen.err).split('\n').slice(-4).join(' | ').slice(0, 300)}`);

  const artifact = existsSync(GENERATED) ? readFileSync(GENERATED, 'utf8') : '';
  check('A4 artifact carries the auto-generated banner + pipeline version + source sha256',
    artifact.includes('<auto-generated>') && artifact.includes('pipeline-version: 0.1.0-go-w03') && /source-sha256: [0-9a-f]{64}/.test(artifact),
    artifact ? 'banner incomplete or wrong pipeline version' : 'artifact missing');

  const ver = inBox(CONV_IN_BOX, 'bun run verify --lang go 2>&1');
  check('A5 verify --lang go GREEN byte-identical', ver.code === 0 && ver.out.includes('GREEN'),
    `exit=${ver.code}: ${(ver.out + ver.err).split('\n').slice(-3).join(' | ').slice(0, 250)}`);

  const cov = inBox(CONV_IN_BOX, 'bun run coverage --lang go >/dev/null 2>&1; echo rc=$?');
  const covReport = `${CONVERTER}/coverage-report-go.json`;
  let covStats = { unresolved: -1, fragment: -1, excluded: -1, total: -1 };
  if (existsSync(covReport)) {
    const r = JSON.parse(readFileSync(covReport, 'utf8'));
    const syms = r.targets?.[0]?.symbols ?? [];
    covStats = {
      unresolved: syms.filter((s) => s.status === 'unresolved').length,
      fragment: syms.filter((s) => s.status === 'fragment').length,
      excluded: syms.filter((s) => s.status === 'excluded').length,
      total: syms.length,
    };
  }
  check('A6 coverage-report-go.json: zero unresolved, 2 fragment + 10 excluded = 12 symbols accounted',
    cov.code === 0 && covStats.unresolved === 0 && covStats.fragment === 2 && covStats.excluded === 10 && covStats.total === 12,
    `stats: ${JSON.stringify(covStats)} report ${existsSync(covReport) ? 'present' : 'missing'}`);

  // sibling-lane non-regression, honest in-lane form: the cs/rs emission
  // paths are deterministic pipelines — input bytes in, output bytes out —
  // so what does not change cannot regress. The measurable contract here:
  // their emission machinery files show ZERO diff against develop. The
  // byte-identical verify inside the cs/rs lanes stays the sibling lanes'
  // own spec duty at integration — their target repos never exist in the go
  // lane, so a verify here is impossible by construction, never a signal.
  const EMISSION_FILES = ['src/csharp-emit.ts', 'src/support-emit.ts', 'src/rs-emit.ts', 'src/rs-support-emit.ts',
    'src/transpile.ts', 'src/skeleton-emit.ts', 'src/convert-class.ts', 'src/convert-expr.ts', 'src/convert-module.ts',
    'src/convert-stmt.ts', 'src/ir.ts', 'src/parse.ts', 'src/megaframe-keys.ts'];
  // vacuity guard: every listed file must exist or the zero-diff is meaningless
  const missing = EMISSION_FILES.filter((f) => !existsSync(`${CONVERTER}/${f}`));
  const diffOut = run('git', ['diff', 'origin/develop...HEAD', '--', ...EMISSION_FILES], { cwd: CONVERTER });
  check('A7 cs/rs emission paths byte-untouched vs develop (deterministic pipelines cannot regress what they never change)',
    missing.length === 0 && diffOut.code === 0 && diffOut.out === '',
    missing.length ? `guard: files missing ${missing.join(',')}` : `unexpected emission-path diff: ${diffOut.out.slice(0, 200) || diffOut.err.slice(0, 150)}`);

  // ...and the sibling emitters never learned about go: the dispatch branches
  // BEFORE them (generate-core.ts), never inside them — no go knowledge may
  // leak into cs/rs emission code.
  const csEmit = readFileSync(`${CONVERTER}/src/csharp-emit.ts`, 'utf8');
  const rsEmit = readFileSync(`${CONVERTER}/src/rs-emit.ts`, 'utf8');
  check('A8 cs/rs emitters carry zero go-lane knowledge — the dispatch branches before them, never inside',
    !csEmit.includes('"go"') && !rsEmit.includes('"go"'),
    'a sibling emitter references the go lane — layering violation');
} else {
  for (const n of ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8']) check(n + ' (blocked — no testbox)', false, 'testbox never ready');
}

// ── B: generated artifact quality — gofmt-stable, chain green ───────────────
console.log('\n— B: artifact quality in the go dev container (linux-native caches)');
const GOIMG = 'primebrick-v3-core-go:dev';
const goVol = ['-v', 'primebrick-go-mod-cache:/go/pkg/mod', '-v', 'primebrick-go-build-cache:/root/.cache/go-build'];
if (existsSync(GENERATED)) {
  const fmt = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-core-go', GOIMG,
    'bash', '-c', 'gofmt -l internal/generated/ 2>&1']);
  check('B1 generated artifact is gofmt-stable (gofmt -l empty)', fmt.code === 0 && fmt.out === '',
    `gofmt lists: ${fmt.out.slice(0, 150)} rc=${fmt.code}`);

  const chain = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-core-go', GOIMG,
    'bash', 'scripts/chain.sh'], { timeout: 600000 });
  check('B2 core-go chain green on the restructured package', chain.code === 0,
    `chain tail: ${(chain.out + chain.err).split('\n').slice(-4).join(' | ').slice(0, 300)}`);
} else {
  check('B1 (blocked — no artifact)', false, 'generate never wrote the artifact');
  check('B2 (blocked — no artifact)', false, 'generate never wrote the artifact');
}

// ── C: end-user behavioral proof — consumer byte-experience unchanged ───────
console.log('\n— C: end-user behavioral proof through the central harness');
{
  const build = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-fabric-spec/harness/testees/go', GOIMG,
    'bash', '-c', 'go build ./... 2>&1'], { timeout: 300000 });
  check('C1 composite testee compiles UNMODIFIED against the generated-backed core-go',
    build.code === 0, `build: ${(build.out + build.err).split('\n').slice(-3).join(' | ').slice(0, 250)}`);

  // the measurement executes INSIDE the testbox (never host bun — the host
  // is never consumed, doctrine 2026-12-21): the harness spawns the go testee
  // as a sibling container through the bind-mounted host socket, the shimmed
  // docker CLI translating /ws/ bind sources to the host view byte-exact.
  const reportRel = 'harness/out/go-w03-ext-json.go.json';
  const reportPath = `${SPEC_REPO}/${reportRel}`;
  try { (await import('node:fs')).rmSync(reportPath, { force: true }); } catch { /* absent is fine */ }
  const measure = ready
    ? inBox('/ws/_lanes/go/primebrick-v3-fabric-spec',
        `bun harness/run.ts golden/ext-json/vectors.json harness/testees/go/ext-json.go ${reportRel} 2>&1`)
    : { code: -1, out: '', err: 'no testbox' };
  let counts = 'no report';
  if (existsSync(reportPath)) {
    const rep = JSON.parse(readFileSync(reportPath, 'utf8'));
    counts = `pass=${rep.totals?.pass} fail=${rep.totals?.fail}`;
    check('C2 conformance harness ext-json go: PASS 45 FAIL 0 on the GENERATED codec',
      rep.totals?.pass === 45 && rep.totals?.fail === 0, counts);
  } else {
    check('C2 conformance harness ext-json go: PASS 45 FAIL 0 on the GENERATED codec', false,
      `${counts} — runner exit=${measure.code}: ${(measure.out + measure.err).split('\n').slice(-3).join(' | ').slice(0, 200)}`);
  }
}

// ── D: positive controls — the sacred artifact and the ledger really bite ───
console.log('\n— D: positive controls (mutate → measure RED → restore → measure GREEN)');
if (ready && existsSync(GENERATED)) {
  // D1: hand-edit the generated artifact — verify must go RED; regenerate restores byte-exactly
  const backup = `${GENERATED}.specbackup`;
  copyFileSync(GENERATED, backup);
  writeFileSync(GENERATED, readFileSync(GENERATED, 'utf8') + '// hand-edit probe\n');
  const verEdit = inBox(CONV_IN_BOX, 'bun run verify --lang go 2>&1');
  const redSeen = verEdit.code !== 0 && (verEdit.out + verEdit.err).includes('DRIFT');
  copyFileSync(backup, GENERATED);
  const regen = inBox(CONV_IN_BOX, 'bun run generate --lang go >/dev/null 2>&1 && bun run verify --lang go 2>&1');
  check('D1 hand-edit detected RED by verify, regeneration restores GREEN byte-exact',
    redSeen && regen.code === 0 && regen.out.includes('GREEN'),
    `redSeen=${redSeen} restore: exit=${regen.code} ${regen.out.split('\n').slice(-2).join(' | ').slice(0, 200)}`);
  try { (await import('node:fs')).rmSync(backup, { force: true }); } catch { /* volatile */ }

  // D2: ledger hash corruption — the pipeline must stop unresolved, never improvise
  if (existsSync(LEDGER)) {
    const ledgerBackup = `${LEDGER}.specbackup`;
    copyFileSync(LEDGER, ledgerBackup);
    const original = readFileSync(LEDGER, 'utf8');
    const corrupted = original.replace(/"([0-9a-f]{16})":/, '"deadbeefdeadbeef":');
    writeFileSync(LEDGER, corrupted);
    const genCorrupt = inBox(CONV_IN_BOX, 'bun run generate --lang go 2>&1');
    const stopsClosed = genCorrupt.code !== 0 && (genCorrupt.out + genCorrupt.err).includes('unresolved');
    copyFileSync(ledgerBackup, LEDGER);
    try { (await import('node:fs')).rmSync(ledgerBackup, { force: true }); } catch { /* volatile */ }
    const genRestored = inBox(CONV_IN_BOX, 'bun run verify --lang go 2>&1');
    check('D2 ledger hash invalidation stops the pipeline fail-closed, restore returns GREEN',
      stopsClosed && genRestored.code === 0 && genRestored.out.includes('GREEN'),
      `stopsClosed=${stopsClosed} corrupt-exit=${genCorrupt.code} restored-exit=${genRestored.code}`);
  } else {
    check('D2 ledger hash invalidation stops the pipeline fail-closed', false, `ledger missing at ${LEDGER}`);
  }
} else {
  check('D1 (blocked)', false, 'no artifact/testbox — controls meaningless');
  check('D2 (blocked)', false, 'no artifact/testbox — controls meaningless');
}

console.log(`\n=== GO-W03 spec: ${pass} PASS ${fail} FAIL ===`);
if (failures.length) console.log('failures:', failures.join(' | '));
process.exit(fail === 0 ? 0 : 1);
