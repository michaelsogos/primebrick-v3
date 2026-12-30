/**
 * go-extjson.spec — GO-W02: the ext-json codec wave, end-user contract.
 *
 * THE END-USERS HERE ARE TWO:
 *
 *   1. the AUDITOR / the PROGRAM — reads `compliance/matrix.md` in the public
 *      fabric-spec repo: the matrix must carry a fifth language column `go`
 *      and the ext-json row must show `+` in that column — the first Go cell
 *      of the polyglot fabric, machine-generated from a real harness
 *      execution, never hand-edited, never registered before the measurement
 *      exists (the doctrine every lane before this one followed);
 *
 *   2. the GO LIBRARY CONSUMER (future brick authors) — the codec lives in
 *      `primebrick-v3-core-go` as the reference-exact strict parser/serializer:
 *      arbitrary-precision bigint materialization, ordered objects, the RFC7807
 *      shape exception, contractual error positions, ECMA-exact float
 *      formatting — measured byte-exact against the frozen golden corpus of
 *      45 vectors through the real central harness, in the pinned dev
 *      container, never on the host.
 *
 * Measurement doctrine: the conformance harness is the governed measurement
 * environment (fabric-spec docs/ai/conformance-environment.md) — testees run
 * inside the pinned dev container, compilation artifacts land in linux-native
 * volumes, never on the NTFS bind (the virtiofs wall is measured physics:
 * write ~90x, read ~447x — RS-W62/py-lane 2026-12-30).
 *
 * RED at writing: primebrick-v3-core-go does not exist yet (repo creation is
 * a user act per ratified directive Q6) — every check must fail honestly.
 * Harness doctrine: probe copies are ephemeral, evidence files under
 * harness/out are volatile artifacts, violations injected into copies only.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LANE = 'D:/git/primebrick/_lanes/go';
const CORE = `${LANE}/primebrick-v3-core-go`;
const SPEC_REPO = `${LANE}/primebrick-v3-fabric-spec`;
const OUT_DIR = `${SPEC_REPO}/harness/out/go-w02`;
const RUN = Date.now().toString(36);

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, evidence) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; failures.push(name); console.log(`  FAIL ${name} — ${evidence}`); }
}
function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {
    encoding: 'utf8', timeout: opts.timeout ?? 120000, cwd: opts.cwd,
    env: { ...process.env, MSYS_NO_PATHCONV: '1', ...(opts.env ?? {}) },
    windowsHide: true,
  });
  return { code: r.status, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() };
}

console.log('=== GO-W02 ext-json spec — matrix go-column end-user contract ===\n');

// ── A: the library home exists with governed physics ────────────────────────
console.log('— A: primebrick-v3-core-go scaffold');
const gomodPath = `${CORE}/go.mod`;
const gomod = existsSync(gomodPath) ? readFileSync(gomodPath, 'utf8') : '';
check('A1 repo scaffolded: go.mod declares module github.com/michaelsogos/primebrick-v3-core-go/v3',
  gomod.includes('module github.com/michaelsogos/primebrick-v3-core-go/v3'),
  `go.mod ${existsSync(gomodPath) ? 'present but module line wrong/absent' : 'missing — repo not created/scaffolded'}`);
{
  const requireBlock = (gomod.match(/require\s*\(([^)]*)\)/s)?.[1] ?? '') + (gomod.match(/^require\s+(\S+)/m)?.[1] ?? '');
  const deps = requireBlock.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//'));
  const foreign = deps.filter((d) => !d.includes('primebrick-decimal-go'));
  check('A2 zero foreign runtime deps (decimal-go is the only admitted require — ratified graph D-GO2)',
    existsSync(gomodPath) && foreign.length === 0,
    `foreign requires: ${foreign.join(', ') || '(go.mod missing)'}`);
}
{
  const missing = ['Dockerfile', 'scripts/chain.sh', 'scripts/chain-container.sh', 'VERSION', '.github/workflows/ci.yml', '.github/workflows/release.yml', 'AGENTS.md'].filter((f) => !existsSync(`${CORE}/${f}`));
  check('A3 boilerplate physics replicated (Dockerfile/chain/VERSION/ci/release/AGENTS)',
    missing.length === 0, `missing: ${missing.join(', ') || 'repo absent'}`);
}
{
  const files = existsSync(CORE) ? readdirSync(CORE).filter((f) => f.endsWith('.go') && !f.endsWith('_test.go')) : [];
  const hits = files.filter((f) => readFileSync(`${CORE}/${f}`, 'utf8').includes('"encoding/json"'));
  check('A4 encoding/json absent from non-test codec sources (excluded by construction, D-GO6)',
    existsSync(CORE) && hits.length === 0, `encoding/json imported in: ${hits.join(',') || '(repo absent)'}`);
}

// ── B: THE measurement — 45 golden vectors through the real harness ─────────
console.log('— B: harness measurement (the end-user proof)');
mkdirSync(OUT_DIR, { recursive: true });
const reportPath = 'harness/out/go-w02/ext-json.go.json';
const meas = run('bun', ['harness/run.ts', 'golden/ext-json/vectors.json', 'harness/testees/go/ext-json.go', reportPath],
  { cwd: SPEC_REPO, timeout: 600000 });
let totals = null;
try { totals = JSON.parse(readFileSync(`${SPEC_REPO}/${reportPath}`, 'utf8')).totals; } catch { }
check('B1 ext-json go measurement: 45/45 pass through the central harness in the pinned container',
  totals !== null && totals.pass === 45 && totals.fail === 0,
  totals ? `pass ${totals.pass} fail ${totals.fail}` : `no report — stderr: ${meas.err.slice(-300)}`);
{
  // positive control: one tampered expectation in a COPY must turn the run red —
  // the go measurement pipeline must be able to see failure, or green proves nothing
  const tmp = join(tmpdir(), `gow02-posctl-${RUN}`);
  mkdirSync(tmp, { recursive: true });
  const vectors = JSON.parse(readFileSync(`${SPEC_REPO}/golden/ext-json/vectors.json`, 'utf8'));
  vectors.ser[0].wire = '{"v":43}'; // ser/int-small truth is {"v":42}
  const tv = join(tmp, 'vectors.json');
  writeFileSync(tv, JSON.stringify(vectors));
  const ctl = run('bun', ['harness/run.ts', tv.replace(/\\/g, '/'), 'harness/testees/go/ext-json.go', 'harness/out/go-w02/posctl.go.json'],
    { cwd: SPEC_REPO, timeout: 600000 });
  let ctlTotals = null;
  try { ctlTotals = JSON.parse(readFileSync(`${SPEC_REPO}/harness/out/go-w02/posctl.go.json`, 'utf8')).totals; } catch { }
  check('B2 positive control: one tampered expectation turns the measurement red (the pipeline can fail)',
    ctlTotals !== null && ctlTotals.fail >= 1,
    ctlTotals ? `fail count ${ctlTotals.fail}` : `no control report — stderr: ${ctl.err.slice(-200)}`);
  rmSync(tmp, { recursive: true, force: true });
}

// ── C: harness machinery — the .go target exists and is containerized ───────
console.log('— C: harness machinery extension');
const runts = existsSync(`${SPEC_REPO}/harness/run.ts`) ? readFileSync(`${SPEC_REPO}/harness/run.ts`, 'utf8') : '';
check('C1 run.ts carries the .go docker target branch (additive per-language extension)',
  runts.includes('.go') && /goDockerTesteeCommand/.test(runts), 'no go docker target in run.ts');
check('C2 composite testee: harness/testees/go/ with go.mod + main.go + ext-json.go adapter',
  existsSync(`${SPEC_REPO}/harness/testees/go/go.mod`) && existsSync(`${SPEC_REPO}/harness/testees/go/main.go`) && existsSync(`${SPEC_REPO}/harness/testees/go/ext-json.go`),
  'composite files missing');
{
  const cacheOk = /primebrick-go-/.test(runts) && /GOCACHE|go-build|go-testee/.test(runts);
  check('C3 compilation artifacts in linux-native volumes, never the NTFS bind (virtiofs wall doctrine)',
    cacheOk, 'no linux-native cache volume wiring found in the go target');
}
{
  const compositeMod = existsSync(`${SPEC_REPO}/harness/testees/go/go.mod`) ? readFileSync(`${SPEC_REPO}/harness/testees/go/go.mod`, 'utf8') : '';
  check('C4 composite path-references the implementation constellation (replace directives — measurement against lane state, never published releases)',
    compositeMod.includes('replace') && compositeMod.includes('primebrick-v3-core-go'),
    'replace directives missing in composite go.mod');
}

// ── D: the matrix — the public artifact the auditor reads ───────────────────
console.log('— D: compliance matrix go column');
const bcPath = `${SPEC_REPO}/tools/build-compliance.ts`;
const bc = existsSync(bcPath) ? readFileSync(bcPath, 'utf8') : '';
check('D1 GO_TESTEES registered in build-compliance.ts AFTER the measurement exists (never before — registration doctrine)',
  /GO_TESTEES[^}]*ext-json/s.test(bc), 'GO_TESTEES with ext-json not found');
const mdPath = `${SPEC_REPO}/compliance/matrix.md`;
const md = existsSync(mdPath) ? readFileSync(mdPath, 'utf8') : '';
{
  const headerOk = /^\| surface \| ts \| py \| cs \| rs \| go \|$/m.test(md);
  const extRow = md.split('\n').find((l) => l.startsWith('| ext-json '));
  const rowOk = extRow ? extRow.split('|')[6]?.trim() === '+' : false;
  check('D2 matrix.md: go column in header AND ext-json row shows + in the go position',
    headerOk && rowOk, `header go-col: ${headerOk}, ext-json row: ${extRow ?? 'missing'}`);
}
const mjPath = `${SPEC_REPO}/compliance/matrix.json`;
let mj = null;
try { mj = JSON.parse(readFileSync(mjPath, 'utf8')); } catch { }
{
  const surf = mj?.surfaces?.find((s) => s.surface === 'ext-json');
  const goCases = surf?.cases?.filter((c) => c.go === true).length ?? 0;
  check('D3 matrix.json: ext-json totals_go pass 45 fail 0, every case go:true',
    surf && surf.totals_go?.pass === 45 && surf.totals_go?.fail === 0 && goCases === 45,
    surf ? `totals_go=${JSON.stringify(surf.totals_go)} go-true-cases=${goCases}` : 'matrix.json unreadable/surface missing');
}
{
  // foreign-truth invariant: the ONLY difference vs develop is the go column.
  let verdict = 'unverified';
  try {
    const dev = execFileSync('git', ['show', 'origin/develop:compliance/matrix.json'], { cwd: SPEC_REPO, encoding: 'utf8', timeout: 30000 });
    const dm = JSON.parse(dev);
    let foreignDiffs = 0;
    for (const s of mj?.surfaces ?? []) {
      const ds = dm.surfaces.find((x) => x.surface === s.surface);
      if (!ds) { foreignDiffs++; continue; }
      for (const c of s.cases) {
        const dc = ds.cases.find((x) => x.name === c.name);
        if (!dc) { foreignDiffs++; continue; }
        for (const lang of ['ts', 'py', 'cs', 'rs']) if (c[lang] !== dc[lang]) foreignDiffs++;
      }
      for (const lang of ['ts', 'py', 'cs', 'rs']) {
        if (JSON.stringify(s[`totals_${lang}`] ?? null) !== JSON.stringify(ds[`totals_${lang}`] ?? null)) foreignDiffs++;
      }
    }
    verdict = foreignDiffs === 0 ? 'clean' : `${foreignDiffs} foreign cell diffs`;
    check('D4 foreign truth untouched: zero diffs in ts/py/cs/rs cells vs develop (the only diff is the go column)',
      foreignDiffs === 0 && (mj?.surfaces?.length ?? 0) > 0, verdict);
  } catch (e) {
    check('D4 foreign truth untouched: zero diffs in ts/py/cs/rs cells vs develop', false, `develop comparison failed: ${String(e).slice(0, 200)}`);
  }
}
{
  const specSrc = existsSync(`${SPEC_REPO}/specs/compliance-matrix.spec.ts`) ? readFileSync(`${SPEC_REPO}/specs/compliance-matrix.spec.ts`, 'utf8') : '';
  check('D5 spec oracle registration: GO_MEASURED tables mirror the measurement (compliance-matrix.spec.ts)',
    /GO_MEASURED_SURFACES[^`]*ext-json/s.test(specSrc), 'GO_MEASURED_SURFACES with ext-json not found in spec oracle');
}

// ── E: the library passes its own governed chain ────────────────────────────
console.log('— E: chain green in the pinned container');
{
  const chain = existsSync(`${CORE}/scripts/chain-container.sh`)
    ? run('bash', ['scripts/chain-container.sh'], { cwd: CORE, timeout: 900000 })
    : { code: 127, out: '', err: 'chain-container.sh missing' };
  check('E1 core-go full enforcement chain green (fmt/vet/staticcheck/build/test+race/gosec/vulncheck/licenses/sbom)',
    chain.code === 0, `rc=${chain.code} — tail: ${(chain.out + chain.err).slice(-300)}`);
}

// ── verdict ─────────────────────────────────────────────────────────────────
console.log(`\n=== go-extjson.spec: ${pass} pass, ${fail} fail ===`);
if (failures.length) console.log(`failing: ${failures.join(', ')}`);
process.exit(fail ? 1 : 0);
