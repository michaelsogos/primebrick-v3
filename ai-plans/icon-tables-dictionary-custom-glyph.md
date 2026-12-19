# Custom `tables-dictionary` icon (plural glyph) + Lucide contribution

> ⚠️ **SUPERSEDED 2026-12-09 by `lucide-contrib-upstream-remediation.md`** — historical reference only. The geometry and metadata decisions in this plan are OBSOLETE (up-arrow trash, x10.5/x13.667 dividers, pre-canonical serialization). Ratified current state lives in the remediation plan ledger: ALT-1 trash canonical, x9 table, x12 tables, curated metadata. Do not read this file for current truth.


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
| `primebrick-v3-ui/docs/ai/workflow.md:35-61` | doc pass before TIC/TOC; docs are the contract | governing docs read before design/planning |
| `primebrick-v3-ui/docs/ai/workflow.md:127-140` | tests are final persistent deliverables from the first write | RED specs land in canonical test files, never scratch probes |
| `primebrick-v3-ui/docs/ai/workflow.md:154-168` | governed work needs this plan as ledger before execution | this file is created before source edits |
| `primebrick-v3-ui/docs/ai/commit-verification.md:8-30` | commit every modification turn; typecheck plus runtime verification; plan before commit | GREEN specs + browser proof precede commits/pushes |
| `primebrick-v3-ui/docs/gitflow.md:5-9` | every commit is pushed immediately | each repo commit is pushed in the same turn |
| `primebrick-v3-ui/docs/gitflow.md:33-49` | audit work branches; anomalies stop | audits already run: ui clean on develop; fe on `feature/nav-virtual-groups-red-specs` |
| `primebrick-v3-ui/docs/gitflow.md:70-89` | never work on develop; ask before a second feature branch | ui needs a new feature branch; fe already has exactly one open branch and receives only its test change there |
| `primebrick-v3-ui/docs/dev-server.md:67-84` | ui has no dev server; dist is full-build artifact; docs extraction drift is part of diff | ui verification runs check/test/build; generated drift is inspected, never discarded silently |
| `primebrick-fe-v3/docs/ai/dev-server.md:157-177` | FE dev aliases ui/core source through Vite HMR | browser proof can exercise the new ui source on the real FE dev stack without a dist rebuild in the hot path |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:25-38` | first E2E probe is the final persistent spec | the browser proof is written once as a persistent spec |
| `lucide/docs/contribute/icons/naming-conventions.md:80-110` | names describe what is depicted; related icons use `<group>-<variant>` | the depicted objects are plural tables; qualifier `dictionary` stays after the group |
| `lucide/docs/contribute/icons/naming-conventions.md:199-238` | modifiers follow the element they describe | `tables` is the pluralized element/group, `dictionary` the modifier → `tables-dictionary` |
| `lucide/docs/contribute/icons/specification.md:20-31` | 24×24 canvas, safe padding, 2px round strokes | authored geometry obeys upstream hard rules |
| `lucide/docs/contribute/icons/specification.md:42-49` | distinct elements need ≥2px visual separation | offset 5 leaves a compliant visible separation between front/back strokes |
| `lucide/docs/contribute/icons/specification.md:76-89` | prefer pixel grid; variants preserve/shared geometry | front table remains a 15×15 scaled dict table; plural rear silhouette follows `files`/`folders` geometry |
| `lucide/icons/files.svg:12-14` + `lucide/icons/folders.svg:12-13` | plural construction = detailed top-right primary + partial bottom-left rear outline | geometry B copies that construction rather than inventing a new overlap language |
| `primebrick-v3-ui/docs/dev-guide/special-icons.mdx:833-835` | authored glyphs live in `CUSTOM_ICONS`, are contribution payloads, and resolve before the lucide glob | implementation registers the exact node tuple there |
| `primebrick-workspace/lucide-contrib/CONTRIBUTIONS.md:21-35` | fork clone, PR payload mirror, and in-repo `CUSTOM_ICONS` fallback are the contribution assets | upstream PR payload and registry tracking must be updated |
| `primebrick-workspace/lucide-contrib/CONTRIBUTIONS.md:49-62` | merged/changed/rejected lifecycle; custom entry remains fallback until upstream ships | new PR is tracked as open; no upstream collision expectation is changed |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:102-118` | update task table every session; commit plan changes; edit plan files with file-edit tools | ledger/table updated before workspace commit using edit tools |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-06 12:40 UTC | lucide naming/spec docs + plural inventory + upstream collision check | ✅ | `tables-dictionary`, `table-dictionaries`, `tables` absent on `upstream/main` `2f44fd7c`; plural precedents `messages-square`, `users-round`, `files`, `folders` verified | write plan |
| 2026-12-06 12:47 UTC | temp browser preview `temp/tables-dictionary-preview.html` | ✅ user decision | user picked geometry **B — 15×15 front / offset 5**; scope decision: **icon only — no nav/default wiring** | write RED specs |
| 2026-12-06 12:54 UTC | gitflow audits | ✅ | ui clean on `develop`; fe clean on `feature/nav-virtual-groups-red-specs`; workspace on same branch | branch ui before first source edit |
| 2026-12-06 12:58 UTC | user scope correction | ✅ binding | icon is indeed for plural `enumerators` semantics, but execution stops at ui census + icon docs + upstream PR; fe/core/be/us/nav chain explicitly out of scope | write ui-only RED spec |
| 2026-12-06 13:00 UTC | `pnpm exec vitest run test/custom-icons.test.ts` | ✅ RED as designed | `tables-dictionary` spec fails: `TABLES_DICTIONARY_NODES` undefined; 2 failed / 10 passed | implement exact tuple in ui registry |
| 2026-12-06 13:01 UTC | `pnpm exec vitest run test/custom-icons.test.ts` | ✅ GREEN | 12/12 passed; spec documents canonical upstream `1.732` occlusion arc as the sole non-half-grid constant | visual review gate |
| 2026-12-06 13:07 UTC | user visual review `http://127.0.0.1:8321/` | ✅ approved | user explicitly approved final `h11` geometry after comparing old `h10` vs corrected `h11` | complete ui verification + upstream contribution |
| 2026-12-06 13:08 UTC | ui verification | ✅ GREEN | `pnpm check` 0 errors/0 warnings; `pnpm test` 12 files / 120 tests passed; `pnpm build` completed (`src/lib -> dist`) | browser proof + commit ui |
| 2026-12-06 13:09 UTC | headed browser proof `http://127.0.0.1:8321/` | ✅ | final glyph visually inspected at 16/20/24/32/48/96px in dark+light; screenshot inspected in-session; plural stack remains legible at small sizes | upstream preflight |
| 2026-12-06 13:12 UTC | upstream preflight via GitHub API | ⚠️ anomaly | #5269/#5270/#5271 are closed unmerged; maintainer cites missing PR template and design/name guideline violations (`off-grid path` on #5269) | STOP — user decision required |
| 2026-12-06 13:16 UTC | user pivot | ✅ binding | first remediate the existing rejected Lucide PRs; save empirical upstream-guideline evidence in a dedicated super-TIC plan; only afterwards finalize `tables-dictionary` and resubmit upstream | commit approved local ui census, then create remediation plan |
| 2026-12-06 13:31 UTC | ui commit+push | ✅ | `a38e8a2 feat(icons): tables-dictionary custom glyph` pushed to `feature/tables-dictionary-icon`; fe/core/be/us untouched | super-TIC remediation plan |

> Standalone plan. Companion to `icon-table-dictionary-custom-glyph.md`.
> Scope is deliberately narrow: author the plural custom glyph, census it in
> `@primebrick/ui` and its icon docs, prove its visible rendering, and submit
> it upstream. The glyph is intended for the future plural `enumerators`
> meaning, but **this plan stops at the ui census**: no FE chain, no nav
> wiring, no default icon change, no `enumerators` product change — explicit
> user correction 2026-12-06.

## Status: 🟠 WIP — Plan date: 2026-12-06 12:54 UTC / 13:54 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC: doc pass, Lucide plural-naming census, upstream collision check, geometry preview, user decisions | ✅ done | 2026-12-06 | name `tables-dictionary`; geometry B; scope icon-only |
| 2 | Create ui feature branch before first source edit | ✅ done | 2026-12-06 | `feature/tables-dictionary-icon` created from clean `develop` and published |
| 3 | RED spec: pin exact authored geometry in `primebrick-v3-ui/test/custom-icons.test.ts` before implementation | ✅ done | 2026-12-06 | RED captured before implementation: `TABLES_DICTIONARY_NODES` undefined, 2 failed / 10 passed |
| 4 | Implement `TABLES_DICTIONARY_NODES` + `CUSTOM_ICONS['tables-dictionary']` in ui | ✅ done | 2026-12-06 | exact user-approved `h11` tuple; ui census stops here — no FE/nav/default chain |
| 5 | Update the icon documentation surfaces in ui (`special-icons.mdx` visual gallery + conventions/census text as applicable) | ✅ done | 2026-12-06 | dictionary-family gallery entries added; coordinate wording corrected to grid-conformant/upstream-arc reality |
| 6 | GREEN: run ui geometry/registry spec, typecheck/standards/build relevant to ui | ✅ done | 2026-12-06 | targeted spec 12/12; `pnpm check` clean; `pnpm test` 120/120; `pnpm build` green |
| 7 | Prova del 9 end-user: visible browser render of the authored svg at user sizes, screenshot evidence | ✅ done | 2026-12-06 | final glyph inspected in headed browser at 16/20/24/32/48/96px, dark+light; user approved `h11` |
| 8 | Upstream contribution: fresh `feat/tables-dictionary` branch from current `upstream/main`, add `icons/tables-dictionary.{svg,json}`, validate as far as local tooling permits, push fork branch, open PR | ⏳ deferred | — | user pivot 2026-12-06: first remediate rejected upstream PRs and build empirical guideline memory in a dedicated super-TIC plan |
| 9 | Bookkeeping: mirror exact PR payload in `temp/lucide-pr/`, update `lucide-contrib/CONTRIBUTIONS.md`, update this ledger/table, commit+push every touched repo | ⏳ partial | — | ui commit/push now; upstream payload/registry row deferred with task 8; **fe untouched** |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Naming verdict (TIC evidence)

`tables-dictionary` is correct.

- Lucide names describe what is depicted, not the use case (`naming-conventions.md:80-104`).
- Related icons keep `<group>-<variant>` order (`naming-conventions.md:106-110`).
- Plural first-element precedents exist exactly where the depicted subject is plural: `message-square` → `messages-square`, `user-round` → `users-round`; plural standalone examples include `files`, `folders`, `images`, `mails`.
- This glyph depicts multiple dictionary tables, so the plural belongs on the depicted/group element `table` → `tables`; `dictionary` remains the qualifier.
- `table-dictionaries` would mean multiple dictionary entities as an abstract concept and would break the established group-first shape vocabulary.
- Collision check on current `upstream/main` (`2f44fd7c`): no `tables-dictionary`, no `table-dictionaries`, no `tables`.

## Part B — Definitive geometry (user-approved B, corrected construction)

Front detailed table: 15×15 at x7/y2 — three equal 5-unit row bands and the dict split preserved approximately at 6.5/8.5 (43/57). Rear table: same 15×15 size offset bottom-left by 5/5, drawn only as the partial outer silhouette exactly in the `files`/`folders` plural language. The preview prototype accidentally used `h10` in the rear bottom segment; the canonical construction below uses `h11`, because x5→x16 is the straight bottom segment of a 15-wide rect whose right edge is x18. This is not a design change: it makes the rear table the same size as the front one.

```json
["path",{"d":"M13.5 2v15"}],
["rect",{"width":"15","height":"15","x":"7","y":"2","rx":"2"}],
["path",{"d":"M7 7h15"}],
["path",{"d":"M7 12h15"}],
["path",{"d":"M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 1.732-1"}]
```

Why these coordinates:

- outer span x2→22, y2→22 → visually centered, 2px nominal padding;
- front rect x7→22/y2→17 → largest readable square table compatible with the plural offset;
- rear rect x3→18/y7→22 → 5-unit down-left offset, the same visual family as `files`, `folders`, `images`, `mails`;
- x13.5 divider → 6.5u narrow code column / 8.5u wide label column ≈ 43/57, preserving `table-dictionary`'s 42/58 anatomy as closely as the 15u width allows;
- y7/y12 row lines → 5/5/5 row bands;
- `.5` only where needed, already sanctioned by `table-dictionary` and hundreds of upstream glyphs;
- `1.732` appears once in the rear silhouette because it is the canonical partial-occlusion arc used by upstream `files`/`folders` (a √3 approximation), not ordinary coordinate drift.

## Part C — RED specs to write before implementation

### C.1 ui persistent geometry spec

Extend `primebrick-v3-ui/test/custom-icons.test.ts` imports and add `describe('tables-dictionary authored geometry')` asserting the exact tuple in Part B plus half-unit-grid compliance. Initial run must fail RED because `TABLES_DICTIONARY_NODES` is not exported.

### C.2 visible rendering proof

After the persistent unit spec is green, prove the end-user artifact visually: render the exact authored svg geometry in a browser at 16/20/24/32/48px and capture screenshot/DOM evidence. This is a proof of the icon asset itself, not a product-integration test; it does not cross into fe-v3 or nav wiring.

## Part D — Implementation boundaries

IN scope:

1. `primebrick-v3-ui/src/lib/icons/custom-icons.ts` — export `TABLES_DICTIONARY_NODES`, register `'tables-dictionary'`.
2. `primebrick-v3-ui/test/custom-icons.test.ts` — persistent geometry/census spec.
3. `primebrick-v3-ui/docs/dev-guide/special-icons.mdx` — custom-icons gallery entry and any applicable census/convention text in that same icon doc.
4. lucide fork `icons/tables-dictionary.svg` + `.json`, branch/PR/payload mirror/tracking.

OUT of scope (explicit user decision/correction):

- **no fe-v3 edits at all**;
- no `enumerators` icon wiring;
- no core `DEFAULT_ROUTE_ICONS` change;
- no BE/US nav declaration change;
- no product default/iconography change beyond availability of the custom glyph in ui.

## Part E — Upstream metadata draft

```json
{
  "$schema": "../icon.schema.json",
  "contributors": ["michaelsogos"],
  "use-cases": [
    "Representing multiple dictionary or vocabulary tables",
    "Grouping lookup-table, reference-data and taxonomy management surfaces"
  ],
  "tags": [
    "$extends:table-properties",
    "lookup",
    "key-value",
    "vocabulary",
    "lexicon",
    "taxonomy",
    "multiple",
    "copy",
    "collection"
  ],
  "categories": ["$extends:table", "layout"]
}
```

Rationale: `$extends:table-properties` already contributes dictionary/object/hash/property-list semantics; plural tags mirror the established `multiple`/`copy` vocabulary used by `files`, `folders`, `images`, `mails`, `sticky-notes`, and `messages-square`.

## Part F — Acceptance criteria

1. RED evidence exists before implementation for the persistent ui spec.
2. `CUSTOM_ICONS['tables-dictionary']` returns exactly the Part B tuple; the no-collision registry spec remains green.
3. The ui icon docs census shows the new glyph at multiple user sizes in `special-icons.mdx`.
4. Browser proof shows the visible authored glyph at user sizes; screenshot evidence is referenced in the ledger.
5. Upstream PR opened from `michaelsogos:feat/tables-dictionary` against `lucide-icons/lucide:main`; exact svg/json/body mirrored in `primebrick-workspace/temp/lucide-pr/`; `CONTRIBUTIONS.md` gains the row/history entry.
6. Every touched repo ends committed and pushed; this plan's table/ledger is updated before those commits; fe-v3 remains untouched.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
