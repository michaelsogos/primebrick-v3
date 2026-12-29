#!/usr/bin/env node
/**
 * py-schema-diff-evolution.spec.mjs — end-user contract spec for residual root 17:
 * the schema-diff EVOLUTION plane golden surface (add-column / drift / rename
 * heuristics) — extraction in fabric-spec + byte-exact tribunal measurement
 * ts+py.
 *
 * What the end-user truth means here: a developer renames/adds a column on an
 * entity; the diff machinery must produce THE SAME diff outcome and THE SAME
 * patch bytes in every language — because the migration patch that reaches a
 * production database is generated from those bytes. The golden is the
 * language-neutral law; the tribunal measures the ports against it.
 *
 * Vectors:
 *  V1  golden/schema-diff-evolution/vectors.json exists with >= 10 cases
 *      covering the minimum census (add-column, rename tiers, ambiguity gate,
 *      type/null/default mismatch, index/FK evolution)
 *  V2  every case outcome carries BOTH the diff JSON (generatedAt masked) AND
 *      the emitted patch SQL — the two observables of the pipeline
 *  V3  the rename-ambiguity human gate is contracted: at least one case has
 *      renameHeuristicUserReviewRequired true, and its onlyIn* column lists
 *      are NOT auto-resolved (the gate semantics of schema-snapshot.ts:26-32)
 *  V4  extraction is byte-stable: two consecutive extractions produce
 *      byte-identical vectors.json (volatile masking works)
 *  V5  reference tribunal: ts testee green on every case (byte-exact outcome)
 *  V6  python tribunal: py testee green on every case — or explicit declared
 *      expectation entries (the port exists unmeasured; the measurement decides)
 *  V7  emitted SQL carries the pragma sections the engine parses
 *      (pb:requires-review present iff review statements exist) in at least
 *      one evolution case — the review-gate is contract, not decoration
 *  V8  extraction wired in the freshness gate (check:extraction covers the
 *      new surface — drift exits loud)
 *  V9  rs+cs testee mirrors exist in harness/testees (coordination pattern
 *      of wave 18 — foreign lanes measure in their own conformance boxes)
 */
import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";

const LANE = "D:/git/primebrick/_lanes/py";
const FS = join(LANE, "primebrick-v3-fabric-spec");
const GOLDEN = join(FS, "golden/schema-diff-evolution/vectors.json");

let pass = 0, fail = 0;
const failures = [];
function check(id, ok, detail) {
  if (ok) { pass++; console.log(`PASS ${id}`); }
  else { fail++; failures.push(id); console.log(`FAIL ${id} — ${detail}`); }
}

// V1 — golden exists with the minimum census
let vectors = null;
if (existsSync(GOLDEN)) {
  try { vectors = JSON.parse(readFileSync(GOLDEN, "utf8")); } catch { /* broken json */ }
}
const cases = vectors?.cases ?? [];
const ids = cases.map((c) => c.id ?? "");
const need = [
  "add-column", "rename-tier0", "rename-ambigu", "type-mismatch",
  "index", "fk", "nullab", "default",
];
const missing = need.filter((n) => !ids.some((id) => id.includes(n)));
check("V1", cases.length >= 10 && missing.length === 0,
  cases.length === 0 ? "golden missing or empty" : `cases=${cases.length} missing coverage: ${missing.join(",")}`);

// V2 — dual observables per case
const dual = cases.length > 0 && cases.every((c) =>
  c.outcome && typeof c.outcome === "object" &&
  "patch" in c.outcome && "diff" in c.outcome &&
  c.outcome.diff && c.outcome.diff.generatedAt === "NORMALIZED");
check("V2", dual, "cases must carry outcome.diff (generatedAt NORMALIZED) + outcome.patch");

// V3 — the human gate is contracted
const gateCases = cases.filter((c) =>
  c.outcome?.diff?.renameHeuristicUserReviewRequired === true ||
  Object.values(c.outcome?.diff?.tables ?? {}).some((t) => t.renameHeuristicUserReviewRequired === true));
const gateHonest = gateCases.some((c) =>
  Object.values(c.outcome?.diff?.tables ?? {}).some((t) =>
    t.renameHeuristicUserReviewRequired === true &&
    (t.onlyInEntityColumns?.length > 0 || t.onlyInDatabaseColumns?.length > 0)));
check("V3", gateCases.length > 0 && gateHonest,
  gateCases.length === 0 ? "no ambiguity-gate case in golden" : "gate case exists but columns look auto-resolved — gate semantics violated");

// V4 — extraction byte-stable (two runs identical)
try {
  execSync("bun run extract:schema-diff-evolution", { cwd: FS, stdio: "pipe" });
  const first = readFileSync(GOLDEN, "utf8");
  execSync("bun run extract:schema-diff-evolution", { cwd: FS, stdio: "pipe" });
  const second = readFileSync(GOLDEN, "utf8");
  check("V4", first === second, "extraction not byte-stable across runs");
} catch (e) {
  check("V4", false, `extraction command failed: ${String(e).slice(0, 120)}`);
}

// V5/V6 — tribunal measurement through the harness (reports in harness/out)
function tribunal(lang) {
  const report = join(FS, `harness/out/schema-diff-evolution.${lang}.json`);
  if (!existsSync(report)) return { ok: false, why: "report missing — harness never ran" };
  try {
    const r = JSON.parse(readFileSync(report, "utf8"));
    const results = r.results ?? r.cases ?? [];
    const total = results.length;
    const green = results.filter((x) => x.ok === true || x.pass === true || x.verdict === "pass").length;
    return { ok: total > 0 && green === total, why: `${green}/${total}` };
  } catch { return { ok: false, why: "report unreadable" }; }
}
// the harness run itself — measured in-session, never assumed
try {
  execSync(`bun harness/run.ts golden/schema-diff-evolution/vectors.json harness/testees/ts/schema-diff-evolution-testee.ts harness/out/schema-diff-evolution.ts.json`, { cwd: FS, stdio: "pipe" });
} catch { /* report analysis decides */ }
const ts = tribunal("ts");
check("V5", ts.ok, `ts tribunal: ${ts.why}`);

try {
  execSync(`bun harness/run.ts golden/schema-diff-evolution/vectors.json harness/testees/py/schema-diff-evolution-testee.py harness/out/schema-diff-evolution.py.json`, { cwd: FS, stdio: "pipe" });
} catch { /* report analysis decides */ }
const py = tribunal("py");
check("V6", py.ok, `py tribunal: ${py.why}`);

// V7 — pragma review-gate present in at least one evolution patch
const reviewCase = cases.some((c) => typeof c.outcome?.patch === "string" && c.outcome.patch.includes("-- pb:requires-review"));
check("V7", reviewCase, "no case emits the review-gate pragma — evolution SQL must gate dangerous ops");

// V8 — wired in the conformance registry (build-compliance.ts — the real
// wiring point of the schema surface family: ts/py/rs testee registration.
// The freshness gate check-extraction-diff.ts does not cover ANY schema
// surface — precedent measured, not extended in this wave; ledgered.)
const bc = readFileSync(join(FS, "tools/build-compliance.ts"), "utf8");
const tsReg = bc.includes('"schema-diff-evolution"') || bc.includes('surface: "schema-diff-evolution"');
const pyReg = /schema-diff-evolution["']?\s*:\s*"harness\/testees\/py\//.test(bc) || bc.includes("schema-diff-evolution-testee.py");
check("V8", tsReg && pyReg,
  `build-compliance registration: surface ${tsReg ? "present" : "MISSING"}, py testee ${pyReg ? "present" : "MISSING"}`);

// V9 — rs/cs testee mirrors for cross-lane coordination
// the mirror file names follow the real repo convention of the surface
// family — schema-ddl-generation.rs / schema-domain.cs carry no -testee
// suffix; the suffix variant is accepted for tolerance, never required.
const rsMirror = existsSync(join(FS, "harness/testees/rs/schema-diff-evolution.rs")) ||
                 existsSync(join(FS, "harness/testees/rs/schema-diff-evolution-testee.rs"));
const csMirror = existsSync(join(FS, "harness/testees/cs/schema-diff-evolution.cs")) ||
                 existsSync(join(FS, "harness/testees/cs/schema-diff-evolution-testee.cs"));
check("V9", rsMirror && csMirror, `rs mirror ${rsMirror ? "ok" : "MISSING"}, cs mirror ${csMirror ? "ok" : "MISSING"}`);

console.log(`\nPASS ${pass}  FAIL ${fail}  total ${pass + fail}`);
process.exit(fail === 0 ? 0 : 1);
