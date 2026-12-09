# Lucide upstream contributions — tracking registry

Source of truth for Primebrick-authored icons submitted to
[lucide-icons/lucide](https://github.com/lucide-icons/lucide).

**How to check status**: invoke the `lucide-icons-watch` skill
(`D:\git\primebrick\.devin\skills\lucide-icons-watch\SKILL.md`) — trigger
phrase e.g. *"verifica le nostre icone inviate a lucide"*. The skill queries
the GitHub API with the cached `michaelsogos` credential, interprets the
state and updates this file.

## Submissions

| Icon | PR | Submitted | Author | Status | Last check | Notes |
|------|----|-----------|--------|--------|------------|-------|
| `trash-arrow-up` | [#5215](https://github.com/lucide-icons/lucide/pull/5215) | 2026-11-14 | michaelsogos | 🟡 open | 2026-12-09 | maintainer ALT-1 adopted and pushed `8c2b026c`; upstream lint-canonical serialization; maintainer thanked in comment `7566483156`; slice-4 metadata curation pushed `7aa06a45` (+tag retrieve) with inline thread reply |
| `table-dictionary` | [#5269](https://github.com/lucide-icons/lucide/pull/5269) | 2026-11-20 | michaelsogos | 🔴 closed-unmerged | 2026-12-09 | closed by karsa-mistmere: missing PR template, off-grid path (x10.5) — superseded by #5390 |
| `table-dictionary` | [#5390](https://github.com/lucide-icons/lucide/pull/5390) | 2026-12-09 | michaelsogos | 🟡 open | 2026-12-09 | maintainer studio proposal adopted and pushed `0c409a50` (divider x9); maintainer thanked in comment `7566483550`; slice-4 metadata curation pushed `879db8ae` (+tags glossary, lexicon, mapping) with inline thread reply |
| `tables-dictionary` | [#5391](https://github.com/lucide-icons/lucide/pull/5391) | 2026-12-06 | michaelsogos | 🟡 open | 2026-12-09 | re-derived from corrected singular and pushed `1e1a3400`: exact 1/3 proportional scale, divider x12, canonical 1.732 occlusion arc; update noted in comment `7566483926`; slice-4 metadata curation pushed `e815e094` (+tags taxonomy, glossary) with inline thread reply |
| `list-dictionary` | [#5270](https://github.com/lucide-icons/lucide/pull/5270) | 2026-11-20 | michaelsogos | 🔴 closed-unmerged | 2026-12-06 | closed by karsa-mistmere: missing template, non-compliant name AND design — design fixed as L1 (4u centerline gaps = 2px visual); resubmission pending name decision |
| `sequence-numeric-right` | [#5271](https://github.com/lucide-icons/lucide/pull/5271) | 2026-11-21 | michaelsogos | 🔴 closed-unmerged | 2026-12-06 | closed by karsa-mistmere: missing template + design guideline violations — superseded by #5392 |
| `sequence-numeric-right` | [#5392](https://github.com/lucide-icons/lucide/pull/5392) | 2026-12-06 | michaelsogos | 🟡 open | 2026-12-06 | resubmission: exact optimizer-required path rewrites (geometry unchanged per user choice S-opt), compliant metadata, full current template; geometry no-change ratified at visual gate 2026-12-09 (slice 3); slice-4 metadata curation pushed `3ae1476f` (+tags numbering, enumeration, indexing) with inline thread replies on both bot threads |
| `list-key-value` | [#5393](https://github.com/lucide-icons/lucide/pull/5393) | 2026-12-06 | michaelsogos | ⚫ closed-deprecated | 2026-12-06 | withdrawn same day: user deprecated the detached-rows concept — `table-dictionary` wins; icon removed from @primebrick/ui registry/docs/tests and fe-v3 wiring test; fork branch deleted |
| `folder-box` | [#5400](https://github.com/lucide-icons/lucide/pull/5400) | 2026-12-07 | michaelsogos | 🟡 open | 2026-12-07 | bottom-right composite: folder + unscaled scan-box cube translated (+5,+4.5); upstream optimizer serialization applied before submission; targeted SVG/JSON/prettier/cspell/checkIcons gates green locally; PR title/icon-preview/triage checks green at creation; slice-4 metadata curation pushed `030468cd` (+tags isometric, cad, blueprint) with inline thread reply |

## Local assets

- **Fork**: https://github.com/michaelsogos/lucide
- **Clone**: `primebrick-workspace/temp/lucide-fork` — gitignored scratch
  (re-clone if missing; the pushed branch `feat/trash-arrow-up` lives on the
  remote fork regardless)
- **Metadata mirrors + spec**: `lucide-contrib/metadata/*.json` committed exact bytes on the PR branches after slice-4 curation; `lucide-contrib/metadata-spec.mjs` + `metadata-targets.mjs` pin the curated targets (run against the validation workspace)
- **PR payloads**: `primebrick-workspace/temp/lucide-pr/` — the exact
  `*.svg` + `.json` + PR bodies submitted (`trash-arrow-up`, `table-dictionary`,
  `tables-dictionary`, `sequence-numeric-right`, `folder-box`)
- **In-repo mirror**: `TRASH_ARROW_UP_NODES` + `TABLE_DICTIONARY_NODES` +
  `TABLES_DICTIONARY_NODES` + `SEQUENCE_NUMERIC_RIGHT_NODES` +
  `FOLDER_BOX_NODES` in
  `primebrick-v3-ui/src/lib/icons/custom-icons.ts` (`CUSTOM_ICONS` registry,
  resolved by `DynamicIcon` — this IS the fallback until upstream ships).
  `table-dictionary` is also the `dict` kind default in
  `@primebrick/core` `DEFAULT_ROUTE_ICONS` (BE discovery emits it for
  icon-less dict routes; nav leaves inherit via the census map)

## Check cadence

- **Real-time signal is GitHub itself** — the PR author (`michaelsogos`) is
  auto-subscribed to the thread; every comment/review/merge reaches his
  notifications. No polling needed for events.
- **Skill check cadence: ~weekly digest** (maintainer icon reviews run in
  batches — 1–4 weeks is a normal wait). Daily checks are noise.
- **On any change-request notification**: run the skill immediately —
  maintainers cool off if a requested change sits unanswered for weeks.
- **Before bumping `@lucide/svelte`**: run the skill — a merge may have
  shipped the glyph upstream.

## Status lifecycle

`open` → maintainer review → **merged** / **changes-requested** /
**closed-rejected**.

- **Merged ≠ shipped**: the glyph lands in `@lucide/svelte` only at the next
  lucide release. When we bump past the version carrying it, the
  no-collision test in `primebrick-v3-ui/test/custom-icons.test.ts` fails by
  design → drop the `CUSTOM_ICONS` entry and the glob resolves upstream
  identically.
- **Changes requested**: summarize maintainer asks, fix in the fork clone,
  push to the same branch (PR updates automatically).
- **Rejected**: keep the `CUSTOM_ICONS` entry — it is our permanent
  fallback; optionally revisit with a different design/name later.

## History

| Date | Event |
|------|-------|
| 2026-11-14 | `trash-arrow-up` designed (variant C: 8u baseline gap, canonical chevron, shaft on baseline), shipped in `CUSTOM_ICONS`, PR #5215 opened |
| 2026-11-20 | `table-dictionary` designed (x=10.5 split, half-pixel user-approved), shipped in `CUSTOM_ICONS` + wired as `dict` kind default (`@primebrick/core`), PR #5269 opened |
| 2026-11-20 | `list-dictionary` designed (detached rows POC → approved variant B3), shipped in `CUSTOM_ICONS`, PR #5270 opened |
| 2026-11-21 | `sequence-numeric-right` designed (~25 variants explored; thin stroke-1.5 draft rejected for upstream eligibility → approved uniform stroke-2 W3), shipped in `CUSTOM_ICONS`, PR #5271 opened |
| 2026-12-07 | `folder-box` designed bottom-right after centered variants failed legibility; BR100S selected spec-driven (unscaled scan-box cube + interrupted folder); shipped in `CUSTOM_ICONS`; upstream optimizer serialization synchronized; PR #5400 opened |
