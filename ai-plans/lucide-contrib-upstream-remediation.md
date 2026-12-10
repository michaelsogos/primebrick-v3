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



## 🚀 RESTART BRIEF (2026-12-09) — read this first, then nothing else is needed to restart

### Where we are
Slice 1 repair executed 2026-12-09 after the alignment blocker: `TRASH_ARROW_UP_NODES` now
transcribes maintainer ALT-1 byte-exact, `table-dictionary` stays x9 and `tables-dictionary`
x12. The ui spec was updated RED first (2 failing assertions), implementation followed, and
verification is GREEN: ui suite 120/120, svelte-check 0/0, ui build clean. Consumer proof is
also GREEN: FE unit rendering spec 4/4 after a RED 2-fail against stale dist, FE typecheck
0/0, and headed real-stack Playwright row+bulk restore proofs 2/2 — the restore CTAs render
the ALT-1 path set in the browser. `special-icons.mdx` and the FE consumer specs were
resynchronized; the dict row restore surface was also corrected from `RotateCcw` to the
canonical `trash-arrow-up` per FE icon doctrine. Repair commits landed: ui `e68719d`, fe `a6d6c12b`.
Slice 2 upstream sync completed 2026-12-09; Slice 3 (`sequence-numeric-right` improvement round) is next.

### User-ratified decisions (never re-litigate)
- #5215 trash-arrow-up → **ALT-1** (ericfennis studio proposal 1, byte-exact, decimals included — integer-grid purity explicitly superseded by author authority)
- #5390 table-dictionary → **his studio proposal byte-exact** (divider x9; plain-table is x12, our rejected x11 was a 1u collision)
- plural tables-dictionary re-derived x13.667→x12 (exact 1/3 of new singular — integer by construction)
- framing: contribution to lucide worth more than our visual identity — maintainer direction wins ties
- every glyph geometry change still requires user's visual approval at browser preview — hard gate (already satisfied for these two via the 127.0.0.1:8324 decision preview)

### NEXT SLICES in order
**Slice 2 — upstream sync (the next turn's work):**
1. Fork clone: `primebrick-workspace/temp/lucide-fork` (gitignored scratch; re-clone `michaelsogos/lucide` if missing). Branches already pushed on the fork: trust the PR head refs via API, not local remote refs — 2026-12-09 alignment found `git branch -r` stale/incomplete (it showed only `origin/feat/trash-arrow-up`) while API confirmed #5215 `feat/trash-arrow-up@489483bd`, #5390 `feat/table-dictionary@dfac43e3`, #5391 `feat/tables-dictionary@d4a1f4b8`. First command inside the clone: `git fetch origin` (then checkout the exact API head ref per PR).
2. Payloads (byte-exact SVGs, already updated mirrors): `primebrick-workspace/temp/lucide-pr/{trash-arrow-up,table-dictionary,tables-dictionary}.svg`. Copy over the fork icon files on the matching branches. Mind .json metadata: it stays as-is (already compliant); only SVG bytes change.
3. Validate BEFORE pushing: upstream validation env at `primebrick-workspace/temp/lucide-upstream-validation` — Windows caveats in ledger row 2026-12-06 13:55: single-quoted pnpm globs FAIL on Windows, use explicit paths; bare `pnpm optimize` is FORBIDDEN (rewrites hundreds of icons — it ignores --help); use `pnpm exec eslint --fix icons/<name>.svg` per file.
4. Push each branch, then reply to ericfennis on #5215 and #5390: adopted his direction byte-exact, thank him, note plural re-derived. Tone: short, factual, no over-explaining.
5. tables-dictionary #5391: push the re-derived x12 geometry on its branch — mention it's the exact 1/3-proportional scale and now integer-clean.

**Slice 3 — CLOSED 2026-12-09, user gate decision: NO CHANGE (V0).**
The digit-trio improvement round was executed through preview + visual gate; after seeing the rendered evidence the user ratified keeping the current geometry. #5392 stays as submitted — do not re-litigate. Redesign drawer material (the "1 ∞" construction, byte-documented in the ledger) is reused only if a maintainer raises digit legibility in review.

**Slice 4 — CLOSED 2026-12-09, EXECUTED same day.** Curated metadata tags pushed on all 5 open PRs (details in ledger). The red check is upstream-infra noise: the workflow checks out upstream MAIN and dies at `pnpm install` on their own broken lockfile — nothing in our control.

### Traps already hit — do not rediscover
- Port 8322 serves a STALE static server from the 12-06 session that returns the same old HTML for ANY path (false-positive 200s). Use another port or kill PID first (was 92332 on 12-09, check `netstat -ano | grep 8322`).
- State-only PR checks are insufficient — always fetch comments+reviews (the #5390 maintainer comment was invisible to state checks).
- Backticks in bash double-quoted strings get command-substituted — use the edit tool or heredoc'd node scripts for plan edits.
- Maintainer proposals live as base64 inside comment `<img src="…gh-icon/BASE64.svg">` — decode them, never redraw by eye.

## Deprecation task — list-dictionary removed (user decision 2026-12-06)

**Decision**: "list-dictionary DEPRECATA — vince table-dictionary". The detached-rows concept is dead everywhere: local registry, docs, tests AND upstream.

**Doc receipts** (read this session):
- `primebrick-v3-ui/docs/ai/workflow.md:1-14` — tic-toc trigger + re-read obligation
- `primebrick-v3-ui/docs/ai/commit-verification.md:7-26` — commit every modification turn, type check + runtime verification, plan updated before commit

**Definitive spec (RED before implementation)** — end-user visible result:
1. zero references to `list-dictionary`/`LIST_DICTIONARY` in ui src/test/docs (grep-verified);
2. zero references in fe-v3 (the stale wiring test block removed);
3. `pnpm test` green in ui; type check green;
4. upstream PR #5393 state=closed (API-verified — the end-user external result);
5. `tables-dictionary`, `table-dictionary`, `sequence-numeric-right`, `trash-arrow-up` untouched.

## DOC RECEIPTS (fill before acting)
| doc:line / evidence | what it says | how it applies |
|---|---|---|
| `primebrick-v3-ui/docs/ai/workflow.md:35-64` | before TOC re-read governing docs; doc-vs-plan conflicts stop execution | fresh 2026-12-09 TOC pass completed before editing |
| `primebrick-v3-ui/docs/ai/workflow.md:127-140` + `:175-205` | behavioral verification lands as persistent canonical specs; anomalies stop; plan status must be updated | trash repair starts by updating `test/custom-icons.test.ts`, never a throwaway probe |
| `primebrick-v3-ui/docs/ai/commit-verification.md:7-33` | every modification turn commits; type check plus runtime verification; plan updated before commit | ui commit waits for GREEN spec + rendered proof |
| `primebrick-v3-ui/docs/gitflow.md:5-10` + `:42-49` + `:156-162` | commit implies push; audit before touching the repo; commits on the existing feature branch need no extra permission | audit 2026-12-09 clean on `feature/tables-dictionary-icon`; commit+push required |
| `primebrick-v3-ui/docs/ai/dev-server.md:7-10` + `:67-85` | ui is a library with no dev server; no watch build; explicit build regenerates tracked docs artifacts | runtime proof must render through a real consumer-like surface; docs drift after build is a stop/report condition |
| `primebrick-v3-ui/docs/dev-guide/special-icons.mdx:833-848` | custom-icon docs present the registry as lucide-vocabulary authored glyphs and show exact rendered path geometry | the doc currently carries stale x11/x13.667/old-trash geometry and must be resynchronized with the repaired registry |
| `primebrick-workspace/temp/lucide-pr/trash-arrow-up.svg:12-17` | byte-exact maintainer ALT-1 payload | implementation target for `TRASH_ARROW_UP_NODES`, including maintainer decimals |
| `primebrick-fe-v3/docs/ai/icon-conventions.md:15-19` | restore-from-deleted is `trash-arrow-up`, consumed through `DynamicIcon` on every restore surface | the FE rendering spec is the consumer-side contract for the same end-user glyph |
| `primebrick-fe-v3/docs/ai/commit-verification.md:7-33` + `primebrick-fe-v3/docs/gitflow.md:6-11,43-50` | FE modification turns require type check + runtime proof, commit and immediate push; audit first | applies only to the consumer-spec alignment file; unrelated dirty FE fallback file must not be touched |
| `primebrick-fe-v3/vite.config.ts:40-57` + `primebrick-fe-v3/vendor/vendor-ensure.mjs:15-21` | dev aliases ui to source; vendor builds resolve ui through dist fingerprints | ui build is required for the vendor/production surface; FE unit spec must align because it resolves the built package rather than the dev source alias |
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
| 2026-12-06 13:48 UTC | clean validation worktree @ `2f44fd7c` + `pnpm install --frozen-lockfile` | ✅ with caveats | install completed; Node 24.14.1 emits engine warnings for packages wanting 24.15; `pnpm checkIcons` passes on clean upstream | establish Windows-safe validation procedure |
| 2026-12-06 13:55 UTC | documented validation commands on Windows | ⚠️ empirical caveat | single-quoted pnpm globs fail under Windows; explicit paths/double quotes work. `lint:icons` flags clean checkout because CRLF conversion; formatting a file with upstream Prettier plugin makes its check pass. Never infer icon invalidity from that baseline noise | validate only changed icons after `prettier --write` |
| 2026-12-06 13:58 UTC | accidental `node scripts/optimizeSvgs.mts --help` probe | ⚠️ anomaly neutralized | script ignores `--help` and rewrites hundreds of existing icons; worktree restored clean immediately. Bare `pnpm optimize` is therefore forbidden in remediation; use `pnpm exec eslint --fix icons/<name>.svg` only when intentionally fixing one file | record in memory, never repeat |
| 2026-12-06 14:05 UTC | old payload validation in scratch | ✅ concrete failures isolated | old JSONs schema-pass; `checkIcons` rejects duplicate inherited `dictionary` tags in table/list; SVG eslint rejects two sequence paths as unoptimized (`M3.5 6.5 5 5v5`, `M9.5 10 12 7.5 9.5 5`); table/list/trash SVGs pass eslint; tables-dictionary SVG passes eslint | manual design matrix |
| 2026-12-06 14:12 UTC | spacing census vs stroke width | ✅ key design insight | old list-dictionary uses 3u centerline gaps; with 2px strokes the visible gap is only 1px, violating the 2px visual-separation rule. Rows/cells need ≥4u centerline separation | design remediation candidates |
| 2026-12-06 14:36 UTC | remediation preview `temp/lucide-remediation-preview.html` on 127.0.0.1:8322 | ✅ validated visually | table T10/T11, list old/L1, sequence old/S-opt/S-int, plural variants compared at 16/24/48/96px; candidates pass SVG eslint after exact optimization correction | user geometry gate |
| 2026-12-06 14:49 UTC | user geometry decisions | ✅ explicit approval | table-dictionary base = T11 x11; list rows base = L1; sequence base = S-opt optimized-only; plural must be redrawn on corrected T11 proportions | derive plural x14 |
| 2026-12-06 14:55 UTC | plural T11-proportion derivation | ⚠️ superseded by stricter user requirement | T11 is 8/10 across 18u; ideal scaled split across 15u is x≈13.667. x14 was only nearest integer, but the user clarified that proportional identity is mandatory, not approximation | use exact x13.667 |
| 2026-12-06 15:08 UTC | user final plural geometry constraint | ✅ binding | tables-dictionary must appear proportionally identical to singular T11. x14/x11 are rejected; correct scaled divider is x13.667. This is intrinsically off-grid on a 15u front table; treat as conscious proportional correction and evaluate upstream risk explicitly | implement exact proportional geometry, no more divider variants |
| 2026-12-06 15:25 UTC | UI remediation implementation | ✅ committed `fca90d2` | table T11 x11, plural exact x13.667 + files-style rear, list L1, sequence S-opt implemented in `primebrick-v3-ui`; specs 12/12 green; svelte-check 0 errors/warnings; docs updated | upstream payload/metadata remediation and PRs still pending |

| 2026-12-06 16:10 UTC | upstream payload validation | ✅ all GREEN | 5 payloads (table x11, tables x13.667, list L1, sequence S-opt, trash) written in scratch: eslint SVG 0 errors, eslint JSON 0 errors, checkIcons clean, prettier conformant | fork branches |
| 2026-12-06 16:35 UTC | upstream submissions | ✅ 3 PRs created + #5215 updated | PR #5390 table-dictionary (T11 x11), #5391 tables-dictionary (x13.667 proportional), #5392 sequence-numeric-right (S-opt) created with current template; #5215 trash-arrow-up branch rebased+metadata fix pushed and body rewritten with current template. list resubmission held for name decision | user decides list name |

| 2026-12-06 16:55 UTC | list resubmission | ✅ PR #5393 | user approved name `list-key-value`; PR created with L1 payload + current template. ALL 5 remediation submissions now complete: #5215 updated, #5390/5391/5392/5393 created | await maintainer review; trash design question still open (user decision) |

| 2026-12-06 17:15 UTC | list-dictionary deprecation | ✅ spec GREEN + prova del 9 | zero refs in ui src/test/docs and fe-v3 (grep-verified); ui tests 118/118 green, svelte-check 0/0, fe wiring test 3/3 green; PR #5393 closed unmerged (API state-verified); fork branches deleted; ui+fe committed+pushed. Remaining upstream surface: #5215 open (trash design question still a user decision), #5390/#5391/#5392 awaiting maintainer review | none — deprecation task complete |
| 2026-12-09 UTC | GitHub API state re-check (explain-session) | ⚠️ CORRECTED same day | first pass checked state only — WRONG depth. Full comments/reviews fetch same day revealed: (1) #5215 ericfennis design question 2026-11-25 (already known) — TWO concrete Studio alternatives: alt-1 trash+circular restore-arrow (`M11 12v4h4` + rotate-ccw-style arc), alt-2 trash+arrow-curving-into-bin (`m15 16-3 3 3` + `M20 22v-1a2 2 0 00-2-2h-6`); (2) **#5390 NEW ericfennis comment 2026-12-07T13:20Z — post-resubmission, was invisible to state-only checks**: table-dictionary too similar to plain `table` (center divider near-same position); counter-proposal = a FLIPPED `table-properties` geometry. Cascades: plural #5391 derives from singular geometry; local CUSTOM_ICONS must match upstream payload exactly | USER DECISIONS REQUIRED on both — see Part B note; bot metadata-suggestions pending on all 5 PRs |
| 2026-12-09 UTC | decision preview built + served | ✅ prova del 9 GREEN | `temp/lucide-decision-preview.html` on 127.0.0.1:8324 — maintainer proposals decoded BYTE-EXACT from PR comment base64 img payloads (zero manual redraw): trash alt-1/alt-2 + his studio table proposal. 8 cards/32 icons verified live via playwright DOM probe (4 sizes each). Compare matrix: ours vs alt-1 vs alt-2 (trash); ours vs table vs table-properties vs his-proposal vs literal-X-mirror (table). User direction stated: "contributing to lucide is worth much more [than our visual identity]" — leaning to maintainer direction, awaiting visual judgment | user decides per-glyph after seeing the preview |
| 2026-12-09 UTC | USER DECISIONS ratified | ✅ direction set | **#5215 → ALT-1** (trash + circular restore arrow, maintainer's exact bytes); **#5390 → HIS STUDIO PROPOSAL exact bytes** (flipped table-properties direction). User framing: contribution to lucide worth more than our visual identity — maintainer direction wins ties. Execution order defined: (1) implement both in ui CUSTOM_ICONS via RED spec + visual proof, (2) re-derive plural tables-dictionary from NEW singular geometry, (3) push updated payloads to fork branches + reply to ericfennis on both PRs, (4) assess bot metadata suggestions. OTHER ICONS analysis vs the two maintainer lessons (distinctness-at-16px, idiomatic-over-literal): **#5391 tables-dictionary** — forced redesign regardless (derived from dead geometry; re-derive as overlapped pair of NEW singular, files/folders pattern; sequencing AFTER singular lands — also `$extends` requires singular merged upstream); **#5392 sequence-numeric-right** — improvement candidate found empirically: third glyph `M16 10V5l4.5 5V5` reads as letter N not digit 3 — collision vs upstream `list-ordered` is moderate (distinct composition: baseline+arrow vs lines) but digit-legibility at 16px is the weak point, propose reworked digit trio in next preview round; **#5400 folder-box** — idiomatically SOUND (folder outline + bottom-right badge = exact folder-check/cog/clock family pattern, no upstream folder+box exists), only density risk in the 4-path cube badge — no evidence-based change, monitor maintainer review | next turn: implementation loop starts with ui spec RED |
| 2026-12-09 UTC | SLICE 1 EXECUTED — ui adoption of maintainer direction | ⚠️ PARTIAL — corrected by alignment probe below | RED 3-fail → implement → GREEN 12/12 file + full ui suite 120/120. ui commit 642d436 pushed (feature/tables-dictionary-icon): TABLE_DICTIONARY_NODES x11→x9 (his exact bytes), TABLES_DICTIONARY_NODES x13.667→x12 (exact 1/3 scale of new singular — the off-grid decimal eliminated by construction). Payload mirrors synced in temp/lucide-pr/*.svg. Key insight ledgered: plain-table divider is x12, ours was x11 — 1u collision, his x9 is decisive. Maintainer decimals in ALT-1 (4.5/4.82/1.41/3.41) were intended byte-exact per user direction — integer-grid purity superseded by author authority. **Correction:** the trash transcription did not happen; see next row. REMAINING SLICES after repair: (a) fork branches update + push (trash-arrow-up on #5215 branch, table+tables on theirs), (b) reply to ericfennis on both PRs, (c) sequence-numeric-right digit-trio cleanup preview round, (d) bot metadata suggestions assessment |
| 2026-12-09 UTC | TIC restart alignment probe — no implementation executed | 🛑 BLOCKER | Empirical state: workspace commit e57047b exists on `feature/nav-virtual-groups-red-specs`; ui HEAD 642d436 clean; GitHub API heads #5215 `feat/trash-arrow-up@489483bd`, #5390 `feat/table-dictionary@dfac43e3`, #5391 `feat/tables-dictionary@d4a1f4b8`; fork clone exists, clean, currently `feat/folder-box`; validation env exists. Payload mirrors are correct: ALT-1 in `temp/lucide-pr/trash-arrow-up.svg:12-17`, x9 in `table-dictionary.svg:12-15`, x12 in `tables-dictionary.svg:12-16`. Fork branches still serve old bytes (trash old up-arrow, table x11, plural x13.667) as expected before Slice 2. **Anomaly:** `primebrick-v3-ui/src/lib/icons/custom-icons.ts:32-39` and `test/custom-icons.test.ts:47-64` still carry the OLD trash integer up-arrow geometry; commit 642d436 did not contain any trash hunk. Thus the prior green suite was a false completion signal for trash — spec and implementation were consistently stale. Slice 2 is blocked until the already-ratified ALT-1 geometry is transcribed into ui spec RED → implementation → GREEN + visual/runtime proof + ui commit. | user decision required before execution: authorize repair-first path (recommended) or explicitly re-scope |
| 2026-12-09 UTC | TOC slice-1 repair — user PROCEED | ✅ GREEN + browser prova del 9 | RED ui spec 2 failing assertions → ALT-1 transcribed byte-exact in `TRASH_ARROW_UP_NODES` → ui targeted spec 12/12, full suite 120/120, svelte-check 0/0, build clean and dist verified ALT-1/x9/x12. `special-icons.mdx` resynchronized (zero stale x11/x13.667/old-arrow markers). FE consumer spec updated RED (2 fail vs stale dist) → GREEN 4/4 after ui build. FE typecheck 0/0. Headed real-stack Playwright (`entity-op-confirm-gate`, chromium) row+bulk restore 2/2 GREEN; both restore CTAs assert the exact ALT-1 DOM path set. Additional doctrine fix: dict row restore was using `RotateCcw`; now uses canonical `DynamicIcon name="trash-arrow-up"` — RED browser proof captured the old rotate-ccw paths before the one-line fix. Repair commits: ui `e68719d`, fe `a6d6c12b` (both pushed). | Slice 2 upstream sync |
| 2026-12-09 UTC | Slice-2 validation pre-pass — canonical serialization correction | ✅ validated, local re-sync GREEN | Upstream validation env: `prettier --write` changed only line endings for table/tables; `eslint --fix` canonicalized ALT-1 arc-flag tokenization (`0 009`→`0 0 0 9`, `0 002`→`0 0 0 2`, `0 012`→`0 0 1 2`). Probe proved the compact maintainer spelling FAILS upstream `svg/optimized`; the canonical spelling is geometrically identical and required for contribution. Per the plan consistency rule, local payloads/specs/docs were resynchronized to upstream-canonical serialization: ui RED 1-fail → GREEN 12/12 + full suite 120/120 + svelte-check 0/0 + build clean; FE unit 4/4, typecheck 0/0, headed row+bulk restore browser proofs 2/2. No visual geometry change. | commit canonical serialization, then copy validated SVGs into fork branches and push |
| 2026-12-09 UTC | SLICE 2 EXECUTED — upstream sync + maintainer replies | ✅ pushed/API-verified | Fork branches synchronized from validated payloads. API head refs now: #5215 `feat/trash-arrow-up@8c2b026c`, #5390 `feat/table-dictionary@0c409a50`, #5391 `feat/tables-dictionary@1e1a3400`. Raw GitHub bytes at those SHAs match validation workspace exactly. Local validation before push: per-file prettier/eslint clean, JSON eslint clean, `pnpm checkIcons` exit 0. Maintainer/update replies posted: #5215 comment `7566483156`, #5390 `7566483550`, #5391 `7566483926`. CI: PR Title Lint / Generate PR Title / triage / Icon Preview success on all three; `Pull Request Metadata Suggestions` failure persists on all three and is treated as bot-action noise pending Slice 4, not SVG/JSON validation failure. Fork scratch clone left clean after neutralizing hook line-ending side effects. `CONTRIBUTIONS.md` synchronized. | Slice 3: sequence-numeric-right digit-trio improvement preview round |
| 2026-12-09 UTC | SLICE 3 TIC — doc receipts + analysis start | ⏳ receipts | Fresh doc receipts this turn: `primebrick-v3-ui/docs/ai/workflow.md:9-15` (re-read obligation every turn), `workflow.md:66-81` (doubt protocol — geometry/UX judgment calls go to user, never guessed), `workflow.md:127-140` (tests are deliverables, spec-first), `workflow.md:189-192` (anomalies are a STOP), `primebrick-v3-ui/docs/ai/commit-verification.md:8-22` (commit cadence + type check never sufficient alone), `commit-verification.md:23-27` (plan updated BEFORE every commit). Governing user gates already ratified in this plan: every glyph geometry change requires user visual approval at browser preview (hard gate, line 35); maintainer direction wins ties (line 34). Slice-3 scope: `sequence-numeric-right` digit-trio legibility only — third glyph `M16 10V5l4.5 5V5` reads as letter N (ledger line 128 analysis). This turn builds preview variants and stops at the user visual gate BEFORE any registry/spec change. | user visual gate after preview build |
| 2026-12-09 UTC | SLICE 3 preview build — agent-side visual iteration | ✅ preview live | Empirical probes before user gate: (1) upstream digit anatomy census — `list-ordered` digit 1 = `M4 4h1v5`+`M4 9h2` serif anatomy, digit 2 curved `M6.5 20H3.4c0-1...`, `arrow-up-1-0` digit 1 `M17 10V4h-2`+serif, digit 0 = rounded rect 4×6; upstream digits are 4u×6u integerish with serifs/curves — ours were 2.5u×5u zigzag at .5. (2) Control V0 screenshot PROVES the defect even at 96px: reads `1>N` unambiguously. (3) digit-3 anatomy probe (5 constructions rendered 16/24/48/96): two large-arc sweep-1 construction `M17 5a2.5 2.5 0 1 1 .5 3a2.5 2.5 0 1 1-.5 3` is the only one reading as 3 at 16px; small-arc variant reads as parenthesis; cubic variants acceptable but mushier. (4) Full preview live at `127.0.0.1:8326/index.html` (temp/lucide-seq-preview, port verified free, NOT the stale 8322): V0 control, V1 anatomy trio (serif1+curved2+curved3, 4u×7u), V2 duo `1 2`+arrow (list-ordered idiom — upstream itself uses only digits 1,2), V3 minimal curved trio; REF row = upstream list-ordered benchmark; light+dark strips. Agent screenshot verification: V2 most legible at 16px, V1/V3 correct but digits merge at 16px. | STOP — user visual gate: pick V0/V1/V2/V3 or request changes before any registry/spec change |
| 2026-12-09 UTC | SLICE 3 user interjection — concept pivot probe | ✅ evidence built | User rejected the digit-anatomy framing as symptom-treatment (three micro-digits in 24×24 are illegible at 16px BY CONSTRUCTION, regardless of anatomy) and interjected the "1 - ∞" concept. Empirical assessment: semantically MORE correct than literal 1-2-3 — a numeric sequence is unbounded by definition; "1,2,3" is arbitrary sampling. Upstream `infinity` anatomy fetched: `M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8` (lemniscate x6-22, y8-16). Probe rounds in `temp/lucide-seq-preview` (probeinf.png, probeinf2.png, final.png): W1 initial composition had a real spacing violation (digit/lemniscate visual gap 1u < 2u rule) — fixed in W3 round; W3b narrowing counterproductive (rounder loops misread as "100"); W3a/W3d read "1∞" at ALL sizes incl 16px because the lemniscate is a single-gestalt continuous shape vs micro-typography. Residual risks ledgered honestly: lemniscate-as-"100" when loops read circular; upstream may find ∞ too abstract vs literal enumeration | user gate decision |
| 2026-12-09 UTC | **SLICE 3 CLOSED — USER GATE DECISION: NO CHANGE (V0)** | ✅ ratified — never re-litigate | Decision page (V0/V2/W3a/W3d, light+dark, 16/24/48/96) presented at live preview; user chose **V0 — leave everything as-is**. #5392 keeps the submitted geometry; the "1>N" reading is a knowingly accepted tradeoff. No spec/registry/upstream change executed. REDESIGN DRAWER (byte-documented for reuse ONLY if a maintainer raises digit legibility in review): W3a = `M3 6l2-2v7` / `M4 11h2` / `M9 10.5c4 0 5-6 9-6a3 3 0 0 1 0 6c-4 0-5-6-9-6a3 3 0 1 0 0 6` / `M3 18h18` / `m18 21 3-3-3-3`; W3d = identical minus the serif path `M4 11h2`. Key design lesson ledgered: lemniscate legibility depends on the pinched waist — narrowing loops toward circles produces the "100" misreading | Slice 4: bot metadata suggestions assessment |
| 2026-12-09 UTC | SLICE 4 TIC — doc receipts + empirical correction of plan premise | ⏳ receipts + delegation | Fresh re-reads this turn: `primebrick-v3-ui/docs/ai/workflow.md:9-15` (re-read obligation), `workflow.md:66-81` (doubt protocol — here satisfied by EXPLICIT USER DELEGATION of metadata judgment, goal stated: maximize upstream acceptance), `workflow.md:127-140` (tests are deliverables, spec-first), `workflow.md:189-192` (anomaly = STOP), `commit-verification.md:8-22` (cadence + empirical verification), `commit-verification.md:23-27` (plan before commit). EMPIRICAL CORRECTIONS to the slice-4 premise, all API-verified: (1) suggestions are inline review comments on json files, one+ per PR — #5215 tags retrieve/recycle bin; #5390 taxonomy/reference data/mapping/translation/glossary/lexicon; #5391 vocabulary/reference data/taxonomy/glossary; #5392 tags progression/numbering/enumeration/indexing + categories layout/math/arrows; #5400 14 scattershot tags; (2) the red check is upstream-infra noise — workflow yaml checks out upstream MAIN (`repository: lucide-icons/lucide` explicit) and dies at `pnpm install --frozen-lockfile` with `Broken lockfile: no entry for 'prettier@3.9.6'` — their own main is inconsistent after their cleanup commit `c7977adf` (2026-12-09T13:59Z), fork content never enters the install; suggestions already exist from green runs at PR creation, nothing lost; (3) sibling-category census: `arrow-up-1-0` = `$extends:arrow-up`+text+layout, `binary` = text+development, `table` = text+files, `infinity` = multimedia+math — digit-ordering icons do NOT use math category; categories churn rejected, slice-4 edits are TAG-ONLY. USER DELEGATION ratified in chat: agent decides tag curation with acceptance-maximizing criterion; execute today; upstream lockfile issue decision delegated (decision: skip — dependabot breakage upstream will notice, zero added value from us) | spec RED on target json bytes |
| 2026-12-09 UTC | **SLICE 4 EXECUTED — curated metadata live on all 5 PRs** | ✅ pushed/API-verified, spec GREEN in-session | RED spec `lucide-contrib/metadata-spec.mjs` 5/5 fail pre-implementation (written first, targets in `metadata-targets.mjs`) → implementation → **GREEN 5/5 PASS in-session**. Upstream-native validation: prettier conformant, eslint JSON exit 0, `pnpm checkIcons` exit 0. Fork branches (all exactly at API heads pre-push): #5215 `7aa06a45` (+retrieve), #5390 `879db8ae` (+glossary,+lexicon,+mapping), #5391 `e815e094` (+taxonomy,+glossary), #5392 `3ae1476f` (+numbering,+enumeration,+indexing), #5400 `030468cd` (+isometric,+cad,+blueprint). Curation rejects ledgered: recycle bin (inherited), translation (misleading i18n semantic), reference data (redundant), math/arrows categories (sibling census: arrow-up-1-0=text+layout), 11/14 folder-box scattershot. Prova del 9: API head SHAs match pushed commits AND GitHub raw bytes byte-identical to validated files 5/5. Inline thread replies posted on all 6 bot threads with curation reasoning (all 201). ANOMALY handled in-flight: reply matcher hit the ChatGPT footer word 'categories' — wrong text landed on #5392 tags thread; STOPPED, PATCHed comment `4865187221` correct (200). Committed mirrors in `lucide-contrib/metadata/*.json`; registry synchronized. Windows trap re-hit: node resolves /tmp to D:\tmp — byte comparisons must use real workspace paths | monitor maintainer review; slice 4 closed |
| 2026-12-09 UTC | DEBT-CLOSURE TURN — receipts + scope (row 9 execute, row 3 TIC census) | ⏳ receipts | Fresh re-reads this turn: `primebrick-v3-ui/docs/ai/workflow.md:9-15` (re-read obligation), `workflow.md:66-72` (doubt protocol), `commit-verification.md:23-27` (plan before commit). User direction in chat: row 9 (old-plan rehoming) = PROCEED execute; row 3 (naming + optical-density precedent census) = TIC empirical analysis detailed to user, zero changes. Empirical substrate verified present: validation workspace holds ALL 2187 upstream icons (svg+json pairs) locally — census runs offline, no API hammering. Old-plan staleness confirmed by header reads: `icon-trash-arrow-up-custom-glyph.md` still describes variant-C up-arrow era; `icon-table-dictionary-custom-glyph.md` still documents the x10.5 divider; `icon-tables-dictionary-custom-glyph.md` pre-x12 | row 9 spec RED |
| 2026-12-09 UTC | ROW 9 EXECUTED — old-plan rehoming | ✅ GREEN in-session, pushed `c2c436d` | Spec-first `lucide-contrib/superseded-plans-spec.mjs` RED 3/3 → banners inserted after title in the 3 pre-remediation plans → GREEN 3/3. Prova del 9: headers read as a future session would — banner unmissable, declares obsolete geometries + pointer to this plan | row 3 TIC census |
| 2026-12-09 UTC | ROW 3 TIC — naming + optical-density + lab-collision census | ✅ evidence complete, zero changes | Substrate: all 2182 upstream icons + 359 lab icons analyzed locally in validation workspace (own 5 EXCLUDED after catching circular-pollution anomaly — numeric/sequence/dictionary first matched ourselves). NAMING: (1) word-count 1w 25%/2w 47%/3w 20.5%/4w+ 7.6% — our 3-word names in normal band; (2) vocabulary novelty: numeric/sequence/dictionary zero upstream precedent BUT lookup/ordinal also absent — no established alternative exists, novelty semantically justified; (3) trash-arrow-up pattern `<noun>-arrow-<dir>` has 33 precedents (archive/banknote/calendar/clock/database/layers/waves) STRONG; (4) plural-first ~118 precedents + singular/plural pairs file/files folder/folders mirror table/tables-dictionary STRONG; (5) folder-box direct analog file-box exists STRONG; (6) sequence-numeric-right WEAKEST position: numeric cluster upstream = arrow-up/down-1-0/0-1, binary, decimals-arrow-left/right, hash, letters, list-ordered, numbers — and `numbers` tags literally include "sequence" + use-cases cover sequences semantics (overlap risk); pattern-consistent fallback if challenged: `<quantity>-arrow-<dir>` idiom per decimals-arrow-right precedent; (7) lab collisions ZERO across 359 icons. DENSITY (nums=coordinate tokens): library p50=37 p90=76 p99=126 max=176 — trash-arrow-up 65 normal-upper, table-dictionary 9 simplest quintile, tables-dictionary 34 median, sequence 26 below-median, **folder-box 104 = top 2.3% library-wide, 37% denser than densest normal folder composite (folder-users 76); tolerance precedents: folder-tree 121, receipts family 155-171, hop 176** — not disqualifying but the single most vulnerable point across all 5, quantifying what the forensic matrix suspected qualitatively; drawer mitigation if flagged: simplify cube badge anatomy (fewer faces, scan-box idiom, drop fractional coords) | preemptive-action decision on folder-box density is USER call — agent recommendation: none (tolerance precedents exist, glyph user-approved, already in review) |
| 2026-12-10 UTC | FOLDER-BOX preemptive action — user ratified YES, then ANOMALY STOP | 🛑 premise refuted — user decision required | User ratified preemptive simplification. Receipts re-read fresh incl. NEW workflow section (TIC-verification mandate). During reference anatomy analysis the premise COLLAPSED empirically: upstream `file-box` (108 nums) and `scan-box` (105 nums) ship the EXACT same isometric-cube-badge anatomy at equal-or-higher density than our folder-box (104) — and our cube is byte-for-byte upstream's own scan-box cube construction translated (+5,+4.5) (compare `M12.264 13.752 17 16.5l4.737-2.748` ours vs `M2.264 13.752 7 16.5l4.737-2.748` file-box — identical modulo translation; the fractional coords are upstream's own, not our invention). The census outlier framing was correct against the folder FAMILY but wrong against the true anatomical family (box-badge composites) — maintainers cannot object to our density without contradicting their own accepted file-box/scan-box. box=62/package=59 nums are the simpler 3-path idioms but represent a DIFFERENT visual concept (full-canvas box, not mini-badge). STOP per anomaly mandate — simplifying now would mean deviating FROM upstream canonical anatomy toward something no upstream badge-composite uses | USER DECISION: stand down (recommended — anatomy already upstream-canonical) vs simplify anyway toward box/package idiom (different visual concept, needs new visual gate) — **RATIFIED 2026-12-10: option 1 STAND DOWN. folder-box ships as-is with upstream-canonical scan-box anatomy; zero action; never re-litigate — the density question is answered by upstream's own file-box/scan-box precedent** |

> This is a **super-TIC forensic/remediation plan**. No upstream resubmission,
> no geometry rewrite, and no PR reopening/pushing before the empirical matrix
> is complete and the user approves each visible glyph change.

## Status: 🟠 WIP — Plan date: 2026-12-06 13:35 UTC / 14:35 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Super-TIC evidence pass: current official docs, current PR template, maintainer rejection comments, template-change timeline | ✅ done | 2026-12-06 | initial empirical memory captured in Part A |
| 2 | Build a clean upstream validation workspace from current `upstream/main` and verify all documented lint/check commands actually run locally | ✅ done | 2026-12-06 | `temp/lucide-upstream-validation` @ `2f44fd7c`, deps installed; Windows-safe caveats and forbidden bare `optimize` recorded |
| 3 | Precedent census: plural constructions, table/list/sequence-like glyphs, off-grid exceptions, metadata contributor inheritance, Lab collisions | ✅ done | 2026-12-09 | naming + optical-density + lab-collision census complete (2182 upstream + 359 lab analyzed locally); findings + drawer mitigations in ledger |
| 4 | Per-icon forensic matrix for #5215/#5269/#5270/#5271 + `tables-dictionary`: name, geometry, spacing, density, template, use-cases, tags, categories, contributors | ✅ done | 2026-12-06 | first-pass matrix complete: certain violations separated from human-review risks and compliant areas |
| 5 | Design remediation variants only after matrix; browser preview at user sizes; explicit user approval for every changed glyph | ✅ done | 2026-12-09 | every glyph direction user-approved at live preview: ALT-1/x9/x12 adopted, sequence-numeric-right preview+gate executed with ratified NO-CHANGE outcome |
| 6 | RED/update local persistent specs before changing any local registry geometry | ✅ done | 2026-12-09 | ui/FE specs updated RED-first for ALT-1/x9/x12 and canonical serialization |
| 7 | Implement approved local geometry/metadata corrections and run GREEN ui verification + visual proof | ✅ done | 2026-12-09 | ui `b62b520`, fe `a135a6cd`; real-stack headed row+bulk restore proofs green |
| 8 | Resubmit upstream PRs one scoped icon/family at a time using current template, correct metadata, validated lint output, alternative designs where useful | ⏳ partial | 2026-12-09 | all 5 open PRs synchronized geometry+metadata and inline replies posted; awaiting maintainer review on all |
| 9 | Update `CONTRIBUTIONS.md`, payload mirrors, this plan and the older icon plans; commit+push bookkeeping | ⏳ partial | 2026-12-09 | registry+plan+committed metadata mirrors updated through slice 4; older icon-plan drift rehoming still open |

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
| trash-arrow-up | open #5215 | probably compliant shape-name (`trash` + arrow-up; `archive-arrow-up` precedent), no maintainer verdict yet | integer geometry; SVG eslint passes | edge-interrupt construction has direct upstream precedents (`archive-arrow-up`, `square-arrow-*-enter/exit`); still needs visual-density review | use-cases are good `-ing` phrases; tags plausible, but contributors omit base contributors (`trash` and possibly `archive-arrow-up`/arrow geometry) | custom body, missing current template | update the open PR in place: current template body + contributor-correct metadata after base-icon audit; no geometry change unless reviewer/user asks |
| table-dictionary | closed #5269 | uncertain: maintainer did not reject the name, but `dictionary` is semantic, not visible shape; needs precedent-based decision | **rejected by maintainer for off-grid path** even though SVG eslint passes — this is human design review, not automation. x=10.5 must be treated as rejected; integer x=10 or x=11 variants required | continuous-grid intersections are consistent with `table`; spacing itself not the known issue | `checkIcons` empirically rejects duplicate inherited `dictionary`; old use-cases are non-compliant noun/product phrases; contributors omit base contributors | missing | user chose **T11 x=11**; rewrite metadata and resubmit with current template only after local spec/verification |
| list-dictionary | closed #5270 | **known rejected** — do not resubmit same name without overwhelming new evidence or a rename | integer geometry; SVG eslint passes | **certain design violation by measurement:** 3u centerline gaps leave only 1px visible separation with 2px strokes; vertical and horizontal gaps violate the 2px visual rule | literal `list` repeats name; `$extends:table-properties` is semantically/visually wrong for detached rows; duplicate inherited `dictionary`; old use-cases non-compliant; contributor/base strategy unclear | missing | user approved **L1** geometry (`y=2/10/18 h4`, `x2w6` + `x12w10`); choose a shape-first name before resubmission |
| sequence-numeric-right | closed #5271 | uncertain: not explicitly rejected, but `sequence` is abstract; numerals are depicted so numeric direction may be defensible | SVG eslint empirically fails two unoptimized paths; many `.5` coords in letterforms/separators create additional human-review risk | internal token spacing appears generous, but density/letter anatomy must be compared against `numbers`, `binary`, `arrow-*-1-0`, `list-ordered` | literal `sequence` and `right` repeat name parts; `$group:direction-right` does not make literal `right` acceptable; use-cases are product/entity phrases; contributors omit base contributors if based on `layout-arrow-right` | missing | user chose **S-opt optimized-only**: keep the visual geometry and apply only the exact optimizer-required path rewrites; document the residual off-grid review risk |
| tables-dictionary | local only, not submitted | inherits `table-dictionary` naming risk; pluralization itself is consistent with upstream plural examples, but base family acceptance is unresolved | x=13.5 reproduces the rejected off-grid problem in scaled form; faithful T11 scaling requires x=13.667; x14 is only an integer approximation and was rejected by the user. `1.732` rear arc passes SVG eslint and has modern upstream precedent, but remains a human-review risk because it is off-grid | plural detailed grid is inherently dense; needs small-size visual proof after integer redesign | cannot extend unmerged singular; contributors must include base-icon contributors; plural tags can follow `files/folders` (`multiple`, `copy`) without repeating `tables`/`dictionary` | not submitted | defer until singular family strategy is fixed; user asked for plural redraw on T11 proportions. x=13.667 is the binding proportional geometry — rear construction still must be validated/documented, user approval hard gate |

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
