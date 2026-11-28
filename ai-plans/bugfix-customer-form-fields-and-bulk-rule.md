# Bugfix — customer form field semantics, dict-ref translations, bulk CTA rule

## Status: 🟡 TIC COMPLETED — evidence assembled, awaiting user decisions + TOC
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
