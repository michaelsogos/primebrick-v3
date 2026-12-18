# Bugfix — Website verification chain: toolchain typecheck + enforcement alignment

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

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-fe-v3/docs/ai/enforcement-over-verification.md:1-27 | E2E/tests are the second net; enforcement = construction/lint/compile; "a skippable check is not enforcement". File sha-identical in FE/BE/US/SDK/DAL/UI/Core; MISSING in website | the whole plan exists because of this doctrine — gates must be unskippable lifecycle hooks, never optional commands |
| primebrick-fe-v3/package.json:10,16,20,25 | FE chain: predev/prebuild/test chain typecheck+standards+lint+stringify before dev/build/test | template shape for the website chain |
| primebrick-be-v3/package.json:10,15,17,19 | BE chain: predev/prebuild/test/prestart chained | confirms the pattern is cross-repo, not FE-specific |
| primebrick-us-v3/crm/package.json:14,16,21,23 | US service chain: predev/prebuild/test/prestart chained | third independent confirmation |
| website .devin/rules/package-versioning.md:24-52 | fixed versions only; upgrade procedure: pnpm view first, exact pin, install, run test suite | the typescript alignment follows this exact procedure |
| website .devin/rules/workflow.md:38-51 | tests are deliverables — verification lands as persistent spec in canonical location | the chain-shape spec is a persistent deliverable in specs/ |
| website docs/ai/commit-verification.md:8-27 | typecheck + runtime verification before every commit; plan updated before commit | gates must actually run — today typecheck cannot run at all |
| website AGENTS.md commit cadence + Cloudflare section | build:full is THE Cloudflare build command; chain must live in package.json, not dashboard | build:full wiring is production-critical |
| website .devin/rules/astro-conventions.md | Astro/static architecture conventions | no architectural change needed — toolchain only |
| git history 4ee120f / 5c650ae | GH Actions deploy+sync workflows deliberately removed July 2026 (Cloudflare Workers Builds took over) | the CI proposal is a quality net ONLY, never a deploy duplicate |
| website src/i18n/exports-translations.ts:130-154 | the file already carries a deliberate “Missing mock keys (from entity-list-table screen-mock)” block | opzione A completes that existing pattern; no new copywriting and no new cross-demo coupling |
| website src/i18n/entity-list-table-translations.ts:71-84 | the six missing labels already exist as approved copy in the parallel six-locale table translation file | those values are the copy source for the exports translation file |
| website src/pages/[lang]/demo/exports.astro:245-252,282-288,412 | the template binds the missing keys in card toolbar, deleted-row badges/headers, and pagination | these are the end-user holes the RED spec pins before implementation |
| website specs/content-inventory.spec.ts:74-83 + specs/nav-reorganization.spec.ts:8-21 | canonical persistent specs already verify live rendered HTTP output through the dev server | the exports spec follows that live end-user pattern instead of a source-only rumor |
| website .devin/rules/workflow.md:53-67 | every governed task runs under an open plan; deviations stop; ledger updated before turn end | this turn executes under this plan only; entity-list-table remediation and ledger rows stay inside the ratified rows |
| website .devin/rules/dev-server.md:17-41 | check port 4321, identify the owning PID, never kill without explicit user instruction, never start a second instance | the corrupted user dev-server was restarted only after explicit user authorization in-session |
| website .devin/rules/chunked-editing.md:24-29,90-98 | prefer small edits over full-file writes, especially in large files | entity-list-table-scroll.ts is ~157KB, so remediation proceeds with targeted in-place edits/codemod-style exact replacements, never whole-file rewrites |
| website .devin/rules/temp-files.md:20-39 | temporary scripts/logs live only under workspace temp and are cleaned immediately | astro-check parsing uses workspace temp logs removed in the same command; no temp pollution inside the repo |
| website docs/gitflow.md:148-162 | commit every modification turn, push immediately, mandatory model trailer | each engine pass ends as its own pushed commit after ledger update and verification |
| website specs/e2e/demo-scroll-behavior.e2e.ts:1-23 | the persistent end-user spec pins visitor-visible scroll behavior across all four demo pages | for behavior-neutral type remediation this is the definitive end-user invariant; the RED state is the measured typecheck census per class |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-14 22:35 | node probe typescript@6.0.3 in temp | ✅ ts.sys + findConfigFile EXIST in TS6 | temp/ts-probe: `has sys: true, has findConfigFile: true` | — |
| 2026-12-14 22:40 | typescript@7.0.2 same probe (prior session) | ❌ ts.sys undefined — root cause of astro-check crash | `has sys false`; crash at language-server check.js:162 `this.ts.sys.fileExists` | — |
| 2026-12-14 22:47 | temp/website-chain-probe: full copy of real website, ONLY change typescript 7.0.2→6.0.3, `pnpm run check` | ✅ CHECK RUNS TO COMPLETION (~30s) — crash gone | output: `Result (116 files): 455 errors, 0 warnings, 87 hints` | debt census in A.4 |
| 2026-12-14 22:48 | same probe, `pnpm run build` | ✅ build green with ts6 — no regression | `[build] Complete!` in 7.18s | — |
| 2026-12-14 22:48 | same probe, `pnpm test` (vitest) | ❌ 2 test files FAIL at baseline — but only timeout-at-5s boundary | content-inventory.spec + nav-reorganization.spec: TestTimeoutError 5000ms | rerun with testTimeout |
| 2026-12-14 22:49 | same 2 files with `--testTimeout=30000` | ✅ 15/15 PASS in 3.55s — slow-test boundary flakes, not broken logic | vitest output `Test Files 2 passed` | vitest config fix in chain task |
| 2026-12-14 22:51 | probe + injected pre/postbuild echo hooks, `pnpm run build` | ✅ pnpm 9.15.9 FIRES pre/post hooks — chaining mechanism confirmed | `PREBUILD-HOOK-FIRED` before build, `POSTBUILD-HOOK-FIRED` after Complete | — |
| 2026-12-14 22:30 | ecosystem census FE/BE/SDK/DAL/UI/Core/US | ✅ ALL pin typescript **6.0.3** — website is the ONLY repo on 7.0.2 | package.json reads of 7 repos | — |
| 2026-12-14 22:30 | registry check | ✅ typescript latest 7.0.2, latest 5.x 5.9.3; @astrojs/check latest 0.9.12 (website pins 0.9.9) | `pnpm view` output | optional bump decision |
| 2026-12-14 22:45 | .github inspection + git history | ✅ `.github/` exists EMPTY; deploy+sync workflows deliberately deleted July 2026; NO quality-net workflow ever existed | `ls .github` empty; git log 4ee120f/5c650ae | — |
| 2026-12-14 22:46 | package.json chain analysis | ❌ `build:full` and `deploy` invoke `astro build` DIRECTLY — even a future prebuild hook would be bypassed in production | package.json:15-16 vs :11 | chain rewiring mandatory |
| 2026-12-14 22:52 | Cloudflare dashboard build command | ⚠️ UNVERIFIABLE — cloudflare-api MCP not connected | 2 connection attempts failed | TOC: user confirms dashboard command is `pnpm run build:full` |
| 2026-12-15 11:57 | post-parallel realignment: git status/log + `npx vitest run` + `pnpm run check` | ✅ website HEAD advanced to `624fa14` clean; vitest exactly 8 chain-spec RED / 359 passed / 8 skipped; check runs to completion with 414 errors = 400 demo-engines + 12 exports.astro + 2 openapi-proof | terminal evidence this session | execute exports decision before demo-engine classes |
| 2026-12-15 12:02 | user decision exports.astro | ✅ opzione A ratified — copy the existing approved keys into `exports-translations.ts` | chat user: “opzione A” | persistent RED spec first, implementation after |
| 2026-12-15 12:07 | `npx vitest run specs/exports-demo-labels.spec.ts` before implementation | ✅ genuine RED 2/2 — live `/en/demo/exports/` missed `>Select all<`, `>Deleted At<` and the other pinned labels | vitest output: `Tests 2 failed (2)` | implement opzione A |
| 2026-12-15 12:10 | copy-keys implementation matrix probe | ✅ all six keys copied byte-identically from `entity-list-table-translations` into `exports-translations` for en/it/de/es/pt/fr | probe result `exact_copy True` | run GREEN spec |
| 2026-12-15 12:10 | `npx vitest run specs/exports-demo-labels.spec.ts` after implementation | ✅ GREEN 2/2 in session | vitest output: `Test Files 1 passed`, `Tests 2 passed` | typecheck + prova del 9 |
| 2026-12-15 12:11 | `pnpm run check` after implementation | ✅ exports pocket eliminated; overall still RED by design 402 = 400 demo-engines + 2 openapi-proof | parsed astro-check output: `exports_astro_errors 0`; total 402 vs 414 before | demo-engines remediation next |
| 2026-12-15 12:13 | prova del 9 HTTP live `/[lang]/demo/exports/` ×6 | ✅ end-user labels render in every locale; en pagination snippet shows `<span>Page size</span>` | urllib probe: en/it/de/es/pt/fr `PASS` | ledger + selective commits |
| 2026-12-15 12:12 | full `npx vitest run` after implementation | ⚠️ ANOMALY outside scope — expected 8 chain RED plus unrelated `content-inventory` drift on `/en/` (`Say thanks` committed inventory vs live `Our thanks to open source` after home-polish lane); exports spec itself green | vitest output: `9 failed | 394 passed`; failing non-chain diff only `/en/` inventory | STOP for user decision on inventory regen/owner lane |
| 2026-12-15 12:20 | website selective commit+push | ✅ exports fix landed as `e19759a` on `feature/investors-rewrite-sources` | commit `fix(demo-exports): complete shared mock labels x6`, pushed origin | workspace ledger commit next |
| 2026-12-15 13:05 | user decision inventory drift | ✅ regenerate ratified — update the inventory in this lane | chat answer “Sì, aggiorna la fotografia” | doc receipts then RED-first |
| 2026-12-15 13:06 | doc receipt inventory mechanism | `specs/content-inventory.spec.ts` header lines 4-13: inventory is a pure function of copy, drift = re-capture missing, “Regenerate with: node scripts/extract-content-inventory.mjs”; extraction script `scripts/extract-content-inventory.mjs` verified byte-true to that contract | header + script read in session | targeted RED run |
| 2026-12-15 13:07 | `npx vitest run specs/content-inventory.spec.ts` before regeneration | ✅ genuine RED 1/4 — `/en/` fragment `Say thanks &rarr;` committed vs live `Our thanks to open source &rarr;`; fail-fast on first route masked everything downstream | vitest output: `Tests 1 failed \| 3 passed` | run official regeneration script |
| 2026-12-15 13:08 | `node scripts/extract-content-inventory.mjs` | ✅ INVENTORY_OK — all 16 routes status 200; diff fully explained, zero unexpected fragments: (a) heartlink label from parallel lane commit `7776e9a`; (b) `/en/demo/exports/` 411→423 fragments = the six labels of MY exports fix `e19759a` now rendering visible text — latent drift masked by fail-fast, gate catching my own incomplete closeout exactly as designed | git diff: only heartlink fragment + exports label fragments | GREEN spec run |
| 2026-12-15 13:09 | `npx vitest run specs/content-inventory.spec.ts` after regeneration | ✅ GREEN 4/4 in session | vitest output: `Test Files 1 passed`, `Tests 4 passed` | prova del 9 HTTP |
| 2026-12-15 13:09 | prova del 9 HTTP live | ✅ end-user proof — live HTML `/en/` contains rendered link `Our thanks to open source &rarr;`; `/en/demo/exports/` renders `Page size` + `Select all`; all status 200 | urllib/node fetch probe PASS ×3 | ledger + selective commits |
| 2026-12-15 13:12 | website selective commit+push | ✅ inventory regeneration landed as `05f8143` on `feature/investors-rewrite-sources` | commit `test(content-inventory): regenerate snapshot`, pushed origin | workspace ledger commit |
| 2026-12-15 13:55 | user mandate demo-engines start | ✅ “prossimo procedi” — resume plan order item 2: demo-engines remediation per classi | chat user | doc receipts + spec pin first |
| 2026-12-15 13:56 | fresh census parse (dedupe) | exact baseline 402 = entity-list-table 269 {2322×160,2339×33,2345×31,7006×24,18047×16,...} + shell 68 {18047×39,...} + versions 33 {18047×28} + exports 30 {2322×7,2339×4,2345×7,18047×6,18048×6} + openapi-proof 2 — saved `temp/census-baseline.json` | astro check run piped + parsed in session | behavioral pin spec |
| 2026-12-15 13:58 | doc receipts spec pattern | playwright `playwright.config.ts` testDir `specs/e2e` testMatch `*.e2e.ts` viewport pinned 1440×900; fixtures pattern `specs/fixtures/*-baseline.json` precedent (persona baselines); content-inventory regeneration-contract precedent mirrored | files read in session | write pin spec |
| 2026-12-15 14:05 | `specs/e2e/demo-scroll-behavior.e2e.ts` + fixture | ✅ end-user behavioral pin written FIRST — 4 demo pages × 5 scroll fractions × 7 observable signals (phase narrative text, rail px, mock opacity+transform, hint fade, visible annotations, dots); baseline captured from live; assert mode 4/4 GREEN twice consecutively = deterministic | playwright runs in session | remediation passes may start |
| 2026-12-15 14:05 | RED-first mapping note for type remediation | the governed end-user invariant for behavior-neutral remediation is UNCHANGED visitor behavior — pinned by the new spec; the RED state is the typecheck census measured per pass; the permanent typecheck gate encoding already exists RED-by-design in `toolchain-chain.spec.ts` wiring items | method continuity with ratified plan Part H | pass A exports |
| 2026-12-15 14:10 | pin spec committed standalone | ✅ `73b12b9` — spec+fixture landed BEFORE any engine edit | pushed origin | engine passes |
| 2026-12-15 14:15 | UNIT openapi-proof.astro | ✅ CLEAN — honest widening `activate(key: string \| undefined)`, zero runtime delta by construction; astro check 402→400; prova del 9 live `/en/preview/dev-c/` 200 widget present | commit `771d54b` pushed | exports engine |
| 2026-12-15 14:25 | exports-scroll pass A ts2322 ×7 | ✅ eliminated — String()/quote wraps byte-identical; pin 4/4 GREEN; exports 30→23, total 400→393 | commit `6ecb917` pushed | pass B |
| 2026-12-15 14:35 | exports-scroll pass B null-family ×12 | ✅ eliminated — per-site verified erased assertions: canvas declared non-null (static markup id), track/screenMock/contentArea inside hoisted update() (guard cannot narrow into function declarations), iconR ternary result (dock+preselected icon verified in astro markup); pin 4/4 GREEN; exports 23→9, total 393→379 | commit `b1df2d3` pushed | pass C |
| 2026-12-15 14:40 | exports-scroll pass C ts2339 ×4 | ✅ eliminated — querySelector\<HTMLElement\> generics, no assertions; pin 4/4 GREEN; exports 9→5, total 379→375 | commit `82ae883` pushed | pass D |
| 2026-12-15 14:50 | exports-scroll pass D SVG family ×5 — ENGINE CLEAN | ✅ eliminated — honest casts per-site verified: every connector id IS a genuine `<line>`/`<circle>` in astro markup lines 632-641; aligned to the file's own correct precedent (lines 95-96, 797-798); pin 4/4 GREEN; **exports-scroll.ts 30→0**, total 375→370 | commit `e4d4c77` pushed | visual verification |
| 2026-12-15 14:52 | prova del 9 VISUAL exports engine | ✅ browser 1440×900: export-dialog phase choreography intact (modal+extracted toolbar+claim+rail+dots), preview-modes annotation positioned above dock exactly in the iconR code path, vertical SVG connector visibly drawn annotation→selected dock icon, zero console errors | playwright MCP screenshots inspected in session | versions engine next |
| 2026-12-15 15:00 | versions-scroll pass A null family ×32 | ✅ eliminated — two verified roots: hoisted function declarations cannot see top-level guard narrowing (track/canvas/mockA/mockB/activeMock); exEl conditional guard admits null ONLY for field-diff-in-panel whose ex element genuinely absent in markup AND whose branch always returns before any exEl use — every post-guard exEl use truthfully non-null. NOT blind: `ex-field-diff` absence verified in astro, field-diff branch return-exhaustiveness verified by full read | pin 4/4 GREEN; total 370→338, versions 33→1; commit `d3b7c9a` pushed | pass B |
| 2026-12-15 15:05 | versions-scroll pass B ts2322 ×1 — ENGINE CLEAN | ✅ String wrap conclusion claim; **versions-scroll.ts 33→0**; total 338→337 | commit `c421bff` pushed | visual verification |
| 2026-12-15 15:06 | prova del 9 VISUAL versions engine | ✅ browser 1440×900: Version History phase intact — mockB form cross-fade active, sheet sliding from right edge, both annotations with horizontal connectors, field-diff annotation (null-exEl-by-design path) correctly centered on diff row, zero console errors | playwright MCP screenshot inspected in session | shell engine next |
| 2026-12-15 17:05 | session resume realignment | ✅ website HEAD `cbc5baf` clean; `npx vitest run` exactly 8 chain RED by design + 457 passed + 8 skipped; fresh astro census exactly 269, all in entity-list-table, codes 2322×160, 2339×33, 2345×31, 7006×24, 18047×16, 2531×2, 7053×2, 2304×1 | terminal evidence this session | dev-server anomaly isolated |
| 2026-12-15 17:07 | dev-server anomaly / recovery | ⚠️ pre-existing user dev server PID 31068 served HTTP 500 Vite optimize-deps error on every SSR page; user explicitly authorized restart; fresh dev server on :4321 healthy, HTTP 200 on root plus four demo pages, behavioral pin baseline 4/4 GREEN before edits | playwright/HTTP evidence in session | ts2322 pass |
| 2026-12-15 17:12 | entity-list-table pass A ts2322 ×160 | ✅ implemented as behavior-neutral `String()` wraps only on checker-reported lines — 159 `style.opacity` + 1 `textContent`; first opacity-only attempt aborted before write after discovering the textContent case, then full class map verified | diff exactly 160 insertions + 160 deletions; `git diff --check` clean | post-pass measure |
| 2026-12-15 17:16 | post-pass verification ts2322 | ✅ astro check 269→109 and ts2322 160→0; behavioral pin 4/4 GREEN; browser 1440×900 entity-list-table top state and mid-scroll column-selector state render correctly, zero console errors | pin output plus playwright MCP screenshots inspected in session; website commit `f6ff3be` pushed | pass B ts2339 |
| 2026-12-15 17:27 | entity-list-table pass B ts2339 ×33 | ✅ eliminated — `querySelector<HTMLElement>` generics on markup-verified `.ann-card` and datetime HTML nodes; three untyped-helper sites use contextual HTMLElement-or-null casts to avoid dragging SVG/helper typing families out of order; astro 109→79, ts2339 0, ts2347 0; latent ts2322 ×3 surfaced in datetime badges and queued as mop-up; pin 4/4 GREEN; visual datetime browser-mode proof zero console errors | pin output plus playwright MCP screenshot inspected in session; website commit `b5be810` pushed | latent ts2322 ×3 mop-up |
| 2026-12-15 17:35 | entity-list-table latent ts2322 ×3 mop-up | ✅ eliminated — three behavior-neutral `String()` wraps in datetime timezone badge opacity assignments; astro 79→76, ts2322 remains 0; pin 4/4 GREEN | exact diff 3+3; website commit `2184cb1` pushed | pass C ts2345 |
| 2026-12-15 17:44 | entity-list-table pass C ts2345 ×31 | ✅ eliminated — markup verification proved every `line-*` lookup maps to genuine `<line>` and every `dot-*` lookup to genuine `<circle>` (34/34 literal IDs plus all dynamic SUBS connector IDs); applied SVG casts only after that proof, plus `canvas` casts at the two wrapper calls verified against static `#canvas` markup and `String()` wraps for SVG width/height attributes. First scripted pass left 3 residual dynamic `info.lineId`/`info.dotId` cases; root-caused as object-property lookups in advfilter/colsel loops, then completed intra-class. astro 76→45, ts2345 0; pin 4/4 GREEN; visual datetime browser-mode proof shows annotation + connector active, zero console errors | pin output plus playwright MCP screenshot inspected in session; website commit `bf25e57` pushed | null family ts18047 |
| 2026-12-15 17:52 | entity-list-table null family ts18047 ×16 + ts2531 ×2 | ✅ eliminated — markup verification proved `track`, `screen-mock`, `content-area`, `canvas`, `src-row-1` and every SUBS `exId` static-present; assertions applied only at the 18 checker-reported expressions. Root cause was the known hoisted-function narrowing blindness for `update()` plus genuine non-null assumptions in `getExtractionTarget`/sort row height. astro 45→27, ts18047 0, ts2531 0; pin 4/4 GREEN; visual sorting-state proof shows descending row transforms and two annotation connectors active, zero console errors | pin output plus playwright MCP screenshot inspected in session; website commit `aceb50a` pushed | implicit-any ts7006 |
| 2026-12-15 18:00 | entity-list-table pass D ts7006 ×24 | ✅ eliminated — honest local `DemoSub` shape typed and applied to `SUBS`/wrapper helpers; `getExtractionTarget` params typed as `DemoSub` + `DOMRect`; annotation helpers typed as nullable HTML/SVG connector shapes with numeric opacity; latent numeric-opacity assignments converted with behavior-neutral `String()` and the 3 temporary `.ann-card` casts restored to `querySelector<HTMLElement>` now that helper params are typed. IMPORTANT method correction: empirical byte inspection proved this file is CRLF, not LF — multiline codemods must anchor `\r\n` here. astro 27→3, ts7006 0; pin 4/4 GREEN; visual view-mode proof shows card grid active with grid+toolbar annotations/connectors, zero console errors | pin output plus playwright MCP screenshot inspected in session; website commit `696cb5f` pushed | misc ts7053 + ts2304 |
| 2026-12-15 18:05 | entity-list-table final misc ts7053 ×2 + ts2304 ×1 — ENGINE CLEAN, astro GREEN | ✅ eliminated — sorting offset maps typed as honest `Record<number, number>`; `contentEl` investigated as an extraction-era stale identifier and the intended fallback restored to the markup-guarded outer `contentArea` via renamed `previewArea` (normal-path runtime unchanged because `src-table-scroll` already short-circuits). astro 3→0 — **whole repo `pnpm run check` reports 0 errors**; pin 4/4 GREEN; visual sorting-state and preview-panel proofs render correctly with active annotations/connectors, zero console errors | pin output plus playwright MCP screenshots inspected in session; website commit `eff9752` pushed | chain wiring |
| 2026-12-15 18:12 | postbuild orphan-gate violation surfaced by first chained build | ✅ REAL pre-existing SEO bug fixed — first `pnpm run build` proved the lifecycle order but `postbuild` correctly failed: sitemap advertised `/preview/dev-a|b|c/` in all six locales although these are internal developer-preview variants and only en/it routes even exist. Added the three preview paths to `EXCLUDE_PATHS`; second build postbuild gate GREEN for all six locales. This is the enforcement chain catching real drift exactly as designed | first build output: 18 orphan URLs; second build output: `check-orphans: OK — sitemap ⊆ internal link graph`; website commit `5c88cfd` pushed | chain wiring commit |
| 2026-12-15 18:12 | package.json lifecycle chain wiring | ✅ implemented exactly per Part C — `predev=check`, `prebuild=check && test:static`, `postbuild=check-orphans`, `test=check && vitest run`, recursion-free `test:static`, canonical `test:e2e`, `build:full`/`deploy` routed through `pnpm run build`. Baseline spec confirmed RED 8 failed/2 passed before edit; after wiring chain spec GREEN 10/10. `pnpm run test` GREEN (465 passed, 8 skipped). `pnpm run build` observably ran prebuild→check→test:static→build→postbuild and ended GREEN after the orphan fix. `pnpm run dev` also observably ran predev check before astro dev while restoring the agent-managed dev server | vitest/build/dev output in session; website commit `6e24e13` pushed | negative probe |
| 2026-12-15 18:18 | negative probe — prova del 9 enforcement | ✅ PASS — planted deliberate `ts2322` (`negativeProbeTypeViolation: number = 'chain-must-block-this'`) in `src/pages/sitemap.xml.ts`; `pnpm run build` invoked only `prebuild/check`, failed with exactly 1 error, and never reached `build`/`postbuild`. Violation removed; working tree clean; rerun `pnpm run build` GREEN through prebuild→check→test:static (465 passed, 8 skipped)→build→postbuild, `check-orphans: OK` | blocked-build and green-build outputs inspected in session; no persistent website diff | docs D5 approval |
| 2026-12-15 18:27 | persistent negative-probe spec retrofit | ✅ SPEC-FIRST hole closed — the probe is no longer only a deleted session mutation. Canonical `specs/toolchain-chain.spec.ts` now includes an executable temp-fixture proof that when `prebuild` fails, `pnpm run build` exits nonzero and the build script never executes (no `build-ran` marker). Combined with the static assertions binding the real repo's `prebuild` to `check && test:static`, this persistently codifies the end-user enforcement result. Chain spec 11/11 GREEN; `pnpm run check` 0 errors; `pnpm run test` GREEN 466 passed + 8 skipped | vitest output in session; website commit `82c7daf` pushed | docs D5 approval |
| 2026-12-15 20:06 | docs D5 alignment — enforcement doctrine + lifecycle documentation | ✅ DONE under full wrapper — doc receipts recorded before acting; user approval (`procedi`) followed exact proposed text; docs-contract spec written first and confirmed RED 4 failed/11 passed; implementation copied `docs/ai/enforcement-over-verification.md` byte-identical from canonical (raw sha256 `8bb029…868f`, LF-normalized digest pinned in spec) and updated AGENTS Commands/deploy/lifecycle-chain/Cloudflare `build:full` text exactly as approved. Spec GREEN 15/15 in session; end-user proof is direct doc surface inspection: `cmp` byte-identical plus AGENTS output shows gate rows and lifecycle section exactly as a developer reads them. No browser/HTTP surface exists for repo-local docs and no runtime path changed. Final `pnpm run test` GREEN — check 0 errors, 470 passed + 8 skipped | vitest/check/cmp/sed outputs in session; website commit `7d919db` pushed | Cloudflare dashboard verification |
| 2026-12-15 20:12 | Cloudflare dashboard verification attempt | ⏳ BLOCKED — no dashboard build-command truth observed. OAuth consent flow completed on user instruction; `wrangler whoami` now shows account `8697ecb810b2dddbca4ac0612ed9137d` with `account:read`; scripts-search reads worker `primebrick-v3-website` id `a493dc6da5c448519f955b7d383ec8ce`. But `GET /builds/workers/{id}` returns 403 because it requires granular `Workers CI Read/Write`, and Cloudflare authorization docs state `wrangler login` OAuth does not currently support granular authorization. Browser-tab automation is unavailable (`workspace ... is not on screen`). Per protocol this remains an access anomaly → STOP, user decision required before any dashboard mutation or dev-c resume | wrangler whoami/scripts-search/403 outputs; Cloudflare authorization docs in session | user chooses dashboard/manual proof or creates a Workers-CI-read API token |
| 2026-12-15 22:57 | Cloudflare dashboard verification — task 13 CLOSED | ✅ DONE — end-user dashboard proof of record: the user read Settings → Build/Builds on the live Cloudflare dashboard (agent opened the exact documented URL for account `8697ecb810b2dddbca4ac0612ed9137d`, worker `primebrick-v3-website`) and confirmed verbatim the Build command is exactly `pnpm run build:full`. No dashboard mutation needed or performed — the value was already correct. The API path stays impossible by Cloudflare design (wrangler OAuth cannot carry granular `Workers CI Read`; 403 proven and documented), so the governed browser-dashboard proof with the user per the doc receipts below is the verification of record. Consequence: Cloudflare production builds route through `pnpm install && pnpm run build`, so prebuild typecheck + static tests + postbuild orphan-gate are enforced on the production artifact path exactly as designed in Part C | user answer verbatim "pnpm run build:full" in session; dashboard settings URL opened in user browser | chain scope complete — dev-c wave resumes in feature-website-content-review.md per ratified order |

## Status: ⏳ REOPENED 2026-12-17 — CI-hermeticity defect (Part I below); original scope stays complete — Plan date: 2026-12-14 22:55 UTC / 23:55 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC — documentation deep-dive + empirical toolchain probes + debt census | ✅ done | 2026-12-14 | this file; probe evidence in ledger |
| 2 | USER DECISIONS D1-D5 ratified (see Part F) | ✅ done | 2026-12-15 | D1=6.0.3, D2=affrontare ora con analisi empirica per classi, D3=chain completa, D4=NIENTE Actions (utente: artefatti verificati nella build stessa come altri repo — solo verifica dashboard build:full), D5=si |
| 3 | typescript pin alignment 7.0.2→6.0.3 + lockfile refresh + empirical re-verify | ✅ done | 2026-12-15 | package.json exact pin `6.0.3`; check runs green |
| 4 | vitest testTimeout config (the 2 baseline-red files are slow-test flakes) | ✅ done | 2026-12-15 | `vitest.config.ts` testTimeout 30000; full suite green |
| 5 | RED spec: persistent chain-shape spec in specs/ before implementation | ✅ done | 2026-12-15 | `specs/toolchain-chain.spec.ts` RED before wiring, now 15/15 GREEN including persistent negative probe + docs contract |
| 6 | package.json chain wiring: predev/prebuild/postbuild/test/build:full/deploy + test:e2e alias | ✅ done | 2026-12-15 | website `6e24e13`; chain spec GREEN; full test/build GREEN |
| 7 | type-debt remediation per ratified strategy D2 | ✅ done | 2026-12-15 | all five demo engines clean; entity-list-table 269→0 |
| 8 | `pnpm run check` GREEN on real repo | ✅ done | 2026-12-15 | 0 errors measured after final misc pass |
| 9 | prova del 9 negative probe: introduce real type violation → chain BLOCKS it → remove → green | ✅ done | 2026-12-15 | blocked in prebuild before astro build; removal restored green build |
| 10 | docs alignment proposals written after user approval (D5) | ✅ done | 2026-12-15 | doctrine doc byte-identical; AGENTS lifecycle section + Commands rows; docs spec 15/15 GREEN |
| 11 | commit pending spec-debt fix (use-cases-developer-variants.e2e.ts, 74/74 green) once gates green | ✅ done | 2026-12-15 | website working tree clean; no uncommitted spec-debt file remains — semantic dev-c debt tracked in content-review plan |
| 12 | CI quality-net workflow if D4 ratified | ⏭️ void — D4 never ratified | — | row 2 user decision: NIENTE Actions — Cloudflare build itself is the verified artifact path |
| 13 | Cloudflare dashboard verification: build command = `pnpm run build:full` | ✅ done | 2026-12-15 | user-confirmed live dashboard proof: Build command is exactly `pnpm run build:full`; no mutation needed |
| 14 | ledger + commits + push every turn | ✅ done | 2026-12-15 | honored every turn of the plan, including this closure |

---

## Part A — Root cause and evidence (TIC completed)

### A.1 Why `astro check` crashes

`@astrojs/language-server` (2.16.11 via @astrojs/check 0.9.9) calls
`this.ts.findConfigFile(searchPath, this.ts.sys.fileExists)` at check.js:162.
**typescript@7.0.2 does not expose `ts.sys`** — the JS compiler API surface was
removed in the TS7 native port. The crash happens BEFORE any project file is
analyzed: it is a toolchain incompatibility, never a code error.

typescript has been pinned `7.0.2` since the scaffold commit `32702a1`
(2026-07-12) — **the gate was born broken and nobody ever noticed because
nothing anywhere invoked it**: no predev, no prebuild, no test chain, no CI,
and the Cloudflare production build runs `build:full` which never included it.

### A.2 The ecosystem standard is 6.0.3 — verified

EVERY other Primebrick repo (FE, BE, SDK, DAL, UI, Core, US services) pins
`typescript: 6.0.3` and their typecheck gates run green daily in dev/build/CI.
The website is the lone outlier. TS6 exposes the full classic API (`ts.sys`,
`findConfigFile` — empirically verified). Aligning the website to 6.0.3 is not
a downgrade to an arbitrary older version: it is alignment to the ecosystem's
certified standard.

### A.3 Probe result — the fix works, and reveals the real debt

Temp copy of the full website with ONLY `typescript 7.0.2→6.0.3` changed:
- `astro check` **runs to completion in ~30s** (was: instant crash)
- `astro build` still green (no regression)
- pnpm pre/post hooks fire correctly (chain mechanism viable)

But the now-living gate tells the truth: **455 errors, 0 warnings, 87 hints
across 116 files** — type debt accumulated invisibly since July BECAUSE the
gate never ran. This is exactly the "drift enters invisibly" scenario the
other repos' CI nets exist to prevent.

### A.4 Type-debt census (measured, not estimated)

| pocket | errors | files | nature |
|---|---|---|---|
| `src/scripts/demo/*-scroll.ts` | ~418 | 4 files (entity-list-table 277, shell 74, versions 35, exports 32) | legacy browser animation engines hand-extracted from HTML inline IIFEs — entity-list-table-scroll.ts alone is 157KB. NOT generated, hand-written loose DOM code |
| `src/pages/[lang]/demo/*.astro` | ~37 | 5 demo pages | demo marketing pages embedding those engines |
| `specs/` (vitest + playwright e2e) | ~24 | spec files | typical strict-mode test-code issues: implicit-any evaluate callbacks, possibly-undefined evaluate returns |
| product surface (pages, components, content.config) | remainder (~40-60) | content.config.ts 5, index/thank-you/contact/use-cases pages ~2-5 each, openapi-proof 12, events-proof 2, dev-c 3 | real product type errors — small, fixable |

Dominant codes: ts2322×180 (type assignment — mostly `style.x = number` vs
string), ts18047×89 (possibly null), ts6133×80 (unused vars), ts2345×51,
ts2339×50, ts7006×31 (implicit any params).

### A.5 `pnpm test` is also red at baseline — but shallowly

2 test files fail ONLY because they run live re-extraction inside the test and
hit the vitest default 5s timeout boundary. With `--testTimeout=30000` they
pass 15/15 in 3.55s. Fix = vitest config timeout, not test rewrites.

### A.6 The hidden chain break in production wiring

`build:full` = `pnpm install && astro build && node scripts/check-orphans.mjs`
invokes `astro build` **directly** — NOT `pnpm run build`. Even after adding a
`prebuild` hook, the Cloudflare production build would bypass it entirely.
Same for `deploy` = `astro build && wrangler deploy`. The rewiring must route
everything through `pnpm run build` so lifecycle hooks always fire.

### A.7 check-orphans is already enforcement-minded

`scripts/check-orphans.mjs` header: "Post-build SEO check — enforcement, not
verification." The repo already speaks the doctrine vocabulary for SEO — the
same standard simply never got applied to typecheck. Natural home: `postbuild`
hook (it needs `dist/client`, so it must run after build, as it does today).

---

## Part B — Scope and non-goals

**IN SCOPE**: typescript alignment, vitest timeout fix, package.json chain
wiring, type-debt remediation (size per D2), persistent chain spec, negative
probe, docs alignment proposals, CI quality net (if ratified), commit of the
pending spec-debt fix.

**OUT OF SCOPE — explicitly NOT this task**:
- eslint introduction (no eslint setup exists in this repo; separate evaluation)
- check-standards profile for Astro (no fitting profile exists consumer/lib/fe; creating one is an sdk-level task)
- sync-scripts doc drift in AGENTS.md (noticed, ledgered in Part E note — separate fix)
- upgrading @astrojs/check 0.9.9→0.9.12 (optional — NOT needed for the fix: probe proves 0.9.9+ts6 works)
- dev-c content waves (frozen until this closes or user ratifies exception)

---

## Part C — Proposed chain shape (for ratification D3)

```json
"scripts": {
  "predev": "pnpm run check",
  "dev": "astro dev",
  "prebuild": "pnpm run check && pnpm run test:static",
  "build": "astro build",
  "postbuild": "node scripts/check-orphans.mjs",
  "preview": "astro preview",
  "check": "astro check",
  "test": "pnpm run check && vitest run",
  "test:static": "vitest run",
  "test:e2e": "playwright test",
  "build:full": "pnpm install && pnpm run build",
  "deploy": "pnpm run build && wrangler deploy"
}
```

Rationale per line:
- `predev` — typecheck before dev server starts: the dev checkpoint, same as FE/BE/US. Cost ~30s, consistent with ecosystem doctrine (FE predev is heavier).
- `prebuild` — typecheck + static specs before EVERY build. Since pnpm hooks fire on `pnpm run build` (verified), any path that routes through it inherits the gates.
- `build` — unchanged: `astro build` only.
- `postbuild` — check-orphans moves here from inside build:full: it needs dist/, and now EVERY build everywhere gets the SEO gate, not only full builds.
- `test` — chains typecheck before vitest, exactly like BE (`test: check && standards && vitest`).
- `test:static` — plain vitest for use inside prebuild without recursion.
- `test:e2e` — canonical alias for playwright (today invoked ad-hoc via npx). NOT chained into build: needs live server+browser, second-net by doctrine, run per commit-verification in session.
- `build:full` — `pnpm install && pnpm run build` — routes through the lifecycle so Cloudflare production inherits prebuild+postbuild. THE critical rewiring.
- `deploy` — same rewiring.

Enforcement logic: nobody can dev/build/test/deploy without the gates — the
gates stop being commands you choose to run and become construction of the
pipeline itself.

---

## Part D — RED spec contract (before any implementation)

End-user: the developer/agent working on this repo. Observable results, not
mechanisms. Persistent deliverable: **`specs/toolchain-chain.spec.ts`** (vitest,
canonical location with the other static specs).

The spec pins the chain as executable truth — RED now because the chain does
not exist:

1. `typescript` is pinned exactly `6.0.3` in package.json — no ranges
2. `predev` exists and runs the typecheck gate before dev
3. `prebuild` exists and runs typecheck + static specs before build
4. `postbuild` runs check-orphans
5. `build:full` routes through `pnpm run build` — never `astro build` directly
6. `deploy` routes through `pnpm run build` — never `astro build` directly
7. `test` chains the typecheck gate before vitest
8. `test:e2e` alias exists for playwright
9. a vitest config or per-file timeout covers the slow extraction specs (no 5s-boundary flake)

Session-level GREEN proofs (run in TOC, evidence in ledger):
- `pnpm run check` exits 0 on the real repo
- `pnpm test` green
- `pnpm run build` green and observably runs the hooks (output order visible)
- **negative probe**: plant a deliberate type violation in a scratch product
  file → `pnpm run build` FAILS before building → remove it → green again.
  This is the prova del 9: enforcement the user can see, not a spec rumor.

---

## Part E — Docs alignment proposals (D5 — written only after approval)

The website lacks the canonical doctrine doc the rest of the ecosystem shares.
Proposals to be written ONLY after explicit user approval (docs are contract):

1. **new `docs/ai/enforcement-over-verification.md`** — verbatim copy of the
   canonical text shared by FE/BE/US/SDK/DAL/UI/Core (sha-identical file), so
   the doctrine physically exists in this repo too.
2. **AGENTS.md Commands table** — add `check`, `test`, `test:e2e` rows and the
   chain note ("gates are lifecycle-chained; you never run them optionally").
3. **AGENTS.md commit cadence** — already correct in spirit; verify wording
   matches the now-working gates.
4. noticed drift (NOT fixed here, ledgered): AGENTS.md "Sync scripts run in
   GitHub Actions CI" is stale since 4ee120f moved sync into the CF build —
   separate doc-fix proposal.

### D5 execution doc receipts (2026-12-15 — read before acting)

- `primebrick/AGENTS.md:8-10` — workspace governance files are never written without explicit user approval; the user answered `procedi` after the exact proposed D5 text, which is the approval gate for the repo docs writes below.
- `primebrick/AGENTS.md:53-57` — canonical enforcement doctrine is expected physically at `docs/ai/enforcement-over-verification.md` in each repo.
- `primebrick-v3-website/AGENTS.md:11-14` — repo docs are contract; changes require proposed text plus approval (satisfied as above).
- `primebrick-v3-website/AGENTS.md:49-60` — current Commands table lacks the `check`, `test`, `test:static`, `test:e2e` gate rows and still documents deploy as an expanded command.
- `primebrick-v3-website/AGENTS.md:71` — stale text says `build:full` runs `pnpm install && astro build`, contradicting the wired lifecycle.
- `primebrick-fe-v3/docs/ai/enforcement-over-verification.md:1-27` — canonical doctrine text to copy verbatim; bytes are CRLF and raw sha256 `8bb029597aeee268655a7868821f9a5fae4c7d419478a39c54dcefe6e333868f`, identical across FE/BE/US/SDK/DAL/UI/Core. The persistent spec pins the LF-normalized digest `ed93d3b5b4adb94efe91c45e873529e6aceba447b38437cfe5e06e106ebbfae9` because git checkout line endings are platform-dependent.
- `primebrick-workspace/ai-plans/bugfix-website-verification-chain.md:285-289` — ratified D5 scope: verbatim doctrine copy plus Commands-table/chain-note documentation.

D5 end-user contract before implementation: a developer/agent reading this repo can find the enforcement doctrine locally and can read accurate, non-optional lifecycle commands in AGENTS.md. The persistent RED spec is added to `specs/toolchain-chain.spec.ts` before any docs write.

### Cloudflare verification doc receipts (2026-12-15 — read before dashboard proof)

- `primebrick-v3-website/AGENTS.md:86-98` — the dashboard build command must be exactly `pnpm run build:full`; the concatenated chain must stay in `package.json`, never in the dashboard.
- `primebrick-v3-website/AGENTS.md:100-105` — push to `main` is documented as triggering Cloudflare® Worker CI auto-deployment through the GitFlow release path.
- `primebrick-workspace/ai-plans/bugfix-website-verification-chain.md` task row 13 — remaining governed proof: user confirms or fixes the dashboard build command.
- Cloudflare Workers Builds documentation, `Configuration` (`https://developers.cloudflare.com/workers/ci-cd/builds/configuration/`) — build command is a Workers Builds configuration value; deploy command may invoke a package.json script.
- Cloudflare API spec read in session — `GET /accounts/{account_id}/builds/workers/{script_tag}` is the read endpoint for Worker build configuration; API access is currently blocked locally by missing account id/scope, so browser-dashboard proof with the user is the governed path.

---

## RIPARTENZA SESSIONE VERGINE — leggi solo questo blocco (aggiornato 2026-12-15 22:57 — PIANO COMPLETO, ripresa dev-c in feature-website-content-review.md)

### Stato live esatto
- website branch `feature/investors-rewrite-sources`, HEAD pushato `7d919db`
  ("docs(toolchain): document lifecycle enforcement gates"); parent `82c7daf`
  (persistent negative-probe spec), poi `6e24e13` (chain wiring), `5c88cfd`
  (fix SEO sitemap preview variants) ed `eff9752` (entity-list-table CLEAN)
- working tree website PULITO — niente di non committato
- workspace branch `feature/nav-virtual-groups-red-specs`; attenzione: altre lane
  possono sporcare il workspace, committare sempre selettivamente solo questo piano
- typescript 6.0.3 pinned; `pnpm run check` è **GREEN: 0 errors** sul repo reale
- vitest.config.ts esiste con testTimeout 30000
- spec chain `specs/toolchain-chain.spec.ts`: **15/15 GREEN** — include la
  prova persistente negative-probe e il contratto docs D5; non esiste più
  nessuna tasca RED intenzionale nel test suite statico
- behavioral pin `specs/e2e/demo-scroll-behavior.e2e.ts` + fixture
  `specs/fixtures/demo-scroll-baseline.json` restano la guardia invariante delle
  pagine demo; ultimo run 4/4 GREEN
- demo-engines TUTTI CLEAN: openapi-proof, exports-scroll, versions-scroll,
  shell-scroll, entity-list-table-scroll (quest'ultimo 269→0)
- dev server :4321 è agent-managed nella shell `website-dev-4321`; è stato
  riavviato dopo il wiring perché il reload Vite aveva rotto la cache optimize-deps.
  Ora risponde 200 su `/en/` e `/en/demo/entity-list-table/`. Non uccidere processi
  utente; riavviare solo quello agent-managed se torna in errore optimize-deps.

### Evidenze fine sessione 2026-12-15 (per la sessione vergine)
- entity-list-table chiuso per classi: ts2322 ×160 (`f6ff3be`), ts2339 ×33
  (`b5be810`), ts2322 latente ×3 (`2184cb1`), ts2345 ×31 (`bf25e57`), null family
  (`aceb50a`), ts7006 ×24 (`696cb5f`), misc finale ts7053×2+ts2304×1 (`eff9752`).
  Pin comportamentale 4/4 GREEN tenuto dopo ogni pass; verifiche visuali browser
  fatte sulle fasi toccate con zero console errors.
- wiring chain completato in package.json (`6e24e13`) esattamente nella shape Part C:
  predev check; prebuild check+test:static; postbuild check-orphans; test
  check+vitest; test:static recursion-free; test:e2e alias; build:full e deploy
  passano per `pnpm run build`.
- la prima build chainata ha fatto esattamente il suo lavoro: postbuild ha bloccato
  18 URL orfani `/preview/dev-a|b|c/` pubblicati nel sitemap in tutte le lingue
  anche se sono preview interne e le rotte esistono solo en/it. Fix SEO in
  `5c88cfd`: quei tre path ora sono in `EXCLUDE_PATHS`.
- prove già fatte dopo wiring/docs: chain spec 15/15 GREEN; `pnpm run test` GREEN
  470 passed + 8 skipped; `pnpm run build` GREEN con ordine osservato
  prebuild → check → test:static → build → postbuild → check-orphans OK;
  `pnpm run dev` ha observabilmente eseguito predev check prima di astro dev.
- negative probe COMPLETATA: violazione `ts2322` piantata in `sitemap.xml.ts`,
  `pnpm run build` bloccato in prebuild prima di astro build; rimozione ripristinata
  e build ritornata GREEN. La prova ora è anche persistente nella chain spec
  (fixture temp: `prebuild` fallisce → build mai eseguito).
- docs D5 COMPLETATA in `7d919db`: doctrine doc copiato byte-identico, AGENTS.md
  aggiornato con Commands rows + Verification lifecycle chain + build:full corretto;
  contratto persistente nella chain spec.
- PIANO COMPLETO 2026-12-15 22:57: verifica dashboard Cloudflare CHIUSA — l'utente
  ha letto Settings → Build/Builds sul dashboard live e confermato che il build
  command è esattamente `pnpm run build:full`; nessuna mutazione necessaria.
  Tutti i task governati sono chiusi (task 12 void perché D4 mai ratificato —
  decisione utente NIENTE Actions). NOTA LANE: nel frattempo la lane parallela
  product-story ha avanzato HEAD website a `8967c1f` sopra `7d919db` — chain
  work intatto come antenato, working tree website pulito.
- PROSSIMO PASSO GOVERNATO: nessuno in questo piano — la dev-c content wave
  riprende nel piano `feature-website-content-review.md` secondo l'ordine
  ratificato. Debito verbatim aperto lì: 4 spec stale in
  use-cases-developer-variants.e2e.ts, reorder errors-after-events, OTel teaser
  bullet, spec-pin hotfix svg escaped; epica entity→FE alle righe 1242/1279.

### Verifica rapida di riallineamento (2 min, falla sempre)
1. `cd primebrick-v3-website && git log -1 --oneline` → deve essere >= 7d919db
2. `pnpm run test` → atteso GREEN; al checkpoint 470 passed + 8 skipped. Le
   extraction specs richiedono il dev server su :4321 — se non gira, fallimenti
   transitori NON sono regressioni; verifica `netstat -ano | findstr :4321`
3. `pnpm run check` → atteso **GREEN: 0 errors**

### Decisione utente exports — RISOLTA 2026-12-15
**opzione A ratificata**: copiare in `src/i18n/exports-translations.ts` le chiavi
già approvate in `src/i18n/entity-list-table-translations.ts` (`statusDeleted`,
`tableHeaderDeletedAt`, `cardSelectAll`, `cardSortBy`, `cardInOrder`,
`paginationPageSize`) in tutte le sei lingue. Non è copywriting nuovo; completa il
blocco “Missing mock keys” già esistente nel file exports.

### Ordine di ripresa (NON rinegoziare senza utente)

**DECISIONE UTENTE 2026-12-16 (ratifica priorità, opzione A)**: la chain si
chiude PRIMA, la dev-c content wave con l epica entity→FE resta in coda DOPO —
confermato binding. Attenzione: l epica FE è verbatim in
feature-website-content-review.md:1242/1279 (IANA, REFERENCE LINK/@ref, PAGES
KIND, NAVS, ELT, DICT, FORM, CASCADE FACILE, FSE/SECURED) — alla ripresa della
wave dev-c il debito aperto è: 4 spec stale in use-cases-developer-variants.e2e.ts,
reorder errors-after-events, OTel teaser bullet, spec-pin hotfix svg escaped.
Non perdere: è la richiesta esplicita dell utente.
1. ✅ fix exports.astro secondo opzione A — DONE, committed+pushed website `e19759a`:
   spec live RED→GREEN ×6, `exports_astro_errors 0`, prova HTTP ×6 PASS.
2. ✅ demo-engines remediation per classi — DONE 2026-12-15: tutti e 5 i motori
   puliti, pin 4/4 GREEN tenuto a ogni pass, verifica visuale browser per classi/
   fasi toccate.
3. ✅ `pnpm run check` GREEN completo — DONE 2026-12-15: 0 errors sul repo reale.
4. ✅ wiring chain in package.json — DONE website `6e24e13` nella shape esatta
   Part C (predev/prebuild/postbuild/test/test:static/test:e2e, build:full+deploy
   attraverso `pnpm run build`)
5. ✅ chain-spec 15/15 GREEN + vitest completo GREEN in sessione — 470 passed + 8 skipped
6. ✅ prova del 9 NEGATIVA — DONE 2026-12-15: violazione ts2322 piantata, chain
   blocca in prebuild prima di astro build, rimozione → build verde
7. ✅ docs D5 — DONE website `7d919db`: `docs/ai/enforcement-over-verification.md`
   copia verbatim + sezione chain/Commands rows in AGENTS.md, spec docs GREEN
8. ✅ verifica dashboard Cloudflare — DONE 2026-12-15: utente conferma build
   command esattamente `pnpm run build:full` sul dashboard live; piano
   verification-chain COMPLETO
9. PROSSIMO GOVERNATO: ripresa wave dev-c (reorder errors-after-events RED-first) —
   il piano contenuti è feature-website-content-review.md

### Warning operativi
- dev server :4321 attualmente agent-managed nella shell `website-dev-4321` dopo
  restart autorizzato; mai killare processi utente. Le extraction specs lo usano
  via HTTP. Se ricade in errore Vite optimize-deps, riavviare solo la shell agent-managed.
- corsi paralleli utente attivi su altri repo/lane (FLE, polyglot, module-label) —
  non toccare MAI file fuori dal task
- astro check output TRONCA le liste per-file oltre certe dimensioni: i totali sono
  affidabili, i conteggi per-file vanno verificati con parsing dedupe (script in
  temp/debt-analysis/census.py come riferimento — ricreare se temp pulito)
- commit cadence: ogni turno che modifica sorgenti committa+pusha (regola website)

---

## Part H — EXECUTION LEDGER (2026-12-15/16 session)

### Done this session
- RED chain spec written: `specs/toolchain-chain.spec.ts` — initially RED genuine,
  then 8/10 RED-by-design until wiring; after `6e24e13` it is 10/10 GREEN
- typescript 7.0.2 → 6.0.3 pinned + lockfile refreshed — `astro check` now RUNS to
  completion in the real repo (was: instant crash)
- `vitest.config.ts` created: testTimeout 30000 (extraction-spec boundary flake cured)
- **type-debt census precise** (dedupe note: astro check output truncates per-file
  lists — totals reliable, per-file counts approximate):
  baseline 457 errors/116 files → after round-1 remediation **417**, but the
  distribution changed completely:
  - product surface: 60 → **1** (then fixed — verify pending)
  - specs: 27 → **1** (then fixed — verify pending)
  - demo-pages: 37 → 12 all in `exports.astro` (see REAL BUG below)
  - demo-engines: 419 → ~378 (untouched so far)
- product-surface remediation applied (all mechanical, per-class proven):
  - ts6133 unused scaffold vars removed across 11 astro pages (version/homeHref/
    contactHref/thankyouHref/docsPath — genuinely unused, template-aware checker)
  - events-proof.astro: duplicate `paraD` keys x2 removed (byte-identical dup lines,
    real merge accident — TS was right)
  - RotatingHeadline.svelte: props typed `readonly` — root cause was translations
    `as const` producing readonly arrays (correct fix component-side, no cast)
  - content.config.ts: z import split to `astro/zod` (deprecated astro:content re-export)
  - openapi-proof/dev-c iconifyAI: explicit any annotations (recursive copy transform)
  - openapi-proof script: HTMLElement casts for querySelectorAll results
  - cloudflare:workers ambient shim `src/types/cloudflare-workers.d.ts` — deliberate
    choice over @cloudflare/workers-types global inclusion (it clobbers DOM lib
    types in hybrid codebases); shim types exactly the env surface used
  - spec test-typing: null-assertions/guards/param annotations in e2e spec,
    funding-sources `it` shadow-rename to `itStore`, home-production unused removal,
    i18n-parity string-index casts

### REAL BUG FOUND BY THE GATE (evidence the gate matters)
`src/pages/[lang]/demo/exports.astro` references copy keys `statusDeleted`,
`tableHeaderDeletedAt`, `cardSelectAll`, `cardSortBy`, `cardInOrder`,
`paginationPageSize` on `et` = exportsTranslations — but those keys only exist in
`entity-list-table-translations.ts` (copy-paste between demo pages). At runtime the
bindings render EMPTY — deleted-row badges and card labels invisible in production
today. NOT a mechanical fix: content-semantics decision (add keys to
exports-translations it+en vs remove dead template sections). RESOLVED 2026-12-15
with user ratified opzione A: the six existing approved keys were copied into
`exports-translations.ts` in all six locales; persistent live HTTP spec
`specs/exports-demo-labels.spec.ts` went RED→GREEN in session and astro check
reports zero residual exports.astro errors.

### demo-engines empirical per-class analysis (user directive "approfondisci empiricamente come")
Census of ~378 remaining errors in 4-5 legacy scroll-animation engines
(entity-list-table-scroll.ts ~157KB hand-extracted, shell-scroll.ts, exports-scroll.ts,
versions-scroll.ts):
- **ts2322 x180** — dominant pattern: `style.x = number` legacy JS coercion. DOM
  coerces automatically; `String()` wrap is byte-identical runtime semantics →
  MECHANICAL-SAFE class. Sub-pattern: `string|number` unions — same wrap.
- **ts18047 x89** — possibly-null DOM refs on elements the engine itself builds.
  Non-null assertion is runtime-neutral and idiomatic for self-built DOM →
  MECHANICAL-SAFE. Small subset may be genuine querySelector-miss probes — needs
  per-site eyeball during the pass (guard vs assert decision per case).
- **ts2345 x47** — mixed family: null-mismatch (same as above) PLUS the risky
  minority: `HTMLElement` passed where `SVGLineElement` expected. If selectors
  provably select SVG lines, assertion-cast is honest; needs PER-SITE verification —
  this is the class that must NOT be blind-fixed.
- **ts2339 x39** — `.style`/`.dataset` on bare Element → HTMLElement typing, mechanical.
- **ts7006 x24 + 6133/7053/misc** — implicit-any params in internal helpers,
  unused vars → mechanical.
VERDICT: ~85% mechanical-safe, ~15% needs per-site eyeballing (SVGLineElement family
+ ambiguous null probes). NOT a multi-week effort: 1-2 focused sessions with
codemod-style passes per class + visual verification of the 4 animation pages after
(scroll behavior must be pixel-identical — verify in browser, never assume).

### Remaining (in order)
1. ✅ RESOLVED 2026-12-15: inventory regenerated via official script — captured both
   the heartlink drift AND the latent exports-labels drift; spec GREEN 4/4
2. ✅ demo-engines remediation — DONE 2026-12-15, `astro check` GREEN.
   openapi-proof CLEAN (0), exports-scroll CLEAN (30→0), versions-scroll CLEAN
   (33→0), shell-scroll CLEAN (68→0), entity-list-table-scroll CLEAN (269→0).
   All per-class passes committed separately, pin GREEN throughout, visual
   browser verification per engine passed. entity-list-table passes: ts2322 ×160
   (`f6ff3be`, 269→109), ts2339 ×33 (`b5be810`, 109→79), latent ts2322 ×3
   (`2184cb1`, 79→76), ts2345 ×31 (`bf25e57`, 76→45), null family
   ts18047×16+ts2531×2 (`aceb50a`, 45→27), ts7006 ×24 (`696cb5f`, 27→3), final
   misc ts7053×2+ts2304×1 (`eff9752`, 3→0). Pin stayed 4/4 GREEN throughout. Same method:
   pass per class, check run after each, commit per class, visual verification
   at the end.
   METHOD NOTES learned on shell+versions+entity-list-table: (a) do NOT assume
   line endings — inspect bytes first. entity-list-table-scroll.ts is CRLF on
   this checkout, so multiline match scripts must anchor \r\n there; count-verify
   and write only on full match; (b) pin spec can catch Vite mid-HMR reload right after an edit —
   re-run isolated before concluding regression (observed once: spurious 3-passed
   then 4/4 GREEN isolated); (c) versions key analysis: `ex-field-diff` element
   does NOT exist in markup by design (that sub annotates the version panel
   directly) and the field-diff branch always terminates with return — therefore
   ALL post-guard exEl uses are truthfully non-null, assertions honest not blind;
   (d) shell key analysis: positions arrays typed structurally (`Array<{el...}>`,
   `Record<string, {...}>`), existing undefined guards already handle lookups —
   typing is honest, zero behavior delta.
3. ✅ chain wiring in package.json (Part C shape) — DONE, chain spec GREEN
4. ✅ negative probe (planted type violation blocked) — DONE
5. docs per D5 + AGENTS.md chain section
6. dashboard verification with user (build:full)
7. commit pending lanes, push, resume dev-c content wave

### Verification state at this checkpoint
- exports opzione A: persistent live HTTP spec RED→GREEN in session; prova del 9
  HTTP ×6 PASS; astro check exports.astro errors 12 → 0
- vitest: full suite GREEN after wiring + persistent negative probe + docs contract — 470 passed + 8 skipped; chain spec 15/15 GREEN
- astro check: **GREEN — 0 errors on the real repo** after entity-list-table
  final misc pass (ts7053×2+ts2304×1); all five demo engines are CLEAN. Chain
  wiring, negative probe and docs D5 are done; Cloudflare dashboard verification
  with the user is the next governed step
- demo-scroll behavioral pin: `specs/e2e/demo-scroll-behavior.e2e.ts` 4/4 GREEN —
  visitor-visible invariant held byte-identical through every pass of all pinned
  demo pages (entity-list-table, shell, versions, exports)

## Part F — USER DECISIONS — RESOLVED 2026-12-15

RESOLUTIONS: D1=6.0.3 ratified · D2=face the debt NOW with empirical per-class
analysis (user verbatim "affrontiamolo e approfondisci empiricamente come") —
no blind fixing, no bulk exemption without evidence · D3=full chain ratified ·
D4=DROPPED — user observation correct: other repos verify artifacts in the
build itself before release; with the chain inside `pnpm run build` the
Cloudflare production build IS the verified artifact path, Actions would be
duplication. Residual: dashboard build-command verification only · D5=ratified.

Original decision framing preserved below for the record.

**D1 — typescript target version.** Recommendation: `6.0.3` (ecosystem-certified
standard everywhere else; probe-verified). Alternative: keep 7.x and wait for
upstream language-server support — REJECTED by evidence (no compatible version
exists today; the whole ecosystem is on 6 anyway). @astrojs/check stays 0.9.9
(probe-verified working) unless user wants the optional 0.9.12 bump.

**D2 — type-debt remediation strategy.** The 455 errors breakdown is in A.4.
Options:
- **A. Full strict remediation now** — fix everything including the 4 legacy
  demo engines (~418/455). Honest but huge: blind strict-null fixes in 157KB of
  animation code risk visual regressions; each demo page needs visual re-verify.
  Multi-session scope expansion.
- **B. RECOMMENDED — strict gate now, legacy pocket exempted visibly**: fix all
  product-surface + spec errors in this task (est. ~60-80, mechanical); the 4
  demo-scroll engines get explicit `// @ts-nocheck — legacy scroll-engine,
  debt: <plan-ref>` headers (visible exemption, never silent exclusion);
  demo .astro page errors fixed where small. A follow-up debt plan for the
  demo engines is opened and linked. Gate strict everywhere else from day one.
- **C. tsconfig exclusion of demo+specs** — NOT recommended: invisible
  exclusion contradicts the exemption-with-reason doctrine; listed for
  completeness only.

**D3 — chain shape** as in Part C. Alternative: lighter predev (skip check in
predev, keep it in prebuild/test only) — faster dev start, weaker enforcement.
Recommendation: full Part C shape (ecosystem-consistent).

**D4 — CI quality net.** Add `.github/workflows/ci.yml` running typecheck +
static tests on push develop/feature + PRs (quality only — Cloudflare remains
the sole deploy path; the July removal of deploy workflows stays correct).
Recommendation: yes — it is the "drift never enters invisibly" net the other
repos all have, and this repo's history proves what happens without it.

**D5 — docs alignment** as in Part E. Recommendation: yes, all three.

---

## Part G — Execution order (ratified 2026-12-15)

ORDER CONSTRAINT: chain wiring comes AFTER the type debt is fixed — wiring
first would leave intermediate commits with a red-blocking build. The chain
spec stays RED through the remediation and flips GREEN only at wiring.

1. RED: write `specs/toolchain-chain.spec.ts` → run → RED visible (chain absent)
2. typescript pin 7.0.2→6.0.3 + pnpm install + lockfile refresh
3. vitest timeout config (testTimeout 30000)
4. **empirical debt analysis per error class** — user directive "approfondisci
   empiricamente come": classify every error pocket, determine the correct fix
   strategy per class WITH evidence (never blind), THEN fix. Order:
   a. product surface (~40-60) — mechanical, some may be real bugs: examine each
   b. specs (~24) — test-typing mechanical
   c. demo engines (~418 in 4 files) — deep analysis FIRST: error pattern
      census, determine if mechanical-safe patterns exist (style=number→String,
      null-guards) or if structural; fix with visual verification of the
      animation pages, or escalate back to user if risk is real
5. iterate `pnpm run check` to GREEN — the long pole
6. package.json chain wiring (Part C shape) + verify hooks fire in output order
7. chain spec GREEN + full vitest GREEN in session
8. negative probe (prova del 9): planted type violation → build BLOCKS → remove → green
9. docs per approval (D5)
10. commit pending use-cases-developer-variants.e2e.ts spec-debt fix + push all
11. dashboard verification with user (build command = pnpm run build:full)
12. close: resume dev-c content wave (reorder errors-after-events RED-first)


---

## Part I — CI-HERMETICITY DEFECT (reopened 2026-12-17 — release 3.16.1 blocked)

### Evidence (TIC — all verified this session)

The release/3.16.1 Cloudflare build FAILED at `test:static` — first time the
ratified chain ever ran in a clean environment (3.16.0 predates the prebuild
gate: `git show 3.16.0:package.json` has NO prebuild — verified). 209/490
tests failed, in three environment-coupling classes:

- **Class A — live-server specs** (the majority): fetch `localhost:4321` —
  `ECONNREFUSED` in CI. Locally they pass only because the user dev server is
  up. The suite is a workspace artifact, not a repo artifact. CI log verbatim:
  `connect ECONNREFUSED 127.0.0.1:4321` across ~20 spec files.
- **Class B — workspace-cross spec**: `specs/brand-canon.spec.ts:27` reads
  `D:/git/primebrick/primebrick-fe-v3/static/logo-full-dark.svg` — an absolute
  path hardcoded to the user machine. Cannot pass in CI BY CONSTRUCTION, and
  cannot pass on any other machine either. It is a workspace-consistency
  invariant (website assets byte-identical to the FE product canon), never a
  repo-local invariant.
- **Class C — API endpoint specs** (investors-access/verify/download,
  turnstile): hit `/api/*` — they need the astro server with platformProxy
  but no real secrets (negative-path tests). Same coupling as Class A,
  fixed by the same cure; risk on KV emulation verified empirically in TOC.

Root cause: the chain was designed for enforcement (correct) but its test
surface was authored against the live workspace and never once validated in
a clean environment — a latent defect of THIS plan's original scope, exposed
by the first real CI run. D4 (no GitHub Actions) is untouched: the Cloudflare
build remains the verified artifact path — which is exactly why the artifact
path itself must be able to pass.

### Ratified-shape constraints

- The negative-probe contract (`specs/toolchain-chain.spec.ts`: prebuild
  failure blocks the build) is NOT renegotiated — the gate stays exactly as
  ratified. Moving tests post-build or skipping them in CI would weaken the
  gate = forbidden by doctrine. The fix makes the SPECS hermetic, never the
  gate weaker.
- Dev-server rule (`.devin/rules/dev-server.md`): never kill/disturb the
  user dev server on 4321 — the harness REUSES it when present.

### Design (for user ratification)

- **D1 — hermetic server harness**: vitest boot infrastructure ensures a
  server before any spec runs: (a) `BASE_URL` explicitly set → use as-is;
  (b) something already listening on 4321 → reuse, never disturb;
  (c) nothing there → boot `astro dev` on an ephemeral port, wait for
  ready, inject the base URL into the spec workers, tear down at suite end.
  Uniform behavior locally and in CI — no CI-env-var special casing.
  Cost note: cold astro dev compiles routes on demand — acceptable in CI
  (measurable, est. +1-2min), zero cost locally when dev server already up.
- **D2 — brand-canon environment-gated**: sibling path resolved RELATIVE to
  the website repo (`../primebrick-fe-v3/static`), `describe.skipIf` when the
  sibling checkout is absent. Honest: it is a workspace invariant — where the
  workspace exists it enforces, in CI there is nothing to enforce against.
- **D3 — env propagation mechanism**: first TOC step is an empirical probe
  of how the ephemeral base URL reaches spec workers (vitest config-time vs
  globalSetup mutation) — mechanism decision by probe, not assumption.

### Execution order (TOC)

1. probe env propagation mechanism (D3) — smallest proof
2. implement harness (D1) + rewire spec base-URL resolution where needed
3. brand-canon gate (D2)
4. GREEN locally ×2 modes: dev-server-reuse AND forced-ephemeral simulation
5. prova del 9 on the real artifact path: commit → push → hotfix release
   3.16.2 → watch the Cloudflare build log go GREEN end-to-end
6. production verification: dev-c 200 + the 3.16.x markers live

### Ledger

| ts | what | verdict |
|---|---|---|
| 2026-12-17 | release 3.16.1 CF build FAILED — user pasted log | 209/490 fail, 3 environment-coupling classes diagnosed; root cause = suite authored against live workspace, never validated clean; 3.16.0 predates prebuild gate (git-verified) |
| 2026-12-17 | TIC analysis + design D1-D3 written | awaiting user PROCEED |
| 2026-12-17 | TOC executed — harness + masks + gates implemented | ✅ GREEN 487/487 ephemeral full-suite in session | D3 probe: globalSetup env mutations reach workers (vitest-env-probe empirical). Harness: programmatic dev() API bypassing CLI lock by design (probe: coexists with user dev server, /en/ 200, api 405-correct, clean stop — never touches .astro/dev.json). Pre-warm 96 routes = readiness completion (cold parallel compile races empirically 500 under 31 workers, 200 in isolation — artifact not site defect). Version mask v{version} = date-symmetric cure for release-volatile footer (PROCESS ERROR LEDGERED: the 3.16.1 bump never re-ran the suite — bump = content change, always re-verify). brand-canon relative+skipIf. nav-language-switch rewired. Escape-exact self-match trap hit twice (python heredoc escaping — regex written single-backslashed; lesson re-confirmed: write tool for scripts). website feature/ci-hermetic-specs committed+pushed |
| 2026-12-17 | Harness hardening + release 3.16.2 shipped | ✅ 488/488 green, release merged to main, tag 3.16.2 pushed | LOCAL build-gate evidence refined the design: astro check re-optimized deps (vite config change) corrupting the LIVE user dev server — vite optimize-deps cache is shared per project root across ALL vite processes; re-optimization invalidates hashed dep files the running server holds → blanket 500s. Two hardenings, both pinned structurally + proven live: (1) reuse probe requires 200 on /en/ — corrupted server falls through to ephemeral automatically (proven: full suite green with corrupted server still on :4321, no force flag); (2) ephemeral boots with isolated vite cacheDir in tmp — can never invalidate user server deps. USER DEV SERVER NEEDS MANUAL RESTART (rule: never kill user PIDs). Release flow: release/3.16.2 from develop → finish → main merge 31bae96, tag 3.16.2. LESSON LEDGERED: running astro check/build while a dev server lives can corrupt that server — episodic, triggered by re-optimization; the harness is immune, interactive use is not |
| 2026-12-17 sera | Part I-bis TOC — file handoff implemented, both modes green | ✅ 492/492 forced-ephemeral + 492/492 reuse, astro check 0 errors | RED genuino x4 pre-implementation (centralized helper missing, 21 offender census, no endpoint write, import error). Implementation: specs/support/base-url.mjs single resolution (env override > endpoint file > dev default; per-checkout tmp filename); server-setup writes file at boot/deletes at teardown/suppresses in reuse+override; 21 specs rewired + harness spec manual (self-match in an explanatory COMMENT — the escape-exact trap class again, ledgered: even comments carrying the contiguous literal self-match). DISTINGUISHING proof: forced-ephemeral with healthy dev server on 4321 — behavioral test inside a worker asserts resolution yields the ephemeral endpoint never 4321, so green bytes provably come from the ephemeral server, the false-positive world is now impossible by construction. investors-production PROD_BASE_URL correctly untouched (different contract). Temp rewrite script cleaned per temp-files rule |
| 2026-12-17 notte | Part I-ter TOC — hermetic secrets + R2 seeding, full class closed | ✅ 497/497 both modes, astro check 0 errors | RED genuino x3 pre-implementation (resolver matrix absent, endpoints direct-read, seeding machinery absent). Implementation: token.ts LOCAL_DEV_INVESTORS_HMAC_SECRET + resolveInvestorsHmacSecret (4 endpoint sites rewired + spec signs the module constant); secrets.ts resolveDevSecret + official Cloudflare always-pass turnstile test secret + brevo dummy (access-request rewired); specs/support/seed-investor-docs.mjs — format-valid PDF/zip generated programmatically (crc32 hand-rolled, structurally valid archives), check-before-put per key (machines with real documents NEVER overwritten — safety invariant in the module header), wired in server-setup for reuse+ephemeral modes (override mode untouched — caller owns its world). BEHAVIORAL proof in-spec: isolated-bucket seeding read back through the real binding, magic bytes + size floor asserted. PROBE negative evidence ledgered: INVESTORS_HMAC_SECRET= empty does NOT suppress .dev.vars — local absence-reproduction impossible without touching the user file, the CI re-execution is the definitive end-user proof (same shape as I-bis). KNOWN DEBT ledgered: /api/contact carries the same direct-read defect class but ZERO specs hit it — out of CI scope today, flagged for the first contact-spec writer. turnstile sitekey already carried the correct constant-fallback pattern (src/lib/turnstile.ts) — the secret side was the inconsistent one |
| 2026-12-17 notte | **PART I CLOSED — 3.16.4 DEPLOYED: CI green end-to-end, production verified** | ✅ prova del 9 definitiva superata | il build CI 3.16.4 ha eseguito l'intera catena prebuild (astro check + suite statica completa) GREEN sull'identico ambiente che aveva ucciso 3.16.2 (env propagation) e 3.16.3 (machine-local secrets) — il deploy stesso e' la prova per costruzione: senza green non esiste deploy. Footer produzione v3.16.4 alle 21:53 — primo deploy riuscito dal 3.16.0 del 09/12. Verifica end-user produzione: /en/ + /en/use-cases/developer/ + /en/investors/ + /it/use-cases/developer/ → 200; investor gate senza cookie → 302 bounce al landing; verify senza token → 302 bounce — fail-closed produzione byte-identico, security posture intatta. La lane Part I (CI-HERMETICITY) e' CHIUSA: harness hermetico (file handoff), secrets hermetici (resolver dev-only), contenuto R2 hermetico (seeding check-before-put) — le tre ondate della stessa classe chiuse in un'unica arcata evidence-driven |

## Part I-bis — INJECTION DOES NOT REACH WORKERS (3.16.2 CI log, 2026-12-17 sera)

### Evidence — the user's pasted Cloudflare log of the 3.16.2 build

- `[server-harness] booting astro dev on :46753` / `pre-warmed 96 routes in 2.9s`
  / `ephemeral server serving — BASE_URL injected` — **the harness itself
  worked perfectly in CI**: boot, prewarm, injection log line, teardown.
- Yet **205/496 tests failed with `ECONNREFUSED 127.0.0.1:4321` (+ `::1:4321`)** —
  the fallback default, proving `process.env.BASE_URL` never materialized
  inside the spec workers. Even `server-harness.spec.ts`'s own liveness test
  failed — it resolved the fallback too.
- **The false-positive confession, ledgered permanently**: the local green
  runs (487/488 x3) were STRUCTURALLY unable to distinguish injection-success
  from fallback-success — the user dev server on :4321 served the same
  working-tree content, so fallback hits passed identically. The original
  probe (PROBE_GLOBALSETUP) verified propagation in ONE spec file, never
  across the real 31-worker suite. Verification design lesson: a probe must
  be able to FAIL in the world where the mechanism is broken — fallback and
  injection serving identical content made the two worlds indistinguishable.

### Design decision — mechanism-independent handoff (never debug vitest internals)

D1 stands; the injection MECHANISM is replaced, not the contract:

- **file handoff**: on ephemeral boot the harness writes the endpoint
  (base+pid+timestamp) to `os.tmpdir()/primebrick-specs-endpoint-<hash(cwd)>.json`
  — per-checkout unique, outside the repo, deleted at teardown AND at any
  reuse-mode setup (stale-file suppression).
- **centralized resolution**: ONE helper `specs/support/base-url.mjs`
  `resolveBase()`: explicit BASE_URL env honored first (override path),
  then a valid endpoint file, then the dev default 4321. The 21 copy-pasted
  resolution lines rewire to the single helper — the resolution logic exists
  exactly once, the harness spec pins it structurally.
- WHY NOT debug vitest worker env semantics: enforcement-over-verification —
  depending on undocumented pool/fork/env timing is fragile BY DESIGN; the
  file is deterministic under every pool/isolate/worker configuration,
  provable locally in a way that DISTINGUISHES the worlds (forced-ephemeral
  while a healthy dev server occupies 4321: specs must hit the ephemeral
  port — assertable because resolution no longer admits the fallback when
  the file exists).

### End-user contract (RED spec target)

The end user is whoever runs the suite — CI or a developer:
in forced-ephemeral mode every fetched byte comes from the ephemeral server,
never from the dev default — even when a healthy dev server is listening on
4321 serving identical content.

## Part I-ter — INVESTORS SECRET NON-HERMETICITY (3.16.3 CI log, 2026-12-17 notte)

### Evidence — user's pasted 3.16.3 CI failures (timestamps 20:42:53)

The endpoint handoff WORKED — the suite ran against the ephemeral server in
CI for the first time ever — and surfaced 9 real failures, all in
investors-verify-library.spec.ts: verify redirects to `/en/investors/` instead
of the library; valid-cookie library requests render the investors LANDING
page. Byte-exact match with the secret-absent code path in
src/pages/api/investors/verify.ts:44-53 (`env.INVESTORS_HMAC_SECRET` undefined
→ console.error + redirect to the landing) and library.astro:26-35 (granted
stays false → bounce).

### Root cause chain — every link verified empirically

1. endpoints resolve the HMAC secret ONLY from `cloudflare:workers` env —
   populated in dev exclusively by `.dev.vars`;
2. `.dev.vars` is GITIGNORED (.gitignore:26-27) — machine-local by design,
   never present in CI; verified untracked via git ls-files;
3. the spec signs tokens with the documented dummy fallback
   `local-dev-only-hmac-secret-not-for-production-use-32bytes` — which matches
   the server ONLY because the user's `.dev.vars` contains exactly that dummy
   (verified: the file on this machine carries it);
4. these specs NEVER ran in CI before: the prebuild static-test gate itself
   is a product of this lane — "never had problems" is locally true and
   structurally unprovable in CI until now;
5. local reproduction of the CI condition is impossible without touching the
   user's `.dev.vars` (probe executed: INVESTORS_HMAC_SECRET= empty does NOT
   suppress .dev.vars loading — 9/9 still green, probe outcome ledgered as
   negative evidence) — and the user's file is never touched by doctrine.

### Design decision — the dev dummy becomes construction, not environment

D1-D3 of Part I stand; this is the same hermeticity class one level down:
behavior must not depend on machine-local files.

- ONE resolver in the token module: `resolveInvestorsHmacSecret(envValue, isDev)`
  — env value first (production + real overrides), then the documented dummy
  ONLY when isDev, else undefined (production fail-closed unchanged);
- the dummy constant exported from the same module — the spec imports it
  instead of carrying its own literal: single source of truth, drift
  impossible by construction;
- all four resolution sites rewired (verify.ts, library.astro,
  access-request.ts, download/[key].ts);
- SECURITY REVIEW: the dummy is already committed in the spec file — public
  by design, documented never-a-production-value. The fallback engages only
  when `import.meta.env.DEV` is true (vite compile-time constant: dev server
  only, never the production worker build). Production behavior byte-identical:
  missing env → error path exactly as today. No new exposure, no weakening.

### Verification design (honest about what proves what)

- unit spec of the resolver matrix (undefined+dev→dummy, undefined+prod→
  undefined, real+any→real) — the exact logic that failed, executed locally;
- structural pin: endpoints resolve through the single resolver, zero direct
  `env.INVESTORS_HMAC_SECRET` reads outside it;
- behavioral 9/9 green locally in both modes (necessary, not sufficient);
- DEFINITIVE end-user proof: the CI re-execution — the exact environment that
  failed — green suite + deploy. Same shape as the endpoint-handoff proof.

---

## TIC — dev/build vite-cache collision: structural fix (user approved "ok" 2026-12-18 ~00:30)

**Trigger**: user dev server on :4321 dead AGAIN with `deps_ssr/thesvg_azure.js` missing —
same corruption class ×3 in a week. User approved the structural fix offered in chat.

**Doc receipts (doc:line — read this session)**:
- `astro.config.mjs:1-19` — object-form config, vite key present (plugins+optimizeDeps),
  NO cacheDir anywhere → both dev and build default to shared `node_modules/.vite`
- astro types `config.d.ts:512` — `vite?: ViteUserConfig` (astro passes vite config through)
- astro types `config.d.ts:1239-1244` — function-form precedent exists for `server` option
  (`({ command }) => ...` with 'dev'|'preview') — but scoped to that key, not proof for vite
- vite types `vite/dist/node/index.d.ts:3470` — `cacheDir?: string` public config surface
- ledger cross-evidence ai-module-vertical-stream.md:1415 — OTHER lane attributes corruption
  to concurrent dev servers; :1113 attributes an earlier instance to Windows EPERM.
  CONFLICTING hypotheses — the build-collision hypothesis (mine) is UNPROVEN.

**Open mechanism question the RED experiment must answer FIRST**: does `astro build` in the
working tree corrupt a live dev server sharing node_modules/.vite? If NO → anomaly → STOP →
report, the fix design changes. Never design on the unproven hypothesis.

### TIC CLOSED — user decision: no structural fix, manual restart accepted (2026-12-18 ~10:15)

**RED experiment results — the midnight confession was WRONG, corrected on evidence**:

| hypothesis | experiment | verdict |
|---|---|---|
| `astro build` corrupts a live dev server | build with server alive, unchanged config | REFUTED — 200 pre/post, cache byte-intact |
| `astro check` corrupts | full check, cache hash before/after | innocent — hash byte-identical |
| config change + live server | vite config edit + build | server auto-restarts by design, self-heals — not the corruption |
| deps files deleted under live server | rename deps_ssr after full lazy optimization (234 files) | innocent — server re-optimizes transparently, self-heals |
| concurrent unisolated dev server `--force` re-optimizing | second dev server on :59899, forced re-optimization, probe main | did NOT corrupt main on demand |
| zombie non-self-healing | after any corruption: even restoring files does NOT heal — only restart cures | CONFIRMED — matches user experience exactly |

**Probe contamination lesson**: the developer page legitimately contains "does not
exist" in copy ("Plaintext does not exist in the database") — first measurements were
invalid; precise probe = vite error-overlay-specific markers only.

**Upstream truth (verified in installed code + vite/astro issue trackers)**:
- The exact screenshot error class (`deps_ssr/*.js?v=hash does not exist`) is astro
  PR #17242 — spurious re-optimization on every dev-server restart with the cloudflare
  adapter reusing its runtime. Fix merged 2026-07-01; **astro 7.0.7 (our pinned version,
  released 2026-07-08) ALREADY CARRIES the guard** — verified at
  `astro/dist/vite-plugin-astro/index.js:58` (`if (!conditions.includes("astro"))`).
  That trigger is dead in our stack.
- Residual open upstream: vite #22432 — cold-start race: server accepts connections
  before dep chunk files finish writing; timing-window, inherently stochastic. Matches
  the non-reproducibility (5 reproduction attempts failed on demand) and the user's
  stochastic experience. NOT fixed upstream as of today.
- Aggravating factor: Windows EPERM file-locking during atomic cache swap (ledger
  :1113 documented an EPERM-triggered instance).

**Honest synthesis**: no single culprit in our files. The corruption = upstream
cold-start race × restart frequency × Windows file locking. CacheDir isolation for
non-dev commands (the originally approved design) was motivated by the REFUTED
build-collision premise — build/check/harness are all verified innocent, so that
design addressed a non-proven risk. Correctly abandoned.

**User decision**: manual restart when it happens — no watchdog, no prewarm, no
config surgery. Operational procedure (unchanged): kill dev server → delete
`node_modules/.vite` → restart.

**Cleanup verified**: :59899 experiment server self-stopped, astro.config.mjs stock
(git-diff clean), deps_ssr_bak restored, main server :4321 healthy 200 post-experiments.

---

## 2026-12-18 ~11:00 — docs canonization: dev corruption cure + release verification chain (user-approved text)

Le lezioni verificate di questa settimana erano intrappolate nei ledger dei piani — ora sono
contratto canonico (testo proposto in chat, approvato verbatim dall'utente con "ok"):

1. **`.devin/rules/dev-server.md`** — nuova sezione "Vite cache corruption — signature and
   cure": firma zombie (error overlay deps_ssr, mai self-heal), causa upstream onesta
   (vite#22432 cold-start race × Windows locking — astro build/check/harness INNOCENTI),
   cura operativa (kill → wipe `.vite` → restart), disciplina agente (verifica SEMPRE via
   harness effimero, mai wipe sotto server sano).
2. **`docs/gitflow.md`** — nuova sezione "Release verification chain (merged ≠ deployed ≠
   verified)": gate locale = catena CI esatta pre-release, version coherence, governed close
   only, deploy watch sul footer, prova del 9 end-user produzione (HTTP + byte probes ×lingue),
   ledger closure con evidence.

Branch: `feature/docs-dev-release-procedures` (docs-only, nessuna release necessaria —
i md repo non sono contenuto deployato).
