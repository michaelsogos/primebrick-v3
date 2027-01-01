/**
 * go-matrix-surgery.mjs — token-scoped transplant of the go lane's measured
 * conformance evidence into the public compliance matrix. Mirror of the
 * ratified RS-W64/GO-W02 precedent:
 *
 *   1. reads the REAL harness reports (harness/out/go-w06-<surface>.go.json)
 *      — never hand-authored verdicts;
 *   2. writes the go verdicts per-case into compliance/matrix.json
 *      (surface/<caseid> join), totals_go + measured_at_go per surface;
 *   3. live-deferred cases (classified in the wave spec) carry go:null —
 *      honestly unmeasured, never green-assumed, never red-assumed;
 *   4. matrix.md: the go cell turns '+' on measured surfaces, text-surgical,
 *      and the honest-notes go list extends in place;
 *   5. specs/compliance-matrix.spec.ts: GO_MEASURED_SURFACES / CASE_COUNTS
 *      regenerate inline;
 *   6. REVERSE-REPRODUCTION CONTROL: everything except the go keys must
 *      reproduce byte-exact — any foreign drift aborts the transplant.
 *
 * Usage: node scripts/go-matrix-surgery.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';

const LANE = 'D:/git/primebrick/_lanes/go';
const SPEC_REPO = `${LANE}/primebrick-v3-fabric-spec`;
const MATRIX_JSON = `${SPEC_REPO}/compliance/matrix.json`;
const MATRIX_MD = `${SPEC_REPO}/compliance/matrix.md`;
const ORACLE = `${SPEC_REPO}/specs/compliance-matrix.spec.ts`;

// surface → [reportFile, deferredCaseIds]
const SURFACES = [
  ['type-mapping', 'go-w06-type-mapping.go.json', []],
  ['sql-generation', 'go-w06-sql-generation.go.json', []],
  ['schema-ddl-generation', 'go-w06-schema-ddl-generation.go.json', []],
  ['schema-diff-evolution', 'go-w06-schema-diff-evolution.go.json', []],
  ['entity-meta-merge', 'go-w06-entity-meta-merge.go.json', []],
  ['schema-domain', 'go-w06-schema-domain.go.json', ['connection/session-settings-live', 'connection/multi-schema-search-path']],
  ['nav-derivation', 'go-w06-nav-derivation.go.json', []],
  ['dal-error-mapping', 'go-w06-dal-error-mapping.go.json', []],
  ['config-resolution', 'go-w06-config-resolution.go.json', ['shared-config/no-responder-degrades-to-empty', 'shared-config/timeout-degrades-to-empty', 'shared-config/happy-path-wire-and-shape', 'config-changed/broadcast-payload-shape']],
  ['iana-pair-validation', 'go-w06-iana-pair-validation.go.json', []],
];

const matrix = JSON.parse(readFileSync(MATRIX_JSON, 'utf8'));
const before = JSON.stringify(matrix);

const goTrueCounts = {};
const measuredSurfaces = [];
const problems = [];

for (const [surface, reportFile, deferred] of SURFACES) {
  const reportPath = `${SPEC_REPO}/harness/out/${reportFile}`;
  let report;
  try {
    report = JSON.parse(readFileSync(reportPath, 'utf8'));
  } catch {
    problems.push(`${surface}: report ${reportFile} missing — measure first`);
    continue;
  }
  const entry = matrix.surfaces.find((x) => x.surface === surface);
  if (!entry) {
    problems.push(`${surface}: no matrix.json surface entry`);
    continue;
  }
  const verdictById = {};
  for (const c of report.cases ?? []) verdictById[c.id] = c.verdict;
  let trueCount = 0;
  let matched = 0;
  for (const c of entry.cases) {
    const short = c.name.startsWith(`${surface}/`) ? c.name.slice(surface.length + 1) : c.name;
    if (deferred.includes(short)) {
      c.go = null; // live-deferred — honestly unmeasured in the offline plane
      continue;
    }
    const verdict = verdictById[short];
    if (verdict === undefined) {
      problems.push(`${surface}: case ${c.name} not in report`);
      continue;
    }
    matched++;
    c.go = verdict === 'pass';
    if (c.go) trueCount++;
  }
  const pass = (report.cases ?? []).filter((c) => c.verdict === 'pass' && !deferred.includes(c.id)).length;
  const failOffline = (report.cases ?? []).filter((c) => c.verdict === 'fail' && !deferred.includes(c.id)).length;
  // the deferred cases must fail with the unsupported-by-contract error —
  // the transplant verifies the classification is still physically true
  const deferredWrong = deferred.filter((id) => verdictById[id] === 'pass');
  if (deferredWrong.length > 0) {
    problems.push(`${surface}: deferred cases now PASS (${deferredWrong.join(',')}) — the live wave landed? reclassify, never transplant stale deferral`);
  }
  if (failOffline > 0) {
    problems.push(`${surface}: ${failOffline} offline failures — never transplant red evidence`);
  }
  entry.totals_go = { pass, fail: failOffline };
  entry.measured_at_go = report.started_at;
  goTrueCounts[surface] = trueCount;
  measuredSurfaces.push(surface);
  if (matched + deferred.length !== entry.cases.length) {
    problems.push(`${surface}: coverage ${matched}+${deferred.length} != ${entry.cases.length} canonical cases`);
  }
}

if (problems.length > 0) {
  console.error('TRANSPLANT ABORTED — reverse-reproduction control:');
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

// reverse-reproduction control: strip every go key from before/after and
// demand byte-identical JSON — any foreign drift is a transplant violation.
const stripGo = (obj) => JSON.parse(JSON.stringify(obj, (k, v) => (k === 'go' || k === 'totals_go' || k === 'measured_at_go' ? undefined : v)));
const beforeStripped = JSON.stringify(stripGo(JSON.parse(before)));
const afterStripped = JSON.stringify(stripGo(matrix));
if (beforeStripped !== afterStripped) {
  console.error('TRANSPLANT ABORTED — foreign drift outside the go keys detected');
  process.exit(1);
}

// byte-compatible with the generator: 1-space indent, ASCII-escaped
// non-ASCII — the artifact must diff surgically, never reformat wholesale
// (2-space JSON.stringify reformatting was measured as a violation once).
const asciiEscape = (s) => s.replace(/[\u007f-\uffff]/g, (ch) => {
  const hex = ch.codePointAt(0).toString(16).padStart(4, '0');
  return `\\u${hex}`;
});
writeFileSync(MATRIX_JSON, asciiEscape(JSON.stringify(matrix, null, 1)) + '\n');
console.log(`matrix.json: ${measuredSurfaces.length} surfaces transplanted — ${JSON.stringify(goTrueCounts)}`);

// ── matrix.md: go cell '+' on measured rows + honest-notes go list ────────
let md = readFileSync(MATRIX_MD, 'utf8');
const mdBefore = md;
let rowsTouched = 0;
for (const surface of measuredSurfaces) {
  // row form: `| <surface> | <ts> | <py> | <cs> | <rs> |  |` — the trailing
  // blank go cell turns '+'. Only exact-blank rows are touched; anything
  // else aborts that row loudly.
  const rowRe = new RegExp(`(\\| ${surface} \\|[^\\n]*\\|)  \\|`, 'm');
  const m = md.match(rowRe);
  if (!m) {
    console.error(`matrix.md: row for ${surface} not in the expected blank-go form — manual inspection needed`);
    process.exit(1);
  }
  md = md.replace(rowRe, `$1 + |`);
  rowsTouched++;
}

// honest-notes: extend the go measured list in place
const goNoteRe = /go is measured only where a containerized testee exists \(currently: ([^)]*)\)/;
const noteM = md.match(goNoteRe);
if (!noteM) {
  console.error('matrix.md: go honest-note not found');
  process.exit(1);
}
const currentList = noteM[1].split(',').map((s) => s.trim()).filter(Boolean);
const merged = [...currentList];
for (const s of measuredSurfaces) if (!merged.includes(s)) merged.push(s);
md = md.replace(goNoteRe, `go is measured only where a containerized testee exists (currently: ${merged.join(', ')})`);
writeFileSync(MATRIX_MD, md);
console.log(`matrix.md: ${rowsTouched} rows transplanted, honest-notes extended`);

// ── oracle constants: GO_MEASURED_SURFACES / GO_MEASURED_CASE_COUNTS ───────
let oracle = readFileSync(ORACLE, 'utf8');
const existingSurfaces = oracle.match(/const GO_MEASURED_SURFACES = new Set\(\[([^\]]*)\]\)/);
const existingCounts = oracle.match(/const GO_MEASURED_CASE_COUNTS: Record<string, number> = \{([^}]*)\}/);
if (!existingSurfaces || !existingCounts) {
  console.error('oracle: GO_MEASURED constants not in the expected form');
  process.exit(1);
}
const priorSurfaces = JSON.parse(`[${existingSurfaces[1]}]`);
const priorCounts = {};
for (const pair of existingCounts[1].matchAll(/"([^"]+)": (\d+)/g)) priorCounts[pair[1]] = Number(pair[2]);
const finalSurfaces = [...new Set([...priorSurfaces, ...measuredSurfaces])];
const finalCounts = { ...priorCounts, ...goTrueCounts };
const surfacesLit = finalSurfaces.map((s) => `"${s}"`).join(', ');
const countsLit = finalSurfaces.map((s) => `"${s}": ${finalCounts[s]}`).join(', ');
oracle = oracle.replace(/const GO_MEASURED_SURFACES = new Set\(\[[^\]]*\]\)/, `const GO_MEASURED_SURFACES = new Set([${surfacesLit}])`);
oracle = oracle.replace(/const GO_MEASURED_CASE_COUNTS: Record<string, number> = \{[^}]*\}/, `const GO_MEASURED_CASE_COUNTS: Record<string, number> = { ${countsLit} }`);
writeFileSync(ORACLE, oracle);
console.log(`oracle: ${finalSurfaces.length} surfaces registered — counts ${JSON.stringify(finalCounts)}`);
console.log('TRANSPLANT GREEN — reverse-reproduction control passed');
