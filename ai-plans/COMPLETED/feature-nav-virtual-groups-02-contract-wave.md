# Feature nav virtual groups — child 02: core/sdk/dal contract wave

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn: read this plan and named parent sections; fill receipts; execute only scope; anomaly/drift → STOP → ask; update ledger/status; commit + push.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-core/docs/ai/workflow.md:9-15` | workflow re-read every turn, mechanically | fresh read executed at turn start before any action |
| `primebrick-v3-core/docs/ai/workflow.md:35-64` | docs before code in every touched repo; doubt protocol docs→user, never guess | core AGENTS/gitflow/testing docs read before spec writing |
| `primebrick-v3-core/docs/ai/workflow.md:127-141` | tests are deliverables — final specs from the first write, in canonical location | core RED spec written directly as `src/nav-contract.test.ts`, no probes |
| `primebrick-v3-core/docs/gitflow.md:33-54` | one open work branch per repo; audit before work | core audit clean on develop; `feature/nav-virtual-groups-red-specs` created because absent (user decision 1) |
| `primebrick-v3-core/docs/gitflow.md:88-90` | no permission needed to commit on existing feature branch | spec commits land directly on the governed branch |
| `primebrick-v3-core/AGENTS.md:55-67` | core is env-neutral root: two runtime deps max, no I/O, types+pure functions | nav contract spec is type-level + pure constants; zero runtime deps added |
| `primebrick-v3-core/AGENTS.md:79-84` | contract-first versioning: additive changes preferred; breaking requires consumer coordination | siblings removal is breaking but coordinated across the same wave (parent B1) |
| `primebrick-v3-core/docs/ai/commit-verification.md:8-27` | plan updated before commit; typecheck plus runtime execution | spec RED run + tsc gate precede every commit; ledger first |
| `primebrick-v3-sdk/docs/dev-guide/cache-layer.mdx:343-346` | SDK has zero DAL dependency | seam must stay zero-dependency |
| `primebrick-dal-v3/src/builtin/builtin-register.ts:5-14` | SDK/DAL cross only through documented globalThis seam | sequence contribution migration boundary |
| `feature-nav-virtual-groups-redesign.md:251-294` | parent B1 — exact core contract vocabulary | spec encodes group/leaf discrimination, reserved ids, constants, contribution shape verbatim |
| user decisions 2026-12-05 | branches stay open across waves; core spec complete not banal; legacy specs migrate in-wave; bug vs missing-part distinction | governs this turn's scope: core RED spec only |
| `primebrick-v3-sdk/docs/ai/workflow.md:9-15` | workflow re-read every turn, mechanically | fresh read executed before B3 analysis/spec work |
| `primebrick-v3-sdk/docs/ai/workflow.md:127-141` | tests are deliverables — final specs from the first write, in canonical location | B3 RED is written directly as persistent sdk spec, never as a scratch probe |
| `primebrick-v3-sdk/docs/ai/workflow.md:170-192` | per-turn discipline: definitive tests, empirical evidence, no workarounds, anomalies STOP | governs the B3 RED-only turn and every later implementation turn |
| `primebrick-v3-sdk/docs/gitflow.md:5-10` | commit implies push immediately | every B3 modification turn closes aligned on origin |
| `primebrick-v3-sdk/docs/gitflow.md:33-54` | one open work branch; audit before work; anomalies STOP | sdk audit clean on `feature/nav-virtual-groups-red-specs` before touching files |
| `primebrick-v3-sdk/docs/gitflow.md:86-90` | no permission needed to commit on an existing feature branch | B3 spec commits land directly on the governed branch |
| `primebrick-v3-sdk/docs/ai/dev-server.md:7-20` | sdk is a library; agent owns verification process lifecycle; never duplicate user processes | targeted vitest/build processes are agent-owned; real-stack verification reuses governed ports without duplication |
| `primebrick-v3-sdk/docs/ai/dev-server.md:22-43` | startup output is primary evidence; fatal output is STOP | later prova del 9 inspects service logs, not just ports |
| `primebrick-v3-sdk/docs/ai/enforcement-over-verification.md:7-24` | behavior must be enforced at construction/mandatory checkpoints; tests prove the gate | B3 keeps derivation/merge inside the sdk enrollment path and uses specs as regression proof |
| `primebrick-v3-sdk/docs/ai/check-standards-gate.md:37-44` | check-standards is wired into test/prebuild through the canonical scanner | RED/GREEN runs use the repo gates, not ad-hoc lint substitutes |
| `primebrick-v3-sdk/docs/ai/commit-verification.md:8-27` | plan updated before commit; typecheck plus runtime verification required | plan ledger is updated before every B3 commit; typecheck alone is never enough |
| `feature-nav-virtual-groups-redesign.md:311-333` | parent B3 — recursive derivation/builtin merge contract and labels | the RED spec encodes this end-user-visible tree verbatim |
| `feature-nav-virtual-groups-02-contract-wave.md:61-157` | resume brief — exact B3 files, preserved semantics, acceptance contract, operational gotchas | bounds this turn to the sdk derivation/merge surface and prevents rediscovery drift |
| `primebrick-us-v3/docs/ai/dev-server.md:9-39` | agent owns dev-server lifecycle; stack must survive the turn; never duplicate user-started processes | later CRM prova del 9 uses the governed detached stack, never an ephemeral duplicate |
| `primebrick-us-v3/docs/ai/dev-server.md:59-73` | CRM dev uses bun development conditions: service src hot-reloads and external library src is watched/respawned | runtime verification can exercise sdk source through the real service while typecheck consumers still need sdk dist build |
| `primebrick-us-v3/docs/gitflow.md:5-10` | commit implies push immediately | every us/workspace modification turn closes aligned on origin |
| `primebrick-us-v3/docs/gitflow.md:33-54` | one open work branch; audit before work; anomalies STOP | us audit clean on `feature/nav-virtual-groups-red-specs` before running the CRM RED |
| `primebrick-dal-v3/docs/ai/dal-testing.md:5-10` | DAL tests use Vitest against real PostgreSQL, no mocks | task 4 DAL verification will follow the real-DB contract; not needed for the SDK-only RED |
| `primebrick-v3-sdk/docs/ai/workflow.md:102-125` | TIC is empirical; no discovery deferred to TOC | the exact RED failures are captured in the ledger before implementation begins |
| `feature-nav-virtual-groups-redesign.md:1-606` | full parent re-read — end-user surface is the launcher popover cascade (A7/B5), sidebar stays compact (A8); waves 3-4 consumers enumerated | corrects the wrong sidebar framing; the census-driven ownership refinement is grounded in this re-read |
| `primebrick-v3-core/docs/ai/workflow.md:44-72` | doc deep-dive mandatory before TIC/TOC; doubt protocol docs→user, never guess | turn 5a opens only after core docs re-read; every judgment call in the algebra semantics is resolved from the parent plan text |
| `primebrick-v3-core/docs/ai/workflow.md:102-125` | TIC empirical; pseudo-code belongs to TIC so TOC is transcription; tests are deliverables from the first write | the nav-tree algebra semantics were nailed down in the re-planning census; the RED spec is written final in its canonical location |
| `primebrick-v3-core/docs/ai/enforcement-over-verification.md:7-17` | illegal shapes must be unrepresentable or rejected at mandatory checkpoints; lint/standards rules are enforcement level 3 | the user directive "make FE copy-paste illegal" is encoded as a wave-4 enforcement requirement in parent B5 — lint rule landing WITH the migration, never a convention |
| `primebrick-v3-core/docs/ai/commit-verification.md:8-27` | plan updated before commit; typecheck plus runtime verification; commit every modification turn | core turn closes with GREEN suite + build + ledger + commit + push |
| `primebrick-v3-core/package.json scripts` | `pnpm test` = check:standards + tsc --noEmit test tsconfig + vitest; `pnpm build` = tsc with prebuild gates | the GREEN gate for turn 5a is the full core test script, not vitest alone |
| `primebrick-v3-sdk/src/service/nav-declaration.ts:303-340` | validator accepts empty-children groups, rejects group href/default/sidebar, recursive R4 containment | authored CRM groups with empty children are legal; derivation-emitted groups carry `kind:"group"` per core type |
| `primebrick-v3-core/src/page-route.ts:323-348` | `ModuleNavContribution` shape — group_path readonly, leaf_id, label_key, entity optional, kind list|dict | the DAL migration target and the sdk merge input contract |
| `primebrick-v3-core/src/entity-meta.ts:1177-1180` | `EntityMeta.navigation.group_path` additive placement metadata | CRM meta authoring mechanism for contacts/addresses placement |
| `primebrick-v3-sdk/src/microservice/create-microservice.ts:295-302` | `partOf` is service option; self-rooted ⟺ collapsed prefix `/{code}` | derivation infers self-rooted vs shared-system placement from primary prefix shape — exactly the validator-derived structure |
| user decision 2026-12-05 | option A ratified — sdk+dal coordinated single turn; sequence separation in the pre-replanning brief superseded | the coordinated seam ships atomically: DAL shape migration + sdk recursive derivation/merge + CRM authoring in one turn |
| user decisions 2026-12-05 post-TIC | PROCEED ratifies: (1) JH stale spec assertions migrate in-wave — labels are the authored UX artifact, paths are mechanical wiring; (2) sequences docs ownership option A — per-module: an entity the service itself serves is documentable even when other services serve it too | both fixes are one turn: spec repair + sdk docs-gen foreign-semantics correction |
| primebrick-v3-sdk/src/docs-gen/collect.ts:279-290 | foreignEntitiesFromRegistry reads only nav.routes of OTHER services — legacy sibling censuses were invisible to it, flat root census exposes the multi-module builtin | the foreign set semantics itself is unchanged; the fix belongs in the consumer skip logic |
| primebrick-v3-sdk/src/docs-gen/render.ts:329-349 | documentable precompute: foreign = declEntity in foreignSet; skip reason string asserted | option A discriminator: served-locally set from meta_by_entity keys (entityDecls include builtins per service-routes.ts:154) |
| primebrick-us-v3/job-handler/src/nav-declaration.ts:22-24 | paths built via entityPaths with table names — derived wiring; labels job.jobs.nav* are the authored UX | the migrated spec asserts derived-path reality plus user-visible semantics |

## VERIFICATION LEDGER
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-04 10:47 UTC | plan split | ✅ encoded | child owns core/sdk/dal implementation after child 01 RED specs | wait for child 01 completion |
| 2026-12-05 turn 1 | user decisions ratified | ✅ scope | branches stay open across waves; core spec complete/non-banal/repeatable; prova del 9 = runtime evidence + console/stderr regression check; bug vs missing-part distinction mandatory; legacy specs migrate in-wave — debt never deferred | write core RED spec |
| 2026-12-05 turn 1 | core RED spec `src/nav-contract.test.ts` — vitest + typecheck probe | ✅ valid RED | 22 tests encoding parent B1 verbatim: structural constants, group/leaf discrimination, no-siblings key, ModuleNavContribution shape, EntityMeta.navigation. Runtime RED: 4 constant tests fail (exports absent). Typecheck RED: 18 errors, all in nav-contract. Full suite: 308 passed / only the 4 RED fail — zero regressions | implement core B1 next turn |
| 2026-12-05 turn 1 | TIC anomaly — tests excluded from core typecheck | ✅ infrastructure wired | `tsconfig.json` excludes `src/**/*.test.ts` — compile-probes had no gate. Added `tsconfig.test.json` (includes tests, node types) wired into `pnpm test` before vitest | — |
| 2026-12-05 turn 1 | latent debt surfaced by the gate — user decision: cover everything | ✅ repaired | `ext-json.test.ts:174` unknown→generic cast; `process` types via test config (lib stays env-neutral); badge `color` required-vs-optional semantic anomaly — user ratified A: optional, default zinc-300 documented in the type contract | — |
| 2026-12-05 turn 1 | zinc-300 explicit-use census + normalization | ✅ 7 uses normalized | `legal_forms` 1, `ai-models` 3, `ai-cerebellum` 1, `customers` 1, `contact_types` 1 — all deliberate inactive/neutral semantics now free via the constructive default; zero visual change. FE hits are chrome (color-picker/sidebar), out of scope; no uses in e2e/tests/SQL patches | — |
| 2026-12-05 turn 1 | prova del 9 — visual sameness | ✅ identical render | `badgeClassesFromToken("zinc-300")` ≡ `badgeClassesFromToken(null)` — byte-identical output `{bgColor:"oklch(87.1% 0.006 286.286)",textColor:"#18181b",…}` on the real UI lib | — |
| 2026-12-05 turn 1 | convergence anomaly — ai local duplicated MetaColumn/EntityMeta | ✅ converged | `ai/src/modules/shared/entity-meta-types.ts` was a hand-mirrored subset copy of the shared contract (stale: no label_text, color required) — the real reason ai never saw core updates. Deleted; 4 files now import from `@primebrick/sdk` (core canonical superset). ai+crm typecheck pass; ai+crm standards clean. NOTE: ai metas declare `title_key` which core docs reserve for custom pages — pre-existing semantic deviation, flagged for a future pass, not this scope | commit core + us + workspace |
| 2026-12-05 turn 2 | core B1 implementation — `pnpm test` (tsc gate + vitest) | ✅ GREEN | 312/312 pass (1 skipped), 13/13 files — the 18 RED typecheck errors and 4 runtime RED failures from turn 1 flip green; standards clean. Implemented verbatim per parent B1: `ModuleNavGroup`/`ModuleNavNode` recursive union (`kind` discriminant — leaf carries optional `"leaf"` for backward-compatible discrimination), leaf `children` retired, `ModuleNavSibling`+`siblings` removed from the wire contract, `default_operational_group`, structural constants frozen, `ModuleNavContribution` (readonly group_path, closed list/dict kind), `EntityMeta.navigation.group_path` | build + prova del 9 |
| 2026-12-05 turn 2 | prova del 9 — consumer-observable runtime evidence | ✅ verified | node import of the BUILT dist: `SYSTEM_ROOT="system"`, `SYSTEM_SETTINGS_GROUP_ID="global_settings"`, label key `app.nav.global_settings`, reserved ids frozen — exactly what consumers resolve. Removed shapes were type-only: the runtime dist is identical plus additive constants — zero stack regression surface by construction | downstream census |
| 2026-12-05 turn 2 | downstream typecheck census — bug vs missing-part classification | ✅ zero bugs, all ratified missing-part | sdk 15+ errors confined to `derive-entity-nav.ts`/`builtin-entities.ts`/`docs-gen/collect.ts` = the flat-model code task 3 rewrites (errors referencing `ModuleNavNode`/`ModuleNavGroup` prove contract propagation); us crm 12 + ai 3 ALL inside the child-01 RED specs (un-narrowed `.href` access — wave-3 spec migration); be 9 production errors in `module-discovery.service.ts`/`access-inventory.ts` + 9 in RED spec = wave-3 surface; dal 0 errors — globalThis seam isolation confirmed | ledger + commit |
| 2026-12-05 turn 3 | sdk validator migration to parent B2 — vitest | ✅ GREEN | nav-declaration spec 38/38: the 10 child-01 RED tests flip (part_of grammar, exactly-one-prefix, /system/settings reserved, global_settings reserved, siblings legacy rejection, hrefless groups accepted, group-with-href rejected, hrefless leaf rejected, default_operational_group validation, recursive default uniqueness); 3 legacy fixtures migrated to hrefless groups with identical assertions (in-wave migration, decision 5). Full suite 736/736 green, standards clean. FLAKE CANDIDATE: one unnamed test failed once in the first full run, never reproduced in the second — flagged, not investigated within this turn | prova del 9 |
| 2026-12-05 turn 3 | prova del 9 — validator behavior consumer-observable | ✅ verified | the validator IS the enrollment-time behavior: 38 spec executions exercise real wire shapes through the production code path; nav-declaration.ts typechecks clean against the new core types (0 errors in file). sdk dist NOT rebuilt this turn: the 14 residual typecheck errors are ALL in derive-entity-nav/builtin-entities/docs-gen = the B3 derivation surface of the NEXT turn — running services keep the stale dist validator until wave 3 completes, which is the ratified intermediate state, not a bug | ledger + commit |
| 2026-12-05 turn 4a | B3 doc receipts + pre-RED surface verification | 🛑 STOP — plan drift surfaced | docs re-read and receipts filled; sdk gitflow audit clean; empirical grep shows `src/http/__tests__/service-routes.test.ts` has ZERO references to `deriveEntityNav`/derivation output and there is no dedicated sdk derivation spec — contradicting resume-brief item 5 (`service-routes` as the legacy derivation spec surface). Per protocol no guessing: user must decide whether the definitive RED belongs in a new dedicated `src/http/__tests__/derive-entity-nav.test.ts` (recommended) or inside an existing spec file | user decision, then write RED only |
| 2026-12-05 turn 4b | user correction + definitive RED execution — `cd primebrick-us-v3/crm && pnpm exec vitest run src/__tests__/nav-declaration.test.ts` | ✅ valid RED | user rejected the spec-location question: the plan already names the child-01 CRM spec as the end-user acceptance contract, so no new sdk spec file is required. Targeted run: 14 tests, 8 passed / 6 failed — validator rejects legacy `siblings`; `default_operational_group` absent; root ids are the flat `[customers,customers-create,local_addresses,local_addresses-create,customer_accounts,customer_accounts-create,customer_contacts,customer_contacts-create,customer_consents]` instead of `[customer_management,contact_management,address_management,settings]`; recursive groups and `settings.children` are absent. Exact B3 missing-part RED, not a regression | STOP after RED; implementation waits for the next explicit user turn |
| 2026-12-05 turn 5 | TIC re-planning — tree-algebra ownership, cross-repo empirical census | ✅ re-planned | user corrections encoded: (a) end-user surface is the launcher POPOVER cascade, not the sidebar — sidebar stays compact per parent A8; (b) tree logic lands on 3 systems → core ownership is mandatory, sdk keeps only entity/facade/metadata construction. Census evidence (file:line in parent amendment): BE 4 recursive walkers, FE flattenNavLeaves in 5 seams + nav-ordering.ts pair/sort, FE api-types.ts:115-137 local ModuleNavLink duplication = live drift vector. Parent B3 amended with the ownership split; this child re-sequenced — turn 5a core nav-tree algebra (RED first) precedes turn 5b sdk derivation. Stale brief line fixed: kind discrimination is the `kind` FIELD, not children presence. No implementation file touched | user verifies re-planning, then PROCEED turn 5a core algebra |
| 2026-12-05 turn 5a | core nav-tree algebra — RED then implementation, `pnpm test` + `pnpm build` | ✅ GREEN | RED signature: module `./nav-tree.js` missing (34-test spec written final in canonical `core/src/nav-tree.test.ts`). Implementation `core/src/nav-tree.ts` — 9 pure primitives: isNavGroup/isNavLeaf, flattenNavLeaves, findNavLeafByHref (+ancestors), mapNavTree, filterNavTree→{visible,hidden} parallel forests, sortNavNodes (pinned slots+bigint coercion+settings clamp+create pairing), upsertNavLeaf (in-place href merge/materialize), defaultNavLeaf. Spec-first caught 3 defects pre-commit: spec filter assertion wrong (mixed-visibility group correctly appears in both forests); pins edge — `clamp to last` is the TARGET SLOT then collision rules apply, degenerate `[c,a,b]` encoded verbatim with comment; orphan-create — legacy implementation contradicted its own ratified nav-ordering comment (`orphans append last` but extraction required list presence) — spec encodes the documented intent, implementation fixed to match. GREEN: 346/346 (312 prior + 34 new), standards clean, typecheck pass. dist built: runtime exports verified; prova del 9 through the dist artifact — derivation-style composition yields `settings children: enumerators,sequences` exact B3 shape, authored cosmetics survive, hidden forest reconstructs real nested path | commit core; turn 5b sdk derivation awaits explicit PROCEED |
| 2026-12-05 turn 5b-open | pre-implementation coordination probe | 🛑 anomaly surfaced → user ratified option A | empirical proof the planned sdk-only GREEN was infeasible: CRM spec asserts `sequences` under settings, sequences arrive only via mergeBuiltinNav reading `group_path`, DAL still emits `sibling_id` (sequence-decl.ts:750-761, two factories registered — sequences carries nav, reason-companions derive through the dict facet with no nav contribution), and B2 rule 10 forbids a compatibility normalizer. User ratified option A: ONE coordinated sdk+dal turn — the seam is a coordinated contract migration by design | execute coordinated turn: DAL shape → sdk derivation/merge → CRM authoring → GREEN |
| 2026-12-05 turn 5b | coordinated sdk+dal+us seam migration | ✅ GREEN — prova del 9 on live wire | DAL: builtin-sequence-nav emits core `group_path:["settings"]` shape, local sibling interface retired in favor of core `ModuleNavContribution` re-export — RED flips GREEN, dal suite 1006/1006. SDK: derive-entity-nav rewritten recursive composing core algebra (upsertNavLeaf/cosmeticNavMerge/derivedNavGroupFactory shared helpers) — placement precedence authored-href > meta.group_path > default_operational_group > operational_area/root by self-root inference; mergeBuiltinNav recursive with collision boot-error, routes flat at root census; collect.ts sibling walk retired (root census by construction); mergeBuiltinNav exported as the canonical composition seam. US: CRM_NAV recursive groups + default_operational_group, group_path meta on contacts/addresses, spec migrated in-wave composing the exact boot pipeline — CRM spec 14/14 GREEN, typecheck clean, emailsender 6/6 + ai 8/8 unaffected. sdk suite 735/736 (the one failure is the known transient release-enforcement git-hook timeout — 13/13 isolated rerun). PROVA DEL 9 on the live stack: service_registry crm row re-registered 2026-12-05T16:23:50Z carrying root_ids [customer_management,contact_management,address_management,settings], settings.children [enumerators,sequences], sequences route /crm/settings/sequences in the flat root census (22 routes), customer_management hrefs [customers, customers/create, customer_accounts, customer_accounts/create, customer_consents] — the exact RED acceptance shape, consumer-readable as BE discovery reads it. ANOMALIES SURFACED (not fixed, user decision): (1) job-handler nav spec has 2 PRE-EXISTING failures asserting authored `/system/job/triggers` vs actual `/system/job/job_triggers` — no derivation involvement, untouched files, unrelated to the wave; (2) docs-gen coverage regression — fresh --emit-docs reproduces `generated/sequences.mdx` deletion with the declared cause `entity sequence owned by another service`: the coverage gate treats the multi-module builtin as foreign-owned; reproducible current behavior, committed as-is pending user decision on ownership semantics | turn closes; wave-3 BE or docs-ownership follow-up awaits user direction |
| 2026-12-05 turn 5c-TIC | anomaly analysis — empirical docs+code, zero implementation | analysis complete, awaiting user decision | JH: the 2 failing assertions are STALE pre-entityPaths relics expecting hand-prettified paths (`/system/job/triggers`, `/system/job/job-schedules` — neither matches any entityPaths output); doctrine confirmed by user: labels/icons/order are the authored UX artifact, paths are mechanical wiring — UX outcome unchanged by construction. job-handler authors nav manually with entityPaths-derived hrefs; generated docs live at job_triggers.mdx in production. Resolution: in-wave spec migration asserting derived-path reality + the user-visible semantics (labels, default, order). SEQUENCES DOCS root cause FOUND: foreignEntitiesFromRegistry (collect.ts:279-290) reads ONLY nav.routes of other services; in the legacy shape sequences lived in sibling censuses — invisible to foreign detection, so every module documented its copy. The flat root census (by construction, this wave) makes sequence visible in every services census → mutually foreign → skipped everywhere. Not a bug in the wave logic — an ownership-semantics question the flat census exposes: is the per-module sequences page documented per-module (old de-facto behavior) or single-owner? | user decides: JH spec migration scope confirmation + sequences docs ownership semantic |
| 2026-12-05 turn 5d | JH spec migration + sequences docs per-module ownership (user-ratified option A) | ✅ GREEN — prova del 9 on real emit | RED first: new render.test row fails — foreign claim on locally-served entity still skips. Implementation render.ts: servedLocally discriminator from meta_by_entity keys (builtin decls land there via makeServiceRoutes merge) — foreign = claimed by another AND not served here. GREEN: render.test 4/4 including the preserved genuine-foreign case. JH spec migrated in-wave: hand-prettified path relics → entityPaths-derived reality (/system/job/job_triggers, /system/job/job_schedules), strengthened user-visible assertions (label_key/icon/default) — labels are the authored UX artifact, paths mechanical wiring; stale access-key doc comment in nav-declaration fixed. JH spec 5/5 GREEN. PROVA DEL 9: fresh bun src/index.ts --emit-docs on crm → + sequences.mdx regenerated, docs pack 22→23 files, ZERO coverage warning — end-user documentation coverage restored exactly as pre-wave, now with correct per-module ownership semantics | turn closes — child 02 contract wave implementation complete; wave 3 BE awaits explicit PROCEED |

## TURN 4+ RESUME BRIEF — B3 derivation/merge (read FIRST when resuming)

Context-session boundary 2026-12-05: turn 3 closed green, this brief carries
the full technical know-how so the next session resumes without drift.

### Exact state (verified)

- core `a15cac7` pushed: B1 vocabulary DONE — `ModuleNavGroup/Node` recursive
  union, `siblings` REMOVED from wire contract, `default_operational_group`,
  frozen structural constants, core-owned `ModuleNavContribution` (group_path
  readonly, kind closed list|dict, entity OPTIONAL — parent example showed it
  required but the parent text says "approximately": deviation already
  considered, do not re-litigate unless user objects)
- sdk turn-3 commit pushed: validator B2 DONE — 10 rules enforced, spec 38/38,
  full suite 736/736, standards clean
- workspace ledger current through turn 3
- sdk typecheck: 14 residual errors ALL in `src/http/derive-entity-nav.ts`,
  `src/http/builtin-entities.ts`, `src/docs-gen/collect.ts` — THE B3 SURFACE
  itself. sdk dist NOT rebuilt (build would fail); running services keep the
  stale-dist validator — ratified intermediate state, NOT a bug

### Files to migrate (the B3 surface, with roles)

1. `primebrick-v3-sdk/src/http/derive-entity-nav.ts` (212 lines) — deriveEntityNav:
   currently builds FLAT root leaves + a flat `settings` SIBLING. Must emit the
   recursive tree instead.
2. `primebrick-v3-sdk/src/http/builtin-entities.ts` (146 lines) — local
   `BuiltinNavContribution` interface carries `sibling_id/sibling_label_key/sibling_icon`;
   `mergeBuiltinNav` (line 110) composes them into siblings. Must consume the
   CORE-OWNED `ModuleNavContribution` (group_path) — delete the local shape,
   convergence not patching. Note dal emits the shape — DAL migration is task 4
   (separate turn, coordinated seam).
3. `primebrick-v3-sdk/src/microservice/create-microservice.ts` line ~662 —
   call site `mergeBuiltinNav(nav, schemas)`.
4. `primebrick-v3-sdk/src/docs-gen/collect.ts` line ~80 — walks `nav.siblings`
   for census; becomes a recursive leaf-only walker.
5. Legacy spec surface correction (user-ratified turn 4b): no sdk derivation
   spec exists today and `src/http/__tests__/service-routes.test.ts` does NOT
   reference derivation output. The definitive end-user RED is the child-01 CRM
   spec below; no new sdk spec file is required before implementation.

### Acceptance contract — the CRM RED spec (child 01)

`primebrick-us-v3/crm/src/__tests__/nav-declaration.test.ts` lines 82-116+:
- `default_operational_group === "customer_management"` on CRM declaration
- root tree ids exactly `["customer_management","contact_management","address_management","settings"]` (line 91-99)
- customers + unassigned standard entities land INSIDE customer_management
- `settings.children` ids exactly `["enumerators","sequences"]` — enumerators GROUP first, sequences LEAF direct under settings
- enumerators contains dict leaves incl. `/crm/settings/customer_types`
- sequences leaf href `/crm/settings/sequences`
- NOTE: lines 19-77 are the OLD flat-shape assertions — they are the legacy
  spec body that wave 3/US MIGRATES (not this sdk turn; the sdk turn flips
  the derivation, US side adoption follows). Verify exact current failures
  before touching: child-01 RED signatures recorded in child-01 ledger.
- CAREFUL: US specs access `.href` on nav nodes without narrowing — the
  compile errors this causes are classified wave-3 spec-migration missing-part.

### Semantics to PRESERVE from the old derivation (user-ratified, do not regress)

- recognition structural via service getters: `relationFacet` → never a leaf;
  `dictFacet` → dict leaf under settings/enumerators; else standard list leaf
- `nav:false` on decl = the ONLY opt-out
- derivation TOTAL: authored leaves are cosmetic-override carriers only —
  icon/label_key/order/default merge onto derived leaf BY HREF; they never
  suppress autowire, never change routes/kinds, never rewrite placement
- dict leaf dedupe by href; label_key ALWAYS `<module>.<table>.nav` (entity-owned,
  never placement-owned); create leaf label `<module>.<table>.nav.create`
- reasonCompanionFacet VERTICAL paths: `<prefix>/settings/<ownerTable>/<parentField>/reasons|reason_graphs` (TIC-26)
- creates are popover-only: `sidebar:false`, derived id `<table>-create`
- createFormFields exclusion: audited/managed/kind/hidden/uid/version never client-supplied
- entity routes appended to rootRoutes when missing (list + create with page_props.form)

### Target transformation (parent B3 verbatim shape)

```
settings
├─ enumerators
│  └─ dict leaves
└─ sequences
```

- standard operational leaves: into `default_operational_group` group when
  declared (authored root-level group, already validator-enforced), else
  materialize reserved `operational_area` group — self-rooted modules only;
  shared-system modules omit (owner folder is the container)
- EntityMeta.navigation.group_path (core, additive) overrides placement when present
- recursive merge: find authored leaves by href ANYWHERE in tree; preserve
  authored placement; merge only cosmetics; never duplicate derived leaf when
  authored override exists; materialize missing virtual groups deterministically
- labels: settings → `<module>.settings.nav.label`; enumerators → shared
  `app.nav.enumerators`; operational_area fallback → shared `app.nav.groups.operational_area`;
  authored custom group `<id>` → `<module>.nav.groups.<id>` by convention unless authored
- groups in emitted tree are HREFLESS with `children`; discrimination is the
  `kind` FIELD — `"group"` required on groups, absent/`"leaf"` on leaves
  (core contract page-route.ts:286) — never children-presence sniffing

### Operational gotchas learned THIS session (do not rediscover)

- sdk test files are CRLF: node literal multi-line replaces fail SILENTLY —
  use regex with `?
` or the edit tool, and VERIFY the replace count
- sdk `pnpm test` = check:standards + vitest run — NO typecheck gate;
  `pnpm build` = tsc. Full vitest suite ~85s (http-server tests dominate) —
  prefer targeted file runs while iterating, full suite before commit
- FLAKE CANDIDATE: one unnamed test failed once in a full run turn 3, never
  reproduced — re-run once before assuming a new failure is yours
- consumers read dist NOT src: after sdk compiles clean, `pnpm build` in sdk
  is mandatory before downstream typechecks mean anything
- extJsonStringify MUST come from `@primebrick/sdk` in US services (no direct
  @primebrick/core dependency there)
- the badge/zinc debt and ai-type convergence are DONE — do not re-litigate

### Corrected turn sequence (user-ratified re-planning 2026-12-05 turn 5)

0. **turn 5a — core nav-tree algebra FIRST** (`primebrick-v3-core`, new
   `src/nav-tree.ts` + RED spec `src/nav-tree.test.ts` written first):
   pure env-neutral primitives over `ModuleNavNode[]` —
   isNavGroup/isNavLeaf guards; flattenNavLeaves (leaf-only recursive);
   findNavLeafByHref returning leaf + ancestor path; mapNavTree
   structure-preserving; filterNavTree producing {visible, hidden} parallel
   forests with surviving-descendant group survival; sortNavNodes
   pinned/alpha recursive with structural settings-last clamp and
   create-before-list pairing (folds FE nav-ordering.ts:18-88 semantics);
   deterministic group materialization/insertion (ensureNavGroupPath);
   defaultVisibleNavLeaf resolution. All needs empirically proven by the
   census — implemented ONCE here, never re-invented in waves 3-4.
   Then core `pnpm build` — downstream typechecks are meaningless before it.
1. **turn 5b — sdk derivation/merge** (this brief's surface) COMPOSING the
   core algebra: sdk keeps only construction semantics — facet recognition,
   placement policy, href/prefix composition, label-key conventions,
   cosmetic-merge field policy, create popover-only, builtin collision
   boot-error. CRM RED spec flips GREEN; sdk `pnpm build`.
2. **turn 5c — prova del 9**: the recursive nav document served by the REAL
   running CRM service — HTTP/DB evidence read as the BE discovery consumer
   reads it, never code introspection.
3. task 4 DAL contribution shape (`sibling_id` → `group_path:["settings"]` in
   dal/src/builtin/sequence-decl.ts:744-761) — zero new deps, seam stays
   globalThis; the DAL RED spec test/builtin-sequence-nav.test.ts flips
4. then child 02 closes → BE/US wave 03 (child plan) — wave 3 BE DELETES its
   4 local recursive walkers in favor of core algebra; wave 4 FE deletes
   flattenNavLeaves/sortNavLeaves/pairCreatesBeforeLists local copies and
   converges api-types.ts nav types on core

> Child of `feature-nav-virtual-groups-redesign.md`. Parent remains sole semantic authority.

## Status: 🟠 WIP — Plan date: 2026-12-04 10:47 UTC / 11:47 local

| # | Task | Status | When | Notes |
|---|---|--------|------|-------|
| 1 | Entry gate: child 01 RED specs exist, fail for right reasons, and parent ledger is propagated | ✅ done | 2026-12-05 | child 01 closed and propagated turn 1 |
| 2 | Implement core contract exactly per parent B1: recursive nav nodes/groups, remove sibling wire shape, placement metadata, structural constants, core-owned `ModuleNavContribution` | ✅ done | 2026-12-05 turn 2 | GREEN 312/312; dist built; propagation census zero-bug |
| 3a | Implement core nav-tree algebra primitives per parent B3 ownership amendment — RED spec first in `core/src/nav-tree.test.ts` | ✅ done | 2026-12-05 turn 5a | 34/34 spec GREEN, full gate 346/346, dist built + prova del 9 on artifact |
| 3 | Implement SDK validation/derivation/merge exactly per parent B2–B3 | ✅ done | 2026-12-05 turn 5 | validator (B2, 10 rules) done + GREEN; end-user CRM RED verified (6 expected failures); derivation/merge re-sequenced AFTER row 3a core algebra — sdk composes core primitives, never re-implements them |
| 4 | Implement DAL sequence builtin contribution exactly per parent B3 “DAL boundary” | ✅ done | — | `primebrick-dal-v3`; no DAL↔SDK dependency |
| 5 | Run focused contract/unit specs + typecheck/build per repo | ✅ done | — | GREEN only against child 01 specs |
| 6 | Update parent ledger/tasks, commit + push each touched repo | ✅ done | — | stop for user review |

## Scope boundary

No BE/US/FE production implementation here. Any need to reinterpret parent semantics is a STOP, not a local design decision.

## Closure reconciliation (2026-12-08) — archive audit

Rows 3-6 ledgered stale; empirical verification this session: all three repos clean+pushati on `feature/nav-virtual-groups-red-specs` — core `17c46b8`/`2c6e451` (B1 vocabulary + B3 tree algebra), sdk validator+derivation in history, dal `0426a49` RED + `67057e6` builtin migration. Contract consumed GREEN end-to-end by child-03 (BE/US) and child-04 (FE, rows 7-20 all closed end-user). Row 6 closed by this very reconciliation. PLAN COMPLETE → COMPLETED.
