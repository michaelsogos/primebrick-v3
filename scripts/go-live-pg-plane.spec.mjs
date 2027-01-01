/**
 * GO-W08 live-PG plane — end-user spec (write-path 10 + write-modes-runtime
 * 13 + read-path 17 + schema-domain connection/* landing). Runs ON THE HOST
 * (never inside the testbox — host paths must resolve). Mirrors the
 * go-offline-plane.spec.mjs shape: provisioning -> structural presence ->
 * chains -> behavioral conformance through the central harness -> positive
 * controls. Every check is a fact an end user eats: rows in a real
 * PostgreSQL, written and read by the go lane byte-exact as the reference.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, copyFileSync, writeFileSync } from 'node:fs';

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

console.log('=== GO-W08 live-PG plane spec — end-user contract (write/read on real PostgreSQL) ===\n');

// ── provisioning: identical shadow-volume testbox shape as the offline wave ──
const BOX = 'primebrick-go-testbox:dev';
const BOXNAME = 'spec-go-suite-live';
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

function inBox(workdir, cmd, opts = {}) {
  return docker(['exec', '-w', workdir, cid, 'bash', '-c', cmd], opts);
}
const ready = started.code === 0 && cid;
if (ready) {
  const probe = inBox('/ws/_lanes/go/primebrick-v3-fabric-spec', 'bun -e "console.log(1+1)" 2>&1');
  check('P3 testbox readiness marker — zero-copy provisioning completes in seconds', probe.out.trim() === '2', probe.out.slice(0, 120));
} else {
  check('P3 (blocked — no testbox)', false, 'testbox never ready');
}

// ── live-PG precondition: the documented dev-machine PG answers ────────────
console.log('\n— L: the live measurement database is reachable and honest');
{
  // The fixture database is documented in primebrick-dal-v3/.env — the SAME
  // source the runner plumbs (contract §6.7). The spec verifies the physical
  // precondition once, loud, instead of letting every case die mysteriously.
  // probe through the running infra container itself — never an ad hoc image
  // probe through the running infra container itself — never an ad hoc image
  // (the container is named `postgres`, image prime-infra-postgres — measured)
  const probe = docker(['exec', 'postgres',
    'psql', 'postgres://primebrick:primebrick_dev@127.0.0.1:5432/primebrick_dal_test',
    '-tAc', 'select 1'], { timeout: 60000 });
  check('L1 documented dev-machine PG answers on 127.0.0.1:5432 (container postgres, db primebrick_dal_test)',
    probe.out.trim() === '1', `probe: ${(probe.out + probe.err).split('\n').slice(-2).join(' | ').slice(0, 200)}`);
}

// ── A: the repos carry the wave's modules — admission honesty ──────────────
console.log('\n— A: dal-go carries the live write/read shell');
{
  const gomod = existsSync(`${DAL_GO}/go.mod`) ? readFileSync(`${DAL_GO}/go.mod`, 'utf8') : '';
  const pgxLine = gomod.split('\n').find((l) => l.includes('jackc/pgx'));
  check('A1 pgx/v5 admitted in dal-go go.mod with EXACT pin (ratified batch admission — never a range)',
    !!pgxLine && /v5\.\d+\.\d+/.test(pgxLine), `pgx line: ${pgxLine ?? '(absent — admission not consumed)'}`);

  check('A2 live write executor module exists in dal-go (add/update/delete/restore on real PG — the write path end-users eat)',
    existsSync(`${DAL_GO}/writeexec.go`), 'writeexec.go missing — the live write path is the wave foundation');

  check('A3 fixture scaffolding module exists in dal-go or the testee (schema reset/arrange/projection — the measurement contract, never reimplemented per-run)',
    existsSync(`${DAL_GO}/writefixture.go`) || existsSync(`${SPEC_REPO}/harness/testees/go/write-path.go`),
    'no fixture scaffolding found');

  // honesty amendment: the offline zero-dep verdict never dies — pgx lives
  // ONLY in the live shell; the offline plane modules stay stdlib-pure. The
  // spec verifies the confinement by import inspection, not by trust.
  if (ready) {
    const imports = inBox('/ws/_lanes/go/primebrick-v3-dal-go',
      'for f in typemap.go sqlgen.go metamerger.go schemadiff.go schemadiff_types.go schemaemit.go schemadomain.go errormap.go configloader.go navderivation.go entitydecl.go entityfieldvalidator.go; do grep -l "jackc/pgx" "$f" 2>/dev/null; done');
    check('A4 pgx confined to the live shell — the offline derivation plane modules import ZERO pgx (offline zero-dep verdict survives the admission)',
      imports.code === 0 && imports.out.trim() === '', `offline modules importing pgx: ${imports.out.split('\n').join(',') || '(scan error)'}`);
  } else {
    check('A4 (blocked — no testbox)', false, 'testbox never ready');
  }
}

// ── B: chains green with the live shell ────────────────────────────────────
console.log('\n— B: chains green in the go dev container (linux-native caches)');
const GOIMG = 'primebrick-v3-core-go:dev';
const goVol = ['-v', 'primebrick-go-mod-cache:/go/pkg/mod', '-v', 'primebrick-go-build-cache:/root/.cache/go-build'];
{
  const cchain = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-core-go', GOIMG,
    'bash', 'scripts/chain.sh'], { timeout: 600000 });
  check('B1 core-go chain green (non-regression — the live wave adds nothing here)', cchain.code === 0,
    `chain tail: ${(cchain.out + cchain.err).split('\n').slice(-4).join(' | ').slice(0, 300)}`);

  const dchain = docker(['run', '--rm', '-v', 'D:/git/primebrick:/ws', ...goVol, '-w', '/ws/_lanes/go/primebrick-v3-dal-go', GOIMG,
    'bash', 'scripts/chain.sh'], { timeout: 600000 });
  check('B2 dal-go chain green WITH the pgx dependency admitted (supply chain re-verified: licenses/SBOM/vuln on the new edge)', dchain.code === 0,
    `chain tail: ${(dchain.out + dchain.err).split('\n').slice(-4).join(' | ').slice(0, 300)}`);
}

// ── C: end-user behavioral proof — live write/read through the central harness
console.log('\n— C: end-user behavioral proof — real rows in a real PostgreSQL');

function harnessMeasure(surface, goldenDir, outName) {
  const reportRel = `harness/out/go-w08-${outName}.go.json`;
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

const SURFACES = [
  // [surface, golden-dir, expected-pass, what-the-end-user-eats]
  ['write-path', 'write-path', 10, 'rows written to a real PG — audit trail landed, OCC enforced, byte-exact outcome projection'],
  ['write-modes-runtime', 'write-modes-runtime', 13, 'write modes (bulk/single) on real PG — transaction control visible in outcomes'],
  ['read-path', 'read-path', 17, 'rows read back from real PG — hydration byte-exact, filters/pagination live'],
];
for (const [surface, goldenDir, expected, contract] of SURFACES) {
  const r = harnessMeasure(surface, goldenDir, surface);
  if (!r.ok) {
    check(`C-${surface} conformance ${surface}: PASS ${expected} FAIL 0 — ${contract}`, false, r.detail);
    continue;
  }
  check(`C-${surface} conformance ${surface}: PASS ${expected} FAIL 0 — ${contract}`,
    r.rep.totals?.pass === expected && r.rep.totals?.fail === 0,
    `pass=${r.rep.totals?.pass} fail=${r.rep.totals?.fail}`);
}

// the live landing of the schema-domain deferred pair — the wave closes the
// deferral it inherited: connection/* cases are live-PG by contract and the
// live shell now exists.
{
  const r = harnessMeasure('schema-domain', 'schema-domain', 'schema-domain');
  if (!r.ok) {
    check('C-schema-domain live completion: PASS 13 FAIL 0 — the 2 connection/* deferred cases land on the pgx shell', false, r.detail);
  } else {
    const fails = (r.rep.cases ?? []).filter((c) => c.verdict === 'fail').map((c) => c.id);
    check('C-schema-domain live completion: PASS 13 FAIL 0 — the 2 connection/* deferred cases land on the pgx shell',
      r.rep.totals?.pass === 13 && r.rep.totals?.fail === 0,
      `pass=${r.rep.totals?.pass} fail=${r.rep.totals?.fail} failing: ${fails.join(',')}`);
  }
}

// non-regression — the offline plane must be untouched byte-for-byte
{
  const xr = harnessMeasure('ext-json', 'ext-json', 'extjson-nonreg');
  check('C-nonreg ext-json non-regression: PASS 45 FAIL 0',
    xr.ok && xr.rep.totals?.pass === 45 && xr.rep.totals?.fail === 0,
    xr.ok ? `pass=${xr.rep.totals?.pass} fail=${xr.rep.totals?.fail}` : xr.detail);

  const tr = harnessMeasure('type-mapping', 'type-mapping', 'typemap-nonreg');
  check('C-nonreg type-mapping non-regression: PASS 37 FAIL 0 (the wire value plane feeds live hydration)',
    tr.ok && tr.rep.totals?.pass === 37 && tr.rep.totals?.fail === 0,
    tr.ok ? `pass=${tr.rep.totals?.pass} fail=${tr.rep.totals?.fail}` : tr.detail);
}

// ── D: positive control — the executor really judges, once ────────────────
console.log('\n— D: positive control (mutate -> measure RED -> restore)');
{
  // corrupt the write executor semantics — a wrong audit action label or
  // version arithmetic MUST turn the live measurement red. The mutation
  // targets a semantic token that compiles (never a compile error — weak
  // evidence class measured in GO-W06).
  const wxFile = `${DAL_GO}/writeexec.go`;
  if (ready && existsSync(wxFile)) {
    const content = readFileSync(wxFile, 'utf8');
    const target = content.includes('"INSERT"') ? '"INSERT"' : null;
    if (target) {
      const backup = `${wxFile}.specbackup`;
      copyFileSync(wxFile, backup);
      writeFileSync(wxFile, content.replace('"INSERT"', '"INS3RT"'));
      const probe = harnessMeasure('write-path', 'write-path', 'positive-write');
      copyFileSync(backup, wxFile);
      rmSync(backup, { force: true });
      const redSeen = probe.ok && probe.rep.totals?.fail > 0;
      check('D1 corrupted audit action detected RED (the audit trail is the compliance contract — a wrong byte is a wrong verdict)',
        redSeen, probe.ok ? `redSeen=${redSeen}` : `probe infra failure — control inconclusive: ${probe.detail}`);
    } else {
      check('D1 corrupted audit action detected RED', false, 'no INSERT token in writeexec.go — control target missing');
    }
  } else {
    check('D1 corrupted audit action detected RED', false, 'writeexec.go missing — control meaningless');
  }
}

console.log(`\n=== GO-W08 live-PG plane spec: ${pass} PASS ${fail} FAIL ===`);
if (failures.length) console.log('failures:', failures.join(' | '));
process.exit(fail === 0 ? 0 : 1);
