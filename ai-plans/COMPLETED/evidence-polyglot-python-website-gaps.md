# Evidence pack — Python authoring gaps for website polyglot code tabs

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis — an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `ai-plans/feature-polyglot-tabbed-examples.md:8-11` | direttiva utente verbatim: ogni esempio codice tabbato TS/PY/C#, "le libs ci sono", verifica se sai produrre l'esempio corretto, **ma non inventare** | questo pack serve a decidere solo su evidenza, mai su memoria |
| `ai-plans/feature-polyglot-tabbed-examples.md:51-57` | vincoli permanenti: mai inventare sintassi; ogni esempio deriva file:line dal repo della lingua; wire-level REST è language-neutral | ogni gap qui sotto distingue API reale, pass-through reale e assenza |
| `ai-plans/feature-website-polyglot-code-tabs.md:93-119` | censimento dei 19 blocchi preview realmente presenti nella pagina developer | la matrice qui sotto usa quel censimento, non una lista reinventata |
| `ai-plans/feature-website-polyglot-code-tabs.md:209-227` | strict parity-first: prima le API devono esistere, poi il sito le mostra | questo documento è il pacchetto di input per la lane Python che chiude le dependency |
| `ai-plans/arch-polyglot-python-microservices.md:4647-4648`, `4674` | W3.1 nav-derivation chiuso: GREEN 19/19 Python e TS; matrice 33/33 superfici verde ×2; la prova browser finale resta in W3.4 | la nav NON va più elencata come missing point; sarebbe un'evidenza stantia |
| `ai-plans/_template.md:8-19` | ogni state claim deve portare file:line; prova non vacua | il pack contiene solo evidenza osservata o probe eseguiti nel turno |
| `primebrick-v3-website/specs/e2e/use-cases-developer-canonical.e2e.ts:8-20` | la pagina developer condanna la fabbricazione di meccanismi inesistenti | il pack evita sia l'invenzione sia il falso negativo ("manca" quando invece esiste) |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 | lettura `feature-website-polyglot-code-tabs.md` + `feature-polyglot-tabbed-examples.md` + sezione W3.1 del piano Python | ✅ done | piani letti; census e direttiva confermati | usare il census senza copiare gli errori di classificazione |
| 2026-12-18 | grep mirati su `primebrick-v3-sdk-py/src` e `primebrick-v3-dal-py/src` per `write_mode`, `field_secured`, `depends_on`, `foreign_key`, `sequence_field`, `cache_key`, `action_middleware` | ✅ done | zero hit authoring per quasi tutti; `depends_on` zero hit perché non ha validazione dedicata, ma passa come meta arbitraria | distinguere assenza semantica da assenza di grep-token |
| 2026-12-18 | probe in-memory Python `with_column_constraints` su entity con `ref_entity` + colonna authored `depends_on` | ✅ done | output `MERGE_OK`; le colonne `legal_form_uuid` e `local_address_uuid` conservano `depends_on` e derivano `ref.entity` | `depends_on` NON è un missing point semantico; va solo misurato/ufficializzato |
| 2026-12-18 | confronto TS `refDisplayJoinsFor` con Python `_list_shape` | ✅ done | TS costruisce join display generici; Python costruisce solo join audit actor | MP-01 confermato |
| 2026-12-18 | ispezione `entity_events.py`, `nats_events.py`, testee fabric e boilerplate Python | ✅ done | emissione events esiste ed è conformance-testata, ma il boilerplate non la wiring e la config `@Entity(events)` non esiste | MP-10 confermato come gap di integrazione/config, non di assenza totale |
| 2026-12-18 | ispezione audit write/read Python | ✅ done | `write_audit_row` esiste ed è invocata da add/update/delete-restore; `EntityService.audit` ritorna sempre pagina vuota | MP-04 confermato |
| 2026-12-18 | ispezione cache/writeMode/IANA/FLE/sequence/FK/Clonable Python | ✅ done | nessuna superficie authoring/runtime equivalente; dettagli file:line sotto | MP-02/05/06/07/08/09/12/13 confermati |
| 2026-12-18 | creazione evidence pack | ✅ done | questo file | passare alla sessione Python; nessuna modifica ai repo di codice in questa lane |
| 2026-12-18 | self-review precisione riferimenti | ✅ done | eliminati i range approssimati; corretti refs nav/relation/bulk/audit/events/cache; matrice aggiornata | mantenere il pack come input, non come verità eterna |
| 2026-12-18 | controllo incrociato copy website hero/zero-gen contro DAL TS | ✅ done | anomalia trovata: gli snippet non dichiarano `@AuditTrail()` ma il copy vende audit trail; `@AuditTrail` è opt-in separato nel DAL | la lane website deve correggere la sorgente TS prima di tradurre quei due blocchi |
| 2026-12-18 | checker in-memory dei riferimenti `repo/path:line` nei due piani | ✅ done | 101 occorrenze controllate: tutti i file esistono e tutti i range sono dentro la lunghezza dei file; zero replacement char; zero righe tabella rotte | commit path-scoped del pack + aggiornamento lane-madre |
| 2026-12-18 | `git add` path-scoped dei due piani, `git commit`, `git push origin feature/nav-virtual-groups-red-specs` | ✅ done | commit `d0c355a` pushato su `origin/feature/nav-virtual-groups-red-specs`; nessun file delle lane sporche incluso | handoff all'utente/sessione Python |

> Continuation of `feature-website-polyglot-code-tabs.md` — estrae solo la
> verità empirica Python necessaria a sbloccare la lane website. Non è un
> piano di implementazione website e non autorizza modifiche ai repo Python:
> è l'input che la sessione Python deve leggere, correggere se necessario e
> trasformare in wave governed.

## Status: 🟢 DONE — archived 2026-12-29 (task 5 → arch-polyglot-root.md#18; task 7 → feature-website-polyglot-code-tabs.md). Il vincolo python è sciolto: verde 46/46 superfici — le classificazioni PARTIAL/MISSING in questo file sono STORIA del 2026-12-18, non lo stato attuale

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Raccogliere evidenza empirica TS/Python sui missing point website | ✅ done | 2026-12-18 | file:line e probe in questo documento |
| 2 | Correggere i falsi missing point del piano website precedente | ✅ done | 2026-12-18 | `depends_on` non è assente; audit-write non è assente; events non sono assenti in assoluto |
| 3 | Produrre il pack per la sessione Python | ✅ done | 2026-12-18 | questo file |
| 4 | La sessione Python valida o smentisce ogni MP con doc receipts propri | ✅ done | 2026-12-21→12-28 | consumato per intero: gli MP sono citati come doc receipts delle wave (§13.111 del piano python) e chiusi uno a uno — MP-05 writeMode (W-WMODE.1), MP-01 display-joins (W-REFJOIN), MP-06/14 iana (W-IANA), MP-07 sequence (W-SEQNOW.1/2), MP-08 cache (W-CACHE.1/2), MP-12 FLE (W-FLE.1-7); MP-02/04/09/10/11/13 già coperti da superfici esistenti. Verdetto finale misurato: python verde su 46/46 superfici conformance, zero casi falsi |
| 5 | Quick win: conformance/ufficializzazione cascade `depends_on` Python | ➡️ moved | 2026-12-29 | re-homed in `arch-polyglot-root.md` task 18 — mai eseguita come wave dedicata: la preservazione authored è verde nella superficie entity-meta-merge, ma il caso depends_on dedicato resta da aggiungere |
| 6 | La sessione Python sceglie e pianifica le wave di port per MP-01…MP-13 | ✅ done | 2026-12-21→12-28 | le wave sono state scelte ed eseguite (vedi riga 4) — il programma python è completo e archiviato in `COMPLETED/arch-polyglot-python-microservices.md` |
| 7 | La lane website implementa le tab solo dopo che i simboli usati esistono file:line | ➡️ moved | 2026-12-29 | governed da `feature-website-polyglot-code-tabs.md` — il vincolo python è sciolto: tutti i simboli esistono e sono conformance-misurati (46/46); la decisione di implementazione resta della lane website |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Parte A — Come leggere questo pack

Classificazione usata, deliberatamente stretta:

- **REAL** — la capacità necessaria al blocco website esiste oggi in Python ed è invocabile senza inventare API. Può mancare una conformance surface specifica: lo diciamo esplicitamente.
- **PARTIAL** — esiste una parte reale (meta, route shell, emissione primitiva), ma manca almeno una semantica che il blocco TS dimostra. Un esempio completo oggi sarebbe fuorviante.
- **MISSING** — non esiste authoring/runtime Python equivalente. Qualsiasi esempio sarebbe sintassi inventata.
- **NEUTRAL** — output language-neutral: non dipende dal linguaggio del servizio.

Doppia trappola evitata:

1. **inventare** API che non esistono;
2. **dichiarare mancante** ciò che esiste solo perché il token greppato non compare. Il caso empirico è `depends_on`: zero hit perché non ha una validazione dedicata, ma il merge lo preserva e il runtime filtro già lo sostiene.

## Parte B — Correzioni empiriche al piano website precedente

Il piano website corrente contiene alcune classificazioni troppo pessimistiche o stantie. Queste sono correzioni empiriche, non opinioni:

1. **`depends_on` NON è assente.**
   - Python `with_column_constraints` copia la colonna authored (`meta_merge.py:200` `col = dict(col)`) e non include `depends_on` fra i derived props vietati (`meta_merge.py:35-38`, `217-222`).
   - `ref_entity` deriva il contratto served `type:"ref"` + `ref.entity` (`meta_merge.py:180-185`, `322-323`).
   - Il list service ammette come filterable le colonne meta non opt-out che esistono fisicamente (`entity_service.py:168-176`) e valida i filtri contro quell'allowlist (`entity_service.py:285-310`).
   - Probe eseguito nel turno: una colonna authored con `depends_on` esce nel merged meta con `depends_on` intatto e `ref: {"entity": …}` derivato. Output osservato:

```json
{
  "key": "legal_form_uuid",
  "type": "ref",
  "depends_on": {"field": "country", "filter_field": "country"},
  "pg_type": "uuid",
  "ref": {"entity": "legal_form"}
}
```

   IlFE consuma `depends_on` come fatto form-surface (`primebrick-fe-v3/src/lib/entity-form/depends-on.ts:1-8`) e lo usa per filtrare le opzioni ref (`FormFieldDispatcher.svelte:793-800`, `use-entity-ref-options.svelte.ts:25-28`). Quindi il cascade non richiede display join generici: richiede meta + `/list` filtrata, entrambe presenti. **Va misurato/ufficializzato, non portato da zero.**

2. **Audit-trail write NON è assente.**
   - `EntityDecl.audit_trail` esiste (`primebrick-v3-dal-py/src/primebrick_dal/entity.py:113-118`).
   - `write_audit_row` scrive nella `<table>_audit` solo quando il fact è presente (`executor.py:223-230`).
   - È invocata dopo add (`executor.py:390-398`), update (`executor.py:557-565`) e delete/restore (`executor.py:620-628`).
   - Il commento in `entity_service.py:537-540` che elenca "audit-trail writes" fra gli unported è stantio o impreciso. La parte davvero mancante è la **lettura** audit: MP-04.

3. **Entity events NON sono assenti in assoluto.**
   - Esiste una implementazione di emissione conforming (`entity_events.py:1-19`, `130-144`, `173-240`).
   - Esiste la porta NATS (`primebrick-v3-sdk-py/src/primebrick_sdk/nats_events.py:1-8`, `115-158`).
   - Il testee fabric la usa davvero (`primebrick-v3-fabric-spec/harness/testees/py/events-testee.py:302-314`).
   - Ma il boilerplate Python non la wiring (`grep` su `py-boilerplate/src`: zero hit per `entity_events`/`event_port`/`make_nats_entity_event_port`) e la config `@Entity(events:false|except)` non esiste. MP-10 quindi è gap di configurazione/integrazione/vocabolario, non di assenza totale.

4. **La relation facet served/nav non è completamente assente.**
   - Python `assemble_meta` passa `service["relation_facet"]` nel meta (`primebrick-v3-sdk-py/src/primebrick_sdk/entity_router.py:399-403`).
   - La nav derivation riconosce `relation_facet` e non emette leaf (`primebrick-v3-sdk-py/src/primebrick_sdk/nav_derivation.py:153-155`).
   - Mancano però le guardie/enforcement che rendono quella facet semanticamente equivalente a `@Relation`: MP-03.

5. **Duplicate/bulk route shell esiste già.**
   - Python `entity_router.py` dichiara la famiglia di azioni (`entity_router.py:17-18`), deriva i permessi bulk/duplicate (`entity_router.py:318-324`) e registra le route `duplicate`, `bulk-delete`, `bulk-restore`, `bulk-update` (`entity_router.py:583-615`).
   - Il backing DAL composition non espone questi metodi (`entity_service.py` termina con single-row get/create/update/delete/restore/audit; nessun `duplicate`, `bulk_delete`, `bulk_restore`, `bulk_update`). Quindi la shell non basta: MP-09.

6. **Nav derivation non è più un missing point.**
   - La sezione W3.1 del piano Python registra GREEN 19/19 in entrambe le lingue e matrice 33/33 verde (`ai-plans/arch-polyglot-python-microservices.md:4647-4648`); il wiring live importa `derive_entity_nav` (`primebrick-v3-sdk-py/src/primebrick_sdk/create_microservice.py:23`) e assegna il risultato a `registrar_endpoints["nav"]` (`create_microservice.py:265-277`). Non va più citata come gap per questa lane.

7. **Anomalia sorgente website, non un missing point Python: hero/zero-gen vendono audit trail ma il loro snippet TS non dichiara `@AuditTrail()`.**
   - Hero: il codice mostrato compone solo `Deletable(Auditable(EntityBase))` (`primebrick-v3-website/src/components/use-cases/dev/dev-variant-shell.astro:131-143`) e la caption dice che "the audit trail" ora esiste (`dev-variant-shell.astro:146-147`).
   - Zero-gen: il codice mostrato compone solo `Deletable(Auditable(EntityBase))` (`primebrick-v3-website/src/components/use-cases/dev/zero-gen-proof.astro:222-226`) mentre copy/flow parlano di audit trail insert-only (`zero-gen-proof.astro:23`, `30-33`, `44`).
   - Nel DAL TS `Auditable` aggiunge solo colonne di audit; `@AuditTrail()` è un opt-in separato (`primebrick-dal-v3/src/entities/entity-base.ts:18-24`) e l'audit port viene legato SOLO se il decorator è presente (`primebrick-dal-v3/src/entity/entity-service.ts:795-803`).
   - Conseguenza empirica: quei due blocchi non sono una sorgente TS coerente da tradurre così com'è. Prima va decisa la correzione del blocco TS (aggiungere `@AuditTrail()` oppure correggere il copy). MP-04 resta reale perché l'esempio entity→FE dichiara esplicitamente `@AuditTrail()`.

## Parte C — Matrice empirica per blocco website

| # | blocco website | stato Python oggi | evidenza positiva | gap che impedisce l'esempio identico |
|---|---|---|---|---|
| 1 | hero entity | **REAL per entity/routes; ANOMALIA sorgente su audit trail** | `EntityDecl`/`Column` (`dal-py entity.py:36-52`, `102-118`); uso reale boilerplate (`py-boilerplate entities.py:28-50`) | il gap audit non è traducibile finché il blocco TS è incoerente; se si corregge aggiungendo `@AuditTrail`, Python ha write trail ma non read trail: MP-04 |
| 2 | zero-gen entity+routes | **REAL per CRUD/OpenAPI/meta; ANOMALIA sorgente su audit trail** | `make_service_routes` (`sdk-py service_routes.py:91-97`, `160-172`); dichiarazione brick reale (`py-boilerplate service_routes.py:37-82`) | stessa anomalia del hero; se `@AuditTrail` entra nel contratto del blocco, audit read è MP-04 |
| 3 | entity→FE umbrella | **MISSING come insieme** | nav derivation ora reale; audit/deletable columns reali | mancano cache, sequence, writeMode, IANA, Clonable; basta una mancanza per vietare l'esempio completo |
| 4 | relatability `@Ref`/`@ForeignKey` | **PARTIAL** | `Column.ref_entity` + served `ref.entity` reali (`entity.py:52`, `meta_merge.py:180-185`) | `@ForeignKey` e schema-diff/emissione constraint assenti: MP-02/MP-13 |
| 5 | ref/display `@Relation` | **PARTIAL** | served `ref.entity` reale; `relation_facet` pass-through served/nav (`entity_router.py:399-403`) | display join generici assenti MP-01; enforcement relation assente MP-03; cache assente se l'esempio la include |
| 6 | cascade `depends_on` | **REAL ma non ancora governato da conformance dedicata** | probe MERGE_OK; filter composition reale; FE cascade language-neutral | nessun port semantico necessario; serve test/golden anti-regressione prima di usarlo come prova pubblica |
| 7 | data protection `@FieldSecured` | **MISSING** | — | MP-12 FLE completo |
| 8 | IANA/write-once | **MISSING** | export Python consuma `datetime_iana_toggle` (`sdk-py entity_export.py:20-53`) | authoring/validazione/write lifecycle assenti: MP-05/MP-06/MP-14 |
| 9 | behaviors audit/deletable/clonable | **PARTIAL** | audit/deletable physical columns reali; soft delete/restore reali | `Clonable`/duplicate assenti: MP-09 |
| 10 | caching `@Cached`/`@CacheKey` | **MISSING** | — | MP-08 |
| 11 | OpenAPI source | **REAL** | stessa evidenza di zero-gen: `make_service_routes` genera handlers+spec | nessuno per il blocco |
| 12 | OpenAPI YAML output | **NEUTRAL** | artifact language-neutral | nessuno |
| 13 | markdown docs output | **NEUTRAL** | artifact language-neutral | nessuno |
| 14 | events opt-out/except | **PARTIAL** | emissione primitive + NATS port reali | config assente, wiring brick assente, vocabolario purge/duplicate/bulk incompleto: MP-10 |
| 15 | SSE route | **REAL** | `streaming="sse"` e `ctx["sse"]` (`rpc_router.py:432-460`), writer (`sse_writer.py:24-49`) | nessuno |
| 16 | typed errors | **REAL** | `ValidationError(message, internal_code, extra)` (`rpc_router.py:49-57`) | nessuno |
| 17 | MFA entity delete hook | **PARTIAL tendente a MISSING end-to-end** | route-level `mfa` esiste in `RpcRoute` (`rpc_router.py:153`) e middleware chain (`rpc_router.py:386-398`) | nessun hook per azioni entity generate; consume default è unavailable perché correlation lane non portata (`mfa_step_up.py:9-16`, `47-51`): MP-11 |
| 18 | writeMode | **MISSING** | — | MP-05 |
| 19 | S3 client | **REAL external** | non dipende da Primebrick; Python può usare `boto3` | nessuno, ma non prova parity Primebrick |

Sintesi corretta: dei 17 blocchi authoring/consumer, Python oggi è pienamente reale senza caveat su **4** (OpenAPI source, SSE, typed errors, S3). Hero e zero-gen sono reali per entity/CRUD/OpenAPI/meta, ma non possono essere classificati come pienamente reali finché il loro testo TS vende audit trail senza dichiarare `@AuditTrail()`. Il cascade è un **quinto blocco semanticamente presente**, ma prima di usarlo come prova pubblica va protetto da una superficie di conformance dedicata. Python è parziale su **5** (relatability, ref/display, behaviors, events, MFA); manca sulle parti avanzate trasversali che alimentano gli altri blocchi.

## Parte D — Cosa Python può già mostrare senza invenzione

### D.1 Entity declaration base — REAL

- `Column` supporta `name`, `pg_type`, `key`, `unique`, `nullable`, audit/deletable, `length`, `default_sql`, `identity`, `ref_entity` (`primebrick-v3-dal-py/src/primebrick_dal/entity.py:36-52`).
- `EntityDecl` supporta table/schema/column inventory e `audit_trail` (`entity.py:102-118`).
- Uso reale nel brick: `primebrick-us-v3/py-boilerplate/src/boilerplate/entities.py:28-50`.

Forma reale: data-not-ceremony. Non bisogna tradurre `@Column` in decoratori Python immaginari.

### D.2 CRUD/OpenAPI/meta composition — REAL

- `make_service_routes` compone entity routers, RPC routers e OpenAPI handler (`primebrick-v3-sdk-py/src/primebrick_sdk/service_routes.py:91-97`, `160-172`).
- Il boilerplate dichiara permission per azione e passa entities+rpc+info alla stessa funzione (`primebrick-us-v3/py-boilerplate/src/boilerplate/service_routes.py:37-82`).

### D.3 SSE + typed errors — REAL

- `RpcRoute` accetta `streaming` (`rpc_router.py:140-155`); il router crea lazy SSE writer in `ctx["sse"]` (`rpc_router.py:432-460`).
- writer wire contract in `sse_writer.py:24-49`.
- `ValidationError(message, internal_code, extra)` in `rpc_router.py:49-57`.

### D.4 Cascade `depends_on` — REAL ma da ufficializzare

Evidenza già riportata in Parte B. Azione tecnica minima per la sessione Python: trasformare il probe in una superficie misurata persistente (unit/golden/conformance) che copra:

1. merge served meta: `depends_on` preservato + `ref.entity` derivato;
2. `/list` accetta filtri sul `filter_field` fisico;
3. un brick pilota serve il meta e risponde alla query scoped;
4. nessuna regressione quando il vocabolario meta evolve.

## Parte E — Missing point implementation-grade

### MP-01 — Display join generici per `@Ref` (non audit actor) — PARTIAL/MISSING

**Blocchi website:** ref/display, relatability, entity→FE umbrella.

**Verità TS:**

- `@Ref` è meta-only, non una FK (`primebrick-dal-v3/src/meta/entity-decorators.ts:209-213`, implementazione `879-883`).
- Il served meta deriva `type:"ref"` + `ref.entity` (`meta/column-constraints.ts:176-184`).
- Il service registra il display template tramite `registerRefDisplay` (`entity/domain-service.ts:148-150`); `makeServiceRoutes` lo invoca con il template risolto dal meta (`primebrick-v3-sdk/src/http/service-routes.ts:312-313`).
- Il registry name→service è esplicito: serve a risolvere `ref.entity` verso classe/display e degrada al raw uuid se il target non è registrato (`primebrick-dal-v3/src/entity/entity-registry.ts:1-26`, implementazione `46-66`).
- `refDisplayJoinsFor` costruisce join LEFT per ogni colonna `refEntity` non audit/non clone e proietta `<column>_name` (`entity/entity-service.ts:1040-1084`).
- I join generici entrano nella shape condivisa tramite `joinsFor` (`entity/entity-service.ts:1087-1111`).
- Il FE si aspetta il sibling `<key>_name` e lo preferisce al raw uuid (`primebrick-fe-v3/src/lib/components/entity-list-table/table/TableCell.svelte:65-69`).

**Verità Python:**

- `Column.ref_entity` esiste (`primebrick-v3-dal-py/src/primebrick_dal/entity.py:52`) e il merge deriva `ref.entity` (`meta_merge.py:180-185`, `322-323`).
- `service_routes.py` ha già la seam: se il service espone `register_ref_display`, lo chiama (`primebrick-v3-sdk-py/src/primebrick_sdk/service_routes.py:148-152`).
- Ma grep su `primebrick-v3-dal-py/src`: **zero implementazioni** di `register_ref_display`/registry equivalente.
- `_list_shape` costruisce solo join audit actor (`entity_service.py:384-440`); la raccolta `_actor_columns` è limitata a created/updated/deleted_by (`entity_service.py:186-192`).

**Delta da chiudere:** registry/lookup entity→display template, rendering template SQL, projection `<column>_name`, integrazione in list/get/search/sort come nel riferimento. FLE interactions vanno valutate dopo MP-12; la versione base può coprire target non secured se il riferimento lo consente.

### MP-02 — `@ForeignKey` fisico + emissione schema/migration — MISSING

**Blocco website:** relatability.

**Verità TS:**

- `@ForeignKey(() => CustomerEntity)` dichiara una constraint fisica; default target `@Key`, `ON DELETE RESTRICT`/`ON UPDATE NO ACTION` (`primebrick-dal-v3/src/meta/entity-decorators.ts:1221-1232`).
- Resolution/validation in `entity-decorators.ts:2231-2256`.
- Schema snapshot e patch SQL emettono la constraint (`schema-diff/build-entity-snapshot.ts:197-199`; `schema-diff/emit-sql-patch.ts:127-129`, `309-313`).

**Verità Python:**

- grep su `primebrick-v3-dal-py/src` e `primebrick-v3-sdk-py/src`: zero hit authoring `foreign_key`/`foreignKey`.
- `Column` non ha alcun campo FK (`entity.py:36-52`).
- Esiste migration apply engine, ma non una pipeline schema-diff Python (vedi MP-13).

**Delta da chiudere:** dichiarazione fisica sulla column/entity declaration, risoluzione target lazy o equivalente Pythonic, validazione, snapshot e emissione SQL. Senza questa catena l'esempio `@ForeignKey` Python sarebbe manuale SQL travestito da authoring.

### MP-03 — `@Relation` semantic enforcement — PARTIAL

**Blocco website:** ref/display.

**Verità TS:**

- `@Relation` dichiara edge parent→child, served facet, no display statico, immutability degli end columns e unique unordered-pair+type index (`primebrick-dal-v3/src/meta/entity-decorators.ts:1284-1308`).
- `withColumnConstraints` risolve la facet (`meta/column-constraints.ts:112-117`), vieta `display_field`/`display_name`, richiede facet fields served e inietta `immutable` (`meta/column-constraints.ts:1154-1232`).

**Verità Python:**

- `service["relation_facet"]` può essere servito (`sdk-py entity_router.py:399-403`) e la nav lo riconosce (`nav_derivation.py:153-155`).
- Non esiste validazione che i campi parent/child/type siano served refs.
- Non esiste injection `immutable` degli end columns.
- Non esiste derivazione dell'indice unordered pair+type.

**Delta da chiudere:** una dichiarazione Python first-class della relation facet (non una chiave dict opaca), merge/enforcement meta, schema/migration dell'indice. Fino ad allora la parte nav/meta è reale ma non dimostra la semantica TS.

### MP-04 — Audit-trail read plane — PARTIAL/MISSING

**Blocchi website:** entity→FE umbrella, perché l'esempio dichiara `@AuditTrail()`; rilevante anche per zero-gen se l'output visivo "audit trail insert-only" viene interpretato come history tabellare.

**Verità TS:**

- il service espone `audit(uuid,page,limit)` interrogando la audit table, paginando, arricchendo i delta ref e decriptando i delta secured (`primebrick-dal-v3/src/entity/entity-service.ts:2003-2027`).

**Verità Python positiva:**

- write trail esiste: `write_audit_row` (`primebrick-v3-dal-py/src/primebrick_dal/executor.py:223-230`) ed è invocata in add/update/delete-restore (`executor.py:390-398`, `557-565`, `620-628`).

**Verità Python mancante:**

- `EntityService.audit` ritorna sempre `{"rows": [], ...}` (`entity_service.py:582-588`) anche per un'entità che dichiara `audit_trail=True`.

**Delta da chiudere:** query/paginazione/DTO della `<table>_audit`, actor display resolution e delta refs come nel TS. Senza read plane, il write esiste ma l'effetto end-user audit history non è dimostrabile.

### MP-05 — `writeMode:"once"|"only"` — MISSING

**Blocchi website:** writeMode, IANA/write-once, entity→FE umbrella.

**Verità TS:**

- `@Column({writeMode})`: `"once"` frozen once set, `"only"` write-never-read (`primebrick-dal-v3/src/meta/entity-decorators.ts:231-238`).
- Il served `write_once`/`write_only` deriva dalla class fact, mai authored (`meta/column-constraints.ts:232-236`, `733-748`).
- `"only"` è escluso da read projection e write echo (`entity/entity-service.ts:711-720`; `repository/repository.ts:458-460`).
- `"once"` viene enforced su update singolo con errore esplicito (`repository/repository.ts:3646-3675`) e su bulk (`repository/repository.ts:5949-5955`).
- Audit di `"only"` conserva fact-of-change senza valori (`repository/repository.ts:389-396`).

**Verità Python:**

- grep zero hit `write_mode`/`writeMode`/`write_once`/`write_only` in `primebrick-v3-dal-py/src` e `primebrick-v3-sdk-py/src`.
- `Column` non ha il campo (`entity.py:36-52`).
- `meta_merge.py` non deriva né valida quei fatti.
- executor/read projections non implementano freeze/never-read.

**Delta da chiudere:** column fact, served meta derivation, read/write executor enforcement, audit funnel, bulk integration quando MP-09 esiste.

### MP-06 — `@IanaOf` + pair atomica datetime/zone — MISSING

**Blocchi website:** IANA/write-once, entity→FE umbrella.

**Verità TS:**

- `@IanaOf("onboarding_at")` dichiara che la colonna zone persiste la zone id dell'instant partner (`primebrick-dal-v3/src/meta/entity-decorators.ts:963-970`, decorator `979-989`).
- Resolution valida partner esistente, tipo timestamptz, vincoli di forma (`entity-decorators.ts:1826-1886`).
- Il served `datetime_iana_toggle` deriva sul partner (`meta/column-constraints.ts:124-130`, `195-200`) e hand-authoring è construction error (`707-722`).
- Il validatore server-side applica la pair atomica: una sola colonna della coppia è rifiutata su create/update/bulk (`primebrick-v3-sdk/src/http/entity-field-validator.ts:69-80`; test `entity-field-validator.test.ts:286-325`).

**Verità Python:**

- export consuma già `datetime_iana_toggle` (`primebrick-v3-sdk-py/src/primebrick_sdk/entity_export.py:20-53`; `export_ldml.py` valida zone IANA), quindi il consumo wire esiste.
- grep authoring `iana` in dal-py: zero hit; `check_entity_fields`/`incomplete_pair` assenti in sdk-py/core-py.
- `Column` non ha `iana_of`; merge non deriva il toggle; router non valida pair atomicity.

**Delta da chiudere:** column fact `iana_of`, resolution/validation, merge derivation, port di `checkEntityFields` o equivalente conformance, wiring nella write validation. La freeze atomica dipende anche da MP-05 quando la coppia è write-once.

### MP-07 — `@SequenceField` + counter atomici — MISSING

**Blocco website:** entity→FE umbrella.

**Verità TS:**

- `@SequenceField({pattern, step, start, tz?})` è data declaration; default sequence code `<table>.<field>` deriva a resolution (`primebrick-dal-v3/src/meta/entity-decorators.ts:886-899`, decorator `933-958`, resolution `1726-1751`).
- Served meta deriva `format:"sequence"`, `system_generated` e `seq.uuid/name` (`meta/column-constraints.ts:188-193`); hand-authoring del binding è vietato (`683-704`).
- Repository risolve directive/omissione, alloca counter e rende il valore in una transazione atomica con la write (`repository/repository.ts:1597-1607`, `1981-1988`, `2187-2194`).
- Esiste entity builtin sequence (`builtin/sequence-decl.ts:1-8`, `213-220`).

**Verità Python:**

- grep authoring `sequence_field`/`seqBound`/`sequence_uuid`: zero hit in dal-py/sdk-py. Le sole occorrenze "sequence" sono commenti/typemap o digit sequence, non la feature.
- Non esiste counter catalog, allocation, integration write, served meta.

**Delta da chiudere:** declaration+validation, sequence catalog/counter migration, atomic write integration, served meta, builtin entity/nav se richiesto dalla parity completa.

### MP-08 — Entity cache `@Cached`/`@CacheKey`/`withCache` — MISSING

**Blocchi website:** caching, entity→FE umbrella, ref/display (perché l'esempio include `@Cached`).

**Verità TS:**

- `@Cached(ttl?)` e `@CacheKey()` sono SDK-local, non DAL decorators (`primebrick-v3-sdk/src/cache/cache-decorators.ts:1-6`, implementation `55-59`, probes `78-87`).
- `withCache` wraps repository: DB first on writes, invalidation best-effort, read fallthrough on cache failure (`cache/cached-repository.ts:1-24`, `31-37`, factory `91-95`).
- Cache key format/resolution in `cache/cache-port.ts:66-79`.

**Verità Python:**

- grep zero hit `withCache`, `Cached(`, `CacheKey`, `cache_key`, `redis_cache`, `cacheable` in sdk-py/dal-py.
- `create_microservice.py` dichiara cache wiring fuori dalla measured surface (`primebrick-v3-sdk-py/src/primebrick_sdk/create_microservice.py:1-8`).

**Delta da chiudere:** entity-level declaration, CachePort protocol + adapter Redis, key builder, repository/service wrapper, invalidation on writes, boot wiring. Eventuale ETag va valutato contro il riferimento, non omesso silenziosamente se entra nel contratto pubblico.

### MP-09 — `Clonable` / duplicate / bulk write plane — PARTIAL/MISSING

**Blocchi website:** behaviors, entity→FE umbrella.

**Verità TS:**

- `Clonable` è un mixin che aggiunge `cloned_from`, `cloned_at`, `cloned_by` (`primebrick-dal-v3/src/entities/entity-base.ts:78-96`).
- `DomainService.clonable` deriva dalla entity class (`entity/domain-service.ts:134-139`).
- `/duplicate` è raggiungibile solo se la entity è clonable (`entity/entity-service.ts:1896-1903`).
- clone di entity secured re-seal ecc. sono integrati nel repository (`repository/repository.ts:4404-4407`, `4580-4588`).

**Verità Python:**

- Router shell exists: la famiglia azioni è dichiarata (`primebrick-v3-sdk-py/src/primebrick_sdk/entity_router.py:17-18`), i permessi bulk/duplicate derivano (`entity_router.py:318-324`) e le route `duplicate`, `bulk-delete`, `bulk-restore`, `bulk-update` vengono registrate (`entity_router.py:583-615`).
- Ma `EntityService` non espone `duplicate`, `bulk_delete`, `bulk_restore`, `bulk_update`; il commento stesso dichiara bulk/duplicate unported (`primebrick-v3-dal-py/src/primebrick_dal/entity_service.py:532-540`).
- Non esiste un clone facet su `Column`/`EntityDecl`; l'errore Python "add the Clonable mixin" (`sdk-py entity_router.py:436-440`) cita una API che Python non ha: è un leak del reference, non prova di esistenza.

**Delta da chiudere:** clone column facts/validation, service duplicate implementation, clone lineage display, bulk write composition e router backing. La route shell non va contata come feature finché nessun service reale può sostenerla.

### MP-10 — Entity events config + production wiring — PARTIAL

**Blocco website:** events opt-out/except.

**Verità TS:**

- `@Entity(..., {events:false|{except:[...]}})` è il controllo (`primebrick-dal-v3/src/meta/entity-decorators.ts:576-582`); la fact arriva nel persistence meta (`entity-decorators.ts:1468`) ed è ereditata nella resolution (`entity-decorators.ts:2336`).
- `EntityEventsConfig` e `entityEventsEnabled` implementano false/except (`entity/events.ts:120-126`, `183-192`).
- Il repository filtra emissione su quel config (`repository/repository.ts:540-562`) e supporta bulk (`repository/repository.ts:603-624`).
- Vocabulary completo: create/update/delete/restore/purge/duplicate/bulk_* (`entity/events.ts:27-43`).

**Verità Python positiva:**

- emissione schema-3 create/update/delete/restore esiste (`primebrick-v3-dal-py/src/primebrick_dal/entity_events.py:1-19`, `181-240`).
- NATS port esiste (`primebrick-v3-sdk-py/src/primebrick_sdk/nats_events.py:1-8`, `115-158`).
- il testee fabric la usa (`events-testee.py:302-314`).

**Verità Python mancante:**

- nessun campo `events` su `EntityDecl`/meta;
- nessuna funzione `entity_events_enabled` o equivalente;
- nessuna integrazione nel principale `make_entity_service` (`entity_service.py`) né nel boilerplate (`grep` zero hit in `py-boilerplate/src`);
- purge/duplicate/bulk non esistono ancora come write actions Python, quindi il vocabolario è incompleto;
- non è verificato il requisito transazionale "event only after COMMIT" perché il service Python usa il executor diretto.

**Delta da chiudere:** declaration config, gate emissione, wiring dependency-injected nel service composition/create_microservice, action vocabulary coerente con MP-09, tx buffering quando il transaction plane Python esiste. Per il blocco website basterebbe dimostrare opt-out su un'azione esistente, ma la parity completa richiede il vocabolario intero.

### MP-11 — Entity action middleware/hook MFA — PARTIAL tendente a MISSING end-to-end

**Blocco website:** MFA step-up su delete entity.

**Verità TS/BE:**

- Il blocco website cita il router backend TS: `hooks.actionMiddlewares.delete = [requireMfaStepUp("delete", "organization")]` (`primebrick-be-v3/src/controllers/http/auth/organizations.router.ts:97-100`).
- Il router TS supporta `hooks.actionMiddlewares` per azione (`primebrick-be-v3/src/http/entity-router.ts:145-149`), lo usa nella validity proof (`entity-router.ts:187`) e lo applica nella chain (`entity-router.ts:203`).

**Verità Python positiva:**

- `RpcRoute` accetta `mfa` (`primebrick-v3-sdk-py/src/primebrick_sdk/rpc_router.py:153`).
- La chain route-level verifica step-up prima del body/handler (`rpc_router.py:386-398`).

**Verità Python mancante:**

- `make_entity_router` non accetta/applica `hooks`/`action_middlewares` per la delete generata; grep zero hit.
- `consume_mfa_action_authorization` è structuralmente presente ma il default è `MfaConsumeUnavailableError("nats correlation lane not yet ported")` (`mfa_step_up.py:47-51`).
- Nessun `mfa_consume` è wiring nel boilerplate Python (grep zero hit).

**Delta da chiudere:** una seam Python equivalente per hook pre-action sulle route entity generate **e** la correlation consume operativa. Senza la seconda, anche una route custom con `mfa` non dimostra l'esperimento end-to-end: risponde 503 transient invece di completare/denegare correttamente.

### MP-12 — FLE `@FieldSecured` / personal data / oblivion — MISSING

**Blocco website:** data protection.

**Verità TS:**

- `@FieldSecured` significa valore sealed per-record prima della write, mai plaintext persistente; physical storage in `<table>_pii` (`primebrick-dal-v3/src/meta/entity-decorators.ts:240-247`, `1062-1067`).
- `hot` abilita mirror plaintext in RAM query index; `personal_data` trascina la row nella superficie oblivion (`entity-decorators.ts:1062-1077`).
- cold+unique è contraddizione e richiede hot (`entity-decorators.ts:1782-1793`).
- ogni entity con secured columns guadagna `anonymized_at` write-once (`entity-decorators.ts:1801-1807`).
- read path join/decrypt esiste (`entity/entity-service.ts:1160-1167`, `1221-1225`) e query-builder instrada secured projections verso l'ext alias (`query/query-builder.ts:164-167`).
- write partition tiene secured fuori dal base funnel (`crypto/field-write-path.ts:49-52`).

**Verità Python:**

- grep zero hit `field_secured`, `FieldSecured`, `personal_data`, `anonymized_at`, `crypto_keys` in sdk-py/dal-py authoring/runtime.
- `Column` non ha questi facts; executor non partitiona; query plane non joina ext; non esiste custody/crypto key plane.

**Delta da chiudere:** è una macro-wave, non un piccolo patch: declaration, schema topology, crypto custody, write partition, read decrypt, query power/hot index, RBAC fieldsecurity, anonymize/oblivion. Va pianificata separatamente nel piano arch-polyglot, non come prerequisito "quick" del sito.

### MP-13 — Schema-diff/migration generation Python — MISSING cross-cutting

**Blocchi website:** cross-cutting; diventa visibile quando l'esempio dichiara FK, sequence, FLE, clone columns o nuove column lifecycles.

**Verità TS:**

- esiste una directory completa `primebrick-dal-v3/src/schema-diff/` con snapshot entity/database, diff, SQL patch emission (`build-entity-snapshot.ts`, `build-database-snapshot.ts`, `emit-sql-patch.ts`, ecc.).
- esempio FK: patch emission in `emit-sql-patch.ts:127-129`, `309-313`.

**Verità Python:**

- inventory empirico di `primebrick-v3-dal-py/src/primebrick_dal`: `entity.py`, `entity_service.py`, `executor.py`, `meta_merge.py`, `migrations/*`, `query_plane.py`, `schema_domain.py`, `sqlgen.py`, `typemap.py`; **nessun modulo schema-diff**.
- `migrations/engine.py` applica patch già scritte/firmate; non deriva patch da entity declarations.

**Delta da chiudere:** almeno la slice entity-snapshot/patch-emission necessaria ai facts che la lane Python porta. Non serve decidere qui se full port o stratificazione per wave; serve però non raccontare come "generated" ciò che oggi è manuale.

### MP-14 — Server-side entity field validation derivata da meta — MISSING cross-cutting

**Blocchi website:** IANA/write-once principalmente; anche robustezza di tutti gli write examples.

**Verità TS:**

- `entityFieldValidator(meta)` valida `{entity}` con `checkEntityFields` core (`primebrick-v3-sdk/src/http/entity-field-validator.ts:1-13`).
- `assertDerivedEntityFields` applica invariants meta-derived anche quando uno schema hand-written vince (`entity-field-validator.ts:69-80`).
- I test dimostrano la pair IANA atomica su create/update/bulk (`entity-field-validator.test.ts:286-325`).

**Verità Python:**

- grep zero hit `check_entity_fields`, `entity_field_validator`, `assert_derived`, `incomplete_pair` in sdk-py/core-py.
- Python entity router accetta `schemas.create_body/update_body` custom (`py-boilerplate service_routes.py:43-45`) ma non ha la derivazione automatica equivalente.

**Delta da chiudere:** port/conformance delle regole core meta-derived e wiring nella entity router pipeline. È prerequisite tecnico di MP-06 e completa MP-05.

## Parte F — Dependency empiriche osservate (non roadmap)

Queste relazioni derivano dai riferimenti sopra; non sono una proposta di priorità.

- **Cascade `depends_on`:** non ha una dependency di port semantico. Il meta passa e `/list` filtra; la dependency residua è una superficie di misura persistente.
- **Display join generici `@Ref` (MP-01):** dipendono dal registry entity→display e dalla seam già presente in `service_routes.py`. L'interazione con target secured dipende da MP-12, ma i target non secured no.
- **`writeMode` (MP-05) e validation core (MP-14):** sono dependency tecniche della coppia IANA completa. Senza MP-14 la atomicità pair non è enforced; senza MP-05 la variante write-once non esiste.
- **IANA authoring (MP-06):** il consumo export esiste già, ma non sostituisce authoring/merge/validation.
- **Audit read (MP-04):** la write-side esiste già; la dependency residua è la query/read surface.
- **Events config (MP-10):** l'emissione primitiva e la porta NATS esistono; la dependency residua è config/wiring. Il vocabolario completo dipende anche dalle write actions mancanti di MP-09.
- **MFA entity hooks (MP-11):** la dependency non è solo la seam router: serve anche una consume operativa, perché il default oggi fallisce come unavailable.
- **`@ForeignKey`, `@SequenceField`, FLE e clone columns:** ogni claim di schema generato dipende da una slice di schema-diff/migration Python (MP-13); oggi esiste solo l'engine che applica patch già scritte.
- **FLE (MP-12):** è un insieme di dependency multiple (schema topology, custody, write partition, read decrypt, query power, RBAC, oblivion), non un singolo decorator da tradurre.

## Parte G — Istruzioni operative per la sessione Python

1. Non copiare questo documento come verità eterna: riempire DOC RECEIPTS nel proprio piano governato e riverificare ogni riga contro lo stato corrente.
2. Se una evidenza qui è sbagliata, correggerla con file:line e aggiornare questo pack o il piano figlio: il valore del pack è la precisione, non la sua autorità.
3. Non implementare tutto in una wave unica. Ogni MP deve diventare una superficie conformance extraction separata: RED python misurato, port, GREEN entrambe le lingue, prova live sul brick.
4. Per ogni capability chiusa, aggiornare la matrice in `feature-website-polyglot-code-tabs.md`: la lane website può consumare solo simboli con file:line reale.
5. Non usare il sito come driver per inventare API Pythonic diverse dal contratto. La regola resta: prima conformance al reference TS, poi esempio marketing.
6. Se una divergence Python è necessaria (es. messaggi che citano "mixin" inesistenti), va documentata esplicitamente nel piano Python come divergence, mai lasciata come leak accidentale.

## Parte H — C# nota di contesto (fuori scope dal pack Python)

Il pack è per la sessione Python, ma la lane website richiede anche C#. Stato empirico già noto e non riverificato in profondità in questo turno: esistono primitive generate low-level, non una superficie authoring entity/microservice. Quindi anche chiudendo tutti gli MP Python, la lane website non sarà ancora libera di implementare pannelli C# authoring. C# resta una dependency separata.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
