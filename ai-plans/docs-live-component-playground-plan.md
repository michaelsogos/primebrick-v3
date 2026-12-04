# Docs — live component playground (REPL-style demo boxes)

> Continuation of `feature-ui-component-migration.md` (E0–E6 stream, branch
> `feature/table-pages-merge`) + `fe-ui-stack-and-component-catalog-docs.md`.
> The input-family migration joins the SAME documented method — nothing here
> invents a new convention.

## Status: 🟠 WIP — Plan date: 2026-10-24 — Decisions resolved by user (see §Decisions) — Verified against repos 2026-11-28

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Migrate input closure into `@primebrick/ui` following the per-component loop: `input/`, `copy-button/`, `label/`, `prime-field`, `use-clipboard`, `types/validation` | ⏳ partial | verified 2026-11-28 | MOVED: `input.svelte`, `text-input.svelte`, `copy-button/`, `label/`, `useClipboard.svelte.ts`, `prime-field.svelte`, `resolve-field-help.ts`. NOT moved: `async-validated-input.svelte` + `types/validation.ts` (still FE-local; FE `input/index.ts` now exports only AsyncValidatedInput; validation.ts also used by ConfigList/config-validation/routes). Deviation: ui `input/` has no `index.ts` barrel — direct-path exports in index.ts |
| 2 | Migrate `Form.*` set (formsnap wrappers) into `components/forms/` + add `formsnap@2.0.1`/`sveltekit-superforms@2.30.2` pinned deps | ✅ done | verified 2026-11-28 | `components/forms/` complete (12 files + index + resolve-field-help.ts); deps pinned in ui package.json; all exports wired incl. `PrimeFieldHelp`/`MetaTooltipHelp`/`resolveFieldHelp` types |
| 3 | Move component-chrome CSS into `@primebrick/ui/styles.css` (gradient utility family + `@theme` token layer); FE `app.css` imports it | ⏳ not done | verified 2026-11-28 | ui still ships ZERO css (no `.css` in src, no styles export); FE `app.css` still owns all ~30 gradient `@utility` + `@theme` tokens |
| 4 | Rewire FE call sites → `@primebrick/ui`; empty migrated dirs; delete FE-side copies of moved utilities | ✅ done (moved pieces) | verified 2026-11-28 | `form/`+`copy-button/`+`label/` dirs DELETED (convention evolved: delete, not empty); consumers import `@primebrick/ui` (LoginForm, clients pages, MfaChallenge, settings); `hooks/use-clipboard` gone. Remaining FE-local: `ui/input/async-validated-input.svelte` + `types/validation.ts` |
| 5 | Docs move WITH the component: FE dev-guide pages → ui `docs/dev-guide/components/` + `_order.json`; zudoku redirects for old `/frontend/dev/components/*` URLs | ⏳ not done | verified 2026-11-28 | FE still has ALL pages (input.mdx, prime-field.mdx, form.mdx, form-label-with-priority-help.mdx, tooltip.mdx…). Convention deviation: ui dev-guide uses FLAT pages at root (`numeric-input.mdx`, `sequence-input.mdx`), NOT `components/` subdir — plan must adopt flat convention |
| 6 | Extend shared `check-standards.ts`: `.svelte` scanning + `raw-input-element` (+ `form-label-sibling`) — mechanizes existing `ui-input-components.md` rule | ⏳ partial | verified 2026-11-28 | DONE & beyond: `.svelte` scanning, `--profile=consumer\|lib\|fe`, auto-scan of `fe/src` (presence-triggered), panel-rule family + `panel-raw-input`. GAP: `panel-raw-input` pattern is `<Input` (component) — native `<input` element has NO rule; `form-label-sibling` only exists as panel-scoped `panel-raw-label` |
| 7 | Wire `check:standards`: FE `src` + services `fe/src` (`appliesTo` + script); sweep/migrate existing violations | ⏳ partial | verified 2026-11-28 | FE wired: `check:standards` = `bun … --profile=fe` in predev/prebuild/test + `.devin/check-standards.json`. Services unchanged (`src` arg) but auto-scan covers `fe/src` mechanically. GAP = rule coverage (task 6), not wiring |
| 8 | Migrate remote raw `<input>` (RuleFormPage + grep sweep) → `TextInput`/`PrimeField` after vendor rebuild | ⏳ not done | verified 2026-11-28 | `job-handler/fe` restructured — `RuleFormPage.svelte` GONE (only `RunDetailSheet.svelte` remains). `emailsender/fe` still raw: ProviderFormPage 6× `<input`, TemplateFormPage 3× `<input` — unflagged by lint |
| 9 | Scaffold `playground/` in `primebrick-v3-docs` (vite MPA, iframe per example, `bindI18n` EN — mirrors `host-bindings.ts`) | ⏳ not done | verified 2026-11-28 | no `playground/` dir exists |
| 10 | Extend `sync-repo-docs.mjs` → copy `docs/dev-guide/_playground/**` → `playground/.vendor/examples/<slug>/` | ⏳ not done | verified 2026-11-28 | no `_playground` handling in sync script |
| 11 | `<ComponentDemo>` React box + `zudoku.config.tsx` registration + `build:full` wiring + `.gitignore` | ⏳ not done | verified 2026-11-28 | no ComponentDemo anywhere in docs repo |
| 12 | Author `components/input.mdx` + `_playground/input/*` in `primebrick-v3-ui` | ⏳ not done | verified 2026-11-28 | no `input.mdx`/`_playground/` in ui dev-guide (real convention: flat `input.mdx` at dev-guide root, like numeric-input.mdx) |
| 13 | Verify per migration loop: live contexts, zero drift; docs build green | ⏳ not done | — | |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Verified evidence (empirical, this session)

### The traced path already exists

`ai-plans/feature-ui-component-migration.md` defines THE migration method —
in flight on branch `feature/table-pages-merge` (checked out in BOTH
`primebrick-v3-ui` and `primebrick-fe-v3`; E0+E1 done):

- **Move**: file → `ui/src/lib/…`; `$lib/*` → relative paths;
  `$t(k)` → `getT()(k)`; `apiFetch` → `getServiceApi(name)`; `browser` →
  `typeof localStorage/document`; FE-only deps → ask user before adding.
- **Rewire**: consumers import from `@primebrick/ui` — direct import, no
  compat barrel (281 FE files verified; migrated dirs left empty:
  `combo-select`, `checkbox`, `dialog`, `popover`, `badge`, `switch`,
  `slider`, `command`, `refresh-button`).
- **Build**: `pnpm -C primebrick-v3-ui build` → `pnpm -C primebrick-fe-v3
  vendor:build`.
- **Verify live** on 2-3 real contexts → fix drift → next.
- **Docs move WITH the component** (W12 precedent).

### CSS ownership — how `/ai` remote pages are styled TODAY (verified)

- Remote chunks emit **empty css stubs**: `jobs-page.css` =
  `/* jobs-page: no extracted styles */`; `ai/fe/vite.config.ts` has a
  `stylesheetStub()` plugin because `remote-loader` probes `<chunk>.css`.
  Remote pages carry NO styles of their own.
- They render styled because they mount inside the **host DOM**: FE
  `app.css` (1128 lines) owns `@theme` tokens + ~30 `@utility` gradient
  blocks and scans ui sources via `@source "../../primebrick-v3-ui/src"`
  (migration F4 — the decided mechanism).
- `@primebrick/ui` ships **zero css today** (no `.css` in `src/`, no
  `styles` export in `package.json`) — the shared stylesheet does not
  exist yet; it is a real gap the migration hasn't closed.
- `input.svelte`/`text-input.svelte` reference `border-primary-gradient`,
  `border-destructive-gradient`, `border-readonly-gradient` — these
  `@utility` blocks are component dependencies → under the
  dependency-closure rule they move into `ui` as a shipped
  `@primebrick/ui/styles.css` (decision B). Consumers (`app.css`,
  playground) `@import` it; FE keeps app-shell utilities
  (`avatar-hex`, `scrollbar-*`, `truncate-start`, `no-scrollbar`) and the
  dynamic `@source inline()` safelist. Audit at execution: which
  `@theme` tokens are design-system (move) vs app-specific (stay).

### Dependency closure of the move (grep-verified)

| Piece | Current location | Internal deps (verified) |
|---|---|---|
| `input.svelte`, `text-input.svelte`, `async-validated-input.svelte`, `index.ts` (+ `input-chrome.ts` already in ui) | FE `components/ui/input/` | `cn`/`WithElementRef` (ui ✓), `Tooltip`+`Eraser`+`inputTrailingIconButtonClasses` (ui ✓), `CopyButton`, `$lib/types/validation` |
| `copy-button.svelte` | FE `components/ui/copy-button/` | `button.svelte` — only `variant="ghost" size="icon"` → ui `Button` suffices (no loading used); `use-clipboard.svelte`; vendor bits-ui/lucide ✓ |
| `use-clipboard.svelte.ts` | FE `hooks/` | pure `navigator.clipboard` ✓ |
| `types/validation.ts` | FE `types/` | pure types ✓ |
| `label/label.svelte` | FE `components/ui/label/` | `@primebrick/ui/vendor/bits-ui` Label + `cn` — needed by `form-label.svelte` |
| `prime-field.svelte` | FE `components/ui/form/` | `FormLabelWithPriorityHelp`+types (ui ✓), `$t` — 2 sites only (meta help) → `getT()` |
| `Form.*` set (10 files) | FE `components/ui/form/` | `formsnap`, `sveltekit-superforms` types, `form-label`→`label/`, `translated-field-errors`→`$t`→`getT()`, `form-button`→ui `Button` ✓ |

### Playground feasibility — VERIFIED, no blockers

- Published `@primebrick/ui@3.0.0` ships `.svelte` sources in `dist/`;
  `vendor/*.js` are thin re-exports → consumer needs the wrapped packages
  installed. Per user decision the playground does NOT use npm: vite
  alias `@primebrick/ui` → `.tmp-repo-sync/ui/src/lib` (main-fresh).
  Vendor specifiers resolve per `vendor-map.json` → real packages pinned
  in docs `package.json` (`bits-ui`, `@lucide/svelte`,
  `tailwind-variants`, `clsx`, `tailwind-merge`, `esm-env`, `svelte`,
  tailwind `4.3.3`). `@primebrick/core` needed for types — pin npm if
  published else alias staged `core` clone (verify at execution).
- Playground css = same recipe as host: `@import "tailwindcss"` +
  `@import "@primebrick/ui/styles.css"` (task 3) +
  `@source` on staged ui src. This IS the host ambient model applied to
  a standalone consumer — no new architecture.
- i18n: `bindI18n` in shared `mount.ts` (the designed seam — identical
  call shape to FE `host-bindings.ts`), EN `TranslateFn`; example files
  use plain strings in props.
- Services already: `@primebrick/ui workspace:*`, `svelte 5.57.2`,
  `fe:build`/`fe:check`, `check:standards` wired — scanning `src` only:
  **`fe/` dirs escape the lint gate today**.
- FE has NO `check:standards` script (verified).
- ui dev-guide `_order.json` = `["overview", "utilities"]` →
  `components/` section extends it.

### The lint rule already exists as doctrine

`primebrick-fe-v3/docs/ai/ui-input-components.md` (canonical body of
`.devin/rules/ui-input-components.md`): "Only Primebrick UI components
are allowed for value inputs — the component set is closed"; native
`<input>`/`<select>` explicitly forbidden. The linter mechanizes this
existing rule — no new policy invented.

## Task 1 deep-dive — `async-validated-input` (FASE TIC, verified 2026-11-28)

### Census — where it renders, what it validates

Exactly **2 consumers**, both hand-built superforms pages (NOT
EntityFormSurface), both "availability/uniqueness via BE GET":

| Page | Field | Endpoint (verified) | Scope params | Error surface today |
|------|-------|--------------------|--------------|--------------------|
| `system/settings/organizations/create/+page.svelte` | `idp_name` | `GET /api/v1/entities/organization/check-availability?idp_owner=…&idp_name=…` (line 166-168) | composite: `idp_owner`+`idp_name` → idp_code | `hasAsyncError` derived from status + bespoke `<div class="text-destructive">` (lines 186-194) |
| `system/settings/users/create/+page.svelte` | `idp_username` | `GET /api/v1/auth/users/check-username?username=…&idp_org=…` (line 268) | sibling field `idp_org` (org scope) | bespoke: manual `aria-invalid`/`data-fs-error` merge + extra error div + `externalInvalid` fold-in (lines 505-525) |

Also: org page dispatches a **synthetic `input` event** to trigger the
check after slug auto-derive (line 130-137) — integration hack the
feature must replace with a programmatic `check(value)` trigger.

### The component (FE-local remnant)

`async-validated-input.svelte` (198 lines): `TextInput` + trailing
status glyph; `DEBOUNCE_DELAY=300`, `MIN_CHARS=3` (lines 69-70);
states `idle|loading|valid|not-valid|api-error`; `externalInvalid`
prop override (line 72); comment at line 123-128: *"Only the ASYNC
check is gated by MIN_CHARS — the zod error is owned by superforms"* —
the current design already admits async does NOT belong in the zod
chain. `types/validation.ts` (7 lines) = `ValidationResult` enum +
`ValidationStatus` — only these 2 pages consume it.

### Why it becomes a FEATURE, verified against existing architecture

The codebase already has every precedent the feature needs:

| Layer | Existing precedent (doc receipt) | What the feature reuses |
|-------|----------------------------------|------------------------|
| Sync validation | `core/src/field-validation.ts` `checkFieldValue` — ONE predicate on every surface (`docs/ai/entity-meta-schema.md:123`) | async stays OUT of the sync predicate — separate declared channel |
| Meta declaration | `entity-meta.ts:1090-1099` `meta.form.validators?: string[]` — closed vocab, host-implemented, unknown keys throw | `MetaColumn.remote_check` — same closed-vocab discipline (user is already extending MetaColumn: `system_generated`) |
| Host-injected env | `build-entity-form-schema.ts:65-71` `EntityFormEnv` (`resolveCallable`/`resolveEmit`) — static schema + live data seam | check fn built via `getServiceApi` bridge — env seam for the remote call |
| BE contract | `entity-router.ts:30` "standard-path extras (check-availability)" + `auth-check.router.ts:67` `check-username`/`check-email` — `{available:boolean}` shape | the check endpoint family already exists as an entity-route convention |
| Remote feature on a control | `combo-select.svelte:206-219` `onSearchInput`+`loading`/`loadingMore` — remote fetch IS a prop feature, not a component | `remoteCheck` prop + status-glyph in the standardized trailing chrome |
| Async-capable engine | `EntityFormSurface.svelte:251-259` superForm SPA + `:455` `validateForm` (async) | submit-time re-check can fold into chain later if wanted |
| Sibling-scope params | dispatcher `depends_on`/pivot mechanics (FormFieldDispatcher:616+) | `idp_org`-style scope params bind to form data |

### Proposed shape (3 layers — mechanism / declaration / wiring)

1. **ui mechanism**: `useRemoteCheck` composable (state machine,
   debounce, minChars, cancellation, reset-on-clear, imperative
   `check()`) + `remoteCheck`/`onStatusChange` props on the input
   family — status glyph in the standardized trailing chrome.
   `AsyncValidatedInput` dies — no dedicated component.
2. **core declaration**: `MetaColumn.remote_check` (closed vocab —
   `"availability"` or `{kind,params}`) — the entity's
   `check-availability` extraRoute is the BE twin (one rule, two
   surfaces).
3. **FE wiring**: dispatcher reads `column.remote_check` → builds
   check fn through service-api + binds scope params from form data →
   maps status into the STANDARD `$errors`/`TranslatedFormFieldErrors`
   surface (kills the bespoke `hasAsyncError` div).

### SUPER TIC — entity pipeline verified end-to-end (2026-11-28)

**The user's model is confirmed empirically.** The chain exists:

- `@Unique()` col / `@UniqueIndex({name})` class → `uniques[]` memberships
  on physical columns (`dal/meta/entity-decorators.ts:159-163`, `:466-467`,
  `:707-714`) → DDL patch.
- `withColumnConstraints` projects physical facts → served `MetaColumn`
  (`managed`, `system_generated` derive here, authored override THROWS —
  `column-constraints.ts:226-234`). **`uniques` is DROPPED today** — never
  reaches `MetaColumn` (verified: no `unique` field in
  `core/src/entity-meta.ts`).
- `EntityService.exists(options)` → `repo.exists(entity, filters)` is a
  **public DAL surface already** (`dal/entity/entity-service.ts:986-987`).
- `makeEntityRouter` derives capability routes from the ENTITY CLASS —
  `/duplicate` exists iff `Clonable` mixin (`entity-router.ts:169-174`:
  "a class fact, never authored"). `extraRoutes` register between literal
  and `:uuid` (`:379`); `deriveEntityActions` already recognizes
  `check-availability` as a "non-standard collection action"
  (`entity-actions.ts:91`) and serves it into `meta.actions`.
- FE already serializes `filters[i][field]/[op]/[value]` on
  `/api/v1/entities/<e>` (`useEntityList.svelte.ts:519-528`,
  `entity-links.ts:92-103`) — strategy-1 reusable verbatim today.

**What the 2 check routes actually validate (user question answered):**

| Route | Validates | DB-unique? | Source | Autowire verdict |
|-------|-----------|-----------|--------|------------------|
| `entities/organization/check-availability` | `idp_code` = `idp_owner+"/"+idp_name` — the org slug | **YES** — `idp_code` is `@Unique()` (`organization_entity.ts:44`) | pure DB (`getByIdpCode` findOne, `organizations.service.ts:95-105`) | **YES** — modulo parts→`idp_code` join (form-level derivation, already computed client-side at page line 145-149) |
| `auth/users/check-username` | `(idp_username, idp_org)` pair | `idp_username` is **NOT** `@Unique` — the physical unique is `idp_code` (`user_profile_entity.ts:53`, = `org/username` same semantic) | DB + **Casdoor** (`exists_in_casdoor`, `user.service.ts:1156-1164`) | **PARTIAL** — DB half autowires; external probe needs override |
| `auth/users/check-email` (defined, FE unused) | `email` not taken | **NO** — `email` is plain `@Column` | DB `getByEmail` | **NO** — business non-repeat → authored declaration |

### The unified model (minimal — no overengineering)

Same discipline as `managed`/`system_generated` — derived fact +
closed-vocab authored override:

1. **DAL→core**: `withColumnConstraints` projects `uniques[]` → served
   `MetaColumn.unique` (solo) / `unique_group` (composite membership).
   Derived, never authored (authored = throw, same as `managed`).
2. **BE autowire**: `makeEntityRouter` derives a `check-exists` literal
   route when meta has unique columns — the `/duplicate`-by-class-fact
   precedent. Default handler `repo.exists(entity, {filters})` — ROUTE →
   DAL.Exists, no service. Verb: **GET** (existing `check-*` convention;
   HEAD can't carry `{available, existing_uuid}`). Override doors =
   `handlers`/`extraRoutes` per entity or module-level route (Casdoor case).
3. **meta declaration**: `remote_check` closed-vocab key (same registry
   discipline as `form.validators`) — `unique` AUTOWIRES the implicit
   `"exists"` key; authored `remote_check:"check-username"` wins for the
   custom source. One contract: route resolves predictably by key.
4. **ui feature**: `useRemoteCheck` composable + `remoteCheck` prop on
   TextInput family — trailing status glyph in standard chrome. Component
   dies.
5. **FE wiring**: dispatcher binds `column.unique`→predictable check call;
   hand pages use prop-level `remoteCheck` (both consumers are hand pages).

### ❓ Open questions — user decides (refined)

- **Q-1 RESOLVED SHAPE — still needs user pick**: what `withColumnConstraints`
  serves on `MetaColumn` for uniqueness:
  - (a) `unique?: true` — minimal; covers ONLY "this form field edits a
    solo-unique column" (the `Exists` params = just this field's value).
    Cannot express composite groups NOR derived-column checks.
  - (b) `uniques?: string[]` (group names per member column) — mirrors the
    decorator model verbatim (`entity-decorators.ts:163`: a solo-unique is
    a group of one). Dispatcher resolves group members by collecting all
    `meta.columns` sharing the group name → the full param set. Handles
    solo+composite with ONE mechanism; a member not present in the form
    (server-scoped) → check unfulfillable → honest fail-closed.
  - Reality check (org): the unique is on `idp_code` which is NOT a form
    input — the form edits `idp_owner`+`idp_name` and joins them. Autowire
    does NOT cover that: it needs an authored `remote_check` param mapping
    (parts→value join is registry code), not a served `unique` flag.
- **Q-2 RESOLVED by user**: derived `check-exists` route → `repo.exists()`.
  Verified `repository.ts:676-681`: `SELECT EXISTS(SELECT 1 …)` —
  short-circuits at first match, strictly cheaper than COUNT or row fetch;
  honors `FindOptions.filters` verbatim. User-confirmed semantic.
- **Q-3 — endpoint contract, three sub-decisions**:
  - **Name**: `check-exists` (semantically exact predicate) vs reuse
    `check-availability` (already a recognized non-standard collection
    action in `entity-actions.ts:91`; response convention `{available}`).
  - **Params**: `?field=value` micro-format (one param per member) vs
    `filters[i][field]/[op]/[value]` serialization already standardized on
    the list endpoint — Exists accepts `FindOptions.filters` verbatim →
    ZERO new contract, composite for free. Or keep `?col=v` per member.
  - **Response**: `{available:boolean, existing_uuid?}` — today's shape
    (existing_uuid enables "taken by this row" hints). Keep.
  - Verb: GET (HEAD can't carry the body; OPTIONS is CORS semantics).
- **Q-4 — `remote_check` vocab (registry mirroring CROSS_FIELD_VALIDATORS)**:
  - `"exists"` = implicit key AUTOWIRED by `uniques` — resolves to the
    derived entity check route; params = group members' current form values.
  - Authored keys (`"check-username"`, `"check-email"`,
    `"check-availability"`) resolve through a host-side registry:
    key → route + param binding (field value + sibling scopes like
    `idp_org`, or parts→value joins like owner/name→idp_code). Same split
    as validators: vocab closed in the contract, impl host-injected —
    remote services resolve via the service-api bridge.
  - Sub-question: key lives on `MetaColumn.remote_check` (field-level) —
    do params reference siblings via `depends_on`-style refs or does the
    registry own the param shape per key?

## Part B — Migration epic (per the traced loop)

Each row = Move → Rewire → Build(ui+vendor) → Verify live on listed
real contexts → Fix drift:

| # | Component | Deps first | Live test contexts (grep-verified) |
|---|-----------|------------|-------------------------------------|
| I1 | `types/validation` | none | async-validated-input compile |
| I2 | `use-clipboard` | none | copy-button |
| I3 | `label/` | bits-ui vendor ✓ | form-label |
| I4 | `input/` (3 files + index; merge `input-chrome.ts`) | I1, cn | `profile`, `configurations/create`, `email-providers` |
| I5 | `copy-button/` | I2, ui Button | text-input readonly — profile/api-key |
| I6 | `prime-field` | I5, `getT()` | `configurations/create` (FieldHelp), `profile` (MetaColumn) |
| I7 | `Form.*` set | I3, I6, deps approved | `users/create`, `roles/create` (superforms) |
| I8 | `styles.css` (gradient family + token layer) | none | all above visual verify; FE app.css `@import` swap |

After I4: `pnpm vendor:build` → remote plane carries `TextInput`/
`PrimeField` → task 8 unblocked.

## Part C — Linter (mechanizes `ui-input-components.md`)

- `primebrick-v3-sdk/tools/check-standards.ts` already scans `.svelte`
  and has `--profile=consumer|lib|fe` + auto `fe/src` scan — DONE beyond
  the plan's sketch. Remaining gap (verified 2026-11-28):
  - `raw-input-element` — native `<input` element outside `allowPaths`
    (primitive files only: `components/input/**` + password/phone/otp/
    numeric primitives). `panel-raw-input` exists but matches `<Input`
    (component, panel-scoped) — native inputs in `emailsender/fe` are
    unflagged today.
  - `form-label-sibling` — page-level `<label`/`Label` outside field
    wrappers (`panel-raw-label` is panel-scoped only).
- `standards-exempt:` + mandatory reason covers sanctioned cases.
- Wiring DONE: FE `check:standards` (`--profile=fe`, `.devin/
  check-standards.json`); services auto-scan `fe/src` by presence.

## Part D — Docs + playground

- **Authoring**: `primebrick-v3-ui/docs/dev-guide/input.mdx`
  → site `/ui/dev/input` — real convention is FLAT per-component pages
  at dev-guide root (verified: `numeric-input.mdx`,
  `sequence-input.mdx`, `state-hero.mdx`); examples in
  `docs/dev-guide/_playground/input/*.svelte` + `demo.json`; sync
  extension copies `_playground/**` → `playground/.vendor/examples/ui/`.
- **Examples pure**: `import { TextInput, PrimeField } from
  '@primebrick/ui'` + plain EN strings; `bindI18n` once in `mount.ts`.
- **Playground** (`primebrick-v3-docs/playground/`): vite MPA, one
  `index.html` per example → `public/playground/<name>/` (gitignored) →
  `dist/`. Aliases: `@primebrick/ui` → `.tmp-repo-sync/ui/src/lib`;
  `@primebrick/ui/vendor/*` → real packages (vendor-map.json);
  `@primebrick/ui/styles.css` → staged `styles.css`.
- **`<ComponentDemo>`**: tabs Preview/Svelte/TS/HTML/CSS; iframe +
  `?theme=` sync + auto-height postMessage; HTML tab = live DOM
  snapshot; `SyntaxHighlight`; `ClientOnly`; graceful placeholder if
  playground not built.
- **Demo set**: plain, file, clear, readonly-copy (copy tooltip),
  disabled, trailing, async-validated, primefield-help (all
  priorities — tooltip-by-design), required-error,
  formlabel-priority (+`labelKey`), meta-driven help, ghost-chrome,
  Form.* sample, remote divergence note (post task 8).

## Decisions — resolved by user

| # | Decision | Resolved |
|---|----------|----------|
| Q1 | CSS ownership | **ui ships `styles.css`** — dependency-closure: component chrome utilities move with components. Verified: ui has zero css today; remote pages have empty css stubs and rely on host ambient — this task closes that gap. |
| Q2 | formsnap/superforms deps | **yes — full `Form.*` move now**, pinned `formsnap@2.0.1` + `sveltekit-superforms@2.30.2` |
| Q3 | playground ui source | **vite alias → staged `.tmp-repo-sync/ui` clone** (main-fresh, no npm) |
| Q4 | lint scope | **FE `src` + services `fe/src`** |

## Release order (mandatory, verified rule)

1. `primebrick-v3-ui` release — migration + `styles.css` + docs +
   examples on `main`.
2. `primebrick-fe-v3` release — consumer switch (`app.css` import swap,
   `$lib` → `@primebrick/ui`).
3. `primebrick-us-v3` release — remote migrations (post vendor rebuild).
4. `primebrick-v3-docs` release — playground + `_playground` sync +
   `components/` pages.
