// CS-W00b end-user verify — the squatting placeholders exist on nuget.org
// and restore in a CLEAN consumer, exactly as an external author would get them.
//
// End-user outcome (decisione B ratificata 2026-12-16, piano task-table riga 5):
//   PrimeBrick.Core / PrimeBrick.Dal.Pg / PrimeBrick.Sdk at 0.0.1 are publicly
//   registered — the IDs are occupied forever, nobody else can ever push them.
//
// Layer 1 (fast): nuget.org flat-container registration probe per package.
// Layer 2 (prova del 9): a clean container consumer restores all three from
//   the PUBLIC registry — never a local feed, never the mechanism.
//
// RED until the user's trusted-publishing gates are open and the tag-triggered
// workflows have published. That RED is the contract, not a defect.

import { execFileSync, spawnSync } from "node:child_process";
import assert from "node:assert/strict";

// versions track reality: early tags were burned pre-publish by the OIDC
// diagnosis rounds (never reached nuget — ledgered); what matters to the
// end-user contract is the IDs occupied and consumable, not the digit.
const PKGS = [
  ["PrimeBrick.Core", "primebrick-v3-core-cs", "0.0.5"],
  ["PrimeBrick.Dal.Pg", "primebrick-v3-dal-cs", "0.0.3"],
  ["PrimeBrick.Sdk", "primebrick-v3-sdk-cs", "0.0.3"],
];

let failures = 0;
const check = (name, fn) => {
  try {
    fn();
    console.log(`  PASS ${name}`);
  } catch (e) {
    failures += 1;
    console.log(`  FAIL ${name} — ${String(e.message).split("\n")[0]}`);
  }
};

console.log("CS-W00b squatting verify — end-user outcome per piano riga 5\n");

for (const [id, repo, WANT] of PKGS) {
  console.log(`[${id}]`);
  check(`registered on nuget.org at ${WANT}`, () => {
    const url = `https://api.nuget.org/v3-flatcontainer/${id.toLowerCase()}/index.json`;
    const res = spawnSync("curl", ["-sf", url], { encoding: "utf8", timeout: 30000 });
    assert.equal(res.status, 0, `registration 404 — ${id} is not on nuget.org (repo ${repo} publish pending)`);
    const versions = JSON.parse(res.stdout).versions;
    assert.ok(versions.includes(WANT), `registered versions ${JSON.stringify(versions)} lack ${WANT}`);
  });
}

if (failures === 0) {
  console.log("\n[clean consumer — prova del 9]");
  check("restore of all three from public nuget.org in pinned container", () => {
    const ws = "D:/git/primebrick/primebrick-workspace";
    const probe = `${ws}/scripts/w00b-consumer`;
    execFileSync("docker", [
      "run", "--rm", "-v", `${ws}:/ws`, "-w", "/ws/scripts/w00b-consumer",
      "mcr.microsoft.com/dotnet/sdk:10.0.404-noble",
      "dotnet", "restore", "--no-cache",
    ], { stdio: "pipe", encoding: "utf8" });
  });
}

console.log(failures === 0 ? "\nCS-W00b VERIFY GREEN" : `\nCS-W00b VERIFY RED — ${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);
