# Feature — nav virtual groups, enum cascade and strict root ownership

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

## Status: 🟠 WIP — Plan date: 2026-12-04 08:54 UTC / 09:54 local

| # | Task | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC doc deep-dive, live registry/nav census, reference census | ✅ done | 2026-12-03 | evidence in ledger |
| 2 | Encode corrected architecture and RED end-user specs in this plan | ✅ done | 2026-12-04 | user corrections encoded; awaiting approval/PROCEED |
| 3 | TOC prerequisite: re-read workflow + touched-repo docs, run gitflow audit in every repo before edits | ⏳ not done | — | mandatory fresh gate |
| 4 | Write/update RED validator/unit/E2E specs first, in canonical locations | ⏳ not done | — | specs in Part C must fail for right reason |
| 5 | Core contract: introduce hrefless virtual nav groups, entity navigation placement metadata, and reserved System/global-settings structural vocabulary | ⏳ not done | — | `primebrick-v3-core` |
| 6 | SDK enforcement/derivation: closed root grammar, recursive tree merge, settings/enumerators construction | ⏳ not done | — | `primebrick-v3-sdk` |
| 7 | BE discovery/access/translations: emit hierarchical owner module trees, stop user-facing settings pseudo-modules, seed shared structural labels x7 | ⏳ not done | — | `primebrick-be-v3`; no role-grant migration needed |
| 8 | US authoring: CRM semantic groups, dict placement, CRM x7 translations; keep existing routes/part_of values | ⏳ not done | — | `primebrick-us-v3` |
| 9 | FE launcher projection/cascade, root ordering, current-location marker, and shell compatibility; sidebar user-visible behavior unchanged | ⏳ not done | — | `primebrick-fe-v3`; Preferiti first, System last, CircleDot/info “you are here” |
| 10 | GREEN execution: unit + typecheck + E2E in-session, then live browser/HTTP/DB prova del 9 | ⏳ not done | — | no claim without real stack evidence |
| 11 | Docs/dev-guide re-documentation, plan ledger reconciliation, commit+push per repo | ⏳ not done | — | semantics of part_of/virtual folders must be rewritten in docs |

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
├─ Gestione Processi          ← virtual owner folder contributed by job-handler
│  ├─ Triggers/Schedules/Runs ← operational leaves or authored subgroups
│  └─ Impostazioni            ← job settings, confined inside job
│     └─ Sequenze
├─ Gestione Assistenti AI     ← virtual owner folder contributed by ai
│  └─ Impostazioni
├─ Gestione Comunicazioni     ← virtual owner folder contributed by emailsender
│  └─ Impostazioni
└─ Impostazioni Globali       ← exactly one BE/platform settings branch
   ├─ Profilo/Utenti/Ruoli/…
```

These second-level rows are not “module rows” in the old sense. They are virtual organizational folders. The fact that their default label often equals the module display name is an automatic presentation rule, not a return to the old module-column semantics.

### A3. Marketplace/self-rooted modules and System

CRM is the POC of a separable marketplace brick and remains self-rooted. If a marketplace module ever participates in System, it can only contribute its own virtual owner folder at level 2. Its settings remain confined under its own module settings branch (`/<root>/<code>/settings` or `/crm/settings` for self-rooted CRM). It can never contribute leaves to `System → Impostazioni Globali` (`/system/settings`) — that namespace is reserved to the BE settings module.

### A4. Operational grouping vs settings

Settings is necessary but is not the application. The application level is the operational organization of the module:

- self-rooted modules: unassigned operational leaves fall into a deterministic generic group (`general`, label `app.nav.groups.general`, “Generale/General/…” x7) unless the module authors semantic groups;
- shared-system modules: the owner virtual folder already is the mandatory organizational level, so unassigned operational leaves may be direct children of that owner folder; authored subgroups are still allowed and create deeper cascade levels;
- CRM authors semantic groups: `customer_management`, `contact_management`, `address_management` → “Gestione Clienti/Contatti/Indirizzi”.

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
   - standard entities → authored/fallback operational placement.
4. overrides can move/organize leaves, but can never rewrite route, route kind, access namespace, entity autowire, or create-leaf `sidebar:false` semantics.

### A7. Popover viewport

The popover viewport remains visually constrained to about three columns. The redesign is not “show four fixed columns”. It must support arbitrary depth with horizontal scrolling, always keeping the active/latest column visible while navigating right. What is missing today is the recursive data/interaction model: the current implementation hardcodes the semantic columns root/module/page.

### A8. Sidebar

The sidebar is **not redesigned**. User-visible sidebar behavior stays what it is today: flat, single-level, no create leaves, no accordion multilevel. Internal machinery may adapt only to preserve that exact behavior after settings pseudo-modules are folded into owner trees.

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
- `EntityMeta` gains additive optional placement metadata:

```ts
navigation?: {
  /** snake_case group ids, relative to the module's own nav tree. */
  group_path?: string[];
};
```

Reserved structural ids: `settings`, `enumerators`, `general`. The shared contract also owns the platform-root vocabulary:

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
8. access remains derived, never item-authored.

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
  - fallback general → shared `app.nav.groups.general`;
  - authored custom group `<id>` → `<module>.nav.groups.<id>` by convention unless explicitly provided.

### B4. BE discovery (`primebrick-be-v3`)

- Stop emitting `<code>-settings` as user-facing modules.
- Emit one hierarchical owner module tree in `/api/v1/modules`.
- Access filtering recursively removes denied leaves and keeps groups only while at least one descendant survives.
- `<code>-settings` translation special-casing becomes unnecessary because the owner module tree carries settings keys in the owner schema (`crm.settings.*` already lives in `crm.translations`).
- No DB access migration: access grammar and routes do not change.
- Re-registration refreshes `endpoints.nav`; no reliance on hand-editing registry rows.
- Shared launcher structural labels (`app.nav.enumerators`, `app.nav.groups.general`, `app.nav.global_settings`) are BE/platform translation keys in `public.translations` and are seeded x7 by a BE DB patch; they are not US-owned module labels.

### B5. FE root projection and cascade (`primebrick-fe-v3`)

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

Then render that tree as a recursive cascade:

- viewport max ≈3 columns;
- horizontal scroll keeps the active/rightmost column visible;
- groups open the next column;
- leaves navigate;
- preview path shows the real node path (`System › Gestione Processi › Impostazioni › Sequenze`);
- keyboard/hover/favorites/search/reveal semantics are updated to walk this tree;
- hidden/access filtering applies to leaves, groups survive only with visible descendants;
- every current-location marker (`root`, owner/group path, favorite, leaf) uses the shared `CircleDot`/`text-info` affordance; no `rounded-full bg-primary` “you are here” dot remains in the launcher.

Sidebar remains user-visible unchanged. Internally the shell may need to derive flat scopes from the hierarchical tree:

- operational routes → flat operational leaves outside `settings`;
- settings routes → flat settings descendants;
- create leaves remain `sidebar:false`.

This is compatibility machinery only; it must not alter the sidebar UX.

### B6. US authoring (`primebrick-us-v3`)

CRM authors semantic groups:

| group id | label key | Italian target |
|---|---|---|
| `customer_management` | `crm.nav.groups.customer_management` | Gestione Clienti |
| `contact_management` | `crm.nav.groups.contact_management` | Gestione Contatti |
| `address_management` | `crm.nav.groups.address_management` | Gestione Indirizzi |

Assignment is declared in entity meta (`navigation.group_path`) and/or explicit tree placement. Explicit tree placement wins.

CRM-owned x7 seeds include the three CRM group keys above in `crm.translations`. The shared structural keys `app.nav.enumerators`, `app.nav.groups.general`, and `app.nav.global_settings` are seeded x7 by the BE/platform patch described in B4; `app.nav.global_settings` is `Impostazioni Globali` in `it-IT` and the equivalent “Global Settings” wording in the other six languages.

No service route/prefix/part_of migration is in scope.

## Part C — RED definitive specs to write first in TOC

1. **`src/e2e/nav-virtual-groups-cascade.spec.ts` (new FE spec) — CRM anatomy**
   - opening the launcher from `/crm/customers` never shows `CRM › CRM`;
   - `Gestione Clienti` exposes `Nuovo Cliente` immediately before `Lista Clienti`;
   - `Gestione Contatti` and `Gestione Indirizzi` expose their respective create/list leaves;
   - the preview path never duplicates the module name;
   - the current root/module/page “you are here” affordance is rendered as a `circle-dot` SVG in the `info` color, and no primary filled dot remains in launcher rows.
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
4. **updated `nav-popover-creates.spec.ts`**
   - creates remain popover-only and immediately precede list leaves inside their assigned group;
   - sidebar still has zero create links and no multilevel expansion.
5. **updated `nav-leaf-ordering.spec.ts`**
   - pinned+alphabetical ordering holds inside every group;
   - sequences stays last in settings;
   - launcher and sidebar ordering remain coherent.
6. **validator/unit specs (SDK/BE/US)**
   - `part_of` outside `{code,"system"}` rejected for service nav;
   - any extra root prefix rejected;
   - service attempts to declare `/system/settings/...` rejected;
   - service attempts to author the reserved structural group `global_settings` rejected;
   - group without href valid; group with href invalid; leaf without href invalid;
   - recursive default leaf uniqueness enforced;
   - CRM derived tree places dicts under `settings/enumerators` and standard entities in authored/fallback groups.
7. **access regression specs**
   - `/system/job/settings/sequences` derives keys under `access.system.job…`, never `access.system.settings…` unless that is genuinely the BE settings module;
   - a user with only `access.system.settings.*` does not see job settings;
   - a user with `access.system.job.*` sees the job owner folder and its nested settings;
   - CRM access remains under `access.crm.*`.

## Part D — Acceptance criteria / prova del 9

GREEN only when, on the real running stack:

- browser evidence shows CRM grouped exactly as specified, without `CRM › CRM`;
- browser evidence shows `System → Gestione Processi → Impostazioni → Sequenze` and exactly one root-level platform `Impostazioni Globali`;
- browser evidence shows first-level ordering `Preferiti → <business apps> → System`, including when reveal mode is enabled;
- browser evidence shows the “you are here” affordance as a `circle-dot` icon in info color wherever the launcher marks the current location;
- browser evidence shows `CRM → Impostazioni → Enumeratori → Tipi cliente`, with the popover keeping the rightmost column visible inside the max-3 viewport;
- clicking `Tipi cliente` still opens `/crm/settings/customer_types`;
- Italian UI shows `Enumeratori` and `Impostazioni Globali`, and DB/HTTP evidence proves x7 translation rows exist for every new structural key;
- `/api/v1/modules` exposes hierarchical owner trees and no user-facing `<code>-settings` pseudo-modules;
- foreign-root and system-settings injection declarations are rejected by the validator/enrollment;
- canonical E2E specs pass headed in-session;
- every touched repo passes relevant checks and is committed+pushed with ledger updated before each commit.

## Part E — Environmental note

At 23:17 on 2026-12-03 the user pasted Vite SSR `transport was disconnected` / runner-closed logs around a dev-server restart. No implementation file was edited in TIC, so it is not evidence caused by this redesign. Before TOC verification, verify/restart the governed detached dev stack and treat recurrence as an anomaly.
