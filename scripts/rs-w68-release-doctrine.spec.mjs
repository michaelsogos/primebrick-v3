/**
 * SPEC RS-W68 — release doctrine wave: the END-USER contract of the
 * documentation deliverables. The "end user" here is the next agent or human
 * executing a train release or writing a CI workflow proof: they must FIND
 * the doctrine in the canonical places, complete with the exact operational
 * bytes. Byte-presence assertion, never paraphrase-tolerant.
 *
 * Run: bun scripts/rs-w68-release-doctrine.spec.mjs   (from the repo root)
 */
import { readFileSync } from "node:fs";

let pass = 0, fail = 0;
const failures = [];
function check(label, fn) {
  try { fn(); pass++; console.log(`  PASS ${label}`); }
  catch (err) { fail++; failures.push(label); console.log(`  FAIL ${label}: ${String(err.message ?? err).slice(0, 200)}`); }
}
function assertIncludes(haystack, needle, what) {
  if (!haystack.includes(needle)) throw new Error(`missing: ${what} — expected byte fragment ${JSON.stringify(needle).slice(0, 90)}`);
}

const decisions = readFileSync("devin-workspace/DECISIONS.md", "utf8");
const plan = readFileSync("ai-plans/arch-polyglot-rust-microservices.md", "utf8");

console.log("SPEC rs-w68-release-doctrine");

check("1. DECISIONS carries the CI-isolation cross-lane lesson", () => {
  assertIncludes(decisions, "isolamento replicato", "the rule verbatim");
  assertIncludes(decisions, "lane-proximity", "the measured blindspot name");
  assertIncludes(decisions, "arch-polyglot-rust-microservices.md", "the ledger pointer");
});

// The section body only — byte fragments in wave ledgers do NOT count:
// the vacuum trap is the difference between a ledger that mentions a fact
// and the canonical procedure an executor can actually follow.
function procedureSection() {
  const start = plan.indexOf("## TRAIN RELEASE");
  if (start < 0) return "";
  const rest = plan.slice(start);
  const next = rest.indexOf("\n## ", 10);
  return next < 0 ? rest : rest.slice(0, next);
}

check("2. plan carries the permanent canonical train-release procedure section", () => {
  const sec = procedureSection();
  if (!sec) throw new Error("no ## TRAIN RELEASE section exists in the plan");
  assertIncludes(sec, "procedura operativa canonica", "the canonical-procedure marker");
});

check("3. the PROCEDURE enumerates BOTH consumer locks with exact paths", () => {
  const sec = procedureSection();
  if (!sec) throw new Error("no procedure section — cannot enumerate anything");
  assertIncludes(sec, "primebrick-v3-fabric-spec-rs/harness/testees/rs/Cargo.lock", "testee composite lock path");
  assertIncludes(sec, "primebrick-us-v3/rs-boilerplate/Cargo.lock", "boilerplate lock path");
});

check("4. the PROCEDURE carries the tag order and the re-tag safety rule", () => {
  const sec = procedureSection();
  if (!sec) throw new Error("no procedure section");
  if (!sec.includes("decimal → core → dal") && !sec.includes("ordine dei tag")) throw new Error("missing the explicit tag order inside the procedure");
  if (!/re-tag|nulla.{0,40}pubblicat/i.test(sec)) throw new Error("missing the re-tag safety rule (verify nothing published before re-tagging)");
});

check("5. the PROCEDURE carries the CI-isolation rule for workflow proofs", () => {
  const sec = procedureSection();
  if (!sec) throw new Error("no procedure section");
  assertIncludes(sec, "isolamento replicato", "the rule in the procedure itself");
});

console.log(`
SPEC rs-w68: PASS ${pass} FAIL ${fail}`);
if (failures.length) console.log(`failed: ${failures.join(" | ")}`);
process.exit(fail ? 1 : 0);
