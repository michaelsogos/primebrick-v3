// security-anomaly-entity-proof — spec end-user per la nascita dell'entità
// security_anomaly in bedivere. Misura la verità operatore: la tabella, la
// superficie proxied, l'audit trail, le translations, il registry RBAC.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

let pass = 0, fail = 0;
const results = [];
function check(id, desc, ok, detail = "") {
  results.push({ id, desc, ok, detail });
  if (ok) pass++; else fail++;
}
function psql(sql) {
  try {
    return execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql}"`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch { return ""; }
}

// N0 — non-vacuity witness: la tabella esiste?
const tableCount = psql("select count(*) from information_schema.tables where table_schema='bedivere' and table_name='security_anomalies'");
check("N0", "witness: tabella security_anomalies presente in schema bedivere", tableCount === "1", `count=${tableCount || "query-failed"}`);

// E1 — colonne ratificate presenti
const cols = psql("select string_agg(column_name, ',' order by column_name) from information_schema.columns where table_schema='bedivere' and table_name='security_anomalies'");
const required = ["anomaly_type", "severity", "evidence", "actor", "ip", "subject", "service_code", "detected_at"];
const missing = required.filter(c => !cols.split(",").includes(c));
check("E1", "colonne ratificate presenti (type/severity/evidence/actor/ip/subject/service/detected_at)", tableCount === "1" && missing.length === 0, missing.length ? `missing=${missing.join(",")}` : "all present");

// E2 — la superficie openapi del brick dichiara le rotte security_anomaly.
// Il 401 gateway NON discrimina (arriva prima del routing, entità presente o no
// — misurato 2026-12-23: anche openapi diretto è 401 proof-of-possession).
// La verità end-user non vacua: l'artifact openapi emesso porta i path dell'entità.
let pathsHit = 0, emitDetail = "";
try {
  const out = execSync('docker exec primebrick-bedivere-dev bun src/index.ts --emit-docs 2>&1', { stdio: ["ignore", "pipe", "ignore"], timeout: 120000 }).toString();
  pathsHit = (out.match(/security_anomaly/g) || []).length;
  emitDetail = `security_anomaly hits in emitted docs: ${pathsHit}`;
} catch (e) { emitDetail = "emit-failed"; }
// anche grep dei file emessi nel brick (docs output) — il conteggio log basta se la emissione stampa i path
let fileHit = 0;
try {
  const g = execSync('docker exec primebrick-bedivere-dev sh -c "grep -c security_anomaly dist/docs-pack/openapi.json 2>/dev/null"', { stdio: ["ignore", "pipe", "ignore"], timeout: 30000 }).toString().trim();
  fileHit = parseInt(g || "0") || 0;
} catch {}
check("E2", "openapi emesso dichiara rotte security_anomaly (artifact dist/docs-pack/openapi.json, mai vacuo)", fileHit >= 5, `${emitDetail} | artifact_hits=${fileHit}`);

// E3 — audit trail materializzato e partizionato
const auditCount = psql("select count(*) from information_schema.tables where table_schema='bedivere' and table_name='security_anomalies_audit'");
const auditPart = psql("select count(*) from partman.part_config where parent_table='bedivere.security_anomalies_audit'");
check("E3", "audit trail materializzato + partizionato (partman)", auditCount === "1" && auditPart === "1", `table=${auditCount} partman=${auditPart}`);

// E4 — translations seedate
const transl = psql("select count(*) from bedivere.translations where key like 'bedivere.entities.security_anomaly%'");
check("E4", "translations entità seedate (label campi + singular/plural)", parseInt(transl || "0") >= 5, `rows=${transl}`);

// E5 — RBAC permissions nel registry SDK (compile-time registry, verifica su file sorgente della lane sdk o del checkout)
let permHit = "";
for (const p of [
  "D:/git/primebrick/_lanes/security/primebrick-v3-sdk/src/auth/permissions.ts",
  "D:/git/primebrick/primebrick-v3-sdk/src/auth/permissions.ts",
]) {
  try {
    const src = readFileSync(p, "utf8");
    if (/bedivere\.security_anomaly\.read\.all/.test(src)) { permHit = p; break; }
  } catch {}
}
check("E5", "permessi bedivere.security_anomaly.* nel registry SDK", !!permHit, permHit || "absent in entrambi i perimetri censiti");

// E6 — bun test verde in-container sul brick
let testOk = false, testDetail = "";
try {
  const out = execSync('docker exec primebrick-bedivere-dev bun test 2>&1', { stdio: ["ignore", "pipe", "ignore"], timeout: 240000 }).toString();
  const m = out.match(/(\d+) pass/);
  const f = out.match(/(\d+) fail/);
  testOk = f && f[1] === "0" && m && parseInt(m[1]) >= 5;
  testDetail = `pass=${m?.[1]} fail=${f?.[1]}`;
} catch (e) { testDetail = "exec-failed"; }
check("E6", "bun test verde in-container (wiring contracts inclusa entity)", testOk, testDetail);

// E7 — boot pulito: nessun fatal nei log recenti del brick
let logs = "";
try { logs = execSync("docker logs primebrick-bedivere-dev --tail 120 2>&1", { stdio: ["ignore", "pipe", "ignore"] }).toString(); } catch {}
const fatal = /fatal|panic|EADDRINUSE|MigrationMismatch|sha mismatch/i.test(logs);
check("E7", "boot pulito, zero fatal/mismatch nei log recenti", !fatal && logs.length > 0, fatal ? "fatal-found" : `logbytes=${logs.length}`);

console.log("");
for (const r of results) console.log(`${r.ok ? "✅" : "❌"} ${r.id}  ${r.desc}${r.detail ? `  — ${r.detail}` : ""}`);
console.log(`\n${pass} passed, ${fail} failed — witness N0 ${results[0].ok ? "present" : "MISSING"}`);
process.exit(fail > 0 ? 1 : 0);
