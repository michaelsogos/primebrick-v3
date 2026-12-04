# Feature — semantic color + accessibility doctrine and WCAG remediation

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
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:12-38` | E2E must be headed and final persistent specs only | governs all future accessibility/browser RED specs; no throwaway probes |
| `primebrick-fe-v3/docs/ai/e2e-testid-convention.md:23-58` | E2E locators use semantic `data-testid`, never text/CSS | governs remediation specs for ELT/shell accessibility evidence |
| `primebrick-fe-v3/scripts/axe-audit.mjs:17-21` | existing axe audit already targets WCAG 2.0/2.1/2.2 A/AA/AAA plus Section 508 and EN 301 549 | the remediation program should evolve this asset, not invent a parallel one |
| `primebrick-fe-v3/src/e2e/lighthouse-a11y.spec.ts:4-23` | existing Lighthouse pilot authenticates real routes through the ephemeral E2E actor and writes VPAT reports | proves authenticated accessibility auditing is already architecturally possible |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-04 10:00 UTC | `rg` color/token semantics across FE+UI docs and source | ✅ census complete | no dedicated color-semantics page exists; guidance is fragmented across `ui-stack`, `ui-patterns`, `state-hero`, `special-icons`, tooltip internals | encode scope and RED spec in this plan |
| 2026-12-04 10:00 UTC | ELT empirical inspection | ✅ verified | sorted column header label uses `text-primary` at `primebrick-fe-v3/src/lib/components/entity-list-table/components/EntityListTableHeaderRow.svelte:95,129,174`; no `aria-sort` occurrence found in that header implementation | document correct target semantics; implementation correction is out of this doc-only scope |
| 2026-12-04 10:00 UTC | selection counter empirical inspection | ✅ verified anomaly vs report | `SelectionCounter.svelte:56,64` already uses `text-info` for both count and eye CTA; user-visible confusion may come from hue proximity: `--primary: 200 98% 39%` vs `--info: 199 89% 48%` at `src/app.css:790,815` | report explicitly; do not claim the footer is currently primary |
| 2026-12-04 10:00 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace | ✅ clean | clean — develop + main (+ at most one open work branch) | commit this plan only |
| 2026-12-04 10:25 UTC | accessibility tooling census | ✅ verified | `scripts/axe-audit.mjs` already runs WCAG 2.2 AAA tags and writes `public/vpat/vpat-data.json`; `src/e2e/lighthouse-a11y.spec.ts` already supports authenticated Lighthouse runs through ephemeral E2E actors; CI workflows currently wire check-standards/typecheck/release invariant only — no axe/Lighthouse gate found | evolve existing VPAT/axe/Lighthouse pipeline, never a parallel mechanism |
| 2026-12-04 10:25 UTC | existing VPAT evidence extraction | ✅ high-level census | stored axe report dated 2026-09-27, axe 4.12.1 while package now carries axe-core 4.14.0: 73 violations + 29 incomplete across 18 routes; dominant rules include `color-contrast-enhanced` (18 route occurrences), `aria-required-attr` (12), `document-title`/`region` (17 each), plus label/button-name/heading-order issues | treat as stale but directionally valuable remediation evidence; refresh in the fix phase |
| 2026-12-04 10:25 UTC | Lighthouse evidence extraction | ✅ high-level census | stored pilot summary dated 2026-11-02 covers only `/system/settings/templates`, mean accessibility score 0.82 with `aria-required-attr`, `button-name`, `heading-order`, `label-content-name-mismatch`, `target-size` failures | authenticated audit coverage exists but is not yet a program-wide gate |
| 2026-12-04 10:25 UTC | user direction — ARIA + semantic color unification | ✅ encoded | user ratified that ARIA remediation and semantic color are one project; color is meaning, and meaning must exist in accessible structure | expand this same plan rather than opening a parallel accessibility plan |

## Status: 🟠 WIP — Plan date: 2026-12-04 10:32 UTC / 11:32 local

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC census of existing color/token/severity docs and empirical ELT examples | ✅ done | 2026-12-04 | evidence above |
| 2 | Encode unified semantic-color + accessibility scope and definitive RED documentation-contract spec in this plan | ✅ done | 2026-12-04 | awaiting approval/PROCEED |
| 3 | TOC prerequisite for doctrine phase: re-read workflow, FE docs rules, UI/FE color docs, and run gitflow audit in every touched repo before edits | ⏳ not done | — | mandatory fresh gate |
| 4 | Write the RED persistent documentation-contract spec first | ⏳ not done | — | canonical location: `primebrick-fe-v3/src/lib/__tests__/docs-color-semantics.test.ts` |
| 5 | Create `primebrick-fe-v3/docs/dev-guide/color-semantics.mdx` and add it to `docs/dev-guide/_order.json` | ⏳ not done | — | doctrine phase: semantic color as accessibility meaning |
| 6 | Surgically cross-link the new doctrine from `ui-stack.mdx`, `ui-patterns.mdx`, and the ELT component doc where relevant | ⏳ not done | — | no wholesale rewrites |
| 7 | GREEN doctrine phase: run the persistent doc-contract spec plus relevant docs/type checks in-session | ⏳ not done | — | required before commit |
| 8 | Prova del 9 doctrine phase: verify the page content as a developer consumer, not merely that tests pass | ⏳ not done | — | exact evidence defined in Part D |
| 9 | Commit+push doctrine phase and update this ledger | ⏳ not done | — | plan remains open for remediation phase |
| 10 | Remediation phase TIC refresh: rerun authenticated axe/Lighthouse audits, classify existing violations by WCAG level/impact/owner component, and produce the full remediation matrix | ⏳ not done | — | uses existing VPAT/Lighthouse assets; no parallel mechanism |
| 11 | Write RED accessibility remediation specs before fixes: ELT sort state (`aria-sort` + info semantics), selection counter computed-color evidence, landmarks/titles/headings/labels/button names/target size/contrast | ⏳ not done | — | must obey `e2e-browser-session.md` + testid convention; headed final specs only |
| 12 | Implement accessibility remediation in vertical slices, enforcing meaning in structure first and color second | ⏳ not done | — | no cosmetic-only fixes |
| 13 | Design and implement check-time accessibility/semantic-color governance with error/warn severity policy | ⏳ not done | — | evolve `check-standards`, ESLint/Svelte a11y, axe/Lighthouse CI as appropriate; user decides tightening thresholds after evidence |
| 14 | Wire VPAT/axe/Lighthouse into CI/build with explicit error-vs-warn policy and refreshed machine-readable reports | ⏳ not done | — | current CI census found no such gate |
| 15 | Remediation GREEN + end-user prova del 9 on the real stack, then ledger/commit/push | ⏳ not done | — | browser/HTTP evidence, headed specs, VPAT artifacts |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Part A — User intent, ratified scope

Create a canonical developer documentation page defining the **non-negotiable design semantics** of Primebrick colors:

- `primary`
- `secondary`
- semantic/semaphoric colors: `destructive`, `warning`, `success`, `info` and adjacent existing tones where relevant (`critical`, `violet`, muted/accent only insofar as needed to avoid ambiguity)

The page must explain correct and incorrect use cases per color. The work is split into two explicitly gated phases:

1. **Doctrine phase** — documentation only: no lint rule, no runtime validator, no check-standards color enforcement, no mass refactoring.
2. **Remediation phase** — after fresh evidence and explicit approval: fix accessibility/semantic violations, introduce check-time governance, and wire the VPAT/axe/Lighthouse pipeline into CI/build with user-ratified error/warn thresholds.

Semantic color and ARIA/WCAG are one project here: color is a meaning channel, never decoration. Any meaning carried by color must also be available in the accessibility tree through text, role, state, name, or structure.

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

### B5. Existing accessibility tooling — strong foundation, not yet a gate

The repository already has meaningful accessibility infrastructure:

- `scripts/axe-audit.mjs` runs axe-core with cumulative WCAG 2.0/2.1/2.2 A/AA/AAA tags plus Section 508 and EN 301 549 (`scripts/axe-audit.mjs:17-21`), writes `public/vpat/vpat-data.json`, and aggregates unique rule ids (`scripts/axe-audit.mjs:179-207`).
- `src/e2e/lighthouse-a11y.spec.ts` is an authenticated Lighthouse pilot: it uses ephemeral E2E actors, passes the session cookie to Lighthouse, attaches to the shared headed Edge session, and writes `public/vpat/lighthouse/*` reports (`lighthouse-a11y.spec.ts:4-23,144-160`).
- Current CI workflows wire check-standards/typecheck/release invariant only; no axe, Lighthouse, or VPAT gate was found.

Important limitation: the axe script currently launches headless Chromium directly, while the repository's browser-session doctrine requires headed evidence for Playwright E2E. The remediation design must reconcile this instead of blindly expanding the current script.

### B6. Stored VPAT/Lighthouse evidence — stale but directionally important

The stored axe artifact is old but gives a useful first remediation map:

- artifact date: 2026-09-27;
- axe version in artifact: 4.12.1; package now carries axe-core 4.14.0;
- 18 routes audited;
- 73 total violations and 29 incomplete;
- dominant repeated rules:
  - `color-contrast-enhanced` — 18 route occurrences;
  - `aria-required-attr` — 12;
  - `document-title` — 17;
  - `region` — 17;
  - plus `landmark-one-main`, `page-has-heading-one`, `color-contrast`, `label`, `aria-input-field-name`, `button-name`, `heading-order`.

The stored Lighthouse pilot is even narrower:

- artifact date: 2026-11-02;
- only `/system/settings/templates` summarized;
- accessibility score `0.82`;
- failing audits include `aria-required-attr`, `button-name`, `heading-order`, `label-content-name-mismatch`, `target-size`.

These artifacts are not current truth and must be refreshed in remediation TIC. They are still enough to prove the problem is systemic, not one isolated ELT header.

### B7. Color anomaly — unresolved contradiction to capture, not guess

Static code says `SelectionCounter` count and eye are already `text-info`; the user reports a clearly visible mismatch. The plan must not dismiss either fact. The remediation RED spec must capture **computed styles** for count, eye button, and icon in the real running app, in both light and dark themes, and compare them with the resolved `--info`/`--primary` token values. If a shade/merge/inheritance bug exists, the spec will expose it empirically; if the issue is hue proximity, the same evidence will prove that instead.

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

## Part F — Remediation phase design (not started by doctrine approval)

The remediation phase is part of this same project but remains gated separately. It must start only after the doctrine page exists and the user explicitly approves remediation execution.

### F1. Fresh empirical audit first

Before any fix:

1. refresh the axe artifact with the current dependency versions and current routes;
2. refresh/expand the authenticated Lighthouse audit;
3. record whether each audited route is truly authenticated and which final URL was audited;
4. classify findings by WCAG level, impact, component owner, and whether the issue is structural, semantic-color, contrast, keyboard, focus, target-size, naming, landmark, or document structure;
5. preserve artifacts under `public/vpat/` as machine-readable evidence, while keeping credentials outside committable paths.

### F2. RED remediation specs before fixes

Final persistent specs only, headed when browser-driven, obeying `e2e-browser-session.md` and the testid convention. Initial high-value spec areas:

- ELT sorted column exposes sort state accessibly (`aria-sort` or the correct table/header equivalent) and uses `info` semantics consistently for text + icon;
- ELT selection counter count, eye CTA, and icon expose the same intended computed semantic color in light and dark themes, resolving the current user-visible anomaly empirically;
- every page has exactly one main landmark, a meaningful document title, coherent heading order, labelled controls, named buttons, sufficient target size, and keyboard-visible focus;
- contrast findings are separated into real contrast defects vs semantic-token misuse;
- nav current-location marker exposes current location in the accessibility tree, not only through color/icon.

### F3. Check-time governance

Use the drift to build enforcement, but evolve existing gates rather than creating a parallel mechanism:

- extend `primebrick-v3-sdk/tools/check-standards.ts` for Primebrick-specific semantic-color/structural patterns that can be checked statically;
- evaluate explicit Svelte ESLint a11y rules already available through `eslint-plugin-svelte` before inventing custom rules;
- evolve `scripts/axe-audit.mjs` and `src/e2e/lighthouse-a11y.spec.ts` into the runtime evidence layer;
- wire the chosen checks into CI/build only after evidence shows signal quality;
- classify findings as errors vs warnings through explicit user-ratified thresholds. Candidate policy to evaluate, not yet ratified: structural exposure failures and missing accessible names are errors; contrast/hue-polish and best-practice items may start as warnings with a burn-down deadline.

### F4. Remediation ordering

1. structural meaning first: landmarks, titles, headings, labels, names, roles, states, keyboard/focus;
2. semantic-color corrections second: sorted state, current location, selection information, severity chrome;
3. contrast/token corrections third;
4. target-size and interaction ergonomics;
5. CI tightening and VPAT publication hardening.

## Part G — Explicit non-goals by phase

Doctrine phase non-goals:

- no changes to component colors;
- no token value redesign;
- no lint/check-standards enforcement;
- no ARIA implementation fixes;
- no nav implementation work;
- no user-guide creation.

Remediation phase non-goals unless separately ratified:

- no claim of full WCAG AAA conformance from axe/Lighthouse alone — automated tools cover only part of WCAG;
- no cosmetic-only color swaps without accessible-structure evidence;
- no parallel accessibility framework or duplicate VPAT pipeline;
- no headless E2E carve-out.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
