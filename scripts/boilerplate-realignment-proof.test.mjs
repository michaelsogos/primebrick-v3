// boilerplate-realignment-proof — spec end-user del template riallineato.
// L'utente finale di un template è chi lo CLONA: la spec misura ciò che un
// clone eredita alla nascita. Zero meccanismi interni come fine: ogni assert
// è una proprietà che il clone riceve o non riceve.
// Uso: node scripts/boilerplate-realignment-proof.test.mjs [boilerplateDir]
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const TPL = process.argv[2] || "D:/git/primebrick/_lanes/security/primebrick-us-v3-tpl/boilerplate";
let pass = 0, fail = 0;
const results = [];
function check(id, desc, ok, detail = "") {
  results.push({ id, desc, ok, detail });
  if (ok) pass++; else fail++;
}

// N0 — non-vacuity witness: il template esiste ed è leggibile
let pkg;
try { pkg = JSON.parse(readFileSync(join(TPL, "package.json"), "utf8")); } catch { pkg = null; }
check("N0", "witness: boilerplate presente e package.json leggibile", !!pkg, pkg ? `name=${pkg.name}` : "unreadable");

// T1 — harness bun test puro: zero vitest/vite in deps e script
const allDeps = JSON.stringify({ ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) });
const scripts = JSON.stringify(pkg?.scripts || {});
check("T1a", "zero vitest/vite nelle dipendenze", !/vitest|"vite"/.test(allDeps), /vitest/.test(allDeps) ? "vitest presente" : (/\"vite\"/.test(allDeps) ? "vite presente" : "clean"));
check("T1b", "test script usa bun test", /bun test/.test(scripts) && !/vitest/.test(scripts), scripts.match(/"test"[^,]*/)?.[0] || "missing");

// T2 — i test importano da bun:test
let testSrc = "";
try { testSrc = readFileSync(join(TPL, "src/__tests__/boilerplate.test.ts"), "utf8"); } catch {}
check("T2", "test file importa da bun:test, mai vitest", /from "bun:test"/.test(testSrc) && !/from "vitest"/.test(testSrc), testSrc.match(/import.*from.*(vitest|bun:test).*/)?.[0]?.trim() || "not found");

// T3 — trust-form canonica: PRIMEBRICK_MIGRATION_TRUST onorato
const indexSrc = readFileSync(join(TPL, "src/index.ts"), "utf8");
check("T3", "migration trust onora PRIMEBRICK_MIGRATION_TRUST", /PRIMEBRICK_MIGRATION_TRUST/.test(indexSrc), indexSrc.includes("PRIMEBRICK_MIGRATION_TRUST") ? "present" : "absent — NODE_ENV-only stale form");

// T4 — labelKey nella registrazione
check("T4", "labelKey dichiarato in service.register", /labelKey:\s*"boilerplate\.module\.name"/.test(indexSrc), indexSrc.match(/labelKey[^\n]*/)?.[0] || "absent");

// T5/T6 — patch series: zero shield seeds, infra container-shaped
const patchDir = join(TPL, "db-meta/patches");
const patches = readdirSync(patchDir).filter(f => f.endsWith(".sql")).sort();
const allSql = patches.map(f => readFileSync(join(patchDir, f), "utf8")).join("\n");
check("T5", "zero seed shield/gateway secrets nella serie", !/service_client_shield_(key|secret)|gateway_token/.test(allSql), allSql.match(/service_client_shield_\w+/)?.[0] || "clean");
check("T6a", "nats seed container-shaped (mai 127.0.0.1)", !/nats_url['\s,]+'nats:\/\/127\.0\.0\.1/.test(allSql) && /nats:\/\/primebrick-nats:4222/.test(allSql), allSql.match(/'nats_url'[^)]*'[^']*'/)?.[0]?.slice(0, 60) || "not found");
check("T6b", "zero localhost/127.0.0.1 negli seed infra", !/(be_url|nats_url|redis_url)['\s,]+'[^']*(127\.0\.0\.1|localhost)/.test(allSql), "infra seed urls");

// T7 — serie consolidata birth-end-state: nessuna patch ALTERA test_items dopo la creazione
const createsTestItems = patches.filter(f => /CREATE TABLE.*test_items/i.test(readFileSync(join(patchDir, f), "utf8")));
const altersTestItems = patches.filter(f => /ALTER TABLE\s+(\w+\.)?test_items/i.test(readFileSync(join(patchDir, f), "utf8")));
const redefinitionDance = patches.filter(f => /DROP INDEX|REINDEX|CREATE UNIQUE INDEX.*test_items/i.test(readFileSync(join(patchDir, f), "utf8")) && !/CREATE TABLE/i.test(readFileSync(join(patchDir, f), "utf8")));
check("T7a", "test_items creato una sola volta", createsTestItems.length === 1, `creates=${createsTestItems.join(",")}`);
check("T7b", "zero patch evolutive ALTER su test_items (end-state folded)", altersTestItems.length === 0, `alters=${altersTestItems.join(",") || "none"}`);
check("T7c", "zero dance di ridefinizione indici", redefinitionDance.length === 0, `dance=${redefinitionDance.join(",") || "none"}`);

// T8 — serverUrl coerente con EXPOSE del Dockerfile dev
const srSrc = readFileSync(join(TPL, "src/service-routes.ts"), "utf8");
const dockerSrc = readFileSync(join(TPL, "Dockerfile"), "utf8");
const serverUrlPort = srSrc.match(/serverUrl:\s*"http:\/\/localhost:(\d+)"/)?.[1];
const exposePorts = [...dockerSrc.matchAll(/EXPOSE\s+(\d+)/g)].map(m => m[1]);
check("T8", "serverUrl coerente con una EXPOSE del Dockerfile", !!serverUrlPort && exposePorts.includes(serverUrlPort), `serverUrl=${serverUrlPort} expose=${exposePorts.join("/")}`);

// T9 — docs aggiornate: zero vitest nella dev-guide del template
const docsSrc = readFileSync(join(TPL, "docs/dev-guide/index.mdx"), "utf8");
check("T9", "docs dev-guide zero vitest", !/vitest/i.test(docsSrc), docsSrc.match(/vitest/i)?.[0] || "clean");

console.log("");
for (const r of results) console.log(`${r.ok ? "✅" : "❌"} ${r.id}  ${r.desc}${r.detail ? `  — ${r.detail}` : ""}`);
console.log(`\n${pass} passed, ${fail} failed — witness N0 ${results[0].ok ? "present" : "MISSING"}`);
process.exit(fail > 0 ? 1 : 0);
