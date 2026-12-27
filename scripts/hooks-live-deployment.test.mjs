/**
 * SPEC — hooks live deployment out of any git lane (arch-dynamic-port-fabric,
 * user-ratified 2026-12-21: "fallo funzionare e vai avanti").
 *
 * END-USER result codified: the IDE hooks — the mechanical enforcement the
 * whole doctrine depends on — execute from a deployment location that is
 * OUTSIDE every git checkout. The workspace main checkout belongs to a lane;
 * single-copy live infrastructure inside it produces perpetual dirty-state
 * noise (measured: three stop-gate blocks in one lane for a file whose
 * content was already committed and pushed in develop).
 *
 * Truths encoded:
 *   T1 — every hook command in .devin/hooks.v1.json resolves to a file that
 *        EXISTS on disk (no dangling deployment).
 *   T2 — every hook path is OUTSIDE primebrick-workspace — the live copy is
 *        a deployment artifact, never a lane's working-tree file.
 *   T3 — each deployed hook file is byte-identical to the source of truth:
 *        hooks/<name>.mjs at origin/develop in primebrick-workspace (no
 *        drift between what runs and what is committed).
 *
 * RED-state at writing: T2 MUST fail (config today points inside the lane
 * checkout); T1 passes already (paths resolve) — the mixture is the
 * non-vacuity proof. T3 fails trivially until deployment exists.
 *
 * Run: node --test scripts/hooks-live-deployment.test.mjs
 * Requires: DEVIN_PROJECT_DIR env or the default D:/git/primebrick layout
 * mounted container-shaped (/mnt/host/d/git/primebrick).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";

const root = process.env.DEVIN_PROJECT_DIR
  ?? (existsSync("/mnt/host/d/git/primebrick") ? "/mnt/host/d/git/primebrick" : "D:/git/primebrick");

const configPath = join(root, ".devin", "hooks.v1.json");
const config = JSON.parse(readFileSync(configPath, "utf8"));

function hookCommands() {
  const out = [];
  for (const entries of Object.values(config)) {
    for (const entry of entries) {
      for (const h of entry.hooks ?? []) {
        if (h.command) out.push(h.command);
      }
    }
  }
  return out;
}

function resolveHookPath(command) {
  const m = command.match(/\$DEVIN_PROJECT_DIR\/([^\s"']+\.mjs)/);
  return m ? join(root, m[1]) : null;
}

const commands = hookCommands();
const paths = commands.map(resolveHookPath).filter(Boolean);

test("T1 — every configured hook path resolves to an existing file", () => {
  assert.ok(paths.length >= 3, `expected at least 3 hook commands, got ${paths.length}`);
  for (const p of paths) {
    assert.ok(existsSync(p), `hook file missing on disk: ${p}`);
  }
});

test("T2 — every hook path is OUTSIDE any git lane checkout", () => {
  for (const p of paths) {
    assert.ok(
      !p.replace(/\\/g, "/").includes("primebrick-workspace/"),
      `hook executes from inside the workspace lane checkout: ${p}`,
    );
  }
});

test("T3 — deployed hooks are byte-identical to origin/develop source of truth", () => {
  const wsRepo = join(root, "primebrick-workspace");
  for (const p of paths) {
    const name = p.replace(/\\/g, "/").split("/").pop();
    let committed;
    try {
      committed = execSync(`git -C "${wsRepo}" show origin/develop:hooks/${name}`, { encoding: "utf8", maxBuffer: 1024 * 1024 });
    } catch {
      assert.fail(`cannot read hooks/${name} from origin/develop — source of truth unreadable`);
    }
    const deployed = readFileSync(p, "utf8");
    assert.equal(deployed, committed, `drift between deployed ${name} and origin/develop — redeploy`);
  }
});
