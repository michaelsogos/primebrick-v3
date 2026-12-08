# Feature nav virtual groups — child 01: definitive RED specs

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan and the parent plan sections named below.
2. Fill DOC RECEIPTS before acting.
3. State of the world = VERIFICATION LEDGER, never memory.
4. Execute only declared scope. Anomaly/drift → STOP → ask user.
5. Before closing: update ledger/status, commit + push.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:9-15` | workflow re-read every turn | mandatory gate |
| `primebrick-fe-v3/docs/ai/workflow.md:102-149` | TIC empirical; final persistent specs only | this child writes only final RED specs |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:12-38` | headed browser, final specs only | governs the E2E spec |
| `primebrick-fe-v3/docs/ai/e2e-testid-convention.md:23-58` | semantic testids, no text/CSS locators | governs locators |
| `primebrick-fe-v3/docs/ai/workflow.md:134-149` | E2E docs pre-read mandatory; 5s budget non-negotiable | rows 4-5 extend the persistent cascade spec, no probes |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:78-99` | evidence over sleeps; hydration gate before interaction | reuse `waitHydrated` and bounded waits exactly |
| `primebrick-fe-v3/docs/ai/e2e-test-users.md:24-42` | tests authenticate only as ephemeral E2E actors | favorites seeding stays inside the per-run actor |
| `primebrick-fe-v3/docs/gitflow.md:34-70` | audit clean; one local work branch; bases merge-only | FE/workspace audits clean, then `feature/nav-virtual-groups-red-specs` opened in both |
| `primebrick-fe-v3/docs/gitflow.md:155-167` | agent commit trailer required | every commit below carries the model trailer |
| `primebrick-fe-v3/docs/gitflow.md:182-188` | commit every modification turn and push immediately | ledger+commit+push close each increment |
| `primebrick-fe-v3/docs/dev-guide/app-shell.mdx:147-159` | current shell/breadcrumb anatomy is `{app}/{module}/{page}` | row 5 encodes the user-ratified recursive successor, so current anatomy is valid RED |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:122-136` | `/api/v1/modules` is the single discovery document | spec assertions remain end-user anatomy over that real payload |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:165` | nav link with surviving children stays a group header | recursive group rows must never become href-bearing leaves |
| `primebrick-fe-v3/docs/ai/workflow.md:181-184` | a surfaced doc-vs-code divergence/doc gap is evaluated in the same turn, never carried silently | the UI generated-docs drift surfaced by the T4 type gate is repaired before nav resumes |
| `primebrick-v3-ui/docs/ai/dev-server.md:67-78` | UI `dist/` is a full-build artifact; rebuild it explicitly when the type surface must observe changes | canonical type-gate repair path, no watch-mode/workaround |
| `primebrick-v3-ui/docs/ai/docs-pipeline.md:21-24` | build-regenerated `_extracted` artifacts are part of the diff | `components.json` must be committed in the repair branch, never restored silently |
| `primebrick-v3-sdk/docs/ai/workflow.md:9-15` | workflow re-read every turn | contract-level spec work re-reads the governed workflow before coding |
| `primebrick-dal-v3/docs/ai/dal-testing.md:5-15` | DAL tests use Vitest; DB behavior uses real PostgreSQL, never mocks | the builtin-sequence contribution spec is a pure shape contract and introduces no DB fixture |
| `primebrick-be-v3/docs/ai/commit-verification.md:12-33` | typecheck plus runtime verification before commit; plan updated first | focused Vitest RED runs are the runtime evidence; tsc/standards gates precede commit |
| `feature-nav-virtual-groups-redesign.md:563-579` | parent Part C rows 8-9 exact contract/access expectations | SDK/DAL/US/BE specs encode validator, derivation, sequence-shape, and access-regression semantics verbatim |
| `feature-nav-virtual-groups-01-red-specs.md:135-140` | dossier exact next actions are ordered and bounded | rows 4-7 are complete; this turn executes rows 8-9 contract-level specs |

## VERIFICATION LEDGER
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-04 10:47 UTC | plan split | ✅ encoded | parent plan is canonical; this child owns RED specs only | write no implementation here |
| 2026-12-04 11:05 UTC | fresh TOC gate + first RED execution | ✅ valid RED evidence | docs re-read; canonical nav specs compared; hydration race fixed inside the final spec. Headed run fails at `nav-virtual-groups-cascade.spec.ts:48` because current root ordering ends with `CRM`, not `System` — a true target-behavior failure. Tests 2–3 did not run after the first serial failure | commit RED spec; remaining spec coverage stays open |
| 2026-12-05 02:45 UTC | fresh RED baseline on current develop — full spec run + per-test signature capture | ✅ 3/3 valid RED signatures | T1 line 48: root ordering — last root is "CRM" not "System" (true target-behavior failure, same signature as 12-04 = stable). T2 line 76: element not found — recursive Enumeratori cascade structure absent today. T3 line 89: click timeout — System owner-folder composition absent today. All three fail for the RIGHT reason on current develop | extend coverage rows 4-5 (favorites, breadcrumb/sidebar), then tasks 3-4 |
| note | serial-mode friction documented | — | full-file run executes T1 only (serial: T2/T3 skip after first failure) — signatures captured via per-test -g runs; consider independent parallelism when coverage extends | — |
| 2026-12-05 resume | `gitflow audit` FE + workspace; open `feature/nav-virtual-groups-red-specs` in both | ✅ clean branches | both audits clean on develop before branch creation; both working trees clean; no orphan/unexpected work branch | fill receipts, then extend T4/T5 only |
| 2026-12-05 resume | DOC RECEIPTS refresh | ✅ gate satisfied | workflow/e2e/test-user/gitflow/app-shell/module-navigation/parent rows 4-5 re-read and cited above | write row-4 favorites coverage |
| 2026-12-05 branch repair | user-approved `gitflow finish workflow-resume-vocabulary` in 7 repos; reopen FE nav branch | ✅ branch topology reconciled | all 7 docs branches merged into develop, pushed, deleted local+remote; all audits clean; FE `feature/nav-virtual-groups-red-specs` recreated from develop and pushed; workspace nav branch unchanged; dev stack verified running | reconcile receipt citations, then write row-4 favorites coverage |
| 2026-12-05 receipt repair | DOC RECEIPTS line-citation reconciliation | ✅ gate refreshed | line citations corrected after the approved workflow-vocabulary insertion moved workflow sections; no semantic change to the governing docs or plan scope | write row-4 favorites coverage |
| 2026-12-05 T4 RED | `npx playwright test src/e2e/nav-virtual-groups-cascade.spec.ts -g "Preferiti merge shared ancestors" --reporter=line` | ✅ valid RED signature | headed run fails at `nav-virtual-groups-cascade.spec.ts:152`: expected exactly one source-root branch under `Preferiti`, received 2 — the current surface buckets the operational favorite under module `CRM` and the dict favorite under module `Impostazioni` instead of synthesizing/merging their shared source path; recursive groups are never reached | commit T4 spec, then write row-5 coverage |
| 2026-12-05 type gate | FE `pnpm check:types` after canonical UI `pnpm build` | ✅ gate passed | first type run exposed stale ignored `@primebrick/ui/dist` (`onOpenChangeComplete` present in source, absent in generated types); canonical UI rebuild regenerated dist with zero tracked UI changes retained. FE typecheck then passed 0 errors/0 warnings. The build also proved the tracked extracted-components artifact is stale on develop; that pre-existing docs drift is outside this child scope and was not silently shipped | commit T4 increment |
| 2026-12-05 user decision | repair UI generated-docs drift before nav resumes | ✅ scope ratified | user directive: “sistema il casino e poi procedi co nav, non si lascia indietro NIENTE” plus improve the dev docs so `dev-server.md` and `docs-pipeline.md` interlink | open governed UI repair branch; then complete T4 ledger and row-5 nav coverage |
| 2026-12-05 UI repair | UI `pnpm build` + `pnpm check`; downstream FE `pnpm check:types` | ✅ verified | on `feature/ui-docs-pipeline-sync`: `dev-server.md` and `docs-pipeline.md` now interlink build/artifact ownership; canonical build regenerated `docs/dev-guide/_extracted/components.json` including `onOpenChangeComplete` entries; UI svelte-check 0 errors/0 warnings; downstream FE typecheck 0 errors/0 warnings | commit and finish the UI repair branch, then ledger hashes |
| 2026-12-05 UI repair close | UI commit `e127dc2`; `gitflow finish ui-docs-pipeline-sync` | ✅ done+closed | governed merge `1d99991` pushed to develop; branch deleted local+remote; final audit clean; dev stack re-verified with FE 200 and BE 200 | resume row-5 nav coverage |
| 2026-12-05 T5 RED | `npx playwright test src/e2e/nav-virtual-groups-cascade.spec.ts -g "breadcrumb and sidebar follow" --reporter=line`; `pnpm exec eslint src/e2e/nav-virtual-groups-cascade.spec.ts --max-warnings=0`; `pnpm check:types` | ✅ valid RED signature + gates | user ratified dict copy: the leaf/page title is the entity display name (`Tipi cliente`), never legacy ELT list copy (`Lista Tipi cliente`); headed run fails at `nav-virtual-groups-cascade.spec.ts:215` because the breadcrumb exposes 3 clickable combo-select segments instead of the target 4 — the recursive `Enumeratori` segment is absent in the current `{root}/{module}/{page}` model; eslint clean; typecheck 0 errors/0 warnings | commit T5 spec, then update rows 6-7 specs |
| 2026-12-05 rows 6-7 RED | focused `-g` headed runs of `nav-popover-creates.spec.ts` + `nav-leaf-ordering.spec.ts` | ✅ valid RED signatures | popover create coverage fails because col 1 has zero `Gestione Clienti` rows (expected 1/received 0); recursive sidebar coverage fails because no `Enumeratori` collapsible button exists; settings ordering receives the flat dict list (`Lista Dimensioni aziendali` … `Regole dei motivi di eliminazione`, `Sequenze`) instead of exactly [`Enumeratori`,`Sequenze`]; CRM ordering receives [`CRM`,`Impostazioni`] instead of pinned [`Gestione Clienti`,`Gestione Contatti`,`Gestione Indirizzi`]; launcher/sidebar coherence fails because the recursive `Enumeratori` launcher group is absent (expected 1/received 0); eslint clean on both specs; typecheck 0 errors/0 warnings | commit rows 6-7 specs, then write contract-level RED specs |
| 2026-12-05 contract gate | SDK/DAL/BE/US CRM focused typecheck + standards | ✅ gates passed | SDK `tsc --noEmit` + `check:standards` clean; DAL `tsc --noEmit` + `check:standards` clean; BE `check:types` + `check:standards` clean; US CRM `check:types` + `check:standards` clean | capture focused contract RED signatures before commit |
| 2026-12-05 SDK row-8 RED | `pnpm exec vitest run src/service/__tests__/nav-declaration.test.ts -t "nav virtual groups" --reporter=dot` | ✅ 10/10 valid RED signatures | current validator still derives the invalid `part_of='crm'` prefix instead of rejecting the root grammar; extra roots `/ops/job` currently pass (`null`); `/system/settings` is rejected only by the old second-segment-prefix rule; reserved `global_settings` fails first because groups must carry href; legacy `siblings` currently pass (`null`); hrefless recursive group fails with `href must be an absolute FE path`; href-bearing recursive group passes (`null`); terminal-leaf href/default-uniqueness assertions are blocked by that same group-href error; `default_operational_group` is unknown and passes (`null`); recursive defaults across groups fail first on group-href validation | commit SDK spec |
| 2026-12-05 DAL row-8 RED | `pnpm exec vitest run test/builtin-sequence-nav.test.ts --reporter=dot` | ✅ valid RED signature | `builtinSequenceNav` still emits legacy `sibling_id:'settings'` — expected undefined/received `'settings'` — and therefore cannot yet expose the core-owned relative `group_path:['settings']` contribution shape | commit DAL spec |
| 2026-12-05 US CRM row-8 RED | `pnpm exec vitest run src/__tests__/nav-declaration.test.ts -t "CRM derived recursive virtual groups" --reporter=dot` from `crm/` | ✅ 5/5 valid RED signatures | `CRM_NAV.default_operational_group` is undefined instead of `customer_management`; derived root ids are flat operational/create leaves (`customers`, `customers-create`, …) instead of [`customer_management`,`contact_management`,`address_management`,`settings`]; authored operational groups are absent; dict/settings tree is absent (`settings.children` undefined instead of [`enumerators`,`sequences`]) | commit US spec |
| 2026-12-05 BE row-9 RED | `pnpm exec vitest run src/modules/system/__tests__/module-discovery.service.test.ts -t "recursive virtual-group access regression" --reporter=dot` | ✅ 4/4 valid RED signatures | target recursive job declaration is rejected by the legacy enrollment shape before projection, so `nav` is undefined: `access.system.job.*` cannot expose nested settings; exact `access.system.job.settings.sequences` cannot expose only that branch; `access.system.settings.*` no-leak assertion sees `accessible` undefined instead of `false`; recursive `nav_hidden` parallel forest is absent (`undefined` instead of a `settings` group containing `sequences`) | commit BE spec |
| 2026-12-05 contract commits | explicit-file commits + pushes in SDK/DAL/BE/US | ✅ committed and pushed | SDK `a1ab53f`; DAL `0426a49`; BE `e327f42`; US `9482344`; post-commit status clean and aligned on `feature/nav-virtual-groups-red-specs` in all four repos; no production implementation file touched | propagate completion to parent and close this child RED-only plan |

> Child of `feature-nav-virtual-groups-redesign.md`. The parent is the sole semantic authority. Do not re-decide architecture here.

## Status: 🟢 DONE — archived 2026-12-08 (implementation scope lives in waves 02/03/04 per plan-split design) — Plan date: 2026-12-04 10:47 UTC / 11:47 local

| # | Task | Status | When | Notes |
|---|---|--------|------|-------|
| 1 | Fresh TOC gate: re-read workflow, E2E/auth/testid docs, parent plan sections A+B+C, and audit every touched repo | ✅ done | 2026-12-04 | docs re-read; FE audit clean with existing open branch |
| 2 | Write final persistent FE E2E `src/e2e/nav-virtual-groups-cascade.spec.ts` encoding parent Part C rows 1–5 | ✅ done | 2026-12-05 | rows 1–5 written; row-5 also encodes the user-ratified dict display-name copy (`Tipi cliente`, never legacy list copy) |
| 3 | Update final persistent `nav-popover-creates.spec.ts` and `nav-leaf-ordering.spec.ts` expectations per parent Part C rows 6–7 | ✅ done | 2026-12-05 | rows 6–7 written into the persistent specs; valid RED signatures captured |
| 4 | Write/update SDK/DAL/BE/US validator and derivation specs per parent Part C rows 8–9 | ✅ done | 2026-12-05 | contract-level RED written in SDK, DAL, US CRM, and BE; no production implementation touched |
| 5 | Run focused RED specs and record exact failure signatures in this ledger | ✅ done | 2026-12-05 | browser rows 1–7 plus contract rows 8–9 all executed focused; exact RED signatures captured above |
| 6 | Update parent ledger/task propagation, commit + push | ✅ done | 2026-12-05 | contract specs committed/pushed; parent propagation and workspace ledger commit close the RED-only child |
| 7 | Repair user-directed UI generated-docs drift and interlink UI `dev-server.md`/`docs-pipeline.md` before nav resumes | ✅ done | 2026-12-05 | UI commit `e127dc2`; governed finish merge `1d99991`; branch deleted local+remote; audits clean; FE/BE verified 200 |

## Scope boundary

This child writes tests only. It MUST NOT implement production code. If writing a spec exposes missing testids or ambiguity in parent Part C, STOP and ask before inventing locators or semantics.

Required parent reading before work:
- Part A §§A1–A11 (semantic model);
- Part B §§B1–B6 (contract/design);
- Part C rows 1–9 (exact RED expectations);
- Part D (end-user acceptance).

---

# 📦 RESUMPTION DOSSIER (2026-12-05) — read this FIRST, it exists to make restart cheap

> Written after the user ratified: "ogni nuova sessione è debito certo". This
> dossier is the anti-debt artifact: decisions never re-asked, technical facts
> never re-derived, recipes never re-discovered. If you are a fresh session,
> you start executing within minutes — no re-investigation of what is written here.

## 1. DECISION REGISTER — ratified, NEVER re-open

| # | decision | source |
|---|---|---|
| D1 | `part_of` stays but does NOT mean self-root-per-service; strict root ownership; semantics in parent Part A — read parent §A1+ before any contract work | parent plan, user-ratified in original thread |
| D2 | RED-first absolute: child 01 completes ALL spec coverage BEFORE any implementation anywhere. Waves strictly sequential 01→02→03→04, no parallelism | parent plan structure |
| D3 | `nav-virtual-groups-cascade.spec.ts` STAYS committed on develop (swept into no-console-standard merge, user ruled no history rewrite) — resume by EDITING it in place | parent §Orphan-spec-note, 2025-12-14 |
| D4 | specs in this child encode end-user anatomy only — no implementation hints in assertions; failure must be for target-behavior absence | task 5 ledger |
| D5 | launcher interaction model: `.click()` on root rows, `.hover()` on group rows to open next cascade column (NOT click) — the committed spec's working mechanics | cascade spec lines 50/73 |
| D6 | test lang is Italian: `sessionStorage pb.lang=it-IT` in init script — labels asserted in Italian (`Gestione Clienti`, `Enumeratori`, `Impostazioni Globali`) | cascade spec beforeEach |
| D7 | RED signatures are captured per-test with `-g` runs — serial mode skips T2/T3 after T1 fails; never treat "did not run" as evidence | 2026-12-05 ledger |

## 2. TECHNICAL MAP — verified facts with locations

### Launcher spec machinery (all in the committed cascade spec — reuse, don't reinvent)
- `launcherRows(page, col)` — rows of cascade column `col` inside `[data-testid="app-launcher-panel"]` via `[data-launcher-col] [data-launcher-row]`
- `openLauncher(page)` — clicks `app-launcher-trigger`, waits panel visible
- `waitHydrated(page, href)` — hydration gate: sidebar `a[href]` visible before interacting (the 12-04 race fix — MANDATORY pattern)
- `loginAsTestAdmin` from `./helpers/admin-login`; `WAIT_BUDGET_MS` from `./helpers/wait-budget`

### Existing spec inventory (fe/src/e2e)
| file | covers today | row-4/5 relevance |
|---|---|---|
| nav-virtual-groups-cascade.spec.ts | T1 CRM anatomy (line 38), T2 enum cascade (69), T3 System composition (85) — serial mode | EXTEND HERE for rows 4-5 |
| nav-popover-creates.spec.ts | create leaves popover-only + sidebar exclusion, ordering vs list leaves | task 3 updates expectations per row 6 |
| nav-leaf-ordering.spec.ts | pinned+alphabetical in sibling menus + launcher coherence (3 tests) | task 3 updates per row 7 |
| host-chrome-favorites.spec.ts | star roundtrip: PUT fires, persists across reload, LISTS IN LAUNCHER (line 90) | **the favorites seeding machinery for row 4 ALREADY EXISTS — read this spec's star flow before writing row-4 coverage** |

### Backend/contract landscape (for task 4 + wave 02-03 orientation)
- `/api/v1/modules` — the single discovery document the launcher consumes (module-navigation.mdx:122)
- `primebrick-be-v3/src/modules/system/module-discovery.service.ts` — discovery composition point (+ tests in `__tests__/`) — validator enforcement lands in wave 02/03, contract RED specs belong to task 4
- canonical doc: `primebrick-be-v3/docs/dev-guide/module-navigation.mdx` — lines 37/48/77/122 cited in parent receipts

### Current develop behavior (the RED reality, fresh 2026-12-05)
- root ordering: `CRM` is LAST root today; target: `System` last (T1 line 48 fails)
- recursive `Enumeratori` cascade: ABSENT (T2 line 76 element not found)
- System owner-folder composition (`Gestione Processi`, single `Impostazioni Globali`): ABSENT (T3 line 89 click timeout)

## 3. OPERATIONAL RECIPES — the expensive lessons, prepaid

1. **dev-server lifecycle**: NEVER bare `nohup`/`pnpm dev &` — canonical:
   `powershell -ExecutionPolicy Bypass -File primebrick-workspace/scripts/dev-stack.ps1`
   (idempotent, tracked in `temp/dev/*.json`; violations recorded in test-infra-hardening plan)
2. **playwright run anatomy**: every invocation pays globalSetup+teardown (~15s: actors minted/destroyed, fake Brevo) — batch assertions into fewer runs
3. **probe resilience**: globalSetup reachability now has 60s retry budget (post-restart cold windows absorbed) — if a first run still fails on reachability beyond that, the stack is genuinely down: check `dev-stack.ps1` status, don't retry blindly
4. **capturing RED signatures**: `npx playwright test <file> -g "<test-name-fragment>" --reporter=line` per test — serial-mode skip makes full-file runs useless beyond the first failure
5. **commits**: explicit file lists, NEVER `git add src/` sweeps — that's how this spec ended up in an unrelated branch (D3 origin story)
6. **gitflow**: one work branch per repo locally — physical pre-commit enforcement now live; finish via `bun ../primebrick-v3-sdk/tools/gitflow.ts finish <name>`; plan files commit in workspace on THEIR OWN branch

## 4. EXACT NEXT ACTIONS — ordered, bounded

**None in this child.** Rows 1–9 are encoded as final persistent RED specs, executed focused, ledgered, committed, and pushed. Production implementation is still outside this child and belongs to the parent's contract/BE/US/FE waves.

## 5. KNOWN TRAPS (discovered across sessions — do not rediscover)

- wire integers arrive as **bigint** at runtime (ext-json codec by design) — arithmetic on wire values throws; coerce `Number()` at consumer boundary (nav-ordering.ts doctrine, user-ratified 2026-11-27)
- confirm dialogs: never instantiate `{#if req}`-style born-open — use always-mounted reactive open (dialog-confirm-animation-drift, archived plan has full anatomy)
- HMR cold windows: after restart vite may take 30-70s to first-200 — not a crash, don't kill anything
- vite optimizeDeps: ui-only deps need nested form `'@primebrick/ui > dep'` in include lists
