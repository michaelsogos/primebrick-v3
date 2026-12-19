# Divider Standard — single gradient divider component, census-driven alignment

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
| primebrick-fe-v3/docs/ai/workflow.md:1-80 | tic-toc planning, doc-first gate, doubt protocol | TIC executed with doc pass before any code read |
| primebrick-fe-v3/docs/ai/button-variant-standard.md:1-44 | closed-set component standard pattern: rule pointer + canonical doc + dev-guide mdx | template for the divider-standard doc triple |
| primebrick-fe-v3/docs/ai/enforcement-over-verification.md | behavior enforced at construction/lint time, never by skippable checks | the raw-divider rule is lint-time enforcement, spec is second net |
| primebrick-v3-sdk/tools/check-standards.ts:1-170 | zero-dep scanner, config-gated rules, baseline debt gate, auto-scan of remote fe/src trees, governance rules never suppressible | home and mechanism for the new raw-divider rule |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-07 | TIC census (grep batches, this plan body) | ✅ complete | census tables below | user decides open questions |

## Status: 🟠 WIP — Plan date: 2026-12-07 / TIC phase complete, awaiting user decisions

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC census + plan authoring + doc drift identification | ✅ done | 2026-12-07 | this document |
| 2 | User decisions on open questions (section C) | ⏳ not done | — | BLOCKS all implementation rows |
| 3 | Divider component evolution in primebrick-v3-ui: orientation + tone props, gradient always | ⏳ not done | — | design in section B |
| 4 | Gradient tone utilities for dividers (destructive/warning/info/success) — ownership decision first | ⏳ not done | — | depends Q5 |
| 5 | ELT baseline migration: 11 inline copies → component (EntityListToolbar ×3, BulkActionsToolbar ×4, EntityDictPage ×2, FilterBar ×1, PaginationControls ×1) | ⏳ not done | — | pure dedup, zero visual change |
| 6 | Drift alignment: topbar, sidebar separator, collapsed rail group dividers, presence avatars, panels, command palette | ⏳ not done | — | census table in section A |
| 7 | raw-divider enforcement rule in check-standards.ts + repo config + baseline for declared debt during migration | ⏳ not done | — | rule shape in section B |
| 8 | Docs: divider-standard canonical doc + rule pointer + dev-guide mdx (placement per Q4) | ⏳ not done | — | doc drift list in section D |
| 9 | RED spec per migration surface → GREEN in session → prova del 9 → wrapper close per row | ⏳ not done | — | standing wrapper protocol |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Census (verified evidence, 2026-12-07)

### A.1 The baseline — ELT toolbar first row

`primebrick-fe-v3/src/lib/components/entity-list-table/toolbar/EntityListToolbar.svelte:93,101,110`
```
<div class="h-6 w-px divider-primary-gradient" aria-hidden="true"></div>
```
Anatomy: vertical, 1px wide, 24px tall (h-6), gradient sky-400→indigo-400 at 50% opacity top→bottom.
The utility: `primebrick-fe-v3/src/app.css:250` `@utility divider-primary-gradient`.

**The baseline itself is a DRY violation**: the same inline div is copy-pasted ~11 times
(EntityListToolbar ×3 lines 93/101/110, BulkActionsToolbar ×4 lines 145/157/177/195,
EntityDictPage ×2 lines 1218/1239, FilterBar ×1 line 68, PaginationControls ×1 line 65).

**`ToolbarDivider` already exists in primebrick-v3-ui** (`src/lib/components/toolbar/toolbar-divider.svelte`)
with byte-identical anatomy — and is used NOWHERE in any repo. Dead component: even its own
reference surface copy-pastes the inline div instead of consuming it.

### A.2 Non-conforming divider inventory (drift vs baseline)

| file:line | shape | current rendering | surface |
|---|---|---|---|
| AppTopbar.svelte:116 | vertical h-5 | `Separator` primitive, flat `bg-border` grey | app top bar |
| AppSidebar.svelte:139 + sidebar-separator.svelte | horizontal | flat `bg-sidebar-border` | app sidebar |
| sidebar-group-label.svelte:35 | horizontal | flat `bg-border` — INTRODUCED THIS WEEK (collapsed rail group dividers) | collapsed rail |
| PresenceAvatars.svelte:132 | vertical h-4 | flat `bg-border` | collaboration cluster |
| SearchInPanel.svelte:56 | horizontal h-px | flat `bg-border` | sheet panel |
| rfc-error-dialog.svelte:167 | horizontal h-px | flat `bg-border` | error dialog |
| CommandPalette.svelte:224 | horizontal | `Command.Separator` flat `bg-border` | command palette |
| SidebarAppLauncher.svelte:635 | vertical (column gaps) | `divide-x divide-border` — cascade column separators | app launcher panel |
| BulkEditRowsPanel.svelte:54, TranslationEditorPanel.svelte:807 | horizontal rows | `divide-y divide-border` | sheet panels |
| timeline.svelte:15 | vertical spine | flat `bg-border` — structural spine, semantic open | version history |

Positive: zero `<hr>` elements in FE src. `hr-primary-gradient` utility exists (app.css,
full-strength horizontal) but is NEVER consumed — dead utility, horizontal standard undefined.

Secondary surface (needs audit sampling, not blanket conversion): 39 files use `border-b`/`border-t` —
mostly legitimate structural borders (panel headers, card edges), some may be pseudo-dividers.
6 files use menu separators (DropdownMenu.Separator) — in-menu semantics, scope open question Q1.

### A.3 Remote modules (primebrick-us-v3)

Initial scan found no divider usage in remote fe/ bundles — MUST be re-verified at execution
with the census tooling; the check-standards auto-scan covers `fe/src` trees regardless
(check-standards.ts header: "presence, not config, is the trigger").

### A.4 Architecture fact — gradient utility ownership

All gradient utilities (`divider-primary-gradient`, `hr-primary-gradient`, `border-{tone}-gradient*`,
`bg-range-{tone}-gradient`) are defined ONLY in `primebrick-fe-v3/src/app.css` (line 3 inline
safelist + line 250ff). The UI lib ships NO css. This works because remote chunks mount inside
the host DOM and inherit host styles — but it means the UI-owned ToolbarDivider references a
class owned by ONE host. Undocumented fragile contract. Tone pairs already exist for
destructive/warning/info/success (bg-range-*, app.css:270-290) and violet — divider tones can
reuse the exact same pairs.

---

## Part B — Design proposal (subject to user decisions in Part C)

### B.1 Component shape (primebrick-v3-ui)

Evolve `ToolbarDivider` into the single canonical `Divider` component:
- props: `orientation: 'vertical' | 'horizontal'` (default vertical — the toolbar baseline),
  `tone: 'primary' | 'destructive' | 'warning' | 'info' | 'success'` (default `primary` — unspecified IS primary),
  `class` passthrough for sizing (h-6/h-5/h-4 vertical heights are surface-specific, the component owns color+width only)
- rendering: always gradient, same color pairs as `bg-range-{tone}-gradient` / buttons / bordered dialogs
- `muted`/`ghost` tones NOT built now — only if a real need appears (user directive)
- aria-hidden by default (decorative separator semantics)

### B.2 Enforcement rule — `raw-divider` in check-standards.ts

Pattern after `raw-switch`/`button-variant-toolbar` precedents:
- ban `<hr` in .svelte files (zero today — stays zero)
- ban divider-shaped flat elements: `h-px`/`w-px` (or `h-[1px]`/`w-[1px]`) elements carrying `bg-border`/`bg-sidebar-border`/`bg-muted` classes
- ban `Separator`/`DropdownMenu.Separator` imports outside the canonical Divider internals (IF Q1 puts menu separators in scope)
- governance-class rule: never suppressible inline, only config allowPaths (divider internals, transition-period debt via baseline json)

### B.3 Migration order (each row = full wrapper: RED spec → implement → GREEN in session → prova del 9 → ledger+commit)

1. Component + tones + docs skeleton in v3-ui (foundation, no consumer change)
2. ELT baseline dedup (11 copies → component) — zero visual change, pure DRY
3. App top bar + app sidebar + collapsed rail group dividers — the user-visible chrome alignment
4. Panels/palette/presence/cascade — secondary surfaces
5. Enforcement rule activation with baseline shrinking to zero
6. Docs completion + doc-drift fixes from Part D

---

## Part C — OPEN QUESTIONS (user decides — nothing here is guessed)

- **Q1 scope — menu separators**: are `DropdownMenu.Separator`/menu-internal separators in scope (same gradient standard) or a different semantic (menu anatomy, governed by dropdown-surface-standard)?
- **Q2 scope — structural lines**: timeline spine, divide-y row separators in panels, `border-b` panel header separations — dividers in the user's intent, or structural layout borders out of scope?
- **Q3 horizontal weight**: vertical baseline is 50% opacity; the dead `hr-primary-gradient` is FULL strength. When horizontal dividers migrate, which weight — match vertical 50% or full strength?
- **Q4 component placement/naming**: evolve `ToolbarDivider` in place (toolbar-only name) vs promote to top-level `Divider` export in v3-ui? Recommendation: `Divider` top-level, ToolbarDivider becomes alias/deleted.
- **Q5 gradient css ownership**: keep utilities in FE app.css + document the host contract, or move the gradient system into primebrick-v3-ui shipped css (architecturally cleaner, bigger change, affects buttons/dialogs too)? Recommendation: document the contract now, defer the move — separate stream.

---

## Part D — Doc drift identified (to correct or add)

1. **MISSING — divider standard doc** (the core drift): no doc anywhere governs dividers. Needed triple per the button-variant-standard pattern: canonical `docs/ai/divider-standard.md` (FE), rule pointer `.devin/rules/divider-standard.md`, dev-guide `divider.mdx` in primebrick-v3-ui (component home) covering anatomy/tones/orientation + consumption examples.
2. **MISSING — gradient system doc**: the gradient utility family (borders/ranges/dividers/shadows, tone pairs) exists only as inline comments in app.css — no dev-guide page documents the system the user describes as "lo stesso usato anche in altri componenti come buttons e bordered dialogs".
3. **STALE — ToolbarDivider in v3-ui**: exported component with zero consumers and no doc mention; either the component or the surfaces are wrong — resolved by Q4 + migration rows.
4. **UNDOCUMENTED — host css contract**: remote chunks depend on host-owned utility classes; nothing documents this dependency (matters for Q5).

## TOC ledger — 2026-12-07 evening session

User decisions: Q1 in scope with muted tone for menu separators (visual validation pending);
Q2 open — needs explanation; Q3 baseline ELT, no discussion; Q4 ToolbarDivider dies;
Q5 gradient knowledge into v3-ui NOW — implemented stronger than the css-move option:
no divider css exists anywhere, the component carries static literal Tailwind utilities
generated by the host scan — enforcement at construction.

DONE this session (ui 041724d, fe <hash>):
- rows 3+4: Divider component with orientation/tone incl. muted; ToolbarDivider deleted;
  toolbar internally migrated. No separate css needed — architecture documented in divider.mdx.
- row 5: ELT baseline dedup — 12 inline copies migrated (EntityListToolbar x4 not 3 — census corrected).
- row 6 partial: topbar + sidebar separator primitive + collapsed rail group dividers migrated.
  REMAINING: PresenceAvatars, SearchInPanel, rfc-error-dialog, CommandPalette, launcher cascade
  divide-x, panel divide-y, menu separators (muted, after user visual validation), timeline (Q2).
- row 8 partial: divider.mdx (v3-ui) + divider-standard.md canonical + rule pointer written.
  Gradient-system doc still missing.
- spec divider-standard.spec.ts GREEN 3/3 in session; svelte-check 0/0.
OPEN: rows 2 (Q2 explanation delivered in chat), 6 remainder, 7 enforcement rule, full regression.

2026-12-07 late — regression fixes: first rail divider removed (collapsed_divider opt-out prop on GroupLabel — first group has nothing above), footer Separator between profile and status badges deleted. OPEN: user-reported vertical alignment of remaining dividers STILL UNRESOLVED — needs exact user screenshot/evidence of what misaligns (x-extents vs spacing); do not guess. Lesson recorded: CRLF silent regex failure caused collapsed_divider undefined runtime 500 — always verify node edits with grep.

2026-12-07 muted showcase — Q1 validation surface live: org popover separator migrated to Divider tone=muted (was hand-rolled flat bg-border div). Awaiting user visual verdict on the grey gradient before mass menu-separator migration. Q2 closed: structural lines (divide-y/divide-x/timeline/border-b) out of scope per user decision. Spec GREEN 4/4 in session.

2026-12-07 muted iteration — user direction: greyscale-of-primary (zinc-300→zinc-600 spread, visible directionality) + separator inset exactly aligned with option rows (-mx-1 bleed removed). Spec asserts box-level inset symmetry with animation-settling polling. GREEN 4/4. Awaiting user visual verdict.

## TURN LEDGER — 2026-12-07 org popover padding + muted inset (IN CORSO, non chiuso)

DOC RECEIPTS di turno: workflow.md (wrapper + per-turn discipline); e2e-browser-session.md (polling ≤5s, evidence not sleeps); divider.mdx + divider-standard.md (governing standard di questo stream).

User inputs: (1) primo item org popover senza top padding — stessa legge arch del profile (uniformità padding, compensazione in alignOffset); (2) muted gradient CONFERMATO come direzione, ma inset deve essere pari al padding delle options.

Implementazione applicata: panel uniform p-1 (pt-0 rimosso), COLLAPSED_ORG_ALIGN_OFFSET -1→-5 documentato, divider mx-2. Spec aggiornate.

ANOMALIA emersa (STOP → analisi): inset destro misurato 24 invece di 8. ROOT CAUSE trovata: nel componente Divider il default orizzontale `w-full` non compone con i margini — width:100% non si riduce dei margini e sborda. Fix strutturale: orizzontale senza width class — block fill naturale al netto dei margini. Debito derivato: nav spec cerca [data-slot=dropdown-menu-separator] obsoleto — va aggiornata al selettore canonico [data-divider].

STATO: non committato, spec rosse. Prossimo passo: fix componente + rebuild ui + nav spec update + GREEN + commit.

2026-12-07 CLOSED — org padding + muted inset turn: horizontal Divider width-free fix in component (w-full+margins overflow bug measured and killed at construction), org panel uniform p-1 with alignOffset -5 compensation, divider inset symmetric 8px=options padding. GREEN 4/4 in session. Muted tone visual direction ratified by user; final visual prova pending on reloaded dist.

2026-12-07 org symmetry — first row restored to uniform py-1.5 (top gap 11px = bottom gap 11px by construction), compensation -5→-11 converging with profile derivation. GREEN 4/4. MUTED RATIFIED by user as the menu-separator tone; dropdown-inset (mx-2) is surface-specific, NOT component default. Next: user decides on the UX-homogeneity group proposal for muted mass application.

## TURN — 2026-12-07 Gruppo A migrazione centrale (PROCEED utente)

DOC RECEIPTS: workflow.md (wrapper, per-turn re-read); docs/ai/divider-standard.md + v3-ui docs/dev-guide/divider.mdx (governing standard: primitive centrale = enforcement by construction); e2e-browser-session.md (evidence polling, ≤5s budget, no throwaway probes); e2e-testid-convention.md (trigger row-actions senza testid — violazione flagged, aggiungo testid perché la spec ne ha bisogno).

CENSUS verified: dropdown-menu-separator primitive consumers are ALL menu-internal (TableRow, CardActions, CardList, CardGrid, ai-model-selector, ai-cerebellum-selector) — central migration safe. Profile popover separator is hand-rolled (same shape, separate migration). CommandPalette uses Command.Separator — different primitive, same group, migrated directly.

USER CONTRACT: mx-2 inset is the dropdown-menu surface anatomy (NOT the component default) — applied centrally in the primitive since all dropdown menus share one UX.

2026-12-07 GROUP A CLOSED — central primitive migration: dropdown-menu-separator renders the canonical Divider tone=muted internally; all menu separators aligned in one move (row actions, cards, ai selectors), plus profile popover + command palette migrated directly. mx-2 inset = dropdown-menu surface anatomy ratified as centrally-applied. row-actions-trigger testid added per convention. Spec scoped per surface after cross-contamination evidence. GREEN 6/6, typecheck 0/0. OPEN: group B tone decision (primary per contract vs muted — user decides), enforcement rule, gradient-system doc.

2026-12-07 rail equidistance CLOSED — measured root cause: flex gap-2 entirely above the divider zone (13.5/5.5). Structural: zone consumes the gap (-mt-2) and owns the full 20px inter-content space (h-5) — 9.5/9.5 exact by construction, verified on both dividers. Ghost footer divider (user-menu GroupLabel) found + opted out — rail now has exactly 2 dividers per user contract. Spec lesson ratified: geometry measurement MUST settle-poll — label transition-200 poisons single-shot reads. GREEN 7/7 full suite.

2026-12-07 launcher border artifact CLOSED — measured evidence: transparent 0.8px MenuButton border stole layout in collapsed (menu 31.2px vs tile 32px) painting a left-edge artifact. Org-tile law (border-0! collapsed) extended to the launcher trigger. RED→GREEN in session. Ledger note: the collapsed-tile law now has TWO consumers — candidate for centralization in the MenuButton primitive itself (propose to user before doing).

## TURN — Gruppo B decision support (user asked for exact explanation before deciding)

DOC RECEIPTS: workflow.md (open questions → user decides, never guess); divider-standard.md census rows.

USER DECISION REGISTERED: border-0-collapsed law approved for centralization into the MenuButton primitive (two consumers today: org + launcher — centralizing prevents the third consumer from forgetting). Pending implementation slot.

GROUP B EVIDENCE COLLECTED (exact file:line verified this turn):
1. SearchInPanel.svelte:56 — horizontal h-px bg-border inside my-2 wrapper, separating the "search in all fields" row from per-column search rows. UX-wise this is menu-like (separates selectable options inside a dropdown panel).
2. rfc-error-dialog.svelte:167 — horizontal h-px bg-border separating error details from user/ticket info block inside the error dialog. True content separator in a quiet surface.
3. PresenceAvatars.svelte:132 — vertical h-4 w-px mx-1.5 bg-border separating EDITING users from VIEWING users in the topbar collaboration avatars cluster. Smaller than toolbar baseline (h-4 vs h-6), inline semantic separator.

## TURN — Gruppo B implementation (decisions ratified by user after live dialog inspection)

DOC RECEIPTS: workflow.md; divider-standard.md; e2e-browser-session.md (headed evidence, real pipeline — route interception precedent set in demo probe).

FINAL SEMANTIC LAW ratified: **primary = structural chrome (toolbars, topbar, collapsed rail as vertical toolbar); muted = overlay surfaces (menus, dropdowns, panels, dialogs)** — B2 error dialog = muted with symmetric sx/dx padding after user inspected the real dialog live. B1 = menu-like → muted + mx-2. B3 presence = primary (topbar chrome).

SCOPE: migrate B1 SearchInPanel:56, B2 rfc-error-dialog:167, B3 PresenceAvatars:132 + definitive e2e specs. Demo probe file must be deleted at end of turn.

2026-12-07 GROUP B CLOSED — B1 search-in + B2 error-dialog muted/symmetric-inset (user ratified after inspecting the real dialog live), B3 presence primary. SEMANTIC TONE LAW ratified and documented in both the FE canonical standard and the v3-ui dev-guide: primary = structural chrome, muted = overlay surfaces. Docs corrected: muted zinc-300→600, horizontal width-free law, dropdown mx-2 anatomy. Honest RED cycle lesson: unscoped .first() produced a FALSE POSITIVE pre-migration — all locator scopes now container-scoped. Full suite 10/10 GREEN. Demo probe deleted.
OPEN: (1) B3 presence-edit-divider has no dedicated e2e — cost of the 3-session+fixture+editing-propagation setup is disproportionate for a one-line anatomy migration; user decides whether visual verification suffices or the heavy spec gets written. (2) raw-divider enforcement rule in check-standards.ts CONFIRMED never implemented — the docs referenced it as existing (doc drift corrected); it is mandatory contract scope, pattern = raw-switch. (3) gradient-system broader doc still open. (4) border-0-collapsed centralization into MenuButton primitive — approved, unscheduled.

## TURN — raw-divider enforcement rule (PROCEED utente)

DOC RECEIPTS: workflow.md; enforcement-over-verification doctrine (rule = cannot be violated, not convention); primebrick-v3-sdk check-standards.ts raw-switch precedent.

USER DECISIONS: B3 presence divider — no dedicated e2e, user visual verification when a live multi-user session happens. Search-in + error-dialog visually verified PERFECT by user — no geometry changes.

SCOPE: implement raw-divider rule in primebrick-v3-sdk/tools/check-standards.ts banning hr elements and divider-shaped flat elements outside the canonical Divider; SDK test RED→GREEN; run against FE to produce the residual census; update plan integrally.

2026-12-07 RAW-DIVIDER ENFORCEMENT CLOSED — rule implemented in primebrick-v3-sdk/tools/check-standards.ts (config-gated like raw-switch; single alternation regex because config activation resolves ONE rule object per id — the two-entry form silently activated only the <hr> signature). RED→GREEN: 6 focused fixture tests, then SDK suite 70/70 + tsc clean. FE activation in .devin/check-standards.json + real-world run CLEAN. Residual census exactly as predicted: only two legitimate non-divider thin lines — timeline spine and resizable-handle grip — both carry explicit standards-exempt with reason. Two machinery fixes with lasting value: (1) parseExempt extended to the HTML-comment form `<!-- standards-exempt: ... -->` — svelte markup cannot carry `//` comments, a gap for ALL svelte rules; (2) CRLF line-endings bug fixed — the tool splits on \n leaving \r on Windows file lines, so any end-anchored regex silently never matched real repo files while LF fixtures passed green. Pre-existing branch ext-json/wait-budget violations in e2e specs fixed with extJsonStringify/WAIT_BUDGET_MS — FE check fully clean except 31 baseline-suppressed declared debt. Doc drift corrected: divider-standard.md enforcement section now describes the implemented rule.
OPEN: (1) B3 presence-edit-divider — user visual verification when a live multi-user session happens (ratified). (2) gradient-system broader doc still open. (3) border-0-collapsed centralization into MenuButton primitive — approved, unscheduled.

## TURN — border-0-collapsed centralization TIC (STOP anomaly, awaiting user decision)

DOC RECEIPTS: workflow.md (TIC empirical, no implementation in analysis); enforcement-over-verification.md (construction-time law motivation); menu-row-chrome.ts anatomy read as proof.

TIC FINDINGS: (1) primitive is FE-vendored src/lib/components/ui/sidebar/sidebar-menu-button.svelte, NOT v3-ui; collapsed anatomy already centralized there (size-8!/p-2!). (2) Border comes from shared token menuSoftRowBorderBase='border border-transparent shadow-none' (v3-ui menu-row-chrome.ts:25) — transparent layout-reserving border, correct in expanded mode. (3) ANOMALY: menuSidebarActiveChrome paints data-[active=true]:border-primary-gradient — nav links USE the border box for active indication in collapsed rail too; the three tile triggers (org/launcher/profile) never carry active state, so border-0 is correct only for them. Naive universal centralization would strip active indication from collapsed nav links = visual regression. (4) Refined candidate law: collapsed + not-active → border-0 (compound variant), preserving active gradient border. STOP for user decision: tile triggers are inactive-only so both forms behave identically for them — the question is whether inactive collapsed nav rows should also lose the transparent border (layout-wise harmless, arguably cleaner) or keep exact current geometry.

2026-12-07 border-0-collapsed centralization — REJECTED BY USER, item closed. User verdict: over-engineering — the sidebar is auto-rendered dynamically, not at the mercy of hand-written consumers, so the "future consumer forgets" risk does not exist. The specific launcher bug was already fixed; per-consumer overrides stay as they are. No implementation performed; TIC analysis remains in the ledger as documentation of why centralization was considered and rejected.

## TURN — collapsed leaf hover-popover TIC (design freeze, awaiting PROCEED)

NOTE: this unit belongs to the sidebar/nav stream; recorded here because the divider plan owns the collapsed-overlay geometry contracts — plan reorganization may move it.

DOC RECEIPTS: workflow.md (TIC only, no implementation); collapsed-overlay.ts:1-73 (zero-drift geometry contract: SIDE_OFFSET -41, ALIGN_OFFSET -9, animation:none, x/vertical derivation); AppSidebar.svelte:150-276 (nav rendering anatomy); e2e-browser-session.md (headed real-stack verification).

USER REQUIREMENT (verbatim intent): leaf items in the collapsed rail currently ellipsize the label and click = blind GOTO — wrong UX. Leaves must work like the submenu groups but the popover contains ONLY ONE menu item — itself — pixel-perfect overlap, purpose = read the full label with NO ellipsis. Trigger = HOVER (not click); groups stay click-based.

CURRENT ANATOMY (empirical): level-1 leaf in collapsed = plain `<a>` in Sidebar.MenuButton (AppSidebar.svelte:259-265), icon-only 32px, label truncated by primitive anatomy; click navigates immediately. Level-1 group in collapsed = click-triggered Popover with zero-drift geometry (AppSidebar.svelte:160-200), replicating expanded anatomy.

TIC DESIGN FREEZE:
1. Leaf rail item becomes hover-triggered Popover.Root; popover content = single menu row replicating the rail item (icon + full untruncated label) inside the standard zero-drift panel — the repeated row IS the leaf itself, visually the rail item "growing" to reveal its label.
2. Geometry: reuse the centralized collapsed-overlay constants verbatim (SIDE_OFFSET/ALIGN_OFFSET/STYLE animation:none) — same derivation, no new magic numbers; width adapts to content (label length) rather than fixed w-64 — OPEN DETAIL to verify in RED measurement: the width-free natural sizing must not break pixel-overlap of the repeated icon/row.
3. Click semantics: mouse click physically implies prior hover, so the popover is always already open when a click happens and pixel-perfect overlap means the click lands on the popover row — the popover row is the `<a href>` navigation element. The rail item keeps its anchor semantics as fallback (keyboard/touch).
4. Hover interaction: open on hover-intent of the rail item, close on leave of the combined trigger+content area; moving down the rail flips the popover directly between adjacent leaves. Only one nav popover at a time: hover-opening a leaf closes any click-opened group popover (single owner state already exists as openCollapsedGroupId — extended to a single open-popover owner id).
5. Active state: the popover row carries isActive mirror of the rail leaf so the active gradient frame survives in the overlay.
6. Groups unchanged — click-based, zero drift, existing spec stays green.

RED SPECS (definitive, to write in TOC): (a) hovering a collapsed leaf opens a popover whose single row shows the FULL untruncated label (measured: no ellipsis — scrollWidth == clientWidth); (b) repeated row overlaps the rail item pixel-perfectly (x/y drift zero after settle, same polling law); (c) clicking the popover row navigates to the leaf href; (d) groups still open on click, not hover; (e) leaf popover does NOT open on click-without-hover impossibile for mouse — spec asserts hover trigger by verifying click-path passes through popover row; (f) only one popover at a time.

IMPACTED FILES: AppSidebar.svelte (navLeaf collapsed branch), possibly collapsed-overlay.ts (width law), nav-sidebar-collapsed-overlay.spec.ts + divider/geometry suites regression.

OPEN QUESTIONS: none blocking — geometry detail in (2) resolves empirically in TOC RED. Awaiting explicit PROCEED for TOC.

2026-12-07 COLLAPSED LEAF HOVER-POPOVER TOC — PARTIAL, one open item. Implemented exactly as frozen: hover-intent open, delayed-close hot-zone pattern, single-owner state (leaf hover closes group popovers), zero-drift constants reused verbatim, adaptive w-max width, untruncated whitespace-nowrap label, popover row = navigation anchor with isActive mirror. RED confirmed pre-implementation (popover inexistent). GREEN in-session: 2/2 core specs pass — full untruncated label + pixel-perfect overlap (x/y drift ≤1px polled) + anchor navigation semantics. Typecheck collateral fixed: extJsonStringify accepts no formatting args (3 call sites in two spec files corrected — my own earlier mechanical error). SURPRISE EVIDENCE: the /crm/customers collapsed rail contains ZERO level-1 clickable nav groups — 'sidebar-nav-group-item' does not exist there at all; 'Applicazione'/'Collegamenti' are section labels, not popover groups. Test 3 (groups stay click-based) therefore has no subject in this context — click-group behavior remains covered by the pre-existing composite specs in nav-sidebar-collapsed-overlay.spec.ts; the test-3 refinement (hover must NOT open groups) needs a group-bearing rail context and is OPEN — to be re-specified next session after censusing which module has level-1 groups. Prova del 9 for user: collapse the sidebar on Elenco Clienti, hover the leaf icons — the popover grows out of the icon showing the full label, click navigates; groups (where present) unchanged.
OPEN: (1) test-3 respecification in a group-bearing context; (2) B3 presence visual verification; (3) gradient-system broader doc.

## TURN — leaf popover visual anomaly investigation (IN PROGRESS, context checkpoint)

USER REPORT (screenshots on /system/ai/ai_models): leaf hover popover shows gray-bordered tall rectangle totally out of standard, rows of table visible through it; AFTER opening the submenu (group) popover once, leaf popover aesthetics become correct. Question: where does it come from; must look like a standard popover/submenu.

EMPIRICAL FACTS PROVEN: (1) clean e2e probe on /crm/customers measures leaf popover CORRECT: 161×49.6px adaptive, bg rgb(255,255,255) opaque, border 0.8px standard, row overlap exact — base rendering is healthy. (2) Anomaly is context-specific (system module) or sequence-specific (first hover). (3) User screenshots: rectangle present in all three, leaf row visible at rectangle top even while group popover open — hypothesis family: stuck-open leaf popover OR wrong first-mount measurement, NOT chrome classes. (4) Popover default chrome is cn-merged (popover-content.svelte:37 bg-popover border p-4 shadow-primary-gradient) — both leaf and group override padding/width only.

NEXT ACTIONS on resume: reproduce exact user flow on /system/ai/ai_models headed — hover leaf FIRST after page load, capture computed style + boundingBox + DOM content of the artifact element; compare before/after opening a group popover; check whether artifact element is the leaf popover stuck open or a different layer. Probe spec deleted after measurement. NO IMPLEMENTATION YET — diagnosis incomplete.

## TURN — leaf popover out-of-standard FIX (proper workflow after user correction)

DOC RECEIPTS: dropdown-surface-standard.md:20-38 (ALL floating menu surfaces share the same chrome baked into shared Popover.Content — shadow-primary-gradient renders two directional glows sky/indigo; per-instance deviation requires explicit user instruction); collapsed-overlay.ts:25 (COLLAPSED_OVERLAY_WIDTH_CLASS w-64 is the replicated-expanded-column width for ALL collapsed overlays); workflow.md (docs first, stop theorizing).

ROOT CAUSE OF THE ANOMALY — MY DEVIATION, not a mystery bug: I invented `w-max max-w-80` adaptive width for the leaf popover instead of reusing the standard overlay anatomy. The group/submenu popover is `w-64` fixed — the replicated expanded sidebar column. My adaptive panel breaks the surface standard: width no longer matches the overlay family, so the leaf popover reads as an alien wide/narrow bar with the branded glow shadow spreading inconsistently around unpredictable widths — the "bordo grigio / effetto fuori standard" the user saw. The 'becomes correct after opening the submenu' is consistent with adaptive width measuring differently once other popovers have mounted. The request was never complicated: the leaf popover must be THE SAME SURFACE as the submenu — one row inside the standard w-64 zero-drift panel.

FIX FROZEN: leaf popover anatomy = group popover anatomy verbatim — COLLAPSED_OVERLAY_WIDTH_CLASS w-64, same panel, same container. Long labels still fit: w-64=256px content column, same constraint the submenu rows already live with — consistency IS the standard.

2026-12-07 LEAF POPOVER SURFACE FIX CLOSED — root cause was MY deviation, not a mystery bug: I had invented `w-max max-w-80` adaptive width + row-level whitespace-nowrap overrides instead of reusing the standard overlay anatomy. The dropdown-surface-standard doc (read too late — workflow violation recorded: ten probe turns theorizing before reading the canonical doc) states all floating menu surfaces share one chrome; collapsed-overlay.ts already centralizes the w-64 replicated-column width for exactly this family. Fix = deletion of the deviation: leaf popover now uses COLLAPSED_OVERLAY_WIDTH_CLASS verbatim, row overrides removed — the leaf popover IS the submenu surface with one row. RED proven (width assertion failed at adaptive ~128-188px), GREEN in-session 2/2 (width exactly 256px + untruncated label + pixel-perfect overlap + anchor semantics), regression nav-sidebar-collapsed-overlay 9/9, svelte-check clean. Visual prova del 9 captured: white standard panel, correct branded glow, row full-width. User verification pending on the real session.
OPEN: (1) test-3 respecification in a group-bearing context; (2) B3 presence visual verification; (3) gradient-system broader doc.

## INHERITED RESIDUAL — docs reconciliation sidebar collapsed contract (from feature-org-selector-unified-popover#7 + remediation-sidebar-collapsed-overlay#8 + feature-sidebar-collapsed-overlay-popovers#8)

REAL RESIDUAL re-homed 2026-12-08: `primebrick-fe-v3/docs/dev-guide/components/app-sidebar.mdx:38-39` confirmed stale — still says "When collapsed, group parents expand the rail on click instead of toggling" while the ratified contract is overlays-over-rail (zero-drift popovers, click groups + hover leaves). Also verify `docs/dev-guide/app-shell.mdx` for the same drift. Small surgical doc edit — no code scope.

## INHERITED RESIDUAL — overlay lifecycle coverage (from remediation-sidebar-collapsed-overlay#4+#7)

REAL RESIDUAL re-homed 2026-12-08: collapsed overlay lifecycle is not spec-verified end-to-end — close-on-leaf-navigation, reset-on-expand/re-collapse. data-node-id on content exists and is asserted; lifecycle behavior needs definitive specs in nav-sidebar-collapsed-overlay.spec.ts when a natural touchpoint appears.
