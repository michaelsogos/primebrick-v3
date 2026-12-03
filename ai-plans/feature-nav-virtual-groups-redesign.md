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
| `primebrick-fe-v3/docs/ai/workflow.md:17` | documentation deep-dive is a mandatory gate before TIC/TOC | canonical docs were read before this plan |
| `primebrick-fe-v3/docs/ai/workflow.md:48` | doubt protocol: docs → user, never guess | unclear ownership/routing semantics were put to the user before writing this plan |
| `primebrick-fe-v3/docs/ai/workflow.md:84` | TIC is empirical; censuses and gaps belong in the plan | live DB census + reference counts are recorded below |
| `primebrick-fe-v3/docs/ai/workflow.md:109` | tests are deliverables, final specs from first write | RED specs are defined here before implementation |
| `primebrick-fe-v3/docs/ai/workflow.md:185` | gitflow audit before touching a repo; every commit pushed | workspace audit ran clean before creating this file |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:37` | `part_of` + code derive the module namespace | root migration and prefix validation are contract-level work |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:48` | validator enforces primary prefix and containment | enforcement must happen in `validateNavDeclaration`, not only tests |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:77` | extra root memberships `/{other-root}/{code}` are currently allowed | this is the exact breaking seam the user forbids |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:122` | `/api/v1/modules` is the single discovery document | launcher/sidebar must consume the redesigned tree from this payload |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:165` | nav link with surviving children stays as group header | hierarchical filtering already exists conceptually and must become hrefless virtual groups |
| `primebrick-fe-v3/docs/ai/i18n-translation-sources.md:89` | every translation key is seeded in all seven languages at birth | `Enumeratori` and fallback group keys require x7 seeds in the same patch |
| `primebrick-fe-v3/docs/ai/enforcement-over-verification.md:7` | illegal shapes must be unrepresentable or rejected at mandatory checkpoints | hrefless groups + foreign roots are type/validator/boot enforced |
| `primebrick-fe-v3/docs/ai/commit-verification.md:18` | typecheck alone is never verified | every TOC commit requires runtime/browser evidence |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:25` | final persistent specs only, never throwaway probes | RED specs will be written directly in canonical `src/e2e` files during TOC |
| `primebrick-fe-v3/docs/ai/e2e-testid-convention.md:23` | testids are semantic and brittle on purpose | launcher column/row contract changes require deliberate testid updates |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-03 23:01 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in `primebrick-workspace` | ✅ clean | output: clean — develop + main (+ at most one open work branch) | none |
| 2026-12-03 22:4x UTC | PostgreSQL live census `public.service_registry` | ✅ observed | live rows: `crm/crm`, `ai/system`, `job/system`, `emailsender/system`, reserved `settings/system`; ai/crm/emailsender/job each currently have one settings sibling | migration census below |
| 2026-12-03 22:4x UTC | PostgreSQL nav-id census | ✅ observed | CRM root leaves `customers, local_addresses, customer_accounts, customer_contacts, customer_consents` + creates; CRM settings sibling carries 12 dict leaves + `sequences`; job/ai/emailsender settings siblings carry `sequences` | redesign placement |
| 2026-12-03 22:5x UTC | PostgreSQL role grant census | ✅ observed | `administrators` has `access.system.*`, `access.crm.*`; `e2e_user` has `access.system.job.*` | access migration must preserve effective grants |
| 2026-12-03 23:0x UTC | reference census | ✅ counted | `/system/job`: 205 FE matches, 31 US matches; `access.system.job`: 16 FE, 24 BE, 12 US; `/system/ai`+`/system/emailsender`: 77 US | migration is broad, not cosmetic |
| 2026-12-03 23:17 UTC | user-provided Vite SSR transport errors | ⚠️ environmental anomaly noted | errors occurred while Vite restarted; no implementation edit exists in this TIC turn | do not treat as product evidence; re-check stack before TOC |
| 2026-12-03 23:11 UTC | create `ai-plans/feature-nav-virtual-groups-redesign.md` | ✅ done | file written with doc receipts, live census, architecture and RED spec definitions | commit + push workspace plan |

## Status: 🟠 WIP — Plan date: 2026-12-03 23:01 UTC / 00:01 local

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC doc deep-dive, live registry/nav/grant census, reference census | ✅ done | 2026-12-03 | evidence in ledger; no source implementation edited |
| 2 | Encode architecture and RED end-user specs in this plan | ✅ done | 2026-12-03 | awaiting user approval/PROCEED |
| 3 | TOC prerequisite: re-read workflow + touched-repo docs, run gitflow audit in every repo before edits | ⏳ not done | — | mandatory fresh gate |
| 4 | Write/update RED validator/unit/E2E specs first, in canonical locations | ⏳ not done | — | specs listed in Part C; they must fail for the right reason before implementation |
| 5 | Core contract: introduce hrefless virtual nav groups and entity navigation placement metadata | ⏳ not done | — | `primebrick-v3-core` |
| 6 | SDK enforcement/derivation: strict single root ownership, recursive tree merge, settings/enumerators construction | ⏳ not done | — | `primebrick-v3-sdk` |
| 7 | BE discovery/access/translations: emit hierarchical module trees, stop user-facing settings pseudo-modules, migrate grants | ⏳ not done | — | `primebrick-be-v3` + DB patch |
| 8 | US migration: self-root service modules, authored CRM groups, enum placement and x7 translations | ⏳ not done | — | `primebrick-us-v3` |
| 9 | FE launcher/sidebar/breadcrumb: recursive cascade, virtual groups, flat sidebar preservation, testid updates | ⏳ not done | — | `primebrick-fe-v3` |
| 10 | GREEN execution: unit + typecheck + E2E specs in-session, then live browser/HTTP/DB prova del 9 | ⏳ not done | — | no claim without real stack evidence |
| 11 | Docs/dev-guide updates, plan ledger reconciliation, commit+push per repo | ⏳ not done | — | docs are contract; commit cadence per repo |

---

## Part A — End-user goal and encoded interpretation

The launcher becomes a recursive cascade of **virtual organizational nodes ending in navigable leaves**.

Target CRM anatomy (labels illustrative; final labels come from authored translations):

```text
CRM                         ← level 1: virtual app root fused with the CRM module
├─ Gestione Clienti          ← level 2: virtual group, no href
│  ├─ Nuovo Cliente          ← level 3: navigable leaf
│  └─ Lista Clienti          ← level 3: navigable leaf
├─ Gestione Contatti
│  ├─ Nuovo Contatto
│  └─ Lista Contatti
├─ Gestione Indirizzi
│  ├─ Nuovo Indirizzo
│  └─ Lista Indirizzi
└─ Impostazioni              ← always-present virtual branch
   ├─ Enumeratori            ← virtual nested group, translated x7
   │  ├─ Tipi cliente         ← level 4: actual dict page leaf
   │  └─ …
   └─ Sequenze               ← stays directly under settings, last by design
```

Encoded decisions from the user's requirement and answers:

1. **Strict root ownership (breaking).** A service module may expose nav only in the root it owns. The current multi-root escape (`/<other-root>/<code>`) becomes invalid. To make “the module becomes the first level” deterministic, service modules migrate to self-roots: `job`, `ai`, `emailsender`, `webhook` use `partOf === code`; `system` remains reserved for BE/platform-owned surface (`settings`, headless/platform internals as applicable). This implies route migration such as `/system/job/...` → `/job/...` and access migration `access.system.job.*` → `access.job.*`.
2. **No foreign-root projection.** `route_prefixes` must contain exactly the derived primary prefix; extra root memberships are rejected at enrollment. Sibling/branch content must nest under that same prefix.
3. **Groups are virtual.** A group has `id`, `label_key`, optional `icon`/`order`, and `children`; it has **no href**, no `default`, no independent access key. Access filtering keeps a group only while at least one descendant leaf survives.
4. **Fallback group.** Unassigned standard leaves go into one deterministic fallback group, default id `general`, label key `app.nav.groups.general`, translated x7 as “General/Generale/…”. Authored module groups replace or refine it. This is the always-valid construction chosen in TIC; it avoids inventing semantic names from table names.
5. **Enum/dict construction.** Dict leaves remain at their existing routes (`/crm/settings/customer_types` etc. — no URL migration for dicts) but are placed by construction under `settings → enumerators`. Sequences remain directly under `settings` and last. Placement can be overridden by authored nav/meta; route, kind, access namespace and autowire cannot be falsified.
6. **Four columns are not currently a generic UX capability.** The current launcher is hardcoded around root/module/leaf columns (`data-launcher-col` 0/1/2). TOC must implement a recursive cascade, not a one-off fourth column.
7. **Sidebar remains flat.** The prior user-ratified sidebar contract is not revoked: the sidebar never becomes a multilevel tree. Organizational groups are launcher/cascade structure; the sidebar derives the correct flat leaf scope (outside settings for operational pages, inside settings for settings pages).

## Part B — Contract and implementation design

### B1. Core contract (`primebrick-v3-core`)

Add a closed node vocabulary in `src/page-route.ts` (names indicative, exact TypeScript refined in TOC):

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

`ModuleNavDeclaration.nav` becomes `ModuleNavNode[]`. `ModuleNavLink` remains the navigable leaf shape (`href` required). Leaf `children` are removed/retired: only `kind:"group"` can nest, making hrefless virtual grouping explicit and enforceable.

`EntityMeta` gains additive optional placement metadata:

```ts
navigation?: {
  /** snake_case group ids, rooted at the module nav tree. */
  group_path?: string[];
};
```

Reserved structural ids: `settings`, `enumerators`, `general`. `settings/enumerators` are reserved for their platform semantics; misuse is a boot/validation error.

### B2. SDK validator and derivation (`primebrick-v3-sdk`)

`validateNavDeclaration` changes:

- primary prefix remains `/{part_of}/{code}`, collapsing to `/{code}` when equal;
- `route_prefixes` must be exactly `[primary]` — any extra prefix is rejected;
- recursive nav validation accepts `kind:"group"` without `href` and rejects `href` on groups;
- leaf hrefs still must live strictly under the primary prefix and resolve to census routes;
- exactly one leaf in the recursive tree may carry `default:true`;
- unknown keys remain rejected; access stays derived, never declarable.

`deriveEntityNav` becomes a recursive tree merge:

1. explicit authored leaf placement by matching `href` anywhere in the tree wins;
2. otherwise entity meta `navigation.group_path` supplies default placement;
3. otherwise structural defaults apply:
   - standard entity → `["general"]`;
   - dict entity → `["settings", "enumerators"]`;
   - builtin sequence surface → `["settings"]`.
4. missing groups are materialized virtually. Label keys:
   - `settings` → existing `<module>.settings.nav.label`;
   - `enumerators` → shared `app.nav.enumerators`;
   - `general` → shared `app.nav.groups.general`;
   - authored group id `<id>` → conventional `<module>.nav.groups.<id>` unless explicitly authored otherwise.
5. merge remains total: authored placement/cosmetics never suppress autowire, never rewrite route/kind/access.

### B3. BE discovery and access migration (`primebrick-be-v3`)

- `ModuleDiscoveryService` stops emitting settings siblings as user-facing `<code>-settings` modules. It emits one hierarchical owner module tree instead.
- Settings becomes a virtual branch of the owner module. Sidebar flat scopes are derived in FE; route ownership stays longest-prefix through the owner's census.
- `<code>-settings` translation special-casing becomes unnecessary for new payloads because the owner module owns the keys (`crm.settings.*` already lives in `crm.translations`).
- DB migration must preserve effective access while namespaces move:
  - `access.system.job…` → `access.job…`
  - `access.system.ai…` → `access.ai…`
  - `access.system.emailsender…` → `access.emailsender…`
  - roles carrying legacy `access.system.*` must retain `access.system.*` for platform surface and additionally receive explicit `access.job.*`, `access.ai.*`, `access.emailsender.*` so current effective visibility is preserved.
- `service_registry.part_of`/nav payload is refreshed by service re-registration, but the migration patch must not rely on services being online.

### B4. US service migration (`primebrick-us-v3`)

- `job-handler`: `partOf:"job"`, prefixes `/job`, access `access.job`.
- `ai`: `partOf:"ai"`, prefixes `/ai`, access `access.ai`.
- `emailsender`: `partOf:"emailsender"`, prefixes `/emailsender`, access `access.emailsender`.
- `webhook`: align identity even if headless/no nav.
- CRM authors the semantic groups requested by the user, indicatively:
  - `customer_management` → `crm.nav.groups.customer_management` = “Gestione Clienti”;
  - `contact_management` → “Gestione Contatti”;
  - `address_management` → “Gestione Indirizzi”.
- Group assignment lives in entity meta (`navigation.group_path`) and/or explicit authored tree placement. Explicit tree placement wins.
- x7 translation seeds are mandatory for every new group/shared enum key: de-DE, en-GB, en-US, es-ES, fr-FR, it-IT, pt-PT.

### B5. FE cascade and shell (`primebrick-fe-v3`)

- Replace the hardcoded 3-column launcher model with a recursive cascading renderer over `ModuleNavNode[]`.
- Level 1 remains the app root. Since service modules self-root, the root is fused with its primary module; the former synthetic duplicate module row disappears.
- Hidden/reveal semantics still apply only to leaves; virtual groups appear when at least one descendant is visible under the current reveal/access state.
- Preview chain, keyboard navigation, favorites and search are updated to carry node paths (`root › group › … › leaf`) rather than assuming module rows.
- Sidebar stays flat:
  - operational route → flatten non-settings leaf scope;
  - settings route → flatten settings descendants, including dict leaves nested under Enumeratori;
  - create leaves remain `sidebar:false` and never render.
- Update testids deliberately. Existing `data-launcher-col` may remain as a depth index but must no longer encode root/module/leaf semantics; specs must use purpose testids/rows, never visible text where avoidable.

## Part C — RED definitive specs to write first in TOC

These are the end-user contracts. They must be written/updated before implementation and initially fail for the right reason.

1. **`src/e2e/nav-virtual-groups-cascade.spec.ts` (new, FE)**
   - logged-in user opens launcher from `/crm/customers`;
   - CRM root no longer produces a `CRM › CRM` path;
   - hovering/selecting `Gestione Clienti` exposes `Nuovo Cliente` before `Lista Clienti`;
   - `Gestione Contatti` and `Gestione Indirizzi` expose their respective create/list leaves;
   - the path/preview breadcrumbs never duplicate the module name.
2. **same spec — enum cascade**
   - CRM settings branch is visible exactly once inside CRM;
   - opening `Impostazioni` shows `Enumeratori` and `Sequenze`;
   - opening `Enumeratori` shows the actual dict leaves in the next cascade column, including `Tipi cliente`;
   - clicking `Tipi cliente` navigates to `/crm/settings/customer_types` and renders the dict rows;
   - `Sequenze` remains visible directly under settings and is last.
3. **same spec — System deduplication**
   - System root never shows repeated indistinguishable `Impostazioni` module rows;
   - job/ai/emailsender no longer appear as System-owned modules after self-root migration; their own roots expose their own settings branch exactly once.
4. **updated `nav-popover-creates.spec.ts`**
   - create leaves are still popover-only and immediately precede their list counterpart **within their assigned group**;
   - sidebar still has zero create links and zero multilevel expansion.
5. **updated `nav-leaf-ordering.spec.ts`**
   - ordering is pinned+alphabetical inside every group;
   - sequences remains last in the settings scope;
   - launcher and sidebar ordering remain coherent.
6. **validator/unit specs (SDK/BE/US)**
   - extra prefix `/system/crm` or any foreign root is rejected;
   - group without href is valid, group with href invalid, leaf without href invalid;
   - access keys derive under self-root namespaces;
   - CRM derived tree places dicts under `settings/enumerators` and standard entities in authored/fallback groups.
7. **access migration regression (BE unit + DB evidence)**
   - a role with legacy `access.system.job.*` effectively receives `access.job.*` after migration;
   - a role with legacy `access.system.*` keeps platform access and receives explicit self-root module wildcards;
   - non-granted users still do not see the modules (deny-first non-disclosure).

## Part D — Acceptance criteria / prova del 9

The feature is GREEN only when, on the real running stack:

- browser screenshot/DOM evidence shows the CRM cascade exactly as grouped above, with no `CRM › CRM` duplication;
- browser evidence shows Enumeratori in Italian after pinning `pb.lang=it-IT`, and HTTP translation evidence proves all seven language rows exist;
- browser evidence shows no repeated Settings rows under System;
- HTTP evidence from `/api/v1/modules` shows hrefless virtual groups in owner module trees and no user-facing `<code>-settings` pseudo-modules;
- HTTP/DB evidence shows migrated roots/prefixes and preserved access grants;
- old foreign-root injection is rejected by `validateNavDeclaration` and at service enrollment;
- canonical E2E specs above pass headed against the real stack in the same session;
- every touched repo passes its relevant typecheck/test gate and is committed+pushed with this plan ledger updated before each commit.

## Part E — Known environmental note

At 23:17 the user pasted Vite SSR `transport was disconnected` / runner-closed logs around a dev-server restart. No implementation file has been edited in this TIC turn, so this is not product evidence caused by the redesign. Before TOC verification, restart/verify the dev stack with the governed detached script and treat any repeat as an anomaly to report, never as noise to hide.
