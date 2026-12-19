/**
 * CS-W00 activation gate — end-user verification spec.
 * Encodes arch-polyglot-csharp-microservices.md §10.3 exit contract verbatim:
 *   "un maintainer può eseguire in ogni repo il comando chain e vede
 *    standards → build → tests verdi su codice vuoto/baseline; il converter
 *    risponde fail-closed 'no conversion targets' finché il manifest non
 *    viene popolato in CS-W01."
 * RED until the four repos carry their baseline scaffold — never hand-passed.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const WS = "D:/git/primebrick";
const CS_REPOS = ["primebrick-v3-sdk-cs", "primebrick-v3-core-cs", "primebrick-v3-dal-cs"];
const CONVERTER = "primebrick-v3-polyglot-converter";
const SDK_IMAGE = "mcr.microsoft.com/dotnet/sdk:10.0.404-noble";

let failures = 0;
const check = (name, fn) => {
  try {
    fn();
    console.log(`  PASS ${name}`);
  } catch (e) {
    failures++;
    console.log(`  FAIL ${name} — ${String(e.message).split("\n")[0]}`);
  }
};
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

const run = (cmd, args, opts = {}) =>
  spawnSync(cmd, args, { encoding: "utf8", timeout: 600000, shell: false, ...opts });

console.log("CS-W00 activation verify — end-user chain per §10.3");

for (const repo of CS_REPOS) {
  console.log(`\n[${repo}]`);
  const dir = path.join(WS, repo);
  check("chain script exists (scripts/chain.sh)", () => {
    assert(fs.existsSync(path.join(dir, "scripts", "chain.sh")), "scripts/chain.sh missing — the maintainer-facing chain entrypoint");
  });
  check("baseline files (global.json pin, CPM, .gitattributes LF, Dockerfile dev)", () => {
    const gj = JSON.parse(fs.readFileSync(path.join(dir, "global.json"), "utf8"));
    assert(gj.sdk?.version === "10.0.404" && gj.sdk?.rollForward === "disable", `global.json must exact-pin 10.0.404 rollForward disable (D-CS1)`);
    assert(gj.test?.runner === "Microsoft.Testing.Platform", "MTP runner required (D-CS1)");
    assert(fs.existsSync(path.join(dir, "Directory.Packages.props")), "CPM missing");
    const ga = fs.readFileSync(path.join(dir, ".gitattributes"), "utf8");
    assert(/text=auto|eol=lf/i.test(ga), ".gitattributes must enforce LF");
    assert(fs.existsSync(path.join(dir, "Dockerfile")), "Dockerfile dev layer missing");
  });
  check("gitflow shape (develop exists, hooksPath canonical)", () => {
    const hooks = execFileSync("git", ["-C", dir, "config", "core.hooksPath"], { encoding: "utf8" }).trim();
    assert(hooks === "../primebrick-v3-sdk/tools/githooks", `hooksPath '${hooks}' — expected canonical ../primebrick-v3-sdk/tools/githooks`);
    const branches = execFileSync("git", ["-C", dir, "branch", "--list", "develop"], { encoding: "utf8" });
    assert(branches.includes("develop"), "develop branch missing");
  });
  check("chain green in pinned container (standards → build → test)", () => {
    const img = `${repo}:dev`;
    const build = run("docker", ["build", "-q", "-t", img, "--target", "dev", "-f", "Dockerfile", "."], { cwd: dir });
    assert(build.status === 0, `image build failed: ${(build.stderr || "").slice(-200)}`);
    const chain = run("docker", [
      "run", "--rm",
      "-v", `${WS}:/ws`, "-v", "primebrick-nuget-cache:/nuget-cache",
      "-w", `/ws/${repo}`, img, "bash", "scripts/chain.sh",
    ]);
    assert(chain.status === 0, `chain exited ${chain.status}: ${(chain.stdout + chain.stderr).slice(-400)}`);
    assert(/standards.*(pass|green|0 violation)/i.test(chain.stdout), "chain output must show standards gate passing");
    assert(/(passed|passed!)/i.test(chain.stdout), "chain output must show tests passing");
  });
}

console.log(`\n[${CONVERTER}]`);
const cdir = path.join(WS, CONVERTER);
check("converter typecheck + tests green", () => {
  // reproducible from clean state: a fresh clone has no node_modules —
  // the maintainer install step is part of the contract, never assumed.
  const ins = run("bun", ["install", "--frozen-lockfile"], { cwd: cdir });
  assert(ins.status === 0, `bun install failed: ${(ins.stdout + ins.stderr).slice(-200)}`);
  const tc = run("bun", ["run", "typecheck"], { cwd: cdir });
  assert(tc.status === 0, `typecheck failed: ${(tc.stdout + tc.stderr).slice(-200)}`);
  const t = run("bun", ["test"], { cwd: cdir });
  assert(t.status === 0, `bun test failed: ${(t.stdout + t.stderr).slice(-200)}`);
});
check("converter generate fail-closed 'no conversion targets' on empty manifest", () => {
  const g = run("bun", ["run", "generate"], { cwd: cdir });
  assert(g.status !== 0, "generate must FAIL CLOSED while no manifest targets exist");
  assert(/no conversion targets/i.test(g.stdout + g.stderr), `fail-closed message must say 'no conversion targets' — got: ${(g.stdout + g.stderr).slice(-200)}`);
});
check("converter verify fail-closed identically", () => {
  const v = run("bun", ["run", "verify"], { cwd: cdir });
  assert(v.status !== 0, "verify must FAIL CLOSED while no manifest targets exist");
  assert(/no conversion targets/i.test(v.stdout + v.stderr), "verify fail-closed message contract");
});
check("coverage report empty-but-valid", () => {
  const c = run("bun", ["run", "coverage"], { cwd: cdir });
  assert(c.status === 0, "coverage must succeed with an empty-valid report");
  const out = JSON.parse(c.stdout);
  assert(Array.isArray(out.targets) && out.targets.length === 0, "coverage report shape: { targets: [] }");
});

console.log(failures === 0 ? "\nCS-W00 VERIFY GREEN" : `\nCS-W00 VERIFY RED — ${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);
