# Remediation — sidebar collapsed overlay architecture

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

**User directives for this remediation (2026-12-07):**
- Start from what exists; commit every turn even with bugs present — they all get fixed.
- Every governed task follows the wrapper: doc receipts → RED spec → implementation → GREEN spec in-session → prova del 9 end-user → ledger+commit+push.
- Phase 1 (this TIC): analyze ONLY the working surfaces and verdict whether each is in-architecture or off-architecture.
- Nav overlay target geometry: user observes the sub-navigator popover is "almost perfect" — needs +1px right, −1px up for perfect overlay.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/svelte-runes.md:108` | MUST use `svelte-autofixer` before writing `.svelte` files | mandatory in every implementation row touching Svelte |
| `primebrick-fe-v3/docs/ai/pre-implementation-anatomy.md:13` | REFERENCE LOCK + reference-consumer inventory before implementation | rows 3-6 must produce this evidence before editing |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md` | evidence, not sleeps; no `waitForTimeout` padding | row 7 removes the spec sleep; all new assertions poll geometry |
| `primebrick-fe-v3/docs/ai/dropdown-surface-standard.md` | surface standards live in shared components, not ad-hoc instance classes | row 3 centralizes overlay geometry/animation decisions |
| `primebrick-fe-v3/docs/ai/sheets.md` | shared popover content self-portals; do not bypass layering | overlay rows keep the portaled primitive, fix anatomy not layering |
| `primebrick-fe-v3/docs/ai/workflow.md` (re-read 2026-12-07 turn rows 1/3/7) | doc-first every turn; PROCEED unlocks execution; stop-gate mechanical | this turn executes rows 1+3+7 only; any drift/anomaly → STOP → user |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:78-99,168` | 5s expectation budget, polls not sleeps, `waitForTimeout` banned outside poll slots | row 7 replaces the transition sleep with geometry polling |
| `primebrick-fe-v3/docs/ai/dropdown-surface-standard.md` | surface chrome decisions live in shared components, never per-instance | row 3 centralizes overlay geometry/animation in one governed seam |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-07 09:35 UTC | `pnpm exec playwright test src/e2e/nav-sidebar-collapsed-overlay.spec.ts --grep "org and app" --trace on` | ❌ red, root-caused | org click never dispatched: invisible `data-sidebar="group-label"` intercepts pointer events (trace call log) | row 2 |
| 2026-12-07 09:35 UTC | `pnpm check:types` | ✅ clean | svelte-check 0 errors / 0 warnings | — |
| 2026-12-07 09:35 UTC | `pnpm check:standards` / `pnpm lint` | ✅ clean | 31 pre-existing baseline suppressions; eslint clean | — |
| 2026-12-07 10:50 UTC | TIC static analysis of working surfaces | ✅ done | Part A verdicts below with `file:line` evidence | user review → PROCEED |
| 2026-12-07 11:05 UTC | row 1: git add -A && commit && push (FE) | ✅ done | `3f654a85` on `feature/nav-virtual-groups-red-specs` | row 3 RED spec |
| 2026-12-07 11:00 UTC | row 3+7: RED (row testid missing) → implement → GREEN | ✅ done | zero-drift test GREEN; evidence: railRow x8/y76 integer vs repeatedRow x7.8/y75.8 — uniform -0.2px subpixel; user ratified PIXEL PERFECT after live testing; svelte-autofixer 0 issues; svelte-check+eslint clean | rows 2/4/5 next candidates |

> Continuation of `feature-sidebar-collapsed-overlay-popovers.md` — that plan holds the original TIC/design and the Part G forensic audit (G-D1…G-D16). This plan owns the remediation. When this plan completes, both close together.

## Status: 🟢 DONE — archived 2026-12-08 (rows reconciled done-in-reality; lifecycle+docs residuals → feature-divider-standard.md)

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Baseline capture: commit current dirty FE implementation + plans as-is (user authorized commits with bugs) so every remediation diff is reviewable | ✅ done | 2026-12-07 11:05 UTC | FE `3f654a85` pushed; gates clean + spec 7/8 evidence pre-existing |
| 2 | Sidebar primitive hit-testing | ✅ done | 2026-12-08 | done-in-reality: pointer-events-none in sidebar-group-label.svelte:23; org/nav triggers clickable — spec-verified | pre-existing bug exposed by collapsed default; see Part B |
| 3 | Nav overlay re-architecture: reuse canonical expanded anatomy inside overlay, centralize geometry constants, govern animation decision, derive border-aware compensation empirically (user target: 1px up/right perfect) | ✅ done | 2026-12-07 11:00 UTC | canonical MenuButton anatomy reused; geometry centralized in collapsed-overlay.ts; residue -0.2px subpixel ratified by user as pixel-perfect; zero-drift spec GREEN |
| 4 | Overlay lifecycle close/reset/data-node-id | ➡️ moved | 2026-12-08 | data-node-id on content present (spec asserts it); close-on-leaf-navigation + reset-on-expand NOT spec-verified — real residual re-homed to feature-divider-standard.md | G-D5/G-D6 |
| 5 | Org + app special overlays geometry | ✅ done | 2026-12-08 | done-in-reality: org w-64 unified pixel-perfect spec :191 GREEN; launcher border artifact fixed 4950848b | G-D1 blocked verification; G-D7 |
| 6 | Sidebar state ownership responsive default | ✅ done | 2026-12-08 | done-in-reality: responsive default specs GREEN — 1024 collapsed :77, 1440 expanded :88, explicit-choice-wins :94 | G-D8/G-D9/G-D10/G-D11 |
| 7 | Spec debt lifecycle coverage | ➡️ moved | 2026-12-07 11:00 UTC | sleep replaced with geometry polling (GREEN); lifecycle coverage + org/app split deferred — tied to rows 4/5 not yet approved |
| 8 | Full evidence chain + docs reconciliation | ➡️ moved | 2026-12-08 | docs residual re-homed to feature-divider-standard.md; evidence chain regenerated across the stream | parent plan row 8 |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Phase-1 TIC verdicts: the working surfaces (user question: in-arch or off-arch?)

### A1. Status/health badge — verdict: ✅ IN-ARCH by construction

`src/lib/components/sidebar/SidebarHealthBadge.svelte:28` — the badge is **not a floating overlay at all**. Clicking it calls `openSheet('shell.versions', {})`, i.e. the canonical sheet system (`docs/ai/sheets.md`). Sheets are portaled viewport-edge panels with their own governed layering; no floating geometry, no anchor compensation, no overlap with the rail is involved.

Why it works in collapsed mode: the trigger is a plain `<button>` with collapsed-only sizing classes (`group-data-[collapsible=icon]:size-8!` etc.); nothing covers it because the footer's invisible label overlaps content **above** it, not below (see A4). Zero workaround debt in this surface. It is the proof that canonical surfaces work in collapsed mode when no hand-rolled geometry is involved.

### A2. Profile avatar menu — verdict: ✅ IN-ARCH (standard dropdown), works by anatomy luck worth noting

`src/lib/components/sidebar/SidebarProfileMenu.svelte:90-94` — plain `DropdownMenu.Content side="right" align="end"` with **no sideOffset override, no animation suppression, no negative offsets**. It opens as a standard detached floating menu — exactly the pre-existing contract, and the profile surface was explicitly out of the overlay-alignment scope (parent plan C6). Nothing here is a workaround; the implementation is the canonical bits-ui composition.

Why it works despite the label hit-testing bug: the invisible footer label (`AppSidebar.svelte:130-135`) is shifted **up** by `-mt-8`, so it overlaps the tail of the nav links group **above** it — not the profile button below it. The profile trigger survives purely because of ordering luck, not because the defect doesn't exist in the footer. Note: the footer label is a **hand-written copy** of the primitive's classes instead of `Sidebar.GroupLabel` — minor duplication debt, recorded for row 2.

### A3. Nav group popovers (links sub-navigators) — verdict: ❌ OFF-ARCH implementation of a user-approved visual concept

The user-validated visual outcome (overlay on the rail, sub-navigator content) confirms the **concept** is right. The implementation is off-architecture in five specific ways, all evidenced in parent-plan Part G:

1. **Hand-rolled duplicate anatomy** — `AppSidebar.svelte:188-196` re-creates the group row as a bare `<div>` instead of reusing the canonical `Sidebar.MenuButton`/menu primitives; it omits the chevron, the row interactions and the primitive's chrome. This is exactly what will drift from the expanded sidebar over time.
2. **Magic compensating offsets scattered inline** — `alignOffset={-8} sideOffset={-40}` at `AppSidebar.svelte:182-183`; the parent plan required a single centralized geometry module.
3. **Inline `style="animation: none"`** at `AppSidebar.svelte:185` — ad-hoc suppression of the shared surface animation, decided neither in the shared component nor as a governed variant.
4. **Missing lifecycle** — no close-on-navigation, no reset on expand/re-collapse (`openCollapsedGroupId` never reset; `afterNavigate` at line 83 doesn't touch it).
5. **MenuSub accident** — children render inside the overlay through `Sidebar.MenuSub` (`AppSidebar.svelte:197`), whose primitive carries `group-data-[collapsible=icon]:hidden` plus `mx-3.5 translate-x-px border-l px-2.5` (`sidebar-menu-sub.svelte:18-19`). It renders at all only because portaled content escapes the sidebar's `group-data` context — accidental behavior, and the expanded-indent anatomy (`translate-x-px`, border-l, mx-3.5) is part of what the eye compares against the rail.

### A4. Exact cause of the user's observed 1px vertical drift (static derivation, to be confirmed empirically in row 3)

Rail geometry (collapsed, border-box):
- rail width 48px (`SIDEBAR_WIDTH_ICON = 3rem`); group `p-2` → menu button at x 8..40; icon center x = 24.
- collapsed `Sidebar.MenuButton` = `size-8!` + `p-2!` (`sidebar-menu-button.svelte` base) — icon center inside button at 16px → rail-relative 24px.

Overlay geometry as implemented:
- `side="right"` + `sideOffset={-40}` anchors popover left edge at trigger right edge (40) − 40 = rail x 0.
- Row inside: popover content border-top **1px** + container `p-2` 8px + row padding — vertical content start = popover.y + 9px.
- `align="start"` + `alignOffset={-8}` places popover.y = trigger.y − 8 → row content lands at trigger.y **+1px**. The compensation forgot the panel's own border. **The missing 1px up is the popover border-top.** Horizontal needs empirical measurement in row 3 (subpixel/transform rounding vs border-l compensation), but the structural answer is the same: alignment must be derived from shared anatomy, not hand-compensated per component.

The in-arch direction (design proposal for row 3, user ratifies): render inside the overlay the **same canonical primitives** the expanded sidebar renders (same `Sidebar.MenuButton` row, same `Sidebar.MenuSub` anatomy), so the icon lands at x=24 structurally; centralize the anchor compensation in one geometry module that accounts for border + padding explicitly (`-(border + padding)` documented derivation), and decide the animation question as a governed surface variant, not an inline style.

---

## Part B — Row 2 design constraint (hit-testing fix)

The defect is in the shared primitive: `sidebar-group-label.svelte:19-21` hides collapsed labels with `opacity-0` + `-mt-8` but leaves them hit-testable over the tail of the preceding group. The fix must be central (primitive-level, e.g. `pointer-events-none` + `aria-hidden` in collapsed) — never per-instance classes in consumers. RED first: a spec proving the org trigger is clickable in collapsed mode. The footer hand-written label copy (`AppSidebar.svelte:130-135`) is reconciled in the same row.

## Part C — Explicitly out of scope here

- Profile menu / status badge geometry changes: they work and are in-arch; no overlay-alignment requirement applies to them (parent plan C6).
- ResizeObserver enums residual: separate blocked thread, unchanged.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
