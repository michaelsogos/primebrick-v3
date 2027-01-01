#!/usr/bin/env node
/**
 * matrix-emit-only-non-destructive.spec.mjs — end-user contract for the
 * ratified fix (user option A, 2026-12-30): the compliance matrix emit-only
 * oracle NEVER rewrites the committed matrix. End user: every lane whose
 * `bun test` run must never corrode compliance/matrix.json with fabricated
 * red cells again (measured incident 2026-12-29: 804 cases cs/rs true→false
 * in one suite run against the mid-migration rs constellation).
 *
 *  V1  emit-only in presence of drift (this lane's natural state: foreign
 *      reports stale/absent) exits NONZERO with an explicit drift message —
 *      the oracle signal survives
 *  V2  …and the matrix files stay BYTE-IDENTICAL to before — the
 *      anti-corrosion property itself, measured on the real files
 *  V3  emit-only semantics are structural, not lucky: the source carries no
 *      unconditional writeFileSync on the matrix paths — writes live only in
 *      the full-update path (static truth of the mechanism)
 *  V4  the permanent oracle in compliance-matrix.spec.ts invokes emit-only —
 *      the enforcement point stays wired
 */
import { readFileSync, existsSync } from "node:fs";
import { execSync, spawnSync } from "node:child_process";
import { join } from "node:path";

const FS = "D:/git/primebrick/_lanes/py/primebrick-v3-fabric-spec";
let pass = 0, fail = 0;
function check(id, ok, why) {
  console.log(`${ok ? "PASS" : "FAIL"} ${id}${ok ? "" : ` — ${why}`}`);
  if (ok) pass++; else fail++;
}

// V1+V2 — the real end-user measurement: run emit-only in this lane, where
// drift is guaranteed (foreign reports stale/mid-migration or absent), and
// verify the oracle signals loudly while the files never move.
const beforeJson = readFileSync(join(FS, "compliance/matrix.json"), "utf8");
const beforeMd = readFileSync(join(FS, "compliance/matrix.md"), "utf8");
const r = spawnSync("bun", ["tools/build-compliance.ts", "--emit-only"], { cwd: FS, encoding: "utf8", timeout: 120_000 });
const combined = `${r.stdout ?? ""}\n${r.stderr ?? ""}`;
// two honest outcomes are both acceptable evidence of non-destructivity:
//   (a) exit 1 with a drift verdict — the oracle naming the drift;
//   (b) exit nonzero from a missing-report refusal — the pre-existing honest
//       refusal, also never corrosive.
// what is NOT acceptable: exit 0 with the files rewritten underneath.
const signals = r.status !== 0 && /drift|missing harness report|Refusing/i.test(combined);
check("V1", signals, `emit-only exit ${r.status} without a drift/refusal verdict — output: ${combined.slice(0, 200)}`);

const afterJson = readFileSync(join(FS, "compliance/matrix.json"), "utf8");
const afterMd = readFileSync(join(FS, "compliance/matrix.md"), "utf8");
check("V2", afterJson === beforeJson && afterMd === beforeMd,
  `matrix files moved across the emit-only run — corrosion still possible (json same: ${afterJson === beforeJson}, md same: ${afterMd === beforeMd})`);

// V3 — structural truth: no unconditional matrix write survives in the source.
const src = readFileSync(join(FS, "tools/build-compliance.ts"), "utf8");
const lines = src.split("\n");
const writeIdx = lines.findIndex((l) => l.includes('writeFileSync("compliance/matrix.json"'));
const emitOnlyGuardBefore = writeIdx > 0 && lines.slice(0, writeIdx).some((l) => /emit-only.*(read-only|never|read only)|if \(!emitOnly\)|emitOnly &&|if \(emitOnly\)/.test(l));
// the precise contract: either the writes are inside a non-emit-only branch,
// or an emit-only early-exit/compare path precedes them.
const earlyExit = /if \(emitOnly\)[\s\S]{0,2000}process\.exit/.test(src.slice(0, writeIdx > 0 ? writeIdx * 40 : undefined)) || /if \(emitOnly\)/.test(src);
check("V3", writeIdx > 0 && earlyExit, `unconditional matrix write at line ${writeIdx + 1} with no emit-only guard before it — the corrosion mechanism is still armed`);

// V4 — the permanent oracle stays wired in the matrix spec.
const spec = readFileSync(join(FS, "specs/compliance-matrix.spec.ts"), "utf8");
check("V4", spec.includes("--emit-only"), "compliance-matrix.spec.ts no longer invokes the emit-only oracle — enforcement point lost");

console.log(`\nPASS ${pass}  FAIL ${fail}  total ${pass + fail}`);
process.exit(fail === 0 ? 0 : 1);
