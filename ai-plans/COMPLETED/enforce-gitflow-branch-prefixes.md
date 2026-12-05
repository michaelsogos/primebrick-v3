# Enforcement — GitFlow-standard branch prefixes only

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
| `primebrick-v3-sdk/docs/gitflow.md:35-48` | at most one open work branch; unexpected open work branch is STOP/report/ask | existing nonstandard branches cannot be silently deleted or renamed |
| `primebrick-v3-sdk/docs/gitflow.md:50-63` | main/develop are merge-only; enforcement must be physical, not doc-reading discipline | this task must change hooks/tooling/rulesets, not only prose |
| `primebrick-v3-sdk/docs/gitflow.md:64-73` | current doc allows feature/release/hotfix plus the custom `arch/*` extension | `arch/*` must be removed from the legal vocabulary if the user ratifies “standard GitFlow only” |
| `primebrick-v3-sdk/docs/gitflow.md:162-168` | before first tracked-file change a task must ensure `feature/<slug>` from updated develop | explains the process violation that allowed nav spec edits on develop |
| `primebrick-v3-sdk/tools/gitflow.ts:67-68` | implementation currently recognizes `feature|release|hotfix|arch` only | `test/*`, `fix/*`, `docs/*` are invisible to audit rather than flagged illegal |
| `primebrick-v3-sdk/tools/gitflow.ts:154-164` | finish resolves only branches matching the same WIP regex | nonstandard branches cannot be governed/finished, creating dead-end debt |
| `primebrick-v3-sdk/tools/githooks/pre-commit:10-25` | hook blocks commits only on main/develop | commits on illegal branch names are currently allowed |
| `primebrick-v3-sdk/tools/githooks/pre-push:14-18` | hook currently inspects tags only and skips every non-tag ref | illegal branch names can be pushed remotely |
| `primebrick-v3-sdk/tools/github-rulesets.ts:53-75` | server-side rulesets currently protect tags and base branches only | no server-side creation rule blocks nonstandard branch names |
| `primebrick-fe-v3/docs/ai/enforcement-over-verification.md:7-24` | enforcement must happen at mandatory checkpoints; tests are only regression proof | branch naming must be blocked in hook/tooling/server rules, with tests as proof |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-04 11:58 UTC | branch census across workspace repos | ✅ evidence collected | illegal/noncanonical open branches exist in FE (`test/dialog-strip-geometry`), UI (`fix/dialog-grid-blowout`), workspace (`docs/ext-json-wasm-bun-gate`) | user decision required before remediation |
| 2026-12-04 11:58 UTC | inspect `tools/gitflow.ts` + hooks + rulesets | ✅ root cause identified | audit only matches `feature|release|hotfix|arch`; other prefixes are ignored instead of rejected; hooks do not validate branch prefix | write RED tests for audit/commit/push enforcement |
| 2026-12-04 11:58 UTC | inspect nonstandard branch divergence | ✅ evidence collected | FE test branch: develop+3 / branch+1; UI fix branch: develop+3 / branch+1; workspace docs branch: develop+0 / branch+381 | remediation must preserve content; no deletion without user decision |
| 2026-12-04 11:58 UTC | GitHub ruleset capability check | ✅ constraint identified | `branch_name_pattern` is enterprise-gated, but `creation` rules with include/exclude ref conditions can target all refs except canonical prefixes | encode server-side ruleset using creation+excludes, pilot before rollout |
| 2026-12-04 12:31 UTC | branch content audit — FE test/dialog-strip-geometry | ✅ still valuable, not obsolete | unique spec reproduces dialog severity-strip overhang using long unbreakable customer-type key; matching UI fix is absent from develop. Spec quality needs review before blind merge, but regression coverage is worth preserving | migrate/salvage together with UI fix under canonical feature branches |
| 2026-12-04 12:31 UTC | branch content audit — UI fix/dialog-grid-blowout | ✅ still valid, not superseded | current develop lacks both `grid-cols-[minmax(0,1fr)]` and `[overflow-wrap:anywhere]`; the branch fix is minimal and directly targets the proven geometry bug | preserve and validate with FE geometry spec before merge |
| 2026-12-04 12:31 UTC | branch content audit — workspace docs/ext-json-wasm-bun-gate | ✅ essential active ledger/tooling branch | 382 commits ahead, develop is ancestor; dominant content is ai-plans plus hooks/scripts/test-stack governance. Not disposable; merge conflict risk structurally low because develop has no divergent commits | user decision: rename as canonical feature or deliberately close into develop before enforcement |
| 2026-12-04 12:52 UTC | user remediation decision | ✅ approved explicitly | user chose preserve+merge+close for all three legacy branches; verification is deferred into the first enforcement slice rather than blocking consolidation | execute controlled closes |
| 2026-12-04 12:52 UTC | UI legacy branch close | ✅ merged+pushed+deleted | `fix/dialog-grid-blowout` merged into develop as `fef4f8e`, pushed, deleted local+remote | verify dialog geometry in first slice |
| 2026-12-04 12:52 UTC | FE legacy branch close | ✅ merged+pushed+deleted | `test/dialog-strip-geometry` merged into develop as `fedaadb2`, pushed, deleted local+remote. Uncommitted nav cascade spec was preserved as untracked working-tree file and not included | verify geometry spec after UI package propagation |
| 2026-12-04 12:52 UTC | workspace legacy branch close | ⏳ executing | user approved preserve-all into develop; this ledger commit is the final commit on the legacy branch before governed-equivalent close | merge --no-ff, push develop, delete local+remote |

| 2026-12-04 13:36 UTC | first enforcement slice — SDK local gates | ✅ GREEN | canonical branches created first; RED confirmed 4/4 failures, implementation committed as `bc47276`; regression suite 13/13 GREEN and tsc clean. Gates: audit flags illegal branches, pre-commit blocks them, pre-push blocks create/update while permitting deletion remediation | sync docs, pilot GitHub ruleset |
| 2026-12-04 13:58 UTC | docs sync | ✅ complete after correction | initial sync mistakenly left legacy `arch/*` text; corrected immediately. Final verification: `arch/*` absent from all 7 product repo GitFlow docs | apply server rulesets |
| 2026-12-04 14:03 UTC | GitHub ruleset pilot + rollout | ✅ server-verified on 7 product repos | pilot on core rejected `test/ruleset-probe` with GH013 creation restricted and accepted `feature/ruleset-probe`; rollout applied to all 7 product repos. User corrected that workspace has no GitFlow, so `primebrick-v3` remains excluded | close governed feature branches |
| 2026-12-04 14:20 UTC | governed branch cleanup + audit fix | ✅ complete on 7 product repos | all enforcement branches finished into develop and deleted local+remote. Finish exposed audit false positive for the `origin` HEAD symref; fixed in SDK `68f782a`, regression suite 13/13 GREEN, final SDK audit clean | preserve workspace ledger in develop and continue verification slices |

## Status: 🟢 DONE (reconciled 2026-12-05)

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Fresh TIC census of docs, hooks, tooling, rulesets, real branches | ✅ done | 2026-12-04 | evidence encoded in receipts/ledger |
| 2 | Obtain user decision on remediation of existing illegal branches | ✅ done | 2026-12-04 | user approved preserve+merge+close for all three branches |
| 3 | Write RED regression specs proving illegal prefixes are currently invisible/allowed | ✅ done | 2026-12-04 | RED confirmed: audit exit 0, commit/push allowed, ruleset missing |
| 4 | Implement local physical enforcement in `gitflow.ts`, pre-commit, pre-push | ✅ done | 2026-12-04 | SDK commit `bc47276`; tests 13/13 GREEN |
| 5 | Implement server-side GitHub ruleset defense using creation rule + include/exclude refs | ✅ done | 2026-12-04 | pilot verified GH013 illegal rejection + legal feature acceptance; rollout applied to 7 product repos |
| 6 | Sync GitFlow docs across governed repos: remove `arch/*`, close the vocabulary, document impossibility of blocking raw local branch creation | ✅ done | 2026-12-04 | all 7 repo docs updated; arch paragraph removed |
| 7 | Remediate existing illegal branches only after user chooses preserve/migrate/close per branch | ✅ done | 2026-12-04 | legacy branches preserved in develop and deleted; workspace handled outside product GitFlow per user correction |
| 8 | Run GREEN tests + real command proof of 9; update ledger; commit/push each governed repo wave | ✅ done | 2026-12-04 | 13/13 SDK tests GREEN; GH013 server proof; branches closed and audits clean |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Problem statement and empirical root cause

The user requirement is absolute: branches that are not GitFlow-standard must be prevented.

Current evidence shows the opposite failure mode:

1. `gitflow.ts` recognizes only `feature/*`, `release/*`, `hotfix/*`, and the nonstandard custom extension `arch/*` (`primebrick-v3-sdk/tools/gitflow.ts:67-68`).
2. Because the regex does not include `test/*`, `fix/*`, or `docs/*`, those branches are not counted at all. This explains why FE audit could print “clean” while `test/dialog-strip-geometry` existed.
3. `pre-commit` blocks only direct commits on `main`/`develop` (`tools/githooks/pre-commit:10-25`). It does not reject commits on illegal branch names.
4. `pre-push` skips every non-tag ref (`tools/githooks/pre-push:14-18`). It therefore cannot stop illegal branches from reaching origin.
5. GitHub rulesets protect tags and base branches only (`tools/github-rulesets.ts:53-75`). There is no server-side branch-creation defense.

This is not a documentation-only gap. It is a governance hole in the physical enforcement layer.

---

## Part B — Closed branch vocabulary

Proposed canonical vocabulary, aligned with the existing GitFlow docs and release machinery:

- `feature/<slug>` — normal work, base `develop`
- `release/<X.Y.Z>` — release work, base `main` through governed release flow
- `hotfix/<X.Y.Z>` — production fix, base `main`

Explicitly illegal as branch prefixes:

- `arch/*` — custom extension, removed
- `test/*`
- `fix/*`
- `docs/*`
- `chore/*`
- any other branch outside `main`, `develop`, and the three canonical work prefixes

`release/*` must remain legal even if the user wording emphasized feature/hotfix: the existing governed release automation is built on it and removing it would break the release invariant. This is not treated as an open design question unless the user explicitly redefines GitFlow.

---

## Part C — Hard technical truth: raw local branch creation cannot be intercepted

Git has no `pre-branch-create` hook. Therefore no hook can literally prevent this command from creating a local ref:

```sh
git checkout -b test/not-allowed
```

Any plan claiming otherwise would be false.

The enforceable construction-time checkpoints are:

1. `pre-commit` — illegal branch exists, but no commit can be created on it.
2. `pre-push` — illegal branch cannot be published from a wired local clone.
3. `gitflow audit` — illegal branch is visible as a violation, not invisible.
4. `gitflow finish` — illegal branch is outside the governed close path.
5. GitHub ruleset — illegal branch creation is rejected server-side even if local hooks are bypassed or missing.

This is the strongest physically possible enforcement under standard Git + GitHub repo rulesets.

---

## Part D — Existing illegal/debt branches requiring user decision

No branch is deleted, renamed, merged, or closed by this plan without explicit user decision.

### D1. `primebrick-fe-v3` — `test/dialog-strip-geometry`

Evidence:

- unique branch commit: `4058b3d9 test(e2e): dialog-strip-geometry chrome contract spec`
- divergence: `develop` is 3 ahead, branch is 1 ahead
- unique content: `src/e2e/dialog-strip-geometry.spec.ts` (+63 lines)

Options:

1. preserve content by migrating/renaming to canonical `feature/dialog-strip-geometry`;
2. merge/close content deliberately, then delete nonstandard branch;
3. discard content and delete branch — destructive, requires explicit user confirmation.

### D2. `primebrick-v3-ui` — `fix/dialog-grid-blowout`

Evidence:

- unique branch commit: `ea66453 fix(dialog): constrain implicit grid track — strip never overhangs the dialog box`
- divergence: `develop` is 3 ahead, branch is 1 ahead
- unique content touches `dialog-content.svelte` and `EntityConfirmQuestion.svelte`

Same three options as D1.

### D3. `primebrick-workspace` — `docs/ext-json-wasm-bun-gate`

Evidence:

- current workspace branch;
- `develop` is 0 ahead, branch is **381 commits ahead**;
- contains the current ai-plans ledger/history and extensive workspace automation artifacts.

This is not disposable debris. It is a long-running integration branch that already violates the desired closed vocabulary. It requires an explicit migration strategy, not improvisation.

Options:

1. rename/preserve as a canonical `feature/<slug>` branch while keeping history intact;
2. govern-close it into `develop` as one deliberate large merge, then continue future work in small canonical branches;
3. treat workspace as outside repo GitFlow — **not assumed**, because hooks are already wired there and the user said no exceptions.

---

## Part E — RED specs before implementation

Before production/tooling changes, write persistent regression specs in the SDK test suite using disposable temporary Git repositories.

Required RED expectations:

1. `gitflow audit` exits nonzero and explicitly reports `test/foo` as an illegal branch, rather than printing clean.
2. `gitflow audit` reports illegal remote branches too.
3. `pre-commit` rejects a commit on `test/foo`, `fix/foo`, `docs/foo`, and `arch/foo`.
4. `pre-commit` still permits commits on `feature/foo` and rejects direct commits on `develop` except merge completion.
5. `pre-push` rejects pushing `refs/heads/test/foo` and permits `refs/heads/feature/foo` subject to existing tag logic.
6. `github-rulesets.ts --print-definitions` includes a branch-name creation defense whose include/exclude shape targets all branches except canonical ones.
7. `arch/*` is absent from the accepted WIP vocabulary.

These tests must fail before implementation for the correct reason: current enforcement is absent or incomplete.

---
## Part F — Implementation design after RED

### F1. `tools/gitflow.ts`

- Replace branch recognition with a closed canonical predicate:
  - base refs: `main`, `develop`
  - work refs: `feature/*`, `release/*`, `hotfix/*`
- Remove `arch` from WIP/BASE.
- Audit every local and remote branch:
  - canonical base → legal;
  - canonical work prefix → governed work branch;
  - anything else → hard violation, never ignored.
- `finish` must refuse nonstandard branches explicitly rather than pretending none exist.
- Optional but recommended: add `start feature <slug>` / `start release <version>` / `start hotfix <version>` as the governed creation path. This does not prevent raw git creation, but gives one canonical command and validates base/up-to-date state.

### F2. `tools/githooks/pre-commit`

Extend the existing physical gate:

- `main`/`develop`: unchanged merge-only behavior;
- `feature/*`, `release/*`, `hotfix/*`: legal;
- everything else: commit blocked with a precise illegal-branch message.

### F3. `tools/githooks/pre-push`

Extend ref scanning:

- keep existing tag-version enforcement unchanged;
- for `refs/heads/*`, reject anything outside:
  - `refs/heads/main`
  - `refs/heads/develop`
  - `refs/heads/feature/*`
  - `refs/heads/release/*`
  - `refs/heads/hotfix/*`

### F4. `tools/github-rulesets.ts`

Add a third ruleset definition, tentatively `governed-work-branch-names`:

- target: `branch`
- include: `~ALL`
- exclude:
  - `refs/heads/main`
  - `refs/heads/develop`
  - `refs/heads/feature/*`
  - `refs/heads/release/*`
  - `refs/heads/hotfix/*`
- rule: `creation`

This avoids enterprise-gated `branch_name_pattern` and uses standard creation restriction plus ref include/exclude matching. Pilot on one repo first because GitHub ruleset semantics must be verified empirically on this account tier.

### F5. Documentation sync

Update all repo copies of `docs/gitflow.md` consistently:

- remove `arch/*` as legal;
- state the closed vocabulary;
- state explicitly that raw local branch creation cannot be intercepted, but illegal branches are non-committable, non-pushable, non-finishable, audit-failing, and server-rejected;
- remove examples implying `docs/*`, `fix/*`, `test/*` are valid work branch prefixes.

---

## Part G — Verification and proof of 9

This is developer/operator tooling, not browser UI. The end-user proof is the actual command behavior experienced by a developer:

1. Unit/regression tests green in SDK.
2. In a disposable temp repo:
   - create illegal branch;
   - observe commit blocked;
   - observe push blocked;
   - observe audit failure naming the branch.
3. In a disposable temp repo:
   - create `feature/demo`;
   - observe commit allowed;
   - observe audit recognizes exactly one open work branch.
4. Run `github-rulesets.ts --print-definitions` and inspect the exact JSON shape.
5. If token permissions allow, pilot apply to one repo and verify server rejection through a real push attempt of a deliberately illegal disposable branch name. Cleanup only after explicit confirmation because branch deletion is destructive.
6. Real repos will intentionally audit red until D1–D3 remediation decisions are executed. That red state is correct evidence of existing debt, not a tool false positive.

---

## Part H — Explicit non-goals

- No deletion of existing branches without user decision.
- No rewriting history.
- No force-push.
- No attempt to claim Git can block raw local branch creation before it happens.
- No release-process redesign.
- No nav implementation in this plan.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.


> **Reconciliation 2026-12-05 (empirical, plan-hygiene sweep)**: empirical live evidence 2026-12-05: push probe of probe/illegal-vocabulary rejected client-side (hook) AND server-side (GH013 creations-restricted) — both enforcement layers live; the three legacy branches were remediated in the 2026-12-05 cleanup (all repos develop+main only). ARCHIVED.
