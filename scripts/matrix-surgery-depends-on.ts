// matrix-surgery.ts — ratified matrix surgery (R.48 precedent): insert the
// entity-meta-merge 17th case row with REAL measured evidence into the
// develop-matrix bytes, byte-preserving every foreign surface.
// Reads: develop matrix from git, three real harness reports from harness/out.
// Writes: compliance/matrix.json canonical emission bytes. matrix.md needs
// no change (surface-row cells already correct on develop) — verified, not assumed.
import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const developMatrix = execSync("git show develop:compliance/matrix.json", { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const matrix = JSON.parse(developMatrix);

const tsReport = JSON.parse(readFileSync("harness/out/compliance/entity-meta-merge.json", "utf8"));
const pyReport = JSON.parse(readFileSync("harness/out/compliance/entity-meta-merge.py.json", "utf8"));
const rsReport = JSON.parse(readFileSync("harness/out/compliance/entity-meta-merge.rs.json", "utf8"));

for (const [tag, rep] of [["ts", tsReport], ["py", pyReport], ["rs", rsReport]] as const) {
  if (rep.totals.fail !== 0 || rep.totals.pass !== 17) {
    console.error(`surgery refused: ${tag} report is not green 17/17 — ${JSON.stringify(rep.totals)}`);
    process.exit(1);
  }
}

const surface = matrix.surfaces.find((s: { surface: string }) => s.surface === "entity-meta-merge");
if (!surface) throw new Error("entity-meta-merge surface absent in develop matrix");
if (surface.cases.length !== 16) throw new Error(`develop surface carries ${surface.cases.length} cases, expected 16 — base drifted, re-census`);

// canonical position: registry order — after merge/order-rearranged, before
// merge/secured-auto-derived (verified against registry/test-cases.json)
const idx = surface.cases.findIndex((c: { name: string }) => c.name === "entity-meta-merge/merge/secured-auto-derived");
if (idx < 0) throw new Error("canonical anchor merge/secured-auto-derived not found");
surface.cases.splice(idx, 0, {
  name: "entity-meta-merge/merge/ref-depends-on-preserved",
  ts: true,
  py: true,
  cs: null,
  rs: true,
});
surface.totals = { pass: 17, fail: 0 };
surface.totals_py = { pass: 17, fail: 0 };
surface.totals_rs = { pass: 17, fail: 0 };
surface.measured_at = tsReport.started_at;
surface.measured_at_py = pyReport.started_at;
surface.measured_at_rs = rsReport.started_at;

writeFileSync("compliance/matrix.json", JSON.stringify(matrix, null, 2) + "\n");
console.log("matrix.json surgery written — entity-meta-merge 17 cases, ts/py/rs green, all foreign bytes preserved");

// verify matrix.md needs no change: the surface row must already read + + blank +
const md = readFileSync("compliance/matrix.md", "utf8");
const row = md.split("\n").find((l) => l.startsWith("| entity-meta-merge"));
console.log(`matrix.md row: ${row}`);
const cells = row?.split("|").map((c) => c.trim());
if (cells && cells[2] === "+" && cells[3] === "+" && cells[5] === "+") {
  console.log("matrix.md row already correct — no md change needed");
} else {
  console.log("WARNING: matrix.md row needs attention — inspect manually");
}
