# Bugfix — customer form field semantics, dict-ref translations, bulk CTA rule

## Status: 🟠 WIP — tasks 1-5 CLOSED GREEN+pushed; task 6 spun out (arch-ianaof-write-once-datetime-widget.md, RED confirmed); task 7 pending own plan. NOTE: tables at lines ~106/209 are point-in-time TIC artifacts — the table at the end of the design section + the CLOSED ledgers are the state of the world.
## Opened: 2026-11-28 — user-reported anomalies on the CRM customer surfaces + ELT bulk bar

## TIC evidence base (empirical, code-verified 2026-11-28)

### Points 1–3 — what the mystery fields ARE (customer entity, NOT user profile)

The user profile entity (`be-v3/src/modules/auth/user_profile_entity.ts`) has NONE
of these columns — they are all `crm` `customers` columns
(`us-v3/crm/src/domain/entities/customer_entity.ts`):

1. **`status_reason`** (nullable text) — free-text motivation paired to the
   `status` enum (ACTIVE/INACTIVE). Entity comment: bare, no lifecycle wiring —
   nothing ENFORCES writing it when status flips, nothing clears it on reactivation.
2. **"Fuso Onboarding" = `onboarding_time_zone`** (IANA tz id) — the capture-time
   zone paired with `onboarding_at` (`timestamptz` UTC) so the UI can format the
   onboarding instant in the creator's local zone incl. DST. Semantics: written
   once when onboarding is recorded — NOT a user-editing concern. In the form it
   renders as a plain TEXT input (type "text" in list-config.ts:33) — a free-text
   field for an IANA id is a UX bug by itself (the `iana.tzones` closed
   vocabulary exists for exactly this).
3. **"Lingua Preferita" = `preferred_locale`** (BCP-47, length 35) — the
   customer's preferred communication locale; rides the CRM event customer
   snapshot so rule payload-maps resolve `languageIso` for localizable callables
   (e.g. send the email in the customer's language). In the form: plain TEXT
   input — same UX bug class (should be a BCP-47/locale picker, not free text).

**Open design question (user decides):** do these belong in the create/update
form AT ALL as editable? Proposed direction:
- `status_reason` — keep editable but semantically bound to status=INACTIVE
  (depends_on cascade: disabled/cleared when ACTIVE? — decision needed);
- `onboarding_at`/`onboarding_time_zone` — system-captured facts: should be
  form-excluded or readonly/managed (decision needed);
- `preferred_locale` — editable, but control upgrade: locale vocabulary picker.

### Points 4–5 — dict-ref combos render RAW label_key (THE BUG)

**Contract** (`us-v3/crm/src/modules/customer_types/customer_type.meta.ts` header):
`display_field: "label_key"` — *"ref-combos resolve row labels through i18n:
the cell value is the key, the renderer translates it (the ref-option label
resolution contract)"*. Same shape on `qualification` and every dict entity.

**Implementation violates the contract** —
`fe-v3/src/lib/entity-form/use-entity-ref-options.svelte.ts` (~line 104-116):
the option label is `scalarKeyString(row[meta.display_field])` — the RAW key
string, never passed through `$t`. `ensureSelectedLabels` (the
edit-form prefill path, line ~224) inherits the same gap. So the combo shows
`crm.entities.customer_type.rows.private` verbatim in CREATE and DETAIL forms.
The user confirms the translations EXIST (dict list pages render translated —
their cell renderer does apply `$t`, and the FE dictionaries carry the module
keys), so this is purely the ref-option pipeline missing the translation pass.

**Leverage:** the fix is central — every dict-backed ref combo across CRM is
affected (customer_type, qualification, marketing_qualification,
company_dimension, account_kind, legal_form, contact_type, consent_type,
customer_link_type, local_address_type, …). One fix site, systemic payoff.

**Healing direction:** translate at the composable boundary — when the resolved
display value looks up as a key present in the dictionaries, render `$t(key)`;
fall back to the raw value when it is NOT a key (non-dict ref targets display
plain values — e.g. customer refs display `display_name`). Guard: never
translate blindly — a non-key value must render verbatim (user-entered data
legitimately contains dots; i18n-miss returns the key itself, which is exactly
the bug shape, so presence-check not echo-check).

### Point 6 — company_dimension disabled: CONFIRMED BY-DESIGN cascade

`list-config.ts:41-53` — `company_dimension_uuid` carries
`depends_on: { field: "customer_type_uuid", disabled_when: { prop: "code", equals: "private" } }`:
a private person has no company dimension — the field disables when the PICKED
customer_type ROW's `code` is `private` (uuid values are env-specific data —
hence the prop-based gate, per the authored comment). Nothing broken; the user
asked because the form gives NO hint WHY it is disabled — the discoverability
gap is the fixable part (tooltip/hint on cascade-disabled fields? — decision).

### Point 7 — bulk CTA activation rule is incoherent BY CODE

`fe-v3/.../toolbar/BulkActionsToolbar.svelte` hardcodes per-action thresholds:

| CTA | disabled rule | activates at |
|---|---|---|
| export/export_html | `< 1 \|\| > 100 \|\| hasDeletedSelected` | 1+ |
| edit | `< 1 \|\| > 100 \|\| hasDeletedSelected` | 1+ |
| **duplicate** | **`length < 2`** | **2+ ← THE OUTLIER** |
| delete | `< 1 \|\| hasDeletedSelected` | 1+ |
| restore | `!allSelectedDeleted` | all-deleted only |
| custom actions | `requires_selection !== false && length === 0` | 1+ (or 0+ when mass-op) |

So the user's observation is literal truth: duplicate activates at 2+, the rest
at 1+. No documented rule justifies the divergence — single-row duplication is
a perfectly meaningful batch-of-one operation (the row action exists too, but
that is not a reason to forbid bulk-of-one).

**Proposed single rule (user ratifies):** every selection-driven bulk CTA
activates at **1+ selected**, per-action semantic guards stay (caps, deleted-state
consistency, `requires_selection:false` for mass ops). If the product wants
minimum-2 for specific actions it must be an AUTHORED per-action contract
(`min_selection` on the action meta), never a hardcoded divergence.

## Task table

| # | Task | Status |
|---|---|---|
| 1 | User decisions: form-editability of status_reason/onboarding_*/preferred_locale; duplicate rule; cascade-disabled discoverability | ⏳ awaiting user |
| 2 | RED spec: dict-ref combo renders translated labels in create+detail form (customer_type/qualification) | pending |
| 3 | Fix `use-entity-ref-options` label resolution (+`ensureSelectedLabels`) — translate-when-key | pending |
| 4 | Control upgrades decided at task 1 (locale picker, tz picker, status_reason cascade) | pending |
| 5 | Single bulk-selection rule implementation + spec | pending |
| 6 | GREEN runs + prova del 9 browser | pending |
| 7 | Ledger + commits/pushes | pending |

## Doc receipts

- `fe-v3/docs/ai/e2e-browser-session.md` — headed runs, 5s budget, ::1 probe, final-specs-only
- `fe-v3/docs/ai/dev-server.md` — dev-stack detached lifecycle
- `us-v3/crm/src/modules/customer_types/customer_type.meta.ts` header — the ref-option translation contract
- `fe-v3/docs/ai/copy-tone-of-voice.md` — user-facing copy rules (for any new hint/tooltip)

## TIC-2 — deep usage analysis + user decisions (2026-11-28, user-ratified)

### status / status_reason — usage evidence

- `status` IS user-commanded: writable in create/update DTO (`CustomerStatusSchema.default("ACTIVE")`),
  dedicated list filter shortcut `?status=ACTIVE`. NOT a process-computed field.
- `status_reason`: free text, optional, rides the event snapshot
  (`events-declaration.ts:85`), **no logic consumes it** — no enumeration, no
  process read, pure annotation today.
- USER DECISION: since status is user/commanded, the reason is MEANINGFUL —
  but reasons must be ENUMERATED badges, a per-status subset (2-level graph:
  status INACTIVE → operator picks one of the plausible inactive-reasons).
  Free text is underengineered vs this model. DESIGN EVOLUTION: a reasons
  vocabulary keyed per status value + badge control + cascade on status.
  Scope decision (build now vs defer to own slice) — OPEN for user.

### onboarding_at + onboarding_time_zone — the journal (user asked)

- **When populated**: operator-entered, at customer create OR later edit —
  the acquisition/signup instant, often BACKDATED. Verified: DTO-writable in
  both create and update, pair-constrained "both or neither"
  (`dto.ts` superRefine). NO process writes them — purely manual data today.
- **When updated**: only manual correction/backfill. Never system-touched.
- **What the user does with it**: records/corrects/backfills the moment the
  customer was onboarded; the tz interprets that instant in local civil time
  incl. DST (the list cell already renders `onboarding_at` with a
  `datetime_iana_toggle` reading `onboarding_time_zone` — list-config.ts:29).
- **The immutability special case the user hinted at — RECOGNIZED**: onboarding
  is a HISTORICAL FACT — the moment of becoming a customer never moves in time.
  Edits after first write are error-correction only, never business change.
  Today's `immutable` lifecycle (create-set, frozen after) is TOO STRICT: it
  blocks legitimate backfill when the datum was unknown at creation. The
  special case is **immutable-after-first-write** — settable while empty,
  frozen once set. NEW lifecycle variant candidate (user ratifies).
- **Validation today accepts garbage**: `onboarding_time_zone` is z.string()
  min2/max100 — `"asdfgh"` passes. No IANA vocabulary check anywhere.
- **Correct widget**: datetime picker for `onboarding_at`; for the tz the
  closed vocabulary ALREADY EXISTS in the dispatcher —
  `options_source:"iana.tzones"` (pinned browser zone → UTC → UI-locale zones
  → sorted rest). The autowire miss is ONLY the meta not declaring it.

### preferred_locale — the autowire mega-error (user's diagnosis CONFIRMED + sharpened)

- **What links the field to translations in the entity class today: NOTHING.**
  Bare `varchar(35)` + BCP-47 regex in the DTO. No ref, no vocabulary binding.
- The user's invariant holds: a field semantically referencing an enumerated
  vocabulary MUST declare the binding, and a REF must always autowire a combo
  (N-1 here). Because nothing declares it, the dispatcher falls back to text
  input — the first error. The vocabulary target is the platform's
  translations-capability languages — today concretely `UI_LANGS`
  (en-GB/en-US/it-IT/fr-FR/es-ES/de-DE/pt-PT, `fe-v3/src/lib/i18n/languages.ts:5`),
  the languages content can actually be localized into.
- **The mechanism already exists**: the dispatcher supports closed-vocabulary
  `options_source` (`iana.tzones`, `system.roles`, `census.*`). The correct
  fix is a NEW `options_source` vocabulary (e.g. `system.locales`) sourced
  from the supported-languages contract — combo autowires, closed-valid by
  construction, no free text. Same pattern fixes `onboarding_time_zone` with
  the EXISTING `iana.tzones` source. USER DECISION: ratified — fix at the
  meta/vocabulary-binding level, never a per-page widget override.

### Points 4-5 — solution design (dict-ref translation)

In `use-entity-ref-options.svelte.ts` (+`ensureSelectedLabels`): when the
resolved display value is a translation key PRESENT in the dictionaries,
render `$t(key)`; otherwise the raw value verbatim. PRESENCE-check, never
echo-check (i18n-miss echoes the key — which is the bug shape itself).
TOC must first find whether the list-cell renderer already owns a canonical
`translateMaybeKey` helper and reuse it — ONE translation boundary.

### Point 6 — depends_on cascade hint (user: NOT optional — ARCH AWARENESS)

For every field gated by `depends_on`: autowired, autogenerated,
dynamic-translated hint — interpolated "Depends on the value selected in
{parent field}" (parent label resolved through the column map + translated).
Rendered when the field is cascade-disabled. New translation key with
interpolation param. Applies to ALL depends_on surfaces, not just customer.

### Point 7 — single bulk rule RATIFIED

All selection-driven bulk CTAs activate at **1+** selected. Duplicate loses
the `< 2` hardcode. Semantic guards stay (caps, deleted-state consistency,
`requires_selection:false` mass ops). No `min_selection` authored contract
for now — simplify.

### Updated task table

| # | Task | Status |
|---|---|---|
| 1 | RED spec: dict-ref combo translated labels in create+detail (customer_type/qualification) | next |
| 2 | Fix `use-entity-ref-options` translation boundary (+prefill path) | pending |
| 3 | Meta wiring: `preferred_locale` → new `system.locales` options_source; `onboarding_time_zone` → `iana.tzones` | pending |
| 4 | depends_on cascade hint — interpolated dynamic translation, all surfaces | pending |
| 5 | Bulk duplicate rule → 1+ (+spec) | pending |
| 6 | User decisions OPEN: (a) immutable-after-first-write lifecycle for onboarding pair; (b) status_reason enumerated-badge graph — build now vs defer | awaiting user |
| 7 | GREEN + prova del 9 + ledger + commits | pending |

## TIC-3 — translations-combo archaeology + arch decisions (2026-11-28)

### The lang-combo mystery RESOLVED (user: "lo abbiamo fatto mille volte… qualcosa non torna")

- `format: "lang"` EXISTS in the core MetaColumn format union
  (`core/entity-meta.ts:285`) — but is a **DEAD LETTER**: zero implementation
  hits in the FE dispatcher widget chain AND in validation. Declared, never built.
- The locale combo the user remembers EXISTS but exactly where the authorship
  is: inside the **payload-map editor's options resolver** —
  `values_source:"locales"` (FormFieldDispatcher.svelte ~line 845-885):
  UI_LANGS + autonym labels (`Intl.DisplayNames`) + flag icons. Consumed
  authored-only for `languageIso` in JH payload-maps and config-entry flows.
  NEVER lifted to a first-class column widget — hence every usage is authored.
- THE ARCH FIX (user-ratified direction): implement `format:"lang"` end-to-end —
  validation (BCP-47 shape + membership in the supported-languages vocabulary)
  + first-class dispatcher control (the flag combo lifted out of the
  payload-map resolver). `preferred_locale` meta then declares `format:"lang"`
  and the autowire chain closes. NO `system.locales` options_source needed —
  the format IS the binding, one vocab source of truth (UI_LANGS).

### DECISION — onboarding pair: `@iana`-style class binding + write-once lifecycle

User-ratified architecture:
- NEW entity-class binding (decorator or equivalent) declaring the IANA column
  a DEPENDENT of the instant column — e.g. `@IanaOf("onboarding_at")` on
  `onboarding_time_zone`. Verify in TOC whether any similar pair-binding exists
  (probably none — the list-cell `datetime_iana_toggle` is meta-AUTHORED today,
  list-config.ts:29 — it must become autowired FROM the class binding).
- META DERIVATION: the pair is coordinated by ONE widget — the datetime wheel
  picker — which must be able to RETURN the IANA of the picked time (E2E
  required for this capability). In forms there is NEVER a separate IANA combo.
- LIST: at+iana renders as the special toggle column (today hardcoded-authored,
  becomes autowired); the IANA column is by default NOT visible but toggleable.
- LIFECYCLE: **write-once** — settable while empty, frozen once set (user asked
  if the name fits: YES — crisp, industry-standard vocabulary, matches the
  contract exactly). Verify in TOC how this composes with the existing
  `immutable` lifecycle (immutable = create-only; write-once = until-set).

### DECISION — status_reason: DROP COLUMN + the generalized `@reason` architecture

- Evidence: zero logic consumes it → **DROP the column** (with its DDL patch).
- The concept generalizes into ARCH (user-designed, ratified):
  - `@reason`-style class binding attachable to ANY column — auto-derives a
    `{source_field}_reason` TEXT column, badge-treated in meta, bound to a
    2-level enumerator graph.
  - Graph semantics: L1 = the source field's own value partition (e.g. for
    `deleted_at`: NULL | DATE). A branch may have NO sub-reasons (then the
    reason writes NULL / is not asked) or an L2 enumerator vocabulary answering
    the branch question ("why are you deleting the customer?").
  - REAL FIRST USE CASE — soft-delete reason on `deleted_at`: deleting a
    customer must ask the reason. USER DESIGN QUESTION answered below.
  - DIALOG MERGE — user asked: avoid two dialogs for predictable vertical
    actions? **ANSWER: yes, merge** — any action whose write touches a
    @reason-bound field embeds the reason step INSIDE its own confirm dialog:
    one dialog, confirm copy + required reason combobox (L2 vocabulary of the
    branch the action leads into). The delete confirm becomes
    "sure? + why?" atomically. The dialog architecture already owns
    confirm-with-input shapes (action-chrome plan family) — verify reuse in TOC.
  - SCOPE NOTE: this is a multi-repo architecture feature of its own — it gets
    its own plan file when started; here it is only REGISTERED as the reason
    for dropping the column without losing the concept.

### Updated task table (implementation order)

| # | Task | Status |
|---|---|---|
| 1 | RED spec: dict-ref combo translated labels (create+detail) | ✅ done — task 1/1b/1c ledgers |
| 2 | Fix `use-entity-ref-options` translation boundary | ✅ done |
| 3 | `format:"lang"` end-to-end (validation + first-class control lifted from payload-map resolver) + `preferred_locale` meta declares it — E2E | ✅ done — task 2/2b ledgers |
| 4 | depends_on cascade hint (interpolated, all surfaces) | ✅ done — task 3 ledger |
| 5 | Bulk duplicate → 1+ (+spec) | ✅ done — task 4 ledger |
| 6 | `@IanaOf` class binding + meta autowire (widget iana-return capability, form single-widget, list toggle autowired, write-once lifecycle) — own slice, E2E | ⏳ spun out — arch-ianaof-write-once-datetime-widget.md (RED confirmed) |
| 7 | DROP `status_reason` column (+DDL patch); register `@reason` arch as separate plan | ✅ done | 2026-11-30 | drop complete; @reason arch stays REGISTERED here — own plan file when started |
| 8 | GREEN + prova del 9 + ledger + commits | pending |

## TIC-4 — precision corrections on user evidence (2026-11-28)

### The i18n_key widget EXISTS and is autowired — NO DRY violation (user screenshots)

The screenshots show the `format:"i18n_key"` control: config-entry create
("Traduzione nome/descrizione" key combos with resolved-translation rows) and
the sequences sheet name field — a FIRST-CLASS autowired dispatcher control
(languages CTA, suggestion, pending badge — FormFieldDispatcher i18n_key
machinery). That work is real and untouched by this analysis.

**The two formats are DIFFERENT domains — precision correction:**
- `format:"i18n_key"` — the VALUE is a translation KEY (pointer into the
  dictionaries, e.g. `system.settings.config.auth.x.description`). EXISTS,
  autowired, first-class.
- `format:"lang"` — the VALUE is a language TAG itself (`it-IT`, `en-US`) —
  the customer's preferred locale is not a key pointing at a translation, it
  IS a language tag as business data. THIS is the dead letter: no first-class
  control, no validation; the only implementation lives inside the
  payload-map editor (`values_source:"locales"` — flags + autonyms) consumed
  authored-only. No overlap, no duplication: the fix LIFTS that locales
  vocabulary into the first-class `format:"lang"` control — one vocabulary,
  one control, DRY preserved.

### DECISION — `@reason` in-form rendering: cascade-required inline, no dialog (user question 3)

Two write contexts, one contract, two renderings:
- **ACTION writes** (delete, bulk ops — no form context): the reason step is
  embedded in the action's own confirm dialog (single dialog, ratified).
- **FORM writes** (detail/edit): NO dialog at all — the reason field becomes
  a CASCADE-REQUIRED form field inline: when the source field's value enters
  a branch carrying sub-reasons, `{source}_reason` enables+requires itself
  via the same depends_on machinery; validation blocks submit until filled.
  The "question" copy is the field's label/hint — interpolated per branch.
  Nothing to "attach" a dialog to: the form IS the interrogation surface.

### Ratifications recorded

- write-once: confirmed name + semantics
- `@IanaOf`: confirmed design (single datetime widget returns the iana;
  no iana combo in forms; list toggle autowired; iana col hidden-but-toggleable)

## TIC-5 — final design ratifications (2026-11-28) — design phase CLOSED

### DECISION — language picker: ONE canonical component, DRY across both contexts (user-ratified)

The payload-map locales combo (screenshot evidence: job-trigger create,
`languageIso` mapping — flags + autonym labels) becomes **the** canonical
language-picker component:
- LIFTED out of the payload-map editor resolver into a first-class control —
  single implementation, single vocabulary source (UI_LANGS + Intl.DisplayNames
  + flagCodeForBcp47).
- Consumed by BOTH contexts: (a) the autowired `format:"lang"` form control
  (MetaColumn format drives it — entity-metadata.mdx:237 contract), and
  (b) the payload-map editor `values_source:"locales"` resolver — which keeps
  its mapping chrome but renders options through the SAME component/vocabulary.
- Never two implementations again — the payload-map inline option-building
  code is replaced by consumption of the canonical control.

### DECISION — `@reason` in-form rendering: cascade-required inline — RATIFIED

### Design closure summary — all questions answered

| Item | Decision |
|---|---|
| dict-ref translation boundary | presence-check in one canonical point (TIC-1) |
| preferred_locale | `format:"lang"` end-to-end — canonical language picker, DRY both contexts |
| onboarding pair | `@IanaOf` class binding, single datetime-widget returns iana, write-once lifecycle, list toggle autowired, iana col hidden-but-toggleable |
| status_reason | DROP column; `@reason` architecture as separate plan (2-level graph, action-dialog merge, in-form cascade-required) |
| depends_on hint | autowired+interpolated, arch awareness, mandatory |
| bulk duplicate | min 1+ like all selection CTA |

Execution order (tasks 1-5 are the immediate slice; 6-7 are arch slices):

1. RED spec: dict-ref combo translated labels → fix translation boundary
2. `format:"lang"` end-to-end + payload-map DRY lift + preferred_locale meta
3. depends_on hint autowire
4. bulk duplicate 1+
5. (arch slice) `@IanaOf` + write-once — own sub-plan candidate
6. (arch slice) DROP status_reason + register `@reason` plan

## TOC-1 — doc receipts task 1: dict-ref translation boundary (2026-11-28)

| Receipt | Contract |
|---|---|
| `crm/src/modules/customer_types/customer_type.meta.ts:6-8` | "**ref-combos resolve row labels through i18n: the cell value is the key, the renderer translates it** (the ref-option label resolution contract)" — THE authored contract the implementation violates |
| `fe-v3/docs/dev-guide/entity-metadata.mdx:80` | `display_field` — "the primary display column key — sticky identity column, **combobox labels**" |
| `fe-v3/docs/dev-guide/entity-metadata.mdx:242` | i18n_key anatomy: "List cells render the resolved-translation badge (icon + `$t`, raw-key tooltip)" — the translation boundary precedent for key-shaped cell values |
| `fe-v3/src/lib/i18n/index.ts:80-91` | `t` implementation: `$dict[key] ?? key` — **a miss echoes the key verbatim**; therefore presence-check (`key in dict`) is the only truthful test, never echo-equality |
| `fe-v3/src/lib/i18n/index.ts:57-72` | `dict` — merged flat store (static EN floor → fetched en-GB → current lang), reactive: translation derivations react to language switches |
| `fe-v3/src/lib/components/entity-list-table/table/TableCell.svelte:109-110` | existing echo-check usage `translated !== lk` — works for fallback-or-not but is the fragile form the user banned; the canonical helper replaces it at the ONE boundary |

**Verification: NO presence-check helper exists** (`hasKey`/`translationExists` — zero hits in `src/lib/i18n/`). TOC answer: create `translateMaybeKey(dict, value)` as the ONE canonical boundary — presence-check via `key in dict`, verbatim passthrough otherwise — consumed by the ref-options composable (the single point both form-combos AND filter-combos share), derived reactively so language switches re-translate loaded options.

## TOC-1 — RED spec contract (before implementation)

End-user result encoded: on the customer CREATE form, opening the "Tipi Cliente"
combo shows TRANSLATED row labels (never raw `crm.entities.customer_type.rows.*`
keys); selecting one and reopening the DETAIL form shows the translated label in
the prefilled combo — same for QUALIFICA. Non-key display values (company
dimension names etc.) render verbatim.

## TASK 1 — CLOSED GREEN (2026-11-28): dict-ref translation boundary

### Evidence chain
- **RED** (before implementation): 4 combo options rendered raw
  `crm.entities.customer_type.rows.*` key text — exact contract point,
  spec mechanics healthy.
- **GREEN in-session**: `crm-ref-combo-translation.spec.ts` **1 passed
  (14.7s)** — create: type+qualification combos translated, zero raw keys,
  selection works; detail (record sheet): prefill translated.
- **Prova del 9**: the spec IS the end-user evidence — real browser on the
  detached dev stack, real `/list` HTTP, real DB row created+asserted+cleaned.
- **Regression net**: `elt-combo-filter-badges` **4/4 passed** — the filter
  surface shares the same composable; `svelte-check` 0/0; eslint 0.

### Implementation (fe commit)
- NEW `src/lib/i18n/translate-maybe-key.ts` — the ONE canonical boundary:
  presence-check `Object.hasOwn(dict, value)`, verbatim passthrough otherwise
  (never echo-equality — `t` echoes keys on miss, i18n/index.ts:87).
- `use-entity-ref-options.svelte.ts` — raw labels in state; public
  `state.options` derived through `translateMaybeKey` via `fromStore(dict)`
  (the useCensusSubjectOptions reactivity pattern — language switches
  re-translate loaded labels without refetch).

### Architecture discovery recorded (affects crm-migration-completion)
- **CRM customers have NO `kind:"detail"` route** — `derive-entity-nav.ts`
  emits ONLY list+create routes; detail routes exist authored per-module
  (job-handler, emailsender). The end-user customer detail surface is the
  `entity.record` sheet via row double-click (EntityTablePage governed
  fallback). The user's "DETAIL form" = the sheet — same EntityFormSurface,
  same contract, verified there.

### Known limitation registered (NOT this slice — candidate follow-up)
- Server-side `/list` search matches the STORED `label_key` text, not the
  translated label: typing "privat" in the combo won't match server-side
  rows whose keys read `crm.entities...rows.private`. Rendering is fixed;
  search-in-vocabulary semantics need a product decision (translated-label
  search is a cross-language JOIN problem — no trivial answer).

### Spec correction documented
- The RED spec initially navigated to `/crm/customers/<uuid>` — 403 because
  the route legitimately does NOT exist (access-guard denies unknown pages
  and access-filtered pages indistinguishably — access-guard.ts:8-13).
  Corrected to the truthful end-user surface (sheet via dblclick) — same
  contract, no plan deviation.

## TASK 1b — popover search regression (user-ratified 2026-11-28: "non è un change, è una regressione")

User verdict: popover search MUST match both the raw stored label AND the
visible translation — it always worked (keys matched text directly when
labels were raw) and task 1 broke the key-text direction.

### Doc receipts

| Receipt | Contract |
|---|---|
| `ui/src/lib/components/combo-select/combo-select.svelte:165-168` | `getSearchKeywords` — "extra search terms for an option, used both by ComboSelect's own filter and bits-ui keywords — lets users search by fields NOT present in value/label" — the canonical mechanism, already designed |
| `combo-select.svelte:610-616` | `optMatchesTerm` — matches label + value + keywords, case-insensitive substring |
| `combo-select.svelte:631-649` | the client filter is ALWAYS live over loaded options — the server fetch is additive precision, not the filtering itself |
| `use-entity-ref-options.svelte.ts` docstring | server search refetches and REPLACES options — exact for stored text, blind to translations |

### Regression mechanics (evidence-derived)

- BEFORE task 1: label = raw key — typing key text matched, appeared to work.
- AFTER task 1: label translated — typing key text: server returns rows but
  client filter hides them (translation doesn't contain key text). BROKEN.
- Typing translation-only text (it "Azienda" vs key `company`, zero overlap):
  server finds nothing in keys → REPLACES options with empty — broken in
  BOTH directions, before and after. Live DB evidence: types are
  private/company/pa/charity; it-IT Privato/Azienda/Pubblica
  Amministrazione/Ente benefico.

### RED contract addition (spec extension, before implementation)

In the create-form type combo popover search:
1. typing `crm.entities` (raw key prefix, in NO translation of any language)
   must keep ALL type options visible — key-text direction;
2. typing `pub` (in both it/en PA translations — "Pubblica"/"Public" — and in
   NO key) must keep the PA option visible — translation direction.
Both language-independent by construction.

### Implementation design (TOC'd)

- the derived translation layer attaches `_keywords: [rawLabel]` when the
  translation differs — client filter union covers key text;
- when the FULL vocabulary is already client-side (unfiltered first fetch
  covering total — always true for dict entities), the server refetch on
  search is SKIPPED: replacing an exact complete set with key-matched
  subsets can only destroy translation matches. Large vocabularies keep
  server search (translation-blindness acceptable — they're not dict-keyed);
- dispatcher wires `getSearchKeywords` reading `_keywords`.

## TASK 1b — CLOSED GREEN (2026-11-28): popover search union semantics

### Evidence chain
- **RED**: typing `crm.entities` in the popover hid every option — the
  key-text direction broken exactly as analyzed (spec stopped at first
  failure; direction 2 covered by the same implementation).
- **GREEN in-session**: `crm-ref-combo-translation` **1 passed (13.5s)** —
  both directions: key text `crm.entities` keeps all type options;
  translation-only text `pub` (Pubblica/Public — in NO key) keeps the PA
  option; plus the whole task-1 contract still green.
- **Regression net**: `elt-combo-filter-badges` **4/4 passed**;
  svelte-check 0/0; eslint 0 on all touched files.

### Implementation (fe commit)
- `use-entity-ref-options`: derived translation layer attaches
  `_keywords: [rawLabel]` when translation differs — client filter union
  covers both what the user SEES and what the wire STORES;
  `vocabularyComplete` tracking — when the unfiltered vocabulary is fully
  client-side (always for dict entities), the translation-blind server
  refetch is SKIPPED (it could only destroy exact matches); reset on entity
  boot and scope-filter signature change.
- `FormFieldDispatcher`: `getSearchKeywords` wired for `entity_ref` combos —
  the first consumer of the canonical ComboSelect mechanism (designed in ui,
  never wired before).

### Design boundary recorded
- Vocabularies LARGER than one page keep server search: translation-
  blindness there is accepted (large vocabularies are operationally never
  dict-keyed — dict rows are small by nature). A server-side translation-
  aware search remains a theoretical cross-service concern, not needed by
  any real entity today.

## TIC-6 — specialized-combobox census: the raw+translation union-search standard (2026-11-28)

User question: specialized combos should ALWAYS search by both the raw value
AND its translation — "doveva già essere così per tutti come standard, ti torna?"

**Verdict: YES — the standard IS the de-facto architecture and holds almost
everywhere by construction. entity_ref was the ONLY violator (fixed in 1b).**

### The census

| Combo | raw | display | union search | mechanism |
|---|---|---|---|---|
| `i18n_key` / `_filter` | the KEY itself (`valueField="key"`) | translation via `isLabelTranslated` | ✓ INHERENT | value=key, label=translation — `optMatchesTerm` tests both (dispatcher:1129-1137, ui combo-select:610-616) |
| `census.emits`/`callables` | the subject (`events.crm.customer.>`) IS the value | translated `label_key` in composable | ✓ INHERENT | value=subject raw, label=translation (use-census-subject-options:75-88) |
| `system.roles` | `idp_role` machine name IS the value | translation via `isLabelTranslated` on `label_key` | ✓ INHERENT | the meaningful raw IS idp_role; the label_key text itself is an implementation detail (dispatcher:1199-1202) |
| badge enums (status) | the enum wire value (ACTIVE) IS the value | `$t(label_key)` in dispatcher | ✓ INHERENT | value=raw enum, label=translation (dispatcher:415-422) |
| `locales` (payload-map) | the BCP-47 tag IS the value | autonym label | ✓ INHERENT | no translation layer — autonym IS canonical |
| `iana.tzones` / `audit.actors` / sequences | untranslated vocabularies | — | n/a | no raw/translation pair exists |
| **`entity_ref`** | uuid value — NOT meaningful text | translated `label_key` (maybe-key domain) | ✗ **WAS THE VIOLATOR** | fixed in 1b — `_keywords` carries raw label_key |

### Architectural principles surfaced

1. **Union-inherent construction**: when the meaningful raw IS the option
   value, `optMatchesTerm` (label+value+keywords) satisfies the standard for
   free. The violation was unique to entity_ref because its value is a uuid —
   the meaningful raw lived in the LABEL, displaced by its translation.
2. **Two translation points coexist, both correct in their domain**:
   - `isLabelTranslated` component-internal (ui combo-select:411-422, host `t`
     via bridges.js `getT`) — for ALWAYS-key labels (roles, i18n_key): miss
     echoes the key, accepted dev-feedback degradation;
   - `translateMaybeKey` presence-check — for MAYBE-key labels (entity_ref):
     a non-key display value must NEVER be touched even when it collides
     with an existing key.
3. **DOCUMENTATION GAP** — the union-search standard is emergent, nowhere
   written. Proposal (not written — doctrine): entity-metadata.mdx should
   carry the contract — "specialized comboboxes search the union of the raw
   stored value and its visible translation; when the raw is not the option
   value it rides as `_keywords`".

### Consequence for the plan

NO further systemic work needed on search semantics — the standard holds.
Task 2 (format:"lang") proceeds as planned.

## TIC-7 — making union-search WIRED AND STANDARD, not emergent (2026-11-28)

User directive: the union search must be structural for ALL specialized
combos — "se non mi fai capire questo non si va avanti". TIC phase.

### Doc receipts

| Receipt | Finding |
|---|---|
| `fe-v3/docs/dev-guide/ui-components.mdx:31-60` | `isLabelTranslated` documented as "treat labels as i18n keys" — **NOTHING about search semantics**: the union standard is written NOWHERE |
| `ui-components.mdx` same table | `getSearchKeywords` — "extra search terms" — the only documented matching extension |
| `ui/.../combo-select.svelte:610-616` | `optMatchesTerm` tests normalized label + value + keywords — the normalized label is ALREADY the translation; the raw key in `raw[labelField]` is NEVER tested |
| `fe-v3/docs/ai/workflow.md` (re-read this turn) | enforcement-over-verification doctrine: behavior enforced at construction, never by discipline |

### The structural problem — evidence

The union holds today only by ACCIDENT OF CONSTRUCTION (the raw happens to
be the option value in 5 of 6 cases). Nothing enforces it:

1. `isLabelTranslated` consumers (roles): the raw KEY text is not matched —
   typing `system.roles.*` finds nothing (idp_role IS matched, so the
   user-visible impact is marginal — but strictly the standard is violated);
2. upstream translators (census composables, badge dispatcher, entity_ref):
   the component receives already-translated labels and CANNOT know the raw
   — union depends entirely on consumer discipline (`_keywords`). The next
   specialized combo can silently break it exactly like entity_ref did;
3. the documentation never states the contract — a consumer reading the
   docs learns nothing about the obligation.

### THE FORK — user decision required

**Option A — minimal wiring**: `optMatchesTerm` inside ComboSelect also tests
the RAW `labelField` text when `isLabelTranslated` (one canonical point,
automatic for every present and future isLabelTranslated consumer) +
documented `_keywords` obligation for upstream translators + the union
contract written into ui-components.mdx/entity-metadata.mdx.
Cheap, small blast radius. Residual weakness: upstream translation remains
discipline-based (entity_ref/census/badges already comply today).

**Option B — total unification**: ALL translation moves INTO the component —
composables/dispatcher stop translating upstream and pass raw texts + mode
flags. The component becomes the ONLY translation point: it always knows
both forms, union search becomes STRUCTURAL — impossible to violate by
construction. Requires: bridge extension (presence-check maybeTranslate for
the entity_ref maybe-key domain), a `sortByLabel` component capability
(census composables sort by translated label today — use-census-subject-
options:69), refactor of census composables + badge dispatcher + entity_ref
composable + roles/i18n wiring semantics. Multi-file ui+fe change — but the
standard becomes unenforcable-proof.

Honest trade-off: A leaves two translation points (discipline gap for
upstream); B is architecturally pure but touches every specialized combo
and needs new component capabilities (presence-mode, sorting).

## TASK 1c — isLabelTranslated raw-key union inside ComboSelect (user-ratified option A, 2026-11-28)

### Doc receipts

| Receipt | Contract |
|---|---|
| `ui/.../combo-select.svelte:610-616` | `optMatchesTerm` — tests normalized label + value + keywords ONLY; the raw `labelField` text is never consulted |
| `ui/.../combo-select.svelte:411-422` | `resolveLabel` — when `isLabelTranslated` the normalized label IS the translation; the raw key survives only in `raw[labelField]` |
| `fe-v3/docs/dev-guide/ui-components.mdx:47` | `isLabelTranslated` — "treat labels as i18n keys" — search semantics undocumented (gap to close in the same commit) |
| `workflow.md` re-read | enforcement over verification — the fix lands INSIDE the component: automatic for every consumer, zero discipline |

### RED contract

End-user surface: `/system/settings/users/create` roles picker (the canonical
`isLabelTranslated` consumer — valueField=idp_role, labelField=label_key).
Live DB evidence: `test-role` carries `label_key: system.roles.test_role` —
zero textual overlap with the value `test-role`. Typing `system.roles` in
the popover search must keep the test-role option visible — raw-key
direction of the union, impossible today.

## TASK 1c — CLOSED GREEN (2026-11-28): isLabelTranslated union enforcement

### Evidence chain
- **RED**: typing `system.roles` in the users/create roles popover — ZERO
  options (the raw key text matched nothing; spec mechanics healthy).
- **GREEN in-session**: `combo-union-search.spec.ts` **1 passed (11.0s)** —
  raw-key direction keeps matching roles visible; translation-direction
  control evidence green.
- **Regression net**: `elt-combo-filter-badges` **4/4**, `crm-ref-combo-translation`
  **1 passed** — the shared-component change breaks no consumer;
  ui svelte-check 0/0 + build; fe eslint 0.
- **Prova del 9**: real browser, real roles vocabulary from
  `/system/roles/active`, live DB-backed label_keys.
- Infra note: two zombie-profile recurrences handled with the documented
  workaround (bugfix-e2e-profile-zombie-session-autologin.md) — the
  deferred root-fix plan remains valid.

### Implementation
- **ui** — `resolveRawLabel` + `optMatchesTerm` union enforcement: when
  `isLabelTranslated` displaces the raw key with the translation, the raw
  text matches automatically — in-component, zero consumer wiring,
  impossible to violate for every present and future consumer.
- **fe** — `combo-union-search.spec.ts` (the contract spec) +
  ui-components.mdx: the union contract is now WRITTEN — including the
  `_keywords` obligation for upstream-translating composables.

### TASK 1 family fully closed
1+1b+1c: dict-ref translation boundary, popover union search for ref
combos, isLabelTranslated in-component enforcement, doc contract written.

## TASK 2 — TIC doc receipts (2026-11-28, pre-implementation)

### Doc receipts (doc:line — read BEFORE acting)
- `fe-v3/docs/dev-guide/entity-metadata.mdx:237` — the format table row:
  `| lang | Language picker. |` — the documented contract is ONE line under
  "Control + validation enabled on FE". The implementation must deliver
  exactly that, nothing invented.
- `primebrick-v3-core/src/languages.ts:1-38` — `SUPPORTED_LANGUAGES` is THE
  canonical platform vocabulary (7 BCP-47 full tags), docstring declares
  the consumers: sdk/ui re-export, check-standards lint, DB CHECK
  constraints. `isSupportedLanguage` guard included.
- `primebrick-v3-core/src/field-validation.ts:365-367` — `LANG_RE`/`isLang`
  BCP-47 grammar, registered in `FORMAT_CHECKS` (jsonSchemaCheck) AND
  `case "lang"` in the `checkFieldValue` switch (~line 692) — **wire
  validation ALREADY exists end-to-end; it only never fires because no
  meta column declares the format**. Zero validation work needed.
- `primebrick-v3-core/src/honest-format-hints.ts:17` — the lint already
  expects locale-ish fields to carry `format:"lang"` — infra-level proof
  the format was designed, never wired.
- `primebrick-v3-core/src/payload-map.ts:248` —
  `PAYLOAD_OPTIONS_VALUES_SOURCES = ["locales"]` — the closed registry.
- `fe-v3/src/lib/entity-form/FormFieldDispatcher.svelte:~886` — the
  `values_source:"locales"` resolution lives INLINE in the host
  `optionsResolver`: `UI_LANGS.map` + `Intl.DisplayNames` autonym +
  `flagCodeForBcp47`. THIS is the implementation to lift (user-ratified:
  one vocabulary source, both contexts).
- `primebrick-v3-ui combo-select.svelte:69,102` + extracted
  components.json:4443 — `flagField` + `display:"detailed"` rendering
  machinery ALREADY in the shared component.
- `crm/src/events-declaration.ts:92` — the event payload schema ALREADY
  declares `format:"lang"` for `preferred_locale` (paired with
  `languageIso` targets) — the contract half-wired, form side missing.
- `crm/src/modules/customers/list-config.ts:34` — the meta column today:
  `type:"text"`, NO format — the dead end of the chain.
- `crm/src/modules/customers/dto.ts:45-51` — DTO regex
  `/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})+$/` — close-but-different grammar
  vs core `LANG_RE` (uppercase primary, mandatory subtag): drift to align
  (one grammar — the core one).

### Live data check (prova del 9 anticipata)
`SELECT preferred_locale, count(*) FROM crm.customers GROUP BY 1` →
**ALL NULL (309 rows)** — zero migration concern, no legacy values.

### Implementation design (from the receipts, user-ratified direction)
1. **ui** — new `src/lib/utils/language-options.ts`: `languageOptions()`
   lifts the payload-map resolution verbatim — `SUPPORTED_LANGUAGES`
   (core, THE canonical source) → `{value: tag, label: autonym via
   Intl.DisplayNames([tag]), _flag: flagCodeForBcp47(tag)}`. Exported
   through the ui index. SINGLE vocabulary source.
2. **fe dispatcher** — `optionsResolver`'s `locales` branch delegates to
   `languageOptions()` (payload-map keeps its mapping chrome, same
   vocabulary); new `lang` control: FORM_CONTROLS registration +
   `deriveControl` format branch + template branch (ComboSelect single,
   flagField, display detailed — the same anatomy the payload-map chrome
   renders). Filter surface: `lang` resolves to a multi-pick variant
   (IN semantics — same vocabulary, badge_multi/iana_tz_multi pattern)
   so the closed-set resolution never throws.
3. **crm** — list-config `preferred_locale` gains `format:"lang"` (the
   wire validation then fires automatically through `checkFieldValue`);
   DTO regex aligned to core `LANG_RE` (one grammar, two surfaces).
4. **Validation strictness** — grammar-level BCP-47 (the core contract);
   the picker is closed-vocab by construction so UI writes can only ever
   be supported tags. API writes of grammar-valid unsupported tags stay
   honest data (a future language addition activates them) — flagged to
   the user if a stricter closed-vocab rejection is wanted instead.

### RED spec contract (end-user, never the mechanism)
`crm-customer-lang-picker.spec.ts`:
- create form: `entity-form-field-preferred_locale` renders a COMBOBOX,
  never a text input;
- opening it shows the 7 supported languages by autonym (Italiano,
  English…) — with flag rendering; searching `ital` matches Italiano,
  searching the raw tag `it-` matches too (union doctrine inherent —
  value IS the tag);
- selecting Italiano + submit → DB carries exactly `it-IT`;
- the record sheet reopens with the picker prefilled (autonym visible,
  never bare-tag-only text).

## TASK 2 — CLOSED GREEN (2026-11-28): format:"lang" end-to-end

### Evidence chain
- **RED**: `entity-form-field-preferred_locale` rendered with NO combobox —
  a bare text input — the exact documented-contract violation
  (entity-metadata.mdx:237 "lang | Language picker").
- **GREEN in-session**: `crm-customer-lang-picker.spec.ts` **1 passed
  (13.9s)** — create: combobox renders, the 7 canonical languages by
  autonym with flag rendering, union search both directions (`ital` AND
  `it-` match); submit stores exactly `it-IT` in the DB; the record
  sheet prefills the autonym.
- **Prova del 9**: the spec IS the end-user evidence — real browser
  through the real BE proxy, DB asserted (`preferred_locale = 'it-IT'`),
  row cleaned up.
- **Regression net**: payload-map-widget 4/5 (closed path picker, kind
  picked, template switch, compatibility partition — the languageIso
  sibling-Dry contract), elt-combo-filter-badges 4/4,
  crm-ref-combo-translation 1/1, crm vitest 24/24, svelte-check fe 0/0,
  tsc crm 0, eslint 0.
- **Spec correction during GREEN (noted honestly)**: the autonym of
  `it-IT` is `italiano (Italia)` — lowercase per Italian orthography +
  the regional qualifier `Intl.DisplayNames` emits for region-ful tags.
  That IS the payload-map chrome the user ratified lifting; the spec's
  initial capitalized-`Italiano` assert was over-specified and corrected
  to the real contract. Flagged for the user: stripping the redundant
  region qualifier (`(Italia)` for the default-region tags) would be a
  product refinement — their call, not this task.

### Implementation
- **ui** — `src/lib/utils/language-options.ts`: the lifted canonical
  vocabulary — core `SUPPORTED_LANGUAGES` → `{value: tag, label: autonym
  via Intl.DisplayNames, _flag: flagCodeForBcp47}`. ONE source consumed
  by both contexts (user-ratified DRY).
- **fe** — FormFieldDispatcher: `lang` registered in FORM_CONTROLS +
  deriveControl + template branch (ComboSelect single, flagField,
  detailed — the payload-map anatomy); `lang_multi` filter variant
  (IN semantics) so the closed-set resolution never throws; the
  payload-map `locales` optionsResolver DELEGATES to `languageOptions()`
  — byte-identical output, one implementation.
- **crm** — list-config `preferred_locale` gains `format:"lang"` (the
  wire validation `checkFieldValue` case `lang` — already in core —
  now actually fires); DTO regex aligned to the core `LANG_RE`
  (one grammar, two surfaces — the local regex diverged: uppercase
  primary subtag + mandatory subtag).

### ⚠ PRE-EXISTING failure discovered (NOT this task — user decision needed)
`payload-map-widget.spec.ts:282` "template variables" FAILS at line 394 —
after filling `100` into the amount map-row, `aria-invalid` does not
clear. PROVEN pre-existing: stashing ALL task-2 dispatcher changes
reproduces the identical failure. Suspected origin: the in-progress
feature-branch work (ui `feature/ext-json-strict-codec` — numeric-input
alignment / ext-json bigint coercion). Never investigated further —
outside this plan's scope; the user decides whether it enters this plan
or the ext-json branch owner's queue.

## TASK 2b — language labels capitalized (user decision 2026-11-28)

### Decision receipt (user, verbatim)
"tutto corretto così com'è ma Capital letter — guarda Deu e Eng, gli altri
sono lower case" — the autonym list renders mixed-case because German and
English orthography capitalize while Italian/French/Spanish/Portuguese do
not. The canonical picker labels capitalize the FIRST LETTER uniformly —
the region qualifier `(Italia)` stays (ratified: "tutto corretto così
com'è" except casing).

### RED contract addition (spec-before-implementation)
`crm-customer-lang-picker.spec.ts` gains the case-sensitive assertion:
every popover option label starts with an uppercase Unicode letter —
`Italiano (Italia)`, never `italiano (Italia)`.

### TASK 2b — CLOSED GREEN (2026-11-28)
- **RED**: `/Italiano/` case-sensitive matched ZERO options — every
  non-German/English autonym rendered lowercase.
- **Implementation**: `capitalizeAutonym` in ui `languageOptions()` —
  first-letter uppercase Unicode-aware, no-op on uncased scripts.
- **GREEN in-session**: spec **1 passed (16.0s)** — all 7 labels
  uppercase-first, `Italiano (Italia)` capitalized with region qualifier
  (ratified verbatim), full chain intact.
- **Infra notes**: predev check-standards gate blocked the dev server on
  a `JSON.stringify` inside the spec assertion message (ext-json lint —
  enforcement working as designed; fixed with a plain join); one vite
  cold re-optimization transient + one zombie-profile recurrence, both
  documented workarounds. Spec bug fixed honestly mid-run (`toHaveCount`
  on a JS array → `toHaveLength`).

### Task 3 — doc receipts + design closure (2026-11-28)

- `fe-v3/docs/dev-guide/entity-metadata.mdx:170-196` — `depends_on` canonical
  contract: `disabled_when` gate semantics, pivot scalar contract, fail-closed
  prop comparison. The doc says NOTHING about explaining the gate to the user
  — the discoverability gap is documented-absent, the task adds it.
- `fe-v3/docs/dev-guide/entity-metadata.mdx:198-206` — the authored `tooltip`
  contract is per-column static i18n — the cascade hint is AUTOGENERATED and
  dynamic, a different contract family (no authoring burden per column).
- `fe-v3/src/lib/entity-form/depends-on.ts` — pure resolver module (canonical):
  `depDisabled(dep, record, pivotRow)` — the exact signal the hint keys on.
- `fe-v3/src/lib/entity-form/FormFieldDispatcher.svelte:615` — `depOff`
  computed in the reactive plumbing — the wiring point.
- `fe-v3/src/lib/i18n/messages/en-GB-fallback.json` — fallback message family
  with `{param}` interpolation; `$t(key, {param})` canonical usage precedent
  (`app.collaboration.editing_field`).
- **USER DECISION (chrome fork)**: inline hint text under the control — NOT
  the tooltip machinery. Maximum discoverability, no hover required.

### Task 3 — semantic observation (OPEN — user decision, NOT this task)

`depDisabled` fail-closed (`pivotRow === undefined` → disabled) covers BOTH
"row still loading" AND "no pivot picked at all" — the two states are
indistinguishable to the resolver. Empirically: `company_dimension_uuid`
starts DISABLED on an empty create form. The documented contract
(entity-metadata.mdx:194) scopes fail-closed to "row STILL LOADING" — a
transient — so empty-pivot-disabled may diverge from the documented intent
(an empty pivot can never match `disabled_when`, which on non-ref pivots
means ENABLED). The hint contract is orthogonal — it keys on `depOff`
whatever drives it — so the RED spec encodes ONLY the decisive transitions
(private picked → disabled+hint; company picked → enabled+no-hint), never
the empty-pivot initial state. Gate-semantics question deferred to the user.

### Task 3 — CLOSED 🟢 GREEN (2026-11-28)

| Step | Evidence |
|---|---|
| RED | spec fails on `dep-hint` absent — the cascade disabled the control but nothing explained WHY (disabled-assert passed first: mechanics healthy) |
| GREEN | `crm-depends-on-hint` **1 passed (12.8s)** — hint appears interpolated with the pivot's TRANSLATED label (Italian session: capture-first assertion), never raw keys/placeholders, vanishes when the gate opens |
| Prova del 9 | the spec IS the end-user chain — real browser, real create form, real pivot picking, real rendered chrome |
| Regression | depends-on vitest **28/28**; crm-ref-combo + crm-customers-autowire **5/5**; svelte-check 0/0; eslint 0 |

Implementation: `app.entity_form.depends_on_hint` fallback key
("Depends on the value selected in {field}."); `depPivotLabel` derived in
FormFieldDispatcher (column-map resolution, NEVER raw-key fallback — broken
authoring renders nothing); hint keyed on `depOff` alone, inline `<p>` under
the control per the user-ratified chrome. Generic — every depends_on surface
in every module inherits it, zero authoring.

OPEN follow-up (user decision deferred): the empty-pivot fail-closed
semantics question documented above — gate behavior untouched by this task.

### Task 3 follow-up — gate semantics RATIFIED (user, 2026-11-28)

**A ratified**: fail-closed holds whenever the pivot row is unresolvable —
empty pivot included. *"la B non è un'opzione e non è mai esistita"* — the
code behavior is the intended contract; the doc phrasing ("row STILL
LOADING") is the imprecise artifact. No code change. Doc precision text
proposed to the user, pending approval (doctrine: no silent doc fixes).

### Task 4 — doc receipts (2026-11-28)

- `fe-v3/docs/dev-guide/entity-metadata.mdx:252` — `bulk_custom_actions` contract documented; the standard-op activation thresholds are documented NOWHERE — the `< 2` duplicate hardcode is a pure code artifact (the incoherence the user spotted).
- `core/src/entity-meta.ts:106-108` — violet IS the clone semantic by contract.
- `sdk/src/http/entity-router.ts:494-510` — `duplicate.bulk` auto-derived enabled whenever the route is registered (customers override `duplicate()`, route live).
- `fe-v3/.../useBulkActions.svelte.ts:250-262` — `handleBulkDuplicate`: >50 cap guard + confirm dialog; POST `{uuids[]}` — array-native, a single uuid is a valid payload end-to-end (backend `duplicate(uuids)` iterates).
- `fe-v3/.../BulkActionsToolbar.svelte` — the outlier hardcode `disabled={selectedKeys.length < 2}` on the duplicate CTA vs `< 1` siblings.
- RATIFIED (plan line): all selection-driven bulk CTAs activate at 1+; semantic guards stay; no authored min_selection for now.

### Task 4 — CLOSED 🟢 GREEN (2026-11-28)

| Step | Evidence |
|---|---|
| RED | spec fails exactly at the contract: duplicate CTA visible but `disabled` with ONE row selected — the `< 2` hardcode in action; search/selection/toolbar mechanics all healthy |
| GREEN | `bulk-duplicate-single` **1 passed (14.1s)** — one row → CTA enabled → confirm dialog → clone in DB (count 1→2) |
| Prova del 9 | the spec IS the end-user chain — real browser, real toolbar, real dialog, DB-verified clone |
| Regression | `bulk-editor` **3/3** (multi-select paths intact); eslint 0 |

Implementation: the outlier hardcode `selectedKeys.length < 2` → `< 1` —
duplicate joins the single activation rule of every selection-driven bulk
CTA; semantic guards untouched (>50 cap, deleted-state, requires_selection).
Added `entity-bulk-duplicate` testid — the only standard bulk CTA missing
one (e2e testid convention). The backend needed nothing: `duplicate(uuids)`
was array-native all along — the incoherence lived entirely in the chrome.

### 2026-11-30 — task-4 residual debt: the depends_on_hint TRANSLATION was never seeded — the mechanism rendered the raw key

**Receipts (doc:line read before acting):**
- `primebrick-fe-v3/src/lib/entity-form/FormFieldDispatcher.svelte:1521-1529` — the hint mechanism: `{#if depOff && depPivotLabel}` renders `<p data-testid="dep-hint">` with `$t('app.entity_form.depends_on_hint', { field: depPivotLabel })` — user-ratified chrome: inline text under the control, never hover-gated.
- `primebrick-fe-v3/docs/ai/i18n-translation-sources.md` — ALL translations BE-owned; module `app` → schema `public`; `app.*` keys ALSO require the en-GB fallback copy (rules 2+4); fallback is English-only (rule 3).
- `primebrick-be-v3/db-meta/patches/20270101200000_i18n_write_once_pair_keys.sql` — the exact precedent: one dated patch inserting all 7 languages (en-GB, en-US, it-IT, fr-FR, es-ES, de-DE, pt-PT) into `public.translations`; applied via `pnpm db:migrate`, MANIFEST re-signed.
- Copy direction ratified in this plan (point 6): interpolated "Depends on the value selected in {parent field}" — never second-guessed.
- Absence proven: zero matches for depends_on_hint in be-v3 src+db, us-v3, fe fallback.

**RED proven on the real stack (crm-depends-on-hint.spec.ts — the pre-existing seed, end-user contract exact):** the hint renders the RAW KEY `app.entity_form.depends_on_hint` instead of the translation — "expected to contain: Customer type". The mechanism is alive but mute — and the translation is ESSENTIAL product copy, not an optional accessory (user-ratified correction 2026-11-30).

### 2026-11-30 — depends_on_hint translation ✅ CLOSED — task 4 finally complete

**Wrapper evidence:**
1. Receipts in the entry above (written before acting): dispatcher :1521-1529, i18n-translation-sources doc rules 2+4, the write_once patch precedent, ratified copy direction.
2. RED — the pre-existing seed `crm-depends-on-hint.spec.ts` ran as-is and failed exact-contract: the hint rendered the RAW KEY `app.entity_form.depends_on_hint` where the user should read the explanation — expected to contain "Customer type".
3. Implementation — the canonical path, zero workarounds: (a) new dated patch `20270101210000_i18n_depends_on_hint_key.sql` — 7 languages in `public.translations`, copy per the ratified direction "Depends on the value selected in {field}", copy-tone compliant; (b) MANIFEST re-signed with `dev-micha-3` via `primebrick-db sign` (never hand-edited); (c) applied — 1 applied, 0 failed; (d) fe fallback en-GB entry (mandatory for `app.*` keys).
4. GREEN in-session: 1 passed 11.3s at first try — the full contract: hint interpolates the pivot's TRANSLATED label when cascade-disabled, vanishes when the gate opens, never leaks raw keys or uninterpolated placeholders.
5. Prova del 9 — three truths: DB (patch applied, 7 rows in public.translations), HTTP (the running BE serves the key — the spec passes against the live stack), browser (the rendered hint text IS the assertion surface).
6. Ledger + commits in dependency order: be (patch+MANIFEST) → fe (fallback+final spec) → workspace.

The seed spec is now committed as the final spec — its RED was proven before any implementation edit. Task 4 of this plan is COMPLETE in substance: mechanism + translation.

### 2026-11-30 — task 7 TIC: DROP status_reason — census complete, zero-data-loss confirmed

**Receipts (doc:line read before acting):**
- `primebrick-be-v3/docs/ai/db-patches.md` (full) — NEVER edit shipped patches; entity drift → `pnpm db:meta:compare` → sign → commit; hard-delete never soft-delete in patches (rule 6); `primebrick-db sign --db-meta db-meta --key @<keyfile> --key-id <id>` — dev-micha-3 trusted, key in workspace temp.
- `us-v3/crm/src/domain/entities/customer_entity.ts:83,85` — TS type + zod optional; `src/modules/customers/dto.ts:34` — zod write schema; `list-config.ts:32` — list column (default_visible:false, sortable:false); `events-declaration.ts:85` — events payload zod. No form-config reference — form fields auto-derive from entity meta: dropping the column removes the control everywhere by construction.
- `us-v3/crm/db-meta/patches/0001_crm_schema.sql:62` — the DDL birth (shipped — untouched); `0003_crm_translations.sql` — `crm.entities.customer.fields.status_reason` seeded ×7 langs in `crm.translations` — LIVE keys, die with the column (hard DELETE in the new patch).
- `be-v3/db-meta/patches/00000000000001:1138,1175` — legacy `system.entities.customer.*status_reason*` keys are ALREADY tombstoned in seeds (deleted_at set by the ownership migration) — no cleanup needed.
- DB truth (node pg): column `status_reason` text EXISTS in `crm.customers`; **count(rows with value) = 0** — the drop is data-loss-free.
- Sole spec consumer: `crm-onboarding-write-boundary.spec.ts:241` uses status_reason as throwaway bulk probe — re-pointed to another writable field as part of this task.
- Ratified context (this plan :255-277): zero logic consumes the column → DROP; the @reason concept lives on as its own future architecture — nothing is lost.

### 2026-11-30 — task 7 ✅ DROP status_reason — zero-residue removal, data-loss-free

**Wrapper evidence:**
1. Receipts in the TIC entry above (written before acting) — db-patches.md rules, the 5 edit points, tombstoned legacy keys, zero-valued rows.
2. RED — new final spec `crm-status-reason-drop.spec.ts` failed exact-point: the create form rendered the dead column.
3. Implementation — all 5 references removed (entity decorator+property, dto zod, events payload, list-config); the compare tool confirmed removals are never auto-generated (deliberate human decision) — hand-written patch `20270101190000_drop_customers_status_reason.sql`: ALTER TABLE DROP COLUMN + hard DELETE of the dead translation keys (rule 6 — tombstones are the user's recycle bin); signed dev-micha-3, applied 1/0-failed. Write-boundary probe re-pointed status_reason → display_name.
4. GREEN in-session: drop spec 1 passed 13.8s at first try — create form, record sheet, column selector all clean; regression write-boundary 2 passed.
5. Prova del 9 — DB truth: column count 0, translation keys 0, `db:meta:compare` genuine no-drift; browser truth: the spec IS the rendered surface on the real stack (services hot-reloaded the entity change).
6. Ledger + commits in dependency order: us-v3/crm → fe → workspace.

The @reason generalized architecture (:255-277) stays REGISTERED here — its own plan file when started, per the ratified scope note.
