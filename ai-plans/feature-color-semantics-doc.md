# Feature — canonical color semantics developer documentation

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
| `primebrick-fe-v3/docs/ai/workflow.md:35-43` | docs are the contract and the documentation deep-dive is mandatory before TIC/TOC | this plan is based on a fresh doc/code census, not memory |
| `primebrick-fe-v3/docs/ai/docs-dev-guide.md:8-25` | dev-guide pages are English, frontmattered, complete, minimally edited, MDX-safe | governs the new page format |
| `primebrick-fe-v3/docs/ai/docs-audience.md:13-28` | developer/integrator documentation belongs in `docs/dev-guide/`, never user-guide | color semantics is developer design doctrine |
| `primebrick-fe-v3/docs/ai/docs-audience.md:40-45` | the FE repository is dev-only; no user-guide may be created here | confirms `primebrick-fe-v3/docs/dev-guide/` as the correct tier |
| `primebrick-fe-v3/docs/dev-guide/ui-stack.mdx:35-40` | Tailwind is the source of design tokens and global variables live in `src/app.css` | canonical color doctrine must sit beside the FE design-system docs that own tokens |
| `primebrick-fe-v3/docs/dev-guide/ui-patterns.mdx:150-168` | current color guidance is fragmented and mostly button-variant placement | proves a dedicated cross-surface semantics page is missing |
| `primebrick-v3-ui/docs/dev-guide/state-hero.mdx:35-41` | `StateHero` has a local severity vocabulary, with `info` currently mapped to `text-primary` | evidence of semantic drift the new doctrine must clarify, though fixing it is out of scope here |
| `primebrick-v3-ui/docs/dev-guide/special-icons.mdx:843-850` | semantic action icons bind color and action meaning (`exec-stop` destructive, `exec-start` success) | existing partial color semantics must be referenced, not duplicated inconsistently |
| `primebrick-v3-ui/src/lib/components/tooltip/priority-tooltip-content.svelte:41-49` | priority tooltips already map INFORMATION/QUESTION/HINT to `text-info` | evidence that `info` already has an emerging semantic: useful information, not action priority |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-04 10:00 UTC | `rg` color/token semantics across FE+UI docs and source | ✅ census complete | no dedicated color-semantics page exists; guidance is fragmented across `ui-stack`, `ui-patterns`, `state-hero`, `special-icons`, tooltip internals | encode scope and RED spec in this plan |
| 2026-12-04 10:00 UTC | ELT empirical inspection | ✅ verified | sorted column header label uses `text-primary` at `primebrick-fe-v3/src/lib/components/entity-list-table/components/EntityListTableHeaderRow.svelte:95,129,174`; no `aria-sort` occurrence found in that header implementation | document correct target semantics; implementation correction is out of this doc-only scope |
| 2026-12-04 10:00 UTC | selection counter empirical inspection | ✅ verified anomaly vs report | `SelectionCounter.svelte:56,64` already uses `text-info` for both count and eye CTA; user-visible confusion may come from hue proximity: `--primary: 200 98% 39%` vs `--info: 199 89% 48%` at `src/app.css:790,815` | report explicitly; do not claim the footer is currently primary |
| 2026-12-04 10:00 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace | ✅ clean | clean — develop + main (+ at most one open work branch) | commit this plan only |

## Status: 🟠 WIP — Plan date: 2026-12-04 10:00 UTC / 11:00 local

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC census of existing color/token/severity docs and empirical ELT examples | ✅ done | 2026-12-04 | evidence above |
| 2 | Encode doc-only scope and definitive RED documentation-contract spec in this plan | ✅ done | 2026-12-04 | awaiting approval/PROCEED |
| 3 | TOC prerequisite: re-read workflow, FE docs rules, UI/FE color docs, and run gitflow audit in every touched repo before edits | ⏳ not done | — | mandatory fresh gate |
| 4 | Write the RED persistent documentation-contract spec first | ⏳ not done | — | canonical location: `primebrick-fe-v3/src/lib/__tests__/docs-color-semantics.test.ts` |
| 5 | Create `primebrick-fe-v3/docs/dev-guide/color-semantics.mdx` and add it to `docs/dev-guide/_order.json` | ⏳ not done | — | pure documentation; no usage enforcement/lint gate |
| 6 | Surgically cross-link the new doctrine from `ui-stack.mdx`, `ui-patterns.mdx`, and the ELT component doc where relevant | ⏳ not done | — | no wholesale rewrites |
| 7 | GREEN: run the persistent doc-contract spec plus relevant docs/type checks in-session | ⏳ not done | — | required before commit |
| 8 | Prova del 9 appropriate to a dev-doc deliverable: verify the page content as a developer consumer, not merely that tests pass | ⏳ not done | — | exact evidence defined in Part D |
| 9 | Update ledger and commit+push | ⏳ not done | — | plan must not close stale |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Part A — User intent, ratified scope

Create a canonical developer documentation page defining the **non-negotiable design semantics** of Primebrick colors:

- `primary`
- `secondary`
- semantic/semaphoric colors: `destructive`, `warning`, `success`, `info` and adjacent existing tones where relevant (`critical`, `violet`, muted/accent only insofar as needed to avoid ambiguity)

The page must explain correct and incorrect use cases per color. It is **documentation only**:

- no lint rule;
- no runtime validator;
- no check-standards color enforcement;
- no mass refactoring of existing surfaces in this task.

`info` must receive a stronger explicit meaning: **“voler dare un'informazione particolarmente utile all'utente”** — information that helps the user understand state, context, or consequences. In ARIA/WCAG terms, visual `info` emphasis can never be the only carrier of meaning: the same information must also be available through text, accessible name, state, or semantic markup.

Important nuance ratified by the user: an element colored `info` may still be a CTA. `info` does not mean “non-actionable”. It means the important thing being emphasized is the information, not the action. Example: the ELT selection counter + eye toggle may both be `info` because the count/state is the information being surfaced, even though the eye is actionable.

## Part B — Empirical findings that must shape the doc

### B1. No dedicated doctrine exists today

The current guidance is fragmented:

- `ui-stack.mdx` says where tokens live, not what they mean;
- `ui-patterns.mdx` explains primary/secondary/destructive button placement, not cross-surface semantics;
- `state-hero.mdx` defines a local severity vocabulary;
- `special-icons.mdx` binds action icon colors for `exec-*`;
- tooltip internals already treat INFORMATION/QUESTION/HINT as `text-info`.

This is exactly the drift vector the new page must close.

### B2. ELT sort header is a real semantic violation example

Current sorted column headers use `text-primary font-semibold` in three render branches:

- `EntityListTableHeaderRow.svelte:95`
- `EntityListTableHeaderRow.svelte:129`
- `EntityListTableHeaderRow.svelte:174`

The sort state is important state information for the user, not the page's primary action. Under the target semantics, both label and sort icon should be `info` rather than `primary` when the column is actively sorting.

The same inspection found no `aria-sort` implementation in that header. The doc must therefore state the accessibility invariant clearly: color is never the only carrier. A sorted column must expose its state accessibly (for example through appropriate table header semantics such as `aria-sort`, plus text/icon meaning), independently of the chosen color.

**Implementation of this correction is explicitly out of scope for this doc-only task.**

### B3. Selection counter is already `info` — anomaly vs the user's example

Contrary to the example as phrased, the current `SelectionCounter` already uses `text-info` for both:

- the count container (`SelectionCounter.svelte:56`)
- the eye toggle (`SelectionCounter.svelte:64`)

This must be reported honestly. A plausible reason it still reads as visually wrong is hue proximity in the current theme:

- light `--primary: 200 98% 39%` (`src/app.css:790`)
- light `--info: 199 89% 48%` (`src/app.css:815`)

They are both sky-blue family colors with different emphasis. This doc task should not change token values, but the doctrine can warn that semantic distinction must not depend on subtle hue/lightness differences alone.

### B4. Navigation “you are here” marker

The nav redesign plan already encodes `CircleDot` + `text-info` for “you are here”. That is the same semantics: current location is important contextual information, not a primary action. The color doctrine should reference this as a correct example, without expanding the nav implementation scope.

## Part C — Target page structure

New page: `primebrick-fe-v3/docs/dev-guide/color-semantics.mdx`.

Required sections:

1. **Purpose** — color as meaning, not decoration.
2. **Token ownership vs semantic ownership** — token values live in `src/app.css`; semantic doctrine is product-wide and shared with `@primebrick/ui` consumers.
3. **Primary** — the one dominant forward action/emphasis in a surface; correct and incorrect examples.
4. **Secondary** — supportive/alternative actions and low-emphasis controls; correct and incorrect examples.
5. **Destructive** — irreversible or harmful actions/states; correct and incorrect examples.
6. **Warning** — risk, degraded state, attention required before continuing; correct and incorrect examples.
7. **Success** — positive completion/healthy state/enablement where appropriate; correct and incorrect examples.
8. **Info** — particularly useful information for the user; may annotate actionable elements when the information matters more than the action; correct and incorrect examples.
9. **Other tones** — clarify when `critical`, `violet`, `muted`, `accent` are structural/specialized rather than substitutes for the core semantics.
10. **ARIA/WCAG invariant** — color is never the only carrier of meaning; state must also be exposed through text, accessible names, roles, or state attributes.
11. **Canonical examples** — ELT sorting, ELT selection counter/eye, nav current-location marker, semantic action icons, alerts/toasts.
12. **Anti-patterns** — using `primary` to mean “important information”; using `info` as a generic blue action color; using `destructive` for mere emphasis; using `success` for any positive-looking brand accent; relying on color alone.

Page registration: add `color-semantics` to `primebrick-fe-v3/docs/dev-guide/_order.json` near `ui-stack`/`ui-patterns`.

## Part D — Definitive RED spec before implementation

Create/update the persistent unit documentation-contract spec:

`primebrick-fe-v3/src/lib/__tests__/docs-color-semantics.test.ts`

The RED spec must fail before implementation because the page does not exist, then pass when the page is complete. It verifies the developer-facing deliverable, not color usage enforcement:

- `docs/dev-guide/color-semantics.mdx` exists;
- `_order.json` contains `color-semantics`;
- frontmatter has `title` and `description`;
- the page contains required sections for `primary`, `secondary`, `destructive`, `warning`, `success`, `info`, ARIA/WCAG, correct use, and incorrect use/anti-patterns;
- the `info` section explicitly states the “particularly useful information to the user” semantics;
- the `info` section explicitly states that an `info`-colored element may still be a CTA when the information is the important thing;
- the page includes the ELT sorting example, the selection counter/eye example, and the nav current-location marker example;
- the page explicitly states that color must never be the only carrier of meaning.

This is not the forbidden future enforcement check. It does not scan components or block usage of colors; it only protects the documentation deliverable from regression.

## Part E — GREEN and prova del 9

GREEN in-session:

- run the focused Vitest file;
- run the relevant FE docs/type checks required by repo cadence (`pnpm check:types` or the minimum command documented for docs changes, after re-reading current docs in TOC);
- run `git diff --check`.

Prova del 9 for this specific deliverable:

- read the final generated page end-to-end as a developer consumer and verify the examples are understandable without knowing this conversation;
- verify the page is discoverable through `_order.json`;
- because dev-guide is not part of the runtime user-facing app stack, do not fake browser evidence against the app; empirical evidence is file/test/build output plus the final rendered-content review. If a local docs-site preview path is already documented and running in TOC, use it; otherwise its absence is reported honestly rather than inventing a workaround.

## Part F — Explicit non-goals

- No changes to component colors in this task.
- No token value redesign.
- No lint/check-standards enforcement.
- No ARIA implementation fixes.
- No nav implementation work; the nav marker is only a documented correct example.
- No user-guide creation.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
