# Parent feature — nav virtual groups, enum cascade and strict root ownership

> **PARENT PLAN — canonical semantic authority.** Execution is split into child plans. Children must point back here and must not re-decide architecture. This parent remains the single source of truth for semantics, contract design, RED expectations, acceptance criteria, and cross-wave reconciliation.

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
| `primebrick-fe-v3/docs/ai/workflow.md:9` | workflow must be re-read every turn, not once per session | re-read before this correction turn |
| `primebrick-fe-v3/docs/ai/workflow.md:17` | documentation deep-dive is mandatory before TIC/TOC | canonical nav/i18n/E2E/enforcement docs already drive this plan |
| `primebrick-fe-v3/docs/ai/workflow.md:48` | doubt protocol: docs → user, never guess | user corrected the ownership semantics; this revision encodes those corrections exactly |
| `primebrick-fe-v3/docs/ai/workflow.md:84` | TIC is empirical; censuses and gaps belong in the plan | live DB census and code evidence are recorded below |
| `primebrick-fe-v3/docs/ai/workflow.md:97` | pseudo-code belongs to TIC so TOC is transcription | tree type, derivation precedence and launcher projection are specified below |
| `primebrick-fe-v3/docs/ai/workflow.md:185` | gitflow audit before touching a repo; every commit pushed | workspace audit ran clean before editing this plan |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:37` | `part_of` + module code derive the module namespace | corrected semantics keep `system` as shared root and self-root collapse |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:48` | validator enforces primary prefix and containment | foreign projection and settings-namespace injection must be validator-enforced |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:77` | extra root memberships are currently allowed | this is the breaking seam being removed |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:122` | `/api/v1/modules` is the single discovery document | launcher composition consumes module trees from this payload |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:165` | nav link with surviving children stays as group header | access filtering semantics already anticipate groups; groups become hrefless virtual nodes |
| `primebrick-fe-v3/docs/ai/i18n-translation-sources.md:89` | every key is seeded in all seven languages at birth | `Enumeratori`, fallback group and authored CRM groups require x7 seeds |
| `primebrick-fe-v3/docs/ai/enforcement-over-verification.md:7` | illegal shapes must be unrepresentable or rejected at mandatory checkpoints | root grammar, virtual groups and settings confinement are type/validator/boot enforced |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:25` | final persistent specs only | RED specs will be written in canonical `src/e2e` before implementation |
| `primebrick-fe-v3/docs/ai/commit-verification.md:18` | typecheck alone is never verified | GREEN requires browser/HTTP/DB evidence on the real stack |
| `primebrick-fe-v3/docs/dev-guide/app-shell.mdx:151-159` | current shell docs describe module labels and a `{app} / {module} / {page}` breadcrumb | user has now ratified recursive virtual-group breadcrumbs/favorites/sidebar context; this doc is a required rewrite target in TOC, not a contract to preserve |
| `primebrick-v3-core/AGENTS.md:39-47` | core is the root; dal-pg/sdk/ui are sibling branches of the shared library tree | touching DAL does not create a dependency edge or invert the tree |
| `primebrick-v3-sdk/docs/dev-guide/cache-layer.mdx:343-346` | SDK has zero dependency on the DAL — no import, no package dependency | the nav redesign must preserve the zero-dependency boundary |
| `primebrick-dal-v3/src/builtin/builtin-register.ts:5-14` | neither SDK nor DAL may import the other; the intentional seam is the `Symbol.for` globalThis registry | the sequence nav contribution can be migrated in shape without adding coupling |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-03 23:01 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace | ✅ clean | clean — develop + main (+ at most one open work branch) | none |
| 2026-12-03 22:4x UTC | PostgreSQL live `service_registry` census | ✅ observed | `crm/crm`; `ai`, `job`, `emailsender` under `system`; reserved `settings/system`; ai/crm/job/emailsender currently emit settings siblings | current duplication confirmed |
| 2026-12-03 22:4x UTC | PostgreSQL nav-id census | ✅ observed | CRM operational leaves + creates at root; 12 CRM dict leaves + sequences under settings sibling; job/ai/emailsender settings siblings carry sequences | settings must fold into owner tree |
| 2026-12-03 23:0x UTC | code evidence `derive-entity-nav.ts` | ✅ verified | `primebrick-v3-sdk/src/http/derive-entity-nav.ts:24` says derivation is total; `:159-185` merge creates only cosmetic overrides; `:112-146` puts dicts in a settings sibling | user point 8: today authored placement override does **not** hold; this plan introduces it deliberately |
| 2026-12-03 23:0x UTC | code evidence `builtin-entities.ts` | ✅ verified | `primebrick-v3-sdk/src/http/builtin-entities.ts:96-145` merges builtins into `siblings`; collision with module-authored builtin is boot error | builtin sequences must merge into the virtual settings group instead |
| 2026-12-03 23:0x UTC | code evidence access grammar | ✅ verified | `primebrick-v3-sdk/src/service/nav-declaration.ts:175-182` derives `access.{partOf}.{code}` collapsing when `partOf===code` | user point 9 confirmed: keep `{module}|{"system"}` grammar; no access migration |
| 2026-12-04 08:31 UTC | user correction pass | ✅ encoded | System remains shared root; no `/system/job → /job`; viewport max 3 with horizontal depth scroll; sidebar user-visible behavior untouched | update plan + commit + push |
| 2026-12-04 08:31 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace | ✅ clean | clean — develop + main (+ at most one open work branch) | commit this corrected plan |
| 2026-12-04 08:44 UTC | architecture probe — platform settings label | ✅ verified | `primebrick-be-v3/src/modules/module-nav-meta.ts:45-60` proves `settings` is BE-owned/reserved; live registry row has mutable `label_key='system.settings.title'`; therefore the launcher group label must be a structural constant, not that mutable module label | encode `Impostazioni Globali` by construction |
| 2026-12-04 08:44 UTC | architecture probe — root ordering | ✅ verified | `primebrick-fe-v3/src/lib/shell/modules-shell.svelte.ts:160-172` currently sorts `system` FIRST; `SidebarAppLauncher.svelte:76-102` prepends favorites but appends hidden roots after navigable roots | centralize ordering as favorites first, business roots alphabetical, system last even in reveal mode |
| 2026-12-04 08:47 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace | ✅ clean branch shape | clean — develop + main (+ at most one open work branch); uncommitted plan edit is the expected payload of this turn | commit + push plan refinement |
| 2026-12-04 08:53 UTC | current-location marker census | ✅ verified | `SidebarAppLauncher.svelte:636-637,750-751,818-819,867-868` — four renderings of the same “you are here” dot (`size-1.5 rounded-full bg-primary`) across root/module/favorite/page rows | replace the shared marker semantics everywhere it appears in the launcher |
| 2026-12-04 08:53 UTC | icon/color verification | ✅ verified | Lucide official page confirms `circle-dot`; `@primebrick/ui` re-exports `@lucide/svelte` via `src/lib/vendor/lucide.ts:5`; local package file `node_modules/@lucide/svelte/dist/icons/circle-dot.svelte` exists; `app.css:59` defines `--color-info` | use `CircleDot` + `text-info` |
| 2026-12-04 08:54 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace | ✅ clean branch shape | clean — develop + main (+ at most one open work branch); uncommitted plan edit is the expected payload of this turn | commit + push marker refinement |
| 2026-12-04 09:05 UTC | architecture probe — breadcrumb/sidebar current anatomy | ✅ verified | `AppPageBreadcrumb.svelte:24-48` auto-prepends a clickable root menu; `module-breadcrumb.ts:1-98` builds clickable module/page menu segments; `SidebarAppLauncher.svelte:517-524` makes the sidebar application trigger `{root} / {module}`; `AppSidebar.svelte:164-222` already has one collapsible child level but terminal leaves are the navigable rows | user clarification requires recursive clickable group breadcrumbs, `{L1}/{L2}` sidebar context, and sub-nav only where depth requires it |
| 2026-12-04 09:06 UTC | user decision pass — fallback/favorites/breadcrumb/sidebar | ✅ encoded | unassigned operational leaves stay in the deterministic automatic operational grouping; fallback label is `Area operativa`; favorites reproduce the full source navigation path; breadcrumb group segments remain clickable combo-selects; sidebar links render terminal leaves with sub-nav where depth requires it | rewrite A4/A8/B3/B5/B6/C/D before any implementation |
| 2026-12-04 09:07 UTC | architecture probe — DAL builtin sequence seam | ✅ verified | `primebrick-dal-v3/src/builtin/sequence-decl.ts:744-761` still returns `sibling_id:"settings"` and `order:1_000_000` | add a dedicated `primebrick-dal-v3` task; SDK-only changes are insufficient |
| 2026-12-04 09:08 UTC | architecture probe — core type locations | ✅ verified | `primebrick-v3-core/src/page-route.ts:217-320` owns `ModuleNavLink`, `ModuleNavSibling`, `ModuleNavDeclaration`; `primebrick-v3-core/src/entity-meta.ts:1121-1165` confirms `EntityMeta` is the closed schema to extend | contract edits land in core, not SDK-local types |
| 2026-12-04 09:12 UTC | architecture probe — settings ordering precedent | ✅ verified | `primebrick-fe-v3/src/lib/shell/modules-shell.svelte.ts:76-93` already enforces settings-family rows last across launcher/breadcrumb seams | preserve settings-last as a structural invariant inside owner trees; CRM operational groups use the existing pinned-order semantics |
| 2026-12-04 09:24 UTC | consumer census — recursive nav shape | ✅ verified | SDK sibling/legacy seams concentrated in 4 files (`docs-gen/collect.ts`, `http/builtin-entities.ts`, `http/derive-entity-nav.ts`, `service/nav-declaration.ts`); BE nav/link consumers in 6 files (`module-nav-meta.ts`, `module-nav-types.ts`, `module-discovery.service.ts`, `access-inventory.ts`, `translations.service.ts`, discovery tests); FE nav consumers in 13 files including launcher/sidebar/shell/access-guard/nav-ordering/PageHeader/api-types; US has exactly 4 `ModuleNavDeclaration` files (`ai`, `crm`, `emailsender`, `job-handler`) | compatibility traversal is explicit scope, not TOC discovery |
| 2026-12-04 09:24 UTC | live translation probe — System owner folder labels | ✅ observed | `job.module.name` x7 includes `it-IT='Gestione Processi'`; `ai.module.name` x7 includes `it-IT='Gestione Assistenti AI'`; `emailsender.module.name` x7 includes `it-IT='Gestione Comunicazioni'` | the automatic owner-folder label can use the module `label_key` display name; no separate owner-label override is needed now |
| 2026-12-04 09:27 UTC | refinement closure — sibling removal, invariants, go-to semantics | ✅ encoded | legacy `siblings` rejected rather than normalized; projected tree requires every leaf to have an L2 organizational/owner group; owner folders alpha with settings/global settings clamped last; group go-to/breadcrumb selection resolves default visible descendant without giving groups hrefs | final diff check, commit + push |
| 2026-12-04 09:28 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace + `git diff --check` | ✅ clean branch shape | clean — develop + main (+ at most one open work branch); uncommitted plan edit is the expected payload of this turn; diff whitespace check passes | commit + push this refinement |
| 2026-12-04 09:44 UTC | user correction — CRM unassigned operational leaves | ✅ encoded, supersedes the 09:06 fallback reading | `Gestione Clienti` is the renamed successor of the old CRM operational bucket; `customer_accounts`, `customer_consents`, and future unassigned standard entities remain there. `Area operativa` is only the generic fallback when a module does not author its default operational container | added explicit `default_operational_group` contract; CRM sets it to `customer_management` — no guessing/manual redistribution |
| 2026-12-04 09:44 UTC | doc/probe — DAL dependency boundary | ✅ verified | `primebrick-v3-core/AGENTS.md:39-47` shows DAL/SDK as sibling branches; `primebrick-v3-sdk/docs/dev-guide/cache-layer.mdx:343-346` states SDK has zero DAL dependency; `primebrick-dal-v3/src/builtin/builtin-register.ts:5-14` documents the intentional globalThis seam because neither side may import the other | touching DAL migrates an existing emitted contribution shape; it does not add a dependency or break the libs tree |
| 2026-12-04 09:44 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace | ✅ clean | clean — develop + main (+ at most one open work branch) | final diff check, commit + push |
| 2026-12-04 10:11 UTC | architecture evaluation — sequence model vs nav seam contract | ✅ encoded | moving the full persisted `SequenceEntity` model into core is rejected: core already owns wire/algebra (`SequenceDecl`, directives, predicates), while DAL owns persistence schema/decorators/DomainService. The adopted micro-correction is narrower: core owns the serializable relative `ModuleNavContribution` shape consumed by both sides of the existing seam | prevents duplicate contribution-type drift without adding DAL↔SDK coupling or persistence leakage into core |
| 2026-12-04 10:47 UTC | parent/child split | ✅ encoded | parent remains the only semantic authority; four execution children own RED specs, contract wave, BE/US wave, FE/GREEN/docs. Children cite parent sections rather than duplicating decisions | commit split and stop for user review |
| 2026-12-04 11:05 UTC | child 01 propagation — first valid RED signature | ✅ recorded | final persistent FE spec written after correcting hydration race against canonical nav specs; headed run fails because current root ordering ends with `CRM`, not `System`. No production code changed | child 01 remains open for remaining RED coverage |
| 2026-12-05 contract RED propagation | child 01 rows 1–9 complete | ✅ recorded | browser RED rows 1–7 and contract/access RED rows 8–9 are written, executed focused, ledgered, committed, and pushed. Contract commits: SDK `a1ab53f`, DAL `0426a49`, BE `e327f42`, US `9482344`; no production implementation file touched | child 02 contract wave may start only as a separate governed execution scope |
| 2026-12-05 tree-algebra ownership refinement | user correction + cross-repo empirical census | ✅ encoded | user directive: logic landing on multiple systems belongs in core; sdk keeps only entity/facade/metadata construction. Census evidence: BE 4 separate recursive walkers (module-discovery.service.ts:118-144,196-207,173-186; access-inventory.ts:22-26), FE flattenNavLeaves consumed in 5 seams + sortNavLeaves/pairCreatesBeforeLists/settingsLast (nav-ordering.ts:18-88), FE api-types.ts:115-137 re-declares ModuleNavLink locally despite core dependency — live drift vector. Core owns the tree algebra once; BE wave-3 and FE wave-4 delete local reimplementations. B3 amended with the ownership split; child 02 re-sequenced: core algebra turn precedes sdk derivation turn | child 02 executes turn 5a core algebra first |
| 2026-12-05 wave-4 TIC resume | child-04 empirical acquisition — zero implementation | ✅ verified, propagation reconciled | all repos clean+pushed on the wave branch; dev stack live; crash chain verified verbatim `modules-shell.svelte.ts:124-126/133-141/162-170`; full consumer census file:line in child-04; core algebra exports verified `core/src/nav-tree.ts`; RED specs present; lint machinery confirmed config-gated `check-standards.ts`. Ledger propagation debt from the budget-cut wave-3 closure reconciled: child-03 table ✅, parent tasks 5/6 ✅. Turn decomposition w4a–w4g encoded in child-04 — w4a types convergence+crash fix first (degenerate flat render restored in one turn, no big-bang), then projection, surfaces, favorites, enforcement+docs | user reviews decomposition → PROCEED w4a |

## Status: 🟢 DONE — all children closed end-user, family archived 2026-12-08 — Plan date: 2026-12-04

| # | Task | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC doc deep-dive, live registry/nav census, reference census | ✅ done | 2026-12-03 | evidence in ledger |
| 2 | Encode corrected architecture and RED end-user specs in this plan | ✅ done | 2026-12-04 | user corrections encoded; awaiting approval/PROCEED |
| 3 | Split the oversized execution plan into child plans while preserving this parent as canonical semantic authority | ✅ done | 2026-12-04 | children: `01-red-specs`, `02-contract-wave`, `03-be-us-wave`, `04-fe-green-docs` |
| 4 | Execute child 01 — definitive RED specs only | ✅ done | 2026-12-05 | governing file: `feature-nav-virtual-groups-01-red-specs.md`; rows 1–9 RED evidence complete; no production implementation touched |
| 5 | Execute child 02 — core/sdk/dal contract wave | ✅ done | 2026-12-05 | core algebra+contract `2c6e451`/`17c46b8`, sdk validator+derivation `934b0d6` chain, dal seam `67057e6`, US CRM authoring absorbed in coordinated turn 5b `5c272b7` — live registry proof; child-02 ledger turn 5d closes implementation |
| 6 | Execute child 03 — BE + US discovery/authoring wave | ✅ done | 2026-12-05 | discovery recursive 444/444 `0335329`, platform_owner capability, x7 translations live `2b15ef8`; child-03 ledger w3-close; table reconciliation landed in w4-TIC |
| 7 | Execute child 04 — FE implementation, end-user GREEN, docs | 🟠 in progress — TIC complete | 2026-12-05 | child-04 census + turn decomposition w4a–w4g encoded; crash chain/consumer census verified file:line; awaiting PROCEED on w4a |
| 8 | Final parent reconciliation: verify every child ledger, close drift, archive only when fully done | ✅ done | 2026-12-08 | reconciliation executed: children 01/02/03 verified in COMPLETED/, 04 completed end-user (rows 16+17 closed, FE 0c012c7b + acefab6b), zero ⏳ in any family plan; archival pass this commit |

---

## Part A — Corrected semantic model (user-ratified in this thread)

### A1. `part_of` stays; it does **not** mean self-root for every service

The legal ownership grammar is:

```text
part_of === code      → self-rooted module/app
part_of === "system" → participation in the shared System virtual root
```

No other foreign `part_of` is legal for a service nav declaration. `system` is the only shared root because it is the virtual module/root of BE and core US services.

Therefore:

- `job` remains `part_of:"system"` → `/system/job/**`, access `access.system.job.*`;
- `ai` remains `/system/ai/**`, access `access.system.ai.*`;
- `emailsender` remains `/system/emailsender/**`, access `access.system.emailsender.*`;
- `crm` remains self-rooted → `/crm/**`, access `access.crm.*`;
- **there is no route migration and no role-permission migration**.

The breaking change is narrower and precise: a module can no longer project extra route prefixes into another root, and can never write leaves/settings into the reserved `/system/settings` namespace owned by the BE settings module.

### A2. Level 1 is the module/root fusion, but System is a shared virtual root

For a self-rooted module, level 1 already is the module. CRM must therefore not repeat itself:

```text
CRM
├─ Gestione Clienti
│  ├─ Nuovo Cliente
│  └─ Lista Clienti
├─ Gestione Contatti
│  ├─ Nuovo Contatto
│  └─ Lista Contatti
├─ Gestione Indirizzi
│  ├─ Nuovo Indirizzo
│  └─ Lista Indirizzi
└─ Impostazioni
   ├─ Enumeratori
   │  ├─ Tipi cliente
   │  └─ …
   └─ Sequenze
```

For the shared System root, every participating service contributes a **virtual owner folder** at level 2. By default that folder uses the module display label (`label_key` resolution, never raw `code` when a label exists). Example:

```text
System
├─ Gestione Assistenti AI     ← virtual owner folder contributed by ai
│  └─ Impostazioni
├─ Gestione Comunicazioni     ← virtual owner folder contributed by emailsender
│  └─ Impostazioni
├─ Gestione Processi          ← virtual owner folder contributed by job-handler
│  ├─ Triggers/Schedules/Runs ← operational leaves or authored subgroups
│  └─ Impostazioni            ← job settings, confined inside job
│     └─ Sequenze
└─ Impostazioni Globali       ← exactly one BE/platform settings branch
   ├─ Profilo/Utenti/Ruoli/…
```

These second-level rows are not “module rows” in the old sense. They are virtual organizational folders. The fact that their default label often equals the module display name is an automatic presentation rule, not a return to the old module-column semantics.

### A3. Marketplace/self-rooted modules and System

CRM is the POC of a separable marketplace brick and remains self-rooted. If a marketplace module ever participates in System, it can only contribute its own virtual owner folder at level 2. Its settings remain confined under its own module settings branch (`/<root>/<code>/settings` or `/crm/settings` for self-rooted CRM). It can never contribute leaves to `System → Impostazioni Globali` (`/system/settings`) — that namespace is reserved to the BE settings module.

### A4. Operational grouping vs settings

Settings is necessary but is not the application. The application level is the operational organization of the module:

- self-rooted modules need a deterministic default operational container. Its generic fallback label is **`Area operativa`** (`app.nav.groups.operational_area`, translated x7), but a module may author/rename that default container. This is not manual per-entity redistribution: an unassigned leaf always remains in the module's default operational container;
- shared-system modules: the owner virtual folder already is the mandatory organizational level, so unassigned operational leaves may be direct children of that owner folder; authored subgroups are still allowed and create deeper cascade levels;
- CRM authors semantic groups: `customer_management`, `contact_management`, `address_management` → “Gestione Clienti/Contatti/Indirizzi”. Crucially, **`Gestione Clienti` is the renamed successor of the old CRM operational module bucket**, not a folder containing only the `customers` entity. Therefore entities not explicitly moved elsewhere — currently `customer_accounts`, `customer_consents`, and future unassigned standard entities — remain under `Gestione Clienti`. `Area operativa` does **not** appear in CRM unless CRM one day stops authoring its default operational container.

Ordering follows the existing nav contract rather than inventing a second one: pinned positions win, unpinned nodes sort alphabetically by translated label. CRM's three authored operational groups are pinned in the user's stated order. The settings group is structurally clamped last inside its owner scope, preserving the existing settings-last shell convention (`modules-shell.svelte.ts:76-93`); inside settings, sequences remain last.

### A5. Settings/enumerators construction

Every module settings branch is confined inside that module's own tree:

```text
<module scope>
└─ Impostazioni
   ├─ Enumeratori
   │  └─ <dict pages>
   └─ Sequenze
```

- Dict/enum routes do **not** move: `/crm/settings/customer_types` stays exactly there.
- `Enumeratori` is a virtual group, not a route.
- `Enumeratori` is translated in all seven supported languages at birth.
- Sequences stay directly under settings and remain last by design.
- In CRM this produces the requested four-level path `CRM → Impostazioni → Enumeratori → Tipi cliente`.
- Inside shared System modules the path can be deeper because the owner folder is itself a level (`System → Gestione Processi → Impostazioni → …`). The cascade must be recursive, not hardcoded to four.

### A6. Authored override — verified state and target semantics

Current truth: authored nav leaves are cosmetic-only. `derive-entity-nav.ts` explicitly says authored leaves never suppress or change structure, and the create merge copies only label/icon/order/default. Therefore the user's requested “override authored dal facade alla meta” is **not supported today** and is a real contract evolution.

Target precedence:

1. explicit authored placement of the same leaf `href` anywhere in the nav tree wins;
2. otherwise entity metadata `navigation.group_path` supplies default placement;
3. otherwise structural derivation applies:
   - dict → `settings/enumerators`;
   - builtin sequences → `settings`;
   - standard entities → the module's `default_operational_group` when declared, otherwise the automatic `operational_area` group for self-rooted modules or the owner folder for shared-system modules.
4. overrides can move/organize leaves, but can never rewrite route, route kind, access namespace, entity autowire, or create-leaf `sidebar:false` semantics.

### A7. Popover viewport

The popover viewport remains visually constrained to about three columns. The redesign is not “show four fixed columns”. It must support arbitrary depth with horizontal scrolling, always keeping the active/latest column visible while navigating right. What is missing today is the recursive data/interaction model: the current implementation hardcodes the semantic columns root/module/page.

### A8. Sidebar and breadcrumb — clarified user contract

The sidebar is not being turned into a second full cascade, but it must not lose the hierarchy either. The user clarified the exact anatomy:

- the sidebar **Applicazione** control remains a two-level context label: `{L1} / {L2}` — for example `CRM / Gestione Clienti` or `System / Gestione Processi`. It does not become a deep breadcrumb;
- the **Collegamenti** section always navigates to terminal leaves. Create leaves remain `sidebar:false` and never appear;
- when the active `{L1}/{L2}` subtree contains a deeper virtual group — for example `Impostazioni → Enumeratori → Tipi cliente` — the sidebar introduces the minimum collapsible sub-nav needed to reach terminal leaves. This is a structural necessity, not a redesign into an arbitrary accordion tree;
- breadcrumb segments absolutely include virtual groups. Every folder level remains clickable in the existing combo-select style: the segment opens a sibling switcher, it does not become a dead text fragment. Because groups are hrefless, choosing a group in a combo navigates to that group's default visible descendant leaf; choosing a leaf navigates directly to the leaf.

### A9. Platform settings label — `Impostazioni Globali` by construction

The root-level platform settings folder under System is not a service-authored group and is not the mutable display name of the `settings` registry row. It is a structural projection of the BE-owned reserved settings surface.

Therefore the plan does **not** “fix” this by editing only the translation value of `system.settings.title`: that key is the settings module/page label and is registry/data driven. The launcher projection instead uses a reserved structural vocabulary entry:

```ts
SYSTEM_SETTINGS_GROUP_ID = "global_settings";
SYSTEM_SETTINGS_GROUP_LABEL_KEY = "app.nav.global_settings";
```

The key is translated in all seven languages; Italian is `Impostazioni Globali`. No service can author, override, or inject this group. Its children are exactly the access-filtered nav tree of the BE-owned reserved `settings` module. This is architectural, not a FE special-case string: the reserved-group vocabulary belongs to the shared nav contract, while the FE only renders that contract.

### A10. Root ordering — business first, System last

The launcher root column is ordered by construction:

```text
1. Preferiti
2. business application roots, alphabetically by root id (existing deterministic ordering)
3. System — always last
```

`Preferiti` remains a pseudo-root and never navigates as an app. `System` is not a business app: even though it is a shared platform root, it is always demoted after business applications. This ordering applies to the final rendered root list, including roots revealed by the “show inaccessible modules” switch — hidden business roots must not be appended after System.

### A11. Current-location marker

The small primary dot that means “you are here” is one launcher-wide affordance, not four independent decorations. It currently appears on the current root row, current module row, current favorite row, and current page row. Every occurrence is replaced by the Lucide `CircleDot` icon rendered in the design-system info color:

```svelte
<CircleDot class="size-3.5 shrink-0 text-info" aria-hidden="true" />
```

`size-3.5` keeps the marker subordinate to row content while making the ring+dot anatomy readable; `text-info` is the existing semantic token, not a hardcoded blue. The marker remains visual-only (`aria-hidden`) because this change does not alter row selection/navigation semantics.

---

## Part B — Contract and implementation design

### B1. Core nav contract (`primebrick-v3-core`)

Introduce a closed virtual node vocabulary:

```ts
export type ModuleNavGroup = {
  kind: "group";
  id: string;                    // snake_case
  label_key: string;
  icon?: string;
  order?: number;
  children: ModuleNavNode[];
};

export type ModuleNavNode = ModuleNavLink | ModuleNavGroup;
```

Rules:

- `ModuleNavLink` remains the navigable leaf shape: `href` required.
- Groups never carry `href`, `default`, `sidebar`, or access.
- Leaf nesting through `children` is retired: only groups nest.
- `ModuleNavDeclaration.nav` becomes `ModuleNavNode[]`.
- `ModuleNavDeclaration` gains additive optional `default_operational_group?: string`: the id of the authored root-level operational group that receives unassigned standard operational leaves. CRM sets it to `customer_management`; when absent, self-rooted modules materialize the reserved `operational_area` group. Shared-system modules normally omit it because their owner folder is already the default operational container.
- `ModuleNavSibling` and `ModuleNavDeclaration.siblings` are removed from the shared contract rather than kept as a deprecated parallel shape; the recursive owner tree is the only representation.
- Core also owns the serializable relative `ModuleNavContribution` shape used by builtin providers (see the DAL boundary subsection below); this shares the nav seam contract without sharing persistence entities.
- `EntityMeta` gains additive optional placement metadata:

```ts
navigation?: {
  /** snake_case group ids, relative to the module's own nav tree. */
  group_path?: string[];
};
```

Reserved structural ids: `settings`, `enumerators`, `operational_area`. The shared contract also owns the platform-root vocabulary:

```ts
export const SYSTEM_ROOT = "system";
export const SYSTEM_SETTINGS_GROUP_ID = "global_settings";
export const SYSTEM_SETTINGS_GROUP_LABEL_KEY = "app.nav.global_settings";
```

`global_settings` is not a service-module group id and may not appear inside service declarations; it exists only in the root projection of the BE-owned reserved settings module.

### B2. Validator/enforcement (`primebrick-v3-sdk`)

`validateNavDeclaration` must enforce:

1. `part_of` grammar: `partOf === code || partOf === "system"` for service declarations;
2. primary prefix still derived as today: `/{part_of}/{code}`, collapsing to `/{code}` on self-root;
3. `route_prefixes` exactly `[primary]` — extra root memberships rejected;
4. no nav href/route may enter the reserved platform settings namespace `/system/settings` unless the declaring module is the BE-owned reserved `settings` module (services cannot satisfy this through their primary prefix anyway, but the invariant is documented and tested);
5. groups are hrefless; leaves require href; only groups nest;
6. every leaf route lives strictly under the module primary prefix;
7. exactly one leaf in the recursive tree can be `default:true`;
8. access remains derived, never item-authored;
9. `default_operational_group`, when present, must reference an authored root-level operational group in the same module tree — never `settings`, `enumerators`, `global_settings`, or a missing/foreign group;
10. `siblings` is removed from the nav wire contract. Its presence in a new declaration is rejected as a legacy shape; first-party services are coordinated in the same wave, so there is no parallel compatibility normalizer.

### B3. Derivation and builtin merge (`primebrick-v3-sdk`)

`deriveEntityNav` and `mergeBuiltinNav` stop constructing `siblings` and construct virtual groups instead:

```text
settings
├─ enumerators
│  └─ dict leaves
└─ sequences
```

Recursive merge requirements:

- find authored leaves by `href` anywhere in the tree;
- preserve their authored placement;
- merge only cosmetics onto them;
- never duplicate a derived leaf because an authored override exists;
- materialize missing virtual groups deterministically;
- labels:
  - settings → `<module>.settings.nav.label`;
  - enumerators → shared `app.nav.enumerators`;
  - fallback operational area → shared `app.nav.groups.operational_area` (Italian `Area operativa`);
  - authored custom group `<id>` → `<module>.nav.groups.<id>` by convention unless explicitly provided.

#### Tree algebra ownership — core primitives, sdk composition (user-ratified refinement 2026-12-05)

Empirical census across the four consumers (2026-12-05, child-02 re-planning) proved the recursive tree operations are needed by THREE independent systems — sdk construction, BE access filtering/census, FE rendering — and that each today re-implements its own flat-model variant:

- BE: `module-discovery.service.ts:118-144` filterNavLinks (recursive access filter), `:196-207` collectLabelKeys, `:173-186` materializeNavIcons, `access-inventory.ts:22-26` collectHrefs — four separate recursive walkers;
- FE: `modules-shell.svelte.ts:133-140` flattenNavLeaves (consumed in 5 seams: access-guard.ts:39, PageHeader.svelte:70, SidebarAppLauncher.svelte:124, listRoots, defaultLeafHref), `nav-ordering.ts:18-88` sortNavLeaves + pairCreatesBeforeLists, `modules-shell.svelte.ts:88-95` settingsLast clamp;
- sdk: flat scans in derive-entity-nav.ts/builtin-entities.ts that must become recursive;
- drift evidence: the FE re-declares `ModuleNavLink` locally in `api-types.ts:115-137` (still carrying the retired leaf `children`) instead of importing core, despite `@primebrick/core` being a dependency — while the BE correctly imports through the sdk re-export chain.

Therefore the wave-2 contract work is split by ownership:

- **`primebrick-v3-core` owns the generic tree algebra** over `ModuleNavNode[]` as pure env-neutral functions (same doctrine as `isEntityOpEnabled`/`validateActionChrome` — core already hosts pure helpers): type guards, leaf-only flattening, recursive find-by-href with ancestor path, structure-preserving map, access filter with surviving-descendant survival producing the parallel hidden forest, pinned/alpha recursive ordering with the structural settings-last clamp and create-before-list pairing, deterministic group materialization/insertion, default-visible-descendant resolution. All needs are empirically proven today — the algorithms already exist in flat form — so the algebra is specified and implemented ONCE in wave 2, not rediscovered per wave.
- **`primebrick-v3-sdk` owns only the construction semantics** — what derives from entities/facades/metadata: facet recognition (relation/dict/reason-companion), placement policy, href/prefix composition, label-key conventions, cosmetic-merge field policy, create popover-only semantics, builtin collision enforcement — composing the core algebra for every tree manipulation, never re-implementing it.
- BE (wave 3) and FE (wave 4) DELETE their local re-implementations and consume the core primitives; the FE `api-types.ts` nav type duplication converges on the core contract in wave 4.

The recursive merge requirements above are unchanged — this refinement decides WHERE the algorithms live, not WHAT they do.

#### DAL boundary — no dependency-tree break

Architectural evaluation of the “sequence model in core” proposal (user question in this thread): moving the **entire persisted `SequenceEntity` row model** into core as a class/abstract base is rejected. Core is the env-neutral wire/contract layer, not the persistence-schema owner; a full row model would duplicate persistence concerns (`binding_key`, revive machine state, audit/delete mixins) into every consumer and still would not remove the DAL factory, because only DAL can construct the real `DomainService`. Re-declaring every property in DAL just to attach decorators would also preserve the duplication it claims to solve. Core already correctly owns the wire/algebra surface (`SequenceDecl`, `SequenceDirective`, parsing/revive predicates).

The useful micro-architecture correction is narrower and is adopted here: **the relative builtin nav contribution contract belongs in core beside the nav types**, because both sides of the existing zero-dependency seam already depend on core and today duplicate the same structural interface. Core must not know about the globalThis registry or services; it only owns the serializable contribution shape, approximately:

```ts
export interface ModuleNavContribution {
  group_path: readonly string[];   // relative inside the owner module tree
  leaf_id: string;
  label_key: string;
  icon?: string;
  entity: string;
  kind: "list" | "dict";
  order?: number;
}
```

DAL emits that core-owned shape; SDK consumes the same type and resolves the final prefix/href during recursive merge. This removes the real drift vector without moving persistence schema into core and without adding any DAL↔SDK import.

`primebrick-dal-v3` is in scope only because the **sequence builtin declaration physically lives there today** (`src/builtin/sequence-decl.ts`). This is not a new dependency and not a libs-tree inversion:

- `@primebrick/dal-pg` remains a leaf/sibling library; it does **not** import `@primebrick/sdk`;
- `@primebrick/sdk` remains dal-free; it does **not** import `@primebrick/dal-pg`;
- the existing intentional seam stays the `Symbol.for("primebrick.builtin-entity-decl-factories")` `globalThis` registry, documented in `dal/src/builtin/builtin-register.ts` and `sdk/src/http/builtin-entities.ts`;
- what crosses that seam is only a structural contribution value. Today that value still says `sibling_id:"settings"`; after the contract change it must instead say where the leaf belongs in the recursive tree, e.g. `group_path:["settings"]`, while preserving the existing label/icon/entity/order metadata.

So the DAL edit is a coordinated contract migration of an already-existing ownership seam. The alternative — changing only the SDK — would leave the DAL factory emitting the old sibling shape and create runtime drift. The forbidden outcome would be adding a package import between DAL and SDK; that is explicitly out of scope.

### B4. BE discovery (`primebrick-be-v3`)

- Stop emitting `<code>-settings` as user-facing modules.
- Emit one hierarchical owner module tree in `/api/v1/modules`.
- Access filtering recursively removes denied leaves from `nav` and keeps groups only while at least one visible descendant survives.
- `nav_hidden` can no longer be a flat append-only list. It becomes a **parallel recursive forest**: each denied leaf is represented with the minimum ancestor group shells needed to reconstruct its real path. Hidden group shells carry no href and are only structural; the FE merges the visible and hidden forests only when reveal mode is on. Hidden leaves remain disabled/non-navigable. This preserves the existing reveal feature without flattening away hierarchy.
- `<code>-settings` translation special-casing becomes unnecessary because the owner module tree carries settings keys in the owner schema (`crm.settings.*` already lives in `crm.translations`).
- Access inventory, icon materialization, and route-census traversal become leaf-only recursive walkers over the node union: groups contribute structure, never hrefs/access keys.
- No DB access migration: access grammar and routes do not change.
- Re-registration refreshes `endpoints.nav`; no reliance on hand-editing registry rows.
- Shared launcher structural labels (`app.nav.enumerators`, `app.nav.groups.operational_area`, `app.nav.global_settings`) are BE/platform translation keys in `public.translations` and are seeded x7 by a BE DB patch; they are not US-owned module labels.

### B5. FE root projection, cascade, favorites, breadcrumb, sidebar (`primebrick-fe-v3`)

The launcher composes the virtual root tree from `/api/v1/modules`:

```text
for each root:
  if module.part_of === module.id:
    fuse module into root — its nav tree starts at level 2
  else if root === "system":
    wrap module nav in a virtual owner folder whose label is resolveModuleLabel(module)
  special case:
    reserved system settings module projects as the single root-level
    global_settings folder, labeled through SYSTEM_SETTINGS_GROUP_LABEL_KEY
    (Italian: Impostazioni Globali)
```

Root ordering is centralized in the shell contract, not sprinkled into components:

```ts
favorites pseudo-root first;
business roots alphabetically;
SYSTEM_ROOT last;
```

The comparator is applied to the final rendered list after hidden/reveal roots are merged, so reveal mode cannot reintroduce System before a hidden business root.

Projection invariants:

- no user-facing leaf is a direct child of a root: every leaf has at least `{root} / {organizational-or-owner-group} / …`; this is what makes the sidebar `{L1}/{L2}` context total rather than a best-effort label;
- inside System, owner folders follow the normal pinned/translated-alpha ordering semantics, while the structural `Impostazioni Globali` folder is clamped last inside the root;
- inside each owner/module scope, the settings group is likewise clamped last after operational groups.

#### Recursive launcher cascade

Render that tree as a recursive cascade:

- viewport max ≈3 columns;
- horizontal scroll keeps the active/rightmost column visible;
- groups open the next column and never navigate by themselves;
- a group row's explicit trailing go-to CTA resolves the group's default visible descendant leaf (module default when inside the group, otherwise first visible leaf after ordering) — the group remains hrefless, but the existing go-to affordance is not lost;
- leaves navigate;
- preview path shows the real node path (`System › Gestione Processi › Impostazioni › Sequenze`);
- keyboard/hover/reveal semantics walk the same recursive tree;
- hidden leaf positions are reconstructed by merging the recursive `nav_hidden` forest in place when reveal mode is on; hidden leaves stay disabled/non-navigable;
- every current-location marker (`root`, owner/group path, favorite, leaf) uses the shared `CircleDot`/`text-info` affordance; no `rounded-full bg-primary` “you are here” dot remains in the launcher.

#### Favorites reproduce the full source path

`Preferiti` is still first, but it is no longer a flat “module → favorite pages” surface. User-ratified semantics: a favorite recreates the identical navigation path from which it derives.

Implementation contract:

- user preferences continue to store only route hrefs — no duplication of labels or tree snapshots in preferences;
- the FE resolves each favorite href against the current access-filtered projected tree;
- it synthesizes the source ancestor chain, including the source root;
- favorites sharing ancestors merge into one tree;
- an orphan favorite (route absent from the current tree) remains stored but hidden, exactly as today;
- the remove-favorite affordance exists on terminal favorite leaves, not on structural group rows.

Example for a favorite dict page:

```text
Preferiti
└─ CRM
   └─ Impostazioni
      └─ Enumeratori
         └─ Tipi cliente
```

Because `Preferiti` itself is already the first launcher column, the cascade can legitimately need horizontal scrolling to reach the leaf. That is intended and is exactly why the cascade must be recursive rather than fixed at three semantic columns.

#### Breadcrumb keeps clickable folder combo-selects

The breadcrumb must not lose the existing feature described in `app-shell.mdx` and implemented by `AppPageBreadcrumb`/`moduleBreadcrumbSegments`: every folder level is a clickable combo-select of its siblings.

Target semantics:

- first segment remains the root switcher;
- intermediate virtual groups become menu segments in order;
- the terminal nav leaf/page segment remains a menu segment as today, with detail segments still appended by detail pages where applicable;
- each menu lists siblings at the same tree level;
- selecting a leaf item navigates to that leaf;
- selecting a group item navigates to the group's default visible descendant leaf (module default when inside the group, otherwise first visible leaf after ordering), because groups are hrefless by contract;
- access-denied siblings are not present unless the existing reveal semantics explicitly apply to that surface — no permission escalation through breadcrumbs.

Examples:

```text
System / Gestione Processi / Impostazioni / Sequenze /
CRM / Impostazioni / Enumeratori / Tipi cliente /
```

This requires rewriting `moduleBreadcrumbSegments` from the hardcoded `{root}/{module}/{page}` model to a path-resolution model over the projected recursive tree.

#### Sidebar context and links

The sidebar keeps its existing role and visual compactness, but adapts to hierarchy without dropping information:

- the Applicazione launcher trigger remains a two-level context label `{L1} / {L2}` — for example `CRM / Gestione Clienti` or `System / Gestione Processi`;
- `L2` is the current route's first virtual organizational/owner folder, not the old module row;
- the Collegamenti section renders terminal leaves belonging to the active `{L1}/{L2}` subtree;
- direct leaves render as direct links;
- deeper virtual groups render the minimum collapsible sub-nav needed to reach their terminal leaves;
- create leaves remain `sidebar:false` and never render in the sidebar;
- ordering stays coherent with the launcher: pinned order wins, unpinned labels sort alphabetically after translation.

Thus `CRM / Gestione Clienti` can show `Lista Clienti` directly, while `CRM / Impostazioni` can contain a collapsible `Enumeratori` sub-nav whose terminal rows are the dict pages.

#### Compatibility consumers inside the FE

The recursive node union is not launcher-local. Every existing nav consumer is updated in the same FE wave:

- `flattenNavLeaves` becomes a leaf-only recursive traversal over `ModuleNavNode[]` — groups never leak into route/access logic;
- `sortNavLeaves` becomes node-aware while preserving the pinned/translated-alpha contract and recursive ordering;
- `access-guard`, `PageHeader`, `entity-icon`, module ownership helpers/specs, and `api-types` stop assuming that every nav node is a href-bearing link;
- the command/search surfaces that flatten nav leaves continue to receive terminal leaves only; they do not gain virtual-group pseudo-pages.

This is compatibility machinery required to preserve existing behavior outside the launcher while the underlying tree becomes recursive.

#### No-copy enforcement (user-ratified 2026-12-05) — duplication becomes illegal, never a convention

The FE today re-declares `ModuleNavLink` locally in `api-types.ts:115-137` and re-implements the tree algorithms in `modules-shell.svelte.ts`/`nav-ordering.ts` — the exact copy-paste drift vector the core algebra exists to eliminate. In wave 4 the convergence is enforced, not just performed:

- the FE nav contract types are imported from `@primebrick/core` (directly or through the governed ui/sdk re-export chain) — `api-types.ts` stops declaring them;
- `flattenNavLeaves`, `sortNavLeaves`, `pairCreatesBeforeLists` and every other tree algorithm are DELETED, not wrapped — call sites compose the core primitives (with label resolution injected at the call site, the only vertical part);
- a lint/check-standards rule banning local re-declaration of core nav contract types (`ModuleNavLink`, `ModuleNavGroup`, `ModuleNavNode`, `ModuleNavContribution`) and local re-implementation of the core primitive names lands in the FE IN THE SAME wave — enforcement level 3 per `enforcement-over-verification.md`, so the duplication cannot regress after the migration;
- the same rule shape applies to BE/US waves where a standards checker exists: what is vertical to a system (access predicates, label resolution, icon materialization policy) stays local; what is generic tree algebra comes from core, always.

### B6. US authoring (`primebrick-us-v3`)

CRM authors semantic groups:

| group id | label key | Italian target | pin |
|---|---|---|---|
| `customer_management` | `crm.nav.groups.customer_management` | Gestione Clienti | 1 |
| `contact_management` | `crm.nav.groups.contact_management` | Gestione Contatti | 2 |
| `address_management` | `crm.nav.groups.address_management` | Gestione Indirizzi | 3 |

Assignment is declared in entity meta (`navigation.group_path`) and/or explicit tree placement. Explicit tree placement wins. Current target assignment is deliberately conservative:

| entity family | target group |
|---|---|
| `customers` | `customer_management` |
| `customer_accounts` | `customer_management` — unchanged/default operational bucket |
| `customer_consents` | `customer_management` — unchanged/default operational bucket |
| future unassigned standard entities | `customer_management` — unchanged/default operational bucket |
| `customer_contacts` | `contact_management` |
| `local_addresses` | `address_management` |

CRM declares `default_operational_group: "customer_management"`: this is the contract mechanism that makes `Gestione Clienti` the renamed successor of the old CRM operational module bucket. It is not a per-entity manual assignment for accounts/consents.

CRM-owned x7 seeds include the three CRM group keys above in `crm.translations`. The shared structural keys `app.nav.enumerators`, `app.nav.groups.operational_area`, and `app.nav.global_settings` are seeded x7 by the BE/platform patch described in B4; `app.nav.groups.operational_area` is `Area operativa` in `it-IT` for modules that do not author their default operational container, and `app.nav.global_settings` is `Impostazioni Globali` in `it-IT` plus the equivalent wording in the other six languages.

No service route/prefix/part_of migration is in scope.

## Part C — RED definitive specs to write first in TOC

1. **`src/e2e/nav-virtual-groups-cascade.spec.ts` (new FE spec) — CRM anatomy**
   - opening the launcher from `/crm/customers` never shows `CRM › CRM`;
   - `Gestione Clienti` exposes `Nuovo Cliente` immediately before `Lista Clienti`;
   - `Gestione Contatti` and `Gestione Indirizzi` expose their respective create/list leaves;
   - unassigned operational leaves such as accounts/consents remain under `Gestione Clienti`, because that group is the renamed successor of the old CRM operational bucket;
   - the preview path never duplicates the module name;
   - the current root/group/page “you are here” affordance is rendered as a `circle-dot` SVG in the `info` color, and no primary filled dot remains in launcher rows.
2. **same spec — enum cascade**
   - CRM `Impostazioni` appears exactly once;
   - opening it shows `Enumeratori` and `Sequenze`;
   - opening `Enumeratori` shows dict leaves in the next cascade column, including `Tipi cliente`;
   - clicking `Tipi cliente` navigates to unchanged `/crm/settings/customer_types` and renders the dict rows;
   - `Sequenze` remains direct under settings and last.
3. **same spec — System composition/deduplication**
   - `System` shows exactly one root-level `Impostazioni Globali` folder for platform settings;
   - the folder label comes from the structural `app.nav.global_settings` key, not from the mutable `settings` registry display label;
   - `Gestione Processi` exists as a virtual owner folder and contains job's own `Impostazioni → Sequenze` inside it;
   - no repeated indistinguishable `Impostazioni` rows exist at System level 2;
   - job/ai/emailsender routes remain `/system/job`, `/system/ai`, `/system/emailsender`.
   - root column order is exactly `Preferiti`, then business roots alphabetically, then `System` last; the same order holds with the reveal-inaccessible-modules switch on.
4. **same spec — favorites reproduce full source paths**
   - seed/favorite a dict leaf such as `Tipi cliente` and a normal operational leaf;
   - the `Preferiti` surface renders the full source tree (`Preferiti → CRM → Impostazioni → Enumeratori → Tipi cliente`), merging shared ancestors across favorites;
   - selecting the terminal favorite leaf navigates to the same route as the source leaf;
   - the remove affordance is present only on terminal favorite leaves;
   - an orphan favorite stays hidden while remaining stored.
5. **same spec — recursive breadcrumb and sidebar anatomy**
   - on `/crm/settings/customer_types`, breadcrumb exposes clickable combo-select segments for `CRM`, `Impostazioni`, `Enumeratori`, `Tipi cliente`;
   - group combo items resolve to their default visible descendant leaf without making the group itself a href;
   - the sidebar Applicazione trigger shows exactly `CRM / Impostazioni` on that route;
   - Collegamenti contains terminal leaves only; `Enumeratori` appears only as the minimum sub-nav needed to reach dict leaves;
   - no create leaf appears in the sidebar.
6. **updated `nav-popover-creates.spec.ts`**
   - creates remain popover-only and immediately precede list leaves inside their assigned group;
   - sidebar still has zero create links, even when recursive sub-nav exists for deeper terminal leaves.
7. **updated `nav-leaf-ordering.spec.ts`**
   - pinned+alphabetical ordering holds inside every group;
   - CRM group order is `Gestione Clienti`, `Gestione Contatti`, `Gestione Indirizzi`, with `Impostazioni` last; `Area operativa` does not appear in CRM while `customer_management` is its declared default operational group;
   - sequences stays last in settings;
   - launcher, breadcrumb sibling menus, and sidebar ordering remain coherent.
8. **validator/unit specs (SDK/DAL/BE/US)**
   - `part_of` outside `{code,"system"}` rejected for service nav;
   - any extra root prefix rejected;
   - service attempts to declare `/system/settings/...` rejected;
   - service attempts to author the reserved structural group `global_settings` rejected;
   - legacy `siblings` declarations are rejected rather than normalized through a compatibility side channel;
   - group without href valid; group with href invalid; leaf without href invalid;
   - recursive default leaf uniqueness enforced;
   - CRM derived tree places dicts under `settings/enumerators`, explicitly assigned entities in their authored groups, and unassigned standard entities in `customer_management` through `default_operational_group`;
   - `default_operational_group` pointing at `settings`/`enumerators`/`global_settings`/a missing group is rejected;
   - DAL builtin sequences emit the core-owned relative `ModuleNavContribution` shape (`group_path`, never `sibling_id`) and still clamp last inside the recursive settings group.
9. **access regression specs**
   - `/system/job/settings/sequences` derives keys under `access.system.job…`, never `access.system.settings…` unless that is genuinely the BE settings module;
   - a user with only `access.system.settings.*` does not see job settings;
   - a user with `access.system.job.*` sees the job owner folder and its nested settings;
   - CRM access remains under `access.crm.*`;
   - `nav_hidden` is a recursive parallel forest, so reveal mode restores denied leaves in their real group position instead of appending them flat.

## Part D — Acceptance criteria / prova del 9

GREEN only when, on the real running stack:

- browser evidence shows CRM grouped exactly as specified, without `CRM › CRM`;
- browser evidence shows `System → Gestione Processi → Impostazioni → Sequenze` and exactly one root-level platform `Impostazioni Globali`;
- browser evidence shows first-level ordering `Preferiti → <business apps> → System`, including when reveal mode is enabled;
- browser evidence shows the “you are here” affordance as a `circle-dot` icon in info color wherever the launcher marks the current location;
- browser evidence shows `CRM → Impostazioni → Enumeratori → Tipi cliente`, with the popover keeping the rightmost column visible inside the max-3 viewport;
- browser evidence shows the same full path reproduced under `Preferiti` when that dict leaf is favorited;
- browser evidence shows breadcrumb combo-selects for every virtual folder level and the sidebar anatomy `CRM / Impostazioni` + terminal-leaf links/sub-nav;
- clicking `Tipi cliente` still opens `/crm/settings/customer_types`;
- Italian UI shows `Enumeratori` and `Impostazioni Globali`; `Area operativa` appears only where a module uses the generic fallback rather than CRM's authored default operational container, and DB/HTTP evidence proves x7 translation rows exist for every new structural key;
- `/api/v1/modules` exposes hierarchical owner trees and no user-facing `<code>-settings` pseudo-modules;
- foreign-root and system-settings injection declarations are rejected by the validator/enrollment;
- canonical E2E specs pass headed in-session;
- every touched repo passes relevant checks and is committed+pushed with ledger updated before each commit.

## Part E — Environmental note

At 23:17 on 2026-12-03 the user pasted Vite SSR `transport was disconnected` / runner-closed logs around a dev-server restart. No implementation file was edited in TIC, so it is not evidence caused by this redesign. Before TOC verification, verify/restart the governed detached dev stack and treat recurrence as an anomaly.

## ⚠️ Orphan spec note (2025-12-14)

`primebrick-fe-v3/src/e2e/nav-virtual-groups-cascade.spec.ts` — untracked spec belonging to THIS plan's scope — was accidentally swept into the `feature/no-console-standard` FE commit (logging burn-down `git add src/`) and pushed there. User decision 2025-12-14: LEAVE it — harmless spec, no history rewrite. When the nav cascade work resumes, pick up from that committed file as the starting state; its canonical home/ownership remains this plan.
