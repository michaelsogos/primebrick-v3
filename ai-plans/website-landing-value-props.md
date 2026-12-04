# Website Landing — UUID v7 Identity, Portability & Automatic Navigability Value Props

> Standalone plan. Scope: add the new platform-differentiating value props
> (UUID v7 public identity, full data portability, metadata-driven automatic
> navigability, and related novelties) to the `primebrick-v3-website` Astro
> landing page (`src/pages/[lang]/index.astro`).

## Status: ⚪ TODO — Plan date: 2026-11-25

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Inventory current landing sections + confirm insertion point(s) for the new value props (candidate zones: after `dataPrivacy`, inside `forDevs`/`forCtos`, or a dedicated section between `openSource` and `finalCta`) | ⏳ not done | — | Landing sections live in `src/pages/[lang]/index.astro`; copy keys in `src/i18n/translations.ts` |
| 2 | Draft copy for **UUID v7 identity**: every record publicly identified by time-ordered UUID v7 — sortable, globally unique, no internal integer IDs ever crossing API boundaries | ⏳ not done | — | Tone check vs `primebrick-v3-website` copy conventions; user approves wording before implementation |
| 3 | Draft copy for **data portability**: records are not bound to auto-increment sequences — data is fully portable/exportable/mergeable across environments and deployments without identity remap; import/export keeps the same public keys | ⏳ not done | — | Key claim: zero lock-in on record identity |
| 4 | Draft copy for **automatic navigability**: entity references are declared once in metadata — every ref cell automatically renders drill-through (record sheet) + external-link to the pre-filtered target list; no hand-wired links anywhere | ⏳ not done | — | Backed by `elt-ref-cell-sheet-plan.md` work |
| 5 | Select additional value props to include (candidates below) — user picks the final set before implementation | ⏳ not done | — | See "Candidate additional props" |
| 6 | Write `t.*` keys in `src/i18n/translations.ts` for all 6 site languages (EN, IT, DE, ES, PT, FR) — real translations, no key fallback | ⏳ not done | — | Website uses 6 languages (not the app's 7) |
| 7 | Implement section/cards in `index.astro` following existing section anatomy (gradient headings, `px-6 py-24`, icon+title+text card grid) | ⏳ not done | — | Reuse existing card patterns; no new component framework |
| 8 | Visual check all breakpoints + all 6 languages; run website checks/build | ⏳ not done | — | `pnpm build` in `primebrick-v3-website` |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Context — why these props, why now

The metadata-driven migration plus the ELT ref-cell/record-sheet work landed a
set of architectural properties that are genuinely rare in the market and
worth stating on the landing page — they are **provable from the product**,
not aspirational:

- **UUID v7 public identity** — `dal-v3-many-identity-alignment`,
  `dal-v3-breaking-changes`, `uuid_v4_to_v7_rewrite` patches: integer IDs are
  internal-only; UUID v7 is the sole identity crossing API boundaries.
- **Portability as a consequence** — because identity is not a DB-local
  sequence, records carry the same key across export/import, env promotion,
  backups, and multi-instance topologies. This is a real, demonstrable
  property — not marketing.
- **Automatic navigability** — `type:"ref"` columns declare `{entity,
  value_field, route, filter_field}` once in `*.meta.ts`; the FE then
  renders drill-through (record sheet with stacked navigation) and a
  pre-filtered external-link CTA for free, on every entity, card and table.

## Candidate additional props (user selects the final set)

| Prop | Provenance | Landing angle |
|------|-----------|---------------|
| One metadata contract drives DB + API + forms + lists + filters + translations | metadata-driven migration | "Declare a field once — it exists everywhere correctly" |
| Built-in version history & audit actors on every record | VersionHistoryPanel, `v` badge, audit fields | compliance/auditability out of the box |
| Closed, lint-enforced contracts — malformed widgets/fields fail at build | standards lint + baselines | "the platform refuses drift, not just discourages it" |
| Per-record timezone-aware datetimes (IANA field on the row) | `datetime_iana_toggle.record_iana_field`, DateWheelPicker | global teams, correct times per record |
| Readonly record sheets on shared form widgets (pencil-toggle ready) | EntityRecordSheet / EntityFormField | inspect any record without mutating it |
| 6-language UI/DB translations managed in-product | system.translations | real i18n, not a plugin |
| MCP OAuth clients self-register via RFC 7591 Dynamic Client Registration | `mcp_oauth_clients` + oauth-dcr.router | "AI tools onboard themselves — no admin-provisioned credentials" |


## Compliance deep-dive — privacy-compliant audit trail (2026-12-01, user-ratified for landing)

> Long-form tracking note — the landing copy must be distilled FROM this.
> Sources verified this session: GDPR text (art. 5(1)(e), 6, 17, 88),
> CGUE C-484/24 (18 giugno 2026), Garante provv. Piaggio 476/2026 +
> Mail Store 17.7.2024 + call-center 8163433, art. 4 Statuto dei Lavoratori
> (post Jobs Act), art. 2220 c.c., ICO employment-records guidance.

### The legal frame — what is CERTAIN (black-letter, not interpretation)

1. **Employee names in business records ARE personal data** — GDPR applies
   fully to work-context records; no "business activity exemption" exists.
   The correct frame is not exemption but LAWFULNESS: the processing is
   justified, proportionate and documented.
2. **Art. 4, comma 2, Statuto dei Lavoratori** (D.Lgs 151/2015): the
   remote-control regime does NOT apply to "strumenti utilizzati dal
   lavoratore per rendere la prestazione lavorativa e agli strumenti di
   registrazione degli accessi e delle presenze". A CRM/ERP is exactly such
   an instrument — the authorship trail of business operations is an
   inherent byproduct of the work tool, not a surveillance apparatus.
   The Garante's sanctioning cases (Piaggio, Mail Store) all concern
   systematic surveillance-capable recording (email CONTENT, access/
   navigation metadata) — never the operational authorship of business
   records.
3. **CGUE C-484/24**: art. 17(3)(e) — NO obligation to erase employee data
   post-termination where processing is necessary for the establishment,
   exercise or defence of legal claims. Directly on point.
4. **Art. 2220 c.c.**: business records retention is 10 YEARS mandatory —
   and the Garante's own art. 30 register guidance cites exactly this as
   the canonical legitimate retention example. The erasure right does not
   apply against legal-obligation retention (art. 17(3)(b)) nor legal-claims
   defence (art. 17(3)(e)) — ICO guidance confirms with employment examples.
5. **Red line that MUST NOT be crossed**: the audit system serves business
   record accountability — if USED for systematic reconstruction of worker
   activity it becomes remote control (Garante call-center case). The
   platform design (per-record authorship, not activity timelines) is on
   the correct side of this line BY CONSTRUCTION.

### The design consequence — display_name snapshot in audit rows

Audit rows carry a COPY of the actor's display name frozen at write time.
This is privacy-positive engineering, not just UX:
- the user profile can be fully erased after the employment lifecycle
  (data minimization — nothing superfluous survives)
- operational attribution (first+last name attached to the business
  operation) persists in the only form compliance actually needs
- dead profiles never degrade the audit readability — no raw-uuid noise
- retention schedule documented in the art. 30 register with the canonical
  phrasing: "l'attribuzione operativa (nome, cognome) delle operazioni di
  business è conservata per [T] per accountability e difesa in giudizio"

### Landing angle (candidate prop — strongest compliance differentiator)

**"Audit trail that is GDPR-correct by construction, not by configuration"** —
every record carries immutable version history with operative attribution;
employee lifecycle and erasure rights are honored by design (snapshot
attribution + erasable profiles); retention follows legal obligation
timeframes documented in the platform's own register. Competitors bolt on
audit as a surveillance feature; Primebrick's is a compliance artifact.
Supports the existing candidate row "Built-in version history & audit
actors" — this note is its evidentiary backbone.

### What is NOT deterministic (honest boundary — never claim otherwise on the landing)

- exact retention durations per record category (10y canonical for fiscal/
  contractual; other categories need the documented schedule)
- member-state variations outside Italy (art. 88 GDPR opens national rules)
- the final retention schedule is a DPO/counsel decision — the platform
  SUPPORTS it deterministically but does not decide it

## Constraints

- **User approves copy before implementation** — task 2–4 drafts are
  proposals; final wording is a user decision.
- Website is an **Astro static site on Cloudflare Workers** (auto-deploy on
  `main`); i18n is file-based (`translations.ts`), no CMS.
- Keep the existing section anatomy — no new design system; cards/gradients
  must match the current page's visual language.
- Claims must stay **true to shipped behavior** — anything still in-flight
  (e.g. the pencil edit toggle) is phrased as architecture, not as a
  finished feature.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
