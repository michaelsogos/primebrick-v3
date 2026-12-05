# feature/gitflow-one-branch-enforcement — physical one-local-work-branch rule

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## Goal

Close the last discipline-only gitflow hole: at most ONE work branch
(feature/release/hotfix) may exist **locally**. Enforcement is PHYSICAL —
the shared pre-commit hook rejects commits on any work branch while another
local work branch exists, making a second branch useless by construction.

**User-ratified semantic (2026-12-05)**: the rule is LOCAL workspace hygiene.
Origin may carry many feature branches — parallel work of other devs is
legitimate and never a violation. The audit's remote-branch check must align.

## DOC RECEIPTS
| doc:line | what it says | how it applies |
|---|---|---|
| primebrick-fe-v3/docs/gitflow.md:30-50 | "One open work branch — never orphans"; audit is detective, not preventive | the hole being closed |
| primebrick-fe-v3/docs/gitflow.md:63-70 | illegal-prefix branches are made "non-committable and non-pushable" — physical philosophy | the same mechanism extends to one-at-a-time |
| primebrick-v3-sdk/tools/githooks/pre-commit | existing hook: rejects main/develop commits (merge exempt), illegal prefixes; work branches exit 0 | extension point = the work-branch case |
| user directive 2026-12-05 | "deve verificare solo in local… in origin ce ne possono essere di più per lavori paralleli" | local-only enumeration; remote state irrelevant |

## Resolution-path safety analysis (design constraint)
- `gitflow finish` never commits ON a work branch — merge commit lands on
  develop with MERGE_HEAD (exempt), then branch deletion. The hook can never
  deadlock the resolution path.
- Other devs' branches arrive as remote-tracking refs, never local branches
  — local enumeration is correct by construction.
- Edge accepted per rule strictness: committing on feature/A while orphan B
  exists is blocked — forcing close of B first (finish is never blocked).

## VERIFICATION LEDGER
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-05 | vitest one-branch-enforcement | RED 3 failed pre-hook, GREEN 5 passed post | sandbox-repo E2E: block both branches, resolution re-allows, remote-tracking ignored, cross-kind release/hotfix | prova del 9 |
| 2026-12-05 | live prova in fe repo | HOOK FIRED with exact designed message | commit on feature/prova-third blocked naming feature/prova-second-branch; cleanup restored develop+main | audit alignment |
| 2026-12-05 | gitflow.ts audit aligned | live audit clean | remote work branches informational not violations (user-ratified semantic) | doc sweep |
| 2026-12-05 | docs/gitflow.md aligned | 7/7 repos, byte-identical passages verified pre-edit | local-hygiene semantic + physical enforcement description replaces stale origin rule | finish sweep |
| 2026-12-05 | finish sweep | 7/7 repos closed canonical | sdk (hook+spec+tool+docs), fe/be/core/ui/us/dal (docs) — all merged --no-ff, pushed, deleted local+remote | final verification |
| note | pre-existing anomaly NOT in scope | reported | github-rulesets.test.ts 2 failures pre-exist on pristine tree (third ruleset governed-work-branch-names live on GitHub, test expects two) — needs separate triage | user decision |


> **Reconciliation 2026-12-05 (empirical, plan-hygiene sweep)**: closed+finished 2026-12-05: pre-commit physical enforcement live, audit aligned to local-only semantic, docs aligned 7/7 repos. ARCHIVED.
