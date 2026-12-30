// py-meta-merge-depends-on.spec.mjs — wave feat-meta-merge-depends-on-golden
// (residuo root 18). End-user contract: the golden entity-meta-merge surface
// carries the depends_on cascade case — authored depends_on survives the
// merge verbatim while ref facts derive from the entity class — and the
// conformance tribunal measures ts+py byte-exact on it.
// Usage: bun scripts/py-meta-merge-depends-on.spec.mjs   (from THIS repo dir;
// expects sibling ../primebrick-v3-fabric-spec lane geometry)
import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";

const FABRIC = new URL("../../primebrick-v3-fabric-spec/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
let pass = 0, fail = 0;
const failures = [];
function check(id, ok, detail) {
  if (ok) { pass++; console.log(`ok   ${id}`); }
  else { fail++; failures.push(id); console.log(`FAIL ${id} — ${detail}`); }
}
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

// ── V1: the case exists in the golden surface ────────────────────────────
const vecPath = `${FABRIC}/golden/entity-meta-merge/vectors.json`;
let vec = null;
try { vec = JSON.parse(readFileSync(vecPath, "utf8")); } catch { /* absent */ }
const kase = vec?.cases?.find((c) => c.id === "merge/ref-depends-on-preserved");
check("V1 case-present", !!kase, "merge/ref-depends-on-preserved absent from golden/entity-meta-merge/vectors.json");

if (kase) {
  // ── V2: outcome is a clean return (no guard fires on authored depends_on) ──
  check("V2 outcome-returned", kase.outcome?.kind === "returned", `outcome kind is ${kase.outcome?.kind} — depends_on authoring must never throw`);

  if (kase.outcome?.kind === "returned") {
    const cols = kase.outcome.result.columns ?? [];
    const addr = cols.find((c) => c.key === "local_address_uuid");
    const cust = cols.find((c) => c.key === "customer_uuid");
    // ── V3: authored depends_on preserved byte-exact on the dependent column ──
    check(
      "V3 depends-on-preserved",
      !!addr && JSON.stringify(addr.depends_on) === JSON.stringify({ field: "customer_uuid", filter_field: "customer_uuid" }),
      `local_address_uuid.depends_on = ${JSON.stringify(addr?.depends_on)} — authored cascade must survive the merge verbatim`,
    );
    // ── V4: the parent ref column carries no depends_on (authored contrast) ──
    check("V4 parent-clean", !!cust && cust.depends_on === undefined, `customer_uuid.depends_on = ${JSON.stringify(cust?.depends_on)} — never invented`);
    // ── V5: ref facts derive from the entity class on BOTH ref columns ──
    check(
      "V5 ref-derived",
      !!cust && cust.type === "ref" && JSON.stringify(cust.ref) === JSON.stringify({ entity: "customer" }) &&
        !!addr && addr.type === "ref" && JSON.stringify(addr.ref) === JSON.stringify({ entity: "local_address" }),
      `customer ref=${JSON.stringify(cust?.ref)} type=${cust?.type} / address ref=${JSON.stringify(addr?.ref)} type=${addr?.type} — class facts must derive`,
    );
  }
}

// ── V6: extraction oracle — re-running the extractor is byte-identical ───
if (kase) {
  const before = sha(vecPath);
  try {
    execSync("bun tools/extract-entity-meta-merge.ts", { cwd: FABRIC, stdio: "pipe" });
    check("V6 extraction-oracle", sha(vecPath) === before, "re-extraction mutated golden bytes — drift between fixture/extractor and golden");
  } catch (e) {
    check("V6 extraction-oracle", false, `extractor failed: ${String(e).slice(0, 160)}`);
  }
}

// ── V7/V8: tribunal reports — ts + py measured green on the surface ──────
// (reports land in harness/reports/ after the compliance measurement; the
// wave measures py inside the dev container per doctrine — the harness
// enforces it mechanically.)
for (const [lang, tag] of [["ts", "V7"], ["py", "V8"]]) {
  const repFile = lang === "ts" ? `${FABRIC}/harness/out/compliance/entity-meta-merge.json` : `${FABRIC}/harness/out/compliance/entity-meta-merge.${lang}.json`;
  if (!existsSync(repFile)) {
    check(`${tag} tribunal-${lang}`, false, `report ${repFile} absent — measurement never ran`);
    continue;
  }
  const rep = JSON.parse(readFileSync(repFile, "utf8"));
  const depCase = rep.cases?.find((c) => c.id === "merge/ref-depends-on-preserved");
  check(
    `${tag} tribunal-${lang}`,
    rep.totals?.fail === 0 && depCase?.verdict === "pass",
    `totals=${JSON.stringify(rep.totals)} depends-case=${depCase?.verdict ?? "absent"} — byte-exact conformance required`,
  );
}

console.log(`\n${pass} pass, ${fail} fail${fail ? " — " + failures.join(", ") : ""}`);
process.exit(fail === 0 ? 0 : 1);
