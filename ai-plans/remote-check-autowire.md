# Remote check autowire — unique-driven async field validation

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (filled in TIC)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:18-44` | docs are the contract; doc pass before TIC/TOC | this plan cites docs first; code below is proof only |
| `primebrick-fe-v3/docs/ai/workflow.md:85-105` | TIC is empirical; no discovery deferred to TOC | census, hidden semantics, update-exclusion and group-completeness resolved here |
| `primebrick-v3-core/docs/dev-guide/entity-meta.mdx:133-147` | ownership/visibility axes are distinct | hidden is visibility suppression; managed/immutable are write-ownership facts |
| `primebrick-v3-core/docs/dev-guide/entity-meta.mdx:206-210` | physical constraints are derived, never authored | `uniques` follows `managed`/`system_generated` derivation discipline |
| `primebrick-fe-v3/docs/ai/entity-meta-schema.md:117-122` | `hidden:true` removes a column from served meta | hidden unique members make a group non-served-complete |
| `primebrick-dal-v3/docs/dev-guide/entity-service.mdx:93-100` | `exists(options?)` is the boolean `SELECT EXISTS` probe | derived route uses exists, never count/fetch |
| `primebrick-be-v3/docs/ai/entity-router-factory.md:12-15` | entity CRUD routes must use `makeEntityRouter` | check route derivation belongs in the factory family |
| `primebrick-be-v3/docs/ai/entity-router-factory.md:35-57` | permissions/registering derive actions; handler overrides never bypass chain | check-exists gets the same route chain discipline |
| `primebrick-be-v3/docs/ai/entity-router-factory.md:195-200` | handlers override bodies; literal extras register before `:uuid` | authored custom checks stay possible; derived literal route must precede `:uuid` |
| `primebrick-v3-sdk/docs/dev-guide/entity-router.mdx:22-40` | route table and derived actions are canonical | SDK remote pipeline must expose the same capability semantics |
| `primebrick-fe-v3/docs/ai/input-anatomy.md:27-36` | trailing status content sits left of clear chrome | remote-check glyph uses the existing trailing slot, no bespoke anatomy |
| `primebrick-fe-v3/docs/ai/form-field-standard.md:14-18` | superforms fields use FormField/FormControl/TranslatedFormFieldErrors | async errors fold into the standard errors surface |
| `primebrick-fe-v3/docs/dev-guide/composables.mdx:67-70` | composables are rune-backed `use*.svelte.ts` classes | `useRemoteCheck` follows the composable contract |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-11-29 | grep/read entity decorators + constraints | verified | physical memberships `dal/src/meta/entity-decorators.ts:159-163`, `:700-715`; `withColumnConstraints` does not project uniques today `dal/src/meta/column-constraints.ts:124-175` | implement projection in TOC |
| 2026-11-29 | grep/read DAL exists | verified | public facade `dal/src/entity/entity-service.ts:986-987`; implementation `dal/src/repository/repository.ts:676-681` is `SELECT EXISTS(SELECT 1 …)` | use as default handler |
| 2026-11-29 | grep/read auth entities/meta | verified | org unique is physical `idp_code` (`organization_entity.ts:44-52`) while user input is owner/name; user unique is also `idp_code` (`user_profile_entity.ts:53-55`); email is plain column | org/username/email are authored remote_check cases, not pure autowire |
| 2026-11-29 | grep/read EntityFormSurface | verified | form baseline iterates only `formDecl.fields` (`EntityFormSurface.svelte:222-245`); synthesized decl excludes hidden/audited/kind/managed/uid/version (`:147-153`) | hidden members are contractually absent from the form model even if a raw GET payload carries them |
| 2026-11-29 | grep filter operators | verified | wire operator vocabulary includes `!=` (`core/src/list.ts:29-46`; serialization in `core/src/list-filter-params.ts`) | update checks can exclude current uid through a standard filter |
| 2026-11-29 | direct unique census | verified | real Tier-A candidate: `job_trigger.name` is `@Unique()` and user-editable (`job-handler/src/domain/entities/job_trigger_entity.ts:77-79`; meta field `job.meta.ts:86`; form placement `nav-declaration.ts:40`) | end-user standard proof uses job trigger name |
| 2026-11-29 | consumer census inherited from parent plan | verified | exactly 2 current FE consumers: organizations create + users create; both hand-built superforms pages; `async-validated-input.svelte` and `types/validation.ts` still FE-local | migrate both pages and delete the dedicated component |

> Continuation/spin-off of `docs-live-component-playground-plan.md` Part A/SUPER TIC. The parent plan remains the migration/playground epic; this file governs the cross-repo remote_check feature. Parent evidence is incorporated, not duplicated.

## Status: 🟠 WIP — Plan date: 2026-11-29 — TIC complete, awaiting PROCEED

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Write/adjust definitive RED specs first: DAL projection unit tests, BE/SDK route contract tests, FE/E2E end-user specs | ⏳ not done | — | no implementation before RED |
| 2 | Core contract: extend `MetaColumn` with `uniques?: string[]` + `remote_check?: string`; document derived/authored semantics | ⏳ not done | — | additive, closed-schema change |
| 3 | DAL derivation: project served-complete unique groups whose predicate is mechanically reproducible (aliveOnly / equality-literal partitions) into `MetaColumn.uniques`; authored contradiction throws | ⏳ not done | — | solo `@Unique()` gets deterministic opaque group key |
| 4 | Lint/standards warning: hidden unique member in a group warns that async validation cannot operate | ⏳ not done | — | warning, not hard error |
| 5 | BE/SDK route derivation: derive literal `GET check-exists` before `:uuid`; validate filters exactly against a unique group plus optional uid exclusion; default handler `exists` | ⏳ not done | — | custom authored routes remain override doors |
| 6 | UI mechanism: `useRemoteCheck` rune-backed composable + `remoteCheck` prop/status glyph on TextInput family | ⏳ not done | — | component dies, no dedicated wrapper |
| 7 | FE generic wiring: derive exists checks from `column.uniques`; surface-aware resolver for create/update; standard errors integration | ⏳ not done | — | resolver fail-closed when incomplete |
| 8 | FE authored registry: closed keys for org slug, username, email; registry owns route + param shape; migrate the 2 hand pages; delete AsyncValidatedInput + FE-local validation remnant if fully unused | ⏳ not done | — | org/username are special transforms/probes |
| 9 | GREEN: run unit/integration/E2E specs in-session until passing | ⏳ not done | — | no skipped assertion masking RED |
| 10 | Prova del 9 on real stack: HTTP contract proof + browser proof + DB existence proof where relevant | ⏳ not done | — | job trigger standard case + org/user authored cases |
| 11 | Documentation updates in owning repos, ledger update, commits and pushes in dependency order | ⏳ not done | — | docs move with the feature |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Ratified decisions

| # | Decision | Ratified shape |
|---|---|---|
| Q1 | served uniqueness | `MetaColumn.uniques?: string[]` — opaque group keys. It is a derived semantic projection, never authored. It is not the raw physical `{name,order}[]` structure. |
| Q2 | default DB probe | `exists()` — short-circuiting `SELECT EXISTS(SELECT 1 …)`, never count/fetch. |
| Q3 | endpoint contract | literal `GET check-exists`; query uses standard `filters[i][field]/[op]/[value]`; response `{ available: boolean, existing_uuid?: string }`. |
| Q4 | deduction model | tiered: auto only when value→constraint mapping is direct and complete; authored registry for transformations, external probes, and business checks. Registry owns route + param shape. |
| Q4-A | update/static member amendment | a unique member need not be editable. In UPDATE, immutable/disabled/static values already present on the served record may complete the group. At least one member must be the editable trigger field. |
| Q4-B | hidden member amendment | a hidden member is contractually absent from the form model. The non-hidden sibling simply gets no async check; BE uniqueness still protects. This is a construction smell and gets a WARN lint. |

## Exact contract resolved in TIC

### 1. `uniques` served projection

`withColumnConstraints` projects `uniques` only for groups that are safe to consume. **AMENDED 2026-11-29 (user correction, verified)**: partial indexes are NOT excluded — `@UniqueIndex` is class-level and its predicate is part of the unique semantic. The rule is mechanical reproducibility:

- `aliveOnly` (DEFAULT TRUE on Deletable entities — most indexes carry it implicitly): fully autowirable. A row being created/updated is alive by definition, and `exists()` honors `deletedRecords` natively — the partition semantics is the DAL's own, zero translation.
- `where` raw-SQL predicates constrained by the decorator contract (entity columns only, whitelisted SQL — `entity-decorators.ts:355`, `:674-692`): autowirable when the predicate is an equality-literal partition on resolvable columns (real case: `service_registry` `is_behind_scaler = true|false` — two complementary partitions, and the form owns the field). The predicate columns join the resolver exactly like composite members: the prospective row's values are included in the filter set, which makes the check self-correcting — a row outside the partition yields an unsatisfiable conjunction → no false conflict; a row inside matches within its partition. BE-side the authored `where` (trusted code, never user input) may be appended verbatim as the existence-side predicate.
- complex predicates (ranges, functions, boolean combinations beyond flat equality AND): fail closed → authored `remote_check`. Not because partials are second-class, but because exact applicability evaluation of arbitrary SQL against prospective values is not mechanically safe.
- every physical member of the group must be represented in served meta (not `hidden`);
- solo bare `@Unique()` receives a deterministic opaque synthetic key (`solo:<column>` — implementation detail, opaque to consumers);
- named composite groups use the declared unique-index name as opaque key;
- a column may carry multiple group keys.

If any member is hidden, the whole group is omitted from served `uniques`. This is essential: otherwise the FE could accidentally run a partial-filter check and report false availability.

### 2. BE `check-exists` route

Derived when the entity has at least one autowirable unique group:

```
GET /api/v1/entities/<entity>/check-exists
  ?filters[0][field]=name&filters[0][op]==&filters[0][value]=abc
```

Update surface adds the standard uid exclusion:

```
filters[N][field]=uuid&filters[N][op]=!=&filters[N][value]=<current uuid>
```

Server validation rule:

1. parse the standard filters serialization;
2. collect equality filters (`op` canonicalized to `=`);
3. the equality field set must exactly match one autowirable unique group;
4. the only allowed extra filter is `<uid> != <uuid>`;
5. anything else → 400, fail closed.

Response:

```ts
{ available: boolean, existing_uuid?: string }
```

`existing_uuid` is included when the conflicting row can be selected cheaply; if the first slice implements exists-only and cannot return it without a second probe, the key stays absent — the contract allows absence.

### 3. FE resolver semantics

For a candidate field F participating in group G:

- F must be user-editable/triggering on the current surface;
- every other group member must resolve to a concrete non-empty value;
- resolution order:
  1. live `$form` value;
  2. update-mode `servedRecord` value for non-hidden members absent from the form model (managed/immutable/disabled/static cases);
  3. create-mode declared defaults only when concrete;
- `hidden` members are never consumed, even if the raw GET payload happens to carry them;
- incomplete group → no async check, no negative UX, no guessing;
- BE constraint remains the enforcement boundary.

This makes the user's amendment explicit: update forms can complete a group from already-present static values; create forms cannot invent managed/server-owned values.

### 4. Authored remote checks

`MetaColumn.remote_check?: string` is a closed registry key. Authored key wins over autowire for that field.

Initial registry keys:

| key | field | why authored |
|---|---|---|
| `organization.idp_code` | organization slug/name input | transform `idp_owner + "/" + idp_name → idp_code` |
| `user_profile.username` | username input | logical org+username mapping to `idp_code` plus Casdoor probe |
| `user_profile.email` | email input | business non-repeat check; email is not DB-unique |

The registry owns route + params. No `depends_on` parameter-shape encoding in meta.

### 5. UI surface

`useRemoteCheck` owns:

- debounce/minChars/cancellation/reset-on-clear;
- imperative `check(value)` for derived/slug autofill paths;
- states `idle | loading | valid | not-valid | api-error`.

TextInput-family `remoteCheck` renders the status glyph in the standard trailing slot left of clear. Async errors fold into the standard field-errors surface; no bespoke error divs.

## Proof plan (RED before implementation)

### Standard autowire proof — job trigger name

`job_trigger.name` is the clean real-world Tier-A case: direct editable unique column.

End-user assertions:

1. open job trigger create;
2. type an existing trigger name;
3. trailing status becomes not-valid and the standard field error appears;
4. submit is blocked or, if submit is attempted, BE still rejects — UX must already show the conflict;
5. type a fresh name;
6. status becomes valid and create succeeds.

### Authored proof — organization slug

1. open organization create;
2. enter a slug that already exists;
3. the slug-derived check fires programmatically (no synthetic input-event hack);
4. standard error appears;
5. fresh slug becomes valid.

### Authored proof — username

1. open users create;
2. enter an existing username in the selected org scope;
3. not-valid appears;
4. fresh username becomes valid.

### Update-proof

On an edit surface for a unique group with an immutable/static sibling:

- unchanged values do not produce a false conflict because current uid is excluded;
- changing the editable member to another row's combination is not-valid.

## Implementation order in TOC

1. Write RED specs in canonical locations.
2. core contract + docs.
3. DAL projection + unit tests.
4. SDK/BE derived route + route tests.
5. lint warning.
6. ui composable/input prop.
7. FE generic wiring + registry + migrate hand pages.
8. Run GREEN and real-stack proof.
9. Docs + ledger + commits/pushes in dependency order: core → dal → sdk → ui → be/us → fe → workspace.

## Non-goals

- No async validation inside zod/sync `checkFieldValue`.
- No invented `?field=value` query microformat.
- No autowire for predicates outside the mechanically reproducible vocabulary (complex SQL → authored `remote_check`).
- No use of hidden values in form logic.
- No weakening of BE uniqueness enforcement; async UX is advisory pre-check only.

## TIC conclusion

No open product questions remain. The implementation is transcription of the contract above. Planning complete. Awaiting approval.

---

## TOC ledger — sessione 2 (in corso)

### Doc receipts rispettati: spec RED prima dell'implementazione, GREEN in-session, commit per layer.

| Task | Stato | Evidenza |
|---|---|---|
| RED spec 1 — DAL uniques projection | ✅ RED→GREEN | `primebrick-dal-v3/test/column-constraints-uniques.test.ts` — 11/11 (RED iniziale 8 fail, poi GREEN) |
| RED spec 2 — SDK check-exists | ✅ RED→GREEN | `primebrick-v3-sdk/src/http/__tests__/entity-router-check-exists.test.ts` — 13/13; suite http completa 106/106 |
| RED spec 3 — E2E job_trigger | ⏳ da scrivere | va scritta PRIMA di toccare ui/fe |
| Core contract | ✅ commit | `MetaColumn.uniques` (derived) + `remote_check` (authored) — typecheck+build green |
| DAL projection | ✅ commit | `projectUniqueGroups` in column-constraints: solo/composite/equality-literal partition, hidden→drop group+lint warn, complex SQL→drop, aliveOnly:false su Deletable→drop, remote_check×uniques mutual exclusion throw; `checkExists` su EntityService+DomainService |
| SDK route | ✅ commit | `GET /check-exists` derivato (service.checkExists + meta uniques, perms list, prima di /:uuid); modulo `check-exists.ts` con deriveCheckExistsGroups+validateCheckExistsFilters |
| BE counterpart | ⏳ non iniziato | stessa derivazione su primebrick-be-v3 makeEntityRouter |
| UI useRemoteCheck + prop | ⏳ non iniziato | |
| FE wiring + registry + migrazione 2 pagine | ⏳ non iniziato | |
| Prova del 9 end-user | ⏳ | |

### Decisioni emerse in TOC (trascrittive, coerenti col piano)
- **bare+named sulla stessa colonna non esiste fisicamente**: `@Unique()` setta sempre `isUnique` ma il DDL skippa il solo-index se la colonna ha membership nominata. Il multi-key reale è multi-composite (es. service_registry code in due partizioni). Spec corretta di conseguenza.
- **aliveOnly:false esplicito su Deletable → gruppo escluso dalla proiezione**: la sonda nativa alive-by-default non può riprodurre un indice che include tombstones. Default true (la norma) resta autowire gratis.
- **servizio wire-shaped**: `exists()` dal parla DSL; aggiunto `checkExists(conditions)` che traduce via `translateFilterConditions` (stessa machinery delle list) — SDK non può importare dal-pg.
- **harness note**: la hit-test su check-exists richiede assenza del permesso `get`, altrimenti `/:uuid` inghiotte il segmento letterale.

## Session ledger — UI+FE slice CLOSED (GREEN)

- UI: `useRemoteCheck.svelte.ts` composable (generation-guarded debounce,
  idle/checking/available/taken/error) + `remoteCheck` prop on TextInput
  (trailing status icon inside trailing_ctas row). Commit ui `d2110fc`.
- FE: EntityFormSurface derived wiring — one probe per served uniques group
  vs `<base>/check-exists` (filters[i] wire), `uuid !=` exclusion in update,
  member values from form first / hydrated record for non-form members
  (update), taken verdict written into the form error channel
  (`app.common.validation.remote_check_taken` bare-key wire format), submit
  gated while pending/conflicted; drilling EntityFormField →
  FormFieldDispatcher → TextInput. Commit fe `e3033d7` + spec-finalize below.
- core fix `5e9ce05`: `uniques` readonly per served-meta deep-readonly contract.
- **SPEC GREEN in-session: `job-trigger-remote-check.spec.ts` 2/2 passed (24s)**
  — create: taken → `data-state=taken` + fs-error + submit disabled, fresh →
  available + error cleared. update: own value probes available (uid
  exclusion), other row's name → taken, back to own → cleared.
- DECISION (user-ratified): final submit-enablement NOT asserted here — the
  whole-form validity gate is owned by entity-form-submit-gating.spec.ts;
  this spec owns the remote-check verdict lifecycle (option B).
- INFRA DEBT surfaced (separate slice): a valid session cookie surviving in
  the persistent E2E profile for a teardown-destroyed actor hangs auto-login
  on "signing you in…" instead of falling back to the form; workaround:
  clear profile cookies. Also: vite dep-reoptimization after .vite purge
  wedges mid-run page loads — first run after a purge is noise.
- REMAINING for full plan closure: authored registry (org/username/email) +
  migration of the 2 hand-built create pages off async-validated-input.

## CLOSURE note (2026-11-28)

- Authored registry + 2 hand-built page migration → MOVED to
  `metadata-driven-page-system.md` inbox (user decision: deferred, belongs
  to the meta-driven BE adaptation after US closure).
- E2E zombie-session infra debt → separate plan
  `bugfix-e2e-profile-zombie-session-autologin.md` (not urgent).
- The derived autowire slice is otherwise CLOSED GREEN.
