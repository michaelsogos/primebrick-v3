# Lucide upstream remediation — empirical guidelines, rejected PR recovery, resubmission strategy

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line/URL section).
3. State of the world = VERIFICATION LEDGER, never memory.
4. Execute only declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly.
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line`, URL section, API evidence, or command output.

## DOC RECEIPTS (fill before acting)
| doc:line / evidence | what it says | how it applies |
|---|---|---|
| upstream `.github/pull_request_template.md` @ `2f44fd7c` | current template has Description, Icon preview markers, Icon use cases, Icon details, one guide-reading checkbox | every resubmission body must use this exact current structure |
| https://lucide.dev/contribute/icons/eligibility#excluded-contributions | no brands, hate/religion/war/political/sexual imagery, unclear copied designs, duplicates/near-identical decorative variations | every icon needs meaningful visual distinction and collision check including Lab |
| https://lucide.dev/contribute/icons/specification#requirement-levels | must/must-not are required; should/should-not flex only for a better icon; exceptions intentional | design review must separate hard violations from defensible visual exceptions |
| https://lucide.dev/contribute/icons/specification#pixel-alignment | coordinates should align where possible; off-grid may be used only for balance/recognition/smooth curvature; visual quality wins conflicts | `.5`/`1.732` are not automatically compliant; each needs visual justification |
| https://lucide.dev/contribute/icons/specification#spacing | distinct elements must have ≥2px visual separation; gaps must not be smaller; no abrupt terminations at visual continuations | density/overlap must be measured, not assumed |
| https://lucide.dev/contribute/icons/code-conventions#allowed-elements | only path/line/polygon/polyline/circle/ellipse/rect with simple geometry attrs; no transforms/fills/filters/explicit strokes/use | remediated SVGs must stay simple |
| https://lucide.dev/contribute/icons/code-conventions#validation | run `lint:icons`, `lint:svg:icons`, `lint:json:icons`, `lint:icons:all`; optimize to 3 decimal places | upstream validation environment is mandatory before resubmission |
| upstream `docs/contribute/icons/metadata-conventions/index.md:L50-L58` | if based on existing icons, add all contributors from all base icons | prior metadata under-credited base-icon contributors |
| upstream metadata index `L60-L82` + use-case guide `L14-L141` | use cases are concise interface-perspective `-ing` phrases, no punctuation, implementation details, PR refs, or name restatement | prior metadata use-cases are non-compliant noun/product phrases |
| upstream metadata index `L87-L105` + tag guide `L16-L131` | lowercase, short/relevant tags; never repeat icon-name parts; no generic/noise tags; use existing vocabulary | prior tags repeat name parts or duplicate inherited terms |
| upstream metadata index `L138-L167` | `$extends` means “is a” base icon; target must exist; inherited values must not repeat; `$group` encodes variant meaning | `$extends:table-dictionary` impossible until singular merges; duplicate inherited tags must be removed |
| upstream naming conventions `L227-L238` | depict what you see, group-variant order, modifiers after element | `list-dictionary` was explicitly called non-compliant; every name needs shape-first re-review |
| upstream `CONTRIBUTING.md:L14-L19` | document PR, target main, include only related work | one tightly scoped PR per icon/family; no unrelated commits |
| upstream `CONTRIBUTING.md:L49-L54` | multiple unrelated icons must be separate PRs | do not batch trash/table/list/sequence/tables in one PR |
| maintainer API comments 2026-11-22 | #5269 missing template + off-grid path; #5270 missing template + non-compliant name/design; #5271 missing template + design violations | direct empirical rejection evidence outranks our assumptions |
| upstream PR #5258 | template simplification merged 2026-11-24, after our closures | old closures used old template; current resubmissions must not copy either old custom body or stale local file |

## VERIFICATION LEDGER (source of truth)
| ts | command/evidence | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-06 13:12 UTC | GitHub API PR state check | ⚠️ anomaly confirmed | #5269/#5270/#5271 closed unmerged; #5215 still open | forensic remediation plan |
| 2026-12-06 13:13 UTC | maintainer issue-comments API | ✅ direct cause | quoted rejection reasons recorded above | audit each icon against current rules |
| 2026-12-06 13:18 UTC | webFetch official eligibility/specification/SVG conventions | ✅ current web evidence | current docs captured directly from lucide.dev | extract compliance matrix |
| 2026-12-06 13:22 UTC | `upstream/main` object inspection @ `2f44fd7c` | ✅ current template discovery | current template differs from stale working-tree template; PR #5258 merged after our closures | never trust fork working branch for templates |
| 2026-12-06 13:25 UTC | payload metadata audit | ✅ violations found | use-cases noun phrases; tags repeat/inherit duplicates; contributors omit base-icon contributors | per-icon remediation matrix |

> This is a **super-TIC forensic/remediation plan**. No upstream resubmission,
> no geometry rewrite, and no PR reopening/pushing before the empirical matrix
> is complete and the user approves each visible glyph change.

## Status: 🟠 WIP — Plan date: 2026-12-06 13:35 UTC / 14:35 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Super-TIC evidence pass: current official docs, current PR template, maintainer rejection comments, template-change timeline | ✅ done | 2026-12-06 | initial empirical memory captured in Part A |
| 2 | Build a clean upstream validation workspace from current `upstream/main` and verify all documented lint/check commands actually run locally | ⏳ not done | — | fork clone currently has no `node_modules`; do not assume scripts pass |
| 3 | Precedent census: plural constructions, table/list/sequence-like glyphs, off-grid exceptions, metadata contributor inheritance, Lab collisions | ⏳ partial | — | preliminary files/folders/table metadata evidence captured; exhaustive census still missing |
| 4 | Per-icon forensic matrix for #5215/#5269/#5270/#5271 + `tables-dictionary`: name, geometry, spacing, density, template, use-cases, tags, categories, contributors | ⏳ not done | — | must distinguish certain violation vs defensible exception vs compliant |
| 5 | Design remediation variants only after matrix; browser preview at user sizes; explicit user approval for every changed glyph | ⏳ not done | — | any icon change requires user review before push — hard gate |
| 6 | RED/update local persistent specs before changing any local registry geometry | ⏳ not done | — | ui specs first; no FE/nav chain unless separately requested |
| 7 | Implement approved local geometry/metadata corrections and run GREEN ui verification + visual proof | ⏳ not done | — | local and upstream payloads must match exactly |
| 8 | Resubmit upstream PRs one scoped icon/family at a time using current template, correct metadata, validated lint output, alternative designs where useful | ⏳ deferred | — | starts only after tasks 2–7 and explicit user approval |
| 9 | Update `CONTRIBUTIONS.md`, payload mirrors, this plan and the older icon plans; commit+push bookkeeping | ⏳ not done | — | rehome residual review-outcome drift from older plans |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Part A — Empirical memory (do not relearn by trial-and-error)

### A.1 Direct rejection evidence

- `#5269 table-dictionary` — closed unmerged. Maintainer: “Closing due to missing PR template, non-compliant design (off-grid path).”
- `#5270 list-dictionary` — closed unmerged. Maintainer: “Closing due to missing PR template, non-compliant name and design.”
- `#5271 sequence-numeric-right` — closed unmerged. Maintainer: “Closing since the PR template is missing. Sidenote: the design does feature some design guideline violations, please fix these before resubmitting.”
- `#5215 trash-arrow-up` — still open, no human review yet. It must be proactively audited before maintainer review; do not assume it is safe.

### A.2 Template timeline — the cause of “missing template”

Our PR bodies used custom `## What / ## Why / ## Design notes` sections. They did not follow even the old template. Additionally, upstream simplified/changed the template in PR #5258, merged 2026-11-24 — after our closures. The **current** template at `upstream/main 2f44fd7c` requires:

1. `## Description`
2. `## Icon preview` with the two marker lines preserved
3. `## Icon use cases` — for each icon, at least two real-life use cases; “it's a car icon” explicitly rejected
4. `## Icon details` — alternative designs, created by, based on, inspired by
5. `## Before submitting` — one checkbox confirming the applicable guides and existing-PR search

Never copy the stale template from the fork working tree unless the branch is freshly created from `upstream/main`.

### A.3 Hard rules vs judgment rules

Hard `must` rules relevant to our icons:

- 24×24 square canvas; strokes at least 1px from canvas edge.
- stroke width exactly 2; round joins/caps; centered strokes.
- distinct elements must have at least 2px visual separation; gaps must not be smaller.
- no transforms, fills, filters, explicit stroke colors, or `<use>`.
- metadata file required beside SVG; schema-valid.

Judgment `should` rules where maintainers still reject unjustified violations:

- pixel-grid alignment. Off-grid is allowed only when required for visual balance, recognizable geometry, or smooth curvature. “Many legacy icons contain .5” is not a justification. `table-dictionary` x=10.5 was empirically rejected.
- density/visual weight/optical centering. A plural table with two grids can easily become too dense; simplification is mandatory.
- shared geometry. Variants should preserve base geometry where possible, but geometry may change when needed to satisfy higher-priority rules.
- no abrupt termination where an element visually continues. The `files/folders` `1.732` partial arc is a legacy precedent, not automatic approval for new submissions.

### A.4 Metadata violations already visible in our old payloads

`table-dictionary` / `list-dictionary` old use-cases:

- “Dictionary and vocabulary pages listing code/label or key/value rows”
- “Reference data, lookup table and taxonomy management”

Problems: noun phrases/product areas, not interface-perspective `-ing` phrases; first repeats dictionary semantics rather than explaining usage; punctuation/style not aligned to current guide.

`sequence-numeric-right` old use-cases likewise mention “entities” and product implementation rather than interface function.

Tag problems:

- `list-dictionary` includes literal `list`, repeating an icon-name part — explicitly prohibited.
- `sequence-numeric-right` includes `sequence`/`right`, likely repeating name parts; `$group:direction-right` already encodes direction semantics.
- `$extends:table-properties` already inherits `dictionary` through that chain; repeating `dictionary` literally can violate no-duplicate-after-resolution.
- `$extends:` targets must exist upstream at submission time. `tables-dictionary` cannot extend `table-dictionary` while the singular is unmerged/rejected.

Contributor rule discovered late: when creating an icon based on existing Lucide icons, metadata must add **all contributors from all base icons**. Examples: `file-plus` manually carries the `file` contributors. Our payloads list only `michaelsogos`; this is non-compliant if based on `table`, `table-properties`, `layout-arrow-right`, etc.

### A.5 Useful upstream metadata facts already verified

- `table` contributors: `colebemis`, `zenoamaro`, `ericfennis`, `csandman`, `mittalyashu`; tags spreadsheet/grid/csv/xls/xlsx/excel; categories text/files.
- `table-properties` contributor: `danielbayley`; tags extend table + property list/plist/dictionary/object/hash; categories extend table + development.
- `files` tags: multiple/copy/documents; plural semantics belong in tags, not by duplicating the word in name.
- `folders` tags: multiple/copy/directories.
- groups currently include `digit` and `direction-right`; therefore literal redundant direction/digit terms must be avoided.

### A.6 Naming risk register

- `list-dictionary` is empirically non-compliant per maintainer. Do not resubmit under that name without a documented shape-first argument or rename.
- `table-dictionary` was not explicitly rejected for naming, but `dictionary` is semantic rather than a visible shape distinction; re-review is mandatory.
- `tables-dictionary` inherits the same risk and additionally depends on a singular that upstream has not accepted. It must not be submitted until the singular family strategy is decided.
- `sequence-numeric-right` was not explicitly rejected for naming, but “sequence” may be abstract; numerals are allowed only because depicted. Re-review required.

## Part B — Forensic matrix to complete before design

For each icon produce one row with explicit evidence:

| icon | current status | name verdict | pixel/grid verdict | spacing/density verdict | metadata verdict | template verdict | proposed remediation |
|---|---|---|---|---|---|---|---|
| trash-arrow-up | open #5215 | TBD | TBD | TBD | TBD | old custom body risk | TBD |
| table-dictionary | closed #5269 | TBD | known rejected off-grid | TBD | non-compliant use-cases/contributors | missing | TBD |
| list-dictionary | closed #5270 | known rejected | TBD | TBD | non-compliant tags/use-cases/contributors | missing | TBD |
| sequence-numeric-right | closed #5271 | TBD | TBD | TBD | non-compliant use-cases/possible redundant tags | missing | TBD |
| tables-dictionary | local only | depends on family strategy | `.5` + `1.732` risk | density risk | depends on singular | not submitted | defer |

Every verdict must cite either a rule, an upstream precedent, a lint result, or a maintainer comment. “Looks fine” is not evidence.

## Part C — Likely remediation lanes (not decisions yet)

1. **Geometry-first lane** — redesign table/dictionary glyphs on integer pixel geometry where visually possible. Any redesign requires preview + explicit user approval.
2. **Justified-exception lane** — keep an off-grid coordinate only if it is demonstrably required for recognition/visual balance and explain that in Icon details. Do not use this lane by default after #5269.
3. **Rename lane** — required for `list-dictionary` unless overwhelming shape-based evidence supports it. Candidates must be derived only after precedent census.
4. **Template/metadata lane** — mandatory for every resubmission regardless of geometry: current template, two+ real use cases in PR body, correct contributors, concise `-ing` use-cases or empty metadata only if consistent with upstream practice, non-duplicating tags.
5. **Validation lane** — install fork deps and run documented validators before any branch push. Capture outputs in ledger.

## Part D — Open questions that must not be guessed

1. Should upstream family naming stay `*-dictionary` at all, or move to a shape-visible name? Needs precedent census and probably user decision.
2. Can `table-dictionary` be redesigned integer-grid without losing the narrow/wide dict read? Requires visual variants.
3. Should plural `tables-dictionary` be submitted only after singular acceptance, or as an independent plural construction? Depends on upstream dependency strategy.
4. Should we use a Lucide icon-design Discussion/request to validate names/designs before PRs? This may prevent another close loop; user decides after matrix.
5. What exactly counts as “alternative designs” worth attaching? Likely 1–2 rejected variants per icon, but user decides.

## Part E — Immediate next action

Continue super-TIC only: prepare the validation workspace and exhaustive precedent census. Do not edit any icon source, do not open/resubmit PRs, do not change local approved `tables-dictionary` geometry.
