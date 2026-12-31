/**
 * go-valuemodel.spec — GO-W02R: the typed value model refactor, end-user contract.
 *
 * THE END-USER HERE IS THE GO LIBRARY CONSUMER (future brick authors):
 * the ext-json codec and every wire computation carry a CLOSED TYPED value
 * model — a Kind-discriminated immutable Value struct, mirror of the rs lane
 * shape (user-ratified design: tagged struct chiuso, never type-switch on
 * `any`). The user REJECTED the shipped `any` model verbatim: "a me sembra
 * pigrizia da dev che non vuole fare typing su go!" — this spec encodes the
 * corrected end-user reality:
 *
 *   1. typed API — ParseExtJSON returns (Value, error), SerializeExtJSON
 *      takes Value; zero `any` in the value model and the codec public
 *      surface. Unsupported types are impossible AT COMPILE TIME, not at
 *      runtime — the typing dividend;
 *
 *   2. byte-exactness PRESERVED — the refactor changes representation,
 *      never behavior: the 45-vector golden measurement through the real
 *      central harness must stay green, the chain must stay green;
 *
 *   3. the indent gap closed — the reference serializer carries JSON.stringify's
 *      `space` parameter; the port must carry it too (mirror rs).
 *
 * RED honesty note: this is a REFACTOR spec — the A/C checks are red because
 * the typed API does not exist yet; the B checks (chain + measurement) are
 * GREEN already in RED because they guard the existing behavior — their role
 * is regression proof: they must STAY green through the refactor, proving
 * byte-exactness preservation. A refactor spec that is red everywhere would
 * be measuring the wrong thing.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';

const LANE = 'D:/git/primebrick/_lanes/go';
const CORE = `${LANE}/primebrick-v3-core-go`;
const SPEC_REPO = `${LANE}/primebrick-v3-fabric-spec`;
const OUT_DIR = `${SPEC_REPO}/harness/out/go-w02r`;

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
function readOr(f) { return existsSync(f) ? readFileSync(f, 'utf8') : ''; }

console.log('=== GO-W02R typed value model spec — consumer typing contract ===\n');

// ── A: the typed API surface — the rejection of `any` made source-visible ───
console.log('— A: typed API surface');
const valueSrc = readOr(`${CORE}/value.go`);
const codecSrc = readOr(`${CORE}/extjson.go`);

check('A1 ParseExtJSON returns (Value, error) — typed, never any',
  /func ParseExtJSON\(text string\) \(Value, error\)/.test(codecSrc),
  'signature not found — parser still returns any or generic interface');
check('A2 SerializeExtJSON takes Value — typed input',
  /func SerializeExtJSON\(v Value\) string/.test(codecSrc),
  'signature not found — serializer still accepts any');
check('A3 SerializeExtJSONIndent(v Value, space int) — the indent gap closed (reference carries space, mirror rs)',
  /func SerializeExtJSONIndent\(v Value, space int\) string/.test(codecSrc),
  'indent serializer missing');
{
  const kinds = ['KindNull', 'KindBool', 'KindNumber', 'KindBigInt', 'KindString', 'KindArray', 'KindObject', 'KindDecimal'];
  const missing = kinds.filter((k) => !new RegExp(`\\b${k}\\b`).test(valueSrc));
  check('A4 closed Kind enum — 7 base kinds + KindDecimal (decimal-go admitted dependency, mirror rs)',
    valueSrc.length > 0 && missing.length === 0, `missing kinds: ${missing.join(',') || 'value.go absent'}`);
}
{
  const api = ['func Null\\(\\) Value', 'func Bool\\(', 'func Number\\(', 'func BigInt\\(', 'func Str\\(', 'func Array\\(', 'func Decimal\\(',
    'func \\(v Value\\) Kind\\(\\)', 'func \\(v Value\\) IsNull\\(\\)', 'func \\(v Value\\) AsBool\\(\\)', 'func \\(v Value\\) AsNumber\\(\\)',
    'func \\(v Value\\) AsBigInt\\(\\)', 'func \\(v Value\\) AsString\\(\\)', 'func \\(v Value\\) AsArray\\(\\)', 'func \\(v Value\\) AsObject\\(\\)', 'func \\(v Value\\) AsDecimal\\(\\)'];
  const missing = api.filter((sig) => !new RegExp(sig).test(valueSrc));
  check('A5 typed constructors + comma-ok accessors complete (mirror rs Option-shape)',
    valueSrc.length > 0 && missing.length === 0, `missing: ${missing.join(', ') || 'value.go absent'}`);
}
{
  const anyHits = [];
  for (const [f, src] of [['value.go', valueSrc], ['extjson.go', codecSrc]]) {
    for (const line of src.split('\n')) {
      if (/\bany\b/.test(line)) anyHits.push(`${f}: ${line.trim().slice(0, 60)}`);
    }
  }
  check('A6 zero `any` in the value model and codec — the lazy form eliminated everywhere',
    valueSrc.length > 0 && anyHits.length === 0,
    `any survivors: ${anyHits.slice(0, 3).join(' | ') || 'files absent'}`);
}

// ── B: behavior preservation — the regression guards ────────────────────────
console.log('— B: byte-exactness preservation (regression guards — green in RED by design)');
mkdirSync(OUT_DIR, { recursive: true });
{
  const chain = run('docker', ['run', '--rm', '--name', 'spec-go-valuemodel-' + Math.random().toString(36).slice(2, 8), '--label', 'com.docker.compose.project=prime-bricks-specs',
    '-v', 'D:/git/primebrick:/ws',
    '-v', 'primebrick-go-modcache:/go/pkg/mod',
    '-v', 'primebrick-go-buildcache:/root/.cache/go-build',
    '-w', '/ws/_lanes/go/primebrick-v3-core-go',
    'primebrick-v3-core-go:dev', 'bash', 'scripts/chain.sh'], { timeout: 600000 });
  check('B1 chain green in the pinned container (all rings)',
    chain.code === 0, `chain rc=${chain.code}: ${(chain.out + chain.err).split('\n').filter((l) => l.includes('FAIL') || l.includes('error')).slice(0, 3).join(' | ').slice(0, 300)}`);
}
{
  const report = 'harness/out/go-w02r/ext-json.go.json';
  const m = run('bun', ['harness/run.ts', 'golden/ext-json/vectors.json', 'harness/testees/go/ext-json.go', report], { cwd: SPEC_REPO, timeout: 600000 });
  let totals = null;
  try { totals = JSON.parse(readFileSync(`${SPEC_REPO}/${report}`, 'utf8')).totals; } catch { }
  check('B2 measurement through the REAL central harness: 45/45 still green after refactor',
    m.code === 0 && totals !== null && totals.pass === 45 && totals.fail === 0,
    totals ? `pass ${totals.pass} fail ${totals.fail}` : `no report rc=${m.code} — stderr: ${m.err.slice(-200)}`);
}

// ── C: the end-user consumer proof — typed API in practice ──────────────────
console.log('— C: end-user consumer proof (compile-time typing, runtime discrimination)');
{
  const goDirective = (readOr(`${CORE}/go.mod`).match(/^go\s+(\S+)/m)?.[1]) ?? '1.25';
  const consumer = `package main

import (
	"fmt"
	core "github.com/michaelsogos/primebrick-v3-core-go/v3"
	decimal "github.com/michaelsogos/primebrick-decimal-go/v3"
)

func main() {
	v, err := core.ParseExtJSON("{\\"a\\":[1,1.5,\\"x\\",true,null],\\"b\\":123456789012345678901234567890}")
	if err != nil { panic(err) }
	obj, _ := v.AsObject()
	arr, _ := obj.MustGet("a").AsArray()
	fmt.Println("len", len(arr))
	for _, item := range arr {
		fmt.Print("kind=", item.Kind())
		if n, ok := item.AsNumber(); ok { fmt.Print(" num=", n) }
		if bi, ok := item.AsBigInt(); ok { fmt.Print(" big=", bi.String()) }
		if s, ok := item.AsString(); ok { fmt.Print(" str=", s) }
		if b, ok := item.AsBool(); ok { fmt.Print(" bool=", b) }
		if item.IsNull() { fmt.Print(" null") }
		fmt.Println()
	}
	big, _ := obj.MustGet("b").AsBigInt()
	if _, ok := obj.MustGet("b").AsNumber(); ok { panic("bigint must not read as number") }
	fmt.Println("big-precision", big.String())

	out := core.NewOrderedObject()
	out.Set("z", core.Number(1.5))
	out.Set("a", core.Str("first"))
	out.Set("z", core.Bool(true))
	d := decimal.Parse("12.34")
	out.Set("price", core.Decimal(d))
	fmt.Println(core.SerializeExtJSON(core.Object(out)))

	fmt.Println(core.SerializeExtJSONIndent(core.Array(core.Number(1), core.Str("x")), 2))
}
`;
  const goMod = `module consumer

go ${goDirective}

require (
	github.com/michaelsogos/primebrick-v3-core-go/v3 v3.0.0
	github.com/michaelsogos/primebrick-decimal-go/v3 v3.0.1
)

replace github.com/michaelsogos/primebrick-v3-core-go/v3 => /core-go

replace github.com/michaelsogos/primebrick-decimal-go/v3 => /decimal-go
`;
  const script = 'set -e\nmkdir -p /tmp/consumer && cd /tmp/consumer\n'
    + 'cat > main.go <<\'GO_EOF\'\n' + consumer + 'GO_EOF\n'
    + 'cat > go.mod <<\'MOD_EOF\'\n' + goMod + 'MOD_EOF\n'
    + 'GOFLAGS=-mod=mod go run . 2>&1\n';
  const c = run('docker', ['run', '--rm', '--name', 'spec-go-valuemodel-' + Math.random().toString(36).slice(2, 8), '--label', 'com.docker.compose.project=prime-bricks-specs',
    '-v', 'D:/git/primebrick/_lanes/go/primebrick-v3-core-go:/core-go:ro',
    '-v', 'D:/git/primebrick/_lanes/go/primebrick-decimal-go:/decimal-go:ro',
    '-v', 'primebrick-go-modcache:/go/pkg/mod',
    '-v', 'primebrick-go-buildcache:/root/.cache/go-build',
    'primebrick-v3-core-go:dev', 'bash', '-c', script], { timeout: 300000 });
  const expected = [
    'len 5',
    'kind=3 big=1',
    'kind=2 num=1.5',
    'kind=4 str=x',
    'kind=1 bool=true',
    'kind=0 null',
    'big-precision 123456789012345678901234567890',
    '{"z":true,"a":"first","price":"12.34d"}',
    '[',
    '  1,',
    '  "x"',
    ']',
  ].join('\n');
  check('C1 typed consumer program compiles and prints byte-exact expected output',
    c.code === 0 && c.out === expected,
    `rc=${c.code} got:\n${c.out.slice(0, 500)}\nerr: ${c.err.slice(0, 300)}`);
}
{
  // THE TYPING DIVIDEND, empirically: an unsupported type is a COMPILE error,
  // never a runtime failure — the entire TypeError class is dead by construction.
  const badProgram = `package main

import core "github.com/michaelsogos/primebrick-v3-core-go/v3"

func main() {
	core.SerializeExtJSON(42)
}
`;
  const script = 'mkdir -p /tmp/badconsumer && cd /tmp/badconsumer\n'
    + 'cat > main.go <<\'GO_EOF\'\n' + badProgram + 'GO_EOF\n'
    + 'cat > go.mod <<\'MOD_EOF\'\n'
    + 'module badconsumer\n\ngo 1.25\n\nrequire github.com/michaelsogos/primebrick-v3-core-go/v3 v3.0.0\n\nreplace github.com/michaelsogos/primebrick-v3-core-go/v3 => /core-go\nMOD_EOF\n'
    + 'GOFLAGS=-mod=mod go build . 2>&1 || true\n';
  const bad = run('docker', ['run', '--rm', '--name', 'spec-go-valuemodel-' + Math.random().toString(36).slice(2, 8), '--label', 'com.docker.compose.project=prime-bricks-specs',
    '-v', 'D:/git/primebrick/_lanes/go/primebrick-v3-core-go:/core-go:ro',
    '-v', 'D:/git/primebrick/_lanes/go/primebrick-decimal-go:/decimal-go:ro',
    '-v', 'primebrick-go-modcache:/go/pkg/mod',
    '-v', 'primebrick-go-buildcache:/root/.cache/go-build',
    'primebrick-v3-core-go:dev', 'bash', '-c', script], { timeout: 300000 });
  check('C2 negative compile proof: SerializeExtJSON(42) fails AT COMPILE TIME — unsupported types impossible by construction',
    /cannot use 42|mismatched types/.test(bad.out) && /Value/.test(bad.out),
    `compile error not detected: ${bad.out.slice(0, 300)}`);
}

// ── verdict ─────────────────────────────────────────────────────────────────
console.log(`\n=== go-valuemodel spec: ${pass} PASS ${fail} FAIL ===`);
if (failures.length) console.log('failures:', failures.join(', '));
process.exit(fail ? 1 : 0);
