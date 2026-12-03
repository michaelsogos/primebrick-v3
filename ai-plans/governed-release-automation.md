# governed-release-automation — enforcement non eludibile + chain tool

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

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| sdk/docs/gitflow.md:99-115 | version bump MUST be committed before merge; version-sync.mjs is the mechanism | finish enforcement verifies exactly this invariant |
| sdk/docs/gitflow.md:129-141 | tags NO v-prefix, derived from branch name; patch increment legal | chain computes patch+1 from latest tag |
| sdk/docs/gitflow.md:59-63 | merge-only rule enforced PHYSICALLY via shared hooks in EVERY repo — docs alone never stopped anyone | the tag invariant gets the same physical layer: pre-push hook |
| workspace AGENTS.md | enforcement over verification — behavior enforced at construction, never by a skippable check | pre-push hook blocks drifted tags; audit is only the second net |
| be/package.json:15, us/crm/package.json:16 | prebuild already chains generate:docs — build produces docs BY EXISTING DOCTRINE | chain runs the build on the release branch: docs fresh by construction + build-validation free |
| sdk/src/docs-gen/emit.ts:21 | `--check` mode diffs fresh emit vs committed generated/ | drift-detection primitive already exists — the commit-after-build step uses the emit, the check proves freshness |
| dal/be/fe/us package.json | @primebrick/* deps are `workspace:*` — no downstream version pinning | chain needs NO dependency-bump step |
| gitflow.ts:177-181 | finish: merge main → tag → push → checkout develop → back-merge → push → delete | the sequence is non-atomic, dies mid-way unrecoverable — idempotency redesign |
| census 2026-06-22 | hooksPath wired in ALL 7 repos; only pre-commit exists | pre-push is the missing physical layer, same wiring channel |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-03 11:42 | vitest run release-enforcement (pre-impl) | RED corretto | 7 failed per assenza enforcement; 2 control happy-path verdi | implementare slices 1-4 |
| 2026-12-03 11:47 | vitest run release-enforcement (post-impl) | GREEN | 9/9 passed — drifted/v-prefix/sentinel rejection, finish version-gate, idempotent resume, version-sync | regression completa |
| 2026-12-03 11:48 | pnpm test (full sdk) | GREEN | 695/695 passed, 58/58 files — check-standards clean — nessuna regression sui tool esistenti | ledger+commit |
| 2026-12-03 12:03 | vitest release-chain (pre-impl) | RED corretto | 5/5 failed — tool assente | implementare release-chain.ts |
| 2026-12-03 12:15 | vitest release-chain (post-impl) | GREEN | 5/5 passed — skip-clean, docs fresche dalla build del branch, dead-stop, feature-aperto stop, rerun idempotente | regression completa |
| 2026-12-03 12:18 | vitest run (full sdk) | GREEN | 700/700, 59/59 files | ledger+commit |

## Status: 🟠 WIP — Plan date: 2026-06-22 / design ratified in conversation, TIC complete

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | sdk scripts/version-sync.mjs port (single-package, adapt from core) | ✅ done | 2026-12-03 | copied from core + wired version:auto/prebuild |
| 2 | gitflow.ts finish: version==branch hard-fail before merge | ✅ done | 2026-12-03 | spec: mismatch refused before any checkout |
| 3 | gitflow.ts finish: idempotent/resumable sequence | ✅ done | 2026-12-03 | spec: died-after-tagging resume completes correctly |
| 4 | githooks/pre-push: tag↔package.json invariant physical enforcement | ✅ done | 2026-12-03 | spec: 5/5 — drift/v-prefix/sentinel/monorepo/no-false-positive |
| 5 | tools/release-chain.ts orchestrator | ✅ done | 2026-12-03 | spec 5/5 — us monorepo service-discovery incluso nel design |
| 6 | spec: scratch-repo harness testing enforcement behaviors | ✅ done | 2026-12-03 | 9 tests, RED captured pre-impl, GREEN post-impl |
| 7 | prova del 9: chain self-hosting release (sdk content ships through the tool) | ⏳ not done | — | the tool's first real run IS the verification |
| 8 | docs alignment: gitflow.md release-flow section | ⏳ not done | — | after implementation, ratified text |
| 9 | GitHub server-side rulesets (user-ratified scope) | ⏳ not done | — | design: what is enforceable server-side vs detective-only — honest analysis first |

## DESIGN (ratified in conversation 2026-06-22, user corrections integrated)

Invariant at every tag X.Y.Z on main, enforced BY CONSTRUCTION:
(a) package.json version == X.Y.Z (pre-push hook + finish check — physical, every repo)
(b) docs artifacts produced by a build OF THAT COMMIT (chain builds the release
    branch BEFORE finish; prebuild chains generate:docs/extract-docs in every repo
    already — user doctrine: "la doc deve esserci SEMPRE, tutta, senza drift, per costruzione")
(c) develop contains main (finish back-merge, idempotent)

Non-eludibility: enforcement does NOT live in the chain tool — it lives in the
shared githooks already wired in every repo (core/ui included — verified census).
The chain tool is orchestration convenience; bypassing it gains nothing because
no command sequence can push a drifted tag past the pre-push hook. Residual hole:
--no-verify / hooksPath rewiring is client-side — audit catches it post-hoc
(second net). Server-side GitHub rulesets = optional hard ceiling, user-owned decision.

Chain algorithm per repo (fixed order core→dal→sdk→ui→us→be→fe):
0. audit clean or dead stop; open feature branch → STOP and report (semantic event)
1. compute next = latest-tag patch+1; skip-if-clean (no commits since tag) unless --all
2. present full 7-repo version table → ONE confirmation
3. git flow release start → version:auto → VERIFY package.json changed → commit bump
4. pnpm build on release branch → docs fresh + compilability proven → commit regenerated docs if changed
5. gitflow.ts finish (version-enforced, idempotent) → verify: tag on origin AND
   main-version == tag AND develop contains main — any failure: dead stop, loud report
6. next repo only after verification passes
