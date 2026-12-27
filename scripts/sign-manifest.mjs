// Prova-del-9 helper — signs a throwaway db-meta MANIFEST using the canonical
// dal migration signing implementation (no CLI import chain — the CLI pulls
// entity decorators that mis-evaluate under host bun, documented trap).
import { signManifest, writeManifest, manifestPaths } from "../../primebrick-dal-v3/src/migrations/index.js";
import { sha256Hex, normalizePatchEol, patchNameFromFilename } from "../../primebrick-dal-v3/src/schema-diff/index.js";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const [dbMetaDir, keyId, keyFile] = process.argv.slice(2);
if (!dbMetaDir || !keyId || !keyFile) throw new Error("usage: sign-manifest.mjs <dbMetaDir> <keyId> <keyFile>");
const keyB64 = readFileSync(keyFile, "utf8").trim();
const patchesDir = join(dbMetaDir, "patches");
const patches = {};
for (const f of readdirSync(patchesDir).filter((x) => x.endsWith(".sql")).sort())
  patches[patchNameFromFilename(f)] = sha256Hex(normalizePatchEol(readFileSync(join(patchesDir, f), "utf8")));
const manifest = await signManifest(
  { version: 1, key_id: keyId, issued_at: new Date().toISOString(), patches },
  keyB64,
);
await writeManifest(manifestPaths(dbMetaDir).manifestPath, manifest);
console.log(`signed ${Object.keys(patches).length} patch(es) with '${keyId}'`);
