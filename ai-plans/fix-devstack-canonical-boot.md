# Fix — dev-stack canonical boot & session leftovers

> Opened 2026-12-08. User order: solve ALL remaining environment problems
> in this session, no quick-and-dirty — JH restarts following dev-server.md
> + test docs, canonically (dev-stack tracked), not ad-hoc detached.

## Doc receipts

- dev-server.md:1-84 (agent owns lifecycle; detached via dev-stack.ps1 ONLY;
  temp/dev/<name>.json state; logs at temp/logs/ multi-repo root; stack MUST
  survive the turn) · dev-server.md:130-164 (port ownership procedure —
  empirical parent-chain classification, orphan vs user-started)
- workflow.md:1-50 (re-read obligation, PROCEED unlock)
- Empirical: `bunx tsc --noEmit` in job-handler → exactly 3 errors, all in
  src/__tests__/nav-declaration.test.ts: `.default` (line 21) and `.href`
  (lines 27, 46) missing on `ModuleNavNode` — the user's nav-virtual-groups
  RED spec compiles against a type surface the SDK does not declare yet.
  predev → check:types gates the canonical boot → the whole chain is blocked.

## Task table

| # | task | status |
|---|---|---|
| 1 | Unblock check:types — narrow the nav union in the RED spec using the existing `isNavLeaf` type guard | ✅ done (prior thread) |
| 2 | Restart job-handler CANONICALLY via dev-stack tracked | ✅ done 2026-12-08 ~18:09 |
| 3 | Fix systemic dev-stack `processTable()` JSON corruption — root cause of fleet-wide UNTRACKED state | ✅ done 2026-12-08 |
| 4 | Adopt/re-track the remaining UNTRACKED services (be, fe, emailsender, ai, webhook, crm) — per-service ownership verification first | open |
| 5 | Cleanup stale temp artifacts (mint-e2e-admin.mjs — October leftover) + verify zero residuals | open |

## Ledger

### Task 1 — tsc gate (done in prior thread)
Root cause was NOT a missing type surface: `ModuleNavNode` is a discriminated
union (`ModuleNavLink | ModuleNavGroup` on `kind`) — correct by design in
primebrick-v3-core/src/nav-tree.ts. The RED spec accessed `.default`/`.href`
without narrowing. Fixed using the EXISTING `isNavLeaf` type guard — zero type
changes, faithful to the design. tsc 0 errors; the spec runs 5/5 GREEN in src
(the "2 pre-existing failures" were stale dist/ compile artifacts).

### Task 3 — processTable systemic bug (root cause analysis)
`processTable()` pipes `Get-CimInstance Win32_Process | ConvertTo-Json` —
JSON.parse threw "Bad control character in string literal" → catch returned
`[]` → ALL detection (launcher poll, pidAlive, reap) silently blind —
fleet-wide UNTRACKED state. TWO corruption layers, proven live:

1. **Raw control chars in real cmdlines** — MSYS2 bash.exe processes carry
   literal newlines (0x0A) in their WMI CommandLine (agent todo lists with
   multi-line text); PS 5.1 ConvertTo-Json never escapes control chars.
   Fix: `-replace '[\x00-\x1f]',' '` on the .NET string BEFORE serialization.
2. **OEM codepage re-encoding** — piped PowerShell stdout uses cp850/437;
   box-drawing glyphs (→/─) in cmdlines re-encode to single bytes (0x1A…)
   that node decodes as control chars even after layer-1 sanitize.
   Fix: `[Console]::OutputEncoding=[Text.Encoding]::UTF8` before emitting.

Verification: full table 761 rows parses clean; job-handler launcher detected
(pid in table); single-row test on the offending bash.exe pid: zero bad chars,
parse OK. Both layers are required — either alone still fails.

### Task 2 — canonical restart (done)
Killed the untracked chain from the broken-detection boot (agent-owned,
verified). `dev-stack.mjs start job-handler` → **started pid 39560 — :3006
UP**, state file written, schedules armed, reconcile clean (0 errors).
`dev-stack.mjs status` → job-handler **TRACKED** with correct cmdline column.
Startup warnings are pre-existing (vendor drift, audit column declarations) —
not introduced here.

### Notes for task 4
Status shows be/fe/emailsender/ai/webhook/crm UNTRACKED but RUNNING — they
were booted outside dev-stack (some by user IDE terminals, some by older
dev-stack runs whose state files were never written due to the bug).
powershell launcher processes exist for at least webhook.ps1 and fe.ps1 —
leftovers of earlier dev-stack runs. Per ownership doctrine: classify each
parent chain empirically before any kill; user-IDE chains are untouchable —
those services stay untracked unless the user restarts them via dev-stack.

## Non-goals

- Implementing the user's nav-virtual-groups runtime feature (their RED work)
- Touching the runtime behavior of nav declaration beyond what tsc requires
