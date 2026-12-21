# Feature — Website developer use-case polyglot code tabs (TS/PY/C#)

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
| `ai-plans/feature-polyglot-tabbed-examples.md:8-11` | direttiva utente verbatim: ogni esempio codice tabbato TS/PY/C#, "le libs ci sono", verifica se sai produrre l'esempio corretto, **ma non inventare** | questa lane recupera quella direttiva senza indebolirla; il vincolo non-invenzione è il gate centrale |
| `ai-plans/feature-polyglot-tabbed-examples.md:51-57` | vincoli permanenti: mai inventare sintassi; ogni esempio deriva file:line dal repo della lingua; wire-level REST è language-neutral | ereditati come vincoli non negoziabili del nuovo piano |
| `ai-plans/_template.md:11-16` | TIC deve verificare tutto ciò che è verificabile prima dell'esecuzione; "verify in TOC" è violazione | la fattibilità PY/C# è stata riverificata ora sui repo reali, non ripresa dalla memoria |
| `primebrick-v3-website/AGENTS.md:21-30` | ogni turno che modifica file finisce con commit+push; prima check/build e verifica live; piano aggiornato prima del commit | disciplina di chiusura della lane website |
| `primebrick-v3-website/AGENTS.md:66-84` | la catena `check`/`test:static`/build è enforcement; `test:e2e` è second net browser; mai bypassare la lifecycle | la spec RED e la prova browser useranno la catena esistente, mai comandi ad hoc |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:10-14` | pagine prerendered; Svelte per interactivity; Astro per contenuto statico | il meccanismo tab è interattivo e deve essere una island Svelte, non script sparsi |
| `primebrick-v3-website/.devin/rules/dev-server.md:62-65` | la verifica non deve mai avviare server ad hoc; l'harness riusa :4321 se sano oppure boota ephemeral isolato | la prova end-user userà `specs/support/server-setup.mjs`, mai un secondo dev server manuale |
| `primebrick-v3-website/docs/gitflow.md:193-201` | nuovo lavoro: branch `feature/<slug>` da `develop` aggiornato prima della prima modifica tracciata | il lavoro website non può partire dal checkout sporco `feature/soc-deep-treatment`; serve strategia separata |
| `primebrick-v3-website/specs/use-cases-developer-canonization.spec.ts:9-14` | `/en|it/use-cases/developer/` ha baseline visible-text byte-exact; le altre lingue devono essere tradotte, mai fallback | le tab modificano contenuto servito: baseline e probe traduzioni vanno trattati come parte del risultato, non aggiornati alla cieca |
| `primebrick-v3-website/specs/use-cases-developer-canonization.spec.ts:38-45` | la baseline en/it è confronto esatto di frammenti | ogni variazione SSR (tab label incluse) è un diff deliberato da spec |
| `primebrick-v3-website/specs/e2e/use-cases-developer-canonical.e2e.ts:8-20` | la pagina canonica non deve mai reintrodurre meccanismi inventati; il browser è il giudice end-user | gli esempi PY/C# inventati violerebbero esattamente la dottrina che la pagina celebra |
| `primebrick-v3-website/specs/e2e/use-cases-developer-canonical.e2e.ts:30-43` | pattern proibiti di fabbricazione (`generate-crud`, `@RBAC`, `@Field(`, multi-tenancy, ecc.) | la spec polyglot deve estendere questa difesa anche ai pannelli PY/C# attivati |
| `primebrick-v3-website/specs/support/html-text.mjs:17-23` | `extractVisibleText` strip di script/style/tag ma non valuta CSS/visibilità | se i pannelli inattivi fossero SSR-nascosti nel markup, entrerebbero comunque in baseline; l'architettura tab deve deciderlo consapevolmente |
| `primebrick-v3-website/specs/support/server-setup.mjs:4-16` | harness: BASE_URL esplicita, reuse :4321 sana, altrimenti ephemeral; mai disturbare il dev server | verifica in sessione già incanalata |
| `primebrick-v3-dal-py/src/primebrick_dal/authoring.py:461-466` | `@entity` deriva il canonical `EntityDecl` alla definizione della classe e `audit_trail=True` è il mirror di `@AuditTrail()` | il requisito utente "PY entity = classi decorate" è ora una superficie reale, non una forma inventata |
| `primebrick-v3-dal-py/src/primebrick_dal/authoring.py:188-198` | `column()`/`key()` sono il vocabulary authoring pubblico mirror di `@Column`/`@Key` | i pannelli Python entity devono usare questa forma e mai più `EntityDecl` manuale come DX |
| `primebrick-v3-dal-py/src/primebrick_dal/authoring.py:239-253` | `Auditable`/`Deletable` sono mixin Python reali mirror dei mixin TS | hero/zero-gen/behaviors possono essere rappresentati come classi decorate |
| `primebrick-v3-dal-py/src/primebrick_dal/authoring.py:292-298` | `Clonable` esiste come mixin Python reale | la parte dichiarativa behaviors è convertibile; la maturity runtime resta tracciata separatamente |
| `primebrick-v3-dal-py/tests/test_entity_authoring_dx.py:179-188` | il test DX misura `sequence`, `iana_of`, `field_secured`, `write_once`, `js_type`, `calculated`, `is_not_column` nel layer authoring | la convertibilità sintattica Python è empirica, ma vocabolari assenti (`@Cached`, events config, writeMode only, FK/Relation, FLE options) non vanno simulati |
| `primebrick-v3-dal-cs/src/PrimeBrick.Dal.Pg/PrimeBrick.Dal.Pg.csproj:46-55` | `Generated\EntityDecorators.cs` è esplicitamente fuori compilazione perché la dependency web non è convertita | nessun authoring C# Primebrick è mostrabile; il placeholder diventa la forma onesta ratificata |
| `primebrick-v3-sdk-cs/src/PrimeBrick.Sdk/Marker.cs:3-7` | la real surface C# arriva surface-per-surface; oggi il package è baseline scaffold | C# reale solo per il consumer AWS S3 esterno |
| `primebrick-v3-website/package.json` dependencies | `simple-icons` è già dependency del sito | le icone TypeScript/Python/Rust/Go possono derivare da una fonte già installata; C# richiede un mark curato perché simple-icons non lo espone |
| `primebrick-v3-website/src/pages/[lang]/use-cases/developer.astro:59-76` | composizione canonica: 16 proof component dentro `DevVariantShell` | census dei blocchi realmente renderizzati |
| `primebrick-v3-website/src/components/use-cases/dev/dev-variant-shell.astro:124-147` | hero `customer.entity.ts` è il primo blocco codice visibile della pagina | è dentro scope come code preview prominente |
| `primebrick-v3-website/src/components/use-cases/dev/dev-variant-shell.astro:153-198` | `artifacts` e `proofWall` sono blocchi opzionali | il copy canonico non li popola (`developer.ts` non contiene `artifacts`/`proofWall` effettivi): non sono preview presenti all'utente, quindi fuori dal censimento end-user finché restano dormienti |
| `primebrick-v3-dal-py/src/primebrick_dal/entity.py:4-18` | il modello entity Python è "data, not ceremony": inventory esplicito delle facts fisiche che TS deriva dai decoratori | gli esempi Python reali non possono fingere decoratori; devono usare `EntityDecl`/`Column` reali |
| `primebrick-v3-dal-py/src/primebrick_dal/entity.py:36-52` | `Column` supporta key/unique/nullable/audit/deletable/length/default_sql/identity/ref_entity | capacità authoring Python attuale, utile per hero/zero-gen/openapi |
| `primebrick-v3-dal-py/src/primebrick_dal/entity.py:102-118` | `EntityDecl` porta columns/domain_columns e `audit_trail` | forma reale della declaration Python |
| `primebrick-us-v3/py-boilerplate/src/boilerplate/entities.py:28-50` | `TEST_ITEM_DECL` produzione/pilota reale: audit+deletable+key+domain columns espliciti | prova che un esempio Python entity reale esiste già |
| `primebrick-us-v3/py-boilerplate/src/boilerplate/service_routes.py:37-63` | entity decl servita con permissions per-action; bulk non dichiarate perché non implementate | esempio reale di composition e onestà di scope |
| `primebrick-us-v3/py-boilerplate/src/boilerplate/service_routes.py:67-82` | `make_service_routes` deriva routers e `/api/v1/openapi.json` da una declaration | zero-gen/openapi Python sono realmente producibili |
| `primebrick-v3-sdk-py/src/primebrick_sdk/service_routes.py:91-97` | `make_service_routes` Python compone entity routers, RPC routers e OpenAPI handler | evidence lib della stessa capacità |
| `primebrick-v3-sdk-py/src/primebrick_sdk/rpc_router.py:53-57` | `ValidationError(message, internal_code, extra)` reale | errors-proof Python è producibile |
| `primebrick-v3-sdk-py/src/primebrick_sdk/rpc_router.py:140-172` | `RpcRoute` Python supporta `mfa`, `streaming`, `openapi` come kwargs | route-level SSE/MFA esistono; non implica entity-action hook |
| `primebrick-v3-sdk-py/src/primebrick_sdk/rpc_router.py:432-460` | `streaming == "sse"` inserisce `ctx["sse"]` lazy | sse-proof Python è producibile con semantics reali |
| `primebrick-v3-sdk-py/src/primebrick_sdk/sse_writer.py:24-49` | `SseWriter.send/comment/close` exact wire contract | evidence del writer usato dall'esempio SSE |
| `primebrick-v3-sdk-py/src/primebrick_sdk/create_microservice.py:1-8` | cache wiring è esplicitamente fuori dalla measured surface Python | caching-proof Python non è producibile oggi |
| `primebrick-v3-dal-py/src/primebrick_dal/entity_service.py:532-540` | il commento dichiara ownership/hooks/events fanout/bulk/duplicate unported; la menzione "audit-trail writes" è imprecisa perché `write_audit_row` esiste già nell'executor | behaviors/events/mfa-entity-hook restano gap; la correzione empirica dettagliata vive in `evidence-polyglot-python-website-gaps.md` |
| `ai-plans/arch-polyglot-python-microservices.md:4627-4631` | boundary esplicito W3: NON dict/relation/companion facets, audit read depth, bulk/duplicate, FLE, display-joins | la lane Python attiva non copre gran parte dei vocabolari avanzati necessari agli esempi |
| `ai-plans/arch-polyglot-csharp-microservices.md:221-228` | outcome futuro C#: attributi PrimeBrick nativi, brick containerizzato, OpenAPI/meta/CRUD/events/RBAC/RFC7807 indistinguibili | è una roadmap RED, non uno stato presente; non può essere venduta come sintassi esistente |
| `primebrick-v3-sdk-cs/src/PrimeBrick.Sdk/Marker.cs:3-7` | `Marker` è il baseline compilable unit dello scaffold; la real surface arriva surface-per-surface | C# authoring/API HTTP/entity oggi assente |
| `primebrick-v3-sdk-cs/src/PrimeBrick.Sdk/Generated/MessageEnvelope.cs:1-4` e `primebrick-v3-core-cs/src/PrimeBrick.Core/Generated/ExtJson.cs:1-4` | esistono generated low-level ext-json/envelope | il progresso C# è reale ma limitato a primitive infrastrutturali |
| `primebrick-v3-dal-cs/src/PrimeBrick.Dal.Pg/Generated/Repository.cs:1-4` | repository conversion mid-flight pipeline-owned | anche il DAL C# è in conversione, non una superficie authoring utilizzabile |
| `ai-plans/PLAN-CONVENTIONS.md:102-112` | task table aggiornata ogni sessione; commit plan changes | questo file è ledger operativo e va committato path-scoped |
| `ai-plans/evidence-polyglot-python-website-gaps.md` | evidence pack empirico 2026-12-18 dedicato alla sessione Python; corregge falsi missing point e misura i gap file:line | per la verità Python aggiornata questo documento è il riferimento operativo; la matrice qui sotto rimane la vista lane-madre |
| `primebrick-v3-website/.devin/rules/dev-server.md` sezione “docker container — host path dead” | il dev server website è solo `primebrick-website-dev` su 4321 via dev-stack; vietato host dev e vietati `docker run` improvvisati | ogni verifica browser/HTTP di questo incremento userà il container già attivo o l'harness che lo riusa, mai un server ad hoc |
| `ai-plans/infra-website-docker-dev.md` chiusura 2026-12-21 | la lane docker-dev è COMPLETE; le shadow volumes rendono lo zombie strutturalmente impossibile; develop porta la sostituzione secca | la dottrina dev è riallineata: il piano non usa più il vecchio modello host/ephemeral come ambiente primario |
| `ai-plans/arch-polyglot-python-microservices.md:5734-5745`, `5767-5778` | W8.1 write-modes: TS 13/13, Python 1/13; W8.2 ref-display-joins: TS 7/7, Python 0/7 | conferma aggiornata che writeMode e display-joins restano non implementati Python: quei blocchi website restano fuori dall'incremento |
| direttiva utente 2026-12-20/21 in chat | “procedi con le parti di codice che puoi integralmente riprodurre … se non sono concreti ti fermi … docker dev è dottrina” | autorizza un incremento parziale onesto, non la chiusura della feature completa: nessun placeholder, nessuna API inventata, stop sui blocchi non concreti |
| probe boto3 1.44.20 in temp 2026-12-20 | client costruito con `endpoint_url`, `region_name`, `Config(s3={"addressing_style":"path"})`; `put_object` espone Body/Bucket/Key | il pannello Python S3 non è derivato da memoria: sintassi verificata contro il package reale |
| probe compile AWSSDK.S3 4.1.4.2 in container .NET 10 2026-12-20 | `AmazonS3Client`, `ServiceURL`, `ForcePathStyle`, `AuthenticationRegion`, `PutObjectAsync`, `InputStream` compilano con 0 warning/0 error | il pannello C# S3 è concreto contro il package reale; resta un caso speciale perché non usa API Primebrick |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 16:37 UTC | lettura cross-repo website/sdk-py/dal-py/us-v3/core-cs/dal-cs/sdk-cs + grep vocabolari authoring + census `<pre>` | ✅ TIC empirica chiusa | il piano contiene census e matrice con file:line; nessuna modifica sorgente fatta | strict parity già ratificata; nessuna implementazione prima delle dependency |
| 2026-12-18 16:49 UTC | `git status`, `git add -- ai-plans/feature-website-polyglot-code-tabs.md`, `git commit`, `git push`, `git ls-remote` | ✅ piano presente su origin | anomalia concorrenza: il contenuto completo è entrato in `6d7bf2b` da una lane parallela che ha sweepato il file untracked; `afed289` corregge solo trailing whitespace e il remote `feature/nav-virtual-groups-red-specs` punta ad `afed2896d4624b137474a0c24420a9ad29aa15ef` | nessuna riscrittura storia |
| 2026-12-18 18:41 UTC | revisione self-critica dopo report utente | ✅ correzione applicata | la pseudo-decisione A/B/C/D è stata rimossa: la direttiva originale già fissa strict full parity; il blocco è tecnico (API PY/C# mancanti), non una scelta utente | coordinare/monitorare le lane polyglot; TOC website solo dopo gate authoring |
| 2026-12-18 | evidence pack Python dedicato creato, self-review file:line e reference checker in-memory | ✅ done | `ai-plans/evidence-polyglot-python-website-gaps.md`; correzioni chiave: `depends_on` è presente come pass-through+filter path ma non misurato; audit-trail write esiste mentre audit read manca; events esistono come primitive ma non wiring/config; hero/zero-gen hanno anomalia sorgente TS su `@AuditTrail`; 101 riferimenti `repo/path:line` controllati senza range fuori file | usare il pack come input della sessione Python; la lane website resta bloccata e deve anche correggere l'anomalia sorgente prima della traduzione hero/zero-gen |
| 2026-12-18 | commit+push path-scoped dei due piani | ✅ done | commit `d0c355a` su `origin/feature/nav-virtual-groups-red-specs`; lane sporche non toccate | prossimo passo fuori da questa lane: sessione Python valida/adotta il pack |
| 2026-12-20 21:20 UTC | riallineamento docker-dev + stato repo | ✅ done | `primebrick-website-dev` Up, `0.0.0.0:4321->4321`; `/en/use-cases/developer/` risponde 200; website repo pulito su develop prima del branch; dev-stack monta il tree più volumi `node_modules/.wrangler/.astro` | TOC incrementale solo dentro docker-dev doctrine |
| 2026-12-20 21:25 UTC | verifica aggiornata parity runtime | ✅ done | W8.1/W8.2 confermano che il programma Python sta censendo ma non ha ancora portato writeMode/display-joins; C# sdk è ancora primitive low-level | nessun blocco avanzato entra nell'incremento |
| 2026-12-20 21:30 UTC | probe API esterne S3 | ✅ done | boto3 1.44.20 installato in temp: `addressing_style path`, endpoint/region e membri PutObject verificati; AWSSDK.S3 4.1.4.2 build in `primebrick-v3-sdk-cs:dev`: 0 warning/0 error | S3 è l'unico blocco code full-three implementabile ora |
| 2026-12-20 21:33 UTC | decisione di scope incrementale | ✅ done | scope vincolato in Parte D1: openapi-source/SSE/typed-errors TS+PY, s3-client TS+PY+C#; tutti gli altri blocchi restano immutati; artifact YAML/markdown restano scope finale ma non codice di questo incremento | scrivere spec RED prima degli edit; nessuna chiusura feature completa |
| 2026-12-20 | `pnpm vitest run specs/polyglot-code-tabs.spec.ts` prima degli edit implementativi | ✅ RED non-vacuo | fallimento atteso e osservato: `data-polyglot-example="openapi-source"` assente dalla pagina e `specs/fixtures/polyglot-example-provenance.json` inesistente; quindi la spec poteva davvero fallire prima della feature | implementare solo i blocchi I1 |
| 2026-12-20 | implementazione I1 website | ✅ done | componente Svelte 5 in `primebrick-v3-website/src/components/svelte/PolyglotCodeTabs.svelte:1-97`; uso nei soli scope ammessi: openapi `openapi-proof.astro:202-244`, SSE `sse-proof.astro:228-257`, errori `errors-proof.astro:163-187`, S3 `s3-proof.astro:210-261`; nessun blocco escluso tabbato | GREEN + catena completa |
| 2026-12-20 | docker-dev harness static suite | ✅ done dopo repair empirico | la suite riusa solo il container `:4321`; il seed R2 host non raggiungeva il workerd nel container. Repair in `specs/support/server-setup.mjs:74-101,129-146` con seed dentro `primebrick-website-dev`; import TS reso esplicito in `seed-investor-docs.mjs:19`; `turnstile_unreachable` classificato come esito raggiunto-stage in docker-dev (`investors-access-endpoint.spec.ts:86-94`) | non è una deviazione di scope: senza questo repair la spec end-user non poteva essere verde sullo stack reale |
| 2026-12-20 | `pnpm vitest run specs/polyglot-code-tabs.spec.ts` dopo implementazione | ✅ GREEN | 4/4 passed; SSR mostra TS, non renderizza i panel PY/C# inattivi, markers reali presenti, provenance file:line valida | browser E2E |
| 2026-12-20 | `pnpm exec playwright test specs/e2e/polyglot-code-tabs.e2e.ts` | ✅ GREEN | 3/3 passed: attivazione click, sostituzione pannelli, keyboard ARIA Arrow/Home/End, overflow, pagina italiana con commenti Python `#` e nessun `//` (`specs/e2e/polyglot-code-tabs.e2e.ts:64-136`) | prova visuale sul container |
| 2026-12-20 | baseline canonization + inventory | ✅ update deliberato | diff letto: aggiunte soltanto label tecniche `TS`/`PY`/`C#` nel frammento visibile e conteggio frammenti; nessuna perdita di copy. `extractVisibleText` ora esclude `<template>` perché quei template sono trasporto inerte degli snippet Astro, non contenuto SSR visibile (`html-text.mjs:16-23`) | build lifecycle |
| 2026-12-20 22:29 UTC | `pnpm run build` (prebuild = check + test:static, poi Astro build + orphan check) | ✅ GREEN | typecheck 0 errors; static suite 43 file passed/1 skipped, 1211 tests passed/8 skipped; server build completato; `check-orphans` OK | prova del 9 manuale/browser live |
| 2026-12-20 22:32 UTC | prova del 9 end-user su `http://localhost:4321` | ✅ pass | container `primebrick-website-dev` Up, `0.0.0.0:4321->4321`; `/en` e `/it` rispondono 200; in browser reale TS default visibile, click PY mostra `EntityDecl`/`make_service_routes`, click C# su S3 mostra `AmazonS3Client`/`PutObjectAsync`; label aria italiana osservata `Linguaggio dell’esempio di codice`; nessun overflow visivo orizzontale | ledger finale, commit path-scoped e push |
| 2026-12-20 22:36 UTC | commit+push website path-scoped | ✅ done | `primebrick-v3-website` commit `01ba82259baa21f85fbafd4acddb46e923c6c15c` su `origin/feature/polyglot-code-tabs`; remote verificato identico; working tree tracked pulito dopo cleanup dei soli artefatti Playwright generati | chiudere ledger workspace e pushare il piano |
| 2026-12-20 22:39 UTC | stop-gate PUSH MISSING workspace | ✅ risolto | verifica empirica: il commit website-polyglot `b2fb3a5` era già su remote; l'unico commit unpushed era `d37109d`, ledger plan-only della lane Python (`ai-plans/arch-polyglot-python-microservices.md`, 11 righe). Non modifico il contenuto altrui; aggiorno solo questo ledger e poi pubblico il branch condiviso | push workspace e verifica remote |

> Continuation of `feature-polyglot-tabbed-examples.md` — il vecchio piano era un evidence pack parcheggiato. Questo piano lo assorbe, aggiorna la fattibilità al 2026-12-18 e diventa la lane operativa/madre del requisito website. Il vecchio file resta evidenza storica, non fonte di lavoro futura.

## Status: 🟠 WIP — incremento website a cinque linguaggi shipped 2026-12-21 con placeholder "Coming soon" onesti dove il codice non esiste; la sostituzione dei placeholder con parity reale resta tracciata — Plan date: 2026-12-18 16:37 UTC / riallineato 2026-12-21 12:06 UTC

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Recupero TIC: leggere evidence pack precedente, censire preview realmente renderizzate, riverificare superfici PY/C# file:line | ✅ done | 2026-12-18 | risultato: full parity impossibile oggi; vedi Parti A-C |
| 2 | Fissare il requisito vincolante senza trasformarlo in domanda aperta: strict full parity TS/PY/C#, esempi reali, mai inventati | ✅ done | 2026-12-18 | contratto storico del recupero; la forma operativa corrente è superata e re-ratificata in Parte K: cinque linguaggi subito, codice reale dove esiste, Coming soon onesto dove non esiste |
| 3 | Registrare la dependency matrix authoring in questa lane e coordinare il completamento nelle lane polyglot proprietarie, senza editare territorio loro | ⏳ partial | 2026-12-18 | evidence pack Python creato; la sessione Python parallela sta lavorando le wave runtime; la lane website resta consumatrice, mai owner dei port |
| 4 | Pre-implementation gate incremento I1: openapi-source/SSE/typed-errors TS+PY e s3-client TS+PY+C# verificati; tutti gli altri blocchi restano esclusi | ✅ done | 2026-12-20 | probe boto3/AWSSDK e evidence file:line in ledger; hero/zero-gen restano esclusi anche per anomalia `@AuditTrail` |
| 5 | Scrivere la spec definitiva RED end-user + provenance spec prima di qualsiasi edit implementativo website | ✅ done | 2026-12-20 | RED osservato prima degli edit; spec statica/provenance in `specs/polyglot-code-tabs.spec.ts` e browser contract in `specs/e2e/polyglot-code-tabs.e2e.ts`; la spec finale full-parity resta in Parte G come target non raggiunto |
| 6 | Implementare componente tab + esempi concreti nei soli blocchi I1 sul branch `feature/polyglot-code-tabs` | ✅ done | 2026-12-20 | `PolyglotCodeTabs.svelte` + openapi/SSE/errori TS+PY + S3 TS+PY+C#; nessun placeholder, nessun C# authoring inventato, nessuna modifica ai blocchi esclusi |
| 7 | Eseguire spec GREEN in sessione, `pnpm run check`, `pnpm run test:static`, browser E2E e prova del 9 visiva/HTTP sul container docker-dev | ✅ done | 2026-12-20 | targeted static 4/4; Playwright 3/3; build lifecycle verde con static suite 1211 passed/8 skipped; prova browser live en/it sul container `:4321` |
| 8 | Aggiornare baseline canonization deliberatamente, ledger piano, commit path-scoped e push | ✅ done | 2026-12-20 | baseline/inventory aggiornati dopo diff letto; website commit `01ba822` pushato su `origin/feature/polyglot-code-tabs`; questo ledger viene committato path-scoped nel workspace |
| 9 | Incrementi successivi full parity: estendere tab ai blocchi avanzati solo quando le wave Python/C# li rendono reali; artifact YAML/markdown compresi nel completamento finale | ⏳ not done | — | questa lane NON si chiude con I1; il requisito originale resta il target |
| 10 | TIC re-scope 2026-12-21: verificare authoring Python decorato, stato C#/Rust/Go e convertibilità per tutti i 17 blocchi TS visibili | ✅ done | 2026-12-21 | authoring Python probe eseguito in sessione; C# authoring ancora non compilabile; Rust/Go non hanno repo Primebrick; AWS S3 verificato anche per Rust/Go su docs vendor |
| 11 | Aggiornare piano con la nuova ratifica: cinque linguaggi, vere tab brandizzate, label complete, placeholder "Coming soon" dove manca codice | ✅ done | 2026-12-21 | questa sezione ledger precede la spec RED e ogni edit implementativo |
| 12 | Scrivere spec RED end-user definitiva per 17 blocchi × 5 tab, UI vera, provenance e placeholders | ✅ done | 2026-12-21 | RED osservato prima degli edit; spec statica in `specs/polyglot-code-tabs.spec.ts` e contratto browser in `specs/e2e/polyglot-code-tabs.e2e.ts` coprono ordine/brand/ARIA/provenance/placeholder/mobile |
| 13 | Implementare redesign tabs e wrapping di tutte le preview TypeScript visibili; aggiornare esempi reali PY/C#/Rust/Go dove esistono | ✅ done | 2026-12-21 | 17 preview TypeScript wrappate; Python reale in 8 blocchi con entity a classi decorate; S3 reale in TS/PY/C#/Rust/Go; tutti gli altri pannelli usano Coming soon localizzato; `@AuditTrail()` aggiunto dove il copy già vendeva audit trail |
| 14 | Eseguire spec GREEN, lifecycle build/check/static suite e browser E2E in sessione | ✅ done | 2026-12-21 | Playwright polyglot 7/7; `astro check` 0 errori; static suite 1213 passed/8 skipped; `pnpm run build` completo verde inclusi prerender e orphan/sitemap check |
| 15 | Prova del 9 end-user sul container docker-dev :4321 | ✅ done | 2026-12-21 | browser reale su en/it: tab default TS, attivazione PY/C#/Rust/Go, copy localizzato, nessuna scrollbar verticale, nessuna scrollbar nativa orizzontale nella strip, geometria mobile 390px dentro viewport con scroll interno della strip |
| 16 | Aggiornare baselines/inventory deliberatamente dopo diff e chiudere ledger + commit/push path-scoped | ✅ done | 2026-12-21 | baseline/inventory rigenerati dopo diff letto; website commit `4c0af2dca88985208daa2a2b64ab55c2f8456356` pushato su `origin/feature/polyglot-code-tabs`; questo ledger viene committato path-scoped nel workspace; foreign lane dirty files mai inclusi |
| 17 | Correzione framing S3: il blocco passa attraverso il perimetro Primebrick (core service + scan gate + adapter), non "senza superficie Primebrick"; verifica empirica e fix del record | ✅ done | 2026-12-21 | direttiva utente in chat; evidenza in Parte L: esempi e copy già corretti, nessuna modifica website necessaria; corretto solo il framing in piano/report |
| 18 | TIC re-scope 2026-12-21 sera: verificare AWS SDK Java/Kotlin su docs vendor, icone/brand Java/Kotlin, registrare direttiva sette linguaggi + comparison layout in Parte M | ✅ done | 2026-12-21 | Java v2 endpointOverride/forcePathStyle/StaticCredentialsProvider verificati; Kotlin GA JVM+Android API24+, forcePathStyle/Url.parse/ByteStream.fromBytes verificati; siKotlin esiste, siJava no (trademark Oracle) → siOpenjdk + brand arancio #ED8B00 curato; ricevute in M.2 |
| 19 | Riscrivere spec statica + e2e per comparison layout (TS fisso + dropdown default Python, adattivo, word-wrap, java/kt) e dimostrare RED | ✅ done | 2026-12-21 | statica 7/10 fallita prima degli edit (più bug spec corretto: ts non in mappa real); e2e RED confermato; entrambe le spec riscritte per il nuovo contratto |
| 20 | Implementare comparison in PolyglotCodeTabs.svelte + slot java/kt in s3-proof + provenance 17 blocchi | ✅ done | 2026-12-21 | componente riscritto: data-pane ts/other, dropdown listbox ARIA, grid auto-fit minmax 15rem, word-wrap pre-wrap !important; esempi Java/Kotlin vendor-verbatim contro `/svc/storage/s3`; provenance java/kt con external_refs AWS |
| 21 | Eseguire spec GREEN in sessione e browser E2E sul docker-dev | ✅ done | 2026-12-21 | statica 10/10; e2e 9/9 dopo due fix reali: navigazione frecce ricalcolava da active invece che dal focus; focus spostato con rAF troppo lento per digitazione veloce → tick() svelte; bug spec: URL relativa senza baseURL |
| 22 | Prova del 9 visuale browser wide + 390px sul docker-dev | ✅ done | 2026-12-21 | screenshot reali ispezionati: hero full-width affiancato TS/Python; s3 half-column stacked (container stretto — comportamento adattivo corretto); dropdown 6 opzioni con icone brand; Coming soon Rust con glow; mobile 390px stacked senza overflow, codice leggibile con word-wrap |
| 23 | Gate completo build + baseline regeneration con diff-read + ledger + commit/push | ✅ done | 2026-12-21 | fix typing: `children?: Snippet` ripristinato nella Props interface (Astro lo richiede con più children slotted) → astro check 0 errori; diff baseline deliberato: rimosse solo le 3 label tab non più in SSR, aggiunti frammenti Python ora SSR-visible per contratto; inventory cambia solo sulla route developer; `pnpm run build` completo verde: 0 errori, static suite 1217 passed/8 skipped, orphan/sitemap OK |
| 24 | Trial layout zero-gen ratificato in Parte N: spec RED (full-width macro-layout, SX/DX sempre desktop, no underline), implementazione, GREEN, prova del 9 | ✅ done | 2026-12-21 | RED 3/3 falliti prima degli edit; copy full-width compresso in altezza, «Da così» full-width con panes 50/50 sempre affiancati su desktop, «a così» full-width sotto; underline brand rimosso da badge/trigger/opzioni in tutte le 17 preview (component-level); crash workerd su full-reload vite osservato e risolto con restart container — instabilità dev-server nota, non difetto di sintassi; e2e 12/12, statica 10/10, build completo verde 1217 passed/8 skipped con baseline canonization invariate (solo layout, zero deriva testuale); prova visuale it: sezione esattamente il contratto |
| 25 | Icone linguaggi più grandi/leggibili (Parte O): spec RED misurata in px, implementazione, GREEN, prova visuale | ✅ done | 2026-12-21 | RED: 14px misurati contro contratto ≥17px; icone portate a 18px in badge/trigger/opzioni; closeup 2x giudicato: Python two-tone, esagono C#, gear Rust, wordmark Go, coffee-cup OpenJDK, geometrica Kotlin tutte leggibili; e2e 13/13, build completo verde 1217 passed/8 skipped, baseline invariate |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Parte A — Census end-user dei code preview realmente presenti

La pagina canonica renderizza `DevVariantShell` + 16 proof component (`src/pages/[lang]/use-cases/developer.astro:59-76`). I blocchi opzionali `artifacts`/`proofWall` dentro lo shell non sono popolati dal copy canonico e quindi non appaiono all'utente; non entrano nel censimento. I blocchi reali sono:

| # | blocco | file:line | tipo di contenuto | significato TS attuale |
|---|---|---|---|---|
| 1 | hero `customer.entity.ts` | `dev-variant-shell.astro:126-143` | authoring entity | entity con `@Entity`, `@Key`, `@Column`, audit/deletable composition |
| 2 | zero-gen | `zero-gen-proof.astro:221` | authoring entity + route composition | una entity class + `makeServiceRoutes` derivano CRUD/OpenAPI/meta |
| 3 | entity→FE umbrella | `entity-fe-proof.astro:243` | authoring avanzato entity | `@AuditTrail`, `@Cached`, `@SequenceField`, `writeMode`, `@IanaOf`, mixins |
| 4 | relatability | `relatability-proof.astro:211` | authoring relazioni + SQL artifact | `@Ref` lazy vs `@ForeignKey` fisico + constraint SQL |
| 5 | ref/display | `ref-proof.astro:195` | authoring relazioni entity | `@Ref`, `@Relation`, `@Cached`, `@AuditTrail` |
| 6 | cascade combobox | `cascade-proof.astro:224` | list/meta config | `depends_on` dentro raw columns config |
| 7 | data protection | `data-protection-proof.astro:216` | authoring field security | `@FieldSecured`, `@Unique`, ciphertext/personal data |
| 8 | IANA/write-once | `iana-proof.astro:230` | authoring datetime/zone | `jsType:"instant"`, `writeMode:"once"`, `@IanaOf` |
| 9 | behaviors | `behaviors-proof.astro:223` | authoring behaviors | `Deletable`/`Auditable`/`Clonable` composition |
| 10 | caching | `caching-proof.astro:220` | authoring cache | `@Cached`, `@CacheKey` |
| 11 | OpenAPI source | `openapi-proof.astro:198` | authoring entity + service routes | entity + `makeServiceRoutes` |
| 12 | OpenAPI YAML output | `openapi-proof.astro:222` | artifact language-neutral | spec OpenAPI derivata |
| 13 | markdown docs output | `openapi-proof.astro:236` | artifact language-neutral | documentazione derivata |
| 14 | events opt-out/except | `events-proof.astro:288` | authoring entity events | `@Entity(..., {events:false/except})` |
| 15 | SSE route | `sse-proof.astro:224` | authoring route | `streaming:"sse"` + `ctx.sse` |
| 16 | typed errors | `errors-proof.astro:158` | business logic error | `throw new ValidationError(message, internal_code, extra)` |
| 17 | MFA entity delete hook | `mfa-stepup-proof.astro:310` | entity route wiring | `requireMfaStepUp("delete", "organization")` in action middleware |
| 18 | writeMode | `writemode-proof.astro:218` | authoring write lifecycle | `writeMode:"only"` / `"once"` |
| 19 | S3 client | `s3-proof.astro:206` | consumer del perimetro object storage Primebrick | vendor SDK non modificato contro l'endpoint S3-compatible della piattaforma — vedi Parte L |

Nota di interpretazione: le righe 12-13 sono output YAML/markdown identici qualunque sia il linguaggio del servizio. Anche queste finestre ricevono le tre tab per coerenza della richiesta; i pannelli PY/C# mostrano lo stesso artifact perché quella è la verità tecnica, non una duplicazione fittizia. Il vincolo sugli esempi authoring resta invariato.

## Parte B — Stato reale delle superfici PY/C# al 2026-12-18

### B.1 Python — cosa è vero oggi (raffinato dall'evidence pack dedicato)

Python è molto più reale di quanto il vecchio evidence pack ricordasse, ma la sua verità è per superficie. Il dettaglio implementation-grade vive in `ai-plans/evidence-polyglot-python-website-gaps.md`; qui resta la vista lane-madre:

- entity declaration reale: `EntityDecl`/`Column` (`primebrick-v3-dal-py/src/primebrick_dal/entity.py:36-52`, `102-118`), usata nel boilerplate (`primebrick-us-v3/py-boilerplate/src/boilerplate/entities.py:28-50`);
- service composition reale: `make_service_routes` con entity permissions e RPC (`primebrick-us-v3/py-boilerplate/src/boilerplate/service_routes.py:37-82`; `primebrick-v3-sdk-py/src/primebrick_sdk/service_routes.py:91-97`);
- error taxonomy reale: `ValidationError(message, internal_code, extra)` (`primebrick-v3-sdk-py/src/primebrick_sdk/rpc_router.py:53-57`);
- SSE route reale: `streaming="sse"` + `ctx["sse"]` (`rpc_router.py:140-172`, `432-460`; writer `sse_writer.py:24-49`).

Classificazione corretta dei blocchi "facili":

- OpenAPI source, SSE e typed errors hanno un equivalente Python concreto e non inventato.
- Hero e zero-gen hanno l'equivalente Python per entity/CRUD/OpenAPI/meta/admin UI, ma il loro testo website vende audit trail mentre lo snippet TS non dichiara `@AuditTrail()`: questa è prima di tutto un'anomalia della sorgente TS, non un errore da copiare in Python.
- Cascade `depends_on` non è assente: il merge Python preserva il fatto meta e il list-service filtra la colonna pivot; manca una superficie di conformance dedicata che lo protegga prima dell'uso pubblico.

### B.2 Python — cosa NON è vero oggi

Queste lacune sono evidence, non opinioni; il probe completo è nel pack figlio:

- cache wiring è fuori dalla measured surface (`create_microservice.py:1-8`);
- `writeMode`, `@IanaOf`, `@SequenceField`, `@FieldSecured`, `@ForeignKey` e cache authoring non esistono nel modello Python;
- display-join generici per `@Ref` non esistono: Python joina solo gli audit actor, non le ref di dominio;
- `@Relation` ha solo pass-through served/nav, non enforcement meta/schema;
- audit-trail write esiste, ma audit-trail read ritorna sempre pagina vuota;
- `Clonable`/duplicate/bulk non hanno backing DAL anche se il router ha già la shell delle route;
- entity events esistono come emissione primitiva e porta NATS, ma non esistono config `@Entity(events)`, wiring brick né vocabolario completo purge/duplicate/bulk;
- MFA esiste a livello di route custom, ma non come hook sulle azioni entity generate; inoltre la consume di default è ancora unavailable perché la correlation lane non è portata;
- la validazione server-side meta-derived (`checkEntityFields` equivalente) non esiste;
- la pipeline schema-diff che trasforma dichiarazioni in patch SQL non esiste: esiste solo l'engine che applica migration già scritte.

Conseguenza: questi blocchi NON hanno oggi un esempio Python completo identico in significato alla versione TS:

- entity→FE umbrella completo;
- relatability/display;
- data-protection;
- IANA/writeMode;
- behaviors completo (in particolare `Clonable`/duplicate);
- caching;
- events opt-out/except;
- MFA entity delete hook;
- writeMode.

`depends_on`/cascade è l'eccezione corretta: non serve inventare API, serve misurare e ufficializzare ciò che già passa.

### B.3 C# — cosa è vero oggi

Il programma C# è avanzato rispetto al vecchio evidence pack, ma ancora non contiene alcuna superficie authoring microservizio/entity:

- low-level generated ext-json existe (`primebrick-v3-core-cs/src/PrimeBrick.Core/Generated/ExtJson.cs:1-4`);
- envelope/message-key generated primitives esistono (`primebrick-v3-sdk-cs/src/PrimeBrick.Sdk/Generated/MessageEnvelope.cs:1-4`);
- `Marker.cs` dichiara ancora che la real surface arriverà surface-per-surface (`primebrick-v3-sdk-cs/src/PrimeBrick.Sdk/Marker.cs:3-7`);
- il repository DAL è in conversione pipeline-owned (`primebrick-v3-dal-cs/src/PrimeBrick.Dal.Pg/Generated/Repository.cs:1-4`), non una superficie authoring stabile;
- il piano stesso definisce il risultato C# come outcome futuro RED: attributi PrimeBrick nativi, OpenAPI/meta/CRUD/events/RBAC/RFC7807 indistinguibili (`arch-polyglot-csharp-microservices.md:221-228`).

Conclusione non negoziabile: **nessun esempio authoring Primebrick C# può essere scritto oggi senza inventare sintassi.**

### B.4 S3 è l'unica eccezione parziale

Il blocco S3 non usa una libreria Primebrick: usa l'API standard S3 con SDK AWS. Esistono SDK reali in tutte e tre le lingue:

- TS: `@aws-sdk/client-s3` (già mostrato);
- Python: `boto3` con `endpoint_url` e `Config(s3={"addressing_style":"path"})` — documentazione ufficiale boto3/botocore verificata in TIC;
- C#: `AWSSDK.S3` con `AmazonS3Config { ServiceURL = ..., ForcePathStyle = true }` e `PutObjectAsync` — documentazione ufficiale AWS SDK for .NET verificata in TIC.

Questo blocco può quindi essere tabbato completo anche oggi, ma è un caso speciale: non prova nulla sulla parity Primebrick.

## Parte C — Matrice fattibilità corrente per blocco

La fonte implementation-grade è `ai-plans/evidence-polyglot-python-website-gaps.md`. Questa tabella è la vista sintetica lane-madre, aggiornata dopo la self-review empirica:

| blocco | PY oggi | C# oggi | verdict lane |
|---|---|---|---|
| hero entity | ⚠️ entity/CRUD/OpenAPI/meta reali; audit-trail claim bloccato da anomalia sorgente TS (`@AuditTrail` assente nello snippet) | ❌ assente | full tabs impossibili |
| zero-gen | ⚠️ CRUD/OpenAPI/meta reali; stessa anomalia audit-trail del hero | ❌ assente | full tabs impossibili |
| entity→FE umbrella | ❌ mancano cache/sequence/writeMode/IANA/Clonable; nav non è più un gap | ❌ | blocked |
| relatability | ⚠️ `@Ref` meta reale, ma display-join generici/FK/schema-diff mancanti | ❌ | blocked |
| ref/display | ⚠️ `ref.entity` e relation facet pass-through reali; display-join/enforcement/cache mancanti | ❌ | blocked |
| cascade | ⚠️ semanticamente presente (`depends_on` preservato + filter path) ma non ancora conformance-testato | ❌ | blocked finché non misurato; poi resta bloccato da C# |
| data-protection | ❌ FLE/field-security assente | ❌ | blocked |
| IANA/write-once | ❌ solo consumo export, non authoring/validation/write lifecycle | ❌ | blocked |
| behaviors | ⚠️ audit/deletable/soft-delete reali, ma Clonable/duplicate/bulk backing assente | ❌ | blocked |
| caching | ❌ cache wiring fuori surface | ❌ | blocked |
| OpenAPI source | ✅ reale | ❌ | full tabs impossibili |
| OpenAPI YAML output | artifact language-neutral | artifact language-neutral | decisione UX, non parity |
| markdown docs output | artifact language-neutral | artifact language-neutral | decisione UX, non parity |
| events opt-out/except | ⚠️ emissione primitive+NATS reali; config/wiring/vocabolario completo mancanti | ❌ | blocked |
| SSE route | ✅ reale | ❌ | full tabs impossibili |
| typed errors | ✅ reale | ❌ | full tabs impossibili |
| MFA entity delete hook | ⚠️ route-level MFA strutturale, ma hook entity e consume operativa mancanti | ❌ | blocked |
| writeMode | ❌ zero authoring/enforcement | ❌ | blocked |
| S3 client | ✅ `boto3` reale | ✅ `AWSSDK.S3` reale | unico full-three candidato immediato |

Sintesi: Python è pienamente reale senza caveat su 4 blocchi authoring/consumer (OpenAPI source, SSE, typed errors, S3); cascade è semanticamente presente ma deve essere misurato; hero/zero-gen sono reali sul meccanismo principale ma esposti a un'anomalia della sorgente TS su audit trail. Solo S3 ha anche C# reale — e non è una API Primebrick. Il requisito "tutte le preview con tutte e tre le lingue reali" resta quindi **bloccato dallo stato dei linguaggi e da una correzione sorgente website**, non dal solo lavoro di tab UI.

## Parte D — Requisito vincolante e blocco tecnico

Il requisito non è ambiguo e non va trasformato in una domanda aperta: **ogni code preview deve avere TS default, poi PY, poi C#, con esempi concreti e reali semanticamente identici; mai inventare sintassi**. Questo è il contratto end-user della lane.

La conseguenza tecnica è strict parity-first:

1. prima devono esistere, nei repo Python/C# proprietari, le API citate dagli esempi;
2. poi il website può mostrarle come verità di prodotto;
3. finché quelle API non esistono, implementare le tab complete significherebbe necessariamente scrivere pseudo-codice o roadmap travestita da codice — esattamente la violazione vietata dalla direttiva.

Non ci sono quindi alternative accettabili dentro il requisito corrente. Le deviazioni possibili esistono solo come **descope esplicito dell'utente**, mai come interpretazione dell'agente:

- mostrare pannelli "non ancora implementato" al posto del codice;
- avere tab asimmetriche solo dove la superficie esiste già;
- sostituire l'authoring Primebrick con consumer HTTP generici.

Nessuna di queste forme soddisfa il requisito originale. Se l'utente le vorrà, dovrà ratificare una modifica di scope che verrà scritta qui. In assenza di quel descope, la lane resta bloccata sulle dependency della Parte E.

Il blocco S3 è l'unico caso full-three immediatamente possibile perché usa SDK AWS reali in tutte e tre le lingue. Anche implementarlo da solo non chiude la feature: la richiesta è su **tutte** le preview. Per questo il piano non lo trasforma in una vittoria parziale spacciata per completamento.

## Parte D1 — Incremento I1 autorizzato 2026-12-20/21: solo codice integralmente riproducibile ora

La direttiva utente più recente (“procedi con le parti di codice che puoi integralmente riprodurre partendo dagli esempi TS concreti e se non sono concreti ti fermi e ne parliamo … docker dev è dottrina”) cambia il modo di avanzare, non la verità del requisito finale. Il target resta strict full parity su tutte le preview. Questo incremento però può costruire il meccanismo e i primi esempi dove ogni simbolo mostrato esiste davvero.

### D1.1 Scope vincolato dell'incremento

| blocco | tab nell'incremento | perché è ammesso |
|---|---|---|
| OpenAPI source (`openapi-proof`) | TS, PY | TS usa la composition reale `makeServiceRoutes`; Python ha la stessa capacità reale in `make_service_routes` + `EntityDecl`/`Column`; C# authoring Primebrick non esiste |
| SSE route (`sse-proof`) | TS, PY | TS dichiara `streaming:"sse"` e riceve `ctx.sse`; Python dichiara `streaming="sse"` su `RpcRoute` e riceve `ctx["sse"]`; C# HTTP/authoring non esiste |
| typed errors (`errors-proof`) | TS, PY | entrambe le superfici hanno `ValidationError(message, internal_code, extra)` reale; C# error taxonomy/HTTP route non esiste |
| S3 client (`s3-proof`) | TS, PY, C# | non è authoring Primebrick: usa SDK AWS standard. TS è già verbatim dal test reale; boto3 e AWSSDK.S3 sono stati verificati contro package reali nel turno |

### D1.2 Esclusioni vincolate dell'incremento

Non vengono toccati: hero, zero-gen, entity→FE, relatability, ref/display, cascade, data-protection, IANA/write-once, behaviors, caching, events, MFA entity hook, writeMode. Motivi rispettivi già censiti: API Python/C# mancanti, conformance non ancora portata, oppure anomalia concreta della sorgente TS. In particolare hero/zero-gen restano fermi perché il copy vende audit trail mentre gli snippet non dichiarano `@AuditTrail()`: non si traduce una contraddizione.

Gli artifact YAML/markdown restano nel requisito finale ma non in I1: non sono “parti di codice” nel senso della direttiva incrementale e la loro UX è annidata dentro il tabstrip OpenAPI/Docs esistente. Saranno trattati quando il meccanismo è stabilizzato e quando si apre l'incremento artifact/output.

### D1.3 Regola di presentazione onesta

Le tab mostrano solo i linguaggi per cui esiste un esempio reale e semanticamente equivalente. Quindi in I1 OpenAPI/SSE/errors presentano TS+PY, mentre S3 presenta TS+PY+C#. L'assenza della tab C# nei blocchi authoring non è un placeholder e non promette supporto futuro: è la fotografia onesta dello stato. Nessun pannello contiene “coming soon”, “not implemented”, pseudo-codice o roadmap.

### D1.4 Implementazione attesa

- componente Svelte 5 `PolyglotCodeTabs.svelte` con snippet props `ts`, `py`, `cs` opzionali;
- SSR iniziale: solo TS renderizzato come testo visibile; i pannelli inattivi entrano nel browser solo quando attivati;
- pattern ARIA tabs completo: `tablist`, `tab`, `tabpanel`, `aria-selected`, `aria-controls`, navigazione ArrowLeft/ArrowRight/Home/End;
- nessun testo visibile nuovo oltre le label tecniche `TS`, `PY`, `C#`; la aria-label è localizzata dentro il componente;
- contenuto Python data-not-ceremony reale, mai decorato in stile TypeScript;
- C# solo per AWS SDK S3, con `AuthenticationRegion = "us-east-1"` perché `RegionEndpoint` non va usato con `ServiceURL` custom;
- registry `specs/fixtures/polyglot-example-provenance.json` con riferimenti locali file:line e riferimenti esterni espliciti per boto3/AWSSDK.

### D1.5 Spec RED obbligatoria prima degli edit

La spec di I1 deve fallire prima dell'implementazione e poi passare in sessione:

1. statica Vitest: SSR iniziale, ordine tab, assenza del contenuto inattivo come testo visibile, marker semantici per blocco/lingua, assenza di placeholder e pseudo-sintassi, provenance registry coerente;
2. browser Playwright: click PY/C#, scambio di visibilità, marker reali, keyboard navigation, assenza di overflow orizzontale introdotto;
3. baseline canonization aggiornata solo dopo aver letto il diff: le uniche aggiunte SSR ammesse sono le label tab e il markup TS incapsulato.

### D1.6 Esito implementativo I1 — 2026-12-20

- Il componente reale è `src/components/svelte/PolyglotCodeTabs.svelte`; usa `client:load`, non `client:visible`, perché il primo click dell'utente non deve mai correre contro una hydration che parte solo quando la prova entra nel viewport. Il costo è limitato: quattro istanze dello stesso componente nella pagina.
- SSR iniziale emette il solo tabpanel TS. Gli snippet PY/C# viaggiano nel markup come sorgente inerte degli slot Astro (`<template>`), non come pannelli visibili; `extractVisibleText` ora distingue quel trasporto dal contenuto SSR reale.
- I contenuti TypeScript visibili sono rimasti invariati. La baseline cambia solo per le label tecniche e il markup incapsulato, come ratificato in D1.5.
- OpenAPI/Python dichiara `schema="crm"` perché `EntityDecl` Python rende esplicito lo schema owned, mentre il frammento TS usa la risoluzione implicita dello schema primario del servizio. È una differenza rappresentazionale dei due authoring model reali, non una API inventata. La tabella è `customer` singolare, esattamente come il significato TS.
- I commenti Python sono gli stessi commenti localizzati del TS convertiti solo nel token sintattico (`//` → `#`); il C# S3 mantiene `//` perché quella è la sintassi reale del linguaggio.
- La riparazione del seeding R2 dentro il container docker-dev è inclusa perché era un blocker empirico della catena sullo stack reale: il vecchio seed scriveva `.wrangler` host, mentre il workerd attivo legge il volume `.wrangler` dentro `primebrick-website-dev`.
- Nessun altro blocco è stato tabbed. In particolare hero, zero-gen, relations, FLE, IANA/writeMode, behaviors, caching, events, MFA e writeMode restano fermi per i motivi della dependency matrix.

## Parte E — Dependency matrix authoring da chiudere prima della parity-first

La lane website non implementa queste superfici: sono territorio delle lane polyglot. Qui si registra il gate preciso.

### Python — prerequisiti mancanti per i blocchi website

| capability richiesta | blocchi sbloccati | stato/gate aggiornato |
|---|---|---|
| conformance/ufficializzazione `depends_on` cascade | cascade | non è un port semantico: il fatto passa già in meta+filter path, ma va misurato prima dell'uso pubblico |
| display-joins generici `@Ref` + registry/display template | relatability, ref, entity→FE | assenti; Python joina solo audit actor |
| physical FK declaration + schema-diff/migration emission slice | relatability | assente |
| relation facet first-class + enforcement immutable/unique index | ref/display | served/nav pass-through esiste, enforcement assente |
| audit-trail read plane | entity→FE e hero/zero-gen se `@AuditTrail` entra nel contratto corretto | write trail esiste; read ritorna sempre vuoto |
| FLE/field-security authoring + runtime | data-protection | assente macro-wave |
| `writeMode` once/only enforcement + served meta | iana, writemode, entity→FE | assente |
| server-side meta-derived entity validation (`checkEntityFields` equivalente) | iana/writeMode e robustezza write | assente |
| `@IanaOf`/datetime zone authoring + pair atomicity | iana, entity→FE | solo export consumption |
| cache entity declaration + repository/server wiring | caching, entity→FE, ref | cache fuori measured surface |
| sequence field authoring + counter atomici | entity→FE | assente |
| Clonable/duplicate/bulk write plane | behaviors | router shell esiste, backing DAL assente |
| entity events config/except + wiring + full action vocabulary | events | emissione primitive/NATS reali; config/wiring/vocabolario mancanti |
| entity action middleware/hook MFA + consume operativa | mfa-stepup | route-level MFA strutturale non sufficiente; default consume unavailable |
| schema-diff/migration generation Python | cross-cutting per FK/sequence/FLE/clone e claim "generated schema" | esiste solo migration apply engine, non derivation |

Prerequisito website-side emerso nel 2026-12-18 evidence pack: hero/zero-gen devono prima essere resi coerenti in TS. O si aggiunge `@AuditTrail()` agli snippet (e allora Python deve chiudere anche audit read), oppure si corregge il copy rimuovendo la promessa di audit trail. Non si può tradurre in Python una contraddizione già presente nella sorgente TS.

### C# — prerequisiti mancanti

Tutto il piano authoring è prerequisite, non solo la matrix iniziale:

1. class C native attributes per entity/column/key/unique/audit/deletable/ref/relation/sequence/writeMode/IANA/cache/field-security;
2. reflection/meta persistence derivation e migrations;
3. DAL write/read/entity-service composition incluse display-joins, events fanout, duplicate/bulk;
4. SDK HTTP entity router/service routes/OpenAPI/errors/SSE/RBAC/MFA;
5. cache/FLE/write lifecycle enforcement;
6. pilota brick reale che dimostra la superficie end-user, non solo conversione interna.

Il piano C# corrente punta a conformance e pilota base; anche dopo il primo pilota alcune capability avanzate potrebbero mancare. Il gate di questa lane non è "matrix verde" in senso generico, ma **esistenza file:line dell'API usata nel singolo esempio**.

## Parte F — Design tecnico website da eseguire solo dopo il gate

### F.1 Architettura componente

- Nuovo componente interattivo Svelte 5, nome proposto `src/components/svelte/PolyglotCodeTabs.svelte`.
- Uso previsto dentro i proof Astro:

```astro
<PolyglotCodeTabs client:visible id="zero-gen" label={copy.languageTabsLabel}>
  <pre slot="ts" data-example-lang="ts">…HTML evidenziato TS…</pre>
  <pre slot="py" data-example-lang="py">…HTML evidenziato Python…</pre>
  <pre slot="cs" data-example-lang="cs">…HTML evidenziato C#…</pre>
</PolyglotCodeTabs>
```

- Svelte 5 userà snippet props typed (`ts`, `py`, `cs`) e `{@render ...}`. Evidenza tecnica verificata in TIC: `@astrojs/svelte` server/client converte named slots Astro in raw snippet props (`node_modules/@astrojs/svelte/dist/server.js:20-44`, `client.svelte.js:9-36`), quindi il meccanismo è supportato dalla integrazione installata.
- SSR iniziale: TS attivo. I contenuti PY/C# sono passati negli snippet per hydration ma non vengono renderizzati come testo visibile finché l'utente non li attiva. Così il fallback senza JS è identico alla pagina attuale (TS visibile), mai una regressione.
- Interazione: click + tastiera secondo pattern tabs (`ArrowLeft`/`ArrowRight`/`Home`/`End`), `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `role="tabpanel"`, focus management. TS/PY/C# ordine fisso e labels non tradotte perché sono nomi tecnici.
- Stile: stessa famiglia visuale del tabstrip già presente in OpenAPI, ma componente unico, niente script inline duplicati. La vecchia logica inline OpenAPI può restare fuori scope in questa lane salvo collisione diretta; non deve essere copiata come pattern.

### F.2 Contenuto esempi

- Ogni esempio deve essere semanticamente identico al TS: stessa entità/azione/configurazione e stesso risultato piattaforma. La sintassi segue il linguaggio reale; non si traduce mai decoratore-per-decoratore se il linguaggio usa un altro modello.
- Python usa la forma reale data-not-ceremony (`EntityDecl`, `Column`, `make_service_routes`, `RpcRoute`), non decoratori inventati.
- C# userà solo gli attributi/classi effettivamente implementati quando esisteranno. Prima di allora niente pannelli authoring C#.
- I commenti dentro gli esempi seguono la localizzazione già usata dalle proof (`copy.winNote*`): se il TS ha una nota italiana/tedesca/ecc., anche PY/C# portano la stessa nota tradotta. I token tecnici restano invariati.
- Nessun placeholder, niente "coming soon", niente pseudo-sintassi, niente roadmap mostrata come codice.

### F.3 Output YAML/markdown language-neutral

Anche gli output YAML/markdown ricevono le tre tab, per coerenza della richiesta. Il contenuto dei tre pannelli è identico perché l'artifact è language-neutral: questa non è una finzione né una duplicazione inventata, è la verità tecnica del contratto. La window può dichiarare in caption che l'output è identico in tutte le lingue supportate, ma senza rimuovere le tab.

Il blocco S3 invece ha tre esempi realmente diversi perché è consumer-side nei tre SDK AWS.

### F.4 Provenance enforcement

La pagina non può diventare una nuova sorgente di fabbricazione. Prima dell'implementazione si crea un registry persistente, ad esempio `specs/fixtures/polyglot-example-provenance.json` o un modulo TS typed equivalente, con per ogni `(blocco, lingua)`:

- `source_refs`: array di `repo/path:start-end` che contengono l'API citata;
- `symbols`: simboli obbligatori presenti nel codice visualizzato;
- `meaning_key`: chiave semantica condivisa fra le tre varianti;
- `artifact`: `authoring | consumer | language-neutral-output`.

Spec persistente di provenance:

1. ogni pannello renderizzato ha una entry registry;
2. ogni simbolo dichiarato appare nel pannello;
3. il file citato esiste nel workspace e contiene il simbolo nell'intervallo dichiarato quando il sibling repo è presente;
4. nessuna entry può usare status `planned`, `roadmap`, `future` per un pannello visibile;
5. niente testo tipo `coming soon`, `in costruzione`, `not implemented`, pseudo-commenti esplicativi al posto del codice.

Questa spec non è il meccanismo primario di enforcement: il meccanismo primario è che gli esempi entrano solo dopo che le API esistono. La spec è la second net contro regressioni/fabbricazioni.

## Parte G — Spec RED end-user definitiva

Da scrivere prima degli edit implementativi. Il risultato end-user è già fissato dal requisito strict parity; non ci sono fork di scope da risolvere. La spec non è stata ancora materializzata in questo turno perché la richiesta operativa immediata era la creazione del piano e il TOC website resta bloccato dalle dependency linguistiche: quando la lane si apre, questa sezione diventa spec eseguibile RED prima di qualunque modifica ai componenti.

### G.1 Static spec — `specs/polyglot-code-tabs.spec.ts`

End-user truths:

1. ogni window authoring/consumer censita presenta un tablist con tre controlli nell'ordine esatto `TS`, `PY`, `C#`;
2. SSR iniziale mostra TS e non mostra contenuti PY/C# come testo visibile;
3. ogni window ha `data-polyglot-example="<slug>"` stabile;
4. ogni pannello attivabile ha `data-example-lang` e semantic markers attesi;
5. nessun placeholder/pseudo-sintassi presente;
6. gli output language-neutral hanno tre tab con contenuto identico e caption che dichiara la language-neutrality;
7. le stringhe copy nuove visibili sono tradotte in tutte e sei le lingue; niente fallback inglese silenzioso.

### G.2 Browser E2E — `specs/e2e/polyglot-code-tabs.e2e.ts`

1. per almeno `en` e `it`: click su PY e C# in ogni window, verifica dei semantic markers reali e che TS/PY/C# si scambino visibilità correttamente;
2. keyboard navigation ArrowRight/ArrowLeft/Home/End funziona e mantiene focus sul tab corretto;
3. nessun layout overflow introdotto: la window resta dentro il container come i proof attuali;
4. fabrication scan esteso all'HTML dopo aver attivato tutti i pannelli, non solo al body iniziale;
5. screenshot/video trace esaminato nella sessione come prova visuale del risultato;
6. probe representative per `de/es/pt/fr` sulle note/commenti localizzati.

### G.3 Canonization baselines

Poiché SSR iniziale renderizza tab labels e TS, le baseline `devc-en/it-approved-baseline.json` cambieranno anche se PY/C# non appaiono come testo iniziale. Procedura obbligatoria:

1. implementazione completata;
2. spec statica nuova verde;
3. diff baseline generato e letto: deve contenere solo tab labels/testi deliberati e nessuna perdita di copy esistente;
4. baseline aggiornata come modifica contenuto approvata nella lane;
5. probe de/es/pt/fr restano positivi e mai fallback.

## Parte H — Branching/collision strategy

Stato verificato 2026-12-18: `primebrick-v3-website` è su `feature/soc-deep-treatment` con modifiche tracked e untracked appartenenti ad altre lane (`soc`, `compliance`). Non si tocca quel working tree.

Quando il TOC parte:

1. `git fetch origin` nel repo website;
2. creare branch `feature/polyglot-code-tabs` da `origin/develop` aggiornato;
3. se il checkout principale resta occupato, usare un worktree dedicato `D:\git\primebrick\primebrick-v3-website-polyglot-tabs` per quel branch;
4. installare dipendenze nel worktree (`pnpm install`) perché `node_modules` non segue il branch;
5. tutti i commit sono path-scoped ai file di questa lane; mai sweep di file soc/compliance;
6. nessuna modifica ai repo sdk-py/dal-py/sdk-cs/dal-cs/us-v3 in questa lane: vanno citati come evidenza, non editati. Se emerge un gap linguistico, STOP e si registra la dependency nella lane polyglot proprietaria.

## Parte I — Acceptance criteria finali

1. Su `/en/use-cases/developer/` ogni code preview authoring/consumer censita mostra tab TS/PY/C# con TS default.
2. Ogni pannello mostra un esempio concreto, reale, semanticamente identico al TS, tracciato file:line alla superficie del linguaggio.
3. Nessun pannello contiene placeholder, sintassi pianificata, API inventata o spiegazioni al posto dell'esempio.
4. La stessa verità vale nelle altre cinque lingue UI, con note/commenti localizzati dove il TS li localizza già.
5. Gli artifact YAML/markdown language-neutral sono trattati nella forma ratificata (label o tab identiche) senza implicare differenze inesistenti.
6. Static spec, provenance spec e browser E2E sono GREEN in sessione; `pnpm run check` e la lifecycle build passano.
7. La prova del 9 è visuale/end-user sul server harness: il reviewer vede TS default, clicca PY/C#, osserva gli esempi corretti senza overflow/layout regression.
8. Baselines canonization aggiornate deliberatamente; nessun fallback inglese in de/es/pt/fr.
9. Ledger piano aggiornato, commit path-scoped pushati, nessun file di lane soc/compliance incluso.

## Parte K — Re-scope ratificato utente 2026-12-21: cinque linguaggi, vere tab, placeholder onesti

La direttiva utente più recente sostituisce esplicitamente il vincolo precedente "nessun placeholder". Nuovo contratto operativo:

1. i linguaggi delle tab sono **TypeScript, Python, C#, Rust, Go** — in questo ordine;
2. ogni code preview TypeScript visibile nella pagina developer riceve tutte e cinque le tab;
3. TypeScript resta il pannello default;
4. le tab devono essere vere tab attaccate alla finestra codice, non pill button;
5. ogni tab porta icona del linguaggio, colore brand e label completa;
6. dove esiste codice reale equivalente si mostra il codice;
7. dove il codice non esiste ancora si mostra un pannello "Coming soon" curato **al posto del codice** — questa è ora la forma onesta richiesta dall'utente, non una violazione;
8. gli esempi Python entity devono essere classi decorate reali (`@entity`, `column()`, `key()`, mixin), mai `EntityDecl` scritto a mano come developer experience;
9. gli esempi C# devono avvicinarsi il più possibile alla forma TypeScript quando la superficie esisterà; oggi questo vale solo per il consumer AWS S3, non per authoring Primebrick.

Nota di spelling: la richiesta contiene "COOMING SOON"; il copy implementato userà la forma corretta inglese **"Coming soon"**.

### K.1 Regola di verità applicata alla matrice

Per "convertibile" questa lane intende: **il vocabolario pubblico del linguaggio esiste ed è verificato empiricamente o da provenance vendor**. Non si copia mai una forma TS se il linguaggio non la possiede. Quando anche un solo concetto necessario al blocco manca, il pannello intero è Coming soon: niente versioni annacquate che sembrano equivalenti ma non lo sono.

Questa è una lane website/marketing: la maturity runtime delle wave Python/C# resta tracciata nelle lane proprietarie. La presenza di un pannello reale significa che l'API mostrata esiste; non dichiara che ogni wave runtime avanzata sia già conformance-completa.

### K.2 Matrice empirica corrente dei 17 blocchi TypeScript visibili

| # | blocco | Python | C# | Rust | Go | motivo sintetico |
|---|---|---|---|---|---|---|
| 1 | hero entity | ✅ reale | soon | soon | soon | authoring decorato Python esiste; C#/Rust/Go non hanno authoring Primebrick |
| 2 | zero-gen | ✅ reale | soon | soon | soon | Python ha classi decorate + `make_service_routes` |
| 3 | entity→FE umbrella | soon | soon | soon | soon | il blocco richiede anche cache; `@Cached`/`@CacheKey` non esistono nel vocabulary authoring Python |
| 4 | relatability | soon | soon | soon | soon | `@ForeignKey` fisico + schema-diff/migration emission non esistono in Python |
| 5 | ref/display | soon | soon | soon | soon | `@Relation` + cache/display-join generici non formano ancora il blocco completo |
| 6 | cascade depends_on | soon | soon | soon | soon | pass-through generico non basta come contratto pubblico misurato; serve superficie esplicita |
| 7 | data protection | soon | soon | soon | soon | Python ha solo `field_secured=True`; mancano opzioni `hot/personal_data` e runtime FLE |
| 8 | IANA/write-once | ✅ reale | soon | soon | soon | `js_type="instant"`, `write_once=True`, `iana_of` esistono e sono misurati nel DX test |
| 9 | behaviors | ✅ reale | soon | soon | soon | `Auditable`, `Deletable`, `Clonable` esistono come classi/mixin authoring |
| 10 | caching | soon | soon | soon | soon | `@Cached`/`@CacheKey` assenti |
| 11 | OpenAPI source | ✅ reale | soon | soon | soon | il pannello Python viene riscritto a classe decorata; C# authoring non compilabile |
| 12 | events config | soon | soon | soon | soon | `@entity(..., events=...)` non esiste |
| 13 | SSE route | ✅ reale | soon | soon | soon | `RpcRoute` Python reale |
| 14 | typed errors | ✅ reale | soon | soon | soon | `ValidationError` Python reale |
| 15 | MFA entity delete hook | soon | soon | soon | soon | hook entity-generated e consume operativa non esistono |
| 16 | writeMode | soon | soon | soon | soon | Python copre `write_once` ma non `writeMode:"only"` |
| 17 | S3 client | ✅ reale | ✅ reale | ✅ reale | ✅ reale | vendor SDK non modificato → endpoint `/svc/storage/s3` della piattaforma: ogni byte passa dal perimetro Primebrick (SigV4, permessi, scan gate, adapter oggetti) — vedi Parte L |

### K.3 Correzione della contraddizione audit hero/zero-gen

Il copy hero/zero-gen vende audit trail ma gli snippet TS non dichiaravano `@AuditTrail()`. In questo incremento la contraddizione viene corretta dalla parte del codice, perché il copy già promette esplicitamente audit trail e la piattaforma TS possiede il decorator reale:

- gli snippet TypeScript hero/zero-gen aggiungono `@AuditTrail()`;
- i pannelli Python equivalenti usano `@entity(..., audit_trail=True)`, che `authoring.py:461-466` dichiara come mirror reale;
- questa è una correzione di coerenza dell'esempio, non una nuova promessa marketing.

Se questa scelta non è quella prodotto desiderata, la lane va fermata e il copy va riscritto invece del codice; non si può lasciare la contraddizione com'era.

### K.4 Artifact non-TypeScript

Le finestre YAML/markdown output dentro OpenAPI non sono esempi TypeScript e non entrano nel wrapping di questo incremento. La direttiva parla di conversione di ogni TS; trattare output language-neutral come se avessero cinque linguaggi sarebbe duplicazione artificiale. La loro UX resta invariata.

### K.5 Java e linguaggi futuri — registrazione decisione lane

Java non entra in questo incremento: l'utente è incline a escluderlo e non esiste alcun programma Primebrick Java. La raccomandazione tecnica della lane viene riportata in chat; il piano non aggiunge una sesta tab finché l'utente non ratifica.

## Parte L — Correzione framing S3 (user directive 2026-12-21)

Direttiva utente verbatim: «S3 — ma non dire cazzate deve passare da SDK o core e i vari adapter». Il report in chat del 2026-12-21 mattina descriveva il blocco S3 come «non serve una superficie Primebrick: si usano gli SDK AWS ufficiali» — framing **sbagliato e contrario al prodotto**. Questa sezione corregge il record con evidenza empirica.

### L.1 La verità architetturale misurata

Il client è il vendor SDK **non modificato per design** — il copy ratificato vende esattamente questo («zero proprietary», «the unmodified client works»). Ma ogni byte passa attraverso la piattaforma Primebrick:

1. il client punta a `/svc/storage/s3` — endpoint della piattaforma, mai AWS;
2. la superficie S3 è implementata **dentro** il servizio object storage Primebrick: protocollo XML, autenticazione SigV4 fail-closed in `s3surface.authenticate` prima di qualunque operazione (`primebrick-us-v3/avalon/src/controllers/http/s3-route.ts:1-9`);
3. il servizio dichiara sé stesso come «Primebrick integrated object storage — S3-compatible, scan-gated, tenant-aligned» (`primebrick-us-v3/avalon/src/service-routes.ts:33`);
4. la pipeline è scan-gated: L1 hash reputation e L2 structural validation sincrone pre-commit, L3 ClamAV asincrono post-commit via avscan; download fail-closed finché `scan_state` non è `clean` (`primebrick-workspace/scripts/object-storage-contract/storage-contract.json:24,31,59,173-187`);
5. bytes mai in PostgreSQL (`postgres_stores_bytes: false`); object store SeaweedFS dietro gli adapter del servizio (contract `storage-contract.json:7,12`);
6. test real-stack `object-storage-s4-4.test.mjs:88-109` (G1-G11): credenziale emessa dalla piattaforma, secret mai rileggibile, PutObject/GetObject byte-exact via AWS SDK reale contro `/svc/storage/s3`, secret sbagliato → 403.

### L.2 Interpretazione corretta per la lane

I cinque pannelli S3 del sito sono reali e corretti **proprio perché** tutti puntano a `/svc/storage/s3` con la stessa semantica: il linguaggio del client è irrilevante, il contratto è la superficie S3-compatible della piattaforma. Non esiste e non deve esistere un SDK object storage proprietario Primebrick: inventarlo negli esempi sarebbe una fabbricazione contro il design ratificato.

Conseguenza operativa: nessuna modifica agli esempi/copy (già corretti); il framing errato in chat/piano è corretto qui e nel report all'utente. La regola Coming soon resta invariata per tutte le superfici che non esistono.

## Parte M — Re-scope ratificato utente 2026-12-21 (sera): sette linguaggi, comparison layout con dropdown

Direttiva utente verbatim: «aggiungiamo Java e Kotlin, hanno tanto mercato per via del mondo android e quindi ha senso che quella competenza possa essere riutilizzabile poichè ancora viva, gli altri li escludiamo. però non va più bene a tab, serve a dropdown […] lasciamo sempre visibile a sx dello spazio attuale TS e a destra il linguaggio scelto non TS default py […] ma solo se ci sta nella attuale width e facendo un corretto word-wrap a capo, cosi si stringe da solo». E: «se non è arch non c'è» — la realtà dei pannelli è guidata solo dall'arch effettivo.

### M.1 Contratto operativo

1. i linguaggi sono **sette**: TypeScript, Python, C#, Rust, Go, Java, Kotlin — ogni altro linguaggio escluso;
2. la tab strip muore: nuovo layout **comparison** — TypeScript sempre visibile a sinistra come riferimento canonico, a destra il linguaggio scelto via dropdown, default Python;
3. vincolo fisico dell'utente: affiancato solo se ci sta nella width attuale, con word-wrap vero; dove non ci sta si impacca (TS sopra, linguaggio sotto) — esecuzione adattiva `auto-fit minmax`, mai scroll orizzontale nel codice;
4. realtà pannelli: Java/Kotlin reali solo per S3 (vendor SDK contro il perimetro `/svc/storage/s3`, stessa regola degli altri linguaggi); tutto il resto Coming soon, perché non esiste arch Primebrick Java/Kotlin;
5. Java/Kotlin entrano per logica di mercato Android/JVM ratificata dall'utente — non per analisi di settore (correzione dell'errore di framing precedente).

### M.2 Ricevute di verifica vendor (TIC 2026-12-21)

| evidenza | cosa prova |
|---|---|
| AWS SDK for Java 2.x docs ufficiali `examples-s3.html` | `S3Client.builder().region(...).endpointOverride(URI.create(...)).forcePathStyle(true).build()` — forma verbatim vendor per endpoint custom + path style |
| repo ufficiale `aws/aws-sdk-java-v2` `EndpointOverrideTest.java` | `StaticCredentialsProvider.create(AwsBasicCredentials.create(...))` + `.serviceConfiguration(c -> c.pathStyleAccessEnabled(true))` — credenziali statiche reali |
| AWS blog ufficiale 2023-11-27 «AWS SDK for Kotlin GA» | SDK Kotlin GA production-supported, target JVM **e Android API 24+** — la logica di mercato utente è confermata dal vendor |
| AWS SDK for Kotlin API docs `force-path-style.html` | `var forcePathStyle: Boolean?` su `S3Client.Config.Builder` — esiste davvero |
| AWS SDK for Kotlin API docs modulo s3 | `ByteStream.fromBytes(byteArray)` / `fromString` — forme body ufficiali putObject |
| `adobe/S3Mock` integration test `S3TestBase.kt` (GitHub) | client Kotlin reale contro storage S3-compatible: `S3Client { region=…; credentialsProvider=StaticCredentialsProvider{…}; forcePathStyle=true; endpointUrl=Url.parse(endpoint) }` — stessa casistica del perimetro Primebrick |
| `simple-icons` 16.26.0 package probe | `siKotlin` esiste (`#7F52FF`, path reale); `siJava` non esiste (trademark Oracle) — `siOpenjdk` disponibile come mark, colore brand Java va curato custom come già fatto per C# |

### M.3 Non-goals di questo incremento

- nessun esempio Java/Kotlin inventato oltre S3: tutto il resto è Coming soon;
- nessuna rimozione di Rust/Go/C#: restano nel dropdown con la loro onesta realtà;
- nessuna modifica al framing perimetro S3 di Parte L.

---

## Parte J — Non-goals espliciti

- non portare noi stessi le superfici Python/C# mancanti dentro questa lane;
- non inventare attributi C# futuri o decoratori Python inesistenti;
- non trasformare gli esempi in generiche chiamate REST se il blocco TS parla di authoring Primebrick;
- non modificare la lane soc-deep/compliance o il loro working tree;
- non riscrivere il contenuto marketing delle proof: questa lane riguarda i code preview;
- non introdurre script inline copiati per ogni finestra quando la regola chiede interactivity Svelte;
- non deployare in produzione direttamente: resta GitFlow feature → develop → release.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

## Parte N — Layout trial ratificato utente 2026-12-21 (notte): sezione zero-gen full-width, SX/DX sempre, niente underline

Direttiva utente verbatim: «io ho detto SX e DX e tu hai fatto sopra e sotto !?!? non cogli i requisiti minimi — facciamo cosi, solo per la dev page, le sezioni mettiamo sottotitolo, claim, bullet su tutta la larghezza, cosi si ritirano in altezza e tu metti il da cosi a cosi sotto in orizzontale, solo che il da cosi è largo tutta la width per farci stare 50/50 le 2 code preview e quindi sotto "a cosi" con la preview che può decidere se tenere o aggiungere perchè sarà larga la width intera disponibile, capito ? fai una prova con la sezione "Una classe entità" solamente — underline su TS non serve, toglilo ! e nemmeno per gli altri linguaggi, solo label e icon ! anche in drop».

### N.1 Contratto operativo del trial

1. **scope**: solo la sezione zero-gen («Una classe entità per domarli tutti») — le altre 15 sezioni proof restano invariate finché l'utente non valuta il trial;
2. **macro-layout nuovo**: copy (sottotitolo/claim/bullet) a tutta larghezza → si comprime in altezza; sotto la zona «Da così» a tutta larghezza con le due code preview 50/50 affiancate; sotto la zona «a così» a tutta larghezza;
3. **SX/DX sempre sul desktop**: il riempimento full-width rende il side-by-side sempre possibile — lo stack verticale resta solo dove la fisica lo impone (mobile 390px), mai sul desktop;
4. **underline removal globale** (component-level, tutte le sezioni): niente barra brand sotto il badge TypeScript, niente barra nel trigger dropdown, niente barra laterale nelle opzioni — solo icona + label.

### N.2 Non-goals del trial

- nessuna ristrutturazione delle altre sezioni proof;
- nessun cambio di copy, facts o flow diagram — solo macro-layout;
- nessun cambio al comportamento mobile (stack verticale resta la risposta fisica corretta sotto la soglia).

## Parte O — Direttiva utente 2026-12-21 (notte): icone linguaggi più grandi/leggibili

Verbatim: «i loghi non si vedono bene o più grandi o fatti meglio!». Le icone nei badge/trigger/opzioni sono 14px (`h-3.5`): a quella taglia Rust/Go/TypeScript diventano macchie. Contratto: icone visibilmente più grandi (≥17px misurati nel box renderizzato) in badge TypeScript, trigger dropdown e opzioni — label e layout invariati, nessun underline reintrodotto.

## Parte P — Re-scope ratificato utente 2026-12-21 (notte): single preview, default TypeScript

Verbatim: «no riporta la sezione come era e a questo punto niente doppia preview facciamo tutto una preview con default TS».

### P.1 Contratto operativo

1. il trial comparison è chiuso e **superato**: la doppia preview muore ovunque, in tutte le 17 preview;
2. una **sola** code preview per blocco, con il linguaggio scelto via dropdown — default **TypeScript**; il dropdown include tutti e sette i linguaggi (TypeScript per primo) così si può sempre tornare indietro;
3. la sezione zero-gen («Una classe entità») **torna com'era** prima del trial: layout a due colonne copy/codice — revert esatto della versione committata `544807b`;
4. restano acquisiti: icone 18px leggibili, nessun underline brand, dropdown (mai più tab), word-wrap, Coming soon onesto, provenance invariata;
5. conseguenza SSR: default TypeScript → in SSR compare solo il pannello TS + label trigger — i frammenti Python escono di nuovo dal visible text; baseline rigenerate con diff-read deliberato.

## Ledger — 2026-12-22 single-preview re-scope (direttiva MSG-273, chiusa)

Direttiva utente verbatim: «no riporta la sezione come era e a questo punto
niente doppia preview facciamo tutto una preview con default TS».

Esecuzione chiusa in sessione:
1. zero-gen-proof.astro revertito esatto al layout pre-trial (proof-grid + max-w-xl);
2. PolyglotCodeTabs riscritto single-preview: una sola anteprima codice, default
   TypeScript, dropdown a 7 linguaggi con TS prima opzione nell'ordine ratificato
   (TS, Python, C#, Rust, Go, Java, Kotlin), icone 18px, nessun underline brand,
   word-wrap, navigazione tastiera ARIA completa;
3. spec statica + e2e riscritte sul contratto single-preview, RED dimostrato prima
   dell'implementazione;
4. GREEN: statica 10/10, e2e 11/11 sul docker-dev;
5. prova del 9 visuale: sezione ripristinata identica al pre-trial, dropdown
   corretto con icone grandi;
6. baseline devc en/it rigenerate dopo diff-read deliberato: ZERO aggiunte, sole
   rimozioni — i frammenti Python escono dalla SSR perché il default torna TS
   (subset relation esatta, nessuna deriva); inventory en rigenerato (stesso diff);
7. gate completo `pnpm run build` verde in modalità ermetica ephemeral
   (SPECS_FORCE_EPHEMERAL=1 — percorso CI sanctionato dal harness): astro check
   0 errori, statica 1217 passed / 8 skipped, astro build + check-orphans OK.

Nota infrastrutturale misurata (non codice): il dev server docker condiviso va in
degrado sotto il carico parallelo della suite completa quando la macchina è
caricata anche dalle lane parallele — timeout casuali su file diversi a ogni run
(2, poi 1, poi 5 fallimenti, skip 8->56), con TUTTI i file «falliti» verdi in
isolamento (footer-sitemap 12/12, content-inventory + funding + nav + exports
65/65 in 2s). La modalità ephemeral isola la variabile e dà il verdetto vero.

## Ledger — 2026-12-22 artwork ufficiale icone (edit utente, verifica e chiusura lane)

Evento: l'utente ha riscritto direttamente le icone linguaggio in
PolyglotCodeTabs.svelte sostituendo i glifi monocromi simple-icons con l'artwork
SVG ufficiale multicolor inline dei sette brand (TS logo ufficiale, Python
two-snake con gradienti veri namespaced per istanza, esagono C# a due porpora,
gear Rust completo, wordmark Go, coffee cup Java nei colori brand reali
#0074BD/#EA2D2E, K geometrica Kotlin con gradiente red→purple) e rafforzato la
spec e2e: contratto 20px minimi + nuovo test «well-made — real multicolor brand
artwork with internal contrast, never the background-color trick». Un errore di
sintassi iniziale (`{\`…\`}` shorthand attributo invalido → 500 pagina intera)
è stato corretto in `id={\`…\`}` prima della chiusura di lane.

Verifica di chiusura (tutta in sessione):
1. pagina 200, SSR integra;
2. spec statica 10/10, spec browser 12/12 — inclusi entrambi i contratti icone
   rafforzati (20px + artwork multicolor). Un flake ambientale isolato
   (boundingBox timeout su nth(5) durante un reload HMR) non riproducibile:
   re-run immediato 12/12 in 18.8s e probe DOM con tutte le icone a 20x20;
3. prova del 9 visuale a doppia densità: dropdown con tutte e sette le icone
   ufficiali leggibili, Coming soon Rust con gear 32px nel badge e 20px nel
   trigger — qualità percepita nettamente superiore ai glifi monocromi;
4. gate completo `pnpm run build` in modalità ermetica: astro check 0 errori,
   statica 1217 passed / 8 skipped, build + orphan check OK. Baseline testuali
   invariate dalla canonization (le icone sono SVG senza testo — nessun diff
   atteso, nessun diff avvenuto);
5. simple-icons resta dipendenza viva: ancora usata da CloudLogos.astro e
   credits.ts — nessuna rimozione.

## Parte Q — Direttiva utente 2026-12-22: condensare il codice in preview (niente righe vuote spurie)

Verbatim: «il codice in preview ha sempre righe vuote tra una e l'altra, condensa!».

### Q.1 Receipts misurati prima del fix

1. i blocchi proof sono authored come `<div style="white-space: pre">` per riga dentro `<pre>` —
   nel sorgente i div sono separati da newline letterali (struttura uniforme in tutti i file proof);
2. la regola word-wrap del componente (`PolyglotCodeTabs.svelte`, blocco style) impone
   `white-space: pre-wrap !important` su `[data-polyglot-example] pre` e `pre div`;
3. in modalità pre-wrap i newline text-node tra i div sono significativi → ogni fine-div crea un
   break e il newline letterale un secondo break = **riga vuota piena tra ogni riga di codice**;
   misura browser reale: riga div 17.875px + gap 17.875px pieno prima della riga successiva;
4. il blocco hero (dev-variant-shell) è plain-text dentro pre, senza div: la sua struttura è
   fedele al sorgente — NON va toccato; le sue righe vuote authored (dopo import, tra gruppi di
   campi) sono tipografia idiomatica del codice e restano;
5. le righe vuote intenzionali nei blocchi div-wrapped sono authored come `<div> </div>` (spazio)
   o come `margin-top: 8px` sul div della riga — il fix deve preservarle entrambe.

### Q.2 Contratto end-user

1. in un blocco div-wrapped (es. zero-gen) il gap verticale tra due righe consecutive senza
   margin-top authored deve essere ~0 — mai una line-height piena;
2. il word-wrap continua a funzionare (contratto mobile esistente non regredisce);
3. il plain-text hero continua a rendere i newline: righe authored adiacenti restano adiacenti,
   la riga vuota dopo gli import resta visibile;
4. le righe vuote intenzionali (`<div> </div>`, margin-top) sopravvivono al fix.

## Ledger — 2026-12-22 condensazione righe codice (direttiva MSG «condensa!», chiusa)

Causa radice misurata: i blocchi proof sono authored `<div style="white-space: pre">` per riga;
nel sorgente i div sono separati da newline letterali, e la regola word-wrap del componente impone
`pre-wrap` sul `<pre>` — in modalità pre-wrap quei newline text-node sono significativi e rendono
come **riga vuota piena (17.875px) dopo ogni singola riga di codice**. Misura browser reale prima
del fix: riga 17.875px + gap 17.875px prima della riga successiva.

Fix chirurgico in un punto solo (blocco style di PolyglotCodeTabs): `pre:has(> div)` va in
`white-space: normal` — i text-node inter-div collassano a zero perché i div sono block-level,
mentre ogni div mantiene `pre-wrap !important` sul proprio contenuto. Plain-text pres (hero) non
hanno figli div, `:has` non matcha, struttura authored intatta.

Chiusura wrapper in sessione:
1. receipts in Parte Q prima dell'implementazione;
2. spec RED dimostrato: gap 17.875px contro contratto < 4px, più pin di non-regressione su
   margin-top authored, blank div authored in s3 e struttura plain-text hero;
3. GREEN: e2e 13/13 (inclusi word-wrap mobile e tutti i contratti pregressi), statica 10/10;
4. prova del 9 visuale doppia densità: zero-gen condensato con sole separazioni authored
   (margin-top prima di export const visibilmente più ampie delle righe adiacenti), hero
   intatto con blank idiomatici dopo import e tra gruppi di campi, wrap del commento lungo
   funzionante;
5. gate completo `pnpm run build` ermetico: astro check 0 errori, statica 1217 passed / 8
   skipped, orphan check OK; baseline testuali invariate (fix CSS-only, nessun testo toccato).

## Parte R — Rianalisi capabilities diretta utente 2026-12-22: verifica empirica snippet vs progetti

Verbatim: «rianalizza le capabilities e vedi se c'è qualcosa da aggiungere o aggiustare nelle varie
snippets nei vari linguaggi empiricamente prendendoli dai progetti code, analisi approfondita».

### R.1 Metodo e ricevute (repo:riga verificati in sessione)

Verifica empirica token-per-token sui repo vivi, mai sulle memorie:

**TS — dal-pg** (primebrick-dal-v3/src/meta/entity-decorators.ts): Entity+options.events:578-611,
Column:640-642, Unique:759-761, Key:798-800, SequenceField+decl{pattern,step,start,tz}:931-939,
IanaOf:977-983, FieldSecured{hot,personal_data}:1069-1077, Relation:1299-1305, Ref/ForeignKey/CacheKey
presenti; writeMode "full|once|only" e jsType in ColumnOptions:273-390; depends_on reale in
column-constraints.ts:519-549; EntityEventsConfig false|{except}: entity/events.ts:123.
**TS — sdk** (primebrick-v3-sdk): makeServiceRoutes service-routes.ts:132, EntityRouteDecl tipo reale,
makeEntityRouter entity-router.ts:739, streaming:"sse" rpc-router.ts:146, ValidationError
(message, internal_code, extra) rpc-router.ts:407-420, @Cached/@CacheKey in cache/cache-decorators.ts:53
(SDK-side, NON dal — gli snippet non mostrano import: coerente).
**MFA — VERITÀ VERBATIM CONFERMATA, nessun drift**: requireMfaStepUp esiste in
primebrick-be-v3/src/modules/auth/mfa-step-up.middleware.js, usato esattamente a
organizations.router.ts:99 come delete:[requireMfaStepUp("delete","organization")] dentro
hooks.actionMiddlewares — il blocco cita il backend monolite onestamente (caption inclusa).
Allarme iniziale errato per ricerca nei repo sbagliati — corretto prima di qualsiasi edit.
**Python — dal-py** (primebrick-v3-dal-py/src/primebrick_dal/authoring.py): ColumnSpec kwargs COMPLETI:
pg_type/length/nullable/unique/key/ref_entity/sequence/iana_of/write_once/js_type/field_secured/clone
:139-186; entity(schema,audit_trail):461-477 — NESSUN kwarg events; Clonable mixin:292-298;
sequence dict{pattern,step,start,tz} validata eagerly:272-290; ASSENTI: depends_on, write_only,
personal_data/hot (field_secured è bool nudo), FK fisico in sqlgen, relation facet.
**Python — sdk-py** (primebrick-v3-sdk-py/src/primebrick_sdk): LA SCOPERTA — service_routes.py
dichiara il canone TYPED (W-TYPES.1): «brick authors construct EntityRouteDecl/ServiceRoutesInput
objects, NEVER raw dicts» e i costruttori sollevano TypeError «Raw dicts are dead authoring»;
frammento golden canonico primebrick-v3-fabric-spec/golden/types-composition/fragments/
pos_canonical_authoring.py (EntityPermissions/EntityRouteDecl/ServiceInfo/ServiceRoutesInput tipati);
ValidationError(message, internal_code, extra) rpc_router.py:49-57 — conforme; RpcRoute(method,path,
handler,*,streaming,...) kwargs — snippet sse conforme; mfa_step_up.py esiste e rpc_router consuma
route.mfa:433 — ma il blocco MFA narra il wiring BE (requireMfaStepUp nel copy): nessun upgrade python
mfa per coerenza narrativa. Cache: nessuna API authoring (nonce_cache è interna) — coming soon onesto.
FLE: field_secured authoring esiste MA la write-path funnel wave W-FLE.3 non è chiusa — metadata senza
comportamento ≠ reale: data-protection python RESTA coming soon per dottrina.

### R.2 Verdetto della rianalisi

**Conformi, zero azione**: tutti i 17 TS; python hero/zero-gen-entity/behaviors/errors/iana/s3/sse.
**DRIFT da correggere**: zero-gen py e openapi py usano la forma raw-dict di composizione —
vietata verbatim dal SDK reale. Devono diventare typed (EntityRouteDecl+EntityPermissions+
ServiceRoutesInput), specchio del frammento golden canonico.
**UPGRADE coming soon → real**: entity-fe py — sequence/js_type/write_once/iana_of/Clonable tutti
runtime-reali (superfici harness write-modes/sequence-runtime e entity-authoring-parity verdi);
la riga @Cached non si mirror (python non ha cache authoring) — la storia regge senza.
**Coming soon confermati onesti**: caching/cascade/events/data-protection/writemode/ref/relatability/
mfa python — assenze verificate empiricamente, mai supposte.

### R.3 Chiusura incremento 2026-12-22 — drift corretto + upgrade entity-fe python

Implementato dopo RED dimostrato (3 fallimenti sui nuovi contratti):

1. **zero-gen py / openapi py — forma typed**: la composizione raw-dict (vietata verbatim dal
   SDK reale) sostituita con la costruzione tipizzata specchio del frammento golden canonico:
   EntityRouteDecl(entity_name=…, service=CustomersService(), meta=…, permissions=EntityPermissions(…))
   + make_service_routes(ServiceRoutesInput(entities=…, rpc=…)). Fabricated make_customers_service()
   eliminato — ora CustomersService() come nel golden.
2. **entity-fe py — upgrade coming soon → real**: nuovo slot python con la superficie reale
   harness-verificata — @entity("customers", audit_trail=True), class CustomerEntity(Clonable,
   Deletable, Auditable), unique=True, sequence={"pattern": "CUST-{seq:5}"} (step/start omessi:
   i default python 1/1 equivalgono esattamente agli 1n/1n TS), js_type="instant", write_once=True,
   iana_of="onboarding_at". @Cached omesso onestamente (nessun cache authoring python).
   La riga non mostrata non esiste — mai inventata.
3. **Nessuna azione MFA**: requireMfaStepUp è VERITÀ VERBATIM in primebrick-be-v3
   (organizations.router.ts:99) — l'allarme iniziale era un errore di perimetro di ricerca,
   corretto prima di qualsiasi edit. Coming soon python mfa confermato onesto (il blocco narra
   il wiring BE; la forma python microservizi sarebbe una storia diversa).
4. **Coming soon confermati onesti** (assenze verificate empiricamente): caching/cascade/events/
   data-protection/writemode/ref/relatability python — depends_on, write_only, events kwarg,
   FK fisico, relation facet, hot/personal_data, cache authoring NON esistono in dal-py/sdk-py.
   data-protection: field_secured authoring esiste MA la write-path funnel wave W-FLE.3 non è
   chiusa — metadata senza comportamento ≠ reale.

Provenance aggiornata (local_refs alle linee esatte sdk-py service_routes.py:57/126/186/311,
dal-py authoring.py:157/272/292/461, golden fragment types-composition). Census: py real 8→9.

Verifiche: RED 3 fallimenti → statica 11/11, browser 14/14 (nuovo test end-user typed composition
+ entity-fe py reale), prova del 9 visuale sui tre pannelli (forma tipizzata leggibile, word-wrap
intatto), baseline diff SOLO timestamp (frammenti identici — python non è in SSR, ripristinate),
gate completo SPECS_FORCE_EPHEMERAL=1 verde: astro check 0 errori, 1218 passed/8 skipped
(+1 test statico vs 1217 precedente — coerente), build e orphan check OK.

## Parte S — Tre difetti end-user segnalati 2026-12-22 (dropdown clippato, doc-link inventati, commenti rumore)

Verbatim utente: «le dropdown hanno z-index interno al frame code e quindi non si vedono»,
«i link ai doc sono letteralmente inventati», «niente commenti stupidi "// rotte, nav e pagine
derivano da questa classe"».

### S.1 Doc receipts / evidenze empiriche raccolte in sessione

**Dropdown clipping — RIPRODOTTO** (hittest probe sul docker-dev, viewport 1440x900):
iana-write-once perde kt; typed-errors perde kt; mfa-delete-hook perde kt; events-config perde
cs/rs/go/java/kt (5 opzioni su 7 invisibili). Meccanismo misurato: il listbox è absolute/z-50 ma
ha DUE antenati overflow:hidden — .polyglot-single (componente) e il frame overflow-hidden
rounded-2xl nei file astro. z-index è irrilevante contro il clipping: è geometricamente impossibile.
Fix: portale a document.body con position:fixed ricalcolata su scroll/resize.

**Doc-link inventati — VERIFICATI live con curl su docs.primebrick.dev**: 12 path su 15 sono 404.
Esistono davvero solo /backend/dev/entities-crud, /dal/dev/entities, /sdk/dev/sse-standard.
Sitemap reale scaricata (211 route) + probe contenuto sulle pagine candidate. Mappatura corretta
verificata-per-contenuto: caching→/sdk/dev/cache-layer (contiene @Cached), cascade→/dal/dev/api-reference
(depends/cascade), entity-fe→/frontend/dev/entity-metadata (entity-driven FE), errors→/sdk/dev/api-reference
(ValidationError), iana→/frontend/dev/entity-metadata (record_iana_field), mfa→/backend/guide/security-and-mfa
(step-up esatto), openapi→/sdk/dev/openapi-generation, ref+relatability→/dal/dev/entities
(ForeignKey/relation), zero-gen→/sdk/dev/api-reference (makeServiceRoutes).
ZERO COPERTURA DOCUMENTALE ovunque per: writeMode, FieldSecured, entity events, S3 storage —
i 4 blocchi writemode/data-protection/events/s3 non hanno NESSUNA pagina reale che copra il tema:
chrome senza href (mai un link finto o fuorviante) — decisione utente pending su generazione docs.

**Commenti rumore**: la specie winNote/declNote — meta-commenti iniettati che ripetono l'ovvio —
eliminati da tutti i pannelli codice; il codice parla da sé, l'effetto è nel diagramma sotto.

### S.2 Wave plan
1. Spec RED: e2e hit-test visibilità opzioni su TUTTI i 17 blocchi; statica con fixture dei path
   docs verificati (provenance: sitemap+probe 2026-12-22); statica no-commenti-meta nei pre.
2. Implementazione: portale dropdown; remap chrome + DocChrome href opzionale; strip commenti.
3. GREEN entrambe le spec + prova del 9 visuale.
4. Baseline diff-read + regen deliberata (testo chrome e commenti cambiano in SSR).
5. Gate completo, ledger, commit.


### S.3 CHIUSURA 2026-12-22 — i tre contratti verdi end-to-end

**RED dimostrati in sessione prima di implementare**: e2e hit-test falliva su iana (kt clippata);
statica falliva sul contratto path-verificati (12 chrome inventati in uso) e sul contratto
no-meta-commentary. Nota tooling: la regex `\b` scritta via heredoc si corrompe in backspace
`\x08` — due punti della spec riparati (linee 337 e ~315), verifica byte-level aggiunta.

**Implementazione**:
1. Portale dropdown in PolyglotCodeTabs.svelte: listbox teleportato a document.body con
   position:fixed ricalcolata su scroll/resize; style consolidato in un unico attributo derivato.
   Locator e2e aggiornati al nuovo DOM (listbox fuori dal root del blocco).
2. Chrome remap ai 10 path verificati-per-contenuto; chrome ELIMINATO del tutto dai 4 blocchi
   senza copertura documentale reale (writemode/data-protection/events/s3) + dalla effect-window
   openapi: dove non esiste riferimento reale non esiste la barra finta (decisione più forte del
   "chrome senza href" del piano — la barra browser senza destinazione reale è decorazione
   ingannevole, non neutra).
3. Strip commenti rumore winNote/declNote dai pre di TUTTI i blocchi (zero-gen, entity-fe,
   openapi, behaviors, caching, ref, s3, sse, writemode) — incluse le varianti inline trailing
   e le copy-key residue.

**Verifiche**: statica 13/13 (era 11 — +2 contratti nuovi); e2e 15/15 (hit-test portal verde su
tutti i 17 blocchi); astro check 0 errori. Prova del 9 visuale: events-config (caso peggiore,
5 opzioni prima invisibili) mostra tutte e 7 le lingue fluttuanti sopra il diagramma; writemode
senza chrome; mfa con /backend/guide/security-and-mfa. Baseline+inventory rigenerate dopo
diff-read multiset: +9 path reali / -35 inventati+commenti (en), zero deriva fuori dalla pagina.
Gate ermetico SPECS_FORCE_EPHEMERAL=1 pnpm run build: 0 errori, 1220 passed / 8 skipped
(1218+2 coerente), orphan check OK.

**APERTO — decisione utente pending**: i 4 blocchi senza copertura documentale reale
(writeMode, FieldSecured/data-protection, entity events, S3 storage) aspettano che la
documentazione venga generata/estesa su docs.primebrick.dev; a quel punto il chrome va
riaggiunto con path verificato.

## Parte T — Numeri di riga + formattazione python (segnalazione utente 2026-12-23)

Verbatim utente: «puoi rimettere i numeri di riga ??» + «guarda la formattazione di questo
snippet, righe vuote, mal formattate !» — screenshot pannello python entity-fe.

### T.1 Doc receipts / evidenze empiriche raccolte in sessione

**Numeri di riga — archeologia git onesta**: NON sono mai esistiti nei pannelli proof — né al
merge-base pre-polyglot (16778ab, zero marker), né in develop oggi. Esistono SOLO in
mfa-stepup-proof.astro dove sono citazione verbatim del file reale (organizations.router.ts:99,
struttura flex data-ln 67..101). La richiesta utente è quindi un'AGGIUNTA uniforme, non un
ripristino — ma il desiderio è chiaro: gutter numerato in tutti i pannelli codice.

**Formattazione python — misure reali** (browser docker-dev, viewport 1440):
pre inner width 416.8px, char width 6.048px (11px monospace) → 68 chars/line senza gutter,
~62 con gutter 34px. Inventario righe oltre 60 chars: 31 totali di cui le peggiori nei pannelli
python che ho scritto io: iana py 114 e 94, entity-fe py 94/85/72, zero-gen py 81. Con
overflow-wrap:anywhere + nessun hanging indent, il wrap cade a colonna 0 → il disastro ragged
dello screenshot. Blank lines dentro il corpo classe python (entity-fe divs 4/7/9, iana analogo):
non idiomatiche — nel pannello TS i campi sono contigui, in python idem — errore mio nella
scrittura del mirror.

**Architettura CSS attuale** (PolyglotCodeTabs.svelte:394-414): pre/div pre-wrap !important +
overflow-wrap anywhere; pre:has(>div) white-space normal (condensazione). Fix design: gutter via
CSS counters — pre:has(>div) counter-reset; ogni div:not([data-ln]) padding-left 34px + position
relative + ::before absolute col counter — niente flex, niente trasformazione markup: il padding
stesso è l'hanging indent (i wrap continuano allineati al codice, mai a colonna 0). mfa escluso
via :not([data-ln]) — i suoi numeri verbatim restano. Hero plain-text non ha div → non numerato.

### T.2 Wave plan
1. Spec RED: e2e gutter sequenziale visibile/non-selezionabile/no-doppio-mfa + python classi
   contigue + zero wrap nei pannelli py; statica budget ≤64 chars py + no-blank-in-class.
2. Implementazione: CSS counters nel componente; riformattazione python entity-fe/iana/zero-gen/
   openapi (blank removal + continuazioni pitoniche ≤60); eventuali ritocchi peggiori altri.
3. GREEN + prova del 9 visuale. 4. Baseline diff-read + regen. 5. Gate, ledger, commit.

### T.3 RED dimostrato (2026-12-23, entrambe le spec in sessione)
Statica: 4/4 fallimenti esatti — entity-fe/iana blank-in-class, zero-gen 81chars, openapi 69chars.
E2e: gutter content "none" (nessun numero esistente), entity-fe 3 blank in class body.
Nota tooling: getComputedStyle(::before).content NON valuta i counter CSS — la valutazione è
paint-time per spec; il contratto automatizzato asserisce meccanismo+geometria+non-selezione,
la resa dei digit è coperta dalla prova del 9 visuale.

### T.4 CHIUSURA 2026-12-23 — numeri di riga + formattazione python verdi end-to-end

**Implementazione**:
1. Gutter numerato via CSS counters in PolyglotCodeTabs.svelte — counter-reset sul pre,
   counter-increment per div, ::before absolute nel padding riservato 34px. Zero trasformazione
   di markup: il padding stesso è l'hanging indent — ogni wrap continua al margine del codice,
   mai a colonna 0. Esclusione per-pre dei pannelli verbatim (data-ln, mfa): i numeri veri di
   file restano la loro prova. Hero plain-text senza div mai numerato. user-select:none.
2. Riformattazione black-style dei 4 pannelli python (entity-fe, iana, zero-gen, openapi):
   blank non idiomatici rimossi dal corpo classe, continuazioni pitoniche ≤58 chars decodificati,
   token contigui della spec preservati (EntityRouteDecl(/EntityPermissions(/ServiceRoutesInput().
   Commenti iana mantenuti verbatim — documentano semantica reale, non sono meta-rumore.

**Verifiche**: statica 17/17 (+4 contratti budget/blank), e2e 17/17 (1 flake navigazione noto
rieseguito verde in isolamento 2.3s), prova del 9 visuale doppia densità: gutter 1-14 python,
zero-gen TS numerato, mfa verbatim intatto senza doppia numerazione. Baseline devc en+it
INVARIATE (+0/-0 — i numeri sono CSS-generated, i pannelli py fuori dalla SSR default).
Gate ermetico: 0 errori, 1224 passed/8 skipped, orphan OK.

**Nota onesta per l'utente**: i numeri di riga non erano mai esistiti nei pannelli proof
(archeologia git: merge-base 16778ab e develop puliti) — la richiesta è stata implementata
come aggiunta uniforme, non ripristino.

## Parte U — NIENTE COMMENTI NEL CODICE, senza eccezioni (segnalazione utente 2026-12-23, verbatim dura)

Verbatim utente: «MA DIO CANE HO DETTO NIENTE COMMENTI NEL CODICE» — citando i commenti iana
che avevo CONSapevolmente tenuto (# onboarding instant…) più altri mai rimossi
(# l'unico gesto che resta, # ← internal_code: machine key, # handling trasporto e dialogo).
Doppio errore mio: (1) ho applicato giudizio proprio ("commenti sostanziali") sopra una
direttiva assoluta — violazione di protocollo; (2) la ripulitura winNote era incompleta:
inventario esteso rivela la stessa specie sotto chiavi diverse.

### U.1 Inventario empirico completo (scan su tutti i pre, tutti i file dev)
- iana-proof py: 4 righe commento hardcoded (# onboarding instant / # pair with / # in the
  creator / # IANA zone id) — tenute per mio errore di giudizio.
- errors-proof: noteEmit/noteCode/noteRest nello slot ts + pyNoteEmit/pyNoteCode/pyNoteRest
  nello slot py — chiavi copy LOCALIZZATE di meta-commento, specie winNote con altro nome.
- cascade-proof: noteDecl dentro pre. relatability-proof: noteLazy/notePhys/noteSql dentro pre.
- openapi effect-window: ## markdown headers + yaml ellipsis — rendering dell'ARTEFATTO
  documentale generato, non codice authored: fuori scope della direttiva (non sono commenti
  in codice, sono il documento stesso).

### U.2 Contratto: zero commenti dentro gli slot linguaggio — specie full-line e trailing,
sia # (py) sia // (c-style), sia chiavi copy *note*/pyNote* iniettate. Statico, meccanico,
tutti i file dev, tutti gli slot. Le chiavi copy morte vengono rimosse col loro uso.

### U.3 CHIUSURA 2026-12-23 — zero commenti assoluto, verde end-to-end

**RED dimostrato**: 6 file rossi sul contratto rafforzato — relatability (noteLazy/notePhys/
noteSql), cascade (noteDecl), iana (4 hardcoded), sse (pyWinNoteB bare), errors (note/pyNote×3),
s3 (pyWinNoteA/B). La specie era sfuggita al primo strip perché le chiavi si chiamavano noteX/
pyNoteX/pyWinNoteX/declNoteX invece di winNoteX — la lezione: mai pattern-match sul nome,
inventario meccanico completo prima.

**Implementazione**: strip di tutti gli usi (standalone+trailing), rimozione delle 4 righe iana,
cleanup usage-aware delle chiavi morte (verifica riferimenti in TUTTO il file), rimozione della
macchina di derivazione frontmatter (pyComment/pyNote*/pyWinNote*/pyDeclNote*).
**Errore intermedio commesso e corretto in sessione**: il primo cleanup contava solo i riferimenti
markup `{copy.x}` e non quelli frontmatter `copy.x` nudi — risultato: span orfano in sse (pagina 500)
e undefined.replace in workerd. Corretto con verifica inversa (ogni chiave referenziata deve essere
definita: 0 rotti) + bilanciamento span meccanico. Le chiavi dei diagrammi di flusso (srcNote/
midNote — etichette legittime dei nodi, NON commenti in codice) sono state preservate.

**Verifiche**: statica 33/33 (+16 contratti zero-comment meccanici su tutti i file×slot: full-line
e trailing, # e //, hardcoded e iniettati); e2e 17/17; astro check 0 errori. Prova del 9 visuale:
errors TS e iana python completamente puliti, numeri di riga intatti. Baseline+inventory diff-read:
+0/−7 per lingua — esattamente i commenti rimossi, zero altra deriva. Gate ermetico: 0 errori,
1240 passed/8 skipped, orphan OK. Flake investors-download 500 nel primo gate: 6/6 in isolamento,
degrado noto sotto carico parallelo.

## V — syntax-coloring consistency of constructor calls (2026-12-24)

Receipts (doc:line evidence gathered before acting):
- User screenshot shows a STALE render: visible `ai_chat(cls)`, `/actions/ai_chat` and
  comment remnants — the current file has `ai_chat(ctx)`, `/api/v1/actions/ai-chat`,
  zero comments (sse-proof.astro py slot post-U). Staleness is a browser-cache fact,
  communicated to user; not a code defect.
- `primebrick-v3-sdk-py/src/primebrick_sdk/rpc_router.py:188` — `streaming` kwarg real;
  `:199-200` validation against `RPC_STREAMING_KINDS = ("sse",)` (`:77`); `:504` `ctx["sse"]`
  real via `_LazySse`; `sse_writer.py:24` `SseWriter` real. Python SSE panel is truthful.
- Canonical constructor-call treatment: zero-gen-proof.astro TS `extends` line —
  `Deletable(`/`Auditable(` wrapped in `text-amber-300`, innermost `EntityBase` plain;
  py typed composition `EntityRouteDecl(`/`EntityPermissions(`/`ServiceRoutesInput(`/
  `make_service_routes` amber-300. Census across all proof files: `Auditable`/`Deletable`/
  `Clonable` amber-300 in 10 spanned occurrences (behaviors/caching/openapi/zero-gen).
- DEFECT INVENTORY (scan: capitalized-identifier followed by `(` outside any span):
  1. entity-fe-proof.astro TS — `extends Clonable(Deletable(Auditable(EntityBase)))` uncolored
  2. ref-proof.astro TS — `extends Deletable(Auditable(EntityBase))` uncolored
  3. sse-proof.astro py — `route = RpcRoute(` uncolored
  4. zero-gen-proof.astro py — `service=CustomersService()` uncolored
  5. s3-proof.astro py — `config=Config(s3=…)` uncolored
- Python class-base lists (`class CustomerEntity(Auditable, Deletable):`) uniformly plain
  across ALL panels — consistent species (type references, not calls) — untouched.
- EntityBase innermost argument plain in canonical too — stays plain.

Contract: constructor/mixin CALL tokens (`RpcRoute`, `CustomersService`, `Config`,
`Clonable`, `Deletable`, `Auditable` when immediately followed by `(`) MUST be wrapped
in `<span class="text-amber-300">Name</span>(` in every code slot.

### V — closure ledger (2026-12-24)
- RED demonstrated before implementation: exactly the 5 inventoried files failing
  (zero-gen/entity-fe/ref/sse/s3), 11 sibling files green — no collateral species.
- Implementation: 5 surgical span wraps, zero text change (pure color markup):
  sse py `RpcRoute(`, zero-gen py `CustomersService(`, s3 py `Config(`,
  entity-fe/ref TS extends-line mixin chains `Clonable/Deletable/Auditable` —
  innermost `EntityBase` stays plain per canonical zero-gen treatment.
- GREEN: static spec constructor contract 16/16; full static file 49/49;
  browser e2e 17/17.
- Prova del 9: sse python panel — `RpcRoute` measured `oklch(0.879 0.169 91.605)`
  (amber-300), violet keywords, emerald strings, zero comments, gutter intact —
  visual screenshot matches the canonical scheme.
- Cross-language truthfulness re-verified in passing: python `streaming="sse"`
  is real sdk-py surface (rpc_router.py:188/:77/:504, sse_writer.py:24).
- User staleness note: their screenshot showed pre-strip render (`cls`, old path,
  comment remnants) — browser cache fact, hard-reload advice given in chat.
- Gate (pnpm run build: check+static+build): 0 errors, 1256 passed / 8 skipped
  (+16 = the new constructor-coloring contract tests), build complete.
- Baselines + inventory regenerated; proof of purity: concatenated visible text
  byte-identical in en/it (1541→1549 fragments — fragmentation at span boundaries
  only, zero text change). Same proof for inventory en.json developer route.
- Working-tree archaeology: behaviors/caching/events/writemode carried uncommitted
  dead-key removals (winNote/wireNote/jhNote definitions) from the zero-comments
  session — verified dead at HEAD (zero markup references), included in this commit
  as completion of the U closure, zero behavioral effect.

## W — s3 block: vendor SDK death, coming-soon-everywhere (2026-12-24)

Receipts (doc:line evidence gathered before acting):
- User directive verbatim 2026-12-24: «S3 è tutto sbagliato, deve essere SDK via
  o niente!» — consumption must be via the Primebrick SDK or not shown at all.
- User decision (ask_user_question, same day): "Coming soon ovunque" — the block
  stays, all 7 languages become coming soon, copy rewritten honest (capability
  exists in platform; consumer SDK surface not yet available; vendor framing dead).
- NO consumer storage surface exists in any Primebrick SDK — recursive grep over
  `primebrick-v3-sdk/src/` (storageClient|uploadTicket|downloadTicket|presigned|
  putObject|getObject = zero hits) and `primebrick-v3-sdk-py/src/` (only export
  helpers, unrelated). TS included — the current ts slot is vendor `@aws-sdk/client-s3`.
- `arch-object-storage.md:207` — consumer lane (B = USER_LOCKED/E2E consumer)
  explicitly deferred future work: the consumer surface is genuinely not built.
- `arch-object-storage.md:168` — ticket byte-path is session-bound for the
  platform frontend, never a consumer SDK surface.
- The vendor path itself is real architecture (SigV4 verifier, scan gate —
  arch-object-storage.md:75-78) but the product doctrine rejects presenting it
  as the developer story. Honest copy therefore sells only consumption-agnostic
  platform capabilities: scan gate, bytes-never-in-PG, namespace governance,
  private-by-design, included explorer (avalon files entity — browse/upload/
  download/delete owner-scoped, service-routes.ts:33-39).
- s3-proof.astro anatomy: 7 vendor slots lines 194-355 (all die); explorer mock
  lines 357-416 (honest platform capability — stays and becomes the protagonist);
  copy vendor-framed in all 6 languages (titlePost "l'API che conosci già",
  mono "AWS™ SDK", bullet 1 "standard AWS SDK" — all die).

### W — closure ledger (2026-12-24)
- Spec RED demonstrated before implementation: vendor-free contract failed exactly
  on the 7 still-present slots; then implementation.
- Spec surgery beyond the new contract: SSR loop carve-out (s3 renders coming-soon,
  zero panels), census rewritten to the honest post-vendor truth (ts 16/1, py 8/9,
  cs/rs/go/java/kt 0/17 — java/kotlin lose their only real panel), provenance
  fixture flipped to all-coming_soon, java/kt perimeter test deleted, winNote and
  zero-comments slots>0 carve-outs for the zero-slot block, e2e language-swap moved
  to sse-route ts↔py, e2e blank-line measurement repointed to iana-write-once,
  line-number loop carves out s3-client.
- Implementation: all 7 vendor slots deleted; copy rewritten in 6 languages —
  title de-vendorized («dentro la piattaforma»), paragraph honest about the
  boundary (explorer today, SDK consumption not yet available), bullets reduced
  to consumption-agnostic platform truths (explorer included / scan gate /
  bytes-never-in-PG / namespace boundary folding the write-only credential truth /
  private by design); vendor bullet and multipart bullet dead; chips reframed
  («il consumo via SDK — in arrivo» / «l'explorer è già incluso»); explorer mock
  stays as the honest capability protagonist. Dead `it` variable cleaned.
- GREEN: static 49/49, e2e 17/17 (3 first-run failures all diagnosed as
  stale contract assumptions, fixed at the contract level, never at the impl).
- Prova del 9: it screenshot — coming-soon window per TypeScript («Primebrick per
  TypeScript è in arrivo»), honest title/paragraph/bullets, explorer mock below.
- Baseline diff-read: −46/+12 fragments per language; every removed fragment
  accounted (vendor code tokens, old chip labels), only addition outside the s3
  markers is «Coming soon» — the new state itself. Zero out-of-block drift.

## X — release 3.20.0 — "release di tutto e abbiamo finito" (2026-12-24)

Receipts:
- User directive verbatim: «release di tutto e abbiamo finito» — full GitFlow
  release of the finished work. AGENTS.md deployment flow: feature → develop
  (--no-ff) → release/X.Y.Z → main+tag → Cloudflare auto-deploys production.
- Release contents: feature/polyglot-code-tabs (14 commits — the whole lane)
  + develop already carrying the docker-dev lane merge (4 commits over main).
  EXCLUDED: feature/compliance-pages — self-described «pilot page scaffolding
  iteration 1», evidently not release-ready; reported to user in chat.
- gitflow.ts finish mechanics read at tools/gitflow.ts:104-180 — idempotent
  sequence: merge --no-ff into base, release tags+push main --tags (→ deploy),
  back-merge into develop, branch deletion local+remote. Version enforcement:
  release/X.Y.Z requires package.json at X.Y.Z at branch tip.
- Version decision: latest tag 3.19.0 = current package.json — feature content
  (polyglot lane + infra lane) is minor-level → release/3.20.0.

### X.1 — release 3.20.0 executed (2026-12-24)

- `gitflow finish feature/polyglot-code-tabs` → merged --no-ff into develop,
  pushed, branch deleted local+remote. Merge commit a7ba78d.
- Full gate on develop BEFORE the release: astro check 0 errors,
  static 43/44 files 1256 passed / 8 skipped, build Complete.
- `release/3.20.0` created from develop, package.json bumped 3.19.0→3.20.0,
  pushed; `gitflow finish release/3.20.0` → merged into main, tag 3.20.0,
  pushed main --tags (Cloudflare production auto-deploy triggered),
  back-merged into develop, release branch deleted local+remote. Audit clean.
- compliance-pages explicitly NOT in the release — pilot scaffolding,
  other lane, reported to user in chat.

### X.2 — production verification 3.20.0 (2026-12-24)

- Tag 3.20.0 == main tip on origin (1df7703). Cloudflare auto-deploy completed
  in ~6 minutes from the main push.
- Production proof (https://primebrick.dev/it/use-cases/developer/):
  plline counter present in deployed CSS asset (line-number gutter live);
  ZERO vendor references (aws-sdk/boto3/Amazon.S3 all gone — were 1+ before);
  new de-vendorized IT copy live («governi dall'explorer»). OLD version had
  vendor panels — confirms the deploy flipped.

### X.3 — anomaly resolved: compliance lane WAS complete and shipped in 3.20.0 (2026-12-24)

User correction: «indaga meglio sulla compliance, per me è chiusa !?!?» —
my release-time judgment («pilot scaffolding, not release-ready») was WRONG.
Evidence:
- The compliance family landed in develop via direct commits (225f24c IA,
  79d9257 7 sector pages, 973d232 family stamp P29) — NOT via the feature
  branch. Branch `feature/compliance-pages` tip is only 3b9be25 = the
  disposable preview scaffolding (/preview/, never linked, noindex by design).
- develop carries the full final state: src/pages/[lang]/compliance/ with
  7 sector pages + elevated overview, src/i18n/compliance/* copy,
  specs/compliance-ia.spec.ts, four-pillars-proof.astro (P29).
- Production proof post-3.20.0: /it/compliance/, /it/compliance/privacy/,
  /it/compliance/accessibility/ all 200; P29 closing copy «Le certificazioni
  non si vendono» live; disposable preview correctly 404.
- Verdict: compliance work WAS in the 3.20.0 release all along — the release
  contents report to the user understated it. Orphan branch cleanup proposed.

### X.4 — orphan branch cleanup, user ratified «elimina» (2026-12-24)

Receipts:
- user verbatim: «elimina» — explicit confirmation for THIS specific destructive
  operation (proposed in chat X.3 report: delete feature/compliance-pages
  local+remote, nothing lost).
- safety verification BEFORE any destructive step: worktree
  primebrick-v3-website-compliance git status CLEAN (zero uncommitted work);
  zero unpushed commits (origin/feature/compliance-pages..feature/compliance-pages
  empty); local tip == remote tip == 3b9be25 — the commit is ONLY the disposable
  preview scaffolding (never linked, noindex, designed throwaway); the real lane
  work is all in develop/main via direct commits — verified in X.3.
- no docker container mounts the worktree path (docker inspect scan: no match).
- spec RED/GREEN not applicable: no implementation code — git cleanup whose
  end-user observable is «branch and worktree gone, audit clean, nothing else
  moved»; verified post-operation mechanically.

### X.5 — cleanup executed (2026-12-24)

- worktree removed; one Windows anomaly: `git worktree remove` unregistered the
  worktree but failed deleting the tree («Filename too long» — node_modules
  deep paths); residue removed with `rm -rf` — safe because the worktree was
  verified CLEAN before (zero uncommitted work) and the content was only the
  disposable preview checkout.
- branch feature/compliance-pages deleted LOCAL + REMOTE.
- post-operation verification: `git branch -a` shows only develop+main (local
  and remote); `git worktree list` shows only the main repo; ls-remote zero
  compliance refs; directory absent from disk; gitflow audit ✓ clean —
  «develop + main (+ at most one open work branch)».
- the deleted tip commit 3b9be25 remains in git object store until GC —
  disposable by design, zero value lost; the real lane work lives in
  develop/main via direct commits (X.3).
