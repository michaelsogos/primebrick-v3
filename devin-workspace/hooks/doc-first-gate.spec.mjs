#!/usr/bin/env node
/**
 * doc-first-gate.spec — end-user contract of the doc-first enforcement.
 * The end-user here is the operator watching enforcement fire: a violating
 * implementation edit is REFUSED before execution with an instructive
 * reason; a compliant edit passes silently; the decisions index and the
 * receipt-bearing rule appear in the injected protocol every turn.
 *
 * Measured against the REAL hooks as subprocesses with exact stdin payloads
 * — never against reimplementations.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const HOOKS = "D:/git/primebrick/.devin/hooks";
const GATE = join(HOOKS, "doc-first-gate.mjs");
const INJECT = join(HOOKS, "protocol-inject.mjs");

function runHook(script, payload, env = {}) {
  const r = spawnSync("node", [script], {
    input: JSON.stringify(payload),
    encoding: "utf8",
    env: { ...process.env, ...env },
    timeout: 10000,
  });
  return { code: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function mkSession(ledgerState) {
  // an isolated hookstate root per scenario — the gate reads
  // temp/hookstate/<session>.json under DEVIN_PROJECT_DIR
  const root = mkdtempSync(join(tmpdir(), "dfg-"));
  mkdirSync(join(root, "temp", "hookstate"), { recursive: true });
  // the gate resolves the real plan files relative to project root, so the
  // scenarios plant their own plan file inside the sandbox ai-plans tree
  mkdirSync(join(root, "primebrick-workspace", "ai-plans"), { recursive: true });
  if (ledgerState) {
    writeFileSync(join(root, "temp", "hookstate", "sess-test.json"), JSON.stringify(ledgerState));
  }
  return root;
}

const IMPL_EDIT = {
  session_id: "sess-test",
  tool_name: "edit",
  tool_input: { file_path: "D:/git/primebrick/primebrick-us-v3/chancellor/src/index.ts" },
};
const PLAN_EDIT = {
  session_id: "sess-test",
  tool_name: "edit",
  tool_input: { file_path: "D:/git/primebrick/primebrick-workspace/ai-plans/x.md" },
};
const SPEC_EDIT = {
  session_id: "sess-test",
  tool_name: "edit",
  tool_input: { file_path: "D:/git/primebrick/primebrick-be-v3/src/e2e/foo.spec.ts" },
};

function decisionOf(result) {
  if (result.code === 2) return "block";
  try {
    const j = JSON.parse(result.stdout);
    if (j.decision === "block") return "block";
  } catch {}
  return "pass";
}

test("1. impl edit with NO session ledger at all → BLOCKED", () => {
  const root = mkSession(null);
  const r = runHook(GATE, IMPL_EDIT, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "block", `expected block, got code=${r.code} out=${r.stdout.slice(0, 200)}`);
});

test("2. impl edit with plan edits but ZERO doc receipts in the plan file → BLOCKED", () => {
  const root = mkSession({ edits: [{ path: "D:/git/primebrick/primebrick-workspace/ai-plans/x.md", class: "plan", ts: "2026-01-01T00:00:00Z" }], test_runs: [], commits: [] });
  writeFileSync(join(root, "primebrick-workspace", "ai-plans", "x.md"), "# plan\nno receipts here, only prose\n");
  const r = runHook(GATE, IMPL_EDIT, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "block");
});

test("3. impl edit with plan edit carrying doc:line receipts → PASS", () => {
  const root = mkSession({ edits: [{ path: "D:/git/primebrick/primebrick-workspace/ai-plans/x.md", class: "plan", ts: "2026-01-01T00:00:00Z" }], test_runs: [], commits: [] });
  writeFileSync(join(root, "primebrick-workspace", "ai-plans", "x.md"), "# plan\nreceipt: docker-images.mdx:42 read integrally\n");
  const r = runHook(GATE, IMPL_EDIT, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "pass", `expected pass, got ${r.stdout.slice(0, 200)}`);
});

test("4. plan/spec/other-classified edits always PASS (never gated)", () => {
  const root = mkSession(null);
  assert.equal(decisionOf(runHook(GATE, PLAN_EDIT, { DEVIN_PROJECT_DIR: root })), "pass");
  assert.equal(decisionOf(runHook(GATE, SPEC_EDIT, { DEVIN_PROJECT_DIR: root })), "pass");
  const other = { ...IMPL_EDIT, tool_input: { file_path: "D:/git/primebrick/primebrick-us-v3/scripts/deploy-service.mjs" } };
  assert.equal(decisionOf(runHook(GATE, other, { DEVIN_PROJECT_DIR: root })), "pass");
});

test("5. anti-loop — the third consecutive block opens with visibility", () => {
  const root = mkSession({
    edits: [],
    test_runs: [],
    commits: [],
    doc_first_blocks: 2,
  });
  const r = runHook(GATE, IMPL_EDIT, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "pass", "third violation must open the gate (anti-loop)");
  assert.match(r.stderr + r.stdout, /doc-first/i, "the opening stays visible");
});

test("6. corrupted stdin → PASS (fail-open on infrastructure, never paralyze)", () => {
  const r = spawnSync("node", [GATE], { input: "{not json", encoding: "utf8", timeout: 10000 });
  assert.notEqual(r.status, 2, "must not block on broken stdin");
});

test("7. block reason is instructive — teaches what to do, never bare refusal", () => {
  const root = mkSession(null);
  const r = runHook(GATE, IMPL_EDIT, { DEVIN_PROJECT_DIR: root });
  const text = r.stderr + r.stdout;
  assert.match(text, /doc/i);
  assert.match(text, /ai-plans/i);
});

test("8. protocol-inject carries the decisions index + the receipt-bearing rule", () => {
  const r = runHook(INJECT, { session_id: "s", hook_event_name: "UserPromptSubmit" });
  const j = JSON.parse(r.stdout);
  const ctx = j.hookSpecificOutput?.additionalContext ?? "";
  assert.match(ctx, /DECISIONI RATIFICATE/i, "decisions index missing from injection");
  assert.match(ctx, /ricevute|receipt/i, "receipt-bearing rule missing from injection");
});
