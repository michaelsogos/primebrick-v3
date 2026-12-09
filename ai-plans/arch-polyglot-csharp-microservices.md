# Polyglot microservices — C#/.NET come cittadino legale della fabric Primebrick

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
| primebrick-us-v3/docs/ai/workflow.md:96-100 | TIC crea il piano e ferma l'esecuzione fino a PROCEED | questo turno produce il piano C# e non modifica sorgenti di prodotto |
| primebrick-us-v3/docs/ai/workflow.md:102-125 | TIC è empirico: censimenti, pseudo-code e probe appartengono al piano | il piano contiene census contratto, probe .NET/Npgsql/NATS/System.Text.Json e decisioni motivate |
| primebrick-us-v3/docs/ai/workflow.md:160-168 | nessun TOC senza piano; il piano è il ledger of record | il piano nasce prima di qualunque implementazione .NET |
| primebrick-us-v3/AGENTS.md:78-90 | microservizi TS legali: createMicroservice, factory routes, MVC boundary, NATS queue, env chiuso, schema owned | è la superficie di legalità che il runtime C# deve riprodurre contrattualmente |
| primebrick-us-v3/docs/ai/api-path-conventions.md:26-60 | path `/api/v1/entities/:entity`, meta con actions derivate; operazioni non supportate assenti/disabilitate | definisce la shape HTTP che il C# deve rendere indistinguibile |
| primebrick-us-v3/docs/ai/api-path-conventions.md:124-130 | OpenAPI elenca tutte le route, operationId snake_case derivato, summary/description obbligatorie | vieta OpenAPI hand-written o generata per convenzione ASP.NET |
| primebrick-v3-sdk/docs/dev-guide/microservice-anatomy.mdx:9-25 | boot in ~12 stadi, env/DAL/migrations/config/auth/NATS/registration/http/shutdown | il `PrimeBrickMicroservice.CreateAsync` deve orchestrare lo stesso ordine causale |
| primebrick-v3-sdk/docs/dev-guide/microservice-anatomy.mdx:50-59 | L1 provenance proof-of-possession; L2 user/RBAC; sealed envelope validato prima degli handler | separa crypto fabric da autorizzazione utente anche in C# |
| primebrick-v3-sdk/docs/dev-guide/service-registration.mdx:33-48 | register request/reply con retry 5s fino ad ack, heartbeat 30s, unregister, re-register su gateway_online broadcast | contratto NATS obbligatorio del registrar C# |
| primebrick-v3-sdk/docs/dev-guide/entity-router.mdx:15-39 | route CRUD esistono iff permission dichiarata; `meta.actions` deriva dal vocabolario canonico | il router C# non può esporre route hand-written né meta duplicata |
| primebrick-v3-sdk/docs/dev-guide/error-mapping.mdx:15-30 | errori RFC7807 Ext-JSON con `internal_code` stabile | il boundary C# mappa `DalError` a Problem Details identici |
| primebrick-v3-sdk/docs/dev-guide/error-mapping.mdx:45-57 | census ERR01…ERR13 e status HTTP | tabella minima iniziale da congelare nei golden errori |
| primebrick-dal-v3/docs/dev-guide/connections.mdx:47-53 | schemas domain, search_path, statement_timeout, application_name | la connessione Npgsql deve applicare gli stessi setting su ogni connessione |
| primebrick-dal-v3/docs/dev-guide/connections.mdx:76-98 | parser INT8→bigint, NUMERIC→string, DATE→string; onConnect configura ogni connessione | i type parser C# sono contratto, non dettaglio del driver |
| primebrick-dal-v3/docs/dev-guide/connections.mdx:206-213 | INT8 preserva precisione, NUMERIC lossless, DATE `"YYYY-MM-DD"` | impedisce mapping C# convenzionale sbagliato (`DateTime` a mezzanotte, double, ecc.) |
| primebrick-dal-v3/docs/dev-guide/entities.mdx:8-20 | entità plain decorate, snake_case ovunque; colonne sempre dichiarate, mai auto-generate dal mixin | la declaration C# resta root/source of truth, senza DSL né colonne implicite |
| primebrick-dal-v3/docs/dev-guide/entities.mdx:59-70 | `@Entity` mappa classe tabella/schema; naming table plural snake_case | lo stesso modello chiuso schema/table vale per attributi C# |
| primebrick-dal-v3/docs/dev-guide/entities.mdx:200-218 | `@Column` serve per vincoli/override, non per rinominare ogni colonna | conferma la scelta utente: niente `[Column(Name=...)]` di massa |
| primebrick-dal-v3/docs/dev-guide/migrations.mdx:8-23 | patch per schema + MANIFEST ed25519 + registry; boot prima del traffico; patch immutabili | il formato migrazioni si riusa byte-compatible; vietato EF Migrations |
| primebrick-dal-v3/docs/dev-guide/migrations.mdx:51-67 | seed devono scrivere audit rows; enforcement pre-SQL/lint | il port C# deve includere audit-aware migration semantics, non solo apply SQL |
| primebrick-v3-core/src/ext-json.ts:4-18 | wire Ext-JSON: bigint come JSON number token; parser strict; tutti gli integer-valued numbers diventano bigint | corregge lo spunto: niente marker stringa per long oltre 2^53 |
| primebrick-v3-core/src/ext-json.ts:30-34 | serializzazione bigint come bare JSON number | il codec C# deve emettere numeri interi non quotati |
| primebrick-v3-sdk/src/nats/message-envelope.ts:8-18 | envelope `{enc,gen,iv,data}` AES-256-GCM; plaintext ext-json `{p,h}`; failure mai consegna agli handler | crypto wire da implementare byte-compatibile |
| primebrick-v3-sdk/src/nats/message-key-provider.ts:1-13 | `enc_key(gen)=HMAC-SHA256(parte_A, parte_B_gen+":"+gen)`; parte_B solo via PG direct | il vault reader C# non passa mai da NATS e non trasporta segreti |
| primebrick-v3-sdk/src/auth/http-signing.ts:1-27 | signing/sealing key derivate per HMAC; header x-pb-*; identità sensibile sealed | il client/server HTTP interno C# deve provare provenance senza segreti in chiaro |
| primebrick-v3-sdk/src/auth/http-signing.ts:213-221 | canonical signature + HMAC hex | la canonicalizzazione byte-exact è golden-vector material |
| primebrick-v3-sdk/src/auth/http-signing.ts:287-303 | verify ordina missing/stale/replay/keygen/signature con errori distinti | l'ordine dei controlli è comportamento osservabile e va replicato |
| primebrick-us-v3/boilerplate/src/domain/entities/test_item_entity.ts:27-42 | `test_item` usa `@Entity("test_items","boilerplate")`, `@Key uuid` uuidv7, `@Unique name`, `note`, `enabled` | il boilerplate reale non ha `id` numerico né `uuid` genericamente unique: il pilota deve copiare la shape vera |
| primebrick-dal-v3/src/entities/entity-base.ts:35-60 | `EntityBase` è vuoto; `Auditable` dichiara created/updated/version; `version!: bigint` | C# deve modellare capability esplicitamente; la dualità bigint annotation/int4 storage va congelata nei golden |
| primebrick-dal-v3/src/entities/entity-base.ts:65-75 | `Deletable` dichiara deleted_at/deleted_by | la composizione capability non può essere imitata alla cieca con ereditarietà multipla inesistente in C# |
| primebrick-us-v3/boilerplate/db-meta/patches/20261116162221_create_boilerplate_config_entries_boilerplate_test_items.sql:30-43 | storage reale: `version int4`, PK `uuid`, nessuna colonna `id` | prova che il boilerplate commento “id identity column” è stale e che i golden devono derivare da patch+catalogo, non commenti |
| primebrick-us-v3/boilerplate/src/modules/test/test-items.service.ts:4-10 | `test_item` è audit-columned ma senza audit-trail table; `@AuditTrail` è opt-in | la spec end-user non può pretendere `<table>_audit` per test_item salvo fixture esplicita; audit trail va testato separatamente |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-09 | node structural spec probe before writing | ✅ RED as expected | `MISSING ai-plans/arch-polyglot-csharp-microservices.md` | creare il piano e rieseguire la stessa spec strutturale |
| 2026-12-09 | read Python sibling plan | ✅ verified | `arch-polyglot-python-microservices.md` — direzione nativa contract-first ratificata in §11; WP0 condiviso è infrastruttura di prodotto | questo piano è il secondo consumatore della stessa spec, non una spec parallela |
| 2026-12-09 | compare user advisory vs wire facts | ⚠️ correction recorded | Ext-JSON emette bigint come bare JSON number (`primebrick-v3-core/src/ext-json.ts:30-34`), non stringhe con marker; Decimal usa convenzione `"N.Nd"` (`primebrick-dal-v3/src/meta/entity-decorators.ts:183`) | divergence registry WP0 deve correggere questi punti prima del port |
| 2026-12-09 | inspect entity action implementation | ⚠️ doc drift found | `primebrick-v3-sdk/src/http/entity-router.ts:123-154` includes `bulkUpdate`; `service-routes.ts:101-109` orders it and maps `bulk_update`; dev-guide title still says “12 actions” | WP0 must freeze the canonical census from current implementation and reconcile stale docs before any language port |
| 2026-12-09 | inspect boilerplate template | ✅ verified | `primebrick-us-v3/boilerplate/src/index.ts` boots `createMicroservice`; `test_item` is the intentionally minimal entity-owner template | boilerplate chosen as pilot reference; emailsender is later hardening, not the first target |
| 2026-12-09 | inspect boilerplate entity + patch + audit note | ⚠️ advisory/example corrected | real shape: `@Key uuid`/`uuidv7`, `version int4` storage with `bigint` TS annotation, no `id` column in SQL, audit columns without audit-trail table unless `@AuditTrail` opt-in; boilerplate comment “id identity column” is stale | §1/§3/§5/§6 corrected; WP0 must reconcile stale comments/docs before freezing golden artifacts |
| 2026-12-09 | user clarification on entity declaration/naming | ✅ ratified in chat | stessa convenzione; classi/proprietà/funzioni sono superfici diverse; entity decl è root/source of truth e meta è l'aggregatore unico; no over-engineering | §4 decisions encode native declaration, no neutral DSL, snake_case persisted/wire properties |
| 2026-12-09 | `dotnet --info` | ⚠️ environment gap | SDK installed: 9.0.321; runtime 10.0.15 present; no .NET 10 SDK installed on this machine | WP execution prerequisite: install/pin .NET 10 SDK |
| 2026-12-09 | official .NET lifecycle lookup | ✅ verified | Microsoft lifecycle: .NET 10 is LTS (2025-11-11 → 2028-11-14); .NET 9 support ended 2026-11-10 | target v1 = .NET 10 LTS |
| 2026-12-09 | official library capability lookup | ✅ verified | NATS.Net current client supports JetStream/headers; Npgsql maps bigint→long, numeric→decimal/BigInteger, date→DateOnly; System.Text.Json has SnakeCaseLower since .NET 8 | capabilities exist, but PrimeBrick codecs/parsers must override defaults where contract requires |
| 2026-12-09 | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace | ✅ clean except pre-existing dirty file | current branch `feature/nav-virtual-groups-red-specs`; unrelated modification in `ai-plans/feature-website-investors-page.md` | commit only the two polyglot plan files; do not touch unrelated dirty file |
| 2026-12-09 | structural verification script + `git diff --check` | ✅ GREEN | 36/36 structural checks passed; diff check exit 0 | documental spec GREEN; product spec remains RED until WP execution |
| 2026-12-09 | end-user document proof — re-read the artifact as the consumer | ✅ verified | C# end-user spec at §1 line 85, native entity decision line 193, shared WP0 line 332, synergy line 425, acceptance line 476; Python shared WP0 line 574, synergy line 700 | awaiting PROCEED; commit only the two polyglot plan files |
| 2026-12-09 | ROOT plan creato — programma polyglot governato gerarchicamente | ✅ re-homed | nasce `arch-polyglot-root.md`: WP0-SHARED è ora WS1-COMMONS di proprietà del root (DR-2: si parte da commons); questo piano resta il WS3 esecutivo .NET e eredita DR-1…DR-8; harness = central runner + testee nativi (modello protobuf/Temporal); ricerca industria Stripe/OTel/Temporal/Smithy/GAPIC/gRPC/Pulumi/protobuf in root §2 | nessun cambio di scope WP-CS; ownership spec/golden/matrix al root — §7 |

## Status: 🟠 WIP — Plan date: 2026-12-09 / TIC complete — awaiting PROCEED

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC: leggere piano Python, dottrina workspace e contratti canonici TS | ✅ done | 2026-12-09 | doc receipts + census §2 |
| 2 | TIC: confrontare advisory C# con il contratto reale e registrare correzioni | ✅ done | 2026-12-09 | §3 — Ext-JSON/Decimal/action-count/pilot corretti |
| 3 | TIC: raccogliere decisioni utente su pilot/naming/entity-declaration | ✅ done | 2026-12-09 | §4 — niente DSL neutra; boilerplate pilot; convenzioni esistenti |
| 4 | TIC: probe ecosistema .NET/Npgsql/NATS/System.Text.Json e ambiente locale | ✅ done | 2026-12-09 | §6 — target net10; SDK locale da aggiornare |
| 5 | TIC: definire packaging mirror, divergence registry e WP allineati al piano Python | ✅ done | 2026-12-09 | §5-§8 |
| 6 | TOC WP0-SHARED: completare/raffinare Fabric Contract Specification + golden files + conformance testkit | ⏳ not done | — | shared con piano Python; nessuna duplicazione C# |
| 7 | TOC WP1-CS: `PrimeBrick.Core` — contratti, Ext-JSON, Decimal, crypto primitives pure | ⏳ not done | — | post-PROCEED |
| 8 | TOC WP2-CS: `PrimeBrick.Dal.Pg` — Npgsql, entity meta, write-path, audit, transactions, migrations | ⏳ not done | — | post-PROCEED |
| 9 | TOC WP3-CS: `PrimeBrick.Sdk` — boot, HTTP factory chiusa, auth, NATS, config, cache, telemetry | ⏳ not done | — | post-PROCEED |
| 10 | TOC WP4-CS: template/tooling `dotnet new primebrick-brick`, CLI migrazioni/signing, base image `primebrick/dotnet-brick-runtime` | ⏳ not done | — | post-PROCEED |
| 11 | TOC WP5-CS: pilota clone funzionale boilerplate C# deployato e prova end-user reale | ⏳ not done | — | post-PROCEED |
| 12 | TOC WP6-CS: conformance CI matrix TS|py|cs, divergence registry aggiornato, compliance scanner C# | ⏳ not done | — | condiviso col piano Python per la parte matrix/spec |

---

## 1. End-user outcome — definitive spec

Questa è la spec end-user che oggi è RED perché nessun artefatto C# esiste. Non è una descrizione aspirazionale: è il comportamento osservabile che deve diventare vero.

Un team esterno .NET deve poter:

1. creare un brick repo indipendente con `dotnet new primebrick-brick`;
2. aggiungere solo package NuGet `PrimeBrick.Core`, `PrimeBrick.Dal.Pg`, `PrimeBrick.Sdk` più le proprie dipendenze business;
3. dichiarare entità C# native con attributi PrimeBrick, senza TypeScript, senza EF Core, senza controller ASP.NET, senza una DSL neutra;
4. avviare il brick in un container `primebrick/dotnet-brick-runtime` contenente runtime .NET + librerie PrimeBrick + codice brick;
5. vedere il servizio registrarsi nel dev-stack reale, comparire nel registry FE, servire OpenAPI/meta/pagine CRUD auto-derivate, applicare migrazioni firmate, scrivere righe con audit columns/version/entity events e audit trail quando dichiarato, rispettare RBAC e RFC7807;
6. essere indistinguibile da un brick TS equivalente per BE, FE, NATS, PostgreSQL, audit, compliance scanner e conformance suite.

Spec osservabile minima della prima prova end-user (pilot boilerplate):

- `GET /svc/<code>/api/v1/entities/test_item/meta` via BE proxy risponde byte-compatible al golden meta della fixture TS equivalente, includendo `actions` derivate.
- `POST /svc/<code>/api/v1/entities/test_item` con body `{ "entity": { ... } }` crea una riga PG con `uuid` v7 come PK, colonne audit stampate (`created_at/by`, `updated_at/by`), `version=1` e marker/evento entity changed secondo contratto. Una riga `<table>_audit` è richiesta solo per una fixture/entity che dichiara `@AuditTrail`; il boilerplate `test_item` è audit-columned ma non trail-enabled, quindi la conformance copia quel comportamento esatto invece di inventare audit rows.
- Update con versione stale produce RFC7807 `internal_code=ERR01`, status 409; write senza versione produce ERR02; body con chiave extra a top level produce lo stesso 400 del TS.
- Lista/get/delete/restore/purge/audit rispettano gli stessi status, shape, query param e permessi della fixture TS.
- NATS mostra register ack, heartbeat, unregister, re-register su `service.gateway_online`; payload iscritti dal BE senza adattatori.
- Migration boot applica `db-meta/patches/` + `MANIFEST.json` firmato e entra in degraded mode esattamente come TS se una patch fallisce.
- La FE esistente, senza feature flag né branch per linguaggio, mostra list/create/detail del brick C# e il comportamento audit esattamente equivalente alla fixture TS (inclusa assenza di trail se non dichiarato).

RED iniziale della parte documentale è stato eseguito in questa sessione: il file piano mancava e la spec strutturale è fallita (ledger prima riga). La stessa spec strutturale deve passare GREEN dopo la scrittura; la spec di prodotto resterà RED fino ai WP TOC.

---

## 2. Census del contratto — cosa deve essere identico davvero

Il principio ratificato è **parità di contratto, non parità di codice**. Ma “contratto” qui non significa solo HTTP JSON: comprende boot-order, SQL, type mapping, errori, crypto, meta, migrazioni, NATS e osservabilità.

### L0 — wire/data encoding/crypto

| superficie | contratto da congelare | note C# |
|---|---|---|
| Ext-JSON strict | JSON standard; integer-valued numbers semanticamente bigint; bigint serializzati come bare JSON number; duplicate key/trailing comma rifiutate; RFC7807 `status` resta HTTP-number nel shape problem-details | implementare tokenizer/codec custom in `PrimeBrick.Core`; `System.Text.Json` da solo non basta. Generic integer token = `BigInteger`; narrowing checked a `long` solo per colonne int8 |
| Decimal | PG numeric lossless; wire/hydration usa convenzione `"N.Nd"` e tipo arbitrary-precision | `decimal` CLR ha solo 28-29 cifre: non basta. Serve `PrimeBrick.Decimal` basato su `BigInteger`+scale, con conversione esatta |
| date/time | timestamptz secondo contratto TS; DATE = stringa `YYYY-MM-DD` | `DateTimeOffset` solo per timestamptz con converter ISO esatto; la shape pubblica DATE resta `string` `YYYY-MM-DD` (`DateOnly` al massimo helper interno convertito al boundary), mai `DateTime` a mezzanotte |
| UUID | string lowercase hyphenated sul wire | `Guid` interno va bene, ma serializer deve fissare formato lowercase con trattini |
| NATS envelope | `{enc,gen,iv,data}` AES-256-GCM, plaintext ext-json `{p,h}`, base64url, tag 16 byte | .NET `AesGcm` è adatto; byte order e concatenazione ciphertext+tag devono essere golden-tested |
| key derivation | `enc_key=HMAC-SHA256(parte_A, parte_B+":"+gen)`; parte_B letta direct PG, mai NATS | `HMACSHA256` + reader port; nessun segreto in config NATS o appsettings |
| HTTP provenance | x-pb-service/keygen/timestamp/nonce/signature/sealed; canonical string method+path+timestamp+nonce+bodyHash+sealedHash; verify order e auth codes | implementare golden vectors cross-language; `CryptographicOperations.FixedTimeEquals` per compare |

### L1 — lifecycle/config/fabric

- boot orchestration negli stessi stadi causali del TS: env chiuso → DAL → migrations → config → auth/NATS → shared config → telemetry/cache → registration → HTTP → shutdown hooks.
- env bootstrap limitato a database/schema; tutto il resto in `config_entries` + hot reload su `config.changed`.
- register request/reply con retry 5s fino ad ack `{registered:true}`, heartbeat 30s, unregister graceful, re-register su broadcast `service.gateway_online`.
- payload register/heartbeat con `code`, `base_url`, `endpoints`, `health`, `metadata`, `capabilities` nella stessa shape; nav declaration validata dal BE senza sapere il linguaggio.
- telemetry OTel e structured logging compatibili; trace context propagato su HTTP/NATS.

### L2 — HTTP/API surface

- mai public HTTP diretto: il FE passa dal BE `/svc/:code/*`.
- entity CRUD sotto `/api/v1/entities/:entity/...`; business action sotto `/api/v1/actions/:action`.
- route chiuse generate da factory, non endpoint ASP.NET liberi. ASP.NET Core Minimal API può essere il motore interno, ma non il modello esposto al brick author.
- write envelope `{entity:{...}}`; translations/extra top-level rifiutate come nel TS.
- permessi obbligatori su route non-public; RBAC fail-closed.
- RFC7807 Problem Details con `internal_code` stabile; DAL mai dipendente da ASP.NET o HTTP.
- OpenAPI generata dalla stessa route declaration; mai handwritten e mai derivata incidentalmente da reflection ASP.NET.

### L3 — entity/data governance

- entity declaration è root/source of truth per persistenza, meta, validation, OpenAPI entity block, schema-diff e write-path. Non esiste una seconda fonte manuale.
- table snake_case plural; entity class PascalCase singular; schema ownership chiuso; `SchemaDomainViolation` fuori dominio.
- colonne sempre dichiarate (capability mixin/base classes possono dichiararle una volta; consumer può ri-dichiarare/enrichire secondo la stessa dottrina, mai colonne magiche implicite).
- `search_path`, `statement_timeout`, `application_name` su ogni connessione.
- type parser INT8/NUMERIC/DATE lossless secondo contratto.
- SQL deterministically generated: stesse shape/parametri per finder/write/version guard/audit; golden SQL pinned.
- actor obbligatorio; optimistic lock; audit rows + delta; soft-delete/restore/purge; sequences/partitions/bulk semantics secondo priorità di conformance.
- transactions tx-scoped: consumer riceve un repository transazionale, mai una `NpgsqlConnection` raw.
- migration engine byte-compatible nel formato e semanticamente compatibile in registry/advisory lock/degraded boot/seed-audit enforcement.

### L4 — module surface/FE/docs

- FE non viene riscritta: meta + nav + OpenAPI devono bastare.
- docs-pack/OpenAPI devono emergere dalla stessa declaration.
- compliance scanner deve estrarre attributi C# (`[Entity]`, `[Rbac]`, `[Auditable]`, ecc.) nella stessa mappa controllo→evidenza file:line.

---

## 3. Valutazione critica dell'advisory C# — cosa si accetta, cosa si corregge

L'advisory è architetturalmente corretta nella tesi centrale: mirror package contract-first, Npgsql diretto, no EF Core, no MVC controllers, no appsettings come config business, no serializer misti, migration format riusato. Questi punti sono ratificati qui.

Sei correzioni obbligatorie emergono dalla prova del codice/contratto:

1. **Ext-JSON: niente string-marker per long.** Il contratto reale serializza bigint come bare JSON number (`42`), non come stringa marcata. Il parser strict ricostruisce gli integer tokens. Serializzare `long` oltre 2^53 come stringa romperebbe TS/FE. In C# serve codec custom con `BigInteger` generale e narrowing checked a `long` per int8.
2. **`decimal` CLR non basta.** PG `numeric` è arbitrary precision e PrimeBrick ha già una semantica Decimal exact (`"N.Nd"`). C# `decimal` è exact ma limitato; va bene solo come caso compatibile, non come rappresentazione universale. Serve `PrimeBrick.Decimal` custom.
3. **“12 azioni” è una documentazione stale.** Il codice corrente include anche `bulkUpdate` e route derivate condizionali (`audit-actors`, `check-exists`). WP0 deve congelare il census dal codice corrente e poi riallineare le docs; non si può implementare C# contro un numero obsoleto.
4. **Pilot: boilerplate, non emailsender.** L'advisory propone emailsender come reference, ma l'utente non ne riconosce la pertinenza e il repo contiene già `boilerplate/` come clone-source intenzionale. Boilerplate è il pilota v1; emailsender diventa hardening successivo per subscriber, webhook, provider e template reali.
5. **La shape d'esempio `id bigint + uuid unique` non è il boilerplate reale.** Il boilerplate usa `uuid` come `@Key` con default `uuidv7()` e non ha colonna `id` nel SQL corrente; `name` è unique. Inoltre `version` è annotation TS `bigint` ma storage `int4`: il port deve replicare la conversione esplicita, non inventare un modello “più pulito”. Il commento boilerplate che cita `id identity column` è stale e va trattato come doc drift.
6. **Audit columns non equivalgono ad audit trail.** `test_item` ha colonne audit/version ma non dichiara `@AuditTrail`; quindi non esiste automaticamente `<table>_audit` per quella entity. Il port deve distinguere stamping colonne, optimistic lock, entity events e trail opt-in. La conformance boilerplate copia il comportamento reale; il trail completo si prova su fixture/entity che lo dichiara.

Inoltre `/ws/:serviceCode/*` è stato rinominato `/svc/:code/*`: il piano usa la forma corrente.

---

## 4. Decisioni di design ratificate in TIC

### D-CS1 — Target platform: .NET 10 LTS

Target v1: `net10.0`, C# corrente del SDK .NET 10. Motivo: .NET 10 è LTS; .NET 9 è fuori supporto a novembre 2026. Prerequisito operativo: la macchina locale ha runtime 10.0.15 ma SDK 9.0.321; prima del TOC va installato/pinnato .NET 10 SDK (`global.json` nei repo .NET).

### D-CS2 — Pilot reference: boilerplate

Il primo pilota è il clone funzionale di `primebrick-us-v3/boilerplate`: perimetro minimo ma reale (entity owner `test_item`, config entries, actions/reactions, boot completo). Emailsender resta una fixture di hardening successiva, non la base del primo port.

### D-CS3 — Entity declaration native, nessuna DSL neutra

Non si introduce YAML/JSON authoring per entità. L'entity declaration nel linguaggio del brick resta la root/source of truth e il meta servito è derivato solo da essa. Golden files/spec sono **output vectors**, non input authoring. Questo evita over-engineering e preserva DX nativa.

Conseguenza: conformance non confronta “la stessa declaration file”, confronta output osservabili di declaration semanticamente equivalenti scritte nativamente in TS/Python/C#.

### D-CS4 — Naming: stessa convenzione di contratto, distinta per superficie

- entity class: PascalCase singular (`TestItemEntity`);
- table: snake_case plural (`test_items`), schema chiuso dichiarato nella stessa entity attribute (`[Entity("test_items", "boilerplate")]`);
- proprietà persistenti/wire: snake_case esatto (`created_at`, `updated_by`, `version`), così non serve rename per colonna né DTO;
- metodi/funzioni delle librerie .NET: PascalCase idiomatico (`FindByUuidAsync`) perché non sono né colonne DB né campi wire;
- parametri/campi dati che attraversano il wire restano snake_case.

Le template .NET includono `.editorconfig`/analyzer suppression mirata per entity properties snake_case: la convenzione PrimeBrick vince sullo style Microsoft perché il contratto PG/wire è portabile.

### D-CS5 — Reflection prima, source generator dopo

v1 usa reflection cached a startup per derivare entity metadata dagli attributi. Source Generator è un'ottimizzazione successiva opzionale: può ridurre startup cost e abilitare trimming/AOT, ma non cambia contratto e non deve diventare una seconda fonte di meta.

### D-CS6 — Repo/package indipendenti

Coerente con D3 del piano Python:

| repo proposto | NuGet package | ruolo |
|---|---|---|
| `primebrick-core-dotnet` | `PrimeBrick.Core` | contratti puri, Ext-JSON, Decimal, errori, crypto primitives pure; zero I/O/framework |
| `primebrick-dal-pg-dotnet` | `PrimeBrick.Dal.Pg` | Npgsql diretto, entity meta, SQL builder, write-path, migrations engine |
| `primebrick-sdk-dotnet` | `PrimeBrick.Sdk` | boot orchestration, ASP.NET Core Minimal API interno, NATS, Redis, config, auth, OpenAPI, telemetry |
| `primebrick-brick-dotnet-templates` | `PrimeBrick.Brick.Templates` + tool | `dotnet new`, generatori scaffold, CLI signing/migrations dev-time |
| brick repos indipendenti | n/a | codice business dell'author esterno |

Le versioni NuGet devono essere pinned/lockate secondo la stessa disciplina supply-chain Primebrick; niente floating `latest` in template/CI.

---

## 5. Mirror packaging e forma delle API C#

### 5.1 `PrimeBrick.Core` — contratti puri, zero I/O

Contiene:

- Ext-JSON codec strict: tokenizer/validator, duplicate-key rejection, integer semantics `BigInteger`, float distinction, RFC7807 status exception, canonical serializer.
- `PrimeBrick.Decimal`: arbitrary precision base-10 (`BigInteger` value + scale), parsing/serializzazione `"N.Nd"`, conversione PG numeric lossless.
- contratti dati: entity meta shapes, action vocabulary, RFC7807/internal codes, envelope shape, register payload shapes, list query/filter/sort shapes.
- crypto pure primitives: seal/open envelope, key derivation, canonical signing string, constant-time compare — senza leggere PG/env/NATS.
- unico `JsonSerializerOptions` interno alla implementazione codec; mai Newtonsoft altrove.

Dipendenze ammesse idealmente zero o quasi; in particolare niente ASP.NET, Npgsql, NATS, Redis.

### 5.2 `PrimeBrick.Dal.Pg` — Npgsql diretto, mai EF Core

Contiene:

- attributi PrimeBrick: `[Entity]`, `[Column]`, `[Key]`, `[Unique]`, `[UniqueIndex]`, `[AuditableField]`, `[DeletableField]`, `[AuditTrail]`, `[SequenceField]`, `[WriteOnce]`, `[Ref]`, ecc. secondo subset WP progressivo.
- base classes/capability types senza colonne magiche: C# non ha mixin multipli stile TS; v1 copre `EntityBase`, `AuditableEntityBase`, `DeletableAuditableEntityBase`. Per combinazioni capability più rare il consumer dichiara esplicitamente colonne + attributi, come già richiede la dottrina.
- metadata reflection cache: una sola proiezione entity→table/columns/types/constraints; consumata da SQL builder, validation, meta, schema-diff.
- `Dal` gateway con `NpgsqlDataSource`, on-connect equivalente, schema domain enforcement, statement timeout, graceful shutdown.
- `Repository` tx-scoped, read/query DSL subset, write-path completo, audit/delta, optimistic locking, soft delete, bulk operations, entity events emission port.
- migrations engine `runMigrations` equivalente + schema diff/CLI support nei WP successivi.

Non importa `Microsoft.AspNetCore.*`, non conosce NATS/HTTP, lancia solo `DalError(code, message, extra)` o errori tipizzati mappabili.

Esempio shape entità v1:

```csharp
[Entity("test_items", "boilerplate")]
public sealed class TestItemEntity : DeletableAuditableEntityBase
{
    [Key]
    [Column(PgType = "uuid")]
    public Guid uuid { get; set; }

    [Unique]
    [Column(Length = 120, Nullable = false)]
    public string name { get; set; } = null!;

    [Column(Nullable = true)]
    public string? note { get; set; }

    [Column(PgType = "boolean", Nullable = false)]
    public bool enabled { get; set; }
}
```

`created_at`, `created_by`, `updated_at`, `updated_by`, `version`, `deleted_at`, `deleted_by` sono dichiarate nella base capability corrispondente, non generate dal nulla. `version` usa shape logica `long` in C# perché la declaration TS è `bigint`; lo storage reale del boilerplate è `int4`, quindi la conversione PG deve essere esplicita e range-checked. Non si sceglie `int` “perché int4”: il contratto entity/wire viene prima del tipo fisico, e il dualismo annotation/storage viene congelato nei golden WP0. La meta risultante è confrontata byte-per-byte con il golden TS equivalente.

### 5.3 `PrimeBrick.Sdk` — fabric runtime, non un web framework libero

Contiene:

- `PrimeBrickMicroservice.CreateAsync(MicroserviceOptions)` con boot orchestration equivalente ai 12 stadi TS.
- ASP.NET Core Minimal API come motore interno. Il brick author non riceve un `WebApplicationBuilder` libero; la factory compone endpoint marcati e a boot il runtime enumera/verifica che ogni endpoint sia factory-produced.
- `PrimeBrickRoutes.MakeEntityRouter<TEntity>(...)`, `MakeRpcRouter(...)`, `MakeServiceRoutes(...)`/equivalente: una declaration produce router + OpenAPI + meta, come `makeServiceRoutes` TS.
- auth GATEWAY-RESOLVED: verifica provenance/gateway secret, unseal sensitive headers, deserialize `AuthUser`; RBAC permissions con default deny.
- validation contract-driven: body/query validation deriva dalla stessa declaration/schema che alimenta OpenAPI. DataAnnotations sparse (`[Required]`, `[MaxLength]`) sono vietate come seconda fonte; FluentValidation è ammessa solo se alimentata dalla stessa schema declaration, mai handwritten parallela.
- NATS.Net v2 integration con serializer Ext-JSON/envelope, queue groups, callNats equivalente, lifecycle registrar, JetStream consumer wiring.
- ConfigLoader tipizzato su `config_entries` con coercion identica. Le config key sono dati di contratto e restano snake_case esatte anche nei typed accessor generati/dichiarati; niente mapping camel/PascalCase implicito. Cache Redis via `StackExchange.Redis` diretto, non `IMemoryCache` con semantica diversa.
- health endpoint, telemetry OpenTelemetry, graceful shutdown, degraded state.

La catena HTTP obbligatoria resta: auth → RBAC → validation → una service call → RFC7807. Il controller C# equivalente è un transport adapter sottile; business logic in classi service testabili senza HTTP.

### 5.4 Tooling/template

- `dotnet new primebrick-brick` genera repo con struttura cartelle, `.editorconfig`, `global.json`, entity/config boilerplate, `db-meta/`, test conformance hook, Dockerfile basato su `primebrick/dotnet-brick-runtime`.
- `dotnet primebrick migrate diff|sign|apply` o nome equivalente: dev-time CLI .NET per schema diff e firma ed25519, così l'author .NET non installa Node/Bun/TS.
- il generator CRUD non inventa route: genera declaration/service nel formato chiuso consumato dalle factory. Se una shape non è esprimibile, si estende la factory, non si apre escape hatch.

---

## 6. Divergence points C# e chiusure obbligatorie

| # | punto | rischio | chiusura |
|---|---|---|---|
| CS-D1 | nullable reference types | senza NRT la validation nullable diverge | `<Nullable>enable</Nullable>` obbligatorio; validation deriva da metadata/schema, mai DataAnnotations sparse |
| CS-D2 | async context | `ThreadStatic` perde actor dopo await | solo `AsyncLocal<T>`/accessor scoped nel SDK; actor obbligatorio propagato nel write-path |
| CS-D3 | transazioni | consumer apre connessione/tx parallela | repository tx-scoped; nessuna `NpgsqlConnection` raw pubblica nei path governed |
| CS-D4 | EF Core | SQL/change tracking/migrations diversi | vietato nel DAL; Npgsql diretto + SQL builder deterministico |
| CS-D5 | ASP.NET MVC/controllers | route hand-written e OpenAPI divergente | Minimal API interna + factory chiuse + endpoint brand scan |
| CS-D6 | JSON defaults | camelCase/enum/numbers diversi | unico codec Ext-JSON PrimeBrick; niente Newtonsoft; niente serializer ad hoc |
| CS-D7 | integer >2^53 | precisione JS/wire | `BigInteger` nel codec; bare number; narrowing checked a long solo su int8 |
| CS-D8 | numeric arbitrary precision | perdita precisione | `PrimeBrick.Decimal` BigInteger+scale; conversione PG lossless; wire `"N.Nd"` |
| CS-D9 | DATE/timestamptz | mezzanotte/timezone errati | DATE string/DateOnly ISO date; timestamptz `DateTimeOffset` UTC con converter esatto |
| CS-D10 | Guid formatting | varianti senza trattini/uppercase | lowercase hyphenated fisso |
| CS-D11 | migrations | tentazione EF Migrations | stesso `db-meta/patches/` + signed `MANIFEST.json` + engine semantics |
| CS-D12 | config | appsettings/IOptions come seconda verità | bootstrap env chiuso; business config solo `config_entries` + ConfigLoader/hot reload |
| CS-D13 | cache | cache locale/TTL divergenti | Redis con stesse key/TTL/invalidazione DB-first; no memory cache per entità shared |
| CS-D14 | validation | schema duplicato rispetto a OpenAPI/meta | una sola schema declaration consumata da validator+OpenAPI+meta |
| CS-D15 | compliance scanner | attributi C# invisibili ai report | scanner language-aware con stessa evidence map controllo→file:line |
| CS-D16 | source generators | meta generata diverge da reflection | SG solo ottimizzazione; deve consumare/emettere la stessa metadata projection e passare gli stessi golden meta |
| CS-D17 | OpenAPI .NET | Microsoft.AspNetCore.OpenApi deriva shape non PrimeBrick | vietato come source; spec composta dalla route declaration PrimeBrick |
| CS-D18 | naming analyzer | team “corregge” snake_case in PascalCase | template `.editorconfig` + regole repo: snake_case obbligatorio per proprietà persistenti/wire |
| CS-D19 | `version` bigint annotation vs int4 storage | scegliere `int` solo perché PG usa int4 rompe la shape entity/wire; usare sempre int64 senza checked conversion può rompere PG | shape logica `long`; conversione PG esplicita range-checked; golden WP0 pinning di wire/DB/bulk normalization |
| CS-D20 | audit columns vs audit trail | confondere stamping/optimistic lock con `<table>_audit` crea test e API falsi | metadata distingue `@Auditable` columns da `@AuditTrail` opt-in; conformance boilerplate replica l'assenza di trail, fixture trail separata prova il trail |

---

## 7. WP esecutivi — allineati al piano Python, non duplicati

### WP0-SHARED — Fabric Contract Specification + conformance testkit

Questo WP è **lo stesso WP0 del piano Python**, non un WP0 C# separato — e dal 2026-12-09 è formalmente il **WS1-COMMONS del ROOT plan** (`arch-polyglot-root.md`, DR-2: si parte da commons). La spec deve essere language-neutral e versionata; C# contribuisce come secondo consumatore che rivela ambiguità. Questo piano esegue WS3 e eredita DR-1…DR-8 dal root senza ripeterle.

Contenuti minimi aggiornati per sinergia C#:

- golden Ext-JSON: bigint oltre 2^53, integer-valued floats (`1e3`, `1.0`), duplicate keys, unicode, RFC7807 status exception, Decimal `"N.Nd"`;
- golden crypto: envelope seal/open, wrong key/tag, key generation rotation, HTTP signing canonical vectors, replay/stale ordering;
- golden SQL per find/list/create/update/version guard/delete/restore/bulk/audit/delta;
- golden HTTP per il census CRUD corrente ricavato dal codice (incluso `bulkUpdate` e conditional derived routes), non dalla stale doc “12 azioni”;
- golden `/meta` byte-comparison per fixture entity semanticamente equivalenti;
- divergence registry con capitoli per linguaggio, ma invarianti condivisi in testo unico.

Fixture strategy condivisa: `webhook` copre lifecycle/edge/fabric smoke perché è la superficie minima; `boilerplate` copre entity/data governance (`test_item`, config entries, actions/reactions, migrations). Emailsender non è baseline: diventa hardening realistico successivo per subscriber, provider e template.

Exit condiviso: testkit black-box verde su entrambe le fixture TS; ambiguità rilevate dal consumer C# vengono corrette nella spec prima di implementare il comportamento.

### WP1-CS — `PrimeBrick.Core`

Strati:

1. solution/repo bootstrap net10, pinning, analyzers, test infrastructure;
2. Ext-JSON codec strict;
3. Decimal arbitrary precision;
4. contracts/errors/action vocabulary;
5. crypto primitives envelope+signing.

Exit: fuzz/golden Ext-JSON e crypto round-trip TS↔C# verdi in entrambe le direzioni; nessuna dependency ASP.NET/Npgsql/NATS nel package.

### WP2-CS — `PrimeBrick.Dal.Pg`

Strati in ordine, ciascuno con exit verde:

1. connection/pool/search_path/schema domain/timeout/application_name;
2. entity metadata attributes + reflection cache + naming doctrine;
3. type conversion/hydration int8/numeric/date/uuid/json;
4. read-path/query DSL subset golden SQL;
5. write-path insert/update/delete/restore/purge con actor/audit/version/delta;
6. transactions tx-scoped e bulk semantics;
7. entity events emission port/payload;
8. migrations apply engine + degraded mode;
9. schema diff/sign CLI integration.

Exit: golden SQL e write-path conformance verdi contro PG reale; audit rows/delta/version indistinguibili da TS.

### WP3-CS — `PrimeBrick.Sdk`

Strati:

1. boot orchestration/config loader/hot reload;
2. HTTP server + problem details + validation pipeline;
3. closed route factories + meta/OpenAPI derivation;
4. GATEWAY-RESOLVED auth/RBAC/provenance verification;
5. NATS client/registrar/heartbeat/re-register/queue groups/callables;
6. cache Redis + presence/entity markers;
7. telemetry/logging/health/graceful shutdown/degraded surface.

Exit: boot conformance e HTTP/NATS conformance verdi via proxy BE reale.

### WP4-CS — template, tooling, base image

- `primebrick/dotnet-brick-runtime` image: .NET runtime + PrimeBrick NuGet libs + brick code, zero TS artifacts;
- template `dotnet new primebrick-brick` con authoring nativo;
- CLI .NET per patch diff/sign/apply;
- installer story allineata al deploy model ratificato nel piano Python.

Exit: un brick scaffoldato compila, boota e applica migrazioni usando solo toolchain .NET.

### WP5-CS — pilot boilerplate clone + prova end-user

Clone funzionale boilerplate C# con stessa semantic declaration della fixture TS. Prova sul dev-stack reale:

- registry FE e nav/module surface;
- CRUD pages auto-derivate con righe reali;
- audit UI/trail behavior identico alla fixture TS (inclusa l'assenza di trail per `test_item` se non dichiara `@AuditTrail`, e trail visibile sulla fixture che lo dichiara);
- RBAC allow/deny;
- OpenAPI aggregata BE;
- NATS registration/heartbeat/event reaction;
- migration success/failure degraded behavior.

Exit: “indistinguishable from TS” osservato, non dichiarato.

### WP6-CS — matrix, scanner, docs

- CI conformance matrix TS|py|cs quando Python è disponibile; nel frattempo TS|cs;
- nessuna release delle librerie di linguaggio se la matrix conformance è rossa;
- compliance scanner language-aware per attributi C#;
- dev-guide polyglot authoring .NET;
- capitolo C# del divergence registry pubblicato;
- stima Rust aggiornata come terzo consumer della stessa spec.

---

## 8. Sinergia processo/prodotto con il piano Python

Il piano C# non crea una seconda torre. La struttura comune diventa:

```
Fabric Contract Specification + golden/testkit   ← una sola volta, language-neutral
        ├── TS implementation (reference)
        ├── primebrick-*-py                     ← piano Python
        └── primebrick-*-dotnet                 ← questo piano
```

Miglioramenti di processo applicabili a entrambi i piani:

1. **WP0 unico e versionato.** Python non possiede la spec; la implementa per primo. C# è il secondo consumer e la indurisce. Rust eredita il costo marginalmente.
2. **Stessa tassonomia WP.** Core → Dal → Sdk → Tooling/BaseImage → Pilot → Matrix/Docs. Così stato/rischi/acceptance criteria sono comparabili.
3. **Golden files come output, non authoring.** Le entity declaration restano native in ogni linguaggio; i golden sono expected output. Questo evita la falsa scelta “DSL unica vs drift”.
4. **Drift registry language-parameterized.** Ogni divergenza ha invariante comune + capitolo Python/C#; niente soluzioni copiate per linguaggio.
5. **Second-language hardening.** Ogni ambiguità trovata implementando C# torna nella spec e nei test Python/TS; la matrix è un meccanismo di feedback, non solo un gate finale.
6. **Packaging coerente ma nativo.** pip per Python, NuGet per .NET, base images separate; la forma del prodotto è la stessa, la supply-chain resta idiomatica.
7. **Compliance scanner condiviso.** Language-aware parser, stessa evidence map. Non si accettano report più poveri per C# o Python.
8. **Documentazione autore unica.** Un dev-guide “polyglot brick authoring” con capitoli linguaggio; evita manuali divergenti.

Miglioramenti specifici che il piano Python deve assorbire:

- citare questo piano come sibling e indicare che WP0 è shared multi-language fin da subito;
- correggere “12 azioni” in census da ricavare dal codice corrente;
- chiarire che golden artifacts sono output vectors, mai una entity DSL neutra;
- chiarire che la conformance matrix iniziale TS|py è progettata per estendersi a TS|py|cs senza redesign;
- registrare Ext-JSON/Decimal exact semantics come invarianti language-neutral non Python-specifici.

---

## 9. Rischi e mitigazioni

| # | rischio | probabilità/impatto | mitigazione | WP |
|---|---|---|---|---|
| R-CS1 | drift semantico write-path | alto/alto | golden SQL/DB/audit/eventi + matrix release gate | WP0/2/6 |
| R-CS2 | tentazione EF Core/MVC idiomatica Microsoft | medio/alto | package design impedisce accesso diretto; template/review/docs; endpoint brand scan | WP2/3/4 |
| R-CS3 | codec Ext-JSON/Decimal errato | medio/alto | fuzz vectors + round-trip TS↔C# prima di qualunque DAL | WP0/1 |
| R-CS4 | Npgsql type mapping non controllabile abbastanza | medio/alto | probe dedicato nel primo strato WP2; custom type handlers/cast espliciti; mai accettare default driver se divergono | WP2 |
| R-CS5 | reflection meta non byte-identica | medio/alto | `/meta` byte comparison fin dal primo entity fixture; source generator solo dopo golden verdi | WP2 |
| R-CS6 | ASP.NET/OpenAPI genera shape .NET non PrimeBrick | medio/medio | OpenAPI composta dalla declaration, non dal framework | WP3 |
| R-CS7 | migration engine costo sottostimato | medio/alto | stratificare apply/degraded/schema-diff/sign; mai promesse a calendario | WP2/4 |
| R-CS8 | NATS.Net semantic gaps (headers, request/reply, JetStream behavior) | medio/medio | probe WP0/WP3 sul dev-stack reale; adapter isolato nel SDK | WP0/3 |
| R-CS9 | key material fleet-wide in codice author esterno | medio/alto | stesso rischio già registrato nel piano Python; certification/attestation resta debito piattaforma dedicato | — |
| R-CS10 | SDK .NET 10 non presente sui runner/dev machine | basso/medio | `global.json`, setup documentato, CI container image pinned | WP1/4 |
| R-CS11 | doc drift (“12 azioni”, `/ws` vs `/svc`) guida implementazioni sbagliate | alto/medio | WP0 census-from-code + riallineamento docs prima del port | WP0 |
| R-CS12 | due implementazioni Python/C# evolvono la spec in divergenza | medio/alto | spec versionata unica, PR obbligatorio su spec+golden per ogni cambio contratto | WP0/6 |

---

## 10. Acceptance criteria finali

1. WP0 shared: spec versionata, golden files e testkit verdi sulle fixture TS webhook+boilerplate; il census CRUD corrente è corretto e le docs stale sono riallineate.
2. WP1: codec Ext-JSON C# passa tutti i fuzz/golden vectors; envelope/firma HTTP round-trip TS↔C# verdi in entrambe le direzioni.
3. WP2: write-path C# produce su PG reale righe, audit rows, delta, versions, errori DAL e migration outcomes indistinguibili dalla fixture TS.
4. WP3: brick C# boota nel dev-stack reale, si registra con ack, heartbeata, ri-registra su gateway_online, serve HTTP/OpenAPI/meta conformi via BE proxy.
5. WP4: un author .NET crea/builda/deploya il brick con solo toolchain .NET + NuGet + Docker base image, zero toolchain TS runtime/dev-time obbligatoria.
6. WP5: boilerplate C# è indistinguibile dal boilerplate TS per FE/BE/NATS/PG/audit/RBAC secondo la spec end-user §1.
7. WP6: conformance matrix verde; compliance scanner emette le stesse evidence per attributi C#; dev-guide polyglot aggiornato.

---

## 11. NON-goals espliciti

- nessun wrapper C# che chiama un servizio TS via HTTP “per riusare logica”;
- niente EF Core, EF Migrations, Dapper o generic repository Microsoft dentro il DAL governed;
- niente ASP.NET MVC controllers/hand-written endpoints come superficie brick;
- niente appsettings.json/IOptions come sostituto di `config_entries` per business config;
- niente Newtonsoft.Json in alcun punto del wire path;
- niente OpenAPI generata da reflection ASP.NET come source of truth;
- niente DSL YAML/JSON per scrivere/dichiarare entità in v1;
- niente rewrite FE/BE per supportare C#: se serve un branch per linguaggio, il port ha fallito;
- niente interpretazione “light” del write-path: cache/audit/version/events/transazioni sono contratto, non ottimizzazioni opzionali;
- niente rilascio di package C# se conformance matrix è rossa.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
