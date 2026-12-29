/**
 * py-docs-extraction-family.spec.mjs — residual-19 end-user contract.
 *
 * End user: a developer consuming the public python libraries who opens the
 * docs site (or the repo) and reads the API reference. The reference must
 * exist, must be mechanically generated (never hand-maintained prose that
 * silently drifts), and the enforcement must make drift impossible at
 * commit time — not merely detectable later.
 *
 * Vectors:
 *  V1-V3   the four doctrine chapters exist in each python repo and the
 *          README exclusion note is gone (the decision is closed)
 *  V4      extraction machinery exists per repo and the two artifacts are
 *          committed (_extracted/api.json + api-reference.mdx)
 *  V5      extraction oracle — regeneration is byte-identical (run it)
 *  V6      content truth — a known public symbol appears with its real
 *          signature; private names never appear
 *  V7      governance enforcement — check_governance.py carries the
 *          freshness check and PASSES right now (drift impossible)
 *  V8      publication contract — api-reference registered in _order.json,
 *          frontmatter valid, AUTO-GENERATED marker present
 *  V9      MDX-safety — no raw { } < > in rendered prose cells (the site
 *          build breaks otherwise)
 *
 * Run: node scripts/py-docs-extraction-family.spec.mjs
 */

import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CONSTELLATION = resolve(HERE, "..", "..");
const REPOS = ["primebrick-v3-core-py", "primebrick-v3-dal-py", "primebrick-v3-sdk-py"];
const ROOTS = Object.fromEntries(REPOS.map((r) => [r, join(CONSTELLATION, r)]));

let pass = 0, fail = 0;
const failures = [];
function check(name, fn) {
  try {
    const r = fn();
    if (r === true) { pass++; console.log(`PASS ${name}`); }
    else { fail++; failures.push(name); console.log(`FAIL ${name}: ${r}`); }
  } catch (e) {
    fail++; failures.push(name); console.log(`FAIL ${name}: ${String(e.message || e).slice(0, 300)}`);
  }
}

const CHAPTERS = ["docs-dev-guide", "docs-order", "docs-pipeline", "docs-sync-on-close"];

// ── V1-V3 doctrine chapters present, exclusion note closed ──────────────
for (const repo of REPOS) {
  check(`V1 ${repo}: quattro capitoli dottrinali presenti`, () => {
    const missing = CHAPTERS.filter((c) => !existsSync(join(ROOTS[repo], "docs", "ai", `${c}.md`)));
    return missing.length === 0 ? true : `capitoli mancanti: ${missing.join(", ")}`;
  });
}
check("V2 nota di esclusione rimossa dai README (decisione chiusa)", () => {
  const stale = REPOS.filter((repo) => {
    const readme = join(ROOTS[repo], "docs", "ai", "README.md");
    if (!existsSync(readme)) return true;
    return readFileSync(readme, "utf8").includes("Not yet present");
  });
  return stale.length === 0 ? true : `nota ancora presente in: ${stale.join(", ")}`;
});
check("V3 capitoli indicizzati nel README di ciascun repo", () => {
  const missing = REPOS.filter((repo) => {
    const readme = readFileSync(join(ROOTS[repo], "docs", "ai", "README.md"), "utf8");
    return !CHAPTERS.every((c) => readme.includes(`${c}.md`));
  });
  return missing.length === 0 ? true : `indice incompleto in: ${missing.join(", ")}`;
});

// ── V4 artifacts committed ──────────────────────────────────────────────
check("V4 artifacts estratti committati in ogni repo", () => {
  const missing = [];
  for (const repo of REPOS) {
    if (!existsSync(join(ROOTS[repo], "tools", "extract_api_docs.py"))) missing.push(`${repo}:tools/extract_api_docs.py`);
    if (!existsSync(join(ROOTS[repo], "docs", "dev-guide", "_extracted", "api.json"))) missing.push(`${repo}:_extracted/api.json`);
    if (!existsSync(join(ROOTS[repo], "docs", "dev-guide", "api-reference.mdx"))) missing.push(`${repo}:api-reference.mdx`);
  }
  return missing.length === 0 ? true : `mancanti: ${missing.join(" ; ")}`;
});

// ── V5 extraction oracle: regeneration byte-identical ───────────────────
check("V5 oracle estrazione byte-identico in ogni repo", () => {
  const bad = [];
  for (const repo of REPOS) {
    const extractor = join(ROOTS[repo], "tools", "extract_api_docs.py");
    if (!existsSync(extractor)) { bad.push(`${repo}:extractor assente`); continue; }
    try {
      execSync(`python "${extractor}" --check`, { cwd: ROOTS[repo], stdio: "pipe" });
    } catch (e) {
      bad.push(`${repo}: drift o errore — ${String(e.stderr || e.message).slice(0, 160)}`);
    }
  }
  return bad.length === 0 ? true : bad.join(" ; ");
});

// ── V6 content truth ────────────────────────────────────────────────────
check("V6 verita' del contenuto: simboli pubblici presenti, privati assenti", () => {
  const EXPECT = {
    "primebrick-v3-core-py": ["dumps", "loads"],
    "primebrick-v3-dal-py": ["Column"],
    "primebrick-v3-sdk-py": ["verify_api_key"],
  };
  const bad = [];
  for (const repo of REPOS) {
    const ref = join(ROOTS[repo], "docs", "dev-guide", "api-reference.mdx");
    if (!existsSync(ref)) { bad.push(`${repo}:reference assente`); continue; }
    const text = readFileSync(ref, "utf8");
    const api = JSON.parse(readFileSync(join(ROOTS[repo], "docs", "dev-guide", "_extracted", "api.json"), "utf8"));
    const symbols = JSON.stringify(api);
    for (const probe of EXPECT[repo]) {
      if (!symbols.includes(probe)) bad.push(`${repo}:${probe} assente in api.json`);
    }
    // private names never leak into the public reference
    if (/`_[a-z]/i.test(text)) bad.push(`${repo}: nomi privati nella reference`);
    // the reference must carry real content, not a stub
    if (text.length < 5000) bad.push(`${repo}: reference troppo corta (${text.length}) — stub?`);
  }
  return bad.length === 0 ? true : bad.join(" ; ");
});

// ── V7 governance enforcement wired and green ───────────────────────────
check("V7 governance spec porta il freshness check ed e' verde ora", () => {
  const bad = [];
  for (const repo of REPOS) {
    const gov = join(ROOTS[repo], "specs", "check_governance.py");
    if (!existsSync(gov)) { bad.push(`${repo}:governance assente`); continue; }
    if (!readFileSync(gov, "utf8").includes("extract_api_docs")) {
      bad.push(`${repo}: freshness check non cablato in governance`); continue;
    }
    try {
      execSync(`python "${gov}"`, { cwd: ROOTS[repo], stdio: "pipe" });
    } catch (e) {
      bad.push(`${repo}: governance ROSSA — ${String(e.stdout || e.message).slice(-160)}`);
    }
  }
  return bad.length === 0 ? true : bad.join(" ; ");
});

// ── V8 publication contract ─────────────────────────────────────────────
check("V8 contratto pubblicazione: _order.json, frontmatter, marker", () => {
  const bad = [];
  for (const repo of REPOS) {
    const orderPath = join(ROOTS[repo], "docs", "dev-guide", "_order.json");
    if (!existsSync(orderPath)) { bad.push(`${repo}:_order assente`); continue; }
    const order = JSON.parse(readFileSync(orderPath, "utf8"));
    if (!order.pages.includes("api-reference")) bad.push(`${repo}:api-reference non registrata in _order.json`);
    const ref = join(ROOTS[repo], "docs", "dev-guide", "api-reference.mdx");
    if (!existsSync(ref)) continue;
    const text = readFileSync(ref, "utf8");
    // the AUTO-GENERATED marker may lead the file — same shape as the TS
    // reference pages already live on the site; frontmatter follows it
    if (!/^(<!-- AUTO-GENERATED:reference -->\n)?---\n[\s\S]*?title:.+\n[\s\S]*?description:.+\n---/.test(text)) bad.push(`${repo}:frontmatter invalido`);
    if (!text.includes("AUTO-GENERATED")) bad.push(`${repo}:marker AUTO-GENERATED assente`);
  }
  return bad.length === 0 ? true : bad.join(" ; ");
});

// ── V9 MDX-safety in rendered prose ─────────────────────────────────────
check("V9 MDX-safety: niente brace/tag raw nelle celle di prosa", () => {
  const bad = [];
  for (const repo of REPOS) {
    const ref = join(ROOTS[repo], "docs", "dev-guide", "api-reference.mdx");
    if (!existsSync(ref)) continue;
    for (const line of readFileSync(ref, "utf8").split("\n")) {
      // table cells and prose lines: strip inline code spans, then scan
      if (!line.startsWith("|") && !line.startsWith("#")) continue;
      const stripped = line.replace(/`[^`]*`/g, "");
      if (/[{}<>]/.test(stripped)) {
        bad.push(`${repo}: riga unsafe: ${line.slice(0, 90)}`);
        break;
      }
    }
  }
  return bad.length === 0 ? true : bad.join(" ; ");
});

console.log(`\nPASS ${pass}  FAIL ${fail}  total ${pass + fail}`);
if (failures.length) console.log(`failures: ${failures.join(" ; ")}`);
process.exit(fail ? 1 : 0);
