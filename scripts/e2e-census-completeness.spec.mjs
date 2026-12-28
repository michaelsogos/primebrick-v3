#!/usr/bin/env node
/**
 * e2e-census-completeness.spec.mjs — mechanical completeness verification of the
 * E2E casdoor-impact census (task 6, iam-ory-replaces-casdoor.md).
 *
 * The end-user-facing result codified here: the census artifact is COMPLETE and
 * STRUCTURED — every test file in the fleet that touches casdoor (directly or via
 * the shared machinery) is catalogued with a destructiveness class from the closed
 * vocabulary, so the migration design never discovers an uncatalogued spec at
 * execution time.
 *
 * Strict artifact format verified mechanically:
 *   - file: ai-plans/iam-e2e-census.md
 *   - declaration line: "censimento completo: sì"
 *   - inventory table rows: `| <repo>/<relpath> | <CLASS> | ...notes... |`
 *   - CLASS ∈ closed vocabulary (see CLASSES below)
 *   - every grep-hit file has exactly one row; no row points at a nonexistent file
 *   - totals stated in the artifact match the filesystem
 */

import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { join, relative, sep } from "path";
import { execSync } from "child_process";

const ROOT = "D:/git/primebrick";
const ARTIFACT = join(ROOT, "_lanes/iam/primebrick-workspace/ai-plans/iam-e2e-census.md");

// Closed destructiveness/migration-impact vocabulary (the census legend must define these).
const CLASSES = [
  "D-IDP-DB", // direct reads/writes into the IdP database (getCasdoorPool & co) — worst vector
  "D-IDP-API", // writes through the IdP API (create/delete users, credential/MFA manipulation)
  "M-FIXTURE", // self-owned ephemeral fixture lifecycle (create+destroy own actors)
  "RO-INTERCEPT", // read-only interception of system artefacts (mail logs, OTP extraction)
  "CRYPTO", // pure cryptographic helper, zero state contact
  "N-PASS", // neutral — uses shared auth machinery only, impact concentrated elsewhere
];

let pass = 0, fail = 0;
const failures = [];
function check(name, ok, detail = "") {
  if (ok) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; failures.push(name); console.log(`  FAIL ${name}${detail ? " — " + detail : ""}`); }
}

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e === "dist" || e === ".git" || e === "test-results") continue;
    const full = join(dir, e);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function grepHits(dir, needles, fileFilter) {
  const files = walk(dir).filter(fileFilter);
  const hits = [];
  for (const f of files) {
    let text;
    try { text = readFileSync(f, "utf-8"); } catch { continue; }
    const low = text.toLowerCase();
    if (needles.some((n) => low.includes(n))) hits.push(f);
  }
  return hits;
}

console.log("e2e-census-completeness spec — task 6\n");

// ---------- Surface definitions ----------
const TEST_FILE = (f) => /\.(spec|test)\.(ts|mts|mjs|js)$/.test(f);
const HELPER_FILE = (f) => f.endsWith(".ts");

const surfaces = {
  "fe-e2e-specs": {
    dir: join(ROOT, "primebrick-fe-v3/src/e2e"),
    filter: TEST_FILE,
    needles: ["casdoor"],
  },
  "fe-e2e-helpers": {
    dir: join(ROOT, "primebrick-fe-v3/src/e2e/helpers"),
    filter: HELPER_FILE,
    needles: ["casdoor", "getcasdoorpool"],
  },
  "us-src-tests": {
    dir: join(ROOT, "primebrick-us-v3"),
    filter: (f) => TEST_FILE(f) && f.includes(`${sep}src${sep}`),
    needles: ["casdoor"],
  },
  "us-scripts-e2e": {
    dir: join(ROOT, "primebrick-us-v3/scripts"),
    filter: (f) => f.endsWith(".e2e.test.mjs"),
    needles: ["casdoor"],
  },
};

// library repos — unit-test surfaces
for (const lib of ["primebrick-v3-sdk", "primebrick-dal-v3", "primebrick-v3-core", "primebrick-v3-ui"]) {
  surfaces[`lib-${lib}`] = {
    dir: join(ROOT, lib),
    filter: TEST_FILE,
    needles: ["casdoor"],
  };
}

// ---------- Compute the hit inventory ----------
const inventory = [];
for (const [sname, s] of Object.entries(surfaces)) {
  const hits = grepHits(s.dir, s.needles, s.filter);
  for (const h of hits) inventory.push({ surface: sname, abs: h, rel: relative(ROOT, h).split(sep).join("/") });
}
console.log(`inventory measured: ${inventory.length} casdoor-touching test/helper files across ${Object.keys(surfaces).length} surfaces\n`);

// ---------- Artifact checks ----------
check("artifact exists at ai-plans/iam-e2e-census.md", existsSync(ARTIFACT));
if (!existsSync(ARTIFACT)) {
  console.log(`\nRESULT: 0/${inventory.length + 4} — artifact missing, census not written`);
  process.exit(1);
}
const art = readFileSync(ARTIFACT, "utf-8");

check("artifact declares 'censimento completo: sì'", /censimento completo:\s*sì/i.test(art));

// legend: every class of the closed vocabulary is defined in the artifact
const legendOk = CLASSES.every((c) => art.includes(c));
check("closed destructiveness vocabulary fully defined in legend", legendOk);

// parse inventory rows: | <path> | <CLASS> | ...
const rows = [];
for (const line of art.split("\n")) {
  const m = line.match(/^\|\s*([A-Za-z0-9_\-./]+\.(ts|mts|mjs|js))\s*\|\s*([A-Z\-]+)\s*\|/);
  if (m) rows.push({ path: m[1], cls: m[3] }); // m[2] is the extension capture group
}
check("artifact carries at least one inventory row", rows.length > 0, `${rows.length} rows parsed`);

// every hit file is catalogued (match by repo-relative suffix)
const catalogued = new Set(rows.map((r) => r.path));
const missing = inventory.filter((i) => ![...catalogued].some((p) => i.rel.endsWith(p) || p.endsWith(i.rel) || i.rel.includes(p)));
check("every casdoor-touching file in the fleet is catalogued", missing.length === 0,
  missing.length ? `${missing.length} missing: ${missing.slice(0, 3).map((m) => m.rel).join(", ")}` : "");

// no row points at a file that does not exist or is not a hit
const phantom = rows.filter((r) => {
  const hit = inventory.find((i) => i.rel.endsWith(r.path) || r.path.endsWith(i.rel) || i.rel.includes(r.path));
  return !hit;
});
check("no phantom rows (catalogued entries must be real hit files)", phantom.length === 0,
  phantom.length ? `${phantom.length} phantom: ${phantom.slice(0, 3).map((p) => p.path).join(", ")}` : "");

// every row class is in the closed vocabulary
const badClass = rows.filter((r) => !CLASSES.includes(r.cls));
check("every row uses a class from the closed vocabulary", badClass.length === 0,
  badClass.length ? `bad classes: ${badClass.slice(0, 3).map((b) => `${b.path}=${b.cls}`).join(", ")}` : "");

// destructiveness evidence: the census must carry at least the known worst offenders
// (measured pre-census: db.ts and test-users.ts use the direct casdoor DB pool)
check("db.ts (casdoor-pool owner) classified D-IDP-DB",
  rows.some((r) => r.path.includes("db.ts") && r.cls === "D-IDP-DB"));

// totals declaration: artifact states the fleet e2e spec count and it matches reality
const totalSpecFiles = walk(join(ROOT, "primebrick-fe-v3/src/e2e")).filter(TEST_FILE).length;
const mTotal = art.match(/totale spec playwright.*?(\d+)/i);
check("artifact states playwright spec total matching filesystem",
  mTotal && parseInt(mTotal[1], 10) === totalSpecFiles,
  `filesystem=${totalSpecFiles} artifact=${mTotal ? mTotal[1] : "missing"}`);

console.log(`\nRESULT: ${pass}/${pass + fail} green`);
if (fail) { console.log("failing:", failures.join(" | ")); process.exit(1); }
console.log("CENSUS COMPLETE — every casdoor contact in the test fleet is catalogued");
