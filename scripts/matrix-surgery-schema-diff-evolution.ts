// matrix-surgery-schema-diff-evolution.ts — ratified matrix surgery (wave-18
// precedent, same shape): insert the NEW schema-diff-evolution surface with
// REAL measured evidence into the develop-matrix bytes, byte-preserving every
// foreign surface and foreign-lane cell.
// Reads: develop matrix from git, the two real harness reports from
// harness/out/compliance. Writes: compliance/matrix.json canonical emission
// bytes + the matrix.md surface row.
// cs/rs cells are honestly NULL — the mirrors exist (harness/testees/rs,
// /cs) but measurement belongs to the foreign lanes in their conformance
// boxes, never here. Blank means unknown, never forgotten.
import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const developMatrix = execSync("git show origin/develop:compliance/matrix.json", { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const matrix = JSON.parse(developMatrix);

const tsReport = JSON.parse(readFileSync("harness/out/compliance/schema-diff-evolution.json", "utf8"));
const pyReport = JSON.parse(readFileSync("harness/out/compliance/schema-diff-evolution.py.json", "utf8"));

for (const [tag, rep] of [["ts", tsReport], ["py", pyReport]] as const) {
  if (rep.totals.fail !== 0 || rep.totals.pass !== 12) {
    console.error(`surgery refused: ${tag} report is not green 12/12 — ${JSON.stringify(rep.totals)}`);
    process.exit(1);
  }
}

if (matrix.surfaces.some((s: { surface: string }) => s.surface === "schema-diff-evolution")) {
  console.error("surgery refused: surface already present in develop matrix — base drifted, re-census");
  process.exit(1);
}

const golden = JSON.parse(readFileSync("golden/schema-diff-evolution/vectors.json", "utf8"));
const cases = golden.cases.map((c: { id: string }) => ({
  name: `schema-diff-evolution/${c.id}`,
  ts: true,
  py: true,
  cs: null,
  rs: null,
}));

const entry = {
  surface: "schema-diff-evolution",
  measured_at: tsReport.started_at,
  totals: { pass: 12, fail: 0 },
  measured_at_py: pyReport.started_at,
  totals_py: { pass: 12, fail: 0 },
  measured_at_cs: null,
  totals_cs: null,
  measured_at_rs: null,
  totals_rs: null,
  cases,
};

// canonical position: right after the schema-ddl-generation sibling — the
// surface family order of the harness registration.
const idx = matrix.surfaces.findIndex((s: { surface: string }) => s.surface === "schema-ddl-generation");
if (idx < 0) throw new Error("schema-ddl-generation surface absent in develop matrix — anchor missing");
matrix.surfaces.splice(idx + 1, 0, entry);

writeFileSync("compliance/matrix.json", JSON.stringify(matrix, null, 2) + "\n");
console.log(`matrix.json surgery written — schema-diff-evolution 12 cases inserted at position ${idx + 1}, ts/py green, cs/rs honestly blank`);

// matrix.md — the surface row in the OTel-format table. Columns per the
// header: surface | ts | py | cs | rs — blank for unmeasured cells.
const mdPath = "compliance/matrix.md";
const md = readFileSync(mdPath, "utf8");
const ddlRow = md.split("\n").find((l) => l.startsWith("| schema-ddl-generation"));
if (!ddlRow) throw new Error("matrix.md ddl-generation row missing — anchor missing");
const newRow = "| schema-diff-evolution | + | + |  |  |";
if (md.includes("| schema-diff-evolution")) {
  console.log("matrix.md row already present — no md change needed");
} else {
  const lines = md.split("\n");
  const rowIdx = lines.findIndex((l) => l.startsWith("| schema-ddl-generation"));
  lines.splice(rowIdx + 1, 0, newRow);
  writeFileSync(mdPath, lines.join("\n"));
  console.log("matrix.md row inserted after the ddl-generation sibling");
}
