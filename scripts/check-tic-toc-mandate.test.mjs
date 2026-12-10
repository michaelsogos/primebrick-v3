import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Regression guard for the TIC/TOC mandate propagation (process-enforcement-hooks
// plan, turn W1, user directive 2026-12-10): every governed repo's canonical
// workflow plus the plan template must carry the mandate verbatim markers.

const ROOT = "D:/git/primebrick";
const REPOS = [
  "primebrick-fe-v3",
  "primebrick-be-v3",
  "primebrick-us-v3",
  "primebrick-v3-sdk",
  "primebrick-dal-v3",
  "primebrick-v3-ui",
  "primebrick-v3-core",
  "primebrick-decimal",
];

const MARKERS = [
  "TIC verification is mandatory",
  "Analysis in TOC is forbidden",
  "Every TOC ends with the definitive E2E test",
];

for (const repo of REPOS) {
  test(`${repo} docs/ai/workflow.md carries the TIC/TOC mandate`, () => {
    const text = readFileSync(join(ROOT, repo, "docs", "ai", "workflow.md"), "utf8");
    for (const marker of MARKERS) {
      assert.ok(
        text.includes(marker),
        `${repo} workflow.md missing mandate marker: "${marker}"`,
      );
    }
  });
}

test("ai-plans/_template.md carries the TIC/TOC discipline in its turn protocol", () => {
  const text = readFileSync(join(ROOT, "primebrick-workspace", "ai-plans", "_template.md"), "utf8");
  assert.match(text, /verify in TOC/i, "template must forbid 'verify in TOC'");
  assert.match(text, /zero analysis|transcribes the plan/i, "template must mandate TOC transcription");
});
