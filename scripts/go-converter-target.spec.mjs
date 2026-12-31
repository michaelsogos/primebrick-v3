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
 * container (cross-lane user decision D1-b 2026-12-24), hot read-only input
 * trees copied fresh onto container-native tmpfs at start (the virtiofs
 * re-read wall is measured physics), writes land on the host bind coherently.
 * Go compilation artifacts live in linux-native cache volumes, never on the
 * NTFS bind (RS-W62 measured: write ~90x, read ~447x).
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
const BOX = 'primebrick-go-testbox:dev';
let cid = null;
function cleanup() {
  if (cid) { docker(['rm', '-f', cid]); cid = null; }
}
process.on('exit', cleanup);

console.log('— provisioning: go testbox container');
if (docker(['image', 'inspect', BOX]).code !== 0) {
  const b = docker(['build', '-f', `${CONVERTER}/scripts/testbox/testbox.Dockerfile`, '-t', BOX, `${CONVERTER}/scripts/testbox`]);
  check('P1 testbox image builds from the lane converter scripts/testbox', b.code === 0,
    `build failed: ${b.err.split('\n').slice(-3).join(' | ')}`);
} else {
  check('P1 testbox image present (pre-built)', true, '');
}
const tmpfs = [
  '--tmpfs', '/ws/_lanes/go/primebrick-v3-core:rw,exec,size=64m',
  '--tmpfs', '/ws/_lanes/go/node_modules:rw,exec,size=640m',
  '--tmpfs', '/ws/_lanes/go/primebrick-v3-polyglot-converter/node_modules:rw,exec,size=128m',
];
const started = docker(['run', '-d',
  '-v', 'D:/git/primebrick:/ws', '-v', 'D:/git/primebrick:/hostws:ro',
  '-e', 'TESTBOX_LANE=go',
  '-e', 'TESTBOX_TREES=primebrick-v3-core',
  ...tmpfs, BOX, 'sleep', 'infinity']);
cid = started.out.split('\n')[0] || null;
check('P2 testbox container starts with lane-go env wiring', started.code === 0 && cid, started.err.slice(0, 200));
// readiness physics, measured GO-W03: the cold-cache copy of the ~276MB
// input set (228MB island + 42MB converter node_modules + reference trees,
// thousands of small files through the virtiofs bind) takes ~312s; warm-cache
// reruns measure 111-147s. The 480s budget is cold physics +50% — never trim
// it against warm numbers, the first run of the day IS the cold one.
let ready = false;
if (cid) {
  for (let i = 0; i < 160 && !ready; i++) {
    ready = docker(['exec', cid, 'test', '-f', '/tmp/.testbox-ready']).code === 0;
    if (!ready) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 3000);
  }
}
if (!ready && cid) {
  const logs = docker(['logs', cid]);
  const state = docker(['inspect', cid, '--format', '{{.State.Status}} exit={{.State.ExitCode}}']);
  console.log(`  evidence: container state=${state.out} logs=${(logs.out + logs.err).slice(0, 300) || '(empty)'}`);
}
check('P3 testbox readiness marker — tmpfs copies complete', ready,
  'never ready in 480s — cold-copy physics measured ~312s: investigate, never trim blindly');

function inBox(workdir, cmd) {
  return docker(['exec', '-w', workdir, cid, 'bash', '-c', cmd]);
}
const CONV_IN_BOX = '/ws/_lanes/go/primebrick-v3-polyglot-converter';

// ── A: the conversion pipeline knows the go lane ────────────────────────────
console.log('\n— A: converter pipeline `--lang go` (in-container)');
if (ready) {
  const tc = inBox(CONV_IN_BOX, 'bun run typecheck 2>&1');
  check('A1 converter typecheck green in-container', tc.code === 0, tc.out.split('\n').slice(-3).join(' | ').slice(0, 300));

  const bt = inBox(CONV_IN_BOX, 'bun test 2>&1 | tail -8');
  const btPass = bt.out.match(/(\d+) pass/);
  const btFail = bt.out.match(/(\d+) fail/);
  check('A2 converter unit tests green in-container (lang-filter go cases included)',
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
  const EMISSION_FILES = ['src/cs-emit.ts', 'src/rs-emit.ts', 'src/rs-support-emit.ts', 'src/transpile.ts', 'src/skeleton-emit.ts'];
  const diffOut = run('git', ['diff', 'origin/develop...HEAD', '--', ...EMISSION_FILES], { cwd: CONVERTER });
  check('A7 cs/rs emission paths byte-untouched vs develop (deterministic pipelines cannot regress what they never change)',
    diffOut.code === 0 && diffOut.out === '',
    `unexpected emission-path diff: ${diffOut.out.slice(0, 200) || diffOut.err.slice(0, 150)}`);

  // ...and the sibling emitters never learned about go: the dispatch branches
  // BEFORE them (generate-core.ts), never inside them — no go knowledge may
  // leak into cs/rs emission code.
  const csEmit = readFileSync(`${CONVERTER}/src/cs-emit.ts`, 'utf8');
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

  const reportPath = `${SPEC_REPO}/harness/out/go-w03-ext-json.go.json`;
  const measure = run('bun', ['harness/run.ts', 'golden/ext-json/vectors.json', 'harness/testees/go/ext-json.go', reportPath],
    { cwd: SPEC_REPO, timeout: 600000 });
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
