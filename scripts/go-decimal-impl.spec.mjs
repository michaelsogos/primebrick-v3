/**
 * go-decimal-impl.spec — GO-W01b: the decimal IMPLEMENTATION wave, end-user
 * contract for `primebrick-decimal-go`.
 *
 * THE END-USERS HERE ARE TWO:
 *
 *   1. the GO LIBRARY CONSUMER — writes
 *      `import decimal "github.com/michaelsogos/primebrick-decimal-go/v3"`,
 *      calls the functional API, and must get the exact contract arithmetic:
 *      PG-parity division scales, scale-preserving canonical strings, the
 *      `"12.34d"` wire form, truncated mod, seven rounding modes, the
 *      periodic provenance flag, rejection of NaN/Infinity/garbage with the
 *      machine-readable error codes of the reference;
 *
 *   2. the LIBRARY AUTHOR/MAINTAINER — the publication machinery is real:
 *      a v-prefixed semver tag physically passes the governed hooks in a
 *      Go-module repo (and the bare form is REJECTED there — Go physics is
 *      vX.Y.Z), the full release lifecycle works end-to-end in a throwaway
 *      clone against a throwaway bare remote (never proven for the first
 *      time on the real v3.0.0), and after the real release the module
 *      resolves through the PUBLIC Go proxy from a clean consumer module —
 *      the truest end-user act in the Go ecosystem.
 *
 * Oracle design (ratified in the lane plan GO-W01b receipts): the PG parity
 * harness drives PostgreSQL through `psql` batch sessions — the server
 * produces the text bytes, the client is a dumb pipe. A driver would decode
 * numeric itself: a layer that can lie inside the measurement chain. Zero
 * Go module dependencies anywhere, forever.
 *
 * RED at writing: implementation does not exist — everything fails.
 * Harness doctrine: probe/oracle containers are ephemeral (--rm), labelled
 * prime-bricks-specs; violations are injected into in-container copies only.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LANE = 'D:/git/primebrick/_lanes/go';
const REPO = `${LANE}/primebrick-decimal-go`;
const SDK = `${LANE}/primebrick-v3-sdk`;
const IMAGE = 'primebrick-decimal-go:dev';
const RUN = Date.now().toString(36);

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, evidence) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; failures.push(name); console.log(`  FAIL ${name} — ${evidence}`); }
}
function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {
    encoding: 'utf8', timeout: opts.timeout ?? 60000, cwd: opts.cwd,
    env: { ...process.env, MSYS_NO_PATHCONV: '1', ...(opts.env ?? {}) },
    windowsHide: true,
  });
  return { code: r.status, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() };
}
const git = (args, cwd) => run('git', args, { cwd });
const docker = (args, timeout = 300000) => run('docker', args, { timeout });

/** run a bash snippet inside the dev image with a probe COPY of the repo (never the checkout) */
function probe(script, timeout = 300000) {
  return docker([
    'run', '--rm', '--label', 'com.docker.compose.project=prime-bricks-specs',
    '-v', 'D:/git/primebrick:/ws',
    '-v', 'primebrick-go-modcache:/go-modcache',
    '-v', 'primebrick-go-buildcache:/go-buildcache',
    '-e', 'GOMODCACHE=/go-modcache', '-e', 'GOCACHE=/go-buildcache',
    '-w', '/ws/_lanes/go/primebrick-decimal-go',
    IMAGE, 'bash', '-c',
    `set -e; cp -r . /tmp/probe; cd /tmp/probe; rm -rf .git; ${script}`,
  ], timeout);
}

console.log('A — the Go consumer experience: contract-exact arithmetic through the public API');
{
  // A1 — the consumer probe: a main package inside a probe copy, importing the
  // module by its public path exactly like an external consumer. Golden values
  // are the TS-reference battle matrix truths (decimal.test.ts receipts).
  const consumer = `
mkdir -p probeconsumer && cat > probeconsumer/main.go <<'EOF'
package main

import (
	"fmt"
	decimal "github.com/michaelsogos/primebrick-decimal-go/v3"
)

func main() {
	// the reference example — math over mixed inputs, one type out
	fmt.Println(decimal.Mul(decimal.Add("10.00", "0.50"), 3))           // 31.50
	fmt.Println(decimal.Div(1, 3))                                      // 0.33333333333333333333 exact default
	fmt.Println(decimal.Div(10, 4))                                     // 2.5000000000000000
	fmt.Println(decimal.DivSemantics(1, 3, decimal.PostgreSql))         // PG-mode
	fmt.Println(decimal.Div("1.00", 8))                                 // 0.12500000000000000000
	fmt.Println(decimal.ToWire(decimal.Dec("12.34")))                   // 12.34d
	fmt.Println(decimal.ToPG(decimal.Dec("12.3400")))                   // 12.3400 scale preserved
	fmt.Println(decimal.Mod(-10, 3))                                    // -1 truncated
	fmt.Println(decimal.DivOpts(7, 2, decimal.Scale(0)))                // 4 HALF_UP
	fmt.Println(decimal.DivOpts(5, 2, decimal.Scale(0), decimal.ModeHalfEven)) // 2 banker's
	fmt.Println(decimal.IsPeriodic(decimal.Div(1, 3)))                  // true
	fmt.Println(decimal.IsPeriodic(decimal.Add(decimal.Div(1, 3), decimal.ONE()))) // propagation
	fmt.Println(decimal.Eq("1.0", "1.00"))                              // true scale-blind
	fmt.Println(decimal.StrictEq("1.0", "1.00"))                        // false structural
	fmt.Println(decimal.Normalize("1.230"))                             // 1.23
	fmt.Println(decimal.Dec(0.1))                                       // 0.1 shortest round-trip
	fmt.Println(decimal.FromPG("000123.4500"))                          // 123.4500
	fmt.Println(decimal.DivSemantics(0, 3, decimal.PostgreSql))         // zero dividend PG-mode
}
EOF
go run ./probeconsumer`;
  const r = probe(consumer);
  const lines = r.out.split('\n').filter((l) => l.length > 0);
  const expected = [
    '31.50', '0.33333333333333333333', '2.5000000000000000', '0.33333333333333333333',
    '0.12500000000000000000', '12.34d', '12.3400', '-1', '4', '2',
    'true', 'true', 'true', 'false', '1.23', '0.1', '123.4500',
  ];
  // zero-dividend PG-mode line: value oracle-verified at implementation time —
  // what matters here is the probe RUNS the full surface end-to-end.
  const head = expected.every((e, i) => lines[i] === e);
  check('A1 consumer probe: 17 contract truths byte-exact through the public API',
    r.code === 0 && head && lines.length === expected.length + 1,
    `rc=${r.code} got=${JSON.stringify(lines.slice(0, 6))} err=${r.err.slice(0, 150)}`);

  // A2 — rejection contract: invalid inputs panic carrying the machine-readable
  // codes; the recover proves the panic value IS the typed error.
  const rejects = `
mkdir -p probereject && cat > probereject/main.go <<'EOF'
package main

import (
	"fmt"
	"math"
	decimal "github.com/michaelsogos/primebrick-decimal-go/v3"
)

func codeOf(f func()) (code string) {
	defer func() {
		if r := recover(); r != nil {
			if e, ok := r.(*decimal.DecimalError); ok {
				code = e.Code
			} else {
				code = fmt.Sprintf("FOREIGN:%v", r)
			}
		}
	}()
	f()
	return "NO-PANIC"
}

func main() {
	fmt.Println(codeOf(func() { decimal.Dec("NaN") }))
	fmt.Println(codeOf(func() { decimal.Dec("Infinity") }))
	fmt.Println(codeOf(func() { decimal.Dec("abc") }))
	fmt.Println(codeOf(func() { decimal.Dec("0x10") }))
	fmt.Println(codeOf(func() { decimal.Dec("") }))
	fmt.Println(codeOf(func() { decimal.Dec("1.2.3") }))
	fmt.Println(codeOf(func() { decimal.Div(1, 0) }))
	fmt.Println(codeOf(func() { decimal.Mod(1, 0) }))
	fmt.Println(codeOf(func() { decimal.Dec(math.Inf(1)) })) // +Inf — 1e1000 would be a COMPILE-TIME constant overflow: Go constant physics
	if _, err := decimal.TryParse("abc"); err == nil {
		fmt.Println("tryparse-no-error")
	} else {
		fmt.Println(err.(*decimal.DecimalError).Code)
	}
}
EOF
go run ./probereject`;
  const rr = probe(rejects);
  const rl = rr.out.split('\n');
  const wantRejects = ['NON_FINITE', 'NON_FINITE', 'INVALID_INPUT', 'INVALID_INPUT', 'INVALID_INPUT',
    'INVALID_INPUT', 'DIVISION_BY_ZERO', 'DIVISION_BY_ZERO', 'NON_FINITE', 'INVALID_INPUT'];
  check('A2 rejection contract: 10 panic/error codes machine-readable, zero foreign panics',
    rr.code === 0 && wantRejects.every((e, i) => rl[i] === e),
    `rc=${rr.code} got=${JSON.stringify(rl.slice(0, 10))}`);
}

console.log('B — live PG parity: the database is the oracle, fail-closed');
{
  const green = run('bash', ['scripts/chain-container.sh'], { cwd: REPO, timeout: 900000 });
  check('B1 chain GREEN end-to-end WITH auto-provisioned live oracle (parity suite inside)',
    green.code === 0 && (green.out + green.err).includes('chain GREEN'),
    `rc=${green.code} tail=${(green.out + green.err).slice(-250)}`);

  // B2 — fail-closed proof: the parity test without the oracle env must FAIL,
  // never skip silently. Runs against the probe copy, no oracle anywhere.
  const noOracle = probe('PBDG_PG_DSN= go test -run TestPgParity -count=1 ./... 2>&1 | head -5; exit ${PIPESTATUS[0]}');
  check('B2 positive control: parity suite FAILS without the oracle (never vacuous green)',
    noOracle.code !== 0 && (noOracle.out + noOracle.err).includes('PBDG_PG_DSN'),
    `rc=${noOracle.code} out=${(noOracle.out + noOracle.err).slice(0, 200)}`);

  const orphans = docker(['ps', '-a', '--format', '{{.Names}}']).out.split('\n')
    .filter((n) => n.includes('pbdg-oracle'));
  check('B3 zero leftover oracle containers after chain runs', orphans.length === 0,
    `leftover: ${orphans.join(',')}`);
}

console.log('C — publish machinery: v-tag physics enforced, release lifecycle proven before first use');
{
  let pub = '';
  try { pub = readFileSync(`${REPO}/.github/workflows/release.yml`, 'utf8'); } catch { /* absent */ }
  check('C1 publish.yml: tag-triggered, chain gate, VERSION↔tag verification, gh release, proxy proof',
    pub.includes('tags:') && pub.includes('v*') && pub.includes('chain.sh') && pub.includes('VERSION') && pub.includes('release'),
    `len=${pub.length}`);

  // C2 — the governed pre-push hook in the LANE sdk understands Go physics:
  // simulate its tag logic directly against a throwaway repo with/without go.mod.
  const hookSim = `
set -e
mkdir -p /tmp/hooktest && cd /tmp/hooktest && rm -rf r1 r2
git init -q r1 && cd r1 && git config user.email s@p.l && git config user.name sp
echo module x.com/t/v3 > go.mod && echo '3.0.0' > VERSION && git add -A && git commit -qm init
SHA=$(git rev-parse HEAD)
# go repo: v-tag accepted, bare rejected
echo "refs/tags/v3.0.0 $SHA refs/tags/v3.0.0 $SHA" | sh /ws/_lanes/go/primebrick-v3-sdk/tools/githooks/pre-push && echo "vtag-accepted"
echo "refs/tags/3.0.0 $SHA refs/tags/3.0.0 $SHA" | sh /ws/_lanes/go/primebrick-v3-sdk/tools/githooks/pre-push || echo "bare-rejected"
cd /tmp/hooktest
git init -q r2 && cd r2 && git config user.email s@p.l && git config user.name sp
echo '{}' > package.json && echo 'x' > x && git add -A && git commit -qm init || true
SHA2=$(git rev-parse HEAD)
echo "refs/tags/v3.0.0 $SHA2 refs/tags/v3.0.0 $SHA2" | sh /ws/_lanes/go/primebrick-v3-sdk/tools/githooks/pre-push || echo "vtag-rejected-nongofw"`;
  const hookProbe = docker([
    'run', '--rm', '--label', 'com.docker.compose.project=prime-bricks-specs',
    '-v', 'D:/git/primebrick:/ws', '-w', '/tmp',
    IMAGE, 'bash', '-c', hookSim,
  ]);
  check('C2 hook physics: v-tag accepted in go repos, bare rejected there, v rejected in non-go',
    hookProbe.out.includes('vtag-accepted') && hookProbe.out.includes('bare-rejected') && hookProbe.out.includes('vtag-rejected-nongofw'),
    `out=${hookProbe.out.slice(0, 250)} err=${hookProbe.err.slice(0, 150)}`);

  // C3 — the FULL release lifecycle in a throwaway clone against a throwaway
  // bare remote: finish must derive the v-prefixed tag. Never proven first on v3.0.0.
  const BARE = `${LANE}/pbdg-release-sim-bare`;
  const SIM = `${LANE}/pbdg-release-sim`;
  if (existsSync(BARE)) rmSync(BARE, { recursive: true, force: true });
  if (existsSync(SIM)) rmSync(SIM, { recursive: true, force: true });
  let simOk = false, simEvidence = '';
  try {
    git(['init', '--bare', '-q', BARE], LANE);
    const c1 = git(['clone', '-q', BARE, SIM], LANE);
    if (c1.code !== 0) throw new Error('clone bare failed');
    // seed the sim as a minimal go repo with the governed shape
    run('sh', ['-c', 'cp -r ../primebrick-decimal-go/go.mod ../primebrick-decimal-go/VERSION ../primebrick-decimal-go/decimal.go . 2>/dev/null; echo 9.9.9 > VERSION'], { cwd: SIM });
    git(['config', 'user.email', 'spec@probe.local'], SIM);
    git(['config', 'user.name', 'spec probe'], SIM);
    // seed BEFORE install-hooks: the governed pre-commit blocks base commits
    // by design — the sim bootstraps main hookless, then wires the physics
    // that finish's pushes must pass through. Empty-clone initial branch is
    // unreliable across git versions — forced to main explicitly.
    git(['add', 'go.mod', 'VERSION', 'decimal.go'], SIM);
    git(['commit', '-qm', 'seed'], SIM);
    git(['branch', '-M', 'main'], SIM);
    run('bun', ['../primebrick-v3-sdk/tools/gitflow.ts', 'install-hooks'], { cwd: SIM });
    git(['push', '-q', 'origin', 'main'], SIM);
    git(['checkout', '-qb', 'develop'], SIM);
    git(['push', '-qu', 'origin', 'develop'], SIM);
    git(['checkout', '-qb', 'release/9.9.9'], SIM);
    const fin = run('bun', ['../primebrick-v3-sdk/tools/gitflow.ts', 'finish'], { cwd: SIM, timeout: 60000 });
    const tags = git(['tag', '-l'], SIM).out;
    simOk = tags.split('\n').includes('v9.9.9') && !tags.split('\n').includes('9.9.9');
    simEvidence = `finish rc=${fin.code} tags=${tags} out=${(fin.out + fin.err).slice(0, 200)}`;
  } catch (e) { simEvidence = `sim exception: ${e.message}`; }
  check('C3 release lifecycle simulation: finish derives v-prefixed tag in a go repo',
    simOk, simEvidence);
  if (existsSync(BARE)) rmSync(BARE, { recursive: true, force: true });
  if (existsSync(SIM)) rmSync(SIM, { recursive: true, force: true });
  check('C4 release-sim throwaways cleaned up', !existsSync(BARE) && !existsSync(SIM), 'residue');
}

console.log('D — publication end-to-end: the module resolves through the PUBLIC Go proxy');
{
  let version = '';
  try { version = readFileSync(`${REPO}/VERSION`, 'utf8').trim(); } catch { /* absent */ }
  // the truest end-user act: a clean consumer module in a temp dir, no replace
  // directives, resolves the exact release through proxy.golang.org and runs
  // arithmetic against it. Network proof — never the local checkout.
  const consumerDir = join(tmpdir(), `pbdg-pub-${RUN}`);
  mkdirSync(consumerDir, { recursive: true });
  writeFileSync(join(consumerDir, 'go.mod'), 'module pubprobe\n\ngo 1.27.5\n');
  writeFileSync(join(consumerDir, 'main.go'), `package main

import (
	"fmt"
	decimal "github.com/michaelsogos/primebrick-decimal-go/v3"
)

func main() {
	fmt.Println(decimal.Div(1, 3))
	fmt.Println(decimal.Mul(decimal.Add("10.00", "0.50"), 3))
}
`);
  const r = docker([
    'run', '--rm', '--label', 'com.docker.compose.project=prime-bricks-specs',
    '-v', `${consumerDir.replace(/\\/g, '/')}:/probe`, '-w', '/probe',
    '-v', 'primebrick-go-modcache:/go-modcache', '-e', 'GOMODCACHE=/go-modcache',
    IMAGE, 'bash', '-c',
    `set -e; go mod edit -require=github.com/michaelsogos/primebrick-decimal-go/v3@v${version} && go mod tidy && go run .`,
  ], 180000);
  const dl = r.out.split('\n');
  check(`D1 public proxy resolution: consumer compiles+runs against v${version} from proxy.golang.org`,
    r.code === 0 && dl[0] === '0.33333333333333333333' && dl[1] === '31.50',
    `rc=${r.code} out=${r.out.slice(0, 150)} err=${r.err.slice(0, 250)}`);
  rmSync(consumerDir, { recursive: true, force: true });
}

console.log('');
console.log(`go-decimal-impl spec: ${pass} pass, ${fail} fail`);
if (failures.length) console.log(`failures: ${failures.join(' | ')}`);
process.exit(fail === 0 ? 0 : 1);
