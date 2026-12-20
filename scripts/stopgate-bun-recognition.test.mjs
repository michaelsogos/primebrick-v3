/**
 * SPEC — stop-gate docker-era recognition (arch-dynamic-port-fabric lane,
 * user-approved micro-intervention 2026-12-21).
 *
 * END-USER result codified: the session ledger — the mechanical memory the
 * stop-gate reads to decide whether specs were executed — recognizes test
 * executions in the docker-era shapes. The agent runs tests as
 * `bun test` inside buildbox containers (often docker-wrapped), and through
 * the canonical per-file runner; the old world (vitest/playwright) is dead
 * in containers for measured physical reasons (missing linux native
 * bindings) yet its recognition must NOT regress during the transition.
 *
 * The harness: feed fixture PostToolUse events to the REAL hook script as a
 * subprocess — stdin payload exactly as the IDE emits it — then read the
 * ledger json the hook wrote. DEVIN_PROJECT_DIR points at a fixture temp
 * root so the exercise is hermetic.
 *
 * Truths encoded:
 *   T1 — docker-wrapped `bun test` execution with bun-shaped output
 *        (`NN pass` / `NN fail` lines) IS recorded in test_runs.
 *   T2 — canonical runner execution (`bun tools/bun-test-runner.mjs`) with
 *        its totals line IS recorded.
 *   T3 — command mention WITHOUT output evidence is NOT recorded (the
 *        evidence doctrine survives: command text is untrusted noise).
 *   T4 — output evidence WITHOUT test-mentioning command is NOT recorded
 *        (the prefilter survives: coincidences in cat'ed files are noise).
 *   T5 — regression: the vitest shape keeps being recorded — the old world
 *        is not broken by the widening.
 *
 * RED-state at writing: T1/T2 must FAIL (bun shapes unknown to the ledger),
 * T3/T4/T5 must PASS already — the mixture is the non-vacuity proof.
 *
 * Run: node --test scripts/stopgate-bun-recognition.test.mjs (from the worktree root)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const hook = join(here, "..", "hooks", "session-ledger.mjs");

function fireEvent(event) {
  const fixtureRoot = mkdtempSync(join(tmpdir(), "gate-fixture-"));
  const session = `spec-${Math.random().toString(36).slice(2)}`;
  const payload = { session_id: session, ...event };
  const res = spawnSync("node", [hook], {
    input: JSON.stringify(payload),
    env: { ...process.env, DEVIN_PROJECT_DIR: fixtureRoot },
    encoding: "utf8",
    timeout: 15000,
  });
  assert.equal(res.status, 0, `hook must exit 0 — stderr: ${res.stderr}`);
  const ledgerFile = join(fixtureRoot, "temp", "hookstate", `${session}.json`);
  if (!existsSync(ledgerFile)) return { test_runs: [], edits: [], commits: [] };
  return JSON.parse(readFileSync(ledgerFile, "utf8"));
}

const BUN_OUTPUT = `
src/foo.test.ts:
(pass) some test [0.5ms]

 27 pass
 0 fail
 32 expect() calls
Ran 27 tests across 1 files. [525.00ms]
`;

const RUNNER_OUTPUT = `[92/93] ok src/foo.test.ts (10p 0f)
totals: files=93 green=72 red=21 tests pass=903 fail=48
`;

test("T1 — docker-wrapped bun test execution with bun-shaped output is recorded", () => {
  const ledger = fireEvent({
    tool_name: "exec",
    tool_input: { command: "MSYS_NO_PATHCONV=1 docker run --rm primebrick-buildbox:dev bun test src/foo.test.ts" },
    tool_response: { output: BUN_OUTPUT, success: true },
  });
  assert.equal(ledger.test_runs.length, 1, `expected 1 test run recorded, got ${ledger.test_runs.length}`);
});

test("T2 — canonical runner execution with totals line is recorded", () => {
  const ledger = fireEvent({
    tool_name: "exec",
    tool_input: { command: "bun tools/bun-test-runner.mjs --workers 8 --out node_modules/.cache/test-report.json" },
    tool_response: { output: RUNNER_OUTPUT, success: true },
  });
  assert.equal(ledger.test_runs.length, 1, `expected 1 test run recorded, got ${ledger.test_runs.length}`);
});

test("T3 — bun test mention without output evidence is NOT recorded", () => {
  const ledger = fireEvent({
    tool_name: "exec",
    tool_input: { command: "docker run --rm primebrick-buildbox:dev bun test src/foo.test.ts" },
    tool_response: { output: "permission denied\nnothing else\n", success: false },
  });
  assert.equal(ledger.test_runs.length, 0, "mention alone must never discharge the obligation");
});

test("T4 — output coincidence without test-mentioning command is NOT recorded", () => {
  const ledger = fireEvent({
    tool_name: "exec",
    tool_input: { command: "cat some-log-file.txt" },
    tool_response: { output: BUN_OUTPUT, success: true },
  });
  assert.equal(ledger.test_runs.length, 0, "evidence without mention must stay noise");
});

test("T5 — regression: vitest shape keeps being recorded", () => {
  const ledger = fireEvent({
    tool_name: "exec",
    tool_input: { command: "node_modules/.bin/vitest run src/net/__tests__/is-ip.test.ts" },
    tool_response: { output: "\n Test Files  1 passed (1)\n      Tests  22 passed (22)\n", success: true },
  });
  assert.equal(ledger.test_runs.length, 1, "the old-world recognition must not regress");
});
