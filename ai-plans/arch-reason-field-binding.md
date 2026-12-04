# arch-reason — the `@reason` field-binding architecture (reasons attached to ANY field, first use case: soft-delete reason on deleted_at)


### Receipts — 8b derivation slice (2026-11-30 turn)
- dal-v3/src/meta/column-constraints.ts:132 — injectDerived per-column derivation point (phys-driven injection)
- dal-v3/src/meta/column-constraints.ts:186-191 — iana/writeOnce injection template (derived, never authored)
- dal-v3/src/meta/column-constraints.ts:643-650 — authored write_once ALREADY universally rejected (drift check free)
- dal-v3/src/meta/column-constraints.ts:690-700 — system-column type-must-equal-derived pattern (mirror for badge)
- core/src/entity-meta.ts:238 — type union includes "badge"
- core/src/entity-meta.ts:512 — default_visible?: boolean (hidden-by-default but toggleable contract)
- fe-v3/src/lib/entity-form/build-entity-form-schema.ts:218-232 — synthesizeFormDecl exclusion partition: hidden/audited/kind/managed/uid/version never reach a form → managed:true derivation gives form exclusion with ZERO fe changes


### Receipts — 8b factory slice (2026-11-30 turn)
- dal-v3/src/entities/dict-entity-base.ts:44-60 — DictEntityBase: uuid PK + code unique + sort, @Dict facet via chain, label_key deliberately NOT on base
- us-v3/crm/src/domain/entities/customer_type_entity.ts — L2 shape mirror: extends DictEntityBase + @Column length 100 nullable false label_key
- us-v3/crm/src/domain/entities/registry.ts:27-46 — ENTITY_REGISTRY explicit array; factory hook appends synthesized classes
- decorators are plain functions — Entity(table)(Class), Column(opts)(proto, prop) applicable programmatically to synthesized classes
- naming ratified: {entityTable}_{parentSqlName}_reasons (L2) + {entityTable}_{parentSqlName}_reason_graph (L1)


### Receipts — CRM wiring slice (turno corrente)
- us-v3/crm/src/domain/entities/customer_entity.ts:35-40 — @Entity("customers") + Deletable(Auditable(EntityBase)) chain
- dal-v3/src/entities/entity-base.ts:65-75 — Deletable mixin: deleted_at via @DeletableField — parent presente in colMap via chain, facet restrictions valgono solo per la reason column
- us-v3/crm/package.json:35 — dal-pg workspace:* — rebuild core+dal eseguito prima del wiring
- dottrina mai-auto-generate: la colonna deleted_at_reason È declared nella entity class, il factory deriva solo le companion




### Receipts — seeds slice (turno corrente)
- crm/db-meta/patches/0002_seed_config.sql:40-44,3699-3703 — dict row seed + audit INSERT SELECT WHERE NOT EXISTS pattern; nota: nuove audit tables uuid-PK SENZA entity_id (verified DB: uuid,entity_uuid,action,changed_at,changed_by,version,delta)
- crm/db-meta/patches/0003_crm_translations.sql — translations rows: (id serial omissible, uuid, key, language, value); crm.translations NO audit twin (verified DB) → no audit rows needed
- core/src/languages.ts:18-24 — canonical 7: en-GB en-US it-IT fr-FR es-ES de-DE pt-PT
- label_key self-consistency: la chiave memorizzata nella riga È la chiave in translations — convention shape crm.entities.{entity}.rows.{code}; uso table-verbatim customers_deleted_at_reasons
- engine enforcement: seed di tabelle audited DEVONO portare audit rows (migrations.mdx) — incluse

## ✅ ANOMALIA RISOLTA — gap PRECISO factory vs schema pipeline (2026-11-30, analisi completata)

**Controllo eseguito**: pre-wiring il compare PASSA ("no drift — no patch written") — il fallimento è causato specificamente dalle classi sintetiche. Wiring applicato non committato, in attesa.

**Meccanica verificata**:
- entity-annotation-extract.ts — TS compiler API sui sorgenti, mappa per NOME classe, chain extends risolta via type checker (funziona oggi per le dict reali: CustomerTypeEntity risolve code via chain a DictEntityBase, il cui sorgente È raggiungibile)
- build-entity-snapshot.ts:103 — lookup per entityClassName (=ctor.name) + propertyKey
- entity-ts-to-pg.ts resolvePgTypeForSchema: explicitPgType → semanticPin → jsTypePin → annotation → THROW

**Analisi colonna per colonna sulle sintetiche**:
- uuid (pgType uuid esplicito) ✓ · sort (pgType int4 esplicito) ✓ · condition/value (jsonb esplicito) ✓
- code @Column length 50 SENZA pgType — richiede annotation ✗ IL PUNTO DI FALLIMENTO
- label_key (dichiarata sulla sintetica) length 100 — stesso problema ✗

**IL GAP — due buchi distinti**:
1. chain anchor mancante: il nome della classe sintetica non è nella mappa (nessun file sorgente) — il lookup non può nemmeno INIZIARE la chain walk. A runtime la chain esiste (prototype chain) ma il lookup è statico per nome
2. annotazioni own-column impossibili: colonne dichiarate SULLA sintetica (label_key) non hanno annotazione in nessun sorgente — devono portare pgType esplicito

**Opzioni costate onestamente**:
- (b1) evoluzione pipeline in 2 parti: pgType esplicito su TUTTE le colonne sintetiche (factory, banale) + fallback runtime-ancestry nel lookup: se la classe manca dalla mappa, ri-ancora al primo antenato presente nella mappa (DictEntityBase — presente). Niente design:type — ri-ancora STATICA su antenato staticamente noto, deterministico, stessa semantica del decorator merge. Costo piccolo, autowire preservato al 100%, zero file generati
- (a) codegen file reali committati — zero modifiche pipeline ma step di codegen + file generati nel repo
- (c) companion authored a mano — rinnega autowire, scartata

**DECISIONE RATIFICATA (utente, 2026-11-30)**: (b2) — la factory marca le classi sintetiche con reflection metadata (`reasonCompanion` class-level, sopravvive transpilato); la schema pipeline riconosce il marchio e risolve le colonne via runtime cascade (esatta per la shape fissa factory-controllata: tutti pgType espliciti o pin deterministici — probe-verified: code=varchar(50), sort=int4, uuid=uuid, condition/value=jsonb, label_key=varchar(100)). Niente codegen. Le companion restano nello snapshot come tabelle normali → drift detection gratis. Precedente verificato: emit-sql-patch.ts:186 — audit tables sono fixed-shape template, mai classi scopribili.
Receipts chiave: build-entity-snapshot.ts:103/129-141 (strict vs fallback `c.pgType ?? c.inferredPgType`), entity-annotation-extract.ts (flattening ereditato via checker su classi reali — probe: DictEntityBase assente ma props appiattite sulle concrete), entity-ts-to-pg.ts semanticPin (no length pin — ma runtime cascade text+length→varchar deterministico).


### Ledger — seeds slice ✅ (turno completato)
- Seed patch 20261201090000 applicata+verificata DB: 6 vocab rows, 1 graph row (condition {field:deleted_at,op:IS NOT NULL}, value {kind:all}), audit rows 6+1, translations 49 (42 vocab + 7 field label), ledger crm.primebrick_database_patches status=applied atomic attempts=5
- INCIDENT risolto in-turno: translations_id_seq lag (5803 vs max 7006 — seed storici con id espliciti senza setval) → setval preventivo dentro la patch; pre-existing schema hygiene gap, fix contained
- Meccanismo apply: dev-watch restart del servizio applica le patch al boot; il run manuale successivo trova skipped — ledger è la fonte di verità (status/attempts/error)
- label_key pattern scelto: crm.entities.customers_deleted_at_reason.rows.{code} — self-consistent by construction (stored key = translation key); singularization convention seguita best-effort
- NEXT: null-test SQL translation nel filter compilation layer → zod double-enforcer (delete.single/delete.bulk) + anti-orphan → FE merged-dialog combobox op-confirm-reason (dove la spec E2E va green)


### Receipts — null-test SQL translation slice (turno corrente)
- dal-pg docs/dev-guide/query-dsl.mdx:120-131 — SqlOperator table: IS/IS NOT per NULL/TRUE/FALSE già vocabolario documentato
- dal-pg src/query/query-builder.ts:244-248 — downstream SQL compilation: IS+null → "left IS NULL" ESATTO; machinery già esistente, zero modifiche necessarie
- dal-pg src/query/list-filters.ts:108-123 DEFAULT_VALID_OPS (SQL-ish vocab), :68 VALUE_UNCHECKED_OPS, :145-182 translation loop — il compilation layer canonico wire→FilterExpr
- core src/list-filter-params.ts:82-131 — serializer UI-vocab→wire: contains/startsWith/endsWith→ILIKE patterns; :83-89 skip silenzioso valueless filters (GAP-1: null-test sparisce)
- core src/columns.ts:269-305 — getOperatorsForColumnType/Column: null tests MAI offerti (GAP-2); entity-meta.ts:561 MetaColumn.nullable derivato esiste per l'offerta column-aware
- fe FiltersPanel.svelte:367-374 addDisabled, :259-272 addAdvancedFilter value rejection, :546-575 value input template — valueless operators non gestiti (GAP-3)
- fe use-url-filters-sync.svelte.ts:113-124 — parse direction: ops ignoti cadono in advancedFilters correttamente (null-test roundtrip URL già ok)
- PROBE empirico (sessione): translateFilterConditions con op "contains"/"IS NULL"/"IS NOT NULL" → ValidationError; op "IS"+value null → FilterExpr corretto — verità acquisita senza teoria


### Ledger — null-test SQL translation slice ✅ (turno completato)
- Vertical end-to-end VERIFICATO sullo stack reale: IS NULL → total 135 esatto, IS NOT NULL → 8 righe esatte nel browser, wire verbatim op senza value param
- TRE layer nel vertical (non due come stimato): (1) serializer core list-filter-params (skip valueless + no null-test emission) (2) dal translateFilterConditions (valid ops + normalizzazione IS/IS NOT+null — downstream query-builder già esatto) (3) **zod ListFilterConditionSchema service-side — scoperto SOLO dalla prova del 9** (400 filters.0.value) — value optional + superRefine fail-closed (value required unless null-test)
- core: 41/41 columns+params tests, suite 289 passed; dal: 12/12 list-filters, regression 971/971; svelte-check 0/0
- FE FiltersPanel: null-test → no value input, addEnabled su solo campo, summaryValue vuoto, committed row rendering pulito
- DEBITO SCOPERTO (preesistente, non del turno): doppia navigazione deep-link consecutiva in-app → use-url-filters-sync riparse con id url-filter-N che ripartono da zero → each_key_duplicate crash in FilterBar — qualsiasi coppia di deep-link lo innesca, non specifico dei null-test. DA PIANIFICARE
- DEBITO SCOPERTO: ListFilterConditionSchema duplicato verbatim in crm E ai (vendored scaffolding) — fix applicato a entrambe, ma la duplicazione è drift-invitante — candidato consolidamento sdk
- INCIDENT in-turno risolto: check-standards violazioni nei miei spec (ext-json wire reads + wait budget) bloccavano il BOOT del dev server FE (predev gate — enforcement funzionante); fixati + lint EntityRecordSheet op unused; gate verde
- NOTE: docs/dev-guide/_extracted in core dirty preesistente non committato (non mio, lasciato); ui non toccato in questo turno
- NEXT: zod double-enforcer delete (reason obbligatoria service-side) + anti-orphan → FE merged-dialog combobox op-confirm-reason (dove la spec E2E va green)

## ▶ RESUME STATE (updated 2026-11-30 end of session)

**Done**: task 7 RED spec · 8a core engine · 8b COMPLETO (decorator+validazione, derivazione meta, factory, reflection-marker pipeline b2) · 8c-part-1 CRM wiring + DDL patch firmata+applicata — DB reale verificato (2 tabelle companion+audit, colonna customer). Anomalia pipeline risolta con decisione utente (b2 runtime-cascade, niente codegen).
(ELT filters gain null tests — the operators are already in the core vocabulary).
Then 8c crm binding+seeds (vocabulary: no_longer_needed, duplicate,
created_by_error, merged, gdpr_request, other — 7 languages; graph: 1 path
deleted_at IS NOT NULL → all + implicit default null), 8d fe merged-dialog
combobox (op-confirm-reason testid) + badge rendering.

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
| fe-v3/docs/dev-guide/components/entity-confirm-dialogs.mdx:1-60 | the 4 standard dialogs derive copy by convention; runEntityOp is the governed invoker; host is single in layout | the RED spec asserts the reason combobox INSIDE the one merged dialog — never a second dialog |
| entity-op-confirm-gate.spec.ts:100-145 | e2e conventions for the confirm gate: dialog by role, cancel/confirm by button role+name, request counting | the spec follows the same interaction contract on the customers ELT surface |
| dal entity-decorators.ts:925-959 | @IanaOf/@WriteOnce decorator registration shape | mirrored by the @ReasonOf contract the spec encodes |
| CardActions.svelte:97-200 | ELT row actions: ghost trigger (aria-label row_actions) → dropdown items by label | the spec drives delete through that contract |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-11-30 | crm compare+sign+migrate+DB verify | GREEN end-to-end | compare emette patch esatta; firmata dev-micha-3; applicata (1 applied 0 failed); DB reale: 2 tabelle companion + audit partizionati + customers.deleted_at_reason varchar null; snapshot tests 167/167 | seeds + null-test SQL + enforcer |
| 2026-11-30 | dal-pg: vitest reason-companions + constraints suites + tsc | GREEN | 7/7 factory tests; 165/165 combined; deriveReasonCompanionEntities + withReasonCompanions pushed; synthesized classes carry dict facet + exact shapes | 8b next: DDL/patches + null-test SQL translation |
| 2026-11-30 | dal-pg: vitest column-constraints + tsc | GREEN | 158/158 (6 new derivation tests); derivation: type badge + write_once + managed + default_visible:false in injectDerived; authored type mismatch = construction error; pushed | 8b next: auto-derived entity factory |
| 2026-11-30 | dal-pg: vitest ReasonOf + tsc | GREEN | 8/8 binding validation tests pass; 163/163 constraints suite; @ReasonOf decorator+resolution committed+pushed (dal) | 8b cont: meta derivation + factory |
| 2026-11-30 | core: vitest reason-graph + tsc + pnpm test | GREEN | 17/17 engine tests pass; full suite 281 passed 1 skipped; tsc clean; IS NULL/IS NOT NULL in FilterOperator vocabulary; committed+push ed (core) | task 8b dal-pg @ReasonOf |
| 2026-11-30 | npx playwright test crm-delete-reason -g "merged delete dialog" | RED exact-point confirmed | dialog renders today; getByTestId("op-confirm-reason") not found inside it — the contract point where implementation lands; row/actions/dialog all functional pre-contract | task 8a core engine |

> Continuation of `bugfix-customer-form-fields-and-bulk-rule.md` — the `@reason`
> concept was REGISTERED there (its :255-277, verbatim below) when
> `status_reason` was dropped as dead weight (task 7, ✅ 2026-11-30). The
> ratified scope note: "this is a multi-repo architecture feature of its own —
> it gets its own plan file when started". This IS that plan file. User-directed
> start 2026-11-30 — priority over the parent plan's residual dict/bulk tasks.

## Status: 🟠 WIP (TIC phase — machinery mapping not started) — Plan date: 2026-11-30

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC — map the `@IanaOf` machinery end-to-end as the closest precedent | ✅ done | 2026-11-30 | full map in TIC-1/3/6 — division of labour mirrored for @ReasonOf |
| 2 | TIC — the soft-delete flow TODAY: delete CTA → confirm dialog → write path that sets deleted_at; census every surface | ✅ done | 2026-11-30 | runEntityOp central gate, meta-driven confirm_key, single host; ALL surfaces ride it — merge point surgical |
| 3 | TIC — the dialog/confirm architecture: confirm-with-input shapes — verify reuse for the DIALOG MERGE | ✅ done | 2026-11-30 | host fully read; req IS the extension channel; merge = req.reason + anatomy combobox |
| 4 | TIC — enumerator vocabulary machinery: 2-level enumerators + badge-treated columns | ✅ done | 2026-11-30 | two shapes mapped: @Ref open dict refs + options_source closed governed; composition over invention |
| 5 | TOC — open questions presented to user, ratified answers recorded | ✅ done | 2026-11-30 | all questions answered across TIC-12..TIC-20: write-once+no-form-widget, one-reason-bulk, hidden-badge col, dict-shaped L2, conditions endgame, full autowire L1+L2, orphaning protection, default case, no-backward-recovery |
| 6 | design final: `@reason` class binding shape, meta derivation contract, write-path enforcement, dialog merge anatomy | ✅ done | 2026-11-30 | Part D — full contract written; 3 micro-decisions open for user |
| 7 | RED spec — end-user contract: deleting a customer asks WHY inside the same confirm dialog; the reason lands on the row | ✅ done | 2026-11-30 | 4 tests authored; RED exact-point confirmed on the live stack — combobox absent in the merged dialog |
| 8 | implementation + GREEN + prova del 9 + ledger + commits | 🔄 in progress | 2026-12-02 | 8a-8d done — full spec 5/5 GREEN on the real stack; REMAINING 8e: regression sweep (specs deleting customers without reasons now hit the mandate) + docs update |

### Receipts — task 8 TOC turn (2026-12-01 sera)
- workflow.md re-read — TOC execution only, no invention; drift/anomaly/workaround/initiative/confusion = STOP and ask (user directive verbatim this turn)
- plan Part D (line 1296-1462) — the final ratified contract: D1 decorator, D2 column contract (verbatim label_key stored), D3/D4 companions, D5 engine, D6 write-path (runEntityOp evaluates graph; crud_action-composed reason-aware delete), D7 lifecycle, D8 naming
- plan TIC-17 (line 1120-1158) — crud_action composition EXISTS sdk entity-router.ts:172-190: RPC route replaces standard op slot, meta/actions surface stays standard, shared dict logic never touched; real-time server-side protection, RFC7807 coded error
- plan TIC-18 (line 1160-1200) — REFINED semantics: orphaning-prevention not reference-existence; residual-active-set per referencing path; only ACTIVE paths protect; legitimate subset deletions pass
- plan TIC-19 (line 1207+) — two-pillar proof: deletion protection + write-time wiring validation; residual hole: L1 path RESTORE mirror-check
- plan TASK 8 decomposition (line 1454-1462) — build order 8a core / 8b dal / 8c us-crm / 8d fe / 8e green sweep; 8a+8b done, 8c seeds+DDL done, REMAINING: zod double-enforcer + anti-orphan (8c), fe (8d), sweep (8e)

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — the RATIFIED design (verbatim from the parent plan :255-277 — never re-ask)

- `@reason`-style class binding attachable to ANY column — auto-derives a
  `{source_field}_reason` TEXT column, badge-treated in meta, bound to a
  2-level enumerator graph.
- Graph semantics: L1 = the source field's own value partition (e.g. for
  `deleted_at`: NULL | DATE). A branch may have NO sub-reasons (then the
  reason writes NULL / is not asked) or an L2 enumerator vocabulary answering
  the branch question ("why are you deleting the customer?").
- REAL FIRST USE CASE — soft-delete reason on `deleted_at`: deleting a
  customer must ask the reason.
- DIALOG MERGE — user asked: avoid two dialogs for predictable vertical
  actions? **ANSWER: yes, merge** — any action whose write touches a
  @reason-bound field embeds the reason step INSIDE its own confirm dialog:
  one dialog, confirm copy + required reason combobox (L2 vocabulary of the
  branch the action leads into). The delete confirm becomes
  "sure? + why?" atomically. The dialog architecture already owns
  confirm-with-input shapes (action-chrome plan family) — verify reuse in TOC.
- SCOPE: multi-repo architecture feature — core (class binding), dal (meta
  derivation + DDL auto-derivation), us (crm first binding on deleted_at),
  fe (form/list rendering + dialog merge).

## Part B — TIC findings (fill as the mapping proceeds)

### TIC-1 — the @IanaOf template, layer by layer (2026-11-30)

- **Decorators live in `@primebrick/dal-pg`**, NOT core — entity imports
  (`us-v3/crm/src/domain/entities/customer_entity.ts:17-29`): Column, Entity,
  Key, Unique, SequenceField, IanaOf, WriteOnce, AuditTrail, EntityBase,
  Auditable, Clonable, **Deletable** — the delete capability is itself a class
  binding already.
- **@IanaOf direction**: the AUXILIARY column carries the binding naming its
  principal — `@IanaOf("onboarding_at")` on `onboarding_time_zone`
  (customer_entity.ts:91-94). Both columns are hand-authored.
- **⚠️ STRUCTURAL INVERSION for @reason**: the reason column is AUTO-DERIVED
  (ratified design) — it never exists at author time, so it CANNOT carry the
  decorator. The @reason binding MUST live on the SOURCE field
  (`@ReasonOf(...)` decorating `deleted_at`) — inverse direction vs IanaOf.
  This is the first design fact, derived not guessed.
- **dal meta derivation** (`dal-v3/src/meta/column-constraints.ts:124-127,
  183-187`): class bindings → instant→zone map → the served
  `datetime_iana_toggle` derives on the principal column. Enforcement
  :625-640 — hand-authoring the derived key THROWS at meta composition
  (boot-time fail-closed, precedent @SequenceField). @reason needs the same
  shape: derived `{source}_reason` column in meta + throw on hand-authored.
- **Freeze enforcement** lives in dal write path (write-once session:
  single-row repo.update + bulk pg_raise in-transaction) — @reason write
  semantics hook into the same layer.

### TIC-2 — soft-delete flow today (2026-11-30)

- **`Deletable` is a MIXIN, not a property decorator** —
  `customer_entity.ts:39`: `extends Clonable(Deletable(Auditable(EntityBase)))`.
  `dal-v3/src/entities/entity-base.ts:66-76`: the mixin contributes
  `deleted_at?: Date` + `deleted_by?` — both marked with
  `@DeletableField(DeletableFieldType.DELETED_AT/_BY)` — a SEMANTIC MARKER
  system already exists (`entity-decorators.ts:39` enum, :779 decorator).
- **⚠️ SECOND STRUCTURAL FACT**: `deleted_at` is mixin-inherited — it does
  NOT appear in the customer entity source, so a property-level `@ReasonOf`
  cannot decorate it there. Options for the first use case: (a) the binding
  lives INSIDE the Deletable mixin itself (universal soft-delete reason —
  opt-in per entity?), (b) a CLASS-level `@ReasonOf` decorator on the entity
  referencing the field by name or by semantic marker (DELETED_AT), (c)
  property-level @Reason for entity-authored fields + class-level for
  mixin-inherited ones. TOC question — user decides.
- **fe delete flow entry points** — `EntityDictPage.svelte:205,207`
  (canDelete/canBulkDelete capability gates), :1027 `delete.single`,
  :1078 `delete.bulk` — "governed delete.bulk path (confirm + soft-delete)".
  The confirm dialog anatomy itself: NEXT TIC slice (the merge target).
- Enumerator vocabulary machinery: NOT yet mapped (task 4).


## Part C — OPEN QUESTIONS for TOC (user decides, never guess)

1. **Binding shape for mixin-inherited fields** (the deleted_at case — THE
   first use case): (a) inside the Deletable mixin itself, (b) class-level
   `@ReasonOf` on the entity referencing the semantic marker/name, (c) both —
   property-level for authored fields + class-level for inherited ones.
2. Does the reason column follow the source field's write-once semantics
   (frozen once the branch is entered) or stay editable (correction of a
   misattributed reason)?
3. Bulk delete: ONE reason for the whole batch in the merged dialog, or is
   bulk excluded from @reason enforcement?
4. L1 partition meta-derived from the source field type (nullable instant →
   NULL | DATE) or explicitly authored per binding?
5. Where the reason renders in list/sheet: own hidden-by-default column or
   nested under the source field?
6. Universal vs opt-in: does EVERY deletable entity ask the delete reason
   once the mixin carries it, or per-entity opt-in?

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

### TIC-3 — USER DESIGN CORRECTIONS (2026-11-30, verbatim) + the mixin-constraint ANSWER

**User corrections to my TIC-in-progress — the architect revises the design:**
1. "questo solo perchè il campo ausiliario viene automaticamente generato, ma
   possiamo gestirla in modo più esplicito come ianaof" — the inversion worry
   existed ONLY because the auxiliary column was auto-generated in the first
   sketch. REVISION: the reason column is EXPLICITLY AUTHORED by the dev and
   carries the binding, EXACTLY like ianaof — `@ReasonOf("deleted_at")` on the
   authored `deleted_at_reason` column mirrors `@IanaOf("onboarding_at")` on
   `onboarding_time_zone`. The "auto-derives" clause of the original design
   now means: meta auto-derives the TREATMENT (badge, pairing, hiding, write
   semantics) — never the column's existence.
2. "non puoi toccare il mixin, il dev non può farlo, può usarlo, capiamo come"
   — the Deletable mixin is LIBRARY code: the consumer dev never modifies it.
   The open question was HOW to bind @reason to the inherited `deleted_at`.

**THE ANSWER — the machinery already exists (entity-decorators.ts:402-460):**
- `collectMetaChain` walks the prototype chain parent-first and
  `collectEntityColumnRegistrations` merges column registrations —
  **"parent-first, subclass last → wins on conflicts"** (docstring verbatim).
- So the consumer dev REDECLARES the inherited field in their own entity
  class — TypeScript allows it — attaching the additional binding decorator;
  the subclass registration wins for that key. The mixin is USED, never
  touched. The authored redeclaration for the delete case looks like:
  `@ReasonOf(...) @DeletableField(DELETED_AT) @Column(...) deleted_at?: Date`
  in the consumer entity — hmm, restating the full column config is required
  because the subclass registration REPLACES the inherited one wholesale
  (verify in design phase whether finer-grain merge is worth it — the
  restate-tax is real but explicit, and explicitness is the user's chosen
  direction anyway).
- For ENTITY-AUTHORED source fields the path is trivially the same minus the
  mixin dimension: authored reason column + `@ReasonOf("source")` binding.

**TOC question 1 is ANSWERED IN TIC** — no user decision needed on binding
shape anymore: explicit authored column + property-level `@ReasonOf` binding,
redeclared-in-consumer for mixin fields. Questions 2-6 remain open for TOC.

### 2026-11-30 — RATIFIED DOCTRINE (user, verbatim sense): declarative enrichment, NEVER auto-generated columns

**User-ratified doctrine — to be inserted in the relevant docs EVERYWHERE:**
entity enrichment happens through decorators (`@IanaOf`, `@ReasonOf`,
`@Ref`, …) — but columns are NEVER auto-generated. Columns MUST ALWAYS be
DECLARED — either by a base class (mixin) or in the entity class itself.
Rationale verbatim: "awareness over hidden behaviour — behaviours are
declarative, not convention or configuration. solo costruzione." Scope of the
ban: ONLY auto-generation of never-declared columns — meta-level derivation
of TREATMENT (pairing, badge, hiding, write semantics, enforcement) stays
the decorators' job.

**Naming ratified: `@ReasonOf`** — coherent with `@IanaOf` (NOT @Reason —
corrected twice by the user, this spelling is final).

**Design consequence locked**: the reason column is ALWAYS authored — for
entity-owned fields directly in the entity; for mixin-inherited fields via
subclass redeclaration (subclass-wins merge, entity-decorators.ts:402-460);
the `@ReasonOf("source_field")` property decorator rides the authored reason
column exactly like `@IanaOf("onboarding_at")` rides the authored zone
column.

### TIC-4 — the delete confirm architecture is CENTRALIZED and META-DRIVEN — the merge point is surgical (2026-11-30)

**Receipts (doc:line read before acting):**
- `fe-v3/docs/ai/entity-confirm-dialogs.md` + `dev-guide/components/entity-confirm-dialogs.mdx` (full) — 4 standard dialogs (Delete/BulkDelete/Restore/BulkRestore) in `src/lib/components/entity-list-table/dialogs/`; copy NEVER caller-passed — convention-derived from translation-key families (`system.entities.{entity}.singular/plural` + `app.common.{action}` templates).
- `fe-v3/src/lib/entity-list/use-entity-op.svelte.ts:8-16` — `runEntityOp` owns the mandatory confirm gate: any op whose `meta.actions[op].confirm_key` is set CANNOT run unconfirmed; the channel is module-level state rendered by ONE `<EntityOpConfirmHost>` in `(app)/+layout.svelte`. The invoker also owns endpoint resolution, MFA step-up, optimistic-concurrency version, RFC7807 surfacing.
- `EntityDictPage.svelte:1021-1096` — pages only DECLARE intent (`runEntityOp({op:'delete.single'|'delete.bulk', …, onDone: refresh})`) — zero confirm wiring per page. Bulk partitions pendings (local drop) vs saved rows (governed path).

**⚠️ DESIGN CRYSTALLIZATION — the merge is NOT a new dialog architecture:**
the confirm gate is already central, meta-driven, single-host. The @ReasonOf
merge becomes: meta derivation exposes the reason binding on the entity op →
`runEntityOp`'s confirm request carries the binding → the standard
Delete/BulkDelete dialog renders ONE additional required combobox (L2
vocabulary of the branch) before the confirm CTA enables. One change site in
the invoker + one anatomy extension in the dialog family — every surface
inherits it (list row action, sheet action, bulk) because they ALL ride the
invoker already.

### TIC-5 — vocabularies ARE dict entities (2026-11-30)

- The L2 reason vocabulary does not need a new persistence concept: CRM dict
  modules (`customer_types`, `company_dimensions`, `legal_forms`, …) ARE
  the enumerator vocabularies — rows of a dict entity. A reason vocabulary
  for the delete branch = a dict entity (authored explicitly, per the
  ratified doctrine) whose rows are the reasons.
- Badge treatment: meta closed-vocabulary enforcement exists
  (`column-constraints.ts:526-529` — presentation "link"|"badge" closed
  vocabulary; :698 badge in the authored-override whitelist).
- NEXT TIC slice: dict entity meta shape detail (how a dict binds as a
  field's vocabulary today — options_source machinery) + EntityOpConfirmHost
  internals for the exact combobox injection point.

### TIC-6 — vocabulary machinery + EntityOpConfirmHost injection point (2026-11-30) — TIC COMPLETE

**Vocabulary mechanisms — TWO coexisting shapes (receipts before conclusions):**
- `@Ref(entity)` — `entity-decorators.ts:825-830`: a trivial property
  decorator setting `refEntity` on the column registration. The vocabulary
  of a ref field IS the referenced entity's rows — OPEN, data-driven,
  authored per deployment. Dict entities (customer_types, legal_forms…) are
  consumed this way.
- `options_source` — CLOSED governed vocabulary (`column-constraints.ts:63`:
  `census.emits`, `census.callables`, `audit.actors`, `system.roles`,
  `iana.tzones`) — boot-validated (:227-229: undeclared source = throw).
  System-level universals, not business data.

**⚠️ DESIGN CRYSTALLIZATION — composition over invention:** the reason column
needs no new vocabulary mechanism: it is an authored TEXT/REF column whose L2
vocabulary binds through the EXISTING shapes — a `@Ref("delete_reasons")`-style
dict ref when the reasons are business-data rows, or plain text when the branch
is freeform. `@ReasonOf` adds ONLY what nothing else owns: the PAIRING to the
source field, the L1/L2 graph semantics, the write-path enforcement, the dialog
merge trigger. Exactly the @IanaOf division of labour.

**EntityOpConfirmHost — the exact injection point (`fe-v3/src/lib/entity-list/EntityOpConfirmHost.svelte`, full read):**
- Pure family×scope dispatcher: delete/restore × single/bulk + generic
  confirm_key ops reusing the delete anatomy. Props flow through `req`
  (the confirm request object) — entity, entities_ns, recordName, chrome,
  count, scopeChoice. **`req` IS the extension channel**: a
  `req.reason = { binding, vocabulary, required }` slot carries the merge
  without touching any page.
- `DeleteDialog` comes from `@primebrick/ui`; the bulk/restore twins live
  in fe `$lib/components/entity-list-table/dialogs` — asymmetry noted: the
  anatomy extension must land in BOTH homes or the single-dialog graduates
  first and the twins follow (verify in design phase).
- Busy state rides `entityOpState.busy`; mid-request dismiss refused —
  the reason combobox must respect the same busy contract.

### TIC SYNTHESIS — the how-to map for TOC and implementation

**What EXISTS and gets REUSED unchanged:**
1. Decorator machinery with prototype-chain merge (subclass-wins) —
   `entity-decorators.ts:402-460` — the mixin constraint is already solved.
2. Meta derivation + boot-time enforcement against hand-authored derived
   keys — `column-constraints.ts:584-640` (@IanaOf/@SequenceField precedent).
3. Write-path freeze machinery — single-row repo.update guards + bulk
   pg_raise in-transaction (write-once session work) — the reason write
   enforcement hooks the same layer.
4. `runEntityOp` central confirm gate + single host + meta-driven
   confirm_key — the dialog merge rides ONE channel.
5. `@Ref` vocabulary binding + dict entities — the L2 vocabulary.
6. ComboSelect with its full anatomy — the reason picker widget.

**What is NEW (the actual build surface):**
1. `@ReasonOf(sourceField)` decorator in dal entity-decorators — mirrors
   @IanaOf shape; carries the graph config (branch vocabularies).
2. dal meta derivation for the pair + boot enforcement (mirror :625-640).
3. The L1/L2 graph semantics — the genuinely novel concept: L1 = source
   field value partition; per-branch optional L2 vocabulary or freeform/null.
4. Write-path enforcement: when the write enters a branch whose reason is
   required, the reason must ride the same write (atomicity — same lesson
   as the ianaof pair).
5. fe: `req.reason` extension + dialog anatomy combobox in the Delete/
   BulkDelete family + disable-until-reason gating on the confirm CTA.
6. Meta-driven visibility: the reason column hidden-by-default in lists,
   write-once or editable per TOC answer.

**Nothing needs inventing in persistence, dialogs architecture, or
vocabulary plumbing — the build surface is the binding + the graph semantics
+ the merge wiring.**

## Part C — TOC answers (user-ratified 2026-11-30, verbatim) + change-mind verification

**Q2 write semantics — WRITE-ONCE, exactly like ianaof, BUT:** "con la
differenza che serve una domanda e una UX end-user complessa e non la
semplicazione single widget di ianaof. come per ianaof la colonna è visibile
ma non di default, è di tipo badge sempre, e le values sono tradotte (con una
dict enum page forse è la base ma non sufficiente? verificare come fornire le
anagrafiche reasons), e come per ianaof il campo stesso in form non ha widget
solo table cell". ⚠️ user flags: "potrebbe esserci un change-mind piccolo
rispetto al piano originale, verifica!"

**Q3 bulk — ONE reason for the whole batch** ("una reason per tutte!").

**Q4 L1 — USER DID NOT UNDERSTAND THE QUESTION** — verbatim: "non ho capito,
se parliamo di partizione non dovremmo parlare di index e del filter
sull'index? non sono correlate, analisi pigra e spiegata male". My framing
conflated DB-partition vocabulary with the graph's semantic branches —
re-framed below (TIC-7). DECISION STILL OPEN.

**Q5 rendering — own column, hidden-by-default + toggleable**; "possiamo fare
un seed di partenza ma è alla mercé dell'utente come 'tipi clienti'" — the
reasons anagrafica is USER-MANAGEABLE dict data like customer_types.

**Q6 opt-in — question was stupid, user answer is the law:** "la decl di una
entity è una e una solamente — come può essere dichiarato reasonof ma talvolta
non setto il campo, sulla base di che? la reason può essere NULL solo se il
suo percorso (dependant root/parent value) prevede null nel grafo a 2 livelli
che abbiamo teorizzato". Nullability is GRAPH-DRIVEN, never per-call optional.

### CHANGE-MIND VERIFICATION — original ratified design (Part A) vs TOC answers

| original design element | status after TOC | verdict |
|---|---|---|
| `@reason` CLASS binding | already superseded mid-TIC: `@ReasonOf` property decorator on the AUTHORED reason column (doctrine: never auto-generated columns) | change ratified BEFORE these answers |
| auto-derives `{source_field}_reason` column | DEAD — column is explicitly authored; DDL derives from authored columns as usual | change ratified before |
| badge-treated in meta | CONFIRMED — "è di tipo badge sempre" | aligned |
| DIALOG MERGE capture in confirm dialog | CONFIRMED and STRENGTHENED — with NO form widget, the merged action dialog is the ONLY capture path | aligned, sharper |
| — (nothing said about form editing) | **THE CHANGE-MIND, VERIFIED**: the original sketch never said "no form widget"; the answer now forbids it — the reason is NEVER form-editable, capture happens exactly once at the branch transition inside the action dialog. Write-once becomes structural, not just enforced | ⚠️ small change-mind confirmed, coherent with write-once |
| L2 enumerator vocabulary | REFINED — values are TRANSLATED; dict enum page is maybe the base but NOT sufficient (verification task below) | open verification |
| 2-level graph, NULL-legitimacy per branch | CONFIRMED + sharpened: NULL only where the graph allows (Q6) | aligned |

### Open verification spawned by Q2/Q5 — the reasons anagrafica
Is the dict machinery (EntityDictPage + translated rows) sufficient for the
reasons vocabulary, or what is missing? Investigate: how dict row labels are
translated TODAY (label_key convention), who can add rows, how user-added
rows get translations, seed machinery. → TIC-8 below.

### TIC-7 — Q4 RE-FRAMED honestly (the question I asked badly)

My original framing conflated DB-partition vocabulary with the graph's
semantic structure — the user rightly rejected it. What L1 actually is:

The theorized 2-level graph: **L1 = the branches of the source field's
STATE DOMAIN** — for `deleted_at`: state ABSENT (NULL, row alive) vs state
PRESENT (DATE, row deleted). The reason question attaches to the TRANSITION
into a state: "why did this field enter this state?". L2 = the per-branch
answer shape: closed vocabulary (dict ref), freeform text, or NULL/not-asked.

The REAL open decision: does the dev DECLARE the branch structure explicitly
in the binding — e.g. `@ReasonOf("deleted_at", { branches: { present: {
vocabulary: "delete_reasons", required: true }, absent: { reason: null } } })`
— or does the framework DERIVE the trivial null/non-null partition from the
column type automatically, with only L2 authored? Evidence pushing explicit:
(1) the ratified doctrine — declarative construction over hidden convention;
(2) the user's own Q6 answer: NULL-legitimacy "nel grafo a 2 livelli che
abbiamo teorizzato" — the graph is the law, so the graph must EXIST as a
declaration; (3) non-nullable source fields (status enums!) have NO trivial
partition — derivation only covers the nullable case anyway, a half-mechanism.
DECISION STILL OPEN — user decides.

### TIC-8 — VERIFICATION ANSWER: is the dict machinery sufficient for the reasons anagrafica? YES — and the user's doubt is answered with evidence

The full machinery map (all receipts verified 2026-11-30):

1. **`DictEntityBase`** (`dal-v3/src/entities/dict-entity-base.ts:1-74`) —
   the dict pattern IS already a governed base class: uuid PK + `code`
   (stable business key, unique, varchar 50) + `sort` (ordering) +
   Deletable/Auditable. `@Dict()` class marker → meta `dict` facet →
   `kind:"dict` page archetype — ONE declaration point. `label_key`
   deliberately NOT on the base: declared per-entity when rows are i18n-keyed
   (legal_forms uses `name_local` instead — two label strategies coexist).
2. **Runtime management EXISTS** — `EntityDictPage.svelte:3-4`: "a compact
   inline-editable list for dictionary/enum entities (rows add/edit in
   place)" — create/edit/delete/restore/reorder, capability-gated per op
   (:201-205). Immutable columns create-set then frozen (:156-159).
3. **⚠️ RUNTIME TRANSLATION EXISTS — the decisive receipt** —
   `EntityDictPage.svelte:176-180`: "`label_key` is rendered by the
   dedicated **TranslationKeyCell** (key pick/create over
   `*.entities.<tk>.rows.*`, `custom.*`-only create) and its languages CTA
   **queues translations into the standard pending-translations store,
   flushed on save**". A user adding a row at runtime creates a `custom.*`
   key AND authors its translations in every language — the deployment-time
   translation gap I hypothesized DOES NOT EXIST.
4. **Seeds via patches** — `0002_seed_config.sql:40-43`: rows with
   code+label_key+sort; translations in `0003_crm_translations.sql` per
   language. Exactly the "seed di partenza alla mercé dell'utente" of Q5.
5. **FE resolution contract** — `use-entity-ref-options.svelte.ts:97-110`:
   `translateMaybeKey` presence-checked; non-key values render VERBATIM
   (graceful for any legacy/freeform text); language switch re-translates
   without refetch.

**VERDICT: the dict enum page is not "the base but not sufficient" — it is
the COMPLETE machinery.** A `delete_reasons` dict = a new DictEntityBase
entity + module + translations seed: user-manageable, runtime-translated,
sortable, soft-deletable. NOTHING new to build for the vocabulary itself.
What the reasons need BEYOND the plain dict (the actual new surface): the
graph branch→vocabulary binding config, what the reason column STORES
(uuid ref vs label_key verbatim — affects rendering of rows whose dict row
is later deleted), and the capture path (merged dialog, never the form).

### TIC-9 — the per-type L1 switch model (user direction 2026-11-30, verbatim)

> "il principio di base della dict è perfetto per le reason ma dobbiamo
> capire come gestire i 2 livelli del grafo che dipendono dai valori di
> parent field. la complessità deriva dal fatto che a TIPO CAMPO corrisponde
> un modello grafo diverso a 2 livelli, dove quello che sta al primo livello
> deve essere condizionale sul valore, come se facessimo uno switch TS/JS"

**L1 is a SWITCH on the field's (destination) value; the switch SHAPE is a
function of the field TYPE.** The system type vocabulary
(`core/entity-meta.ts:236-249`): text, badge, boolean, color, date,
datetime, number, sparkline, ref, ref_count, avatar — plus the semantic
format layer. The honest per-type matrix:

| field shape | L1 switch arms | arm enumeration | example |
|---|---|---|---|
| nullable scalar (datetime/date/number/text) | `null` | `non-null` | FIXED, type-derived — 2 arms always | deleted_at: NULL↔DATE transitions (delete/restore!) |
| boolean | `true` | `false` (+ `null` if nullable) | FIXED, type-derived | "why is this flag being cleared?" |
| badge w/ closed governed vocab (`options_source`) | one arm PER VOCAB MEMBER | finite, known at declaration | status: active|suspended|closed — each its own L2 |
| ref/badge w/ DICT vocabulary | one arm PER DICT ROW — **DYNAMIC, user-manageable** | NOT enumerable at declaration time! | the hard case — see open point below |
| unbounded non-nullable scalar (name, quantity) | no value-partition exists — arms can't enumerate a continuous domain | the only honest arm is "any change" (and possibly "initial set") | "why are you changing the name?" |

**The genuinely hard cell: dict-backed fields.** The vocabulary rows are
user-manageable runtime data — the dev CANNOT author per-value L2 config at
declaration time because the values don't exist yet (and users add more).
Two honest model candidates:
- **(a) config-in-the-dict-row**: the reason binding lives ON the dict rows
  themselves — each row carries its own L2 shape (vocabulary ref / freeform /
  null). Recursive but uniform: dict rows are entities, entities carry
  columns, the config IS data. User-manageable like the rows themselves.
  The graph becomes data-driven end to end.
- **(b) declaration-time pattern + default arm**: the binding declares a
  DEFAULT L2 for all arms + optional per-code overrides for the rows known
  at declaration; user-added rows fall to the default arm. Simpler, but
  per-row nuance requires redeploy.

**Second insight surfaced by the matrix: arms are TRANSITIONS, not states.**
`deleted_at` NULL→DATE (delete) and DATE→NULL (restore) are BOTH transitions
that can ask a reason — "why are you deleting?" AND "why are you restoring?"
The switch is on the DESTINATION value: entering `non-null` = the delete
branch, entering `null` = the restore branch. Create-time initial set is a
transition from nothing — decide whether it asks (probably branch-config).

**What is FIXED and needs no decision**: for nullable scalars, booleans,
closed-vocab badges the arm STRUCTURE is fully type-derived — no hidden
convention, it is the type contract itself, as mechanical as the TS switch
the user cited. What needs authoring/deciding is only the L2 shape per arm.

**OPEN for user ratification:**
1. dict-backed fields: config-in-the-dict-row (a) vs declaration+default (b)?
   — the answer shapes where the graph config LIVES (data vs declaration)
2. do BOTH directions of a transition ask (delete AND restore), or is the
   graph free to configure each arm independently? (presumably: per-arm
   config, since arms already carry their own L2 shape — the question is
   whether the FIRST use case wants the restore reason too)

### TIC-10 — the conditions-engine endgame (user direction 2026-11-30, verbatim) + alignment analysis

**User direction verbatim:**
> "iniziamo così in modo semplice, direi (a), ma sappi che mentre sono
> d'accordo sul fatto che il grafo non sia binded ma determinato dall'utente,
> e che partiamo facili, ricordati che poi dopo dobbiamo consentire l'utente
> di creare le CONDITIONS a suo piacimento. Per farlo useremo una tecnica
> molto simile al widget per creare i filtri di un trigger: utente seleziona
> il campo (forse anche la entity se non è in qualche modo predefinita) per
> il quale fare L1+L2 (filtrato per quelli che hanno @reasonof) e in questo
> modo sappiamo il TIPO campo, poi operatore di condizione valido per il
> tipo campo (abbiamo già tutte queste logiche anche nei filtri standard e
> avanzati di elt, niente da inventare e copia e incollare, tutto DRY), e
> valore o set di valori accettati, il true di questa condizione deve poter
> specificare quali reasons sono selezionabili dall'utente, fintanto che
> anche NIENTE è un percorso valido. all'interno di questo deve essere
> esprimibile la semplicità della tua matrice."
> "ridotto ai minimi termini è sempre: SE IL CAMPO ROOT/PARENT CAMBIA ALLORA
> FAI LA DOMANDA DELLA REASON AMMESO CHE LA REASON NON DEBBA ESSERE NULL
> COME PREVISTO DAL GRAFO — l'unico braccio onesto è 'ogni modifica'.
> intercettare una change su un campo sotto osservazione, decidere se far
> apparire la dialog o meno sulla base del suo grafo, e arricchire il
> payload da mandare alle API (e lato BE/US lo zod deve verificare come per
> ianaof che arrivino entrambi insieme se previsto dal grafo altrimenti
> validation error — impossibile già da FE ma doppio enforcer FE+BE per
> costruzione). l'analisi del grafo è quella cosa simil-like-switch dinamica
> che funge da motore di valutazione che risponde alla domanda 'quali sono
> i reasons per il valore X di parent field valutando una a una le
> condizioni espresse nel grafo?' (short-circuit al primo match)"
> "sui bool true e false e null sono 3 percorsi diversi o possono essere
> false e null lo stesso path" — and: "Niente ci impedisce di creare una
> CLASS BASE DEDICATA per questo caso a supporto di reasonof che deriva da
> DictEntity, così come ConfigEntry deriva da DictEntity […] magari una
> page kind dedicata? anche se preferirei spremere la dict page se
> riusciamo e ha senso."

**ALIGNMENT ANSWER (user asked: does this match what I had in mind?) —
YES, and it is STRICTLY BETTER than the transition-arm model I had.** I was
still thinking arms-declared-on-the-binding; the user's reduction replaces
the whole arm machinery with ONE uniform rule: the trigger is ALWAYS the
change interception; the graph is an ordered condition list evaluated
against the destination value, short-circuit first match; the match yields
the selectable reason set — empty set = no dialog, write proceeds clean.
The matrix is not contradicted — it becomes the DEFAULT GRAPH per type,
expressible as factory conditions inside the same engine:

| matrix row | equivalent default graph (conditions) |
|---|---|
| nullable scalar | `IS NULL → (restore vocab or nothing)` ; catch-all `non-null → delete vocab` |
| boolean — 3 arms | `= true → X` ; `= false → Y` ; `IS NULL → nothing` |
| boolean — collapsed (the user's observation) | `!= true → …` collapses false+null in ONE arm — THE CONDITIONS SYSTEM MAKES THE 2-vs-3 ARMS QUESTION A USER CHOICE, not a type-system dictate. That is exactly what the user meant |
| closed-vocab badge | one `= member` condition per member |
| unbounded scalar | zero conditions = the catch-all — "ogni modifica" IS the degenerate graph with no conditions |

**RECEIPTS — the DRY machinery census (verified 2026-11-30):**
1. **`RuleFilterEditor.svelte` EXISTS** (fe-v3 entity-form) — the trigger
   filter composer the user remembered: field+operator+value → committed
   badges, X-removes, schema-driven per-leaf operator derivation
   (`opsForLeaf`). BUT: it resolves against JSON payload_schemas with its
   OWN operator vocabulary (`eq/neq/exists/contains/gt/lt`) — a second
   operator system alongside ELT's.
2. **ELT operator machinery** (`core/columns.ts:269-306`):
   `getOperatorsForColumnType` per-type sets +
   `getOperatorsForColumn` column-aware refinement (options_source/ref →
   equality-only). This is the right semantic source for the reason engine
   — conditions evaluate ENTITY FIELD values (MetaColumn-typed), not JSON
   payloads. The composer ANATOMY can mirror RuleFilterEditor/ELT advanced
   filters; the operator derivation must ride the MetaColumn one.
3. **⚠️ THE NULL-TEST GAP**: `FilterOperator` (`core/list.ts:30-39`) is
   `= != > < >= <= contains startsWith endsWith BETWEEN` — NO null-test
   operator exists. The FIRST use case (deleted_at: null vs non-null) IS a
   null-test. The vocabulary must grow additively (`IS NULL`/`IS NOT NULL`
   — or `exists`-style) — additive literals are the sanctioned non-breaking
   evolution path. This is the one genuine invention point in an otherwise
   fully-DRY picture.
4. **ConfigEntityBase does NOT derive from DictEntityBase** — verified
   `config-entity-base.ts:39-40`: both independently extend
   `Deletable(Auditable(EntityBase))` (the dict docstring itself flags the
   re-basing as a future migration decision). The user's recollection was
   slightly off — reported per honesty doctrine; the DIRECTION (a dedicated
   base class for reasons) remains fully valid.

**The evaluation engine shape that falls out**: ONE pure function shared
FE/BE (core or dal — the DRY double-enforcer): `(graph, oldValue, newValue)
→ { ask: reasonSet } | { skip: true }`. FE uses it to decide the dialog +
payload enrichment; BE/US zod uses the SAME function to validate the pair
— validation error when the graph demands a reason the payload lacks or
when the payload carries a reason outside the matched set. The graph is
runtime data (user-authored) → both sides load the same rows.

**OPEN design questions now crystallized for TOC-2:**
1. Data shape of the simple start: reasons as pure dict rows + the branch
   binding WHERE? (a-minimal: a branch designator column on the reason row;
   a-conditions: even the simple start modeled as seed condition rows —
   more uniform with the endgame, slightly more machinery day one)
2. Dedicated `ReasonEntityBase` extends DictEntityBase (label_key + the
   graph-binding columns) vs plain per-entity authoring — and dict-page
   squeeze vs dedicated page kind (user prefers squeezing the dict page
   if sensible)
3. The null-test operator addition to the shared vocabulary — naming and
   wire shape (affects ELT filters too — they gain null filtering for free)

### TIC-11 — the pure-dict DRY elevation: honest pro/con analysis (user direction 2026-11-30, verbatim)

**User direction verbatim:**
> "ReasonEntityBase è una PURA DICT ENTITY, dove VALUE è il riferimento a
> un'altra ENTITY, anch'essa DICT ENTITY, che contiene solo i valori
> possibili per quella condizione X, ma tutta lazy — è l'utente che deve
> montarla in più parti: deve fare la dict delle reasons, una o più in base
> ai path che deve mappare, e poi deve andare a creare la [L1] specificando
> la condizione (extra? standard per le dict?) e il DICT nel suo value.
> Questo è sicuramente più macchinoso per l'utente [ma:] nessuna nuova
> entity reale — niente nuovi facade o meta o nav, tutto come ora; a
> livello FE per recuperare la lista delle domande basta la GET della dict
> entity che l'engine dirà di richiamare; il grafo è dato dalla somma degli
> extra della dict entity L1, costruibile con una get all (magari una
> proiezione jsonb, da verificare — ma anche se lo monta il FE al volo va
> bene uguale); l'utente è obbligato a organizzare il pensiero prima di
> partire in quarta con condizioni assurde e non perseguibili. E per
> renderlo perfetto il VALUE della dict L1 può essere NULL (la condizione
> porta NULL su L2, niente dialog), oppure un preciso elemento singolo di
> una selezionata dict L2 (imposta L2 secco e niente dialog), oppure un
> subset della dict L2 — l'utente si organizza come desidera: diverse dict
> L2 per path (lineare), oppure un'unica dict L2 e subset per path. […]
> valutiamo bene pro e contro di fare o non fare ReasonEntityBase, forse
> non serve e abbiamo di più, no? — non assecondarmi o essere pigro!"

**VERIFIED FACTS first (receipts):**
- **DictEntityBase extensibility is PROVEN in production, not theory**:
  10 CRM entities extend it today (customer_type, legal_form, account_kind,
  company_dimension, consent_type, contact_type, customer_link_type,
  local_address_type + 2 more) — several with substantial extras
  (legal_forms: country/elf_code/name_local/abbreviation/status). The
  user's requirement "dobbiamo comprovare la sua estendibilità" is already
  satisfied by the census — the coercion plan for ConfigEntity is the
  pending consumer, not the proof.
- **⚠️ NO pure operator evaluator exists anywhere**: the ELT FilterOperators
  are SQL-translated server-side; RuleFilter's matchFilter evaluates the
  RuleOp vocabulary over JSON payloads, not FilterOperator over typed
  entity-field values. The evaluation engine is NEW CODE in EVERY option —
  small pure function in core, but honest to count it.

**THE HONEST ANALYSIS (non-piggy, as ordered):**

**Where the user is RIGHT — and it's the load-bearing part:**
1. ReasonEntityBase as BEHAVIORAL architecture is unnecessary. Everything
   expensive is already free: CRUD facades, meta serving, dict pages, nav,
   translations runtime-editable, soft-delete+audit on graph rows,
   capability gates. Building bespoke machinery would be waste.
2. **A pro the user did NOT list: `sort` IS the precedence**. The
   short-circuit order of the graph is the dict's own ordering column —
   reorder CTAs in the dict page become graph-precedence editing for free.
   This is the single most elegant fit in the whole design.
3. The forced-thought property is real product value: assembling L2-first
   then L1 prevents write-only conditions.
4. The NULL/single/subset polymorphism of VALUE covers the full semantics
   with zero dialog-engine special cases — including the subtle one:
   single-fixed AUTO-WRITES the reason with no dialog (semantically sound:
   the graph is the user's law — if they configure fixed, they mean it).

**Where the claim needs HONEST refinement:**
1. "Nessuna nuova entity reale" is overstated in the letter, true in the
   spirit. Entity DECLARATIONS still exist: the L1 graph dict is a declared
   class with extra columns (condition jsonb + the polymorphic value) —
   there is no shapeless pure-dict, because DictEntityBase carries only
   uuid/code/sort and the condition must live in a TYPED column to be
   zod-validated at write time. What is truly avoided is BEHAVIORAL
   novelty: zero new facades/meta-derivation/page-archetypes/nav — the
   declarations are flat data shapes, cheap and boring. Whether a thin
   shared base collects those extras is a COMPOSITION choice (reuse across
   bindings), not an architecture choice.
2. **The polymorphic VALUE encoding is THE hard design problem**, and it
   is hard in both options: NULL | single-row | row-subset | whole-dict in
   ONE column demands jsonb — and jsonb references carry NO database
   referential integrity. Soft-deleting an L2 row leaves dangling refs the
   engine must tolerate (define semantics: row vanishes from the offered
   set — graceful — but a FIXED single-ref vanishing means the auto-write
   silently stops). Alternative honest simplification: v1 encodes only
   NULL | whole-dict | single-fixed; subsets are achieved by multiple L2
   dicts (the user's own "linear" organization). The subset-in-one-dict
   organization then becomes a later additive encoding. USER DECIDES —
   the capability loss is real but the encoding is dramatically simpler.
3. **Condition type-coherence validation is real work in BOTH options**:
   a condition row declaring `>` on a text field or an enum value outside
   the vocabulary must be rejected at write time — the service knows the
   parent field's meta, so enforcement is possible, but it is new zod
   machinery (structural validity comes free with the jsonb schema;
   SEMANTIC validity vs the target field type does not).
4. The binding→graph link needs a declared home: either the decorator
   carries the graph-dict identity (`@ReasonOf("deleted_at", …)`) or the
   L1 rows carry the entity+field discriminator themselves (ONE system
   graph dict for all bindings — maximal runtime-ness, the dict page then
   needs per-binding filtering for sane UX). Both coherent; the
   discriminator shape matches the user's own condition-builder UX sketch
   ("utente seleziona il campo filtrato per quelli con @reasonof").

**VERDICT — my actual opinion, asked for explicitly:** the user's instinct
is correct, and I say it because the evidence forces it, not to please:
NOT building ReasonEntityBase-as-machinery gives strictly more for
strictly less. The build surface shrinks to: (a) one or few flat dict
entity declarations with typed extras; (b) the pure evaluation engine in
core — new but small; (c) condition semantic validation at write time;
(d) the dialog merge + payload enrichment + zod pair-enforcement — which
every option needed anyway. The genuine design decisions left are the
VALUE encoding (subset now vs later) and the binding-link shape — both
user decisions, both recorded above.

### TIC-12 — D1 DECIDED + D2 CORRECTED (user 2026-11-30, verbatim)

**D1 — subset NOW, not later:** "ora, altrimenti creiamo nuovo debito ne
sono sicuro! che poi cerchi di difendere per mesi!" — the polymorphic VALUE
encoding ships complete from v1: NULL | single-fixed | subset | whole-dict.
The jsonb-reference integrity question must be answered in design, not
deferred.

**D2 — MY QUESTION WAS WRONG, user correction verbatim:**
> "no, allora non ci siamo capiti, il grafo è derivato dagli extra del
> dict !!!! non serve più costruire l'intero grafo, basta solo valutare gli
> extra di L1, perchè L2 è sempre in lazy loading, forse ti manca un pezzo
> importante di tutto quello che ho detto."

**The correction, internalized — what I got wrong:** I framed a
binding→graph LINKING problem (where does the graph live, how is it
built). There IS no graph object and no construction step. The rows of the
L1 dict ARE the graph; evaluation iterates their extras directly in sort
order; L2 is NEVER touched unless a row matches — and even then only the
VALUE shape decides: NULL/single-fixed need no fetch at all, subset/whole
lazy-load the L2 rows at that moment. "Una get all" of L1 + direct
evaluation is the whole engine input phase.

**REPLAY of the end-to-end model as now understood (validation pending —
the user suspects a piece is still missing):**
1. `@ReasonOf("deleted_at")` on the authored reason column marks the
   binding — the parent field becomes watched.
2. A write transitions the watched field to new value X.
3. The engine fetches the L1 rows serving (entity, field) — dict-sized,
   "una get all" — and evaluates their extras in `sort` order:
   condition match on X? → short-circuit first match.
4. First-match row's VALUE decides: NULL → no dialog, reason NULL;
   single-fixed → no dialog, reason auto-written; subset/whole-dict →
   LAZY L2 fetch NOW, dialog offers exactly those rows, user picks,
   payload enriched.
5. No match → no dialog (the null path — verify: is unmatched an error
   or silence? OPEN micro-question).
6. BE/US validates with the same evaluation before writing — double
   enforcer by construction.

**Points where my understanding is still unverified (NOT guesses — the
questions for the user):**
- Q-Scope: how are L1 rows scoped to (entity, field)? (a) discriminator
  extras on each row — ONE system-wide L1 dict; (b) one L1 dict per
  binding. The "utente seleziona il campo filtrato per @reasonof" sketch
  suggests (a), but unverified.
- Q-L2-identity: when the user "fa la dict delle reasons, una o più" —
  are L2 vocabularies separate declared dict entities (customer_types
  style), or named GROUPS of rows inside ONE shared reasons dict?

### TIC-13 — Q-L2 DECIDED + Q-Scope comparative analysis (user direction 2026-11-30, verbatim)

**Q-L2-ID — DECIDED, verbatim:** "si sono come le customer type, niente di
eccezionale, puro riuso di dict enum secondo me, non serve altro, non è una
cosa di sistema — l'L2 è totalmente lato utente e quindi confinarla ad
un'unica entità per tutti in questo caso non mi sembra corretto, è anti
arch e anti quello che ho detto io: l'utente può organizzarsi come vuole".
L2 vocabularies = module dict entities (customer_types style), user-owned,
unbounded in number and organization. CLOSED.

**Q-Scope — user direction verbatim:** "nella mia testa ogni dict entity
creata appositamente per configurare la @reasonof di una entity e di un
specifico campo, quindi verticale e mappata 1:1 — ma anche l'idea di fare
un'unica entità di mapping per tutte le entity+field non mi dispiace, anzi
potrebbe semplificare — dobbiamo capire le implicazioni, vantaggi,
svantaggi, sia di A che di B, sono entrambe soluzioni valide. tutto dipende
da come le presentiamo in UX e UI allo user!"
(A = single mapping entity for all bindings, discriminator rows;
B = per-binding vertical dict 1:1 — the user's native model)

**THE COMPARATIVE ANALYSIS (evidence-grounded, UX-lens as ordered):**

*Dimension 1 — service locality & the double-enforcer (the hardest technical
fact).* us-v3 is multi-service (crm, emailsender, job-handler, boilerplate,
ai — verified census), each owning its entities and schema. The zod
double-enforcer must evaluate the graph INSIDE the service owning the
watched entity, at write-validation time. A truly system-wide single graph
table forces cross-service reads (or replication) at every validated write
— architectural friction against the service-ownership boundary. Option A
can exist at most PER-SERVICE. B is naturally service-local: the graph
lives in the same module/DB as its entity — validation is a local read.

*Dimension 2 — ordering semantics.* `sort` in DictEntityBase is
whole-table; the reorder machinery (EntityDictPage order_field convention)
assumes it. In A, rows of DIFFERENT bindings share one table — precedence
must be per-binding-partition, so reorder becomes partition-aware: real
complication in machinery that today is simple. In B the table IS the
graph — sort semantics exactly as designed, zero adaptation.

*Dimension 3 — UX chrome cost (the user's decisive lens).* B: each graph
is a plain dict page in module nav — zero new page machinery, and the
condition composer SIMPLIFIES because the field is fixed per page: the row
editor needs only operator+value+value-ref, no entity/field picker at all.
A: the unified console matches the user's original condition-builder sketch
(pick entity+field filtered by @ReasonOf, then its rows) — but the plain
dict page can't serve it as-is (the archetype fixes the entity by route):
A needs NEW chrome — the binding picker — either a custom page or a dict
archetype variant. Honest cost inversion: B is heavier in declarations
(one entity per binding), A is heavier in UI machinery (the picker-first
console).

*Dimension 4 — proliferation vs centralization.* B proliferates small
tables/nav entries per watched field; A centralizes and gives a
cross-cutting governance view of every reason config in one list.
Symmetric truth, no winner — depends on how many bindings a deployment
will realistically carry (today: exactly one).

*Dimension 5 — the symmetry with the user's OWN L2 decision.* The user
rejected system-wide confinement for L2 because vocabulary is user-owned
data — "anti arch". L1 graph rows are ALSO user-authored configuration —
but with one honest asymmetry: the binding itself is code-declared (the
decorator lives in the entity class), so graph config is inherently
closer to the deployment than pure vocabulary. The L2 verdict does not
mechanically transfer — but the spirit (user data stays module-side,
user-organized) is a point for B.

**⚠️ THE CONVERGENCE CRYSTALLIZATION:** once service-locality is enforced,
A-per-service and B differ ONLY in table granularity — one generic-shaped
table per service with discriminators vs one table per binding. Both use
the SAME row shape (condition + polymorphic value + ordering). Which means:
the shape design is shared either way; the decision is purely (a) table
granularity, (b) the UX presentation — exactly as the user framed it. And
a hybrid exists naturally: the generic shape as a shared base class,
instantiated per-binding (B) — if a deployment ever needs the console
view, a cross-entity read can aggregate without schema migration.

### TIC-14 — Q-Scope DECIDED: option B + the UX unlock point (user 2026-11-30, verbatim)

**Q-Scope — DECIDED: option B** — per-binding vertical L1 dict, 1:1 with
the (entity, field) binding. User direction on the UX unlock, verbatim:
> "Ok per B, a livello UX però se un utente non crea nuove DICT ENTITY, ne
> gestisce il contenuto, e allo stesso modo oggi la dict entity non ha una
> page con il quale chiedere ENTITY e FIELD da applicare, non so se mi
> spiego, questo è il punto da sbloccare, qui possiamo essere creativi ma
> nel limite di quello che la ARCH supporta, se vogliamo fare nuove
> feature aggiuntive a supporto va bene ma quelle vanno prima discusse."

**Constraints ratified in this message:**
- runtime users manage CONTENT of dict entities, never create entity types
- the UX design space must stay within what the arch supports today
- new supporting features are allowed but MUST be discussed before building

**THE UNLOCK POINT — readings being verified with the user (never guess):**
- (reading 1) the binding wiring is code-declared and implicit in B — the
  dict page has no surface showing WHICH entity+field the graph serves;
  the unlock = how the binding is surfaced/presented in UX (meta-derived
  read-only chrome is the arch-native candidate — same derivation channel
  as datetime_iana_toggle)
- (reading 2) the condition operands: in B the watched field is fixed —
  but can a condition reference OTHER fields of the record ("when status
  changes, IF customer is a company THEN reasons X")? That would need
  entity+field selection inside each condition row — a much richer model
  than the switch-on-watched-value. If this is the intent, the condition
  composer needs the field picker after all, and B's simplification
  partially evaporates.
- (reading 3) the future condition-builder console has no home in today's
  dict page archetype — where does it live.
CLARIFICATION PENDING — the user was asked which reading matches.

### TIC-15 — the master question answered: autowired vs user responsibility (user direction 2026-11-30, verbatim)

**User verbatim (the master question):**
> "tutte, il punto è: come fa l'utente a creare delle dict entity L1, visto
> che normalmente le entity sono solo dichiarative? questo implica che per
> ogni @reasonof field debba esistere in automatico una entity dict
> dedicata under the hood, come le audit tables? perché altrimenti
> all'utente servirebbe creare una dict page, che però contraddice il fatto
> che le entity sono dichiarate a code time e non a runtime. il tutto si
> semplifica con la domanda: come fa un utente a creare o gestire una dict
> entity L1 e il relativo grafo, ed è l'utente responsabile di sapere per
> quale entity + field? e ancora se è l'utente a fare questo, dove e come
> lo fa? Cosa è autowired e under the hood (convention by design per
> costruzione) e dove inizia la responsabilità dell'utente e cosa dell'FE
> riusiamo e cosa dobbiamo aggiungere?"
All three readings confirmed as part of the point ("tutte") — including
conditions referencing fields beyond the watched one.

**FEASIBILITY RECEIPTS (verified 2026-11-30):**
1. **Nav derivation is TOTAL** — `us-v3/crm/src/nav-declaration.ts:28-36`:
   `deriveEntityNav` reads the SAME entity declarations serving the routes
   and emits leaves for every standard entity, **dict leaves under
   settings automatically**; authored entries are cosmetic-only overrides
   (icon/order). A declared graph dict gets its settings nav leaf with
   ZERO additional wiring.
2. **The audit precedent shape** — `dal-v3/src/audit/audit-log-entity.ts`:
   audit uses ONE generic entity class + `tableName` override — proof
   that per-entity companion tables are a ratified arch pattern. The
   graph dict needs FULL serving though (meta/routes/pages) — the audit
   port shape is insufficient; the derivation must produce real entity
   registrations instead.
3. **The registry is an explicit class array** —
   `us-v3/crm/src/domain/entities/registry.ts:27-46`: everything
   downstream (DDL compare, meta serving, routes, nav) reads the SAME
   registry. The auto-derivation hook is exact: a factory scans the
   registry for `@ReasonOf` bindings, synthesizes companion graph entity
   classes (programmatic decorator application — decorators are plain
   functions), appends them to the registry. The whole serving chain
   lights up unchanged.
4. **Doctrine check PASSED**: the ratified doctrine forbids auto-generated
   COLUMNS in the entity model — never declared ones. Companion
   infrastructure ENTITIES are outside its scope by the user's own words
   ("mi riferisco solo ed esclusivamente a logiche di auto generazione di
   colonne"), and the user cites audit tables as the model themselves.

**THE PROPOSAL — autowired vs responsibility split:**

*Autowired under the hood (convention by design — the ONLY manual act is
the decorator):*
- dev declares `@ReasonOf("deleted_at")` on the authored reason column
- service load: registry-scanning factory synthesizes
  `{entity}_{field}_reason_graph` — concrete class over a shared abstract
  shape (DictEntityBase + condition jsonb + polymorphic value jsonb)
- DDL compare derives the table (standard patch flow); meta serving,
  entity CRUD routes, dict facet — all derived; nav settings leaf —
  automatic per total derivation; dict page renders it
- page chrome surfaces the binding read-only (meta-derived — same channel
  as datetime_iana_toggle); FE dialog interception meta-driven; BE zod
  pair-enforcement meta-derived

*User responsibility (runtime, never entity creation):*
- manage ROWS of the graph: conditions, value wiring, ordering (sort =
  precedence); never picks entity+field — fixed per graph, surfaced
  read-only
- manage ROWS + translations of L2 vocabularies

**⚠️ THE L2 CREATION TENSION — the same master question one level down,
surfaced honestly:** if users never create entity types, how do NEW L2
vocabularies come to exist? Two honest shapes:
- (α) dev declares vocabulary dicts per need (customer_types style) —
  dev-gated, fully consistent with every existing dict; "organizzarsi
  come vuole" then lives in row/subset organization within declared dicts
- (β) ONE generic reasons-vocabulary dict shape PER MODULE (NOT
  system-wide — the user's anti-arch rejection targeted system-wide
  confinement), users create vocabulary rows carrying a group/vocabulary
  key — runtime-free organization, but subset/group semantics move into
  row data
USER DECISION — both recorded.

**FE reuse vs add (within-arch, per user constraint):**
- REUSE wholesale: dict page archetype, nav derivation, reorder-as-
  precedence, runtime translations, capability gates, soft-delete/audit
  on graph rows, the merged confirm dialog channel
- ADD (new machinery, no new architecture): (1) condition composer row
  chrome — anatomy mirrors RuleFilterEditor/ELT advanced, operator
  derivation from core + null-test addition; (2) polymorphic value-ref
  editor chrome; (3) binding surfacing chrome; (4) dialog merge
  interception + lazy L2 resolution; (5) the evaluation engine in core;
  (6) the registry-scanning factory in dal
- READING-2 consequence (conditions referencing any field of the record):
  the composer needs the field picker within the entity after all; the
  engine signature generalizes to record context (old/new). Cross-ENTITY
  conditions — a further leap, discuss-first per user constraint.

### TIC-16 — FULL AUTOWIRE ratified: both L1 AND L2 auto-derived (user direction 2026-11-30, verbatim)

**User verbatim:**
> "se il dev è già responsabile di dover dichiarare @reasonof vuol dire che
> sta utilizzando la feature per motivi di business, non tanto per giocare.
> questo implica che se il dev deve anche decidere la struttura, non il
> contenuto, del dict L2 allora viene meno la capacità dell'utente di
> organizzarsi come vuole, perché purtroppo l'ha già deciso a monte il dev,
> è inevitabile mi pare. allora se la entity L1 viene auto creata come le
> audit, che valore ha chiedere al dev di darmi la dict L2, creiamo per
> costruzione anche quella, no? {entity}_{field}_reasons ad esempio. a
> questo punto l'utente deve solo creare reasons e path e il value può
> essere NULL, SINGLE VALUE, o SUBSET, ma non può più specificare una DICT
> ENTITY, non ha più senso, e questo tiene chiuso l'assioma che le entity
> sono sempre declared e non create a runtime. ti torna? credo anche che
> semplifichi e rafforzi l'autowire, che dici?"

**DECIDED — the model converges:**
- BOTH companion entities auto-derived per binding:
  `{entity}_{field}_reason_graph` (L1) + `{entity}_{field}_reasons` (L2)
- The user creates CONTENT only: reasons (L2 rows) and paths (L1 rows)
- VALUE polymorphism loses the entity dimension entirely: **NULL |
  SINGLE-row-ref | SUBSET-of-rows** — all references intra-dict, the
  whole-dict/entity-reference shape is dead ("non ha più senso")
- The axiom closes tight: entities always declared/derived by construction,
  never runtime-created — uniform across the whole system

**MY HONEST ASSESSMENT (asked explicitly: "che dici?") — the logic is
correct, and here is WHY plus the two real costs, stated not hidden:**

*Why it is correct:*
1. The dev-freedom contradiction is real: a dev-declared L2 means the
   structural organization was already decided upstream — the user's
   "organizzarsi come vuole" would be reduced to content inside
   dev-chosen containers. Auto-L2 removes the structural decision
   entirely: structure uniform by construction, organization purely in
   content.
2. The encoding simplification is dramatic: with L2 fixed 1:1, the value
   drops the entity dimension — NULL | single uuid | uuid array.
   Write-time validation becomes intra-table and trivial; the evaluation
   engine and the value-editor chrome both simplify (no entity picker).
3. The user's earlier organization examples survive: "un'unica dict L2
   con subset ad ogni path" IS the surviving model — and since subsets
   ship in v1 (D1), zero expressiveness is lost within a binding.

*The two honest costs (acceptable, both recoverable additively later):*
1. **Cross-binding vocabulary sharing dies**: two bindings needing the
   same reasons (e.g. delete-reasons on customers AND on orders)
   duplicate the vocabulary per binding. Counter: duplication is cheap,
   divergence is often desired, and sharing can be reintroduced
   additively if ever needed.
2. **Per-vocabulary shape customization dies**: every L2 has the same
   uniform columns — no binding-specific extras on reasons (e.g. a
   requires_comment flag per reason row). Counter: uniform shape makes
   reasons comparable across bindings and reporting uniform — arguably a
   feature, and extras can be added to the SHARED shape later if a real
   need emerges.

**Edge cases registered for design phase (not decided here):**
- empty-vocabulary deadlock: a condition matching with subset/value refs
  but an EMPTY L2 dict would present a dialog with no choices — the user
  would be stuck mid-action. Design must define behavior (treat as
  null-path? block with guidance? seeded defaults?)
- unmatched-condition semantics: no row matches the new value — silence
  (null path) or configuration error? (micro-question from TIC-12, still
  open)

### TIC-17 — L2 deletion protection: virtual referential integrity (user direction 2026-11-30, verbatim)

**User verbatim:**
> "se è stato configurato dall'utente un L1 che punta a L2 tramite grafo,
> allora un utente non può cancellare L2, perché L2 è in uso !!!! non
> possiamo accettare orfani, altrimenti si rompono i processi aziendali
> silentemente e invece vanno virtualmente protetti. quindi le delete api
> devono essere intercettate per effettuare una logica check di controllo
> real-time server side (be/us) che verifica in quale dict l1 key/condition
> è associato il record della dict L2, e nel caso restituiamo un error http
> code (codificato se possibile) che tramite RFC ERROR emette un errore che
> il FE non solo mostra come toast (già arch non devi fare niente), ma
> informa l'utente, nella dialog confirm DELETE, che il record non può
> essere cancellato perché in uso. tutto questo basato sui facade che
> creano e gestiscono le entità dict e per il quale, intercettando
> @reasonof producono a loro volta gli stessi endpoint e meta e nav e tutto
> come le dict con il plus che ho appena descritto che nelle dict route
> standard non ci sarebbe. **io sto parlando di una route extra non di una
> logica override!**"

**⚠️ THE COMPOSITION MECHANISM ALREADY EXISTS — receipt
`sdk/src/http/entity-router.ts:172-190`:** `EntityCustomOp.crud_action`
"merges the route INTO the matching standard action entry (endpoint +
chrome) instead of appending a custom op" — an RPC route can REPLACE any
standard op (`delete`, `restore`, …) while the meta/actions surface
stays perfectly standard. The user described exactly the architecture that
exists: the derived reasons entity wires reference-checking delete
handlers INTO the standard `delete.single`/`delete.bulk` slots — same
endpoint shape, same chrome, same FE contract — and the shared dict
delete logic is NEVER touched. Composition at route-registration level,
zero branching inside shared code.

**Design requirements ratified in this direction:**
1. Referential protection is REAL-TIME SERVER-SIDE (us service) — never
   FE-only; the check scans L1 graph rows for jsonb value references to
   the L2 row(s) being deleted (intra-dict refs — trivially scoped since
   FULL-AUTOWIRE made all references intra-binding)
2. Both `delete.single` and `delete.bulk` intercepted (bulk atomic per
   system doctrine — any in-use row rejects the batch)
3. Rejection = coded HTTP error → RFC7807 problem detail → FE toast comes
   FREE from existing arch + the delete confirm dialog itself surfaces
   "in uso" information (design detail for the dialog error-display:
   verify whether the dialog stays open on op failure today)
4. Orphans are forbidden because broken references silently break
   business processes — protection is virtual integrity, not convenience

**Open design details registered for the design phase:**
- do SOFT-DELETED L1 rows still protect? (a deleted rule should not block
  — the scan filters active rows only, presumably — verify in design)
- error payload shape: which/how many referencing L1 rows to disclose for
  actionable copy ("in uso nel percorso X")
- restore needs NO interception (restoring cannot orphan)

### TIC-18 — REFINED protection semantics: orphaning, not referencing (user direction 2026-11-30, verbatim)

**User verbatim:**
> "un reason soft deleted è un problema se è l'unica ad essere associata a
> dict l1, se invece appartiene a un subset allora è un problema se anche
> tutte le altre sono soft deleted e non ne rimane nessuna attiva. perché?
> perché in entrambi i casi non sappiamo quale reason applicare al campo
> @reasonof perché fortunatamente le GET sono by default excluded deleted
> e così deve essere, capito il problema?"

**THE REFINEMENT — protection is ORPHANING-prevention, not
reference-existence:** a soft-deleted reason is a problem ONLY when its
deletion leaves an ACTIVE L1 path with zero active reasons:
- single-fixed: deleting the fixed reason orphans the path ALWAYS → block
- subset: deleting a member orphans the path ONLY when it is the LAST
  active one (all others already soft-deleted) → block; otherwise the
  deletion is LEGITIMATE — the path keeps working with the remaining
  active rows
The mechanism of the breakage: GET lists exclude soft-deleted rows BY
DEFAULT "e così deve essere" — the engine/dialog can only ever offer or
apply ACTIVE rows; a path whose active set is empty cannot answer "which
reason applies to the @reasonof field" — the business process breaks at
runtime.

**CONSEQUENCES for the delete-interception design (supersedes the naive
in-use check of TIC-17):**
- the server-side check is not "is this row referenced?" but "would this
  deletion leave any active L1 path with zero active reasons?" — compute
  the residual active set per referencing path; empty → reject
- legitimate deletions pass through: subset members with surviving active
  siblings delete fine — user organization freedom preserved
- the error copy is sharper: not generic "in uso" but "è l'ultima reason
  attiva del percorso — il percorso resterebbe senza risposta applicabile"
- the same rule clarifies the soft-deleted-L1-row question symmetrically
  (a soft-deleted L1 path is inactive — inactive paths neither protect nor
  orphan: only ACTIVE paths count) — CONFIRMATION PENDING with user
- note: this refinement governs the deletion TRANSITION; paths can still
  be BORN empty (vocabulary never populated) — the empty-vocabulary
  runtime edge stays registered for design (TIC-16)

### TIC-19 — empty-vocabulary is IMPOSSIBLE — verified, with the two-pillar proof and one residual hole (user direction 2026-11-30, verbatim)

**User verbatim:** "in realtà non è possibile empty-vocabulary a runtime,
come potrebbe accadere se impediamo che possano esserci path orfani?"

**VERDICT: the user is RIGHT — the edge case evaporates, but the closure
rests on TWO pillars, not one:**
- Pillar 1 (the user's): deletion orphaning protection — a delete that
  would leave an active path with zero active reasons is rejected. This
  closes every TRANSITION path to starvation, sequences included (each
  deletion is checked against the live state: subset {A,B,C} — delete A
  fine, delete B fine, delete C blocked).
- Pillar 2 (the necessary complement, made explicit): WRITE-TIME
  validation at path creation/edit — an active path's wiring must
  reference ≥1 existing ACTIVE reason row: empty subsets rejected,
  single-fixed must point at an active row. This closes the BIRTH path —
  and forces the natural ordering the user already ratified as a feature:
  reasons first, paths after ("l'utente è obbligato a organizzare il
  pensiero prima"). With both pillars, an active path can NEVER have zero
  active reasons — the empty-vocabulary deadlock is impossible BY
  CONSTRUCTION, not by luck.

**⚠️ THE ONE RESIDUAL HOLE — registered honestly for design:** L1 path
RESTORE. A soft-deleted path does not protect its references (inactive —
TIC-18 semantics); those reasons can then be legitimately deleted. If the
path is later RESTORED, it revives pointing at dead references — orphaned
at runtime despite both pillars. The restore operation needs the mirror
check: restoring a path whose effective active reference set is empty
must be rejected (or forced through re-wiring). Note the asymmetry:
restoring L2 REASONS is always safe (more active rows = more
availability); restoring L1 PATHS is the dangerous direction.
DESIGN-PHASE DECISION.

**Side effect — the unmatched-condition question sharpens:** a fresh
auto-derived graph starts EMPTY — zero rows, every transition unmatched.
If unmatched meant error, a fresh @ReasonOf deployment would break the
guarded operation until configured — unacceptable. So unmatched must be
silent null-path... which means a misconfigured graph silently skips
protection. Genuine product tension — USER DECISION still open (options:
silent null-path always; null-path but configuration-completeness surfacing
in the graph dict UX; requiredness as part of the binding declaration).

### TIC-20 — DEFAULT CASE + no-backward-recovery doctrine: the open questions CLOSE (user direction 2026-11-30, verbatim)

**User verbatim:**
> "il path soft cancellato indica che una condizione non è più valida e
> verrà sostituita da un'altra o non è più utile semplicemente, questo
> ovviamente fa sì che uno o più reasons non verranno mai più censite anche
> se attive perché manca il path per raggiungerle, tutto ok fin qui. nel
> momento in cui creo o modifico una reasonof parent field e come sai si
> scatena tutto l'engine, essendo il path soft cancellato non verrà
> valutato ma verranno valutati gli altri fino al DEFAULT CASE, come negli
> switch a cui ci ispiriamo, e il default case potrebbe essere null o
> altro, ma un default case CI DEVE ESSERE, e quindi da lì in poi i record
> otterranno le reasons del default case. anche fosse null, una volta che
> si dovesse decidere di ripristinare il path soft cancellato, non cambia
> niente, i dati precedenti avranno un drift che è pura responsabilità
> dell'utente sanare e bonificare, potranno nascere nuove bulk action per
> questo, ma non è scope non pensiamoci, ora ci diciamo che l'utente deve
> sapere quello che fa. quindi niente recupero backward, troppo pericoloso
> e non è nemmeno detto che sia voluto."

**DECISIONS RATIFIED — the remaining open questions close:**
1. **Soft-deleted path semantics**: the condition is dead — replaced by
   another or simply no longer useful. Reasons reachable ONLY through it
   are never censused again even while active — accepted, correct.
2. **THE DEFAULT CASE — the unmatched question DISSOLVES**: evaluation
   walks active rows in sort order and ALWAYS terminates at a default
   case, exactly like the switch semantics inspiring the model. The
   default may be null or something else — "ma un default case CI DEVE
   ESSERE". Evaluation never hangs undefined: records always land in a
   defined terminal. Design shape: an explicit catch-all row (no/always
   condition, last in sort) is the USER-CONFIGURABLE default; absent it,
   the implicit terminal default is null-path. Both satisfy the axiom —
   a fresh empty graph evaluates straight to the null default, so a new
   deployment never breaks the guarded operation.
3. **NO BACKWARD RECOVERY doctrine**: restoring a soft-deleted path
   changes nothing retroactively — data written while the path was dead
   (having fallen to the default case) carries a drift that is PURELY the
   user's responsibility to sanitize; future bulk actions may serve that
   but are OUT OF SCOPE. "l'utente deve sapere quello che fa" — no
   retroactive application, too dangerous and not even necessarily wanted.
4. **The L1-restore validation question is answered by the same doctrine**:
   restore is unguarded — no mirror check. Registered consequence for
   design: a restored path CAN revive with dead references (its reasons
   deleted while inactive) — engine behavior for a matched path whose
   effective active set is empty must still be defined in design (the
   state is unreachable through validated operations but reachable through
   restore; candidates: treat as null-path, or surface configuration error
   in the graph UX — no silent breakage of the guarded operation itself).

**TOC PHASE COMPLETE — all architectural questions ratified.** Remaining
work is design-level encoding, not user decisions.

---

## Part D — THE FINAL DESIGN (task 6, 2026-11-30 — built on receipts: IanaOf template entity-decorators.ts:925-959, derivation column-constraints.ts:124-190, dict machinery, crud_action composition entity-router.ts:172-190)

### D1 — the decorator contract (mirrors @IanaOf exactly)

```ts
// customer_entity.ts — the authored reason column (doctrine: columns are
// ALWAYS authored, never generated):
@Column({ length: 200, nullable: true })
@ReasonOf("deleted_at")
deleted_at_reason?: string;
```
`@ReasonOf(sourceField)` — property decorator in dal entity-decorators,
mirrors IanaOf shape (:925-937): `touchColumn(ctor, propertyKey).reasonOf
= sourceField`, same boot errors (non-empty string, never self-binding).
The binding implies the FULL contract — declarative construction, the dev
knows what the decorator carries because it is documented in the contract:
write-once semantics + badge rendering + no-form-widget + hidden-by-default
+ the auto-derived companion entities + the delete-time interception.

### D2 — the reason column contract

- authored TEXT column, nullable (NULL legitimate per graph branches)
- served meta derivations (never hand-authored — boot enforcement mirrors
  column-constraints.ts:625-640): `write_once: true` implied by the
  binding; `type: "badge"`; hidden-by-default + toggleable in lists;
  EXCLUDED from form fields (no widget — capture happens only in merged
  action dialogs); the SOURCE column serves the reverse facet naming its
  reason column (mirrors `datetime_iana_toggle` on the instant)
- **the stored value is the reason row's `label_key` VERBATIM** — history
  is self-contained: the badge translates through i18n, the record never
  depends on the vocabulary row's later lifecycle (coherent with
  write-once + no-backward-recovery: the reason is a historical fact)

### D3 — auto-derived L2 entity `{entity}_{field}_reasons`

Shape: DictEntityBase (uuid/code/sort + auditable + soft-delete) +
`label_key` — the exact customer_types shape. Registration synthesized at
service load by the registry-scanning factory; DDL/meta/routes/nav/dict-page
all derive unchanged. Delete interception: `crud_action`-composed handlers
replace `delete.single`/`delete.bulk` slots with the orphaning-check
variants (TIC-18 refined semantics — residual-active-set computation;
RFC7807 coded error; standard dict logic never touched).

### D4 — auto-derived L1 entity `{entity}_{field}_reason_graph`

Shape: DictEntityBase + two typed extras:
- `condition` jsonb NULLABLE — `{ field: string, op: FilterOperator|nulltest, value?: unknown }`; field = ANY field of the watched entity (reading-2); NULL condition = the catch-all (the user-configurable DEFAULT CASE — at most one per graph, write-validated). Operators derive per field type via core getOperatorsForColumn + the NEW null-test addition (IS NULL / IS NOT NULL — additive vocabulary extension)
- `value` jsonb — `{ kind: "none" } | { kind: "fixed", reason: uuid } | { kind: "subset", reasons: uuid[] } | { kind: "all" }` — refs intra-binding L2 rows; `all` added per TIC-21: dynamic whole-vocabulary, never materialized; write-validation: refs exist AND are active; non-none kinds never empty (pillar 2)
- `sort` = evaluation precedence (free from DictEntityBase); soft-delete = dead path (never evaluated, never protects)

### D5 — the evaluation engine (core, pure, shared FE/BE)

`evaluateReasonGraph(rows, ctx) → { kind:"none" } | { kind:"fixed", reason } | { kind:"ask", options: uuid[] }`
- walks ACTIVE rows in sort order; first row whose condition matches the
  record context (old/new) wins (short-circuit); no match → the terminal
  DEFAULT: catch-all row if present, else implicit null-path
- NEW code honestly counted: per-type operator evaluation over typed
  values + null-tests (the ELT operators today live SQL-translated only)

### D6 — the write-path (the capture flow)

- **actions are the trigger surface of the first use case**: delete sets
  deleted_at non-null, restore nulls it — the watched-field transition
  rides the action, not form editing (deleted_at is never form-edited)
- FE: `runEntityOp` — the meta-driven binding tells the invoker the op
  touches a @ReasonOf field; it GETs the graph rows (dict-sized, cacheable),
  evaluates against the destination state; `ask` → the merged confirm
  dialog gains the REQUIRED combobox, L2 options lazy-loaded only now;
  `fixed` → silent enrichment; `none`/default-null → clean write.
  The reason travels in the op payload.
- BE/US: the watched entity's `delete.single`/`delete.bulk` (and any op
  touching the field) are `crud_action`-composed into reason-aware
  variants accepting the reason payload — the SAME evaluation validates:
  mandated reason missing/foreign → coded validation error. Double
  enforcer by construction, impossible-from-FE but verified anyway.

### D7 — protection + lifecycle (ratified semantics recap)

orphaning-prevention on L2 deletes (last-active-member rule); write-time
wiring validation (pillar 2); soft-deleted paths inert; restore unguarded,
drift is user responsibility, NO backward recovery; engine behavior for a
restored-path-with-dead-refs: DEFINE in implementation (candidate:
treated as null-path + configuration surfacing in the graph UX)

### D8 — naming, nav, translations of the derived entities

the derived entities carry conventional names/keys; nav labels SHOULD
compose from the parent entity+field translated labels rather than seeding
parallel translation families — VERIFY feasibility in implementation;
first use case seeds: delete-reasons rows (7 languages, custom.* or
module keys per ownership rules) + initial graph rows.

### OPEN MICRO-DECISIONS for the user (small but real — never guess):
1. **the "all reasons" case**: value kinds are NULL/single/subset — there
   is NO whole-vocabulary kind. Offering ALL current reasons means a full
   explicit subset — and rows ADDED LATER do not auto-join existing
   subsets (the user must revisit the path — "l'utente deve sapere quello
   che fa"?) — acceptable, or should subset support an inclusion-exclusion
   encoding? my recommendation: accept explicit-full-subset for v1 —
   coherent with everything ratified, additive evolution possible
2. first use case graph seed: delete branch only, or also the restore
   branch (asking why on restore)? — product call
3. the exact reason-vocabulary seed rows for customer delete (the starter
   set "alla mercé dell'utente")

### TIC-21 — micro-decision 1 ANSWERED: the "all" kind is a cardinality selector, dynamic (user 2026-11-30, verbatim)

**User verbatim:**
> "no il path potrebbe essere 1 + default e quindi è probabile che si
> intenda path 1 = tutte le reasons possibili, default path = null. che
> tra l'altro è il nostro caso per il deleted at. quindi se facciamo
> select all, e a posteriori entra un nuovo reason sarebbe bello che
> fosse automaticamente aggiunto, ma non facendo update dell'array uuid,
> ma specificando che deve fare la get all senza filtri subset, non so se
> mi spiego"

**DECIDED — the value encoding gains the fourth kind `all`:**
`{ kind: "none" } | { kind: "fixed", reason } | { kind: "subset", reasons: uuid[] } | { kind: "all" }`
- `all` = the whole vocabulary evaluated DYNAMICALLY at read time — a
  GET of all active rows with no subset filter; rows added later
  auto-join, rows soft-deleted auto-leave (GET excludes deleted — "e
  così deve essere"). Never a materialized array, never array updates.
- NO contradiction with the dead entity-reference shape: `all` does not
  reference a dict entity — the vocabulary is implicit (fixed 1:1 per
  binding); it is a cardinality selector WITHIN it.
- the canonical graph shape the user describes: **1 path + default** —
  path 1 (the guarded branch) = all possible reasons; default = null.
  And this IS the customer deleted_at seed: delete branch (destination
  IS NOT NULL) → `{ kind: "all" }`; everything else (restore included)
  falls to the null default — **which also answers micro-decision 2**:
  the seed covers delete only; restore is unasked unless the user later
  adds a branch.
Part D encoding updated accordingly (this note is the delta; the Part D
text remains the base contract).

### TASK 7 — RED spec authored (2026-11-30)

`fe-v3/src/e2e/crm-delete-reason.spec.ts` — 4 tests, serial, the ratified
end-user contract:
1. the merged dialog asks WHY: combobox `op-confirm-reason` inside the ONE
   confirm dialog; confirm disabled until selection; options translated,
   never raw keys; the reason lands in DB as verbatim label_key
   (`.duplicate`); the column is hidden-by-default BUT present in the
   selector; the deleted row renders the translated badge
2. form exclusion: never in create form, never editable in record sheet
3. API double-enforcer: reasonless delete → 4xx; foreign reason → 4xx;
   nothing writes
4. orphaning protection: bulk-deleting the whole active vocabulary → coded
   RFC error, atomic zero-write (matches the kind:"all" residual-set rule:
   deleting SOME rows is legitimate, emptying is not)
seed ratified by user: no_longer_needed, duplicate, created_by_error,
merged, gdpr_request, other — 7 languages.

### TASK 8 — implementation decomposition (the governed build order)

8a. core: null-test operators (IS NULL/IS NOT NULL additive) + the pure
    evaluation engine + unit tests
8b. dal: @ReasonOf decorator + column registration + boot validation +
    meta derivation (write_once/badge/hidden/form-exclusion facets) +
    the registry-scanning factory synthesizing companion entities + tests
8c. us-crm: customer binding (authored column + decorator) + registry
    hookup + DDL patch + seed patch (vocabulary 7-lang + graph rows:
    delete-branch all + implicit null default) + reason-aware delete
    enforcement + orphaning protection handlers (crud_action composition)
8d. fe: runEntityOp graph evaluation + merged dialog combobox anatomy +
    lazy L2 loading + badge rendering + form exclusion consumption
8e. GREEN full spec + prova del 9 + regression sweep + docs + commits

### TIC-22 — FIRST-CLASS ARCHITECTURAL REASONS: the write-path design FINAL (user direction 2026-12-01, verbatim ratified "first-class ovvio!")

**Supersedes the D6 crud_action composition for standard ops.** The design hole surfaced in TOC: the plan ratified the REQUIREMENT ("the reason must ride the same write", :411) but not the MECHANISM — verified empirically: dal `repo.delete`/`deleteMany` build `setClauses` internally from deletable/auditable decorators with NO caller channel (repository.ts:3482-3507, :4569-4588); `EntityServiceLike.delete(uuid, version)` has no channel either.

**Precedents census (user trick question, answered empirically):**
1. `{entity, translations}` write envelope — sdk entity-router.ts:31-35: piggyback translation writes ride the entity write envelope; US strips translations but the ENVELOPE SHAPE stays as the extension point
2. `runEntityWrite` — be entity-write.ts:167-185: multi-part atomic writes are transaction-scoped in the BE — but for OTHER tables' rows; same-row extra columns have no multi-write precedent (and would double the audit rows)
3. export query (file_type/locale/timezone), duplicate body (uuids only), bulk delete per-row versions — op payloads are OPERATION ENVELOPES, never bare entities

**RATIFIED DESIGN — reasons are first-class architectural write-envelope citizens end-to-end:**
1. Wire: op envelope carries `reasons` keyed by SOURCE FIELD propertyKey — `{ deleted_at: "<label_key verbatim>" }` — the caller speaks domain terms, never the derived column name. Any op, any number of @ReasonOf fields.
2. DAL: `reasons?: Record<string, string>` optional param on the write methods (never finders); the write path resolves field→`{field}_reason` column via decorator meta and adds it to the SAME UPDATE setClauses — one statement, one audit row, RETURNING captures it in the delta for free.
3. Structural validation fail-closed at the dal boundary: a `reasons` key without a @ReasonOf binding on that entity = construction error, never a silent no-op.
4. Bulk: one-reason-per-batch (Q3) = SCALAR in the SET clause — verified: deleteMany temp table carries KEYS ONLY (row_ix+identity+expected_version), so the temp table is UNTOUCHED; per-row reasons through temp table columns are a future additive evolution (updateMany territory).
5. Mandate validation (missing/foreign reason → coded error) lives in the ENTITY-SERVICE write path — the dal owns @ReasonOf/companions/write-once/audit already; enforcement at construction, unbypassable even by internal callers. NOT in crud_action-composed per-entity variants — the composition need evaporates for standard ops.
6. Wire-mechanics refinement: the delete query param becomes bracket notation `reasons[deleted_at]` (parseBracketQuery exists) — the task-7 spec's singular `reason` param in test 3 is updated accordingly; end-user behavior contract unchanged.

**Ledger 2026-12-01**: decision ratified in TOC per protocol — analysis hole STOPPED execution, user consulted, direction ratified before any implementation line.

### Ledger — slice dal repo-wiring ✅ (2026-12-01, TOC task 8c-resumed)
- RED exact-point: `expected null to be 'test.reasons.duplicate'` — reasons silently dropped pre-implementation
- Implementato: `WriteOptions.reasons?: Record<string,string>` (types.ts) + `resolveReasonSets` fail-closed + wiring delete/restore/deleteMany — una sola statement, temp table bulk intatta
- GREEN: reason-write-wiring 4/4; regression 992/992; tsc clean — dal `be3b3bd` pushed
- Nota semantica: wiring presente anche in restore (transizione watched a NULL) — stessa costruzione, corretto per costruzione
- NEXT: sdk router parse+forward (`reasons[field]` bracket) → EntityServiceLike signatures → dal entity-service passthrough → mandate evaluation (graph) → anti-orphan → FE merged dialog
- DEBITO noto: verificare che il delta audit bulk catturi la reason (commento "old→null semantics" in deleteMany — possibile delta sintetico da controllare)

### Ledger — slice plumbing completa ✅ (2026-12-01)
- sdk: parseReasons bracket `reasons[field]=label_key` fail-closed su delete/restore/bulk-delete/bulk-restore + EntityServiceLike signatures — sdk `c680918` pushed
- dal: EntityService internal contract + passthrough nelle 4 op + restoreMany wiring simmetrico — dal `fba24ac` pushed; tsc clean entrambi, wiring test 4/4
- Catena completa end-to-end: wire bracket param → sdk parse → service → repo → SET clause nella stessa UPDATE
- ANOMALIA MINORE registrata: sdk repo era su branch `feature/nav-derive-entity` (non sequence-revive-docs come gli altri) — stato preesistente dal lavoro nav-derivation; il commit è finito lì. Da riallineare a valle
- EDGE SEMANTICO APERTO (da decidere utente, non bloccante v1): restore di riga con reason già scritta + re-delete successivo — write-once vs nuova reason; e se restore debba annullare la reason colonna. Ledgerato, nessuna decisione presa
- NEXT: entity-service MANDATE evaluation (graph rows + engine core + reject missing/foreign coded) → anti-orphan L2 → FE merged dialog → spec GREEN

### TIC-23 — CORREZIONE DELL'ERRORE DI ANALISI su restore (user direction 2026-12-01, verbatim — SUPERA il "edge semantico aperto" ledgerato prima)

**User verbatim:** "il restore non è un campo è sempre deleted_at, E DEVE SEGUIRE IL SUO FOTTUTO L1-L2 PATH — nel caso del restore se il valore di NULL L1 non ha elementi in L2 o addirittura è impostato a NULL (default) allora va bene quello che dici, ma perché è l'engine L1->L2 che lo ha valutato, e non hardcoded. E infatti se invece L1 NULL ha elementi in L2 allora come sempre DIALOG -> REASON NEL PAYLOAD -> RESTORE ROUTE > DAL RESTORE WIRE REASONOF come update e delete."

**LA VERITÀ ARCHITETTURALE — restore non è speciale, MAI:**
1. Delete e restore sono entrambe transizioni dello STESSO campo watchato `deleted_at` — destinazione NOT NULL vs NULL. L'engine L1→L2 valuta la destinazione in modo uniforme: quale riga del grafo matcha lo stato post-transizione, quel verdict governa
2. Seed attuale: la destinazione NULL cade nel default implicito null → verdict none → restore pulito senza dialog. NON perché restore è hardcoded-clean, ma perché il grafo così configurato valuta
3. Se l'utente configura un path L1 per la destinazione NULL con elementi L2 → il restore chiede il perché in dialog esattamente come il delete: DIALOG → reason nel payload → restore route → dal wire reasons — la stessa identica macchina, zero branching
4. La mia proposta "restore annulla la colonna automaticamente" era HARDcodare semantica di prodotto nel meccanismo — errore di analisi grave, ritirata e sostituita da questa
5. Anche la branch sdk `feature/nav-derive-entity` NON è un'anomalia (user: "lascia così") — rimosso dal registro debiti

**CONSEGUENZA per la mandate evaluation slice:** l'hook entity-service valuta la transizione per la destinazione reale su ENTRAMBI gli op (delete/restore e bulk) — mai per tipo di op. La destinazione è un fatto del campo, non della route.

### Ledger — read-path interno RISOLTO per precedente esatto (2026-12-01, zero decisioni inventate)
- Il read delle companion dentro entity-service NON è una scelta aperta: reason-companions.ts:7-8 dichiara le companion "exactly the audit-table precedent" e il precedente è verificato in entity-service.ts:409-440 — `makeTableAuditPort` accede tabelle fixed-shape via entity classe fixed-shape condivisa + `tableName` override su repo.add/findAll
- Quindi: DUE accessor class interne fixed-shape (vocabolario: uuid+label_key+deleted_at+sort; grafo: condition+value+sort+deleted_at) + `repo.findAll(ShapeClass, { tableName: reasonVocabularyTableName(table,field)/reasonGraphTableName(table,field), filters deleted_at IS NULL })` — i nomi tabella derivano dalle funzioni esportate da reason-companions.ts:38-40
- ValidationError coperta dal wire come 4xx via sdk (errors.ts:59-67, code "VALIDATION" — la spec richiede solo 4xx)
- SEMANTICA SLICE (determinata da TIC-23, mai per tipo di op): la destination è un fatto del campo — delete→`{deleted_at: non-null}`, restore→`{deleted_at: null}`; verdict none→reasons key deve essere assente e la write nulla la colonna (repo scrive la colonna reason SEMPRE sulle transizioni watched: reasons[field] ?? NULL); fixed→silent enrichment (server inietta il label_key del fixed, vince su input); ask→key obbligatoria + valore ∈ label_keys delle righe attive il cui uuid ∈ verdict.options, altrimenti coded error e zero writes
- Estensione meccanica necessaria: `resolveReasonSets`/WriteOptions.reasons deve accettare anche null (nulling transizioni) — `Record<string, string | null>`
- STOP-GATE rispettato: nessuna implementazione iniziata che non si può chiudere con qualità nella finestra — la slice riparte da qui integra

### Ledger — slice mandate evaluation IMPLEMENTATA (2026-12-01, in corso di regression)
- RED exact-point: 4/4 comportamentali falliti pre-implementazione (reasonless scriveva, foreign scriveva, niente nulling, niente enrichment)
- Implementato: (1) `types.ts` reasons esteso a `string | null`; (2) repo resolveReasonSets — nulling automatico della colonna binding-deleted_at quando non provvista, la colonna riflette lo stato corrente; (3) entity-service `evaluateReasonMandates` — shapes fixed-shape read (audit precedent), engine core, verdict none/fixed/ask fail-closed; hook nelle 4 op prima della write
- GREEN 5/5 al primo colpo, tsc clean — in attesa regression completa prima del commit
- IMPATTO CONSAPEVOLE (design ratificato, non regression): ogni delete/restore di entità con binding ORA richiede reason valida anche dai cleanup e2e esistenti — le spec che cancellano customer senza reason falliranno fino ad aggiornamento; è il mandato per costruzione, non un bug

### Ledger — prova del 9 SUPERATA sullo stack reale + drop point trovato e riparato (2026-12-01, thread 3)
- spec double-enforcer rinforzata: foreign case sul wire corretto `reasons[deleted_at]`, positive case aggiunto (valida→accettata+landed verbatim), version letta live dal DB — causalità ermetica
- **DROP POINT REALE TROVATO dalla spec rinforzata**: il positive case falliva con "a reason is required" — la catena sdk parseReasons ✓ → crm wiring ✓ si interrompeva in `DomainService` (la classe che ogni microservice estende): chiudeva su `(uuid, version)` e droppava il terzo argomento. Riparato in dal `93d41ab` (delete/restore/bulkDelete/bulkRestore forward reasons) — hot-reload `bun --hot` ha raccolto la dist rebuildata senza restart
- GREEN reale: `1 passed (8.4s)` — bare→rifiutato, foreign→rifiutato, valida→accettata e landed nella stessa write, provata sullo stack vivo
- commit: dal `93d41ab` fix + `e243466` typedoc refresh, fe `69067a0` spec — tutti pushati
- regression dal post-fix: la modifica è forwarding additivo puro, tsc clean; suite verde a 997/997 prima del fix, nessun impatto semantico
- NEXT nell'ordine del piano: (1) anti-orphan L2 residue di 8c (TIC-18: blocking solo se l'ultimo membro attivo di un path attivo; subset con fratelli attivi sopravvissuti cancellano liberamente; coded RFC7807, real-time server-side); (2) 8d FE runEntityOp evaluation + merged dialog combobox `op-confirm-reason` + lazy L2 + badge + form-exclusion; (3) 8e sweep — ATTENZIONE: spec e2e esistenti che cancellano customer via API/UI senza reason ora colpiscono il mandato, il sweep le deve aggiornare o esentare consapevolmente (purge immune per costruzione)

### TIC-24 — ANTI-ORPHAN FIRST-CLASS NEL DAL (user direction 2026-12-02, verbatim "a, b è da dove veniamo, non una opzione !!!!")

**Ratiscede il placement dell'orphaning-prevention TIC-18: first-class nell'entity-service write path del dal — SUPERA D3 crud_action composition (fossile pre-TIC-22).** Il fork presentato all'utente con evidenza: (a) enforcement nella piattaforma, non bypassabile, zero boilerplate per-servizio, ogni binding presente e futuro coperto per costruzione; (b) crud_action composition per-entità nei servizi — bypassabile per dimenticanza, boilerplate ripetuto. Utente: crud_action è il passato, non un'opzione.

**Receipts meccanici verificati (doc:line / file:line):**
- `reason-companions.ts:48-55` — `markReasonCompanion(cls)` marca ENTRAMBE le companion (vocabulary + graph) alla sintesi: la meta distingue companion da entità normali, non il ruolo
- `entity-decorators.ts:951-953` — il marker scrive `ensureMeta(ctor).reasonCompanion = true`
- `entity-service.ts:423-453` — read shapes fixed-shape + `tableName` override (audit-table precedent) già in produzione per la mandate evaluation: stessa porta di lettura per l'anti-orphan
- `query-builder.ts:294-301` — auto-esclusione righe soft-deleted driven da `hasDeletedAtColumn` (colonna `deleted_at` presente): le read shapes la portano → le letture companion sono ACTIVE-only per costruzione (TIC-18 "GET exclude deleted by default")
- `core/src/reason-graph.ts:38-40` — value jsonb shape: `{kind:'fixed', reason:uuid}` / `{kind:'subset', reasons:uuid[]}` / `{kind:'all'}` / none
- naming deterministico: `reasonVocabularyTableName`/`reasonGraphTableName` (reason-companions.ts:36-40) — vocabulary `{owner}_{field}_reasons`, graph `{owner}_{field}_reason_graph`

**Semantica di esecuzione (TIC-18 + TIC-23 applicati, nessuna invenzione):**
- il check corre SOLO sulla delete di righe di companion VOCABULARY (mai graph — cancellare un path rimuove un consumatore, non un provider; mai restore — più righe attive = più disponibilità, D7 unguarded)
- per ogni path L1 ATTIVO: residual-active-set = membri referenziati attivi DOPO la delete; il blocco scatta SOLO se la delete causa la transizione non-vuoto→vuoto (path già morti per drift non congelano il vocabolario — D7 user responsibility)
- fixed: cancellare THE reason referenziata → orphan sempre; subset: solo se ultima attiva; all: cancellare TUTTE le righe attive → orphan
- uniforme per TIC-23 (fatti, non tipi di op): il purge di righe ATTIVE cambia l'active-set esattamente come la delete → stessa macchina; purge di righe inattive mai bloccato (l'active-set non cambia)
- value kind non riconosciuti = drift di configurazione, non proteggono (none-like) — ledgerato, visibile all'utente
- errore coded ValidationError → RFC7807, zero writes (hook pre-write, stessa porta della mandate evaluation)

### Ledger — slice anti-orphan IMPLEMENTATA ✅ + BUCO surfacing companion (2026-12-02)
- TIC-24 ratificato: placement first-class nel dal — crud_action è il passato, non un'opzione (user verbatim)
- spec dal RED exact-point (4 blocchi "resolved instead of rejecting") → GREEN 7/7, regression **1004/1004**, tsc clean — dal `111e5b1` pushed
- meccanica: `markReasonVocabulary` (binding facts ownerTable+parentField, proiettati in meta a entity-decorators.ts:2200) + `evaluateReasonAntiOrphan` in entity-service wired in delete/purge/bulkDelete/bulkPurge; residual = activeBefore − batch, il caso purge-inactive cade fuori per costruzione
- **PROVA DEL 9 BLOCCATA — buco di analisi surfacing**: il test E2E test 4 fallisce alla prima assertion — la route HTTP del vocabolario NON ESISTE. Verificato: le route del servizio nascono solo da `crmEntityDecls` esplicite (entities-route.ts), `makeServiceRoutes` non auto-deriva nulla; il registry con companions serve solo al DDL patch tooling. Il docblock della factory ("routes light up unchanged") è aspirazione mai meccanizzata. STOP per decisione utente: come le companion (vocabulary + graph) si espongono in HTTP — problema sul critical path anche di 8d (il FE deve leggere vocabolario+grafo per la merged dialog)

### TIC-25 — COMPANION SURFACING: mount channel + RBAC ratificati (user direction 2026-12-02)

**Contesto**: il test E2E orphan-protection falliva — le companion L1/L2 non avevano route HTTP. Doppio errore mio corretto in TIC: (1) cercavo un buco dove il design era già ratificato ("intercettando @reasonof producono a loro volta gli stessi endpoint e meta e nav e tutto come le dict" — user verbatim plan :1129); (2) il precedente corretto NON è sequence (non è una dict) ma il **canale builtin**: `makeServiceRoutes` fonde `builtinEntityDecls` dal provider dal via Symbol.for seam — mount by construction, mai dichiarati (service-routes.ts:144-158).

**RATIFICHE UTENTE:**
- **Q1 entityName**: `{parentEntityName}_{field}_reasons` e `_reason_graph` — es. `customer_deleted_at_reasons`. Derivabile dall'owner.
- **Q2 RBAC modello audit**: per ENTITÀ, non per companion — tutte le L1/L2 di un'entità condividono UN read + UN write. Proposta conforme alla grammatica chiusa (be AGENTS :363-374, rbac-convention.test.ts): `crm.customer.reasons.read.all` (ogni read op su entrambe le companion) + `crm.customer.reasons.write` (ogni write op). Scope multi-segment legittimo (precedente `modules.config`); `write` non è un entity-op riservato.
- **Q3 surface**: op complete + pagine dict canoniche sotto settings, leaf derivate totali come ogni dict (derive-entity-nav.ts:110-132 — `kind:"dict"`, `${primary}/settings/${table}`, label `${module}.${table}.nav`) — nessuna invenzione, tutto già supportato.
- **Q4 mount channel**: builtin factory nel dal — il seam sequence, zero sdk. `withReasonCompanions` registra i fatti di binding (owner class/table/entityName/parentField/classi sintetiche) dove la factory li legge, filtrati per owned schema via ctx.schemas.

**SKETCH TOC (determinato, nessuna scelta residua):**
1. dal: `withReasonCompanions` registra binding facts nel registry builtin seam; nuovo provider `builtin/reason-companions-decl.ts` — per binding: due EntityRouteDecl (DomainService sulle classi sintetiche, meta derivata dict-shaped, permessi `P(op)` convention `{ns}.{parentEntity}.reasons.*`, validatori dict generici + graph value/condition shape + pillar-2 TIC-19 write-time: path attivo deve referenziare ≥1 reason attiva)
2. spec RED→GREEN: test 4 crm-delete-reason.spec.ts già RED esatto — non serve riscrivere; purga non bloccata (righe inattive) già coperta dal-level
3. prova del 9: test 4 GREEN sullo stack + list vocabulary servita
4. ATTENZIONE anti-orphan già nel write path: delete vocabulary via route → evaluateReasonAntiOrphan scatta per costruzione

#### Receipts companion-surfacing (doc:line — TIC completata 2026-12-02)

- `primebrick-v3-sdk/docs/dev-guide/api-reference.mdx:1622-1656` — `EntityRouteDecl` contract: `entityName`/`service`/`permissions` (presence registers the route)/`meta`/`schemas` validators/`nav:false` opt-out/`spec`. The factory emits exactly this shape (structural — dal cannot import the SDK type).
- `primebrick-v3-sdk/docs/dev-guide/api-reference.mdx:1259-1261` — `dict` facet is RUNTIME-INJECTED on served meta when the entity class carries `@Dict` → drives `kind:"dict"` page archetype + settings nav leaf. Synthesized companions extend `DictEntityBase` (carries `@Dict()`) → facet+nav derivano per costruzione, ZERO nav contribution needed.
- `primebrick-v3-sdk/docs/dev-guide/entity-router.mdx:16-38` — 12 actions declared by permissions; `meta.actions` derived from registered ops.
- `primebrick-dal-v3/docs/dev-guide/entities.mdx:15-24` — doctrine: decorators derive at meta/enforcement layer, never columns — companion derivazione è la stessa macchina dell'audit-table precedent.
- `primebrick-dal-v3/docs/dev-guide/sequences.mdx:8` — `sequence` is a builtin entity served on the module schema — il mount channel ratificato (Q4-a).
- `primebrick-dal-v3/src/builtin/builtin-register.ts` — Symbol.for seam, register-by-id (hot-reload replace); factories invoked by `makeServiceRoutes` with `{actor, schemas}`.
- `primebrick-v3-sdk/src/http/service-routes.ts:144-158` — `makeServiceRoutes` merges `builtinEntityDecls(input.schemas)` — mount by construction.
- `primebrick-v3-sdk/src/http/derive-entity-nav.ts:110-132` — dict leaf auto under `${primary}/settings/${table}`, label `${module}.${table}.nav`, route `{route, kind:"dict", entity}`.
- `primebrick-dal-v3/src/entity/domain-service.ts:102-116` — `dictFacet`/`tableName` getters on DomainService — nav derivation reads them from `decl.service`.
- `primebrick-be-v3/AGENTS.md:363-400` — RBAC closed grammar `{scope}.{action}.{qualifier}`; scope multi-segment legit; reads `read.single|all|audit`, writes per-verb; service-action `{scope}.{verb}` for non-reserved verbs (→ `reasons.write` valid).
- crm precedent: `customer_type` decl (`crm/src/controllers/http/entities-route.ts:228-251`) — full op set, `meta`+`list`+`get`+`create`+`update`+`delete`+`restore`+`bulkDelete`+`bulkRestore`+`bulkUpdate`+`audit`; write DTO: `code` required-on-create immutable-on-update, `sort` int default 0, `label_key` optional ≤100 (vocab: required — è la label), version on update.
- `resolveEntitySchema` (dal `schema-domain.ts:108`): `tableSchema` pin ?? domain primary — companions ereditano l'owner `tableSchema` quando pinned, altrimenti domain primary (= "crm").

**End-user spec contract (RED — extends `crm-delete-reason.spec.ts`)**: meta+list served on both `customer_deleted_at_reasons` + `customer_deleted_at_reason_graph`; dict meta carries the facet + actions; the settings dict page renders rows; orphan block already specced (test 4).

#### Ledger turno 2026-12-02 (companion surfacing — implementazione + anomalie aperte)

**✅ FATTO e pushato:**
- dal `b68e916` — builtin/reason-companions-decl.ts factory + binding registry in reason-companions.ts + registrazione seam. Route companion montate: `/api/v1/entities/customer_deleted_at_reasons|graph/*` rispondono (401 auth gate = route esiste, era 404).
- dal fix nello stesso commit: NO schema pin sulle companion — `getEntityPersistenceMeta` risolve eager e il class-load precede configureSchemaDomain → il fallback "public" si cuoceva nel pin → SchemaDomainViolationError al boot. Verificato empiricamente: companions ora risolvono "crm", boot pulito (0 violazioni).
- fe `5d304ca` — spec RED "canonical dict entities" (meta/list/facet/actions + dict page settings) + fix lint preesistente audit-trail-snapshot.
- Spec eseguita: RED confermato prima dell'implementazione; dopo implementazione il mount HTTP esiste ma la spec non è ancora GREEN — bloccata dall'anomalia naming sotto.

**⛔ ANOMALIE APERTE (riportate, NON decise):**
1. **NAMING GRAPH — STOP in attesa utente**: il BE rifiuta service.register di crm — `dict route '/crm/settings/customers_deleted_at_reason_graph' must end in a plural segment`. La tabella `_reason_graph` singolare viola la dottrina plural-tables (dal AGENTS) + route-plural (BE registration enforcement). Proposta (a): tabella plurale `customers_deleted_at_reason_graphs`, entityName API resta singolare `customer_deleted_at_reason_graph` (come customer_type/customer_types) — spec E2E invariata. Decisione utente pendente.
2. **REGRESSION dal rossa PREESISTENTE**: 143 fail/841 test a HEAD — IDENTICA col diff stashed → contaminazione schema-domain cross-file nel test harness (`entity targets schema "crm"|"job" outside declared domain [public]` in column-constraints/type-matrix). NON causata dal mio diff — investigazione separata necessaria. I test delle feature reasons passano 12/12 in isolamento.
3. Boot crm: degraded auto-remediato osservato prima del fix pin — dopo il fix boot pulito ma la registration failure (anomalia 1) tiene il servizio stale sul gateway.

**Prossimo passo**: decisione utente su (a)/(b) naming graph → poi GREEN spec + prova del 9.

### TIC-26 — VERTICAL ROUTE SLUGS per entità derivate (user direction 2026-12-02)

**Census pattern route attuali (empirico — sdk nav-declaration.ts + derive-entity-nav.ts):**
- root list: `/{module}/{table}` — `/crm/customers` (kind:"list")
- settings dict: `/{module}/settings/{table}` — `/crm/settings/customer_types` (kind:"dict")
- create/detail: `/crm/customers/create` | `/crm/customers/[uuid]`
- sequences: `/crm/settings/sequences` — flat, plurale semplice, RESTA COSÌ (system entity senza owner — non ha binding da cui derivare verticalità)
- audit: NESSUNA pagina standalone — la superficie audit è il detail-sheet accordion + subroute API `/customer/:uuid/audit` — non toccata da questo design
- namespaces multi-segmento esistono già: `/system/job/job-schedules` — la verticalità è un precedente piattaforma, non una novità
- enforcement R1 (sdk `nav-declaration.ts:237`): dict/list route leaf DEVE essere plurale (`pluralize.isPlural`) — registration rifiuta altrimenti

**Entità derivate by-construction censite**: audit tables (no page), sequences (flat, senza owner), reason companions (il problema). config_entries = dev-defined per ereditarietà, NON derivate — fuori scope.

**RATIFICATO (a)**: tabella graph plurale `customers_deleted_at_reason_graphs` (dottrina tables=plural — indipendente dalle route). entityName API resta singolare.

**PROPOSTA route verticale (da ratificare)**: `/crm/settings/{ownerTable}/{field}/{companionKind}` —
es. `/crm/settings/customers/deleted_at/reasons` + `/crm/settings/customers/deleted_at/reason_graphs`.
- ordine owner→field→kind è l'UNICO che passa R1 as-is (leaf plurale); l'ordine alternativo (kind→field) finirebbe in `deleted_at` singolare → rifiutato
- il path racconta la semantica per segmenti invece di condensarla in uno slug mostro
- scala a N binding @ReasonOf per entità, zero collisioni cross-entity (primo segmento = owner)
- meccanica: DomainService espone reasonCompanionFacet (owner table/field/kind — markReasonCompanion già marca), deriveEntityNav deriva il path verticale BY CONSTRUCTION per entità marcate — enforcement: flat slug impossibile per companion, verticale impossibile per non-companion
- la route entry `{route, kind:"dict", entity}` è già shape-free — nessuna modifica FE routing, solo la derivazione nav
- CONSEGUENZA spec: il test naviga `/crm/settings/customers/deleted_at/reasons` (aggiornare)

### TASK SEPARATO — regression harness: contaminazione schema-domain cross-file (2026-12-02)

**Il sintomo**: `npx bun test` nel dal fallisce con 143 fail / 841 test — errori `entity targets schema "crm"|"job" which is outside the declared domain [public]` in file come column-constraints/type-matrix. Ogni file passa ISOLATO (158/158), la suite intera fallisce.

**La causa meccanica (ipotesi da verificare in TIC)**: `configureSchemaDomain` è STATO GLOBALE del processo. Qualche file di test configura il dominio `["public"]` (o lo resetta) e un ALTRO file — caricato dopo nello stesso processo bun — risolve entità pinnate `crm`/`job` contro quel dominio. L'isolamento del dominio tra file non esiste per costruzione: il primo file che chiama configureSchemaDomain avvelena il pozzo per tutti gli altri. Il bootstrap corretto è per-file (setup.ts riconfigura il dominio atteso prima di ogni file) oppure il dominio di test deve essere un superset che include tutti gli schema usati nei test.

**Fatto chiave di causalità**: identico fail count con il diff companion stashed → preesistente al lavoro reasons. Il sospetto utente: potrebbe auto-risolversi se la contaminazione era innescata dalle entità companion sintetiche pinnate "public" (il bug del pin già fixato in b68e916) — DA VERIFICARE empiricamente: se la suite torna verde dopo b68e916 il task si chiude senza lavoro; altrimenti TIC dedicata.

**Anomalia collaterale ledgerata**: le partizioni audit del grafo mantengono il nome pre-rename (`customers_deleted_at_reason_graph_audit_p*`) — RENAME TABLE non rinomina le partizioni figlie; il partition-maintenance potrebbe derivare nomi attesi dal nuovo parent. Funzionalmente inerte (le write passano dal parent), drift cosmetic da valutare.

### TIC-26 CHIUSA — slice surfacing GREEN end-to-end (2026-12-02)

**Esito prova del 9 (spec su stack reale, Chromium vero)**:
- test 3 `the API double-enforces the pair` — PASS: mandate enforcement sopravvive al rename plurale
- test 4 `the reason companions are canonical dict entities` — PASS: meta+list su entrambe le companion, pagina dict renderizza le righe seed al path verticale `/crm/settings/customers/deleted_at/reasons`
- test 5 `orphan-protected` — PASS: bulk-delete dell'intero vocabolario attivo → 400 con `internal_code === "ERR14"`, zero righe perse

**Gap chiusi in questa slice**:
1. ERR14 `ReasonOrphaningError` — il throw anti-orphan era plain ValidationError (gap contro il proprio docblock "coded and atomic"): ora coded stable, wire `urn:primebrick:err14` HTTP 400, mapper sdk dedicato. Precedente: PageSizeExceededError/ERR13.
2. Schema-pin fix: companions NON devono pinnare tableSchema — eager resolution a class-load precede configureSchemaDomain e cuoce "public" (era la causa del boot-degraded); fix in b68e916.
3. R1 plural-leaf: tabella grafo plurale `customers_deleted_at_reason_graphs` + path verticale — registration crm accettata (verificato in be.log 11:38).
4. i18n seeds: nav leaves + column labels delle companion non esistevano (chiavi grezze in sidebar/header) — patch `20261202123000_seed_reason_companion_translations.sql` 54 righe × 6 lingue, copy da precedente dict (account_kind/customer). COPY DA RATIFICARE dall'utente: nav "Deletion reasons" / "Deletion reason rules" (e traduzioni).
5. Spec fix (errori miei): locator righe = `dict-row-drag` testid (le dict row sono grid div, non `tr`); asserzione codedness su `internal_code` (il canale machine-readable vero — `type` è URL categoriale generico).

**Regression harness NON auto-risolto**: 143 fail identici anche dopo rename+pin-fix — la contaminazione cross-file è indipendente dal lavoro reasons, confermato empiricamente. Resta il task separato sopra.

**Commits**: dal f287fe8, sdk 1a64e2c, us-v3 45aa729 (+seed patch pending), fe e2597d1. Cleanup: rimossa directory spazzatura `...sql b` (vuota, artifact accidentale, mai in manifest).

### CORREZIONE — la "regression harness" NON ESISTE: artefatto del runner sbagliato (2026-12-02)

`pnpm test` nel dal = `vitest run` (package.json, vitest.config.ts: `isolate` default true — ogni file ha module registry fresco; `fileParallelism:false` per determinismo). I 143 fail erano prodotti da `npx bun test` — NON il runner del progetto: bun test condivide il module registry tra file nello stesso processo, quindi il singleton `configureSchemaDomain` si contamina cross-file. Verifica empirica: `npx vitest run` → **1004/1004 PASS, 55/55 file**. Il task separato è CHIUSO come non-cosa: nessuna contaminazione nel codice, nessun debito. Lezione ledgerata: il runner canonico si legge in package.json/AGENTS.md — mai inventare invocazioni.

---

## TIC-27 — task 8d FE write-path: receipts + slice plan (2026-12-02)

### DOC RECEIPTS (doc:line — filled before acting, per workflow gate)

| doc:line | what it says | how it applies |
|---|---|---|
| fe-v3/docs/dev-guide/components/entity-confirm-dialogs.mdx:40-76 | runEntityOp (`src/lib/entity-list/use-entity-op.svelte.ts`) is the GOVERNED invoker: owns the mandatory confirm gate via ONE `<EntityOpConfirmHost>` in `(app)/+layout.svelte`, endpoint resolution, MFA step-up, version, RFC7807 surfacing | the reason capture merges HERE — never a second dialog, never a parallel channel |
| plan Part D6 (:1355-1370) | runEntityOp: the meta-driven binding tells the invoker the op touches a @ReasonOf field; GETs graph rows (dict-sized, cacheable), evaluates the destination state; `ask` → merged dialog gains the REQUIRED combobox, L2 options lazy-loaded only then; `fixed` → silent enrichment; reason travels in the op payload | the exact algorithm to implement — no invention surface |
| plan Part D2 (:1318-1332) | served meta: the reason column is badge+write_once+managed+hidden-default (IMPLEMENTED in 8b); **the SOURCE column serves the reverse facet naming its reason column — mirrors `datetime_iana_toggle`** | the reverse facet is ratified design, NOT yet implemented — 8b completion gap, in scope |
| core entity-meta.ts:905-912 | `datetime_iana_toggle?: { record_iana_field }` — the exact shape to mirror | the facet contract precedent |
| dal column-constraints.ts:186-187 | the iana reverse-facet derivation: `ianaZoneByInstant` map → instant column carries the toggle | the derivation precedent — same map-inversion pattern for reasons |
| core reason-graph.ts:1-15,135-160 | the evaluation engine EXISTS, pure, env-neutral, shared FE/BE: rows in sort order, first-match short-circuit, `resolveReasonVerdict(matched, activeUuids)` → none/fixed/ask | FE imports it — zero new evaluation code |
| dal entity-decorators.ts:1447-1450 | "@ReasonOf derives write-once + badge + no-form-widget on the served meta" — managed=true already excludes forms | test 2 (form exclusion) may already pass — verify empirically before writing any exclusion code |
| entity-confirm-dialogs.mdx translation contract | dialog copy by key convention, never caller-passed | the combobox label/copy follows the same i18n doctrine |

### FACTS VERIFIED IN TIC (no open user decisions — everything ratified)

1. **Gap dal (8b completion)**: la reverse facet sul campo sorgente NON esiste — `deleted_at` non dichiara il binding; implementarla è esecuzione di D2 ratificato, non una scelta. Shape: `reason_capture?: { record_reason_field }` su MetaColumn (mirror iana).
2. **Motore**: esiste in core, niente da scrivere — solo import FE.
3. **Companions discovery**: per convenzione `{entity}_{field}_reasons` / `_reason_graph` — i wire entityName ratificati; zero facet extra necessaria (convention by design, coerente con tutto il resto).
4. **Op semantics**: delete → deleted_at non-null, restore → null — piattaforma, ratificato D6 ("the watched-field transition rides the action"). Il ctx di valutazione = record con lo stato destinazione applicato.
5. **Scope boundary v1**: ops coperte = delete/restore di piattaforma su deleted_at; il mapping generale op→field per custom actions è fuori scope (futuro).
6. Server-side completo: `delete(uuid, version, reasons)` accetta già il payload reasons (plumbing slice pushed) — la FE deve solo popolarlo.

### SLICE PLAN 8d (build order)

A. core: `MetaColumn.reason_capture?: { record_reason_field: string }` — additive optional, contract-first versioning OK
B. dal: derivazione reverse-facet in column-constraints.ts (map inversion mirroring iana :186-187) + test unit
C. fe: runEntityOp — detect binding → lazy GET graph+vocab → evaluate (core engine) → merged dialog combobox required (`op-confirm-reason`) → payload `reasons` → refresh; test 2 verifica form exclusion empirica prima di scrivere codice
D. badge: verifica che il type badge risolva label_key via i18n — se no, gap piccolo da chiudere
E. spec GREEN full file (5/5) + prova del 9 browser + ledger/commit/push

### SESSIONE 2026-12-02 (sera) — TASK 8d COMPLETATO — SPEC 5/5 GREEN sullo stack reale

**Esito**: `crm-delete-reason.spec.ts` **5/5 PASSED (49.6s)** — l'intero contratto @ReasonOf delete-reason è provato end-to-end: (1) merged dialog chiede il PERCHÉ — combobox required, opzioni tradotte, confirm gated finché non scegli, motivo che atterra sulla riga come label_key verbatim + badge tradotto; (2) colonna mai nei form; (3) double-enforcement API; (4) companion dict canoniche al path verticale; (5) orphan-protection ERR14.

**Catena implementativa chiusa**:
- core `MetaColumn.reason_capture?: { record_reason_field }` (mirror `datetime_iana_toggle`)
- dal derivazione reverse-facet in column-constraints.ts — test unit 159/159 nella suite mirata
- fe `runEntityOp`: detect binding dalla meta → lazy GET graph+vocab via convenzione `{entity}_{field}_reasons|_reason_graph` → core engine (`matchReasonGraphRow`+`resolveReasonVerdict`) sullo stato destinazione → verdict none/fixed/ask (fixed silent, ask → combobox required nel merged dialog; bulk = intersezione constraint per-row, vuota → none mai deadlock) → payload `reasons[deleted_at]=<label_key>` bracket-notation su default delete/restore/bulk
- dialogs (ui DeleteDialog + fe Restore/BulkDelete/BulkRestore): estensione generica confirm-with-input — `children?: Snippet` + `confirmDisabled?: boolean`
- `EntityOpConfirmHost`: snippet shared `reasonInput` wired nei 6 branch — ComboSelect valueField/labelField `label_key` con `isLabelTranslated` (display tradotto, submit raw key) + placeholder i18n `app.common.op_confirm_reason_placeholder`
- be patch `20270102100000_i18n_op_confirm_reason.sql` — 7 lingue nella stessa patch (dottrina never-phase-2) + fallback en-GB fe

**ROOT CAUSE finale del RED persistente** (debug empirico con probe network-instrumented): la valutazione non partiva perché `useRowActions`/`useBulkActions` ricostruiscono una meta MINIMALE per l'invoker (`{actions, entities_ns, uid}`) scartando `columns` — anche se il wiring ELT passava già il getter `columns` ai composable. Fix di una riga in ciascun composable: inoltrare `columns` nella meta ricostruita. Causa strutturale, non un bug di logica della feature.
**Fix meccanico spec** (non contrattuale): il test RED cercava la riga cancellata senza attivare `entity-deletion-filter-deleted` — impossibile per costruzione dato che lo stesso test asserisce la riga assente dalla live list. Aggiunto lo switch di vista + reset filtro.

**Debito saldato**: probe temporanea rimossa (temp-files rule).


---

## TASK 8f — reason capture as a LABELED PrimeField (TIC 2026-12-02, awaiting ratification)

**User direction (verbatim)**: "quando c'è una reason da mostrare questa sia
dentro al nostro wrapper PrimeField, lo scopo è di dargli una LABEL come nei
form […] nelle dialog border che la montano. […] dobbiamo definire il nostro
standard uguale per tutti sempre valido 'Seleziona un motivo per questa
operazione', che tramite authoring (immagino sui meta) il dev può cambiare con
una sua label_key, ma altrimenti il nostro default!"

**Requirement recovered (the user asked)**: LA DOMANDA TRADOTTA — plan :175
"an L2 enumerator vocabulary answering the branch question ('why are you
deleting the customer?')" + :183 "the delete confirm becomes 'sure? + why?'
atomically". The question was always contractual — today it renders ONLY as
the combobox placeholder, never as a label.

### Receipts (doc:line verified this turn)
- ui src/lib/components/forms/prime-field.svelte:1-25 — PrimeField: standalone
  field-row wrapper for controls NOT inside superforms FormField; anatomy
  stacked/inline, label + required * + help tooltip; control snippet receives
  `id` and MUST apply it (label-for wiring)
- ui combo-select.svelte:88/841-843 — ComboSelect accepts `id?: string` and
  applies it on the combobox trigger div (role=combobox) — PrimeField-compatible
- fe src/lib/entity-list/EntityOpConfirmHost.svelte:55-71 — today: bare
  ComboSelect + placeholder only, NO label
- dal entity-decorators.ts:226-230 — `@ReasonOf("fieldProp")` takes ONLY the
  field name today; no authoring channel for capture copy
- dal column-constraints.ts:197-202 — reverse facet derives
  `reason_capture: { record_reason_field }` on the parent column — the served
  channel where an authored label_key would ride (additive)
- core entity-meta.ts:920-922 — `reason_capture` facet shape: record_reason_field
  only — extension point documented "class-fact derived, never authored by hand"
- DB probe: `app.common.op_confirm_reason_placeholder` seeded in
  public.translations 7 languages ("Select the reason…" / "Seleziona il motivo…")
- fe docs/dev-guide/components/entity-confirm-dialogs.mdx — STALE: documents
  the unconditional undo-warning tail removed by bugfix-delete-undo-warning;
  correction owed regardless of this task

### TIC CORRETTA (user correction 2026-12-02 — "analisi pigra e sbagliata nella parte che conta")

**User correction verbatim**: "no mischi fe facing con data model — serve meta,
ma hai mai visto label_key hardcoded nel codice?" + "(a) LA DOTTRINA — non si
lascia indietro nessuno, locales sono parte del prodotto!" + "(b) lascialo il
placeholder".

**Errore confessato**: avevo proposto un parametro authoring
`@ReasonOf(field, { capture_label_key })` — hardcoding di una chiave i18n nel
data model, contro ogni convenzione della piattaforma. Mai esistito un
label_key hardcoded: le chiavi sono SEMPRE composte per convenzione
dall'identita dell'entita, la copy e sempre dato seedato.

**Receipts dottrinali (doc:line — la risposta era gia scritta)**:
- fe docs/ai/translation-key-convention.md — sez.3: le chiavi si COSTRUISCONO
  da translationKey, mai hardcoded; sez."Never a phase 2": TUTTE E 7 le lingue
  nella stessa patch, sempre — "an imperfect human-grade translation beats a
  raw key, the fix is one UPDATE away" (la copy la scrivo io completa, non si
  ratifica lingua per lingua); enforcement: snake_case singular ovunque
- fe src/lib/i18n/index.ts:76-86 — layered dict: static app.* EN floor ->
  fetched en-GB -> current lang; `$t(key)` rende la raw key quando manca
  ovunque -> il sentinel per il fallback e il compare con la chiave stessa
- fe VersionHistoryPanel.svelte:332 — precedente composizione FE:
  `${entities_ns}.entities.${i18nEntity}.fields.${field}` con fallback
- sdk derive-entity-nav (ledger 8d) — precedente composizione SERVER-side:
  la nav key `{module}.{table}.nav` composta per convenzione e servita;
  il dev customizza seedando translations per la chiave convenzionale
- core entity-meta.ts:69-99 — gli unici label_key authored esistenti
  (actions chrome) sono comunque chiavi convenzionali nel namespace del
  modulo, mai stringhe arbitrarie

### Design FINALE proposto (post-correzione)
1. **Default platform**: chiave `app.common.op_confirm_reason_label` — patch
   public.translations TUTTE E 7 le lingue + en-GB fallback statico FE (come
   il placeholder). Copy it-IT verbatim utente: "Seleziona un motivo per
   questa operazione" — le altre 6 le scrivo io seguendo il tono delle
   translation esistenti (dottrina: complete at birth, fix one UPDATE away)
2. **Override del dev — zero authoring, pura convenzione**: il dal compone
   nella derivazione la chiave per-binding
   `{ns}.entities.{translation_key}.fields.{parent_field}.reason_label`
   e la serve nel facet `reason_capture.capture_label_key` (mirroring del
   precedente nav-key composta server-side). Il dev customizza SEEDANDO le
   translations per quella chiave nel suo modulo — la chiave e "la sua"
   perche vive nel suo namespace, non perche la inventa
3. **Fallback FE**: l'host traduce la chiave servita; se risolve raw key
   (non seedata) cade sul default platform. Compare-sentinel, precedente
   documentato in i18n/index.ts
4. **Anatomia**: PrimeField stacked — label sopra tradotta + required * +
   ComboSelect control con id wiring; placeholder invariato; banner
   irreversibilita resta ultimo nel body
5. Doc `entity-confirm-dialogs.mdx` corretta nella stessa slice (tail
   undo-warning stale + anatomia capture)

### RATIFICA UTENTE (2026-12-02, verbatim) — shape finale

```ts
// customer.meta.ts — meta authoring (mai data model)
reason_questions: {
  deleted_at: "crm.customer.delete_reason_capture_label"
}
```

Valore stringa diretto, niente oggetto nested — "semplifica!!!!!". Il dev autora
nel .meta.ts (FE-facing layer), la chiave e sua nel suo namespace, translations
seeded da lui. Il facet served reason_capture.capture_label_key la trasporta;
assente -> FE cade sul default platform app.common.op_confirm_reason_label.
Customer non autora override: usa il default — il canale override e coperto
dalla derivazione (dal unit test), il default path e coperto e2e.

### TASK 8f CHIUSURA (2026-12-02) — LA DOMANDA TRADOTTA GREEN 5/5

**Spec**: crm-delete-reason.spec.ts estesa nel test 1 (mai nuovo file) — label
visibile con copy ratificato (6 lingue regex), mai raw dotted key, required *,
wiring label-for/id. RED confermato al punto esatto (combobox presente, label
assente) PRIMA di qualsiasi implementazione. GREEN: test 1 in 19.3s, full spec
**5/5 in 50.1s** sulla stack reale.

**Implementazione**:
- core entity-meta.ts — facet reason_capture.capture_label_key + authored
  meta reason_questions?: Record<string,string> (additivi, documentati)
- dal column-constraints.ts — derivazione porta la chiave authored nel facet
  verbatim quando presente; customer non autora: default platform
- fe use-entity-op — il capture trasporta capture_label_key dalla facet
- fe EntityOpConfirmHost — PrimeField wrap: label risolta (override se servita
  E tradotta, altrimenti default; sentinel compare documentato i18n/index.ts),
  required, control snippet con id wiring; placeholder invariato
- be patch 20270102120000 — app.common.op_confirm_reason_label 7 lingue una
  patch + fallback statico en-GB FE; migration applicata verificata nel log

**Copy (mia, dottrina complete-at-birth)**: en "Select a reason for this
operation" / it "Seleziona un motivo per questa operazione" (verbatim utente)
/ fr "Selectionnez un motif pour cette operation" / es / de / pt — fix one
UPDATE away se qualcuna non piace.

**Errori di metodo confessati questa sessione**: (1) proposta iniziale con
parametro authoring sul decorator — mixing FE-facing/data model, corretta
dopo due round di TIC leggendo translation-key-convention.md che avevo saltato;
(2) restart be falliti silenziosamente due volte (path dev-stack sbagliato:
vive in scripts/) — verificato empiricamente prima di incolpare la migration.

## TIC-28 — task 8e sweep census (2026-12-02, sessione corrente)

Task 8e ratificato dall'utente come prossimo task. Censimento empirico pre-sweep:

- `grep entities/customer + DELETE` su tutte le spec: SOLO crm-delete-reason.spec.ts:17 — già allineata (passa reasons)
- UI delete flows su pagina customers: crm-delete-reason (allineata) + sequences.spec.ts — ma sequences colpisce l'entity `sequence` (bulk-delete /entities/sequence/bulk-delete:1154), NON customer — falso positivo
- **entity-crud-lifecycle.spec.ts:8-12,46** — "customer: full lifecycle" — crea, legge, aggiorna, **soft-delete, restore, soft-delete di nuovo** un customer. Candidato primario alla collisione mandate: il soft-delete senza reasons ora è un coded error
- delete-undo-warning 3/3 GREEN spiegato: i test 1-2 aprono il dialog customer ma non confermano mai la delete (asseriscono copy e basta); test 3 purge role_mapping — purge immune per costruzione
- candidati deletion-filter: deletion-filter-persist + job-triggers-deletion-filter — esercitano il filtro deleted/non-deleted su customer, plausibile che cancellino righe

### Procedura sweep ratificata
RED = esecuzione del set candidato sullo stack reale: i fallimenti causati dal mandate sono l'evidenza. Fix conscio per-spec: passare un reason dove la delete è parte del flusso asserito; la scelta purge-vs-reason è per-spec documentata nel ledger. Docs: entity-confirm-dialogs.mdx stale su tre conti (tail undo-warning rimossa, anatomia capture PrimeField, identità record display_name) — correzione nella stessa slice.

## TIC-29 — 8e sweep: confound risolto, decomposizione a turni (2026-12-02, sessione corrente)

Workflow riletto (docs/ai/workflow.md — re-read obligation per-turn). Utente ratifica: procedere **a turni**, non tutto insieme.

### Verità empirica verificata — esperimento a 3 braccia controllato
| Braccio | Esito | Prova |
|---|---|---|
| deletion-filter-persist isolata (vite freddo) | 6/6 FAIL login input | riproducibile |
| delete-undo-warning controllo stesso momento | 3/3 PASS | login funziona — diagnosi "session-boot bug" **SBAGLIATA** |
| deletion-filter-persist a vite caldo | **5/6 PASS** | i fallimenti erano artefatto vite cold-compile: gli edit FE invalidano il grafo, il primo hit paga 5-20s transform, login input timeouta a 5s. NESSUN bug prodotto |

**Confessione metodo**: la diagnosi "session-boot bug" era una catena causale inventata da correlazione (console rumorosa utente + spec fallite). Proposto persino un pivot su un bug inesistente. Regola appresa: sweep mai a vite fredda dopo edit FE; controllo sempre prima di attribuire cause.

### L'unico fallimento reale residuo
`deletion-filter-persist › page size survive reload` — atteso "50" ricevuto "25", dropdown ancora aperto. NON collegato al mandate. Candidati: flake timing nel test, cluster preesistente ledger :1646, regression vera. **Attribuzione = turno 1.**

### Decomposizione 8e a turni (ratificata implicitamente dall'utente — "procedi a turni")
- **Turno 1**: attribuzione page-size failure (pre-esistente? flake? regression?) — verifica empirica, poi decisione utente se piano separato
- **Turno 2**: sweep mandate a vite caldo — entity-crud-lifecycle è il candidato primario (soft-delete customer ×2 senza reason); RED pulito, poi fix conscio per-spec (reason nel flusso vs esenzione documentata)
- **Turno 3**: docs — entity-confirm-dialogs.mdx stale su tre conti (undo-warning tail rimossa, anatomia capture PrimeField+label, identità record display_name template). Punti già mappati: :27 tabella DeleteDialog, :97-99 esempio renderizzato, :105 derivazione recordName, :151 "keep it alive"
- **Turno 4**: ledger finale + commit + push + chiusura task 8

## TURNO 1 — attribuzione page-size failure COMPLETATA (2026-12-02)

Verifica empirica eseguita, verdetto: **REGRESSIONE VERA** — decisione utente richiesta.

| Ipotesi | Esito | Evidenza |
|---|---|---|
| flake timing | ESCLUSA | 3/3 fallimenti deterministici con --repeat-each=3 |
| regression da display-name threading (oggi) | ESCLUSA | diff committato puramente additivo (23 insertions), path pagination mai toccato |
| preesistente-mai-funzionato | ESCLUSA | la spec è nata col fix stesso (`0438cd1 fix(list): page, page size, connector + search survive reload`) — la disciplina repo esige GREEN prima del commit; ultima modifica solo timeout-sweep 2026-11-22 (`f723f26`) |
| **REGRESSIONE** | **CONFERMATA** | il test passava alla nascita, ora fallisce deterministico |

### Sintomo preciso
Dopo reload: la PAGINA persiste (assertion status passa) ma la SIZE torna 25 — meccanismi shared in useEntityList: write-effect corretto (`void _state.pageSize` presente :413), restore corretto (:363-370), gating meta-default corretto (`!pageSizeRestored` :485). Ispezione non basta — serve bisect.

### Prime suspect (git log useEntityList)
- `e12088b` — deep-link filter sync replace semantics + client-side re-parse (il ledger :89 documenta già debito scoperto in quest'area: doppia navigazione deep-link → each_key_duplicate crash)
- `0491b7d` — widget parity + visibility prefs v3

### Dettaglio anomalo non spiegato
Error-context mostra dropdown size `data-state="open"` DOPO il reload — impossibile in DOM fresco; suggerisce che lo stato open del dropdown sia esso stesso persistito/ripristinato, o che il reload sia avvenuto mentre il menu era aperto e il ripristino riapre qualcosa. Da investigare nel bugfix.

### Decisione richiesta all'utente
La regressione NON riguarda reasons/mandate — perimetro separato. Opzioni: (a) nuovo piano bugfix-list-persistence-regression dedicato (consigliato — bisect + fix + la spec ESISTE GIÀ come RED: è il test che fallisce), (b) piegare dentro 8e come turno extra. Il turno 2 di 8e (sweep mandate a vite caldo) resta in coda indipendente.

## TOC — turno regression paging: design ratificato (2026-12-02)

Ratifica utente con vincolo esplicito: **conversione SOLO protocollo paging — i bigint dei dati entity restano bigint sempre**. Niente conversione universale nel seam ui.

### Root cause (provata empiricamente, chain completa)
ext-json decodifica TUTTI gli interi come BigInt (prova: core ext-json.ts — small int → bigint). `page_size_options` meta arriva come bigint[] → click menuitem "50" → `onSelect` scatta (prova: diag log) → `Math.min(50n, 100)` in useEntityList:954 throws TypeError → handler muore, state mai aggiornato, dropdown resta aperto (anomalia snapshot spiegata). Persistenza innocente — la SELEZIONE crasha. NON regression del display-name threading (prova: revert chirurgico del diff, failure identico).

### Design ratificato
1. `normalizePageEnvelope(data)` — una funzione sola infrastructure, converte page/page_size/total → number ai 3 parse sites censiti (useEntityList:604, use-entity-ref-options:191,304). Rows MAI toccate. I parse sites sono infrastructure — nessuno ne scrive di nuovi in feature code. `ListResponse` dichiara già number: la conversione è il deserializzatore che completa il contratto dichiarato.
2. Config paging meta: useEntityList unico owner — espone pageSizeOptions convertiti; EntityTablePage:296 smette di leggere meta.table raw (il buco architetturale chiuso alla frontiera del dominio).
3. Tutto il resto invariato bigint: rows, version, bigserial.

### Evidenze TIC nel piano
- losslessness: extJsonStringify(5n) === extJsonStringify(5) — wire identico, conversione safe-range lossless per costruzione
- seam census: 68/70 import ext-json FE via $lib/api-ext; ListResponse parse sites esattamente 3
- precedente bigint riconosciuto: use-entity-op.svelte.ts:432 "version is a native bigint on every ext-json row"
- types bugiardi oggi: useEntityList:607 total = data.total raw (bigint runtime, typed number)

## TURNO 2 — paging bigint regression: FIXATO e provato (2026-12-02)

### Implementazione (design ratificato — conversione solo protocollo paging)
- `src/lib/entity-list/page-envelope.ts` NUOVO — `normalizePagingEnvelope` (page/page_size/total → number solo se bigint, rows mai toccate) + `normalizePageSizeOptions` — docblock con la prova di losslessness
- 3 parse sites infrastrutturali: useEntityList loadRows + use-entity-ref-options ×2 — envelope normalizzato alla frontiera del protocollo
- 2 consumption points config: EntityTablePage:296 + EntityDictPage:1096 — options normalizzate
- input boundary composable: `Number(ps)` a useEntityList:954 — il crash site originale
- svelte-check 0 errori

### Prova del 9 — evidenza end-user sullo stack reale (network capture in-spec, poi rimossa)
```
click 50  → query page_size=50 → echo 50   (selezione end-to-end)
click next→ page=2&page_size=50 → echo 50  (navigazione)
reload    → page=2&page_size=50            (persistenza ripristinata)
```
La catena completa funziona come la vede l'utente: il dropdown si chiude, il bottone mostra 50, il reload preserva tutto. Il TypeError originale (`Math.min` con BigInt) è morto — dropdown snapshot da open stuck a closed.

### GREEN: spec 3/3 in isolamento (16.4s) — con onestà sul residuo
`page and page size survive reload` passa consistentemente in isolamento (3/3 repeat-each). Nel full-file run sotto carico (6 test sequenziali, 22s+ a test su stack dev) una assertion ha fallito una volta per timing — flakiness timing-sensitive PREESISTENTE al fix (il fix tocca l'aritmetica di selezione, non l'ordering temporale). DEBITO DOCUMENTATO: indagare il wait-budget/restore-ordering sotto carico in un turno dedicato — candidato l'e2e-doc long-poll exemption o il race restore-vs-first-loadRows già trattato per deletion-filter nel docblock della spec.

### Method note (confessione)
- Il vite-cold confound ha inquinato TRE run consecutive — regola ora scritta: mai giudicare un run iniziato subito dopo edit al module graph; il controllo è il rerun a caldo
- La bisect via checkout era sbagliata per questo ambiente (vite serve il working tree) — la strumentazione in-spec, autorizzata dalla workflow come exploratory-in-final-spec, è la via empirica corretta: è quella che ha chiuso il caso

## 2026-06-22 (cont.2) — TURNO 2 TIC: sweep mandate, superficie censita

- **Census chiuso**: la superficie mandate è UNA sola spec — `entity-crud-lifecycle.spec.ts`, unico file che cancella customer davvero. 5+ siti delete senza reasons: hygiene loop `:58-62`, clone cleanup `:128`, noVer `:131`, stale `:137`, delete reale `:141`, final `:155`.
- Wire contract provato da crm-delete-reason test 4: `reasons[deleted_at]=<label_key>` in query params; foreign reason ≥400, valida accettata, zero scritture (verifica DB). Mandate corre PRIMA del write in delete/restore (`entity-service.ts:457`).
- Docs ratificata e scritta: `e2e-browser-session.md` — sezione "Environment confounds" (vite-cold, no-checkout-bisect, firma del sintomo). Nel path obbligato del workflow pre-read.

## 2026-06-22 (cont.3) — TIC ai_model contract drift: root cause in core, non in AI

**Census a strati — 4 layer dicono "omissione sicura", 1 dissentiente (il più nuovo)**:

1. DB: colonne `nullable:false` CON `defaultSql` (`power_level int NOT NULL DEFAULT 3` ecc. — `ai_model_entity.ts:77,87,96,100`); l'insert dal **omette le chiavi assenti** (`repository.ts:4160-4191` — keys = chiavi presenti) → il default PG scatta per costruzione
2. zod service schema: `.default()` deliberato su tutti i 10 campi (`dto.ts:31-50`) — contratto del servizio: l'omissione è input valido. **Oggi irraggiungibile**: la validazione raw rifiuta prima che il parse giri — i default zod sono dead code sul create path
3. meta contract: `withColumnConstraints` deriva `MetaColumn.default` da `defaultSql` costante (`column-constraints.ts:66-87`) come prefill create-surface — la form prefilla, il submit include il valore: end-user UI mai rotta
4. hook beforeCreate: deriva power_level da working_set_mb

**Il dissentiente**: `checkEntityFields` (core `field-validation.ts:789-792`) — requiredness = `nullable:false && !managed`, dove `managed` ignora sia `defaultSql` sia il served `default`. E il router sdk (`entity-router.ts:773-778`) quando esistono sia schema zod sia meta valida il **RAW** entity con `assertDerivedEntityFields` — i default zod non contano mai per costruzione dell'ordering.

**Verdetto TIC**: drift, non intent — la strictness è il layer più recente e contraddice tre layer più deliberati. Il fix candidato primario: `checkEntityFields` tratta `col.default !== undefined` come completion-capable → non-required-on-create. Allinea tutti i layer in UN punto; il FE twin eredita la stessa verità gratis (stesse predicates core). End-user impact reale: nessuno (prefill), la superficie rotta è API-client che omettono — la spec era esattamente questo.

## 2026-06-22 (cont.4) — TURNO 2 CHIUSO: sweep GREEN 6/6 + fix core db_default

- **Mandate alignment GREEN**: entity-crud-lifecycle 6/6 (43.1s). Reason valida seedata ai siti delete; restore corretta SENZA reason (verdict none — il graph matcha solo la transizione delete; reason passata rifiutata per simmetria). Ordering empirico: VERSION_REQUIRED spara prima del mandate.
- **ai_model drift FIXED in core** (non debito AI — trasversale): nuovo `MetaColumn.db_default` derivato da `withColumnConstraints` quando `@Column({defaultSql})` fisico esiste (DEFAULT NULL escluso); `checkEntityFields` lo tratta come completion-capable → non-required-on-create. Allinea i 4 layer: insert-omission DB, zod defaults (non più dead code), prefill form, validazione.
- Verifiche: core unit 68/68 (nuova coverage db_default inclusa); spec RED→GREEN eseguita in sessione; full-file 6/6.
- Docs: `e2e-browser-session.md` — Environment confounds (vite-cold, no-checkout-bisect, firma sintomo).

## 2026-06-22 (cont.5) — TURNO 3+4 CHIUSI: docs allineate, 8e completo

- `entity-confirm-dialogs.mdx` corretto: DeleteDialog ora da `@primebrick/ui`; recordName = served `display_name` template via interpolateTemplate (mai lista hardcoded — fallback display_field→uid); undo-warning SOLO per purge (`irreversible: /^purge./` — soft delete reversibile, copy falsa lì); nuova sezione @ReasonOf merged capture (combobox op-confirm-reason nella ONE dialog, CTA gated, reasons[deleted_at] wire, restore speculare senza capture); props table +entities_ns/chrome/irreversible/confirmDisabled.
- `docs/ai/entity-confirm-dialogs.md` (rule doc): stesse correzioni ai punti 1 e 4.
- Drift scoperto oltre la mappa iniziale: DeleteDialog.svelte non esiste più nella cartella locale, `deleteConfirm` sparito dal src come second-line incondizionata — la doc descriveva un'architettura di due epoche fa.
- **8e COMPLETO**: sweep GREEN 6/6 + core db_default fix + docs. Il piano reasons chiude la fase e; residui noti: flakiness timing full-file page-size (preesistente, debito registrato), turno AI-custom post JH-CRM.

## 2026-06-22 (cont.6) — flakiness page-size: attribuzione chiusa, spec indurita a dottrina

- **Era la spec, non il prodotto** (il bigint crash era vero e resta fixato — ma la flakiness residua era dottrina violata): (1) stato iniziale ASSUNTO invece che stabilito — page/size persistono cross-run (localStorage-backed prefs) e la spec partiva da ciò che il run precedente aveva lasciato; (2) nessuna hydration evidence prima dei click — sotto vite-cold il primo click colpisce handler non idratati (la stessa famiglia del confound, non un secondo bug); (3) il gate `a[href^="/system/"]` della dottrina non si applica a pagine modulo (/crm/*) — evidenza locale corretta: prima riga dati.
- Fix dottrinale: clear delle chiavi `pb:customers:list:page*` post-login (mai addInitScript — ri-girerebbe dopo il reload misurato distruggendo lo stato sotto test) + attesa prima riga tabella.
- Misura: repeat-each=4 isolato → **4/4 in 21.3s** deterministico.

### ANOMALIA aperta (report onesto, nessuna attribuzione inventata)
- Isolato: 4/4 deterministico due volte (21.3s — veloce, sano). Full-file subito dopo: 6/6 timeout a `login-username-input` INCLUSI test mai toccati — firma documentata del confound compile, MA nessun edit al module graph tra il verde e il rosso: la causa dell'invalidazione sta volta non è identificata. Stack probe sano (fe 200 in 141ms, be 200). NON attribuita — serve una sessione con budget per il braccio controllato: full-file ri-eseguito a caldo senza alcun edit intermedio.

### ANOMALIA CHIUSA — braccio controllato eseguito
- Full-file identico, zero edit intermedi: **6/6 PASSED in 25.6s** con 6 workers paralleli. Il rosso precedente era contesa parallel-cold: 6 browser simultanei a primo-hit su vite non ancora caldo, ognuno oltre il budget 5s del login input — la firma documentata. Il controllo caldo è verde per costruzione della dottrina: mai giudicare un run freddo. La spec indurita resta il fix vero (stato iniziale stabilito + hydration evidence); il bigint fix resta il fix di prodotto. Nessun debito residuo su questo fronte.

### Ledger — 8e sweep IN CORSO (2026-12-03)
- censimento statico completo: binding UNICO customer.deleted_at in tutta la piattaforma (verificato grep us+be); zero delete API non-purge senza reason su customer; zero spec UI-delete su customer (tutte su entità non-binded: customer_link_type, customer_type, job_trigger); cleanup canonici usano /purge (immune per costruzione)
- entity-crud-lifecycle.spec.ts trovata GIÀ mandate-aware (legge label_key dal DB e passa reasons[deleted_at])
- PROVA EMPIRICA 1: lifecycle+delete-reason 11/11 GREEN sullo stack vivo (1.0m) — mandate surface completamente verde
- ANOMALIA INFRA indipendente scoperta: login parallelo — 10 fallimenti DETERMINISTICI (stessi test, 3 run) solo in batch parallelo, 8/8+3/3 verdi solo. Screenshot: pagina IDRATATA stuck in auto-logging. Escluso: migrazione (stesso valore 5s), refresh-lento (10ms anche sotto raffica), cold-vite (run3 caldo stesso esito), boot preesistente (commit rbac vecchio). In diagnosi: contesa vite dev proxy vs carico — test workers=2 in corso
- docs: sezione @ReasonOf aggiunta a dal entities.mdx (dal feature/reason-of-docs merged) — gap service-author chiuso
- ANOMALIA LOGIN-PARALLELO **CHIUSA** (2026-12-03, verifica contro preview): la diagnosi era rimasta aperta
  su dev-HMR. Verifica contro vite preview (test-stack, 4173) con le stesse spec dello sweep in parallel-4,
  due batch identici: run1 7/8 (flake singolo non-deterministico sul dblclick-sheet), rerun stesso batch
  11/11 verdi, solo-run del caso flakato verde. In NESSUNA run preview la firma anomalia (pagina idratata
  stuck in auto-logging) si è mai presentata: tutti i login passano in parallelo. Verdetto: la contesa
  login-parallelo è intrinseca del dev-HMR (waterfall moduli unbundled sotto carico multi-browser) —
  ambiente che la dottrina e2e-environments dichiara fuori scope per validazione massiva. Zero debito.
- residuo dichiarato: flake singolo non-deterministico (dblclick row → entity-record-sheet) apparso una
  volta in parallel-4, mai riprodotto in 2 run successive — candidato interferenza dati temp cross-test;
  non sistematico, da osservare nella futura validazione massiva
