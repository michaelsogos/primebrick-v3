// Prova-del-9 helper — runs the LANE migration engine against a url/schema.
import { runMigrations } from "../../primebrick-dal-v3/src/migrations/index.js";
import { createRequire } from "node:module";
const { Pool } = createRequire("D:/git/primebrick/_lanes/security/primebrick-dal-v3/package.json")("pg");

const [url, schema, patchesDir] = process.argv.slice(2);
const pool = new Pool({ connectionString: url, max: 2 });
try {
  const result = await runMigrations({
    pool,
    schema,
    patchesDir,
    allowedTrust: ["dev"],
    actor: "p9-cli",
    firstBoot: true,
    logger: { error: () => {}, warn: () => {}, info: () => {} },
  });
  console.log(JSON.stringify({ applied: result.applied, failed: result.failed, securityEvents: result.securityEvents }));
} finally {
  await pool.end();
}
