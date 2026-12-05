# Feature nav virtual groups — child 03: BE + US discovery/authoring wave

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn: read this plan and named parent sections; fill receipts; execute only scope; anomaly/drift → STOP → ask; update ledger/status; commit + push.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:17-46` | docs before code in every touched repo | mandatory fresh TOC gate |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:37-48` | `part_of`+code derive namespace; validator enforces containment | BE discovery contract |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:122` | `/api/v1/modules` is the single discovery document | BE output boundary |
| `primebrick-fe-v3/docs/ai/i18n-translation-sources.md:89` | every key seeded x7 at birth | BE/US translation work |
| parent redesign B4:382-444 | recursive access filter, nav_hidden parallel forest, siblings emission retired, leaf-only walkers, structural keys x7 BE patch | the exact implementation contract for this turn |
| primebrick-be-v3/src/modules/system/module-discovery.service.ts:118-146 | filterNavLinks assumes href on every node — the live crash root cause; legacy sibling era walker | replaced by core filterNavTree composition |
| primebrick-be-v3/src/modules/system/module-discovery.service.ts:326-378 | sibling module emission block — legacy flat-settings era | deleted wholesale: settings lives inside the recursive tree now |
| primebrick-v3-core/src/nav-tree.ts:109+ | filterNavTree returns {visible,hidden} parallel forests preserving ancestor shells | exactly the B4 hidden-forest contract — compose, never reimplement |
| user evidence 2026-12-05 | live BE crash TypeError undefined.startsWith at filterNavLinks via keyOf — stack dev broken for /api/v1/modules | wave 3 opened by user PROCEED with the crash as the end-user RED evidence |
| turn scope decision | THIS turn = discovery-service recursive migration (crash fix + filter + hidden forest + siblings retirement + walkers). Translation x7 patch + access-inventory migration verify next turn — budget-honest decomposition | recorded per user turn-cadence rule |

## VERIFICATION LEDGER
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-04 10:47 UTC | plan split | ✅ encoded | child owns BE discovery/access/translations plus CRM authoring | wait for child 02 |
| 2026-12-05 turn w3a | BE discovery recursive migration — MID-TURN BANKED, not GREEN | 🟠 WIP — precise state | DONE: filterNavLinks replaced by core filterNavTree composition (filterNavForest); materializeNavIcons/collectLabelKeys union-aware; siblings emission block DELETED + NavSiblingDecl gone; DiscoveredModule nav/nav_hidden typed ModuleNavNode[]; fixture kind-group migrations applied (child-01 RED block + 2 legacy admin). GREEN EVIDENCE: child-01 recursive regression block 4/4 flips (612/620/628/635 pass — nav_hidden parallel forest proven). REMAINING 10 failures need fixture-by-fixture in-wave migration analysis: (1) MY recursiveCrmRow fixture INVALID per validator — code crm2+part_of crm violates derived prefix/namespace, validator rejects→null meta→undefined nav. FIX: rename code crm; (2) crmRow legacy fixture carries /system/crm/pipeline leaf+route — SECOND PREFIX violating ratified exactly-one-prefix B2 contract — nav null. OPEN DECISION: the test asserts access namespace follows MODULE not URL root across two prefixes — premise dead under B2? migrate or litigate; (3) app-wildcard test failure unexplored; (4) 4 icon-materialization failures unexplored; (5) spec TS narrowing errors on union (children/default/href access) — need type guards in assertions. NOT DONE: access-inventory type migration (collectHrefs logic already recursive-safe), full BE suite, prova del 9 live. WIP committed on feature branch — suite was already red pre-turn (17 child-01 RED failures), nothing regressed | resume: fixtures (1)(2) first, then icon analysis, spec narrowing, inventory, suite, live proof |

> Child of `feature-nav-virtual-groups-redesign.md`. Parent remains sole semantic authority.

## Status: ⚪ TODO — Plan date: 2026-12-04 10:47 UTC / 11:47 local

| # | Task | Status | When | Notes |
|---|---|--------|------|-------|
| 1 | Entry gate: child 02 contract wave GREEN and committed/pushed | ✅ done | 2026-12-05 | contract wave pushed incl. turn 5d fixes |
| 2 | Implement BE discovery/access filtering/recursive hidden forests/translation seeding exactly per parent B4 | ⏳ not done | — | `primebrick-be-v3` |
| 3 | Implement US CRM semantic groups/entity placement/default operational group/x7 labels exactly per parent B6 | ⏳ not done | — | `primebrick-us-v3`; no route or permission migration |
| 4 | Verify `/api/v1/modules` HTTP shape and DB translation rows empirically | ⏳ not done | — | real stack evidence, not assumptions |
| 5 | Run child 01 BE/US/access specs GREEN plus repo checks | ⏳ not done | — | record exact evidence |
| 6 | Update parent ledger/tasks, commit + push each touched repo | ⏳ not done | — | stop for user review |

## Scope boundary

No FE implementation here. If live registry data diverges from the TIC census in the parent, STOP and report before adapting.
