/**
 * terminal-launcher-doctrine — the dev window behavior, end-user contract.
 *
 * User directive 2026-12-21:
 *  1. AUTO-CLOSE — a dead service's window must close itself, never linger
 *     with "premi un tasto": the error evidence lives in the log file
 *     (temp/logs), the agent reads it there; the user's desktop is not an
 *     error-retention surface.
 *  2. COLORS — service output must be colored in the launcher windows
 *     exactly as when host-started. Measured truth: the docker backend
 *     composes `docker run` without -e FORCE_COLOR, so the containerized
 *     process sees a pipe with no color hint. (NOT ssh — the user's
 *     hypothesis verified and excluded: no ssh is in the output path.)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const SRC = new URL("./dev-stack.mjs", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

test("auto-close — the launcher never lingers with Read-Host after the service exits", () => {
  const src = readFileSync(SRC, "utf8");
  const codeLines = src.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
  assert.doesNotMatch(codeLines, /Read-Host/, 'no executable line may carry Read-Host — windows close when the process exits');
  assert.doesNotMatch(src, /premi invio per chiudere/, "the press-any-key prompt must be gone");
});

test("colors — docker run commands carry FORCE_COLOR into the container", () => {
  const src = readFileSync(SRC, "utf8");
  const fnStart = src.indexOf("function dockerRunCommand");
  assert.ok(fnStart > 0, "dockerRunCommand must exist");
  const fnBody = src.slice(fnStart, fnStart + 2000);
  assert.match(fnBody, /FORCE_COLOR/, "the docker run composition must inject FORCE_COLOR into the container env");
});
