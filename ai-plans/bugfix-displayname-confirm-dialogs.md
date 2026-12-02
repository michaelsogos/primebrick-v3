# bugfix — record identity nei confirm dialog (display_name auto-wired)

## TIC (2026-12-02) — receipts doc:line

**Domanda utente**: le delete/restore dialog dicono "Sei sicuro di voler
eliminare/ripristinare {il Cliente} {CODE}?" — ma non tutte le entita hanno
`code`; perche non e auto-wired su display_field/display_name del meta?

### Receipts
- fe use-entity-op.svelte.ts:182-185 — `defaultRecordName` hack locale:
  `row["code"] ?? row[meta.display_field] ?? row[uid]` — hardcoded code-first,
  display_name template MAI consumato, fallback a raw uuid
- fe useRowActions.svelte.ts:92-94 — `metaForOp()` ricostruisce meta minimale
  `{actions, entities_ns, uid, columns}` — SENZA display_field/display_name
  (stesso pattern strutturale del bug columns di 8d, fixato li e non qui)
- fe utils/entity-meta.ts:33-43 — la machinery canonica ESISTE:
  `interpolateTemplate(meta.display_name, entity)` usata da resolvePageTitle;
  display_name e sempre materializzato da assembleMeta (default `${display_field}`)
- customer.meta.ts — display_name authored "${display_name} (${code})":
  la dialog dovrebbe mostrare "Mario Rossi (CUST-001)", oggi mostra solo il code
- evidenza empirica sessione undo-warning: dialog role_mapping mostrava la
  UUID raw ("01a1cbed-…") — perche metaForOp non porta display_field e row
  non ha code: la chain cade sul uid

### Catena causale completa (verificata)
1. customer: row.code esiste -> mostra code per incidente (non il template!)
2. entita senza code: display_field servito ma STRIPPATO dalla meta minimale
   -> fallback raw uuid — rotto per costruzione in tutto il percorso composable
3. il template display_name (l identita completa ratificata) non e mai
   consumato in nessun branch della chain

### Design proposto (in attesa di ratifica)
1. `defaultRecordName` usa `interpolateTemplate(meta.display_name, row)` —
   un solo canale, la stessa machinery dei page title; fallback uid solo se
   il template non risolve (row parziale)
2. `metaForOp` nei composable porta display_field + display_name (completa
   il fix strutturale iniziato con columns in 8d)
3. spec RED: dialog customer mostra il template espanso "NAME (CODE)";
   dialog role_mapping mostra idp_role mai la uuid

## TIC-2 (2026-12-02) — sticky/identity doctrine: ESISTE GIA ed e enforced

**User direction**: customer display_field DEVE essere display_name (era code
perche all epoca non esisteva); regola per tutti per costruzione: uuid prima
sticky assoluta non visible default, display_field prima sticky VISIBILE,
code resta sticky+visible come ULTIMA tra le sticky. Customer torna standard.

### Receipts — la macchina esiste gia, niente da inventare
- core entity-meta.ts:506-508 — convenzione documentata: uuid order:-1 prima
  sticky hidden-but-selectable; display_field order:0
- dal column-constraints.ts:33-37 (regola 5) — uid contract FIXED: order:-1,
  sticky, hidden-by-default, user-toggleable; authoring contro e drift/throw
- dal column-constraints.ts:38-42 (regola 6) — pin = sticky+hideable:false;
  quando NESSUN pin e dichiarato, display_field DERIVA IL PIN automaticamente;
  display_field assente/non servito/uid/unpinned esplicito -> THROW
- dal column-constraints.ts:48-49 — >=4 sticky = construction warning
- customer list-config.ts:13,28 — CUSTOMER_STICKY_COLUMN_KEYS=["code"],
  code order:0 hideable:false -> oggi IL PIN e code; display_name order:1

### Scope completo della slice (ratificato)
1. defaultRecordName -> interpolateTemplate(meta.display_name, row) + metaForOp
   porta display_field/display_name (il bugfix originale)
2. customer.meta.ts: display_field "code" -> "display_name"
3. customer list-config: display_name order:0 (diventa il pin derivato),
   code order:1 sticky esplicito come ULTIMA sticky — verifica in TOC come la
   derivazione tratta un secondo sticky+hideable accanto al pin
4. spec RED: dialog customer mostra template espanso; role_mapping idp_role
   mai uuid; tabella customer: display_name prima sticky visibile, code
   sticky subito dopo, uuid presente ma non visibile di default

## CLOSURE — 2026-12-02 (session 3, final)

**GREEN verified on the real stack — 3/3 in 32.1s** + regression pair 8/8 in 51.1s.

| Test | Contract | Result |
|---|---|---|
| 1 | customer delete dialog names the record with the expanded display_name template | GREEN |
| 2 | role_mapping delete dialog names the record by display_field — never the raw uuid | GREEN |
| 3 | customers table — display_name first visible column, code sticky after it, uuid not rendered | GREEN |

Regression net: `crm-delete-reason.spec.ts` 5/5 + `delete-undo-warning.spec.ts` 3/3 — zero breakage on the same-dialog paths. svelte-check 0 errors 0 warnings. crm boot clean — `withColumnConstraints` accepted the realignment (construction-time enforcement is the first net: the pin derived automatically on `display_name` once it became `display_field`; no authoring needed).

### Implementation summary
- **invoker** (`use-entity-op.svelte.ts`): `defaultRecordName` — the SERVED `display_name` template interpolated via `interpolateTemplate` (same machinery as page titles / ref cells); fallback `display_field` → uid only when the template cannot resolve. The `code`-first hack is dead.
- **threading**: `EntityMeta` shape extended in `metaForOp` (both composables — row + bulk) with `display_field`/`display_name`; `EntityListTable` props → both composables; `EntityTablePage` passes `meta?.display_field`/`meta?.display_name`. Same structural fix pattern as the columns castration in 8d — the reconstructed meta is now complete for identity.
- **customer realigned to the platform standard** (us-v3): `display_field: "code"` → `"display_name"` in `customer.meta.ts`; list-config — display_name order:0 (pin derived by rule 6, nothing authored), code order:1 stays in `CUSTOMER_STICKY_COLUMN_KEYS` = last sticky column, uuid contract untouched (order:-1 sticky hidden-by-default).
- **micro-decision on `code`**: kept `hideable` default (user-toggleable) — the pin moved to display_name per doctrine; code no longer carries `hideable:false`. Surfaced honestly: user never ruled on this; the choice follows the doctrine (one pin per entity, the pin IS the display_field).

### Method errors confessed (again)
The batch node patch scripts broke three files mid-flight (types.ts insertion landed inside a doc comment; the invoker import self-check defeated itself; composable wiring hit 4 call sites instead of 2). All damage was caught by svelte-check and repaired before GREEN — but the lesson stands: line-based patching without reading the target region first is gambling. The final fixes were all surgical with verified anchors.
