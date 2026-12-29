# Selected menu-row chrome experiment — left gradient border

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis — an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:35-64` | docs are read before TIC/TOC; docs first, code second | this plan is built only after the FE/UI doc pass |
| `primebrick-fe-v3/docs/ai/workflow.md:102-125` | censuses and empirical probes belong to TIC; final specs are written as deliverables | the consumer census is complete below; the computed-style E2E is the persistent spec |
| `primebrick-fe-v3/docs/ai/workflow.md:153-178` | doc receipts → RED spec → implementation → GREEN → end-user proof → ledger/commit/push | exact execution order for this task |
| `primebrick-fe-v3/docs/ai/workflow.md:187-209` | tests are final persistent specs, never throwaway probes | `src/e2e/menu-selected-chrome.spec.ts` is the definitive regression spec |
| `primebrick-fe-v3/docs/ai/commit-verification.md:8-21` | every modification turn commits after typecheck plus runtime verification, with non-vacuity | both repos and the workspace plan are committed only after gates and RED→GREEN evidence |
| `primebrick-fe-v3/docs/ai/dev-server.md:16-18` | never duplicate a dev server on the same port | port 5173 is reused after empirical owner classification; no parallel vite server |
| `primebrick-fe-v3/docs/ai/dev-server.md:96-121` | classify the process owner before touching a busy port; orphan agent-owned processes may be restarted on the same port | pid 229452 was classified before any lifecycle decision |
| `primebrick-fe-v3/docs/ai/patterns.md:24-27` | dropdown surfaces own their shadow centrally, never per-instance | this task changes only the shared selected-row chrome, never call-site shadows |
| `primebrick-fe-v3/docs/ai/dropdown-surface-standard.md:29-33` | per-instance shadow overrides require explicit user instruction | no per-instance shadow is added; `shadow-selected-primary` stays centralized |
| `primebrick-fe-v3/docs/dev-guide/ui-stack.mdx:33-57` | Tailwind v4 and Primebrick gradient utilities live in `src/app.css` | the new left-only gradient border utility belongs in `src/app.css` |
| `primebrick-v3-ui/AGENTS.md:76-83` | reusable components/composables live in `@primebrick/ui` | the shared selected-row class remains in `menu-row-chrome.ts` |
| `primebrick-workspace/devin-workspace/DECISIONS.md:78-79` | lanes work in dedicated worktrees; workspace ledgers are written only from the lane worktree | all writes happen in `_lanes/uix/*` on `feature/uix-lane` |
| `primebrick-workspace/ai-plans/devstack-uat-pilot.md:26-35` | lane bootstrap uses worktrees off `origin/develop`; pnpm ignores missing workspace members | the lane constellation mirrors that measured bootstrap shape |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-28 | `git worktree list` + `git ls-remote` | ✅ lane branches free; main checkouts untouched | worktrees created in `_lanes/uix` off `origin/develop` | install lane dependencies |
| 2026-12-28 | `dev-stack status/doctor` | ✅ UAT fleet running; FE host vite exists on 5173 | fleet board: lancelot+bricks up; legacy `fe :5173 UNTRACKED pid 229452` | classify owner before reuse/restart |
| 2026-12-28 | `Get-CimInstance` parent chain for pid 229452 | ✅ orphan agent-owned vite serving main checkout | parent chain ends in dead pid 288212; command was a prior agent shell `cd /d/git/primebrick/primebrick-fe-v3` | restart same port from lane only when proof requires it |
| 2026-12-28 | live fetch `http://localhost:5173/src/app.css` | ✅ Tailwind ordering measured | `.rounded-md` index 54546 before `.rounded-none` index 54606, so `rounded-none` wins when both classes are present | encode radius override centrally |
| 2026-12-28 | source census `menu-row-chrome` consumers | ✅ census closed | see census section — shared exports and consumer classes enumerated | write RED spec |
| 2026-12-28 | `pnpm install` in `_lanes/uix/primebrick-workspace` | ✅ lane dependency graph installed in 1m07s | `Scope: all 7 workspace projects`; prepare built decimal/core/dal/ui/sdk; warnings are dependency-peer/bin warnings, not task regressions | write RED spec |
| 2026-12-28 | `pnpm exec playwright test src/e2e/menu-selected-chrome.spec.ts --project=chromium --workers=1` | ✅ RED/non-vacuity captured: 4/4 failed on left border width | all four real surfaces measured `0.8px` border on every side and `6px` radius; inset shadow and gradient already present | implement central chrome |
| 2026-12-28 | `node scripts/dev-stack.mjs start fe` from lane | ⚠️ blocked by pre-existing committed standards debt, not by this task | `check-standards`: `rust-brick-citizenship.spec.ts:296`, `useExport.svelte.ts:237`, `(app)/+layout.svelte:100`; typecheck had already passed with 0 errors/4 pre-existing warnings | repay the 3 mechanical ext-json violations in-lane, never bypass predev |
| 2026-12-28 | `pnpm check:standards` after collateral repair | ✅ clean | 31 older violations remain suppressed by the declared baseline; the 3 blocking unsuppressed violations are repaired at source | continue boot |
| 2026-12-28 | second `dev-stack start fe` | ⚠️ next gate exposed pre-existing `check:stringify` debt in the same export composable | 6 display-coercion violations at `useExport.svelte.ts:78,98,105,108,111`; repaired with `toDisplayString`, then `pnpm check:stringify` clean (`297 files`) | continue boot |
| 2026-12-28 | full lane `pnpm run dev` predev chain | ✅ gates passed without bypass | `check:types` 0 errors / 4 pre-existing explorer warnings; `check:standards` clean with 31 baseline suppressions; `check:stringify` clean 297 files; `eslint . --max-warnings=0` clean after repairing pre-existing reactivity violations in `useUploadQueue.svelte.ts` and `(app)/+layout.svelte` | implement central chrome |
| 2026-12-28 | implementation diff inspection | ✅ centralized only | `primebrick-fe-v3/src/app.css:127-133` adds `border-left-primary-gradient`; `primebrick-v3-ui/src/lib/components/menu-row-chrome.ts:11-15,48-52,63-68` consumes it and forces zero radius only in menu-row selected chrome | run GREEN spec |
| 2026-12-28 | `pnpm exec playwright test src/e2e/menu-selected-chrome.spec.ts --project=chromium --workers=1` | ✅ GREEN 4/4 in-session | sidebar, app launcher, language dropdown and explorer tree all measured top/right/bottom border `0px`, all radii `0px`, inset shadow present, branded gradient present; left border exactly equal to an in-browser 3px reference probe. Literal computed value was `2.4px` because the browser rendering context scales CSS pixels (visual viewport scale `0.8`), so the persistent oracle compares against the probe rather than hardcoding a scale-dependent number | browser proof |
| 2026-12-28 | headed browser proof on real stack | ✅ positive on extended surfaces | sidebar, launcher, language dropdown, explorer tree plus breadcrumb (`Avalon`) and command palette (`Calendario`) inspected in the real browser; breadcrumb/palette also measured left border equal to the same-context 3px reference, other sides zero, radius zero, inset shadow retained | keep 4-surface persistent regression suite |
| 2026-12-28 | extended six-surface spec attempt | ⚠️ environmental instability, not product failure | after the first two extended tests passed, vite exited silently (`ELIFECYCLE Command failed with exit code 4294967295`, no vite/Node stack); remaining tests failed only with `ERR_CONNECTION_REFUSED/RESET`. A controlled in-session restart also exited silently before any test. Parallel machine load included another lane vite on :5174 using ~2.3GB RAM. No crash evidence in Windows Application/System event logs. Root cause unresolved and outside this visual lane | keep canonical 4-surface suite already GREEN; restart lane FE for user inspection |
| 2026-12-28 | final static verification | ✅ clean | UI `svelte-check` 0 errors/0 warnings; UI `check-standards` clean; targeted FE ESLint on every touched TS/Svelte file clean. Full FE predev gates had already passed twice after the collateral repairs | update plan, commit, push |
| 2026-12-28 | generated/shared-artifact hygiene | ✅ restored | `en-GB-fallback.json` regeneration drift and lane-rescoped `pnpm-lock.yaml` diff were restored; neither is part of this experiment | path-scoped commits only |
| 2026-12-28 | path-scoped FE/UI commits | ✅ pushed | FE `a5e856af` (boot-debt repair) + `2e04ec75` (visual experiment/spec), UI `0187901` (central selected-row chrome); all on `feature/uix-lane` | commit/push this workspace ledger |
| 2026-12-28 | post-commit port forensic + user-inspection restart | ✅ cause reclassified as cross-lane port contention | a foreign orphan vite on :5173 logged `PB_LANE=drivex` in `D:\git\primebrick	emp\logs\lane-vite-direct.log` and had a dead parent chain; it was started at 00:27, immediately after the uix in-session server disappeared. The orphan was replaced per `dev-server.md`; lane `uix` restarted through governed `dev-stack` (`fe` launcher pid 269084, actual vite pid 258812). Served CSS probe: 786692 bytes, `.border-left-primary-gradient` present with `border-left-width: 3px` | user visual inspection on `localhost:5173` |
| 2026-12-28 | post-push branch lifecycle check | ✅ FE/UI landed in `develop`; ⚠️ local branch orphanage left visible | remote `feature/uix-lane` disappeared from FE/UI because `origin/develop` now contains governed merge commits `3319c400` (FE) and `3d8660a` (UI); the implementation is therefore already in the shared base. This session did not delete the local branches. Workspace ledger branch remains open. Generated `en-GB-fallback.json` drift was restored again after the final dev boot, leaving all worktrees clean | user decides whether the experiment stays after visual inspection |
| 2026-12-29 | stop-gate required rerun of final spec form | ✅ GREEN 4/4 in 40.4s | exact committed spec executed after its last modification: `pnpm exec playwright test src/e2e/menu-selected-chrome.spec.ts --project=chromium --workers=1`; sidebar, launcher, language and explorer all measured left border `2.4px` equal to the same-context 3px reference, other sides `0px`, radii `0px`, inset shadow and branded gradient present; teardown restored the previous Brevo provider configuration | closure unblocked; user visual inspection remains the product decision |
| 2026-12-29 | user directive `finish develop` | ⏳ executing | user verdict implies the experiment is kept: FE/UI are already in `origin/develop` (merges `3319c400`/`3d8660a`); the remaining closure is this workspace ledger branch — 4 commits ahead, 14 behind. Governed sequence: `gitflow integrate` in the lane worktree, then `gitflow finish` via scratch clone per the cs-lane measured precedent (ws-share-wt occupies develop and is never disturbed) | integrate then finish |

> Standalone experiment lane. Scope: visual selected state for menu/list rows.
> User explicitly framed this as a trial for a possible accessibility/visibility problem.

## Status: ✅ COMPLETE — Plan date: 2026-12-28 23:36 UTC / 2026-12-29 00:36 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Create isolated `uix` lane worktrees and governing plan | ✅ done | 2026-12-28 | `_lanes/uix/*`, branch `feature/uix-lane` |
| 2 | Install/verify lane dependency graph without touching main checkouts | ✅ done | 2026-12-28 | workspace-root install passed; 7 workspace projects |
| 3 | Write persistent RED E2E spec for computed end-user chrome | ✅ done | 2026-12-28 | `primebrick-fe-v3/src/e2e/menu-selected-chrome.spec.ts` |
| 4 | Run RED spec against current real stack and capture non-vacuity evidence | ✅ done | 2026-12-28 | 4/4 RED: all-around `0.8px` rendered border + `6px` radius |
| 5 | Implement shared left-only 3px gradient selected border + zero radius | ✅ done | 2026-12-28 | `app.css:127-133` + `menu-row-chrome.ts:11-15,48-52,63-68` |
| 6 | Restart same-port FE from lane, inspect startup log, run spec GREEN | ✅ done | 2026-12-28 | same port 5173; predev gates clean; persistent spec GREEN 4/4 |
| 7 | Prova del 9 in browser: sidebar, app launcher, language dropdown, explorer tree | ✅ done | 2026-12-28 | positive; breadcrumb + command palette manually measured too |
| 8 | Typecheck/lint relevant repos, update ledger, commit path-scoped, push | ✅ done | 2026-12-28 | FE `a5e856af`+`2e04ec75`, UI `0187901`, workspace ledger commit |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — User request translated into an end-user contract

The user asked for a visual experiment on the shared `selected` treatment used
by menu-like rows across the app. The current treatment is a 1px primary
gradient border around the whole row plus `shadow-selected-primary` (an outer
small drop shadow and a subtle inner sky→indigo glow). The requested trial is:

- left border only;
- top/right/bottom borders zero;
- left border width at least 3px;
- border radius zero;
- keep the existing inner selected shadow;
- apply once centrally so sidebar, file-explorer tree, breadcrumbs, language
  dropdown, app navigation menu and equivalent popover/list rows change together.

This is explicitly a visual/accessibility experiment. The user will inspect it
after the technical proof; the experiment is not yet a ratified final design.

## Part B — Census closure

Censimento completo: **sì**.

### Shared exports in `@primebrick/ui`

| export | file:line | consumers / meaning |
|---|---|---|
| `menuListSelectedSurfaceDropdownClasses` | `primebrick-v3-ui/src/lib/components/menu-row-chrome.ts:11-15` | direct selected class for dropdown rows, explorer rows, launcher rows, combo-select options, prop-navigator rows |
| `menuSoftAriaSelected` | `primebrick-v3-ui/src/lib/components/menu-row-chrome.ts:48-52` | `aria-selected` variant used by command-menu rows |
| `commandMenuItemClassName` | `primebrick-v3-ui/src/lib/components/menu-row-chrome.ts:55-61` | complete command item class including `menuSoftAriaSelected` |
| `menuSidebarActiveChrome` | `primebrick-v3-ui/src/lib/components/menu-row-chrome.ts:63-68` | sidebar active route row via `data-active=true` |

### Consumers measured in FE/UI source

| surface | file:line | shared export path |
|---|---|---|
| language selector rows | `primebrick-fe-v3/src/lib/components/LangSelect.svelte:50-63` | `dropdownMenuItemWithSelectedClass` → `menuListSelectedSurfaceDropdownClasses` |
| breadcrumb sibling dropdown | `primebrick-fe-v3/src/lib/components/AppPageBreadcrumb.svelte:78-90` | `dropdownMenuSelectedItemClass` → same |
| dropdown helper | `primebrick-fe-v3/src/lib/components/ui/dropdown-menu/dropdown-menu-item-selected.ts:1-19` | direct re-export/use of shared constant |
| sidebar menu button | `primebrick-fe-v3/src/lib/components/ui/sidebar/sidebar-menu-button.svelte:10-18` | `menuSidebarActiveChrome` |
| sidebar sub-button | `primebrick-fe-v3/src/lib/components/ui/sidebar/sidebar-menu-sub-button.svelte:26-34` | `menuSidebarActiveChrome` |
| app launcher root/page rows | `primebrick-fe-v3/src/lib/components/sidebar/SidebarAppLauncher.svelte:670-742` | direct `menuListSelectedSurfaceDropdownClasses` |
| explorer row chrome | `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerPage.svelte:146-153` | direct `menuListSelectedSurfaceDropdownClasses` |
| combo-select options | `primebrick-v3-ui/src/lib/components/combo-select/combo-select.svelte:1247-1262` | direct `menuListSelectedSurfaceDropdownClasses` |
| prop-navigator rows | `primebrick-v3-ui/src/lib/components/prop-navigator/navigator-row.svelte:34-47` | direct `menuListSelectedSurfaceDropdownClasses` |
| command palette rows | `primebrick-fe-v3/src/lib/components/CommandPalette.svelte` consumers enumerated by grep | `commandMenuItemClassName` |

### Current CSS mechanism

| mechanism | file:line | fact |
|---|---|---|
| 1px all-around primary gradient border | `primebrick-fe-v3/src/app.css:120-125` | `border: 1px solid transparent` + double background trick |
| existing left-only soft utility | `primebrick-fe-v3/src/app.css:194-200` | left-only exists but is 1px and soft-filled — not the selected-row contract |
| selected shadow | `primebrick-fe-v3/src/app.css:275-280` | outer `shadow-xs` plus two inset gradient-derived glows |
| UI source scanning | `primebrick-fe-v3/src/app.css:11-15` | FE Tailwind scans `../../primebrick-v3-ui/src`, so shared class edits generate utilities |
| Tailwind radius ordering | live measurement in ledger | `.rounded-none` is emitted after `.rounded-md`, therefore it wins when both classes are present |

## Part C — Implementation design frozen by TIC

1. Add a new FE utility in `src/app.css`:

```css
@utility border-left-primary-gradient {
  border: 0 solid transparent;
  border-left-width: 3px;
  background:
    linear-gradient(hsl(var(--background)), hsl(var(--background))) padding-box,
    linear-gradient(to bottom right, #38bdf8, #818cf8) border-box;
}
```

2. In `primebrick-v3-ui/src/lib/components/menu-row-chrome.ts` replace the
   selected border utility only inside menu-row selected chrome:
   - `border-primary-gradient` → `border-left-primary-gradient`;
   - add `rounded-none` to `menuListSelectedSurfaceDropdownClasses`;
   - add `aria-selected:rounded-none` to `menuSoftAriaSelected`;
   - add `data-[active=true]:rounded-none` to `menuSidebarActiveChrome`.

3. Do **not** touch the global `border-primary-gradient` utility: inputs,
   buttons, choiceboxes, tabs and other non-menu surfaces intentionally keep
   the existing all-around gradient border.

4. Do **not** touch `shadow-selected-primary`: the inner shadow remains exactly
   as currently defined and is part of the requested experiment.

5. Do **not** add per-instance classes in sidebar, explorer, dropdowns or
   breadcrumbs. The change remains centrally enforced in `menu-row-chrome.ts`.

## Part D — Definitive spec

Canonical persistent spec: `primebrick-fe-v3/src/e2e/menu-selected-chrome.spec.ts`.

End-user assertions on computed style, per representative real surfaces:

1. active sidebar link on `/crm/customers`;
2. selected app-launcher row;
3. selected language row in the topbar language dropdown;
4. selected personal-root row in the file explorer tree.

For each surface:

- `borderLeftWidth` exactly equals the computed width of an in-browser probe written as `border-left: 3px` in the same rendering context (the machine browser scales CSS pixels, so a scale-independent oracle is required);
- `borderTopWidth/borderRightWidth/borderBottomWidth === 0px`;
- all four corner radii are `0px`;
- `boxShadow` still contains `inset`;
- `backgroundImage` still contains `linear-gradient` (the gradient mechanism
  remains the branded sky→indigo one).

Non-vacuity is inherent and must be captured: before implementation the same
spec fails because the live rows currently have 1px borders on every side and
nonzero radius. After implementation it must pass on the same real stack.

## Part E — Runtime/lifecycle plan

The active vite pid 229452 serves the main checkout and is orphan agent-owned
(parent chain ends in dead pid 288212). It is not user-started. When the proof
phase needs the lane code, it may be stopped and replaced on the SAME port by a
detached vite process rooted in `_lanes/uix/primebrick-fe-v3`, following
`dev-server.md:96-121`. No second server is ever started on 5173.

## Part E2 — Execution outcome

Implementation landed exactly at the central seam:

- `primebrick-fe-v3/src/app.css:127-133` — new `border-left-primary-gradient` utility: zero border on top/right/bottom, authored 3px left border, same sky→indigo gradient mechanism as the existing all-around primary border.
- `primebrick-v3-ui/src/lib/components/menu-row-chrome.ts:11-15` — direct dropdown/list selected rows consume the left-only utility and force `rounded-none`.
- `primebrick-v3-ui/src/lib/components/menu-row-chrome.ts:48-52` — `aria-selected` menu/command rows consume the same treatment.
- `primebrick-v3-ui/src/lib/components/menu-row-chrome.ts:63-68` — sidebar active rows consume the same treatment.
- `primebrick-fe-v3/src/app.css:283` and following — `shadow-selected-primary` is intentionally unchanged.

Collateral boot debt repaid only because the governed predev chain refused to start otherwise:

- ext-json wire correctness in `src/e2e/rust-brick-citizenship.spec.ts`, `useExport.svelte.ts`, `(app)/+layout.svelte`;
- typed display coercion in `useExport.svelte.ts`;
- Svelte reactivity containers in `useUploadQueue.svelte.ts` and `(app)/+layout.svelte`.

These were pre-existing committed violations on `develop`, not part of the visual design. They were repaired at source because the lane doctrine forbids bypassing the boot gates.

## Part F — Acceptance criteria

- persistent spec exists before implementation and its RED failure is captured;
- the same spec is GREEN in-session after implementation;
- browser proof shows the left-only visual treatment on the real app;
- no call-site-specific restyling is introduced;
- global input/button/choicebox gradient borders are unchanged;
- plan ledger updated before every commit;
- path-scoped commits in FE, UI and workspace lane; push completed.
