/**
 * go-fabric-crypto.spec — GO-W04: fabric-crypto in core-go, end-user contract.
 *
 * THE END-USERS HERE ARE THREE:
 *
 *   1. the FUTURE SERVICE AUTHOR consuming `primebrick-v3-core-go` — the
 *      fabric encryption primitives must exist as a typed, zero-dependency
 *      API: `core.DeriveMessageKey` (HMAC-SHA256 split-key derivation),
 *      `core.SealEnvelope`/`core.OpenEnvelope`/`core.RewrapEnvelope`
 *      (AES-256-GCM AEAD envelopes), `core.IsEnvelope` and the wire-shape
 *      structs, plus the contract error types whose messages are the wire
 *      contract itself. The consumer never learns whether the logic was
 *      hand-written or converter-generated: the conformance harness (the
 *      byte-exact judge) decides — 16/16 on the fabric-crypto golden, the
 *      same measure the TS reference and the rs/cs lanes pass;
 *
 *   2. the LANE MAINTAINER — the conversion pipeline carries two more go
 *      targets (`src/nats/message-envelope.ts` 8 converted symbols + 3
 *      converted error types + 2 motivated exclusions = 13 accounted;
 *      `src/nats/message-key-provider.ts` 1 converted symbol + 6 motivated
 *      exclusions = 7 accounted): `generate/verify/coverage --lang go`
 *      execute inside the lane testbox container, the generated artifacts
 *      are sacred (byte-identical regeneration or RED), the coverage report
 *      accounts every discovered symbol as fragment or excluded-with-
 *      motivation — never unresolved;
 *
 *   3. the CONSUMER OF THE WIRE — every message crossing the fabric is
 *      sealed inside these envelopes (arch/nats-durability): a go service
 *      that misderives a key, misassembles the wire shape, or misverifies
 *      the GCM tag is not a bug — it is a fabric-wide security incident.
 *      The golden negative cases are the proof that tampered ciphertext,
 *      wrong keys and unknown generations are REJECTED with the exact
 *      contract error strings, never delivered.
 *
 * Zero-dependency verdict (the wave's explicit deliverable, census-closed):
 * the entire crypto plane is go stdlib — crypto/aes + crypto/cipher (GCM),
 * crypto/hmac + crypto/sha256, crypto/rand, encoding/base64, encoding/hex.
 * No admission, no external module: core-go keeps decimal-go as its only
 * external dependency (ratified graph D-GO2).
 *
 * Measurement doctrine: identical to GO-W03 — the converter executes INSIDE
 * the lane testbox container on linux-native shadow volumes (never copied,
 * never consumed from the host), go compilation artifacts live in
 * linux-native cache volumes, the harness measurement executes inside the
 * testbox through the bind-mounted host socket. Anti-orphan by construction:
 * deterministic container name, force-removed before start.
 *
 * RED at writing: the conversion manifest carries only the ext-json go
 * target — generate knows nothing about the crypto modules, the generated
 * files do not exist, the harness measure cannot even compile the adapter.
 * Positive controls mutate then restore: regeneration is deterministic, so
 * restore-by-regeneration is exact by construction.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';

const LANE = 'D:/git/primebrick/_lanes/go';
const CONVERTER = `${LANE}/primebrick-v3-polyglot-converter`;
const CORE_GO = `${LANE}/primebrick-v3-core-go`;
const SPEC_REPO = `${LANE}/primebrick-v3-fabric-spec`;
const GEN_ENVELOPE = `${CORE_GO}/internal/generated/messageenvelope.go`;
const GEN_KEYPROV = `${CORE_GO}/internal/generated/messagekeyprovider.go`;
const GEN_EXTJSON = `${CORE_GO}/internal/generated/extjson.go`;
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

console.log('=== GO-W04 fabric-crypto spec — end-user contract ===\n');

// ── testbox provisioning: identical shadow-volume shape as GO-W03 ──────────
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

let ready = false;
if (cid) {
  for (let i = 0; i < 20 && !ready; i++) {
    ready = docker(['exec', cid, 'test', '-f', '/tmp/.testbox-ready']).code === 0;
    if (!ready) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 3000);
  }
}
if (!ready && cid) {
  const logs = docker(['logs', cid]);
  console.log(`  evidence: logs=${(logs.out + logs.err).slice(0, 300) || '(empty)'}`);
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
const CONV_IN_BOX = '/ws/_lanes/go/primebrick-v3-polyglot-converter';

// ── A: the conversion pipeline carries the crypto targets ──────────────────
console.log('\n— A: converter pipeline `--lang go` with the crypto targets (in-container)');
if (ready) {
  const tc = inBox(CONV_IN_BOX, 'bun run typecheck 2>&1');
  check('A1 converter typecheck green in-container', tc.code === 0, tc.out.split('\n').slice(-3).join(' | ').slice(0, 300));

  // tail -60 never truncates the failing test NAME (44 inline lines + summary fit);
  // exit ${PIPESTATUS[0]} propagates bun's real exit code through the pipe — a bare
  // pipeline would report tail's 0 even when tests fail, making the evidence lie.
  const bt = inBox(CONV_IN_BOX, 'bun test test/lang-filter.test.ts test/go-emit.test.ts test/rs-emit.test.ts test/skeleton.test.ts 2>&1 | tail -60; exit ${PIPESTATUS[0]}');
  const btPass = bt.out.match(/(\d+) pass/);
  const btFail = bt.out.match(/(\d+) fail/);
  check('A2 lane-scoped converter unit tests green in-container (lang-filter/go-emit/rs-emit/skeleton)',
    bt.code === 0 && btPass && Number(btPass[1]) > 0 && btFail && Number(btFail[1]) === 0,
    `exit=${bt.code} tail: ${bt.out.split('\n').slice(-12).join(' | ').slice(0, 500)}`);

  const gen = inBox(CONV_IN_BOX, 'bun run generate --lang go 2>&1');
  check('A3 generate --lang go writes BOTH crypto artifacts (envelope + key provider)',
    gen.code === 0 && existsSync(GEN_ENVELOPE) && existsSync(GEN_KEYPROV),
    `exit=${gen.code}: ${(gen.out + gen.err).split('\n').slice(-4).join(' | ').slice(0, 300)} envelope=${existsSync(GEN_ENVELOPE)} keyprov=${existsSync(GEN_KEYPROV)}`);

  const env = existsSync(GEN_ENVELOPE) ? readFileSync(GEN_ENVELOPE, 'utf8') : '';
  check('A4 envelope artifact: auto-generated banner + zero external deps beyond decimal/stdlib (zero-dep verdict enforced)',
    env.includes('<auto-generated>') && !/^\s*[a-z0-9.-]+\s+"github\.com\/(?!michaelsogos)/m.test(env) && !env.includes('golang.org/x/'),
    env ? 'banner missing or an external import leaked into the generated crypto' : 'artifact missing');

  const ver = inBox(CONV_IN_BOX, 'bun run verify --lang go 2>&1');
  check('A5 verify --lang go GREEN byte-identical', ver.code === 0 && ver.out.includes('GREEN'),
    `exit=${ver.code}: ${(ver.out + ver.err).split('\n').slice(-3).join(' | ').slice(0, 250)}`);

  // coverage accounting — the honest inventory per module. Discovery is
  // language-independent (same ts-morph walk the rs lane went through), so
  // the totals are contract, not aspiration:
  //   ext-json:         2 fragment + 10 excluded = 12 (unchanged from GO-W03)
  //   message-envelope: 11 fragment (8 symbols + 3 error types) + 2 excluded = 13
  //   key-provider:     1 fragment + 7 excluded = 8 (activeMessageKeyProvider discovered by the machine)
  const cov = inBox(CONV_IN_BOX, 'bun run coverage --lang go >/dev/null 2>&1; echo rc=$?');
  const covReport = `${CONVERTER}/coverage-report-go.json`;
  let covStats = { unresolved: -1, fragment: -1, excluded: -1, total: -1, targets: 0 };
  if (existsSync(covReport)) {
    const r = JSON.parse(readFileSync(covReport, 'utf8'));
    const all = (r.targets ?? []).flatMap((t) => t.symbols ?? []);
    covStats = {
      unresolved: all.filter((s) => s.status === 'unresolved').length,
      fragment: all.filter((s) => s.status === 'fragment').length,
      excluded: all.filter((s) => s.status === 'excluded').length,
      total: all.length,
      targets: (r.targets ?? []).length,
    };
  }
  check('A6 coverage-report-go.json: zero unresolved across 3 targets, 14 fragment + 19 excluded = 33 symbols accounted',
    cov.code === 0 && covStats.unresolved === 0 && covStats.fragment === 14 && covStats.excluded === 19 && covStats.total === 33 && covStats.targets === 3,
    `stats: ${JSON.stringify(covStats)} report ${existsSync(covReport) ? 'present' : 'missing'}`);

  // sibling-lane non-regression — same deterministic-pipeline argument as GO-W03
  const EMISSION_FILES = ['src/csharp-emit.ts', 'src/support-emit.ts', 'src/rs-emit.ts', 'src/rs-support-emit.ts',
    'src/transpile.ts', 'src/skeleton-emit.ts', 'src/convert-class.ts', 'src/convert-expr.ts', 'src/convert-module.ts',
    'src/convert-stmt.ts', 'src/ir.ts', 'src/parse.ts', 'src/megaframe-keys.ts'];
  const missing = EMISSION_FILES.filter((f) => !existsSync(`${CONVERTER}/${f}`));
  const diffOut = run('git', ['diff', 'origin/develop...HEAD', '--', ...EMISSION_FILES], { cwd: CONVERTER });
  check('A7 cs/rs emission paths byte-untouched vs develop (deterministic pipelines cannot regress what they never change)',
    missing.length === 0 && diffOut.code === 0 && diffOut.out === '',
    missing.length ? `guard: files missing ${missing.join(',')}` : `unexpected emission-path diff: ${diffOut.out.slice(0, 200) || diffOut.err.slice(0, 150)}`);
} else {
  for (const n of ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7']) check(n + ' (blocked — no testbox)', false, 'testbox never ready');
}

// ── B: generated artifact quality — gofmt-stable, chain green ───────────────
console.log('\n— B: artifact quality in the go dev container (linux-native caches)');
const GOIMG = 'primebrick-v3-core-go:dev';
const goVol = ['-v', 'primebrick-go-mod-cache:/go/pkg/mod', '-v', 'primebrick-go-build-cache:/root/.cache/go-build'];
if (existsSync(GEN_ENVELOPE)) {
  const fmt = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-core-go', GOIMG,
    'bash', '-c', 'gofmt -l internal/generated/ 2>&1']);
  check('B1 generated artifacts are gofmt-stable (gofmt -l empty)', fmt.code === 0 && fmt.out === '',
    `gofmt lists: ${fmt.out.slice(0, 150)} rc=${fmt.code}`);

  const chain = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-core-go', GOIMG,
    'bash', 'scripts/chain.sh'], { timeout: 600000 });
  check('B2 core-go chain green with the crypto generated surface', chain.code === 0,
    `chain tail: ${(chain.out + chain.err).split('\n').slice(-4).join(' | ').slice(0, 300)}`);
} else {
  check('B1 (blocked — no artifact)', false, 'generate never wrote the artifacts');
  check('B2 (blocked — no artifact)', false, 'generate never wrote the artifacts');
}

// ── C: end-user behavioral proof — the conformance measure that matters ────
console.log('\n— C: end-user behavioral proof through the central harness');
{
  const adapterExists = existsSync(`${SPEC_REPO}/harness/testees/go/fabric-crypto.go`);
  // -o /tmp is load-bearing: a bare `go build` in a main package writes the
  // executable into the testee directory THROUGH the rw bind mount — the spec
  // itself was polluting the host source tree with a stray binary every run.
  const build = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-fabric-spec/harness/testees/go', GOIMG,
    'bash', '-c', 'go build -o /tmp/composite-probe . 2>&1'], { timeout: 300000 });
  check('C1 fabric-crypto adapter exists and the composite testee compiles against generated-backed core-go',
    adapterExists && build.code === 0,
    `adapter file ${adapterExists ? 'present' : 'MISSING'} — build: ${(build.out + build.err).split('\n').slice(-3).join(' | ').slice(0, 250)}`);

  // THE measure of the wave: fabric-crypto 16/16 — key derivation byte-exact
  // (HMAC-SHA256 is algorithm-defined), seal wire byte-exact with fixed iv
  // (envelope shape + ext-json assembly + AES-256-GCM tag-in-tail), open
  // round-trip byte-exact (the codec exercised twice per case), negatives
  // condemned with the exact contract error strings.
  const reportRel = 'harness/out/go-w04-fabric-crypto.go.json';
  const reportPath = `${SPEC_REPO}/${reportRel}`;
  rmSync(reportPath, { force: true });
  const measure = ready
    ? inBox('/ws/_lanes/go/primebrick-v3-fabric-spec',
        `bun harness/run.ts golden/crypto/vectors.json harness/testees/go/fabric-crypto.go ${reportRel} 2>&1`)
    : { code: -1, out: '', err: 'no testbox' };
  if (existsSync(reportPath)) {
    const rep = JSON.parse(readFileSync(reportPath, 'utf8'));
    check('C2 conformance harness fabric-crypto go: PASS 16 FAIL 0 on the GENERATED crypto',
      rep.totals?.pass === 16 && rep.totals?.fail === 0,
      `pass=${rep.totals?.pass} fail=${rep.totals?.fail}` +
      (rep.totals?.fail > 0 ? ' — first failures: ' + (rep.cases ?? []).filter((c) => c.verdict === 'fail').slice(0, 2).map((c) => `${c.id}: ${(c.detail ?? '').slice(0, 120)}`).join(' | ') : ''));
  } else {
    check('C2 conformance harness fabric-crypto go: PASS 16 FAIL 0 on the GENERATED crypto', false,
      `no report — runner exit=${measure.code}: ${(measure.out + measure.err).split('\n').slice(-3).join(' | ').slice(0, 200)}`);
  }

  // non-regression of the shared dependency: the ext-json codec carries the
  // crypto wire both ways — its 45/45 must stay green byte-identically.
  const xreportRel = 'harness/out/go-w04-extjson-nonreg.go.json';
  const xreportPath = `${SPEC_REPO}/${xreportRel}`;
  rmSync(xreportPath, { force: true });
  if (ready) {
    inBox('/ws/_lanes/go/primebrick-v3-fabric-spec',
      `bun harness/run.ts golden/ext-json/vectors.json harness/testees/go/ext-json.go ${xreportRel} 2>&1`);
  }
  if (existsSync(xreportPath)) {
    const rep = JSON.parse(readFileSync(xreportPath, 'utf8'));
    check('C3 ext-json non-regression: PASS 45 FAIL 0 (the codec under the crypto wire)',
      rep.totals?.pass === 45 && rep.totals?.fail === 0, `pass=${rep.totals?.pass} fail=${rep.totals?.fail}`);
  } else {
    check('C3 ext-json non-regression: PASS 45 FAIL 0 (the codec under the crypto wire)', false, 'no report');
  }
}

// ── D: positive controls — the sacred artifacts and the ledger really bite ──
console.log('\n— D: positive controls (mutate → measure RED → restore → measure GREEN)');
if (ready && existsSync(GEN_ENVELOPE)) {
  // D1: hand-edit the envelope artifact — verify must go RED; regenerate restores
  const backup = `${GEN_ENVELOPE}.specbackup`;
  copyFileSync(GEN_ENVELOPE, backup);
  writeFileSync(GEN_ENVELOPE, readFileSync(GEN_ENVELOPE, 'utf8') + '// hand-edit probe\n');
  const verEdit = inBox(CONV_IN_BOX, 'bun run verify --lang go 2>&1');
  const redSeen = verEdit.code !== 0 && (verEdit.out + verEdit.err).includes('DRIFT');
  copyFileSync(backup, GEN_ENVELOPE);
  const regen = inBox(CONV_IN_BOX, 'bun run generate --lang go >/dev/null 2>&1 && bun run verify --lang go 2>&1');
  check('D1 hand-edit detected RED by verify, regeneration restores GREEN byte-exact',
    redSeen && regen.code === 0 && regen.out.includes('GREEN'),
    `redSeen=${redSeen} restore: exit=${regen.code} ${regen.out.split('\n').slice(-2).join(' | ').slice(0, 200)}`);
  rmSync(backup, { force: true });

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
    rmSync(ledgerBackup, { force: true });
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

// ── E: ext-json artifact untouched — additive wave, never a mutation ────────
{
  const xt = existsSync(GEN_EXTJSON) ? readFileSync(GEN_EXTJSON, 'utf8') : '';
  check('E1 the ext-json artifact still carries its own banner — the wave is additive on the generated surface',
    xt.includes('<auto-generated>') && xt.includes('pipeline-version'),
    'extjson.go missing or corrupted — the wave must never mutate the existing generated artifact semantics');
}

console.log(`\n=== GO-W04 spec: ${pass} PASS ${fail} FAIL ===`);
if (failures.length) console.log('failures:', failures.join(' | '));
process.exit(fail === 0 ? 0 : 1);
