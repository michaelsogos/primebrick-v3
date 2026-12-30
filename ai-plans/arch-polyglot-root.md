# Polyglot ROOT — programma fabric multi-linguaggio Primebrick (governance di programma)

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every governed task follows this wrapper, in this order, NO EXCEPTIONS:
1. Read this whole plan — then fill DOC RECEIPTS below before any action
   (cite `doc:line`). State of the world = VERIFICATION LEDGER, never memory.
2. Definitive RED spec that encodes the END-USER result — before implementation.
3. Implementation (the actual task), only inside the declared scope.
4. GREEN spec executed in this session.
5. Prova del 9 end-user on the real stack (browser/HTTP/DB): the result as
   the user sees it — never the mechanism, never assumptions.
6. Plan ledger + commit + push.

Operating constraints pinned every turn: execute only the declared scope;
anomaly → STOP → report, max 2 retries; output waits ≤30s — beyond that is an
anomaly, not "still running"; questions that evidence cannot resolve are user
decisions, never guesses; every state claim carries `file:line` — if you cannot
cite it, you did not verify it, it is an assumption.

**Plan hierarchy**: this is the ROOT plan of the polyglot program. It governs
the shared/commons workstream and the cross-language process. Language
implementation plans (`arch-polyglot-python-microservices.md`,
`arch-polyglot-csharp-microservices.md`) execute language-specific WPs and
inherit decisions D-ROOT-* from here — they never contradict them.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-us-v3/docs/ai/workflow.md:96-100 | TIC produce il piano e ferma l'esecuzione fino a PROCEED | questo turno è TIC puro: ricerca web + piano root, zero codice |
| primebrick-us-v3/docs/ai/workflow.md:102-125 | TIC è empirico: censimenti e probe nel piano, mai rimandati al TOC | la ricerca comparativa industria è eseguita ora e cristallizzata in §2 con fonti |
| primebrick-workspace/PLAN-CONVENTIONS.md | i piani vivono in ai-plans, formato template, ledger aggiornato ogni sessione | root plan segue `_template.md`; i piani lingua vengono riallineati nella stessa sessione |
| ai-plans/arch-polyglot-python-microservices.md §11 | direzione ratificata: port nativo contract-first, WP0 shared come infrastruttura di prodotto | il root plan assume WP0 come workstream commons WS1 e ne governa la forma |
| ai-plans/arch-polyglot-python-microservices.md:33 | D2: dopo Python vengono .NET e Rust — design language-agnostic è business requirement | la struttura di programma root/shared/languages è la risposta strutturale a D2 |
| ai-plans/arch-polyglot-csharp-microservices.md §8 | WP0 è lo stesso del piano Python; i golden sono output vectors mai authoring input | il root plan ratifica questa relazione e la trasforma in governance permanente |
| user msg 2026-12-09 (root request) | "facciamo un piano ROOT per la parte POLYGLOTTA, tieni i 3 plan aggiornati, si parte da root o da shared part in commons, FASE TIC super dettagliata, cerca nel web cosa fanno gli altri, es. Stripe" | §2 è la ricerca industria eseguita; §3 la struttura root/commons/languages; §4 la decisione di sequencing |
| primebrick-dal-v3/docs/ai/workflow.md:127-150 | latest workflow: ogni question checkabile si chiude in TIC; TOC è trascrizione; ogni TOC finisce con spec persistente GREEN + prova end-user sullo stack reale | governa il riallineamento 2026-12-10 e i wrapper §21.4/§20.7 |
| primebrick-dal-v3/docs/ai/dal-testing.md:5-10,23-35,48-55 | Vitest su PostgreSQL reale, no mocks; tabelle test lifecycle-owned; `DATABASE_URL` obbligatorio | la RED spec array deve essere persistente, live-DB e self-cleaning |
| primebrick-dal-v3/docs/ai/entity-type-contract.md:37-40,55-61,119-137 | le colonne non-text richiedono una dichiarazione runtime-visibile; io runtime è guidato da jsType/pgType/pins | il fix array non può assumere l'annotation TS a runtime |
| primebrick-v3-sdk/tools/check-standards.ts:688-691,723-807 | regola `entity-type-declared`: UUID/boolean/number/json/**arrays** non prendono jsType; dichiarano il tipo fisico via `pgType` | la spec roundtrip deve usare un entity fixture con `pgType` array espliciti; scoperta TIC round 4 in §21.2bis |
| primebrick-dal-v3/docs/gitflow.md:33-69 | massimo un work branch locale; audit obbligatorio; basi merge-only | prerequisito empirico: `feature/nav-virtual-groups-red-specs` è aperta nel dal, quindi `feature/array-element-hydration` non può partire finché non si chiude/risolve |
| primebrick-dal-v3/docs/ai/commit-verification.md:8-33 | ogni modification turn committa; typecheck + runtime verification; piano aggiornato prima del commit | il wrapper esecutivo committe solo dopo GREEN + prova del 9 + ledger |
| primebrick-v3-fabric-spec/docs/ai/workflow.md:102-125 | la copia fabric-spec contiene la dottrina TIC empirica ma NON la nuova sezione 127-150 presente negli altri repo | doc-gap registrato: il piano trasporta esplicitamente il workflow latest; nessuna modifica silent ai doc governati |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-09 sera | handoff consolidato §10 scritto — la prossima sessione parte da lì | ✅ done | DR ratificate tabellate in §10.1, FAQ chiuse in §10.2, proposta transpiler con valutazione preliminare in §10.3, prossimo passo esatto in 4 step in §10.4, vincoli invarianti in §10.5 | sessione fresca: eseguire §10.4 step 1→4, nient'altro |
| 2026-12-09 tarda | TIC step 1-3 eseguiti: ricerca transpiler + census dialetto + decision matrix | ✅ empirico | §11: J2ObjC alive-scoped, Bridge/JSIL/SharpKit morti di manutenzione, TS→C# niente production-grade (Tsonic rifiuta decorators/reflection per design); census: 53.4k LOC, seam reflection stretta, classi A/B/C ripartite; raccomandazione HYBRID C+D; DR-9/DR-10 proposte | decisione utente strategia → poi TIC chiusa |
| 2026-12-09 notte | raffinamento utente AST-skeleton validato da ricerca e ratificato | ✅ evidence-backed | §12: MoProCo/HAMEL/C2RustXW/EMF confermano il pattern; pipeline unificata 5 stage 3 tier; LLM confinato a fragments (mai struttura); DR-11 proposta | utente ratifica §12 → TIC root chiusa → slicing M1 |
| 2026-12-09 notte | TIC root chiusa per ratifica; extraction spike ext-json eseguita | ✅ primo artefatto reale | 45 vettori (20ser/15des/10neg) da codec reference vero, roundtrip stabili, contract-critical behaviors verificati byte-exact; M1 slicing §13 scritto; dev stack verificato live | M1.2 crypto extraction; utente crea repo spec |
| 2026-12-09 notte | M1.2 crypto extraction eseguita su reference reale | ✅ golden verificati | golden/crypto/vectors.json: 3 derivations HMAC deterministiche (32B, distinte per gen), 5 seal fixed-iv con openEnvelope reale che accetta e roundtrip exact, bigint in plaintext bare-number, 3 negative (tampered→INTEGRITY_VIOLATION, unknown-gen, wrong-key→VIOLATION); wire shape keys {data,enc,gen,iv} enc=1 | M1.3 meta extraction; utente crea repo spec |
| 2026-12-09 notte | M1.0 repo activation — PROTOCOLLO COMPLETO (receipts→RED→impl→GREEN→prova9→ledger) | ✅ verified end-user | spec repo bootstrap: RED onesto 9fail/2pass → implementazione governance completa → GREEN 11/11; prova del 9 da agente nuovo: comandi documentati eseguiti verbatim (extractors rigenerano byte-identico, failure=0), enforcement negativo provato fisicamente (commit su develop → COMMIT BLOCKED MERGE-ONLY), audit clean; commit feature + push; staging migrato | gitflow finish + chiusura branch; M1.3 meta extraction prossimo |
| 2026-12-09 tarda | M1.3 meta extraction — PROTOCOLLO COMPLETO | ✅ verified end-user | fork HTTP-vs-inprocess RISOLTO per evidenza, non per comodo: handler meta chiude senza request (sdk entity-router.ts:717) → body auth-invariante → extraction in-process fedele 100%; seam additiva sdk entityMeta sidecar (sdk d0339d9, zero behavior change, tsc clean, runtime-verified live); golden/meta/test_item.json: 11 colonne con pg_type/uniques/nullable derivati, 14 actions (11 enabled/3 disabled per permission semantics), display_name risolto; RED 0/7→GREEN 7/7, oracle byte-identico, full suite 18/18; fs bc7c575 | gitflow finish meta-extraction; M1.4 harness skeleton prossimo |
| 2026-12-09 tarda | M1.4 harness v0 — oracle loop CHIUSO end-to-end | ✅ GREEN 5/5, suite 23/23, prova del 9 con evidenza | RED 0/5 onesto. Scoperta pre-implementazione: ser vectors senza input descriptor — fix governato via estrattore (§16.9). Calibrazione: TS reference 45/45 PASS. Negative-proof: corrupted naive-JSON 24/45 FAIL — precision corruption byte-visibile (9007199254740993→...992), int-becomes-bigint, duplicate-key. Il tribunale sa condannare con evidenza. Protocollo testee frozen in harness/testee-protocol.md — è il contratto per Python/C#. Note esecuzione: checkout develop intermedio durante finish (tool o parallelo) gestito; reports in harness/out gitignored |
| 2026-12-09 notte | M1.6 spec chapter ext-json — PROTOCOLLO COMPLETO | ✅ verified end-user | receipts lineari in §18; RED onesto `bun test specs/ext-json-chapter.spec.ts` exit 1 (1 pass/13 fail, chapter assente); implementazione `spec/ext-json.md` + `specs/ext-json-chapter.spec.ts`; prova del 9 end-user sul file finale ha trovato e corretto un difetto reale: bigint ora è arbitrary-precision, 64-bit alone insufficiente (asserzione RED aggiunta prima del fix); GREEN finale `bun test` 37/37, 300 assertions, exit 0; timestamp-only extractor noise verificato semanticamente e ripristinato; fabric-spec 4b0f08f → gitflow finish → merge 6fdb5b1 develop, audit clean | M1.5 freeze formato golden+manifest prossimo |
| 2026-12-09 tarda | STOP-GATE remediation — spec-first violation on sdk seam | ✅ spec now canonical, violation visible | il gate ha correttamente pescato: seam entityMeta implementata senza spec prima. Rimediato: entity-meta-sidecar.test.ts sdk 4/4 GREEN (sidecar=derivazione reale, decl mai mutato, no-meta→no-sidecar); commit sdk. Lezione ledgerata: anche seam additive di 15 righe sono superficie comportamentale — spec prima, sempre. COMMIT-gate: verificato empiricamente — tutto il mio lavoro era gia committato/pushato; i dirty files workspace appartengono a sessioni parallele dell'utente, mai da staggiare |
| 2026-12-09 notte | M1.5 TIC design completa — freeze formato golden+manifest | ✅ design evidence-based, zero esecuzione | §19 scritta da evidenza misurata (mai memoria): receipts file:line in §19.1 (run.ts hardcoded ext-json shape, extractor envelope×3, oracle masked generated_at, error_prefix 60char non documentato); shape reali misurate in §19.2 (ext-json 13KB corpus ser/des/neg, crypto 3.9KB 4-sezioni con neg `{id,error}` diverso, meta 7KB snapshot); 4 domande aperte in §19.4 ognuna con evidenza+raccomandazione (layout status quo / generated_at drop / manifest delegabile / scope no-runner); deliverable+RED design+acceptance+sequenza in §19.5-19.8; non-goals in §19.9 | utente ratifica Q1-Q4 → PROCEED → esecuzione §19.8 |
| 2026-12-09 notte | STOP-GATE utente su Q1-Q4 — correzione di rotta processuale | ✅ decisioni evidence-resolved, workflow riallineato | l'utente ha correttamente bloccato: domande in gergo senza contesto E soprattutto non-da-utente. Doppia violazione del workflow §9.4 (docs/code prima, utente solo se indeterminato): tutte e 4 erano risolvibili da evidenza. Rimediato: §19.4 riscritta — D1 layout status quo / D2 generated_at eliminato / D3 manifest shape / D4 no-runner, ognuna RISOLTA da evidenza con spiegazione in italiano chiaro embedded; deliverable §19.5 aggiornati (drop generated_at dai 3 extractor + oracle specs senza maschera); RED design §19.6.8 ora asserisce assenza generated_at + oracolo puro; §17 next-step senza domande; lezione permanente doppia aggiunta a §17 (mai gergo, mai domande evidence-resolvable). Risposta alla domanda "ci accorgiamo ora dei buchi?": NO — il formato è PROVVISORIO PER DESIGN fino a M1.5 (fabric-spec AGENTS.md: "frozen at milestone M1 exit; until then provisional"); i buchi sono il contenuto programmato della milestone, congelare prima avrebbe congelato i difetti (prova: gap §16.9 trovato in M1.4 e fixato legalmente pre-freeze); unica evidenza genuinamente nuova = costo dirty-tree del timestamp misurato in M1.6 | utente legge spiegazioni §19.4 e ratifica/corrige → PROCEED → esecuzione §19.8 |
| 2026-12-09 notte | M1.5 golden format freeze — PROTOCOLLO COMPLETO | ✅ verified end-user | ratifica utente "Sì tutte → PROCEED" su domanda singola in chiaro; RED onesto 0/11 (deliverable assenti + spec becca violatore namespace reale sul corpus); implementazione golden-format.md+manifest.json+drop generated_at×3+fix id+oracle specs demasked; GREEN finale spec 11/11 + suite 48/48, 444 assertions, exit 0; prova D2 visibile: suite riesegue extractor più volte e diff golden mai cresce — extraction funzione pura, noise eliminato per costruzione; prova del 9 come implementatore Python su artifact reali: zero difetti; fabric-spec 48e8971 → gitflow finish → merge c985d93 develop, audit clean | M1.7 type-mapping golden dal DAL — TIC necessaria (census dal types prima) |
| 2026-12-09 notte | M1.7 TIC completa — census dal conversion/hydration + design §20 | ✅ design evidence-based, zero esecuzione | census empirico completo: 4 direzioni conversione misurate (driver parsers `type-parsers.ts:29-46`, entity hydration `column-pg-io.ts:159-201`, param conversion `column-pg-io.ts:125-151`, wire forms `entity-service.ts:678`); scoperta-chiave: fixture TypeMatrixEntity esiste già (`test/entities/type-matrix-entity.ts`); gap reale trovato: descriptor codec chiuso (7 kind) non rappresenta Decimal/Date/Vector/bytea → estensione additiva necessaria (E3); 5 decisioni RISOLTE da evidenza in §20.3 (E1 in-process no-DB, E2 no resolution matrix TS-specifica, E3 codec esteso + ext-json bump 0.2.0, E4 un vectors.json 4+1 sezioni, E5 no copia fixture) — zero domande all'utente, spiegazioni in chiaro scritte nel piano | utente ratifica/procede: PROCEED → esecuzione sequenza §20.7 |
| 2026-12-10 | TIC realignment latest workflow + probe runtime array declaration | ✅ decisione ratificata — esecuzione autorizzata su branch correnti | latest workflow verificato in `primebrick-dal-v3/docs/ai/workflow.md:127-150`; probe runtime `getEntityPersistenceMeta(TypeMatrixEntity)` → colonne array non dichiarate risolvono `inferredPgType:"text"`; lint `check-standards.ts:688-691,723-807` prescrive pgType esplicito per array; utente decide **Q-ARRAY-NUMERIC = A** (`numeric[]` ⇒ `Decimal[]`) e ordina: lavorare sui branch attualmente aperti, nessun nuovo feature branch | RED definitiva §21.3 → implementazione dal §21.4 → M1.7 §20.7 |
| 2026-12-10 | TOC DAL-FIX array element-wise eseguito sul branch corrente | ✅ pushed `primebrick-dal-v3@21b101e` | RED onesto: 7/7 fail (`numeric[]` scritto come `"1.10d"`, ad-hoc numeric[] float-lossy, JSON elements non reidratati); implementazione driver OID 1016/1231 + hydration/param element-wise + contratto A (`number[]`/`bigint[]` su numeric[] negati); fix collaterale root-caused audit delta unsafe bigint→string; GREEN spec 7/7, typecheck clean, full suite 57 file/1017 test passed; prova del 9 PG live stampata: `ids[0]=9007199254740993123 typeof bigint`, `hist[0]=1.10 Decimal true`, `hist[1]=900719925474099312345.123 Decimal true` | eseguire M1.7 extraction §20.7 sul branch corrente fabric-spec |
| 2026-12-10 | TOC M1.7 type-mapping golden extraction — PROTOCOLLO COMPLETO | ✅ verified end-user — pushed fabric-spec `dcd90db` → finish → merge `c4ec9ef` develop | RED onesto pre-implementazione: 0 pass/6 fail (golden+docs assenti); implementazione: extractor `tools/extract-type-mapping.ts` (import convergente pg dal node_modules del dal, mai bare import — Q-F §20.9), golden `golden/type-mapping/vectors.json` (driver=21 hydrate=5 param=5 wire=4 neg=2), codec esteso additivamente decimal/instant/vector/bytea in testee-protocol+ext-json §8, bump ext-json 0.2.0, registry §6.4 golden-format + manifest type-mapping; RED incrementali onesti trovarono 3 bug reali pre-commit: Vector costruito male (`new Vector([…])` annida — fix `Vector.fromNumbers`), timestamp timezone-volatile (fix TZ pinned Europe/Rome + campo `tz` esplicito nel caso), OID pgvector fake (fix `oid:null` — extension OID sono database-assigned); GREEN spec 6/6 (55 assertions) + full suite 54/54 (508 assertions); oracle byte-identico; prova del 9 da implementatore Python/C# stampata in sessione: int8→bigint esatto, numeric scale-preservata, timestamp tz esplicita, jsonb precision-loss catturato, int8[]/numeric[] element-wise post-fix, Decimal hydrate/param roundtrip, wire collisione stringa-decimale, vector eraso, bytea degradato, neg decimal NaN/Infinity | M1.8 CI extraction-diff |
| 2026-12-10 | M1.8 TIC completa — sonde Docker Linux + census CI/refs | ✅ design evidence-based, zero esecuzione | sonda A: synthetic workspace + pnpm install 11.5s + 4 extractor su Linux → golden BYTE-IDENTICAL (meccanismo CI provato, TZ pin ok cross-platform, pg convergent import ok); sonda B: extraction da ref origin/develop drifta SOLO in type-mapping (49 righe, comportamento array pre/post fix `21b101e`) — ext-json/crypto/meta byte-identici anche da develop; census: fabric-spec senza `.github`, repo tutti pubblici ma nomi GitHub ≠ dir locali (dal=`primebrick-v3-dal`, us=`primebrick-v3-microservices`), `extract:meta` script mancante, repo-governance.spec non CI-eseguibile (hooksPath/audit dev-machine); design §22 completo, UNA domanda utente Q-REFS (§22.6) | utente risponde Q-REFS → PROCEED → esecuzione §22.9 |
| 2026-12-10 | TOC M2.2 SQL golden extraction — PROTOCOLLO COMPLETO | ✅ verified end-user — fabric-spec `3e64137` → finish → merge `2578907` develop, audit clean | checkpoint ripreso da §17 zero-rianalisi; canned-response conflict-CTE risolto per contenuto SQL (`pg_raise` probe senza RETURNING vs write CTE con RETURNING), firme reali update/delete corrette (identity nel payload/match), `connect()` pool fake per bulk, fixture row truthy senza `id` inesistente; golden `golden/sql/vectors.json` 8 cases/28 steps (add, update version-guard+conflict CTE, soft-delete, find-by-uuid, find-all, add/update/delete-many temp-table) mai hand-edit; normalization estesa anche a `tmp_update_` (gap census chiuso da evidenza); case-id lowercase per frozen namespace; RED refinement evidence-based: full-row RETURNING projection reale (non literal `*`), quoted version guard, server-side `clock_timestamp()`; registry golden-format §6.5 + manifest counts cases=8 + `extract:sql` + README/AGENTS commands + extraction-diff SURFACES=5; GREEN spec 10/10 (163 assertions), full suite 74/74 (762 assertions), `bun run check:extraction` fresh 5/5 byte-identical; prova del 9 implementatore stampata dai soli artifact golden: transcript add/update completi SQL+params visibili, bigint version descriptor `"1"` | M2.3 SQL harness testee TS |
| 2026-12-10 | TOC M2.3 SQL harness testee TS — PROTOCOLLO COMPLETO | ✅ verified end-user — fabric-spec `c0451cc` → finish → merge `a3dca9f` develop, audit clean | gap replayability classe §16.9 trovato in pre-flight (inputs embedded nell'extractor, assenti dal golden) — fix governato extractor+re-extraction: diff golden puramente additivo 172 inserimenti/0 deletions, transcript byte-identici; RED onesto 0/8 → implementazione: shared invocation path `tools/sql-fixture.ts` (extractor+testee convergono, drift condannato per costruzione), runner driver sql-generation con mask runner-side (testee mai normalizza/giudica), protocollo sql-generate+recording-client contract documentato per i port; GREEN 8/8, full suite 82/82, extraction-diff 5/5 fresh; prova del 9 tripla: calibration PASS 8/8, port naive (no conflict-CTE/no version-guard/hard-delete/no temp-table) FAIL 8/8 con byte-mismatch excerpt leggibili, black-box stdio request costruita dal solo golden → response byte-identica SQL+params | M2.4 HTTP golden extraction |
| M2.4 HTTP golden extraction | 2026-12-11 | COMPLETATO — extract-http.ts + http-recording-pool.ts + golden/http/vectors.json (11 cases); real chain in-process (auth gateway-headers → RBAC → validation → TestItemsService produzione) + mapDalError boundary reale; pg driver-seam recording; spec errata: list wire key rows, update richiede version in body, delete richiede ?version=; merge 17e28e3 su develop; suite 91/91, freshness 6/6 |
| M2.5 migrations outcomes golden | 2026-12-11 | COMPLETATO — extract-migrations.ts + golden/migrations/vectors.json (11 cases); real runMigrations su PG vivo dev-machine, oracle per costruzione (schema reset per gruppo); mask <dbmeta-dir> registry §6.7; spec errata: review-gate applica ungated precedenti, securityEvents mai fuori da thrown; merge 15cfcba su develop; suite 102/102, freshness 7/7 |
| 2026-12-10 | TOC M2.1 crypto harness testee TS — PROTOCOLLO COMPLETO | ✅ verified end-user — merge cee5b45 develop | gap replayability trovato in RED design (tipo §16.9): seal senza generation input, neg senza wire/keys — fix governato extractor+re-extraction+golden-format/testee-protocol additive; RED onesto 0/5 → GREEN 5/5, suite 64/64 (574 assertions); prova del 9 implementatore: TS PASS 16/16, corrupted sha256-naive FAIL 3 con evidenza hex byte-visibile; escaping transport bug nel runner fixato in sessione | M2.2 SQL golden extraction |
| 2026-12-10 | M2 TIC completa — census superfici + slicing M2.1-M2.6 | ✅ design evidence-based, zero esecuzione | §24: gap matrix extraction/harness; evidence decisive — Queryable structural type (repo.ts:86) = recording-client viable, timestamps server-side deterministici, VOLATILE SOURCE temp-table random suffix trovato (normalization registry necessaria), upsert rimosso dal corpus; migrations unica live-PG; HTTP in-process come M1.3; zero domande-da-utente, tutte evidence-closable | utente ratifica → PROCEED → M2.1 crypto harness testee |
| 2026-12-11 | M2.6 meta+HTTP+migrations harness ops — milestone M2 CHIUSA | ✅ completato, acceptance §7.2 verde | tre op additive: meta-verify byte-comparison, http-serve (fixture condiviso + input.store additivo), migrations-run (scenario array-form replayable, outcome 11/11 byte-identici pre/post rework); exit review: ext-json 45/45 crypto 16/16 sql 8/8 meta 1/1 http 11/11 migrations 11/11 calibration TS + corrupted condannati; suite 117/117 freshness 7/7; merge 159d711 | M3 — testee nativi py/cs (DR-3) |
| 2026-12-11 | M3 TIC completa — compliance matrix + divergence registry | ✅ design evidence-based, zero esecuzione | §25: tensione restart-brief risolta da evidenza (M3 = zero codice py/cs, testee adapter è WS2); census: no compliance/ no registry/ no .github; case-id namespace GIÀ canonico frozen §5 golden-format; slicing M3.1-M3.4; domande Q-M3-1 granularità righe + Q-M3-2 scope capitoli | utente ratifica Q-M3-1/Q-M3-2 → PROCEED → M3.1 |
| 2026-12-11 | M3 TIC correzione STOP-GATE — piani lingua letti, domande risolte da evidenza | ✅ processo riallineato | errore M1.5 ripetuto (gergo+domande evidence-resolvable) — corretto §25.4: receipts piani lingua (py:525 contextvars/tx-scoping, cs:56 bigint bare-number + Decimal N.Nd pre-port ORDINATI), D-M3-1/2/3 risolte da evidenza senza domande utente | PROCEED → M3.1 canonical test-case registry |
| 2026-12-11 | TOC M3.1 canonical test-case registry — PROTOCOLLO COMPLETO | ✅ verified end-user — fabric-spec merge 77bfeea develop | RED onesto 0/11 → implementazione: generatore tools/build-test-registry.ts machine-generated mai hand-edited, 129 test canonici da 7 superfici (ext-json 45, crypto 16 con open/ round-trip sintetizzati, type-mapping 37 onesti senza harness op, sql 8, http 11, migrations 11, meta 1) — oracle byte-identico; registry/README.md naming contract + failure_list formato pubblico shrinking-only canonical-only; seed py/cs vuote language-owned mai sovrascritte; errata spec su evidenza reale (precedente M2.2): alfabeto canonico porta underscore per entity snake_case; GREEN 11/11 + suite 128/128; prova del 9 implementatore py stampata: namespace leggibile, coppia seal+open visibile, failure list onesta vuota | M3.2 compliance matrix generator |
| 2026-12-11 | TOC M3.2 compliance matrix generator — PROTOCOLLO COMPLETO | ✅ verified end-user — fabric-spec merge e55b018 develop | RED onesto 0/10 → implementazione tools/build-compliance.ts due fasi (esecuzione harness fresca in harness/out/compliance/ + emissione deterministica; --emit-only = path oracolo byte-identico); matrix.md OTel: ts + esatto sulle 6 superfici eseguite, type-mapping onestamente BLANK anche per ts (extraction fidelity non è conformance — la matrix mai presenta non-misurato come misurato), py/cs/rs blank ovunque; matrix.json per-case: 92 ts-pass/0 fail/37 null onesti, measured_at per superficie; prima generazione con harness fresco in sessione (45+16+8+1+11+11 tutto verde); GREEN 10/10 + suite 138/138; prova del 9 auditor: tabella pubblica leggibile con honest notes | M3.3 divergence registry capitoli py/cs |
| 2026-12-11 | TOC M3.3 divergence registry capitoli py/cs — PROTOCOLLO COMPLETO | ✅ verified end-user — fabric-spec merge 9bb8ecd develop | RED onesto 12 fail → 9 capitoli authored prose in registry/divergence/ (integers-and-bigint, object-key-order, decimal-and-scale, crypto-primitives, pg-driver-error-text, timestamp-and-timezone, recording-client-contract, python-runtime-behavior, why-not-industry-default); ogni capitolo: contratto + divergenza per-lingua py/cs + obblighi MUST del port + evidence refs; mandate piani lingua onorate: bigint bare-number + Decimal N.Nd (ordinate dal piano C#), contextvars/tx-scoping/cache/validation-single-source (ordinate dal piano Python); un fix di contenuto su spec-end-user (termine canonico bare number — mai indebolita la spec); GREEN 21/21 + suite 159/159; prova del 9 porter: capitoli leggibili con correzioni pre-port verbatim | M3.4 exit review M3 — GATE WS1→WS2 |
| 2026-12-11 | TOC M3.4 exit review M3 — GATE WS1→WS2 — PROTOCOLLO COMPLETO | ✅ verified end-user — fabric-spec merge 4840ad0 develop | RED onesto 5 fail/3 pass — i fallimenti ERANO i gap reali di consumabilita: versione semver assente nel manifest (RP7), README registry senza puntatore ai capitoli divergence, README repo senza percorso consumatore; implementazione = i tre fix + spec release 0.1.0 (prima release gated); acceptance §7.3 eseguito fresco in sessione: harness reale oggi, sei superfici ts verdi (45+16+8+1+11+11), matrix.json diff solo measured_at = prova di freschezza; GREEN 8/8 + suite 167/167; prova del 9 WS2 day-one: pagella leggibile, 129 test canonici/15 negativi, failure list py vuota onesta, percorso guidato README→matrix→registry→capitoli; incidente escaping bash su node -e con backtick riparato con edit tool (lezione ri-confermata) | GATE WS2 APERTO — la spec e consumabile, WS2 python puo partire misurato dal giorno zero |
| 2026-12-10 | M1 EXIT REVIEW — M1 DICHIARATO CHIUSO ✅ | ✅ tutti gli exit criteria verificati empiricamente in sessione | oracle loop TS PASS 45/45 FAIL 0; golden 4/4 committati + extraction-diff fresh byte-identical; freeze intatto (solo evoluzione additiva governata); capitolo ext-json 0.2.0 coerente; suite 59/59; audit clean; unico difetto: titolo test fuorviante → remediation 6ab3295; dichiarazione + evidence table in §23 | M2 TIC — census superfici mancanti SQL/HTTP/migrations |
| 2026-12-10 | TOC M1.8 extraction-diff LOCALE — PROTOCOLLO COMPLETO | ✅ verified end-user — fabric-spec cc8a108 → finish → merge 34831ac develop | correzione utente: no CI, enforcement locale contro lo stato workspace reale; RED onesto 1 pass/4 fail (Module not found); implementazione tools/check-extraction-diff.ts self-healing + extract:meta consistency + check:extraction/build wiring + AGENTS.md commands; GREEN spec 5/5 + suite 59/59 (524 assertions); prova del 9 developer-visible: byte corrotto → bun run build rosso col nome del file → self-healing → fixed point verde → albero byte-identico | M1 exit review |
| 2026-12-09 | structural probe before writing | ✅ RED as expected | `MISSING ai-plans/arch-polyglot-root.md` | write plan, re-run GREEN |
| 2026-12-09 | web research: Stripe SDK codegen | ✅ verified | stripe.dev blog "How API changes flow into Stripe's developer products" + brandur.org/fragments/stripe-codegen: canonical DSL → OpenAPI dump (CI-verified) → custom TS codegen JSX templates → 7 SDKs; manual era insostenibile | §2.1 |
| 2026-12-09 | web research: OpenTelemetry governance | ✅ verified | opentelemetry-specification repo: spec versionata semver, RFC2119 keywords, spec-compliance-matrix.md 13 linguaggi × feature con +/-/N/A/blank; ogni implementazione DEVE pubblicare VERSIONING.md | §2.2 |
| 2026-12-09 | web research: Temporal sdk-features | ✅ verified | github.com/temporalio/sdk-features: feature snippets adjacent per linguaggio, runner unico `temporal-features run --lang`, harness per-lingua, matrix CI per versione SDK | §2.3 — analogo più vicino al nostro testkit |
| 2026-12-09 | web research: AWS Smithy | ✅ verified | smithy.io: single IDL → SDK 10 linguaggi; governance nel modello validata da `smithy build` (non bypassabile); backward-compat check sulle revisioni | §2.4 — enforcement-in-build lesson, ma DSL authoring rejected per entità |
| 2026-12-09 | web research: Google GAPIC | ✅ verified | googleapis repo = proto IDL source of truth; microgeneratori scritti nel linguaggio target; gapic-showcase come test API condivisa | §2.5 — analogo della fixture boilerplate |
| 2026-12-09 | web research: gRPC interop matrix | ✅ verified | grpc interop-test-descriptions: test cases nominati centralmente, matrix client×server×linguaggio×versione dockerizzata | §2.6 |
| 2026-12-09 | web research: Pulumi schema | ✅ verified | schema.json language-neutral → gen-sdk nodejs/python/go/dotnet/java; publish nativo per registry (npm/PyPI/NuGet/Maven) | §2.7 — conferma forma prodotto ratificata D2 |
| 2026-12-09 | web research: protobuf conformance + ProtoJSON | ✅ verified | conformance_test_runner centrale + testee subprocess via pipe size-prefixed, failure_list per linguaggio; ProtoJSON int64 come STRING (scelta opposta a Primebrick ext-json) | §2.8 — architettura harness adottata; divergenza int64 registrata |
| 2026-12-09 | web research: AsyncAPI NATS binding | ✅ verified | asyncapi.com NATS binding v0.1.0 — esiste ma immaturo (solo campo queue) | §2.9 — vocabolario opzionale, non fondazione |
| 2026-12-09 | decisioni di programma | ✅ ratified in this plan | sequencing = shared commons first (risposta alla domanda utente); harness = central black-box + testee nativi; spec repo indipendente | §4 DR-1…DR-8 |
| 2026-12-09 | structural verification sui 3 piani + `git diff --check` | ✅ GREEN | 51/51 checks passed: template conformance ×3, root contiene ricerca 9 fonti + DR-1…DR-8 + WS1-COMMONS, py/cs referenziano root e re-home WS1-COMMONS mantenendo identità WS2/WS3 | awaiting PROCEED su WS1-COMMONS |
| 2026-12-09 | TIC deepening — censimento 11 superfici di contratto | ✅ empirico, TIC NON chiusa | §9: census S1-S11 con evidenza codice, split osservabile/comportamentale 70/30, golden format proposto; scoperta empirica: path registrar sdk NON censito (`src/lifecycle/registrar.ts` assente — file altrove) provando che la TIC era immatura; status corretto a "TIC IN CORSO"; Q1-Q4 aperte per decisione utente | utente ratifica DR-1…DR-8 + risponde Q1-Q4 prima di qualsiasi PROCEED |
| 2026-12-09 | Q1-Q4 risolte — workflow applicato (docs/code prima, utente solo se indeterminato) | ✅ resolved | Q1 pubblico (MIT, Kerckhoffs: shape≠segreti); Q2 risolta da evidenza `test_item_entity.ts:22`+`test-items.service.ts:7` (fixture trail = boilerplate+@AuditTrail, mai domanda-da-utente); Q3 TS per evidenza + spiegazione §9.5; Q4 rinviata a fine TIC per decisione utente consapevole | resta aperta: ratifica utente DR-1…DR-8 dopo spiegazione in chiaro |
| 2026-12-09 | sibling plans alignment | ✅ done | `arch-polyglot-python-microservices.md` ledger+§12 re-homed ownership a root WS1 (resta WS2); `arch-polyglot-csharp-microservices.md` ledger+§7 idem (resta WS3) | i 3 piani sono coerenti e aggiornati nella stessa sessione |

## Status: 🟢 M2.3 COMPLETATO — merge `a3dca9f` su develop. PROSSIMO: M2.4 HTTP golden extraction (resume brief §17). LEGGERE SOLO §17 in nuove sessioni.

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC: ricerca web industria polyglot SDK/conformance (9 fonti primarie) | ✅ done | 2026-12-09 | §2 — Stripe, OTel, Temporal, Smithy, GAPIC, gRPC, Pulumi, protobuf, AsyncAPI |
| 2 | TIC: sintesi pattern applicabili e anti-pattern | ✅ done | 2026-12-09 | §2.10 |
| 3 | TIC: struttura programma root/commons/languages + decisioni DR-1…DR-8 | ✅ done | 2026-12-09 | §3-§4 |
| 4 | TIC: allineamento piani Python/C# al root (parent link, ownership) | ✅ done | 2026-12-09 | ledger dei sibling |
| 5 | TOC WS0: governance operativa — decision log vivo, matrix/template compliance, registry struttura | ⏳ not done | — | post-PROCEED, leggero, continuo |
| 6 | TOC WS1-COMMONS: fabric-contract spec repo, extraction tooling, golden vectors, conformance harness, compliance matrix | ✅ done | 2026-12-11 | M1-M3 chiuse con exit review verdi (§24.14/§26); il deliverable esiste e serve: oggi 46 superfici × 4 linguaggi in compliance/matrix.json — l'evoluzione continua delle superfici è business-as-usual delle lane, non questo workstream |
| 7 | TOC WS2-PY: implementazione Python (piano sibling) | ✅ done | 2026-12-29 | programma python COMPLETO e archiviato in `COMPLETED/arch-polyglot-python-microservices.md`: 46/46 superfici conformance verdi py (zero casi falsi), lib 3.0.1 su PyPI pubblico, brick pilota cittadino production-shape (UAT 11/11 lane-autonoma + prova browser), cucitura pip verificata |
| 8 | TOC WS3-CS: implementazione C#/.NET (piano sibling) | ⏳ not done | — | parte in parallelo o dopo WS2 secondo capacity — §5 |
| 9 | TOC WS4: Rust evaluation (consumatore terzo, costo misurato da WS1 spec) | ⏳ not done | — | futuro, D2 |
| 10 | TOC WS5: module certification/attestation (debito piattaforma amplificato dal polyglot) | 🔄 TIC chiuso, attesa ratifica | arch-module-certification.md | piano dedicato aperto 2026-12-30: censimento completo, spazio design D1/D2/D3, 4 punti di decisione allutente |
| 11 | TOC DAL-FIX: array element-wise driver + hydration prima dell'estrazione | ✅ done | 2026-12-10 | `primebrick-dal-v3@21b101e` — RED 7/7 → GREEN 7/7, full suite 1017/1017, prova del 9 live bigint/Decimal veri |
| 12 | TOC M1.7: type-mapping golden extraction in fabric-spec | ✅ done | 2026-12-10 | §20.7 execution log — RED 0/6 → GREEN 6/6, full suite 54/54, oracle byte-identico, prova del 9 implementatore stampata |
| 13 | TOC M1.8: extraction-diff locale freshness gate in fabric-spec | ✅ done | 2026-12-10 | cc8a108 → merge 34831ac — RED 1/5→GREEN 5/5, suite 59/59, prova del 9 self-healing visibile |
| 14 | TOC M2.1: crypto harness testee TS + replayable crypto golden | ✅ done | 2026-12-10 | merge cee5b45 — RED 0/5→GREEN 5/5, suite 64/64, prova del 9 byte-visible |
| 15 | TOC M2.2: SQL golden extraction in fabric-spec | ✅ done | 2026-12-10 | fabric-spec `3e64137` → merge `2578907` — GREEN spec 10/10, suite 74/74, extraction-diff 5/5 fresh, prova del 9 transcript add/update |
| 16 | TOC M2.3: SQL harness testee TS in fabric-spec | ✅ done | 2026-12-10 | fabric-spec `c0451cc` → merge `a3dca9f` — RED 0/8 → GREEN 8/8, suite 82/82, prova del 9 tripla (calibration/corrupted/black-box stdio) |
| 17 | Schema-diff evolution plane (add-column/drift/rename heuristics) — estrazione golden + port per linguaggio | 🔶 contratto misurato ts+py 12/12 — celle cs/rs in attesa misura lane estere (mirror pronti, protocollo cross-lane) | 2026-12-29 | from COMPLETED/arch-polyglot-python-microservices.md W7.2: deferito dal boundary W7.1 nel CONTRATTO stesso. Wave feat-schema-diff-evolution-plane mergiata in develop: golden 12 casi (rename ladder tier 0/1/2/5 + ambiguity gate umana + pragma emission byte-exact), py port già conforme zero modifiche — il port precedeva il contratto. Piano: feat-schema-diff-evolution-plane.md |
| 18 | Misura conformance depends_on cascade (preservazione authored column-level nel meta-merge + anti-regressione) | ✅ done | 2026-12-30 | rs-lane verde 17/17 in conformance-box (DECISIONS 2026-12-30), finish golden eseguito dalla rs-lane, matrix surgery 16→17 completata dalla py-lane nella chiusura wave ed25519 — caso 17 `merge/ref-depends-on-preserved` in develop |
| 19 | Variante python della docs-site extraction family (docs-dev-guide/docs-order/docs-pipeline) — decidere/implementare | ✅ done | 2026-12-29 | from COMPLETED/arch-polyglot-python-microservices.md WP1.a: deferita by-design "quando esiste il primo contenuto dev-guide" — il contenuto ORA esiste (`primebrick-v3-sdk-py/docs/dev-guide/getting-started.mdx`, `microservice-anatomy.mdx`). Nota: il capitolo authoring in us-v3 (`python-brick-authoring.mdx`) fluisce già nella pipeline TS di us-v3 |
| 20 | Authoring-gap python: events opt-out in entity() — events=False + except per-operazione | 🔶 debito censito — mai schedulato in nessuna wave | 2026-12-30 | censimento py-lane su segnalazione utente: `primebrick-v3-dal-py/src/primebrick_dal/authoring.py:690` entity() accetta solo table/schema/audit_trail/unique_indexes e fissa `spec.events = None` (:630); TS reference `primebrick-dal-v3/src/meta/entity-decorators.ts:575-592` ha events:false/except. Sfumatura: meta_derivation.py:194 conosce già la forma (contratto merge conforme) — manca il verbo authoring, non la macchina |
| 21 | Authoring-gap python: foreign_key in column() con vincolo FK fisico + on-delete | 🔶 debito censito — mai schedulato in nessuna wave | 2026-12-30 | ColumnSpec python senza parametro foreign_key (`authoring.py:150-215` — lista completa censita); TS `entity-decorators.ts:150,1230` ha foreignKey:{target,opts}. Sfumatura: schema_diff/compare.py:221-249 confronta già FK lato diff — manca la dichiarazione authoring che le alimenta. Più profondo dei gap 20/22/23: tocca vincoli fisici DB |
| 22 | Authoring-gap python: depends_on come verbo del DSL (cascade tra campi ref) | 🔶 debito censito — mai schedulato in nessuna wave | 2026-12-30 | grep zero in authoring.py per depends_on; TS `column-constraints.ts:519-527` dichiara l'edge authored. ATTENZIONE sfumatura grossa: la MACCHINA python è già conforme — caso golden 17 merge/ref-depends-on-preserved misura la preservazione nel merge, py verde 17/17 in develop (task 18). Manca solo l'espressione authoring nel DSL, non la semantica |
| 23 | Authoring-gap python: Relation authoring (parent_field, child_field, type_field) | 🔶 debito censito — mai schedulato in nessuna wave | 2026-12-30 | grep zero in authoring.py per parent_field/child_field/type_field/relation; TS `entity-decorators.ts:371,1299` ha @Relation + relation facet. Sfumatura: il runtime python conosce già le relazioni (entity_service.py, executor.py) — manca il verbo authoring, non l'esecuzione |
| 24 | Client file storage nell'SDK python — questione architetturale aperta (NON raw S3) | 🔶 debito censito — design da aprire | 2026-12-30 | nessun modulo s3/storage in `primebrick-v3-sdk-py/src/primebrick_sdk/`. Premessa architetturale misurata: NON esiste client S3 generico nemmeno nell'SDK TypeScript (grep zero @aws-sdk) — il client SeaweedFS/S3 vive solo dentro avalon (`avalon/src/services/seaweed-client.ts`); i brick parlano ad avalon via HTTP multipart via lancelot. Il bisogno vero è probabilmente un client avalon HTTP in sdk-py — design da aprire, mai copia di un precedente inesistente |


---

## 1. Charter — cosa è il programma polyglot

**Missione di prodotto**: un brick Primebrick può essere scritto da un team
esterno nel suo linguaggio — Python, C#/.NET, poi Rust — con supply-chain e DX
interamente native, ed essere **indistinguibile** da un brick TS per BE, FE,
NATS, PostgreSQL, audit, compliance e MCP. Primebrick è il prodotto; il brick
no — i brick li scrivono solo esterni.

**Principio ratificato**: parità di contratto, non parità di codice. Il
contratto è più largo di HTTP: comprende boot-order, SQL generato, type
mapping, errori, crypto fabric, meta, migrazioni, NATS lifecycle, osservabilità.

**Questo piano root governa**: la specifica unica, i golden vectors, il
conformance harness, la compliance matrix, il divergence registry, la
versioning policy, il sequencing cross-language e il decision log di programma.

**Questo piano root non governa**: come si implementa il write-path in Python
o in C# — quello sta nei piani lingua, che ereditano i vincoli da qui.

## 2. Cosa fanno gli altri — ricerca industria (2026-12-09, fonti primarie)

### 2.1 Stripe — da manuale a codegen, convergenza su OpenAPI

Fonte: stripe.dev blog "How API changes flow into Stripe's developer products"
(2024) + brandur.org/fragments/stripe-codegen + talk Strange Loop 2021.

- Per 8+ anni gli SDK (7 linguaggi: Ruby, Python, PHP, Node, Go, Java, .NET)
  erano mantenuti a mano — "superhuman discipline", insostenibile.
- Oggi: DSL canonico in Ruby attorno all'implementazione del server → dump
  OpenAPI in varianti (internal/dashboard/public) con **check CI che la spec
  su mainline è accurata** → codegen custom TypeScript con template JSX-style
  → tutti gli SDK. Hybrid: core hand-written, risorse generated.
- 2024: convergenza v1+v2 su OpenAPI come formato intermedio unico perché
  "industry standard and extensible".

**Lezione per Primebrick**: la spec si ESTRAE dall'implementazione di
riferimento e CI la tiene onesta — mai hand-written parallela. Hybrid
core/generated è la forma vincente. La fase manuale multi-linguaggio non
scala: noi partiamo direttamente contract-first.

### 2.2 OpenTelemetry — il gold standard di governance spec-first

Fonte: github.com/open-telemetry/opentelemetry-specification.

- Spec versionata con semver, keyword RFC2119 (MUST/SHOULD/MAY) — compliance
  definita formalmente: non conforme se viola un MUST.
- **`spec-compliance-matrix.md`**: righe = feature, colonne = 13 linguaggi,
  celle `+`/`-`/`N/A`/blank — blank = stato ignoto, onestà esplicita.
- Lifecycle componenti: Draft → Experimental → Stable → Deprecated.
- Ogni implementazione linguaggio DEVE pubblicare il proprio VERSIONING.md
  che dichiara come rispetta le stability guarantees.

**Lezione**: compliance matrix come documento vivo è lo strumento di verità
cross-language. La distinzione N/A/blank/± è più onesta di un semaforo.
Adottiamo il formato (DR-6).

### 2.3 Temporal — il modello più vicino al nostro conformance testkit

Fonte: github.com/temporalio/sdk-features.

- Repo dedicato: feature snippets della STESSA feature affiancati per
  linguaggio (go/java/ts/php/py/cs/rb/rs) — parity per prossimità.
- Runner unico CLI: `temporal-features run --lang LANG [--version VERSION]
  [PATTERN]` — il linguaggio è un parametro, non una copia della suite.
- Harness per-linguaggio nel repo; CI matrix per linguaggio × versione SDK;
  history/replay compatibility verificata across versions.
- Le feature servono 6 scopi insieme: parity, regression, history-compat,
  documentazione, sandbox, server-compat.

**Lezione**: questo è l'archetipo del nostro conformance harness (DR-3).
Un repo, un runner, harness sottili per linguaggio, feature come
documentazione eseguibile.

### 2.4 AWS Smithy — governance dentro il build, non nelle review

Fonte: smithy.io + AWS developer blog.

- Un modello IDL → SDK in 10 linguaggi, protocol-agnostic (shapes vs protocol).
- "Your standards live in the model, validated by smithy build itself and
  cannot be bypassed" — enforcement in costruzione, mai in verifica umana.
- Backward-compatibility check automatico su ogni revisione del modello.

**Lezione**: enforcement-in-build è la dottrina Primebrick già ratificata
(enforcement-over-verification) — Smithy la conferma come pratica industriale
di scala. MA Smithy è anche il modello full-IDL che NOi non adottiamo per
l'authoring di entità (decisione utente: entity declaration nativa, mai DSL).
Sintesi: IDL/DSL per il wire contract documentale = no; enforcement tooling
sulla spec estratta = sì.

### 2.5 Google GAPIC — spec repo + microgeneratori nativi + showcase

Fonte: github.com/googleapis/googleapis + gapic-generators docs.

- `googleapis` repo = proto IDL source of truth per centinaia di API.
- Dal 2018 "microgenerators": ogni generatore è scritto NEL linguaggio che
  genera (gapic-generator-python è Python, csharp è C#…) — DX nativa per i
  maintainer.
- `gapic-showcase`: API di test condivisa che "showcases important GAPIC
  features" per verificare i generatori.

**Lezione**: il showcase condiviso = la nostra fixture boilerplate. E i tool
per-linguaggio (es. CLI migrazioni .NET in .NET) seguono il pattern
microgenerator: nativi, non wrapper.

### 2.6 gRPC — interop matrix con test cases nominati centralmente

Fonte: grpc interop-test-descriptions + tools/interop_matrix.

- Test cases con nomi canonici (`empty_unary`, `cancel_after_begin`…)
  documentati una volta; ogni linguaggio implementa client+server testee;
  matrix dockerizzata linguaggio × versione × release.

**Lezione**: i test cases del conformance kit hanno nomi canonici nel registry
e sono documentati centralmente; la matrix copre anche versioni, non solo
linguaggi.

### 2.7 Pulumi — schema language-neutral, publish nativo per registry

Fonte: pulumi.com/docs schema + gen-sdk.

- schema.json unico → SDK nodejs/python/go/dotnet/java; publish su registry
  NATIVI (npm, PyPI, NuGet, Maven) raccomandato "so consumers in any language
  get the same experience".

**Lezione**: conferma la forma prodotto ratificata in D2/D3 — pip per Python,
NuGet per .NET, base image per linguaggio. La supply-chain nativa è lo
standard industriale atteso, non un vezzo.

### 2.8 Protobuf — conformance harness architecture + int64 contro-esempio

Fonte: github.com/protocolbuffers/protobuf/conformance + protobuf.dev JSON
mapping + issue #3194.

- `conformance_test_runner` binario centrale contiene TUTTI i test; il testee
  è un subprocess nel linguaggio X che comunica via pipe stdin/stdout con
  `ConformanceRequest`/`Response` size-prefixed. `failure_list_<lang>.txt`
  documenta onestamente i gap noti per linguaggio.
- ProtoJSON serializza int64 come STRINGA — scelta opposta a Primebrick
  ext-json (bare JSON numbers + strict parser). Motivazione protobuf: parser
  JSON generici non preservano int64; motivazione Primebrick: il nostro
  codec strict È controllato da noi su entrambi i lati, quindi il bare number
  preserva la leggibilità e la compatibilità FE senza marker.

**Lezione doppia**: (a) adottiamo l'architettura central-runner + testee
subprocess per i codec (ext-json, crypto) — DR-3; (b) il divergence registry
deve registrare PERCHÉ ci discostiamo dagli standard quando lo facciamo —
la divergenza documentata è una scelta, quella non documentata è un bug.

### 2.9 AsyncAPI — vocabolario messaging, binding NATS immaturo

Fonte: asyncapi.com NATS binding v0.1.0.

- AsyncAPI è lo standard industry per contratti message-driven; il binding
  NATS esiste ma è v0.1.0 e copre solo `queue`.

**Lezione**: valutare in WS1 se documentare i subject NATS Primebrick con
vocabolario AsyncAPI (esteso con x-primebrick), ma NON fondare la spec su
AsyncAPI — troppo immaturo per il nostro uso. Opzionale, mai bloccante.

### 2.10 Sintesi — pattern adottati e anti-pattern rifiutati

| # | pattern industriale | fonte | adozione Primebrick |
|---|---|---|---|
| P1 | spec estratta da reference impl, CI-verified | Stripe, googleapis | SI — extraction tooling in WS1; mai spec hand-written parallela |
| P2 | compliance matrix viva +/-/N/A/blank | OpenTelemetry | SI — formato adottato, DR-6 |
| P3 | harness condiviso central-runner + testee nativi | protobuf, Temporal, gRPC | SI — DR-3 |
| P4 | feature parity documentata come eseguibile | Temporal | SI — golden feature dirs nel repo spec |
| P5 | publish nativo per registry/linguaggio | Pulumi, Stripe | SI — già ratificato D2/D3 |
| P6 | tool per-linguaggio scritti nel linguaggio | GAPIC microgenerators | SI — CLI migrazioni py/.NET nativi |
| P7 | enforcement nel build/tooling | Smithy, dottrina Primebrick | SI — conformance come release-gate CI, mai review |
| P8 | spec semver + implementazioni dichiarano versione | OpenTelemetry | SI — DR-8 |
| P9 | hybrid hand-written core + derived surface | Stripe | SI — core libs hand-written, OpenAPI/meta/route derivate |
| P10 | divergenze da standard documentate con rationale | protobuf int64 lesson | SI — divergence registry include "why not industry default" |
| — | IDL/DSL unico di authoring per entità | Smithy/Pulumi/protobuf | NO — decisione utente: entity declaration nativa per linguaggio; golden = output vectors |
| — | spec hand-written parallela all'implementazione | anti-pattern Stripe pre-2019 | NO — extraction CI-verified |
| — | SDK hand-maintained per linguaggio senza conformance | anti-pattern Stripe storico | NO — è esattamente il drift che il programma esiste per impedire |

## 3. Architettura di programma

```
arch-polyglot-root.md  (QUESTO PIANO — governance)
        │
        ├─ WS1 COMMONS (primo esecutivo) ─────────────────────────┐
        │   repo primebrick-fabric-spec (indipendente, D3):       │
        │   ├─ spec/            spec versionata semver (extracted)│
        │   ├─ golden/          vectors: ext-json, crypto, SQL,   │
        │   │                   HTTP, meta, migrations            │
        │   ├─ harness/         central conformance runner (TS)   │
        │   ├─ compliance/      matrix +/-/N/A/blank viva         │
        │   └─ registry/        divergence-points language-param  │
        │                                                        │
        ├─ WS2 arch-polyglot-python-microservices.md ─────────────┤
        │   repos: primebrick-core-py / dal-py / sdk-py           │
        │   + testee adapter python nel repo spec harness         │
        │                                                        │
        ├─ WS3 arch-polyglot-csharp-microservices.md ─────────────┤
        │   repos: primebrick-core-dotnet / dal-pg-dotnet /       │
        │   sdk-dotnet + testee adapter C#                        │
        │                                                        │
        └─ WS4 Rust (futuro) — costo = implementare la spec,      │
            misurato a consuntivo da WS2/WS3                      │
```

Regole strutturali:

- **La spec vive in UN repo indipendente** (`primebrick-fabric-spec`) — non in
  workspace, non dentro un language repo. È l'unico artefatto che tutti
  consumano; la sua indipendenza È la garanzia che nessun linguaggio possiede
  il contratto. TS è la reference implementation, non il proprietario.
- **L'harness centrale è TypeScript** perché parla solo HTTP/NATS/PG black-box
  e la toolchain TS esiste già — è infrastructure di test, NON entra nelle
  immagini di produzione dei brick (supply-chain purity non violata).
- **I testee adapter sono nativi per linguaggio**: piccoli eseguibili/CLI nel
  linguaggio target (modello protobuf pipe) per codec-level conformance
  (ext-json round-trip, crypto envelope) che non è osservabile black-box.
- **Entity declaration**: nativa per linguaggio, sempre. I golden confrontano
  output (meta/SQL/HTTP/errori), non authoring input.

## 4. Decisioni di programma (decision log ratificato in TIC)

- **DR-1 — Struttura piani**: root governa programma+commons; i piani lingua
  governano implementazione; conflitto → root vince, e il piano lingua viene
  riallineato nella stessa sessione (mai drift silently).
- **DR-2 — Sequencing: si parte da WS1 COMMONS.** Risposta diretta alla
  domanda utente: il root è governance, non esecuzione; il primo workstream
  esecutivo è la parte shared/commons perché entrambi i linguaggi la
  consumano. Python resta il primo linguaggio (reference consumer dopo TS);
  C# è il secondo e indurisce la spec. Nessun lavoro lingua inizia prima di
  WS1-M1 (extraction baseline verde su fixture TS).
- **DR-3 — Conformance architecture**: central black-box runner TS + testee
  subprocess nativi per codec/crypto (modello protobuf/Temporal). Test cases
  con nomi canonici nel registry, documentati centralmente (modello gRPC).
  failure_list per linguaggio ammessa ma pubblica e shrinking-only: può solo
  perdere righe, mai guadagnarne senza decisione root.
- **DR-4 — Spec repo**: `primebrick-fabric-spec` indipendente (D3). Contiene
  spec/, golden/, harness/, compliance/, registry/. Versionata semver.
- **DR-5 — Spec lifecycle**: fase 1 (ora) = extraction dalla reference impl
  TS con CI check (modello Stripe/googleapis); fase 2 (da quando la prima
  lingua non-TS passa la conformance) = spec-first: ogni cambio contratto
  parte dalla spec → reference impl si allinea → matrix verifica. Il passaggio
  è un gate esplicito di programma, non avviene per accumulo.
- **DR-6 — Compliance matrix**: formato OTel: feature rows × language columns
  (ts/py/cs/rs), celle +/-/N/A/blank; blank = ignoto (onestà), N/A = non
  applicabile. Vive nel repo spec, aggiornata dalla CI matrix, mai a mano.
- **DR-7 — Nessun IDL/DSL di authoring entità** (Smithy/Pulumi-style rejected
  per le entità, decisione utente). Le lezioni di governance di quei sistemi
  si applicano alla spec documentale. AsyncAPI: valutazione opzionale in WS1,
  mai fondazione.
- **DR-8 — Versioning**: spec semver; ogni language package dichiara quale
  spec version implementa (modello OTel VERSIONING.md); la matrix CI testa
  specVersion × languageVersion, mai solo HEAD.

## 5. Sequencing operativo

```
WS1 COMMONS (parte per primo, subito dopo PROCEED)
  M1: extraction baseline — spec estratta da fixture TS (webhook lifecycle
      + boilerplate entity/data), CI check verde su TS stesso
  M2: golden vectors completi (ext-json/crypto/SQL/HTTP/meta/migrations)
      + harness runner + testee TS verde
  M3: compliance matrix bootstrap + divergence registry pubblicato
      → GATE: WS2 python può iniziare WP1/WP2 con spec stabile v0.x
WS2 PYTHON (piano sibling) — primo consumer non-TS
WS3 CSHARP (piano sibling) — secondo consumer, indurisce la spec:
  ogni ambiguità trovata torna in WS1 prima dell'implementazione
WS4 RUST — evaluation quando WS2+WS3 hanno misurato il costo reale
```

Parallelismo: WS2 e WS3 possono sovrapporsi dopo il gate M3 — il C# non
aspetta il completamento Python; aspetta solo che la spec sia consumabile.

## 6. Rischi di programma

| # | rischio | mitigazione | WS |
|---|---|---|---|
| RP1 | la spec diventa hand-written e diverge dalla reference impl | extraction CI-verified (P1); passaggio a spec-first solo a gate DR-5 esplicito | WS1 |
| RP2 | compliance matrix diventa fiction ottimistica | aggiornata SOLO dalla CI matrix (DR-6), mai editabile a mano; blank onesti | WS1 |
| RP3 | harness TS-centric nasconde bug linguaggio-specifici | testee nativi per codec/crypto (DR-3); failure_list pubblica shrinking-only | WS1 |
| RP4 | costo WS1 sottostimato — la spec è più grande del previsto | milestone M1-M3 con exit misurabili; census incrementale, la spec cresce per capitoli verdi mai big-bang | WS1 |
| RP5 | due linguaggi evolvono richieste di spec in direzioni diverse | ogni cambio spec = PR su repo spec + decision log root; linguaggi non patchano la spec localmente | WS0 |
| RP6 | polyglot amplifica il debito key-material/certification | WS5 piano dedicato; registrato, NON risolto qui | WS5 |
| RP7 | spec freeze prematuro blocca evoluzione TS esistente | spec semver: minor aggiunge, major rompe; TS reference continua a evolvere e la extraction segue fino al gate DR-5 | WS1 |
| RP8 | AsyncAPI/OpenAPI-standard mismatch: la nostra spec non è un formato industry | documentato come scelta (P10): il formato spec è interno-machine-readable + human docs; esportare OpenAPI/AsyncAPI come viste derivate se serve interop esterno | WS1 |

## 7. Acceptance criteria di programma

1. WS1-M1: extraction tooling produce la spec dalla reference TS e CI verde
   dimostra che spec-describes-reality sulle fixture webhook+boilerplate.
2. WS1-M2: harness esegue golden vectors contro testee TS: ext-json fuzz,
   crypto round-trip, SQL golden, HTTP golden delle azioni CRUD correnti,
   meta byte-comparison, migration outcomes.
3. WS1-M3: compliance matrix pubblicata (ts colonna verde) + divergence
   registry con primi capitoli py/cs.
4. WS2: brick Python pilota indistinguibile da TS (criteri nel piano sibling);
   matrix CI TS|py verde e release-gate attiva.
5. WS3: brick C# pilota indistinguibile da TS (criteri nel piano sibling);
   matrix CI TS|py|cs verde.
6. Ogni language package dichiara la specVersion implementata; nessuna
   release linguaggio con matrix rossa o specVersion non dichiarata.
7. La stima Rust è scritta a consuntivo nel dev-guide polyglot come costo
   misurato di "implementare la spec vX.Y".

## 9. TIC deepening — censimento delle superfici di contratto (2026-12-09)

Questa è la domanda vera a cui la TIC deve rispondere: **che cosa è, esattamente,
"il contratto"?** Non un'etichetta — un inventario di superfici osservabili,
ognuna con evidenza nel codice TS, classificate per costo di estrazione e
rischio di drift. Il censimento sotto è il deliverable TIC fondamentale: WS1
non è "scrivi una spec", è "congela queste 11 superfici in forma testabile".

### 9.1 Le 11 superfici di contratto (census empirico)

| # | superficie | evidenza codice TS | cosa deve essere identico in py/cs | costo estrazione | rischio drift |
|---|---|---|---|---|---|
| S1 | **ext-json wire codec** | `primebrick-v3-core/src/ext-json.ts` | parse strict: duplicate-key rifiutate, trailing comma rifiutate; numeri interi = semantic bigint; bigint serializzato bare number; usato OVUNQUE (HTTP bodies, NATS payloads, audit delta jsonb, cache values, config) | basso — codec puro, fuzz-friendly | MORTALE: un solo serializer diverso corrompe tutto il resto |
| S2 | **tipi colonna → conversione/hydration** | `primebrick-dal-v3` annotation cascade (`pgType` → semantic pins → jsType → text fallback) + static contract bigint→int8, Decimal→numeric, Date→timestamptz, UUID→uuid | stessa tabella di mapping; int8 nativo mai stringa; numeric exact `"N.Nd"`; DATE string `YYYY-MM-DD`; uuid lowercase-hyphenated; timestamptz tz-exact | medio — tabella finita ma edge-case dense | alto: FE rompe su un solo tipo sbagliato |
| S3 | **SQL generato deterministically** | `primebrick-dal-v3/src/repository/repository.ts` + query builder | stesso SQL parametro per parametro: update version-guard `version = version + 1 WHERE uuid=$n AND version=$n+1`, TEMP TABLE bulk strategy, autoBatchSize=min(1000, floor(65535/cols)), search_path per schema, statement_timeout, RETURNING * | alto — golden SQL per ogni operazione × entity shape | alto ma osservabile byte-per-byte: il golden lo cattura |
| S4 | **entity metadata served** | `@Entity/@Column/@Key/...` decorators → meta endpoint output | byte-identical `/meta`: table, schema, key, colonne, pg_type/type/widget/searchable defaults, actions enabled/disabled, capabilities (audit trail opt-in ≠ audit columns) | medio — reflection output confrontabile | medio — il confronto byte-level lo rende osservabile subito |
| S5 | **HTTP surface CRUD+RPC** | `primebrick-v3-sdk` entity router + rpc-router + `makeServiceRoutes` | stesse route esatte (census dal codice corrente, NON docs stale — bulkUpdate esiste, "12 azioni" è stale), permission-gated route existence, body `{entity:{...}}`, RFC7807 error shapes, status codes | alto — molte route × casi | medio — black-box testable interamente |
| S6 | **error taxonomy** | `mapDalError` + DalError codes (ERR01 optimistic lock, ERR02 missing version, ERR06 bulk timeout, NOT_FOUND, VALIDATION, UNKNOWN_COLUMN…) | stessi code stabili, stesso mapping code→status, stessa RFC7807 shape, DAL mai emette HTTP | basso — tabella finita | basso ma sistemico: un code diverso rompe FE error handling |
| S7 | **NATS lifecycle fabric** | `primebrick-v3-sdk` NatsClient + service registrar (path reale in sdk, vedi census WS1) | service.register req/reply retry 5s fino ack, heartbeat 30s, unregister a shutdown, gateway_online re-register, queue per work-items vs unqueued broadcast, payload shapes ext-json encrypted envelope `{enc,gen,iv,data}` AES-256-GCM, config.get req/reply, entity change markers, config.changed broadcast | medio — subjects+payloads finiti, ma crypto+cadenza sono comportamento | alto: boot/reconnect diverso = servizio fantasma nel mesh |
| S8 | **crypto fabric** | `primebrick-v3-core`/sdk crypto: envelope AES-256-GCM, key derivation split-key material, HTTP provenance signing canonical ordering | byte-compatible: stessa derivazione, stesso canonical ordering pre-sign, stesso envelope format | medio — golden vectors di encryption/decryption/sign/verify | MORTALE: incompatibilità = silenzio totale, niente comunica |
| S9 | **migrazioni** | dal-pg `runMigrations` + `db-meta/patches/` + signed `MANIFEST.json` + `primebrick-db sign` | stesso formato patch, stesso manifest firmato, stesso engine di applicazione, stesso degraded-boot on failure | medio — engine ben delimitato | alto: schema drift multi-lingua = divergenza irreversibile su dati reali |
| S10 | **config fabric** | config_entries table + ConfigLoader coercion per colonna type + hot reload via config.changed | stessa tabella coercion, stesse chiavi condivise, stesso comportamento reload, RequireEnv solo DATABASE_URL/DATABASE_SCHEMA | basso — tabella+comportamento | medio |
| S11 | **boot ordering + health + cache + telemetry** | createMicroservice boot sequence, health endpoint, Redis cache dal:{table}:{value} DB-first invalidation, OTel trace propagation NATS/HTTP | stesso ordering (migrations prima di traffico), stesso health contract, stessa invalidation ordering, stessa trace propagation | medio | medio — boot diverso si manifesta come flake irriproducibile |

### 9.2 Cosa il censimento rivela (analisi, non lista)

1. **S1+S8 sono la base di tutto e costano poco.** Codec e crypto sono puri,
   fuzz-friendly, e mortali se sbagliati. Sono il primo golden set — se non
   passano, nient'altro ha senso testare. Questo conferma la scelta WP1 dei
   piani lingua (core prima di tutto) ma la sposta in commons: i golden
   ext-json/crypto sono language-neutral, esistono prima di qualsiasi py/cs.
2. **S3 è il costo vero.** Il SQL golden non è "una spec": è una matrice
   operazione × entity-shape × mixin-combination (auditable, deletable,
   key-int8 vs key-uuid, audit-trail on/off). Qui il two-fixture strategy
   paga: boilerplate copre uuid-key+no-trail, la fixture trail-enabled copre
   il resto. Il census delle combinazioni VA fatto in WS1-M1, non scoperto.
3. **S4+S5 sono interamente osservabili black-box** — /meta e le route HTTP
   si testano senza sapere come sono implementate. Questo è il cuore del
   conformance harness centrale: non serve un testee adapter per HTTP, serve
   solo per codec/crypto (S1/S8) dove il comportamento è interno al processo.
   Di qui la split architecture DR-3: black-box centrale + subprocess nativi
   solo per ciò che black-box non vede.
4. **S7 ha una trappola documentale**: il path esatto del registrar nel sdk
   non è stato censito (probe 2026-12-09: `src/lifecycle/registrar.ts` non
   esiste — il file sta altrove). La TIC di WS1-M1 DEVE censire i path reali
   prima dell'estrazione: conferma empirica che il workflow ha ragione —
   anche nella TIC di programma un'assunzione non verificata è già sbagliata.
5. **Il contratto è ~70% osservabile, ~30% comportamentale.** Osservabile =
   output confrontabile byte-level (SQL, meta, JSON, HTTP). Comportamentale =
   ordering/timing/retry/invalidation (boot order, heartbeat cadenza,
   invalidazione cache DB-first, re-registration on gateway_online). Il 30%
   comportamentale richiede test interattivi col harness che guida NATS/DB
   reali, non solo golden files statici. Questo dimensiona il harness:
   non è un diff-runner, è un orchestratore.

### 9.3 Formato canonico golden — proposta da ratificare

Ogni superficie produce vectors in forma uniforme:

```
golden/<surface>/<case-id>.json      — input canonico
golden/<surface>/<case-id>.expected  — output byte-exact atteso
```

con `<case-id>` nominato centralmente (modello gRPC test cases): es.
`ext-json/bigint-boundary`, `crypto/envelope-roundtrip`,
`sql/update-version-guard`, `meta/test_item`, `http/create-validation-error`.
Il harness sa per ogni superficie COME eseguire (parse/encrypt/run-sql/
http-call) e confronta byte-exact o normalized secondo registry della
superficie. I numeri di versione spec stanno in un manifest semver per
superficie — così una superficie può evolvere minor senza invalidare tutto.

### 9.4 Q1-Q4 — risolte 2026-12-09 (workflow: docs/code prima, utente solo se indeterminato)

- **Q1 pubblico/privato → PUBBLICO.** Il progetto è MIT open-source: non c'è
  nulla da nascondere. Le "shape crypto" non sono segreti — sono la *forma*
  dell'envelope (quali campi, quale algoritmo), non le chiavi. La sicurezza
  sta nel key material, mai nella segretezza del formato (principio di
  Kerckhoffs — tutta la crittografia moderna pubblica i formati: AES-GCM,
  JWT, TLS sono pubblici). Il repo spec nasce pubblico come tutto il resto.
- **Q2 fixture audit-trail → VARIANTE DI BOILERPLATE, risolto da evidenza
  codice** (non era domanda da utente — errore mio averla posta):
  `boilerplate/src/domain/entities/test_item_entity.ts:22` documenta
  esplicitamente "Audit trail opt-in: add `@AuditTrail()`" e
  `test-items.service.ts:7` ribadisce "audit-columned without a trail.
  Opting into `@AuditTrail()`". Il boilerplate è GIÀ progettato come
  dimostratore canonico dell'opt-in: la fixture trail-enabled è la stessa
  entity con il decorator aggiunto, non un microservizio nuovo.
- **Q3 extraction tooling → TS, confermato per evidenza** (non era domanda
  da utente): vive vicino alla reference implementation TS, la toolchain
  TS esiste, è dev/CI-only e non entra in nessuna immagine brick.
  Cos'è: vedi §9.5.
- **Q4 slicing M1 → dipende dall'esito di questo turno TIC** (risposta
  utente, corretta): il perimetro si decide a TIC chiusa, non prima.

### 9.5 Cos'è l'extraction tooling — spiegazione canonica

Problema: la spec deve descrivere il comportamento REALE del TS, non ciò che
qualcuno ricorda o scrive a mano. Una spec scritta a mano diverge il giorno
stesso (Stripe pre-2019 docet).

Extraction tooling = programmi che **leggono la reference implementation TS
in esecuzione e ne catturano il comportamento osservabile in forma
machine-readable**:

```
ext-meta:    boot boilerplate TS → GET /meta → salva byte-exact in golden/meta/
ext-sql:     entity declaration → intercetta SQL generato dal DAL per ogni
             operazione → salva in golden/sql/ con parametri
ext-http:    harness guida il servizio TS (create/update/errori) → registra
             request/response transcripts in golden/http/
ext-codec:   valori noti → extJsonStringify/parse TS → coppie input/output
             in golden/ext-json/ (+ fuzz corpus)
ext-crypto:  key material finto noto → envelope/sign TS → vettori in
             golden/crypto/ (le chiavi sono fixture finte, mai reali)
```

CI check: ri-esegue l'extraction e fa diff coi golden committati — se la TS
reference evolve e l'output cambia, CI rossa finché qualcuno non decide
umano se il cambio è spec-evolution (aggiorna golden + bump spec version)
o regressione. È il modello Stripe: la spec è estratta, mai hand-written.

- nessun IDL/DSL di authoring entità cross-language;
- nessuna spec hand-written parallela alla reference implementation;
- nessun linguaggio possiede il contratto (TS incluso — è reference, non owner);
- nessun wrapper inter-linguaggio a runtime (ogni port è nativo);
- nessuna conformance opzionale o bypassabile — è release-gate per costruzione;
- nessun artefatto TS nelle immagini brick non-TS (l'harness è dev/CI-only).


---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

### TIC ledger 2026-12-09 (sera) — ratifiche utente e deepening richiesto

- DR-1,2,3,4,5,7,8 ratificate; DR-4: il repo lo crea l'utente quando notificato. DR-6 da rispiegare meglio.
- Q1-evoluzione utente: algoritmo crypto parametrizzabile via config_entry → la spec pubblica non contiene scelte pericolose; shapes+types non sono segreti (Kerckhoffs) — confermato pubblico. Key material MAI nel repo spec (solo fixture finte).
- Q3-deepening richiesto dall'utente: AST vs black-box, tool/tecniche industria per porting contract-parity TS→C# — web research rinviata a turno fresco per budget, registrata come task TIC obbligatorio.
- DR-7 deepening utente: entity declaration in C# deve essere enforced by construction come i decorator TS; chiarire cosa è ported-code vs spec — design question centrale, da trattare nella TIC WS1 con proposta concreta.

### TIC ledger — proposta utente TRANSPILER STRATEGY (2026-12-09, da valutare a budget fresco)

Utente propone 4a strada: transpilatore TS→C# custom (template semi-lavorati + conversione meccanica), codice generato portato nel repo .NET reale con CI, comando manuale inizialmente. Critica implicita: enforcer-by-spec è debole nei punti di mantenimento e può divergere. Q1/Q3/DR-6/DR-7 ratificati con questa lente. VALUTAZIONE INGEGNERISTICA COMPLETA = task TIC obbligatorio prossimo turno: esempi industria (J2ObjC, Haxe, transpiler production-grade), fattibilità sul nostro dialetto TS (decorators/mixins/zod/closures), ruolo spec come oracolo di test anche in questo modello, cosa si transpila vs cosa si scrive a mano, impatto su DR esistenti (DR-5/DR-7 possibilmente da emendare). NON ancora deciso — utente chiede "cazzata?", risposta preliminare data in chat: no, è una strategia legittima da valutare seriamente.


---

## 10. SESSION HANDOFF — stato consolidato, zero ri-lavoro (aggiornato 2026-12-09 sera)

**Leggere questa sezione PER PRIMA in ogni nuova sessione. Tutto ciò che sta
qui è già deciso o già risposto: non riproporlo, non richiederlo, non
ripensarlo. L'unico lavoro aperto è §10.4.**

### 10.1 Decisioni RATIFICATE dall'utente (chiuse, non riaprire)

| # | decisione | stato | note vincolanti |
|---|---|---|---|
| DR-1 | root governa, piani lingua eseguono, root vince i conflitti | ✅ ratificata | — |
| DR-2 | si parte da WS1-COMMONS, non da un linguaggio | ✅ ratificata | ma vedi §10.3: la strategia transpiler può cambiare COSA è il commons, non SE si parte da lì |
| DR-3 | harness = central black-box runner + testee nativi per codec/crypto | ✅ ratificata | — |
| DR-4 | spec repo indipendente `primebrick-fabric-spec` | ✅ ratificata | **il repo lo crea l'utente** — notificarlo quando serve, non crearlo autonomamente |
| DR-5 | extraction prima, spec-first dopo gate esplicito | ✅ ratificata | da emendare SE vince transpiler (vedi §10.3) |
| DR-6 | compliance matrix generata solo da CI, mai a mano, celle +/-/N/A/blank | ✅ ratificata | formato OTel, vedi spiegazione §10.2 FAQ |
| DR-7 | no DSL authoring entità; entity native per linguaggio | ✅ ratificata | CONDIZIONE utente: enforcement by-construction come i decorator TS — non basta "una classe pubblica e speriamo". Il transpiler può risolvere questo alla radice |
| DR-8 | spec semver, ogni package dichiara la specVersion implementata | ✅ ratificata | — |
| Q1 | spec repo PUBBLICO (MIT); crypto shapes ≠ segreti (Kerckhoffs); key material MAI nel repo (solo chiavi finte da fixture); algoritmo crypto può essere parametrizzato via config_entry | ✅ chiusa | niente da nascondere: il contratto è per definizione osservabile da chiunque chiami il sistema |
| Q2 | fixture audit-trail = boilerplate + `@AuditTrail()` (evidenza `test_item_entity.ts:22`) | ✅ chiusa | mai microservizio separato |
| Q3 | extraction tooling in TS | ✅ chiusa | ma vedi §10.3: il punto di vista transpiler riformula il perimetro |
| Q4 | slicing M1 si decide a TIC chiusa, non prima | ✅ chiusa | la TIC si chiude DOPO la decisione strategia §10.4 |

### 10.2 FAQ già risposte — non richiedere

- **"La TIC è chiusa?"** NO. È in corso. Manca la decisione strategia (§10.4).
- **"Cos'è la compliance matrix?"** Tabella feature-rows × language-cols con
  celle `+`(test passa)/`−`(fallisce)/`N/A`/vuoto(ignoto). La scrive SOLO la
  CI ad ogni run — a mano diventa fiction.
- **"Cos'è l'extraction tooling?"** §9.5: programmi TS che fanno girare la
  reference implementation e ne catturano il comportamento in golden
  machine-readable. CI diffa re-extraction vs golden committati.
- **"Cosa sono le 11 superfici?"** §9.1 — census empirico con evidenza.
  S1+S2+S8 (codec/tipi/crypto) costano poco e sono mortali; S3 (SQL) è il
  costo vero; il contratto è ~70% osservabile byte-level, ~30%
  comportamentale (timing/ordering) — il harness è un orchestratore, non un
  diff-runner.
- **"Perché non nascondere le crypto shapes?"** Kerckhoffs: la sicurezza sta
  nelle chiavi, mai nella segretezza del formato. AES/TLS/JWT sono pubblici.
- **"Si parte da root o da commons?"** DR-2: commons. Il root è governance.

### 10.3 La proposta TRANSPILER del utente — il tema aperto centrale

Proposta utente (2026-12-09, verbatim sense): invece di hand-port governato
da spec (enforcer debole, punti di mantenimento divergenti), costruire un
**engine di generazione codice TS→C# custom**: transpiler con template
semi-lavorati che converte le nostre librerie TS in C#, il codice generato
viene portato nel repo .NET reale (lib + CI incluse), noi scriviamo a mano
solo la logica non meccanica. Comando manuale inizialmente, processo da
definire poi. "No diversioni no spec, by design."

Valutazione preliminare già data in chat (NON la decisione):
1. **Non è una cazzata** — precedenti industriali production-grade esistono
   (Google J2ObjC transpila Java→Objective-C per le app Google da anni).
2. **La spec non muore, cambia ruolo**: anche col transpiler serve l'oracolo
   che prova che l'output si comporta identico — golden+conformance diventano
   il TEST della traduzione invece della guida dell'implementazione.
   **L'investimento extraction/golden è invariante: serve in entrambi i mondi.**
3. **Il problema è la semantica non la sintassi**: transpiler TS→C#
   production-grade pubblici praticamente non esistono (dato di fatto
   significativo). Il nostro dialetto usa decorators+reflect-metadata, mixin,
   zod, closures — transpiler al 100% = progetto compilatore. Il punto dolce
   ipotizzato: conversione meccanica del deterministico (codec, crypto,
   contratti, entity metadata) + mano sul plumbing runtime.
4. **DR-7 rafforzata**: il brick-author esterno scrive entity native in C#
   comunque — il transpiler serve per LE NOSTRE librerie, non è DSL imposto.
5. Utente aggiunge: C# con reflection è dinamico quanto basta a load-time,
   quindi con la sua direzione il problema dinamismo sparisce.

### 10.4 PROSSIMO PASSO — ✅ SUPERSEDED 2026-12-09 tarda (tutto eseguito: ricerca §11, census §11.2, decision matrix §11.5, ratifica C+D §12). Il puntatore corrente è §16.

*Contenuto storico conservato sotto per riferimento:*

**Obiettivo della prossima sessione: chiudere la strategia con decisione
utente informata. Niente implementazione.**

1. **Web research transpiler/porting industria** (obbligatoria, mai fatta):
   - come funziona J2ObjC e perché Google lo mantiene — cosa copre e cosa no;
   - fallimenti storici Bridge.NET/JSIL/Sharpen — PERCHÉ sono morti;
   - esistono transpiler TS→C#? stato reale 2025/2026;
   - come Temporal/gRPC mantengono semantica condivisa multi-linguaggio senza
     transpiler (loro perché no?);
   - pattern "source translator + hand-written runtime shell" — chi lo usa.
2. **Census del nostro dialetto TS** (evidence-based, nei repo reali):
   inventario dei costrutti usati in `primebrick-v3-core`, `primebrick-dal-v3`,
   `primebrick-v3-sdk` — decorators, reflect-metadata, mixin functions, zod,
   branded types, closures, async iterators, generators, nominal typing.
   Per ognuno: transpilabile meccanicamente in C# sì/no/con-template.
   Output: percentuale stimata di codice meccanicamente convertibile per
   package — il numero che decide.
3. **Produrre decision matrix** transpiler vs hand-port-vs-hybrid con costi,
   rischi, impatto su DR-5/DR-7, e raccomandazione motivata.
4. **Presentare all'utente per la decisione finale.** Solo dopo: TIC chiusa,
   slicing M1, ed eventualmente PROCEED su WS1.

### 10.5 Vincoli trasversali già decisi — valgono in ogni scenario

- supply-chain nativa per linguaggio (pip/NuGet/base-image), zero artefatti
  TS nelle immagini brick — anche col transpiler, l'output è C# puro;
- golden vectors language-neutral esistono comunque (oracolo);
- fixture: webhook lifecycle + boilerplate entity/data + variante
  @AuditTrail; emailsender solo hardening successivo;
- pilot C# = clone boilerplate, non emailsender;
- .NET 10 LTS target, SDK da pinnare (macchina locale ha solo SDK 9);
- niente EF Core/MVC/appsettings-business-config/Newtonsoft nel mondo C#;
- audit columns ≠ audit trail; census route dal codice non dalle docs stale
  ("12 azioni" falso, esiste bulkUpdate);
- ext-json: bigint bare-number + strict parser, NON string-marker stile
  protobuf (divergenza documentata e voluta);
- Decimal exact `"N.Nd"` arbitrary precision — CLR decimal insufficiente,
  serve PrimeBrick.Decimal BigInteger+scale.


---

## 11. Valutazione TRANSPILER STRATEGY — TIC evidence-based (2026-12-09)

### 11.1 Evidenze industria (fonti primarie verificate)

**J2ObjC (Google, production da 2012, alive)** — developers.google.com/j2objc:
- transpila Java→ObjC solo per logica non-UI; UI sempre nativa mai transpilata;
- Inbox by Gmail: ~70% codice condiviso SOLO perché progettato per condivisione
  dall'inizio ("designed to share code from its beginning") — retrofit raro;
- source-to-source scelto apposta: output ispezionabile/compilabile dalla
  toolchain nativa, "no editing of the generated files";
- anche per Google resta "beta quality — new projects find new bugs";
- regola dei limiti: "get close to the impossible" — scope ridotto alle
  necessità reali, mai completezza.

**Il cimitero: Bridge.NET, JSIL, SharpKit (tutti morti/archiviati)** — github:
- JSIL archiviato (380 open issues), Bridge.NET archiviato ("no longer under
  active development"), SharpKit stale da anni;
- causa strutturale: transpiler generalisti muoiono di manutenzione — la long
  tail di semantica linguaggio + mapping librerie runtime è illimitata, e i
  team piccoli collassano. Sopravvive solo chi ha funding permanente (Google)
  E scope ruthlessly ridotto.

**TS→C# oggi: niente di production-grade** — census strumenti:
- rollrat/typescript-to-csharp-transpiler (5 star, toy), Luiz-Monad fork
  (2 star, morto), southworks/codeverter (26 star, sperimentale);
- **Tsonic** (tsonic.org, nuovo, experimental ma architettura seria):
  evidence-driven compiler, MA rifiuta esplicitamente per design:
  runtime reflection fallback, dynamic member lookup, eval/Proxy, e **non
  supporta decorators/reflect-metadata** — esattamente i pilastri del nostro
  metadata system. Cita: "does not fall back to runtime reflection, arbitrary
  member lookup, dynamic invocation". Conferma: anche il miglior transpiler
  moderno considera il nostro dialetto fuori scope per scelta deliberata.

**Perché Temporal/gRPC non transpilano**: hanno SDK hand-written per linguaggio
+ conformance suite condivisa (sdk-features/interop matrix). Il loro codice è
dominato da runtime plumbing (networking, threading, I/O) che è intrinsecamente
piattaforma-specifico — il valore del transpiler sarebbe basso proprio dove il
rischio è alto. Lezione: il plumbing si riscrive sempre a mano; la domanda è
solo quanta LOGICA CONDIVISA resta.

### 11.2 Census empirico del nostro dialetto (repo reali, 2026-12-09)

| package | files | LOC src (no test) | note strutturali |
|---|---|---|---|
| primebrick-v3-core | 38 | 7.419 | zero I/O, zero decorator, pure types+functions — il layer PIÙ meccanico |
| primebrick-dal-v3 | 67 | 23.366 | meta 4.9k (decorators+metadata), repository 5.4k (SQL gen), query 1.2k, migrations 1.1k |
| primebrick-v3-sdk | 127 | 22.621 | http 4.2k, auth 2.8k, nats 2.7k, config 1k — dominato da runtime plumbing Node/express/nats.js |
| **totale** | | **~53.4k** | |

Costrutti dialetto (contati, non stimati):
- mixin class factories `Auditable<TBase extends EntityCtor>(Base)` →
  `entity-base.ts:43,66,82` — composizione runtime di classi: in C# non
  esiste (no multiple inheritance); equivalente = gerarchie pre-composte
  (`DeletableAuditableEntityBase`) o source generators;
- decorator definitions concentrate in UN file (`meta/entity-decorators.ts`,
  800+ righe); reflect-metadata reads concentrati: 2 file in dal, 9 in sdk —
  **la seam di reflection è stretta e ben delimitata**;
- dynamic property access `obj[key]`: ~107 core, ~323 dal, ~298 sdk — diffuso;
- `as any`/`as unknown`: 19/81/92 — type-system escape hatch frequente;
- zod quasi assente nelle lib (1 file sdk) — la validazione è custom.

### 11.3 L'insight strutturale decisivo

Il codice si ripartisce in tre classi con natura diversa:

| classe | cosa | quota stim. | destino in QUALUNQUE strategia |
|---|---|---|---|
| **A — logica portabile pura** | ext-json, crypto, decimal, type-mapping, SQL generation, validation, error taxonomy, meta derivation, migration format | ~35-45% | transpilabile/generabile: è deterministica, I/O-free |
| **B — runtime plumbing** | http server chain, NATS wiring, lifecycle, auth header extraction, telemetry, cache redis, sse | ~40-50% | **riscrittura nativa a mano in OGNI scenario** — è glue verso ASP.NET/Npgsql/NATS.Net: transpilare `nats.connect()` in NATS.Net non è conversione, è reinvenzione. Regola J2ObjC: la "UI" resta nativa |
| **C — seam metadata** | decorators, mixin composition, reflect-metadata registry | ~10-15% | né A né B: va PROGETTATO per-linguaggio (attributi+reflection C#, decoratori Python) perché definisce la DX del brick-author |

Conseguenza: il transpiler puro copre al massimo la classe A. Il resto è
mano comunque. La strategia non è "transpiler sì/no" — è "come copriamo A,
e come governiamo B+C".

### 11.4 Le opzioni valutate

**OPZ-A — hand-port + spec conformance (piano originario)**
- costo: porting manuale guidato da spec/golden; sync = conformance CI a posteriori;
- pro: qualità nativa massima, zero progetto-tooling, DX idiomatica;
- contro: due mani scrivono due volte; drift certo nel tempo anche con CI
  (la CI lo RILEVA, non lo IMPEDISCE); critica utente corretta: enforcement
  debole nei punti di mantenimento.

**OPZ-B — transpiler deterministico custom TS→C#**
- costo: progetto-compilatore — anche scoped, mesi prima del primo output
  utile + manutenzione permanente (lezione cimitero);
- pro: single-source vero;
- contro: il nostro dialetto è ostile per design (decorators/mixin/dynamic);
  richiede refactoring esagonale del TS esistente come prerequisito;
  diventeremmo una compiler company — scope creep mortale. **RIFIUTATA.**

**OPZ-C — conversione LLM-assisted ripetibile + oracolo golden (ibrido moderno)**
- il "transpiler" è una pipeline: template/regole di conversione per modulo
  + esecuzione LLM + post-processing meccanico + loop di verifica golden;
  TS resta source of truth della classe A; output mai hand-edited; conversione
  ripetibile come comando manuale poi processo;
- pro: nessun progetto-compilatore; gestisce semantic mapping (decorator→
  attribute, mixin→gerarchia pre-composta); l'oracolo golden cattura gli
  errori; match 2026 reality; è ESATTAMENTE la visione utente "template
  semi-lavorati per velocizzare";
- contro: non-determinismo — mitigato da oracle + review, ma mai zero;
  disciplina assoluta "mai editare il generato"; copertura parziale onesta
  (classe A quasi tutta, C parziale, B mai).

**OPZ-D — generatori narrow-domain deterministici per artefatti dichiarativi**
- non un transpiler: generatori piccoli che consumano IR estratto (AST parse
  delle entity/contract/error tables/action vocabulary) ed emettono per ogni
  linguaggio i soli artefatti dichiarativi (types, contracts, error codes,
  vocabulary) — deterministico, economico, verificabile byte-exact;
- pro: deterministico puro, costo basso, copre le superfici più drift-prone
  (contratti condivisi, tabelle);
- contro: copre solo il dichiarativo — la logica imperativa resta scoperta.

### 11.5 Decision matrix

| criterio | OPZ-A hand-port | OPZ-B transpiler | OPZ-C LLM-pipeline | OPZ-D narrow-gen |
|---|---|---|---|---|
| costo iniziale | alto (53k LOC equivalenti) | molto alto (compilatore) | medio (pipeline+template) | basso-medio |
| manutenzione permanente | alta (2 mani) | altissima (cimitero) | media (template+oracle) | bassa |
| copertura classe A | manuale | ~totale dopo refactor | alta | parziale (dichiarativo) |
| copertura classe B | manuale | zero comunque | zero comunque | zero |
| qualità idiomatica output | massima | bassa-media | media-alta (guidata da template) | alta (template curati) |
| rischio drift classe A | alto nel tempo | ~zero | basso (regeneration+CI) | ~zero sul coperto |
| rischio progetto | medio | mortale | medio | basso |
| time-to-first-value | medio | mai/lontano | veloce | veloce |

### 11.6 Raccomandazione motivata — HYBRID C+D sopra invariante golden

**OPZ-D + OPZ-C combinati, con la classe B sempre hand-written nativa:**

1. **WS1 commons invariato e primo** — golden/harness/spec sono l'oracolo universale: in questo modello sono il TEST della conversione. L'investimento è identico in ogni scenario (ratificato invariante in §10.5).
2. **Generatori narrow-domain (D) per il dichiarativo** — contracts, types, error tables, action vocabulary, config schema: IR estratto da AST TS → emissione deterministica per linguaggio. Economico, deterministico, byte-verificabile.
3. **Pipeline LLM-assisted (C) per la logica imperativa portabile** — ext-json, crypto, decimal, SQL generation, write-path semantics: template per modulo, conversione ripetibile, output mai editato a mano, loop oracle finché golden verdi. Comando manuale ora, processo CI dopo.
4. **Shell nativa hand-written (B) una volta per linguaggio** — ASP.NET/Npgsql/NATS.Net wiring: thin, stabile, contract-driven. È la "UI layer" della regola J2ObjC: nativa per sempre; non è drift perché è thin e la sua correttezza è interamente misurata dal conformance harness.
5. **Metadata seam progettato per linguaggio** — attributi C# + reflection che producono lo stesso metadata object model; la FORMA del metadata è golden-testata, il meccanismo è nativo.

**Perché non il transpiler puro**: cimitero Bridge/JSIL + Tsonic che rifiuta il nostro dialetto per design + classe B non transpilabile comunque = costo massimo per coprire solo la classe A.

**Perché non hand-port puro**: la critica utente è corretta — enforcement-by-spec è debole nei punti di mantenimento; C+D spostano la sincronizzazione da "rilevata a posteriori" a "rigenerata a monte" per la parte coperta.

**Onestà sui limiti**: la conversione LLM non è deterministica — disciplina: output mai hand-edited, oracle verde obbligatorio, diff del generato reviewato da umano ad ogni regeneration. E shell B + metadata seam restano hand-written: per loro il conformance harness è l'unica difesa — che è esattamente ciò per cui esiste.

### 11.7 Impatto sulle DR (proposte di emendamento — utente decide)

- DR-5 (extraction→spec-first): emendare — la spec resta oracolo/test ma la sincronizzazione della classe A avviene per regeneration, non per conformità disciplinare. La fase-2 spec-first si applica ai CONTRATTI; il codice classe A segue regeneration.
- DR-7: confermata e risolta per costruzione — il brick-author C# scrive classi native con attributi (reflection load-time = dinamismo sufficiente, come osservato dall'utente); il problema dinamismo sparisce perché la seam è progettata nativa, non transpilata.
- Nuova DR-9 proposta: **il codice generato/converso non si edita mai a mano**; ogni fix si fa nel template o nel sorgente TS; violazione = drift reintrodotto.
- Nuova DR-10 proposta: la shell nativa B è thin per costruzione — logica business vietata dentro il plumbing; se serve logica condivisa, risale in classe A e viene coperta da C/D.

### 11.8 Attesa decisione utente

Questa valutazione è completa come analisi. La decisione strategica (HYBRID C+D raccomandato vs OPZ-A originario vs altro) è dell'utente. Dopo la decisione: TIC chiusa, slicing M1, eventualmente PROCEED WS1.



---

## 12. Raffinamento strategia — architettura unificata AST-skeleton + fragment synthesis (ratifica utente 2026-12-09, ricerca validante)

### 12.1 Decisione utente

C+D approvato (punti 1-5 di §11.6), MA con raffinamento della componente LLM:
non conversione LLM di file interi — **AST deterministico ricostruisce lo
scheletro nel linguaggio target; LLM (o altro) solo per porzioni di codice
estratte da inserire nella struttura**. Domanda utente: "cazzata? magari sul
web ci sono tecniche migliori che fanno più o meno questo?"

Risposta verificata: **non è cazzata — è il pattern raccomandato dalla
letteratura corrente**. Evidenze:

- **MoProCo (Springer, Software and Systems Modeling 2026)**: pipeline hybrid
  identica — fase 1 trasformazione DETERMINISTICA produce package structure,
  dichiarazioni classi/interface/enum, attributi e method signatures; i metodi
  senza implementazione diventano skeleton con la specifica come commento;
  fase 2 LLM sintetizza SOLO i fragment mancanti — testualmente "intentionally
  non-deterministic and **restricted in scope to small, well-defined generation
  tasks, thereby limiting the impact of LLM variability**"; fase 3 human
  feedback con **back-propagation**: il fragment accettato diventa persistente/
  deterministico nel modello. È l'architettura utente quasi parola per parola.
- **HAMEL (API migration framework, APSEC26)**: regole Condition-Action con
  manipolazione AST deterministica; "Strict Isomorphisms (Low Complexity,
  **Bypassing LLM**)" — gli isomorfismi noti NON passano mai per l'LLM; LLM
  solo per i casi di complessità alta. Tre tier di conversione, non due.
- **C2RustXW (arxiv 2603)**: program-structure-aware translation — symbol
  resolution via global symbol table, type correction, import completion
  come regole deterministiche attorno al core di traduzione.
- **Hybrid EMF codegen (arxiv 2512)**: serializza AST, LLM completa fragments,
  sostituzione chirurgica minimale per evitare modifiche indesiderate.
- **ITNotes JS→TS migration pipeline**: AST injection + compiler validation
  loop come gate.

### 12.2 Architettura unificata risultante — UNA pipeline, tre tier

Il raffinamento Fonde OPZ-D e OPZ-C in un solo engine (non due meccanismi):

```
STAGE 1 — PARSE:      AST TypeScript via ts-morph / TS compiler API
STAGE 2 — IR:         modello intermedio dei moduli (classi, membri, signature,
                      tipi, decoratori, dipendenze) — narrow-domain IR
STAGE 3 — SKELETON:   emissione deterministica per linguaggio: classi,
                      attributi (da decorators), signature, properties,
                      gerarchie pre-composte (da mixin) — MAI LLM qui
STAGE 4 — BODIES, tre tier in ordine:
  T1 strict isomorphism: regole AST→AST deterministiche per pattern noti
     (es. throw new DalError(...) → throw new DalError(...), string template
     → interpolazione) — HAMEL style, bypassa sempre LLM
  T2 idiomi Primebrick: trasformazioni deterministiche custom per i nostri
     pattern (ext-json calls, metadata reads, error shapes)
  T3 LLM fragments: SOLO i residui — frammenti piccoli e ben definiti con
     contesto strutturale nel prompt (MoProCo); output woven nell'AST,
     mai file-level regeneration
STAGE 5 — GATES:      dotnet build (compiler validation loop) + golden oracle
                      comportamentale + review umana con back-propagation
                      (fragment accettato → frozen rule/snapshot)
```

### 12.3 Proprietà decisive dell'architettura

1. **Determinismo massimizzato per costruzione**: tutto ciò che è struttura è
   deterministico; l'LLM è confinato in frammenti piccoli dove la variabilità
   è limitata e l'oracle la cattura. La critica "LLM non deterministico"
   trova la sua risposta ingegneristica esatta.
2. **T3 è shrinking**: ogni fragment accettato e frozen riduce il residuo LLM
   delle run successive — la pipeline converge verso il deterministico invece
   di dipendervi per sempre.
3. **IR una sola volta**: lo stesso AST parse alimenta skeleton emission,
   generatori narrow-domain (D è ora semplicemente il caso tutto-dichiarativo
   della stessa pipeline), compliance scanner, extraction tooling. Un parse,
   molti consumatori.
4. **B resta intoccata**: la shell runtime plumbing è hand-written nativa —
   la pipeline non la riguarda mai.
5. **Strumenti**: ts-morph (TS AST, standard industria) → IR proprio →
   emitter per linguaggio (C# via Roslyn-style templates o text templating
   curato). Nessun framework transpiler generalista — il cimitero insegna.

### 12.4 Impatto finale sulle DR

- DR-5 emendata come da §11.7, CON aggiunta: la pipeline è uno strumento del
  programma polyglot, vive in tooling proprio (repo o package decidere in
  TOC WS1) — non è infrastruttura usa-e-getta.
- DR-9/DR-10 confermate; si aggiunge DR-11 proposta: **l'LLM non emette mai
  struttura** — solo body fragments dentro skeleton deterministico; emissione
  strutturale via LLM = violation della pipeline.
- La domanda "cosa è codice ported e cosa è spec" trova risposta definitiva:
  IR+golden+spec = il contratto; skeleton+bodies T1/T2 = conversione
  deterministica; bodies T3 = conversione assistita; shell B = nativo.

### 12.5 Stato decisionale

Strategia chiusa salvo veto utente su questo raffinamento scritto. Restano
aperte SOLO: slicing M1 dettagliato + design pipeline (scope TIC WS1 dopo
PROCEED). La TIC di programma root può chiudersi con la ratifica di §12.



---

## 13. WS1-M1 slicing dettagliato — extraction baseline (TIC chiusa, primo TOC slice)

### 13.1 Evidenza già prodotta (2026-12-09 — primo artefatto reale del programma)

**Extraction spike ext-json eseguita sul codec reference vero** — staging
`D:\git\primebrick\fabric-spec-staging\` (fuori dai repo, in attesa del
repo spec): `tools/extract-ext-json.ts` importa `primebrick-v3-core/src/ext-json.ts`
e cattura `golden/ext-json/vectors.json`: **20 ser + 15 des + 10 neg = 45
vettori, 0 failure, roundtrip stabili**. Comportamenti critici verificati
byte-exact nel golden:
- RFC7807 `status` resta number dentro problem-details, bigint altrove (shape-scoped exception);
- `1e3` → `1000n`, `1.0` → `1n` (e-notation/decimal-point ints diventano bigint);
- int huge exact `123456789012345678901234567890` via digit strings;
- bigint serializzato bare number `{"v":9007199254740993}` — mai string-marker;
- duplicate key rejected con errore posizionale `ext-json: duplicate key "a" @11`.
Lezione di processo registrata: escaping annidato in sorgente si rompe nei
layer di trasporto — le stringhe di test con escape si costruiscono
programmaticamente (char codes), mai letterali a mano. Vale per tutti gli
extractor futuri. Formato vettori: tagged descriptors `{"k":"bigint","v":"..."}`
perché JSON non può portare bigint — decisione pragmatica documentata, rivedibile
prima del freeze del formato in M1-exit.

### 13.2 Task breakdown M1 (una riga per task)

| # | task | deliverable | dipendenza | stato |
|---|---|---|---|---|
| M1.0 | repo creato dall'utente + governance activation completa | repo attivo: AGENTS.md, docs/, rules, gitflow enforced, spec 11/11 | — | ✅ done 2026-12-09 — bootstrap chiuso via gitflow finish, audit clean |
| M1.1 | ext-json golden + extractor | golden/ext-json/vectors.json 45 vettori + tools/extract-ext-json.ts | — | ✅ done 2026-12-09 — oracle byte-identico spec-verified nel repo |
| M1.2 | crypto envelope golden (S8) | `golden/crypto/vectors.json` + `tools/extract-crypto.ts` | — | ✅ done staging 2026-12-09 |
| M1.3 | meta extraction (S4) | `golden/meta/test_item.json` + `tools/extract-meta.ts` | — | ✅ done 2026-12-09 (in-process, auth-invariante — §15.2); suite repo 18/18 |
| M1.3b | sdk seam entityMeta sidecar + regression spec | sdk entity-router.ts + entity-meta-sidecar.test.ts 4/4 | — | ✅ done 2026-12-09 (sdk d0339d9+7297863) — spec-first violation rimediata, regola permanente in §16.5 |
| M1.4 | harness skeleton v0 — runner + testee protocol + negative-proof | harness/run.ts + testee-protocol.md + 2 testees + specs/harness.spec.ts 5/5 | M1.1 | ✅ done 2026-12-09 — oracle loop chiuso; golden format fix ser-input (§16.9) |
| M1.5 | formato golden canonico frozen + manifest semver per superficie | `spec/golden-format.md` + `spec/manifest.json` | M1.1+M1.4 | ✅ done 2026-12-09 — fabric-spec 48e8971 → merge c985d93 develop; spec 11/11, suite 48/48, extraction pure-function |
| M1.6 | primo spec chapter ext-json scritto da evidenza extraction (RFC2119 keywords, cita i vettori) | `spec/ext-json.md` | M1.1 | ✅ done 2026-12-09 — fabric-spec 4b0f08f → merge 6fdb5b1 develop; spec 14/14, suite 37/37 |
| M1.7 | type-mapping golden (S2): conversione/hydration table dal DAL reale per ogni pg type | `golden/type-mapping/` | census dal types | ✅ done 2026-12-10 — RED 0/6→GREEN 6/6, suite 54/54, oracle byte-identico, execution log §20.7bis |
| M1.8 | CI check extraction-diff: re-run extractor, diff vs golden committati | workflow nel repo spec | M1.0 | ✅ done 2026-12-10 — design corretto §22 (no CI, locale), cc8a108 → merge 34831ac |

**Exit criteria M1**: oracle loop chiuso su TS (M1.4 verde), golden S1+S8+S4
committati, formato frozen (M1.5), spec chapter ext-json pubblicato. Solo dopo
M1 si apre il discorso testee Python/C# (M2/M3).

### 13.3 Notifica dipendenza utente

Per DR-4 il repo lo crea l'utente. Richiesta notificata 2026-12-09:
**creare repo pubblico `primebrick-fabric-spec` (MIT, vuoto, niente template)** —
lo staging `fabric-spec-staging` vi migra in un'unica PR iniziale. Nel frattempo
l'estrazione prosegue in staging senza blocco.


---

## 14. M1.0 — attivazione repo primebrick-v3-fabric-spec (2026-12-09 notte)

### 14.1 Stato empirico verificato

Repo creato dall'utente: `D:gitprimebrickprimebrick-v3-fabric-spec`, remote
`github.com/michaelsogos/primebrick-v3-fabric-spec`, solo branch `main` con
initial commit (LICENSE MIT), tree pulito. Nome reale = `primebrick-v3-fabric-spec`
(il piano diceva `primebrick-fabric-spec` — tutte le reference si intendono aggiornate
al nome reale).

### 14.2 Doc receipts (doc:line — letti prima di agire)

| doc:line | cosa prescrive | come si applica |
|---|---|---|
| dal docs/gitflow.md:1-8 | commit push immediato, sempre | ogni commit del repo pushato subito |
| dal docs/gitflow.md:10-23 | chiusura branch SOLO via `bun ../primebrick-v3-sdk/tools/gitflow.ts finish` | bootstrap si chiude col tool governato |
| dal docs/gitflow.md:34-42 | install-hooks wires core.hooksPath → primebrick-v3-sdk/tools/githooks; audit fallisce se manca | primo passo meccanico: install-hooks nel repo nuovo |
| dal docs/gitflow.md:44-46 | main/develop merge-only, mai commit diretti | tutto il bootstrap su feature branch |
| sdk tools/gitflow.ts:19-32 | invarianti audit: max 1 work branch, orphan=STOP, no unpushed, remote max main+develop+1 | spec verifica audit exit 0 |
| sdk tools/gitflow.ts:34-38 | usage: audit / finish / install-hooks | interfaccia completa del tool |
| sdk tools/githooks/pre-commit:1-15 | blocco fisico commit su main/develop (MERGE_HEAD esente) | enforcement gia esistente, solo da wirecare |
| dal docs/ai/workflow.md (intero) | TIC/TOC, plan-first, ledger, empirical-or-nothing, tests-are-deliverables, doubt protocol | copiato verbatim — repo-neutral |
| dal docs/ai/commit-verification.md:7-30 | commit ogni turno, typecheck+runtime prima, piano aggiornato prima del commit | copiato verbatim |
| dal docs/ai/enforcement-over-verification.md:1-27 | enforcement a costruzione/lint, mai test come gate primario | copiato verbatim; goldens LF-enforced via .gitattributes (costruzione, non convenzione) |
| dal docs/ai/temp-files.md, file-operations.md, always-check-rules-first.md | hygiene operativa agente | copiati verbatim |
| dal docs/ai/package-versioning.md:8-20 | versioni fisse, mai range | copiato verbatim — package.json zero-dep ma la regola vale dal giorno zero |
| dal docs/ai/dev-server.md:1-14 | variante library: no dev server, agente possiede lifecycle processi | adattato: spec-repo senza server, extraction tools own their runs |
| workspace AGENTS.md | plan files in workspace, commit trailer format, enforcement-over-verification | trailer Devin su ogni commit |

### 14.3 End-user risultato (chi è l utente: developer/agente che clona il repo)

1. Clona → trova AGENTS.md che spiega cosa è il repo e come si lavora, coerente coi comandi reali.
2. I golden artifact ci sono e gli extractor **rieseguiti rigenerano byte-identico** (oracle property).
3. Gitflow enforcement fisico attivo: commit su main/develop rifiutato, audit verde.
4. Le regole .devin/rules puntano a doc canonici esistenti — zero link rotti.

### 14.4 RED spec design

`specs/repo-governance.spec.ts` (bun test, persistente, canonica):
- governance files esistono con sezioni obbligatorie (AGENTS.md: Documentation is the contract, commit cadence, GitFlow);
- .devin/rules/* puntano a docs/ai esistenti (zero broken pointers);
- golden/ext-json 45 vettori + golden/crypto presenti;
- extractor ext-json+crypto rieseguiti → output byte-identico ai committati;
- package.json senza range versions;
- `gitflow audit` exit 0.

### 14.5 Sequenza bootstrap (rispetta gitflow dal primo commit)

1. git config gitflow standard (master→main, develop, prefixes, no-ff) + install-hooks
2. develop da main, push; feature/repo-bootstrap da develop
3. RED spec → run → rosso dimostrato
4. implementazione: AGENTS.md, README, docs/, .devin/rules/, package.json (0.1.0 private, zero dep), .gitattributes (LF enforced — byte-fidelity golden per costruzione), .gitignore, migrazione staging→golden/+tools/
5. GREEN + prova del 9 (rilettura da agente nuovo: seguire AGENTS.md letteralmente)
6. commit+push, gitflow finish governato, audit finale



---

## 15. M1.3 — meta extraction (2026-12-09 notte, tarda)

### 15.1 Doc receipts (doc:line — letti prima di agire)

| doc:line | cosa prescrive | conseguenza |
|---|---|---|
| sdk docs/dev-guide/entity-router.mdx:20-40 | tabella azioni: route esiste IFF permission dichiarata; meta = assembled meta + derived actions | il meta servito non è l'oggetto dichiarato: è derivato a construction |
| sdk docs/dev-guide/entity-router.mdx:41 | meta.actions derivato dai registered ops col vocabolario canonico; ops non registrate → enabled:false | extraction DEVE invocare la derivation reale, mai replicarla |
| boilerplate entities-route.ts:44-63 | dichiarazione reale: meta readPerms AUTHENTICATED_USER, write ADMIN; decls passate a makeServiceRoutes | la config di extraction è boilerplateEntityDecls[0] — oggetto reale |
| boilerplate test-item.meta.ts:31-44 | testItemMeta = withColumnConstraints(decl, TestItemEntity) — già arricchito a import-time (audit cols auto-derivate) | il base object è import-time deterministico |
| sdk entity-router.ts:631-646 | assembleMeta puro: spread meta + display_name + collaboration + deriveActions + facets — zero I/O zero auth | assembly è una funzione pura della config — extraction in-process è fedele al 100% |
| sdk entity-router.ts:717 | handler meta = `async () => assembleMeta(config, registered)` — closure senza request | AUTH-INVARIANTE a livello di codice: il body non dipende dall'utente |
| probe empirico 2026-12-09 | GET /api/v1/entities/test_item/meta su 3003-3007 → 401 ovunque | HTTP extraction richiederebbe la chain edge-signing/OIDC intera |

### 15.2 Decisione architetturale (motivata, non comoda)

**Extraction in-process, non HTTP.** Non una scorciatoia: il body di /meta è
dimostrato auth-invariante (handler senza request, assembly pura) — la cattura
HTTP non aggiungerebbe NESSUNA informazione sul contenuto. Il transport è già
contrattualizzato a parte (S1 ext-json vectors); la gating auth è proprietà
comportamentale da harness di conformance (DR-3, M1.4+), non da golden bytes.
L'estrattore invoca la REAL chain: boilerplateEntityDecls[0] → makeEntityRouter →
meta route handler → extJsonStringify. Zero replicazione di logica.
Se in futuro il meta diventasse user-variante, questa estrazione va rivista —
registrato come invariante nel golden manifest.

### 15.3 RED spec design (end-user: implementazione Python/C# che confronta)

`golden/meta/test_item.json` — l'oggetto servito byte-exact (ext-json canonical).
Spec: specs/meta-extraction.spec.ts — il golden contiene le proprietà contrattuali
chiave: entity=test_item, uid=uuid, actions derivate col vocabolario canonico,
collaboration.enabled coerente con auditable, colonne audit auto-derivate presenti,
display_name risolto, riesecuzione byte-identica.



---

## 16. M1.4 — harness skeleton v0 (TIC slicing completo, pronto per PROCEED)

### 16.1 Doc receipts (doc:line)

| doc:line | cosa prescrive | applicazione |
|---|---|---|
| root plan DR-3 (§4) | central black-box runner + native subprocess testees per linguaggio; harness mai dentro immagini produzione | il harness vive in `harness/` del repo spec; testee = subprocess stdio |
| root plan §2.8 (protobuf lesson) | central runner + per-language testee, failure list pubblica | batch protocol JSON-lines su stdio — stesso shape protobuf conformance |
| root plan §2.3 (Temporal sdk-features) | stessa feature in ogni linguaggio, un runner, matrix | il runner è unico, i testee si aggiungono per linguaggio |
| golden/ext-json/vectors.json (artifact) | 20 ser + 15 des + 10 neg, tagged descriptors | input del runner — formato di input |
| sdk entity-router seam (M1.3b) | la reference si interroga via sidecar, mai replicando logica | il testee TS è thin adapter sulla reference implementation |
| workflow tests-are-deliverables | probe = spec persistente canonica | specs/harness.spec.ts nel repo spec |
| stop-gate lesson M1.3b | anche seam additive piccole sono superficie comportamentale | spec RED prima di OGNI edit implementativo, nessuna eccezione di taglia |

### 16.2 Lo scopo onesto di v0

Il testee TS è la reference stessa da cui i golden sono stati estratti — il loop
sarà trivialmente verde. **Non è circolarità inutile: è la calibrazione dello
strumento.** v0 prova che il harness (protocollo, comparazione, report) funziona
end-to-end su un implementation nota-good prima di puntarlo su Python/C# — e la
prova negativa (testee corrotto → verdict rosso) dimostra che il harness SA
fallire. Un harness che non può fallire non prova niente — stessa dottrina del
sign-in spec inversion.

### 16.3 Testee protocol v0 (il contratto che Python/C# implementeranno)

Batch JSON-lines su stdio — un processo testee per run di superficie:

```
runner → testee stdin:   {"id":"ser/int-small","op":"ser","input":{"k":"object","v":{...}}}
                         {"id":"des/huge-int-exact","op":"des","input":{"k":"wire","v":"{...}"}}
                         {"id":"neg/duplicate-key","op":"des","input":{"k":"wire","v":"..."}}
testee → stdout:         {"id":"ser/int-small","ok":true,"output":{"k":"wire","v":"{\"v\":42}"}}
                         {"id":"des/huge-int-exact","ok":true,"output":{"k":"object","v":{...tagged...}}}
                         {"id":"neg/duplicate-key","ok":false,"error":"ext-json: duplicate key \"a\" @11"}
```

- `op=ser`: input = tagged descriptor value → decode a valori nativi (bigint!) → serialize → output wire string.
- `op=des`: input = wire string → parse → output = tagged descriptor del valore risultante.
- Errore atteso (neg): `ok:false` + `error` stringa — il testee NON decide cosa è atteso, riporta e basta.
- Il tagged-descriptor codec è contratto condiviso — ogni linguaggio lo implementa nel suo testee (è piccolo e chiuso).

### 16.4 Comparison semantics (decisioni risolte in TIC, non deferite)

| caso | confronto | motivazione |
|---|---|---|
| ser | wire string byte-exact | la serializzazione canonica è il contratto |
| des | deep equality order-sensitive dei tagged descriptors | key order = wire order, è contratto ext-json |
| neg | substring match da `ext-json:` in poi | il prefisso `SyntaxError:` è engine-specifico JS, NON contrattuale; il corpo messaggio dopo il marker è library-controlled e contrattuale. Evidenza nei vectors: il prefix catturato è `SyntaxError: ext-json: duplicate key...` — la parte contrattuale inizia al marker |

**Design point risolto qui**: errori che NON portano il marker `ext-json:` (throw interni
di JSON.parse nativo stage-2) non sono testo contrattuale — per quei casi il contratto è solo
"throws". Census empirico al momento del wiring: se un vector neg ha prefix senza marker, il
runner declassa il confronto a throws-only e lo annota nel report.

### 16.5 Process lesson embedded (stop-gate 2026-12-09)

**SPEC-FIRST non ha taglia minima.** La seam sdk entityMeta (15 righe additive) è stata
implementata senza spec prima — stop-gate corretto. Regola permanente del programma:
ogni modifica a qualsiasi repo, anche di una riga, anche additiva, ha la sua spec
end-user RED prima. Nessuna eccezione per "non-comportamentale" senza spiegazione
esplicita all'utente.

### 16.6 RED spec design (end-user: chiunque legge il verdict report)

`specs/harness.spec.ts`:
1. runner exit 0 contro testee TS reference su ext-json vectors — tutti i 45 casi pass;
2. ser byte-exact, des structural, neg marker-match (regole §16.4);
3. **negative-proof**: runner contro testee-corrupted fixture → exit non-zero + il case id corretto nel report — il harness sa fallire;
4. report JSON scritto con shape contrattuale (testee identity, per-case verdicts, totals, timestamp);
5. byte-determinismo: due run identici → report identico mascherando timestamp.

### 16.7 Task breakdown

| # | task | deliverable |
|---|---|---|
| M1.4a | testee-protocol.md — il contratto in prosa (diventa spec chapter) | `harness/testee-protocol.md` |
| M1.4b | ts testee adapter — thin stdin/stdout loop sulla reference | `harness/testees/ts/ext-json-testee.ts` |
| M1.4c | runner: load vectors, spawn testee, compare §16.4, verdict report | `harness/run.ts` |
| M1.4d | corrupted testee fixture per negative-proof | `harness/testees/corrupted/` |
| M1.4e | RED spec → implementazione → GREEN → prova report end-user | specs/harness.spec.ts 5/5 |

Reports in `harness/out/` — gitignored (output artifacts); lo shape è contratto, i contenuti no.

### 16.9 Formato golden — gap trovato in esecuzione M1.4 (2026-12-09, pre-implementazione)

`ser` vectors portano solo `{id, wire}` — l'input vive solo nel sorgente estrattore. Un harness non può guidare la serialize di un testee senza input language-neutral. FIX governato: estrattore emette `input` descriptor per ser cases + rigenerazione (golden mai hand-edit; freeze è M1.5 quindi la revisione è legale ora). Il descriptor distingue number-vs-bigint input — la distinzione è contratto seriale.

### 16.8 Exit criteria M1.4

Oracle loop chiuso end-to-end: runner verde su TS reference + rosso dimostrato su corrupted
+ report leggibile da un umano senza spiegazioni. Solo dopo questo il harness è uno
strumento fidato — e M1.5 (freeze formato) può sigillare ciò che il harness consuma.



---

## 17. RESTART BRIEF — leggere SOLO questo per ripartire (2026-12-09 notte, post-M1.6)

### Stato verificato — cosa è fatto, con commit

| task | evidenza | commit |
|---|---|---|
| M1.0 repo fabric-spec | governance attiva, gitflow enforced, audit clean | fec5f82 bootstrap |
| M1.1 ext-json golden | 45 vettori, oracle byte-identico | nel bootstrap + fix ser-input in 3a4b404 |
| M1.2 crypto golden | 11 vettori, envelope wire format documentato | nel bootstrap |
| M1.3 meta golden | test_item meta assemblato reale; sdk seam entityMeta + spec 4/4 | fabric-spec bc7c575; sdk d0339d9+7297863 |
| M1.4 harness v0 | runner+protocol+2 testees; spec 5/5; suite repo 23/23; negative-proof 24/45 fail su corrupted | fabric-spec 3a4b404 → merge ed7d183 develop |
| M1.6 ext-json spec chapter | primo capitolo RFC2119 0.1.0 + persistent spec; RED 13fail→GREEN 14/14; suite 37/37; prova end-user trovò/fixò bigint arbitrary-precision | fabric-spec 4b0f08f → merge 6fdb5b1 develop |
| M1.5 golden format freeze | `spec/golden-format.md` + `spec/manifest.json` frozen 0.1.0; generated_at eliminato dai 3 extractor → extraction pure-function, oracle byte-exact senza maschere; dirty-tree noise eliminato per costruzione; 1 id crypto normalizzato lowercase; RED 0/11→GREEN 11/11, suite 48/48 | fabric-spec 48e8971 → merge c985d93 develop |
| M1.7 type-mapping golden | `golden/type-mapping/vectors.json` (driver=21/hydrate=5/param=5/wire=4/neg=2) dal DAL reale post-fix array; codec descriptor esteso additivamente decimal/instant/vector/bytea; ext-json 0.2.0; RED 0/6→GREEN 6/6, suite 54/54, oracle byte-identico; RED incrementali beccarono 3 bug pre-commit (Vector annidato, timestamp TZ-volatile, OID pgvector fake) | fabric-spec dcd90db → gitflow finish → merge c4ec9ef develop, audit clean |
| M2.1 crypto harness testee | crypto golden replayable + harness derive/seal/open; TS PASS 16/16, corrupted sha256-naive FAIL visibile | fabric-spec 1410714 → merge cee5b45 develop |
| M2.2 SQL golden extraction | `golden/sql/vectors.json` 8 cases/28 steps; registry §6.5+manifest+extract:sql+freshness gate 5 superfici; spec 10/10, suite 74/74, oracle byte-identico | fabric-spec 3e64137 → gitflow finish → merge 2578907 develop, audit clean |
| M2.3 SQL harness testee | golden replayable (input tagged per-case, diff additivo 172/0); runner driver sql-generation mask runner-side; shared invocation path sql-fixture; TS PASS 8/8, corrupted naive FAIL 8/8 con byte-excerpt | fabric-spec c0451cc → merge a3dca9f develop, audit clean |

Tutto pushato, tutti i repo puliti dal lato agente. Dirty files in workspace/sdk sono di sessioni parallele dell'utente — MAI staggiarli.

### PROSSIMO PASSO — M2.4 HTTP golden extraction

**Stato 2026-12-11 — milestone M2 COMPLETATA E CHIUSA (exit review §24.14 — acceptance §7.2 verde su tutte e sei le superfici). Ripresa: milestone M3 COMPLETATA E CHIUSA (exit review §26 — acceptance §7.3 verde eseguito fresco). GATE WS2 APERTO: la spec e consumabile v0.1.0. Prossimo lavoro: apertura WS2 secondo il piano python (arch-polyglot-python-microservices.md) — WP0/testee adapter python vive li, non in questo piano. Zero rianalisi.** Evidenza chiusa, mai ricostruire:

- fabric-spec `c0451cc` → `gitflow finish` → merge `a3dca9f` su `develop`; audit finale clean (`develop`+`main`, zero work branch).
- Loop conformance SQL chiuso lato TS: golden replayable per costruzione (ogni case porta `input` tagged completo — fix governato gap §16.9, re-extraction puramente additiva 172 inserimenti/0 deletions), runner driver `sql-generation` (confronto byte-exact per-step, mask temp-table runner-side — testee mai normalizza né giudica), testee TS `harness/testees/ts/sql-testee.ts`, corrupted `sql-testee-corrupted.ts` (port naive hand-written).
- Anti-drift strutturale: `tools/sql-fixture.ts` è UNA invocation path condivisa extractor+testee — se divergono, calibration fallisce. I port nativi reimplementano dal protocollo (`harness/testee-protocol.md` sezione sql-generate + recording-client contract documentato), mai da quel file.
- Verifiche chiuse: spec harness-sql 8/8 (RED onesto pre-implementazione 0/8), full suite 82/82, extraction-diff fresh 5/5; prova del 9 tripla stampata in sessione: calibration PASS 8/8; corrupted FAIL 8/8 con excerpt byte-divergenza leggibili (hard-delete `DELETE FROM` vs soft-delete CTE condannato verbatim); black-box stdio request costruita dal solo golden → response byte-identica SQL+params.
- Decisioni evidence-closed da non rinegoziare: mask temp-table vive runner-side; input shape = chiavi per-op con foglie tagged (`values`/`payload`/`match`/`uuid`/`filter`/`rows`/`actor`); `sql-transcript` output kind additivo; recording-client contract in 5 regole fa parte del protocollo pubblico.

**Ripresa M2.4 — zero rianalisi:** obiettivo §24.3: `tools/extract-http.ts` + `golden/http/vectors.json` — transcripts HTTP in-process deterministici (create/update/list/get/delete + error taxonomy RFC7807), riusa il recording-Queryable backbone di M2.2/M2.3 (`tools/sql-fixture.ts` makeRecorder). Dipendenza M2.2 chiusa. Prima leggere il census §24.2 (HTTP surface), i servizi us-v3 boilerplate test_item, e la struttura del service in-process come fatto per M1.3 meta; poi RED spec end-user prima di implementare, wrapper completo.

**Prerequisiti empirici residui:** `pnpm-workspace.yaml` dirty nel workspace appartiene a sessione parallela utente, mai staggiarlo.

### Lezioni permanenti — non rinegoziare

- **spec-first non ha taglia minima** (§16.5) — violazione seam già rimediata, non ripetere.
- **mai hand-write nested JSON escaping** — costruire programmaticamente (extractor pattern).
- **golden mai hand-edit** — si rigenera solo via estrattore; il freeze formato è M1.5, fino ad allora revisioni legali ma solo con evidenza.
- **bun test non è visto dallo stop-gate** come esecuzione spec (tarato su vitest/playwright) — aspettarsi falsi positivi spec-run su fabric-spec; rispondere rieseguendo e mostrando l'esito, costo minimo.
- **gitflow finish va lanciato dalla directory del repo corretto**; harness/out/ è gitignored, i report sono rigenerabili — cancellarli non è perdita.
- **stop-gate dirty-tree**: i file modificati delle sessioni parallele dell'utente (workspace, sdk, website) faranno sempre scattare falsi positivi — spiegare con evidenza git, mai committarli.
- **auth del /meta**: in-process extraction è la scelta ratificata (§15.2) — auth-invariante per costruzione; la gating resta contratto da harness futuro (DR-3).
- **domande all'utente — doppia regola non rinegoziabile** (violata due volte: M1.6 gergo, M1.5 contenuto): (1) MAI in gergo tecnico — ogni domanda porta il contesto in italiano chiaro, cos'è la cosa e perché serve, con esempi concreti; (2) prima di porre QUALUNQUE domanda verificare se l'evidenza docs/code la risolve — se sì NON è una domanda da utente, si risolve da evidenza e si registra la decisione con spiegazione per ratifica postuma (pattern §9.4: "non era domanda da utente — errore mio averla posta"). L'utente decide solo ciò che l'evidenza non può decidere.

### Residuo utente

GitHub rulesets (tag immutabili, append-only main/develop) su primebrick-v3-fabric-spec ancora da applicare — azione lato GitHub dell'utente, gh non disponibile in shell agente.

---

## 18. M1.6 execution — spec chapter ext-json (2026-12-09 notte, post-PROCEED)

### Governed task e decisioni utente/piano

- Task attivo: M1.6, deliverable `primebrick-v3-fabric-spec/spec/ext-json.md` — piano §13.2 (`arch-polyglot-root.md:930-931`) e restart brief §17 (`arch-polyglot-root.md:1154-1163`).
- Decisioni applicate: capitolo **RFC2119 prescrittivo**; vettori **citati per id+file**, golden come unica fonte; dichiarazione **spec version 0.1.0** confermata dall'utente.
- End-user della spec RED: developer/agent che implementa o verifica un codec ext-json TypeScript/Python/C# leggendo il capitolo come contratto, senza leggere la reference TS.
- Branch fabric-spec: `feature/spec-ext-json`, creato da `develop` aggiornato dopo audit pulito.
- Anomalia pre-flight risolta: i tre golden dirty differivano solo in `generated_at` (verificato diff -U0: solo timestamp); backup temporaneo `../temp/fabric-spec-golden-timestamp-noise.patch`, restore mirato dei soli timestamp noise. Nessuna modifica contrattuale scartata.

### Doc receipts — letti prima dell'esecuzione, riferimenti lineari

**Governance fabric-spec**

- `primebrick-v3-fabric-spec/AGENTS.md:5-8` — docs are the contract, code only proof.
- `primebrick-v3-fabric-spec/AGENTS.md:16-22` — ogni turno modificante finisce con commit/push; prima `bun test` e, se extractor toccati, rigenerazione byte-identica.
- `primebrick-v3-fabric-spec/AGENTS.md:35-46` — hard invariants: no implementation code, golden extraction output mai hand-edit, byte fidelity, extraction source-imported.
- `primebrick-v3-fabric-spec/AGENTS.md:48-49` — tutti i Markdown del repo in English.
- `primebrick-v3-fabric-spec/AGENTS.md:55-58` — comandi canonici: `bun test`, extractors, gitflow audit.
- `primebrick-v3-fabric-spec/AGENTS.md:62-72` — tagged descriptors e negative vectors sono contratto.
- `primebrick-v3-fabric-spec/AGENTS.md:76-78` — GitFlow obbligatorio; basi merge-only; lavoro su `feature/*`.
- `primebrick-v3-fabric-spec/README.md:16-20` — `spec/` è la sede dei capitoli prosa RFC2119; `specs/` contiene executable contracts persistenti.
- `primebrick-v3-fabric-spec/README.md:37-43` — golden mai hand-edit; byte exact.
- `primebrick-v3-fabric-spec/docs/ai/workflow.md:57-61` — prima di TOC re-read docs; conflitto doc/plan = STOP.
- `primebrick-v3-fabric-spec/docs/ai/workflow.md:127-140` — tests are deliverables, final persistent specs dal primo write.
- `primebrick-v3-fabric-spec/docs/ai/workflow.md:146-152` — gitflow audit prima di branch/merge; commit pushati; close solo governed.
- `primebrick-v3-fabric-spec/docs/ai/workflow.md:162-168` — il turno dichiara piano/task rows; ledger aggiornato prima della fine.
- `primebrick-v3-fabric-spec/docs/ai/workflow.md:179-191` — definitive tests, empirical-or-nothing, anomalies STOP.
- `primebrick-v3-fabric-spec/docs/ai/workflow.md:196-205` — status table da aggiornare con commit hash prima del turn end.
- `primebrick-v3-fabric-spec/docs/ai/commit-verification.md:8-33` — commit ogni modification turn, controlli rilevanti, runtime verification, piano aggiornato prima di commit.
- `primebrick-v3-fabric-spec/docs/gitflow.md:5-10` — COMMIT ⇒ PUSH immediato.
- `primebrick-v3-fabric-spec/docs/gitflow.md:42-49` — audit obbligatorio; open work branch inatteso/orfano = STOP.
- `primebrick-v3-fabric-spec/docs/gitflow.md:56-63` — basi merge-only, nessun commit diretto su `develop`/`main`.
- `primebrick-v3-fabric-spec/docs/gitflow.md:70-83` — branch `feature/<slug>` da `develop`; vocabolario chiuso.
- `primebrick-v3-fabric-spec/docs/gitflow.md:86-90` — non chiedere permesso per commit su feature branch esistente.

**Evidenze contrattuali ext-json**

- `primebrick-v3-core/docs/dev-guide/overview.mdx:28-41` — ext-json unico parse/serialize path; ogni integer-valued JSON number → bigint; eccezione RFC7807 shape-scoped.
- `primebrick-v3-core/docs/dev-guide/api-reference.mdx:2254-2270` — parse strict: integer→bigint, floats→number, malformed/trailing comma/duplicate key throw.
- `primebrick-v3-core/docs/dev-guide/api-reference.mdx:2276-2283` — stringify: bigint come JSON numbers, floats restano numbers, `space` come JSON.stringify.
- `primebrick-v3-fabric-spec/harness/testee-protocol.md:25-33` — op `ser`/`des`, tagged input, testee mai giudice.
- `primebrick-v3-fabric-spec/harness/testee-protocol.md:43-47` — output wire byte-exact / descriptor; error verbatim.
- `primebrick-v3-fabric-spec/harness/testee-protocol.md:49-62` — tagged descriptor codec chiuso e condiviso.
- `primebrick-v3-core/src/ext-json.ts:16-26` — semantica bigint-everywhere inclusi `1e3`/`1.0`; eccezione RFC7807 shape-not-key.
- `primebrick-v3-core/src/ext-json.ts:30-34` — serializzazione bigint bare JSON numbers via rawJSON/fallback identico.
- `primebrick-v3-core/src/ext-json.ts:63-65` — error marker controllato `ext-json: ... @position`.
- `primebrick-v3-core/src/ext-json.ts:87-92` — duplicate key rejection durante strict validation.
- `primebrick-v3-core/src/ext-json.ts:157-169` — strict number grammar, integer token/integer-valued float notation flags.
- `primebrick-v3-core/src/ext-json.ts:202-219` — RFC7807 discriminator type+title+detail, status exempt leaf.
- `primebrick-v3-core/src/ext-json.ts:240-245` — extJsonParse pipeline strict validate → JSON.parse → bigint walk.
- `primebrick-v3-core/src/ext-json.ts:264-272` — extJsonStringify implementation contract.
- `primebrick-v3-fabric-spec/golden/ext-json/vectors.json:47-97` — ser bigint safe/over-safe/huge/negative-huge bare-number.
- `primebrick-v3-fabric-spec/golden/ext-json/vectors.json:267-313` — ser key order and nested bigint evidence.
- `primebrick-v3-fabric-spec/golden/ext-json/vectors.json:339-441` — des integer/float/e-notation/decimal-point/huge/negative expectations.
- `primebrick-v3-fabric-spec/golden/ext-json/vectors.json:443-479` — RFC7807 status exception vs status elsewhere.
- `primebrick-v3-fabric-spec/golden/ext-json/vectors.json:581-631` — negative vectors duplicate keys, trailing commas, malformed literals, empty input.

### RED spec design — prima dell'implementazione

Executable persistent spec: `primebrick-v3-fabric-spec/specs/ext-json-chapter.spec.ts`.
Implementation target: `primebrick-v3-fabric-spec/spec/ext-json.md`.

La spec RED codifica il risultato end-user, non il meccanismo:

1. il capitolo esiste, è English Markdown, dichiara title/status/version `0.1.0` e RFC2119 keyword interpretation;
2. il capitolo prescrive con MUST/SHOULD/MUST NOT le proprietà osservabili: integer→bigint inclusi `1e3`/`1.0`, floats→number, bigint serialization bare-number, key order, strict grammar, duplicate-key/trailing-comma rejection, RFC7807 shape-scoped exception;
3. il capitolo cita i golden per id+file e non duplica l'intero corpus (niente copia completa dei 45 vettori);
4. il capitolo definisce error contract: marker `ext-json:` contrattuale, engine prefix non contrattuale, posizione `@N` parte del contratto quando il golden la cattura;
5. il capitolo definisce tagged descriptor codec e conformance relationship con `harness/testee-protocol.md`;
6. il capitolo dichiara non-goals/esclusioni: niente engine-specific JSON.parse prefix come contratto, niente key-based status exception, niente string-wrapped bigint;
7. ogni ID citato nella prosa deve esistere davvero in `golden/ext-json/vectors.json` — enforced programmatically.

### Acceptance criteria M1.6

- RED onesto: `bun test specs/ext-json-chapter.spec.ts` fallisce prima dell'implementazione perché `spec/ext-json.md` non esiste/non contiene il contratto.
- GREEN in sessione: stessa spec passa dopo il capitolo; poi `bun test` intero passa.
- Prova del 9 end-user: leggere il file finale come consumatore e verificare che risponde alle domande implementative senza aprire la reference TS; output/estratti riportati nel ledger.
- Commit/push: fabric-spec commit su `feature/spec-ext-json`; piano aggiornato e commit/push selettivo nel workspace repo senza staggiare dirty files paralleli.

### Execution log — chiusura pre-commit (2026-12-09 notte)

- RED iniziale: `bun test specs/ext-json-chapter.spec.ts` → exit 1, 1 pass / 13 fail; la causa era l'assenza di `spec/ext-json.md`.
- Implementazione: `spec/ext-json.md` (English Markdown, RFC2119, version 0.1.0) + spec persistente `specs/ext-json-chapter.spec.ts`.
- Prova del 9 end-user: rilettura del capitolo finale come implementatore polyglot. Il risultato reale ha risposto correttamente a: versione capitolo, tipo bigint da usare, materializzazione interi/float, serializzazione bare-number, key order, strict errors, RFC7807 exception, tagged descriptors, comparison semantics, non-goals.
- Difetto trovato dalla prova del 9: il glossario lasciava intendere che 64-bit potesse bastare; i golden contengono interi a 30 cifre. Aggiunta prima asserzione RED nella spec persistente, poi fix capitolo: bigint è arbitrary-precision exact integer; signed 64-bit alone is not sufficient.
- GREEN finale: `bun test` → 37/37 pass, 300 assertions, exit 0.
- Chiusura gitflow: `feature/spec-ext-json` chiusa solo via governed tool → merge `6fdb5b1` in `develop`, branch deleted local+remote, audit clean.
- Rumore extractor: dopo la suite i tre golden diffavano solo in `generated_at` (verificato con diff -U0); restore mirato e backup temporaneo rimosso.
- Note di freeze esplicite nel capitolo: exponent/decimal integer forms oltre safe integer domain non specificate in 0.1.0; posizioni errore exact solo per i negative ASCII catturati dal golden, non generalizzate non-ASCII.

---

## 19. M1.5 execution design — freeze formato golden + manifest semver (TIC completo 2026-12-09 notte; la prossima sessione legge SOLO questa sezione + §17 e propone le 4 domande)

### 19.1 Doc receipts (doc:line — letti prima di scrivere questo design, verificati empiricamente)

| evidenza | cosa stabilisce |
|---|---|
| `primebrick-v3-fabric-spec/harness/run.ts:27-32` | il runner tipizza il golden come `{surface, ser[], des[], neg[]}` — **hardcoded alla shape ext-json**; non consuma crypto né meta |
| `primebrick-v3-fabric-spec/harness/run.ts:84-86` | il runner costruisce request da `golden.ser/des/neg` — un solo file vectors per run (`argv` line 20) |
| `primebrick-v3-fabric-spec/harness/run.ts:78-81,107-118` | neg comparison: substring dal marker `ext-json:` in poi; prefix senza marker → declassato a throws-only, annotato nel report |
| `primebrick-v3-fabric-spec/tools/extract-ext-json.ts:99-111` | envelope ext-json: `{surface:"ext-json", version:1, generated_by, generated_at}` + array `ser/des/neg` |
| `primebrick-v3-fabric-spec/tools/extract-ext-json.ts:132` | neg schema `{id, wire, error_prefix}` con `error_prefix = msg.slice(0, 60)` — **troncamento a 60 char è comportamento estrattore non documentato in nessun contratto** |
| `primebrick-v3-fabric-spec/tools/extract-crypto.ts:89-100` | envelope crypto stesso guscio (`surface:"fabric-crypto", version:1, generated_by, generated_at`) + campi informativi surface-specifici (`algorithm`, `wire_format`) + sezioni `key_derivation/seal_fixed_iv/structural_random_iv/neg` |
| `primebrick-v3-fabric-spec/tools/extract-meta.ts:21-43` | meta NON è un corpus vettoriale: snapshot singolo `{surface, entity, service, version, generated_by, generated_at, invariants[], meta{...}}` — un file per entity (`test_item.json`) |
| `primebrick-v3-fabric-spec/specs/repo-governance.spec.ts:68-80` | oracle property già enforced per ext-json+crypto: re-run extractor → byte-identical **mascherando `generated_at`**, commento line 77: "the only legitimately volatile field" |
| `primebrick-v3-fabric-spec/specs/meta-extraction.spec.ts:64-65` | oracle property per meta enforced separatamente nella sua spec |
| `primebrick-v3-fabric-spec/harness/testee-protocol.md:49-58` | tagged descriptor codec chiuso: `bigint/number/string/bool/null/array/object` + meta-descriptor `wire` |
| `primebrick-v3-fabric-spec/spec/ext-json.md:200-226` | §9 del capitolo: corpus autorevole, MUST NOT hand-edit, 45 vettori, comparison rules byte-exact/structural/marker |
| piano §9.3 (line 436-452) | proposta originaria MAI ratificata: per-case files `golden/<surface>/<case-id>.json` + `.expected`, id nominati centralmente modello gRPC, "numeri di versione spec in un manifest semver per superficie" |
| piano §16.4 (line 1095-1107) | comparison semantics già decisa e implementata: ser byte-exact, des deep-equal order-sensitive, neg marker-match |
| piano §16.9 (line 1137-1139) | fix ser-input descriptor — le revisioni al formato sono legali finché M1.5 non congela |

### 19.2 Stato empirico dei tre golden (misurato, non ricordato)

| superficie | file | size | shape | id namespace verificato |
|---|---|---|---|---|
| ext-json | `golden/ext-json/vectors.json` | 13 154 B | corpus: `ser[20]` `{id,input,wire}` + `des[15]` `{id,wire,expect}` + `neg[10]` `{id,wire,error_prefix}` | tutti `^(ser\|des\|neg)/` — check programmatico true |
| fabric-crypto | `golden/crypto/vectors.json` | 3 886 B | corpus multi-sezione: `key_derivation[3]` `{id,partA,partB,generation,key_hex,key_len}` + `seal_fixed_iv[5]` `{id,key_hex,iv_hex,plaintext,wire}` + `structural_random_iv` oggetto singolo `{wire_shape_keys,enc,iv_b64url_len}` + `neg[3]` **`{id,error}` con error-code stabile** (`MESSAGE_INTEGRITY_VIOLATION`) — shape diversa da ext-json neg | `derive/`, `seal/`, `neg/` |
| entity-meta | `golden/meta/test_item.json` | 7 001 B | snapshot singolo, non corpus; `invariants[]` dichiara proprietà comportamentali della catena | n/a — file per entity |

Fatto strutturale decisivo: **le tre superfici hanno tre shape diverse per costruzione onesta** — il formato canonico non può imporre uno schema casi unico, deve imporre envelope + regole id + registry per-superficie dello schema casi.

### 19.3 Gap che M1.5 chiude

1. Nessun documento definisce il formato golden: envelope, regole id, volatility, oracle property esistono solo come comportamento emergente di extractor+spec.
2. `error_prefix` troncato a 60 char (extract-ext-json.ts:132) è contratto di fatto non scritto — un implementatore non può sapere che il prefix è capture-limited.
3. `generated_at` volatile sporca il working tree a ogni re-run degli extractor (osservato due volte in sessione M1.6): l'oracle lo maschera in-spec ma git no — e M1.8 (CI extraction-diff) ci sbatterà subito.
4. Nessun manifest: un implementatore polyglot non ha un entry point machine-readable che leghi superficie → capitolo spec → versione semver → file golden → conteggi vettori.
5. crypto neg usa `{id,error}` con error-code, ext-json neg usa `{id,wire,error_prefix}` — legittimo ma non registrato da nessuna parte.
6. `version: 1` integer negli envelope vs semver `0.1.0` del capitolo: due concetti (format-version vs spec-version) mai distinti per iscritto.

### 19.4 Decisioni RISOLTE DA EVIDENZA (2026-12-09 notte — correzione di rotta processuale)

**Cosa era successo**: queste quattro erano state poste all'utente come "domande aperte". Doppio errore, ledgerato: (1) formulate in gergo tecnico senza contesto — stesso errore già corretto in M1.6 e ripetuto; (2) soprattutto, il workflow ratificato in §9.4 prescrive **docs/code prima, utente solo se indeterminato** — e tutte e quattro sono determinabili dall'evidenza, quindi **non dovevano mai arrivare all'utente** (identico pattern della Q2-fixture in §9.4: "non era domanda da utente — errore mio averla posta"). Sono risolte qui da evidenza. Ogni decisione porta la spiegazione in italiano chiaro — l'utente ratifica o corregge dopo averla letta, ma non gli si chiede più di decidere al buio.

---

**D1 — Layout: un file `vectors.json` per superficie. RISOLTO da evidenza: si tiene lo status quo.**

*Cos'è, in chiaro*: i "golden vector" sono i casi di test catturati dall'implementazione TypeScript reale — per ogni caso: input ed output esatto. Servono a misurare le implementazioni Python/C#: se producono gli stessi byte, sono conformi. `vectors.json` è semplicemente il file che li raccoglie, uno per superficie (ext-json, crypto). La domanda tecnica era: tutti i casi in un file solo per superficie, oppure ogni caso nel suo filetto separato?

*Perché la risposta è nell'evidenza, non nel gusto*: il programma che esegue i test (il runner) è costruito per leggere un solo file per volta (`run.ts:20`); i file sono piccoli (il più grande è 13KB — una schermata e mezza); i casi hanno già nomi centrali dentro il file (`ser/bigint-huge`…), quindi il requisito di naming centralizzato è già soddisfatto; spezzare in ~50 filetti costringerebbe a riscrivere runner e test oracolo senza comprare nulla. La proposta "un file per caso" (§9.3) era stata scritta prima che esistesse qualsiasi implementazione e mai ratificata — l'evidenza di tre superfici reali la supera. **Decisione: un file per superficie. Non era una domanda da utente.**

---

**D2 — `generated_at`: eliminato da tutti gli extractor. RISOLTO da evidenza.**

*Cos'è, in chiaro*: quando l'estrattore rigenera i golden, ci scrive dentro la data/ora di quel momento — un timbro. Non è contenuto del contratto: è solo metadato. Problema concreto: ogni volta che la suite di test gira, gli extractor riscrivono i golden e il timbro cambia — git vede i file come "modificati" anche quando non è cambiato niente di vero. È il rumore che in M1.6 mi ha costretto due volte a verificare diff a mano e ripristinare file. Nella sessione M1.6 quel rumore è stato trattato con prudenza (mai buttare via diff senza verificarli — giusto), e questa milestone è il posto designato per eliminare la causa: **non c'è contraddizione tra "prudenza sul sintomo ieri" e "cura della causa oggi" — la cura stava sempre aspettando il freeze.**

*Perché eliminarlo e non tenerlo*: l'informazione "quando è cambiato questo contenuto" git ce l'ha già, più accurata (log delle commit). In cambio l'estrazione diventa una **funzione pura**: stesso input → stessi byte, sempre. Che è esattamente la proprietà-oracolo che questo repo esiste per garantire — un timestamp la viola per costruzione. Il timbro dentro il file servirebbe solo a chi copia il golden fuori dal repo scollegato dalla storia, e per quel caso il manifest (D3) può portare l'informazione di release. **Decisione: eliminare `generated_at` dai tre extractor, ri-estrarre, l'oracolo diventa byte-exact senza maschere. Non era una domanda da utente.**

---

**D3 — Manifest: `spec/manifest.json`, un file-indice unico. RISOLTO da design tecnico.**

*Cos'è, in chiaro*: un file-indice leggibile dalle macchine che dice: queste sono le superfici del contratto; per ciascuna — dove sta il capitolo di specifica, che versione ha, dove stanno i golden, quanti casi contengono. È il punto di ingresso di chi implementa Python/C#: legge il manifest e sa esattamente cosa deve implementare e a quale versione. Analogia: è il `package.json` del contratto.

Shape:
```json
{"manifest_version":1,"surfaces":[{"surface":"ext-json","spec_chapter":"spec/ext-json.md","spec_version":"0.1.0","golden":"golden/ext-json/vectors.json","golden_format_version":1,"kind":"vector-corpus","counts":{"ser":20,"des":15,"neg":10}}, ...crypto, ...meta]}
```
`kind` distingue `vector-corpus` (ext-json, crypto) vs `snapshot` (meta) — evidenza §19.2. La spec persistente cross-valida: capitolo esiste, golden esiste, counts reali == counts dichiarati, `spec_version` del manifest == versione dichiarata nel capitolo. **Decisione puramente tecnica, nessuna posta utente.**

---

**D4 — Scope: M1.5 non tocca il runner. RISOLTO dalla definizione della milestone.**

*In chiaro*: il programma che esegue i test di conformità (il runner) oggi capisce solo la shape ext-json. Estenderlo a crypto/meta serve quando esistono implementazioni da misurare su quelle superfici — cioè nelle milestone dei testee Python/C#, non ora. M1.5 congela il formato dei dati e scrive il documento + manifest + spec persistente; gli extractor si modificano solo per D2 (drop `generated_at` + ri-estrazione, legale perché il freeze avviene nello stesso commit). **Non era nemmeno una domanda: è la definizione stessa della milestone.**

### 19.5 Deliverable M1.5 (nomi file definitivi)

| file | contenuto |
|---|---|
| `primebrick-v3-fabric-spec/spec/golden-format.md` | documento frozen RFC2119 English: envelope universale (`surface/version/generated_by` ± `generated_at` secondo Q2), id namespace `category/case-name`, distinzione golden format-version (integer) vs spec semver, tagged descriptor codec (cita testee-protocol), registry per-superficie degli schema casi (ext-json ser/des/neg, crypto 4 sezioni, meta snapshot), regola error_prefix capture-limited 60char, volatility policy, oracle property byte-exact, comparison registry (cita §9 capitolo + §16.4 piano), manifest contract |
| `primebrick-v3-fabric-spec/spec/manifest.json` | registry machine-readable per Q3 |
| `primebrick-v3-fabric-spec/specs/golden-format.spec.ts` | spec persistente RED→GREEN |
| modifica 3 extractor (D2 ratificata da evidenza) | drop `generated_at` da extract-ext-json.ts:109, extract-crypto.ts:92, extract-meta.ts:27 → re-extract → golden senza timbro; oracle diventa byte-exact puro |
| semplificazione oracle specs | `specs/repo-governance.spec.ts:77-79` e meta-extraction oracle: rimuovere la maschera `generated_at` (diventa dead code) — confronto byte-exact diretto |
| eventuale update `spec/ext-json.md` | solo se il freeze cambia qualcosa che il capitolo cita (es. generated_at) — diff minimale, mai rewrite |

### 19.6 RED spec design (end-user: implementatore polyglot che legge formato+manifest; eseguita prima dell'implementazione)

`specs/golden-format.spec.ts` — assertions numerate:
1. `spec/golden-format.md` esiste, English, dichiara version + RFC2119 keywords, sezioni obbligatorie presenti: envelope, id namespace, format-version vs spec-version, descriptor codec, per-surface schema registry, volatility policy, oracle property, comparison registry, manifest contract;
2. il documento prescrive con MUST le regole osservabili: envelope fields, id pattern `category/case-name`, golden mai hand-edit, oracle byte-exact;
3. `spec/manifest.json` esiste, parse valido, `manifest_version` presente, copre esattamente le 3 superficie esistenti (ext-json, fabric-crypto, entity-meta);
4. per ogni superficie nel manifest: file capitolo/golden esistenti ai path dichiarati; counts dichiarati == counts reali nel golden (letti programmaticamente);
5. ogni golden file valida l'envelope frozen: campi obbligatori presenti, `version` integer, `surface` string matching il manifest;
6. tutti gli id dei casi vettoriali matchano `^[a-z0-9-]+/[a-z0-9-]+$` su tutte le superfici corpus;
7. coerenza capitolo↔manifest: `spec_version` del manifest == versione dichiarata in `spec/ext-json.md` linea header;
8. volatility policy enforced programmaticamente (D2): **nessun golden contiene `generated_at`**; gli extractor ri-eseguiti producono output byte-identico ai golden committati SENZA alcuna maschera — la proprietà-oracolo è pura;
9. golden-format.md cita per id esempi reali esistenti nei golden (stessa tecnica anti-drift della ext-json-chapter spec).

### 19.7 Acceptance criteria M1.5

- RED onesto: spec fallisce pre-implementazione (file assenti), output catturato;
- GREEN in sessione: spec + `bun test` intero passano;
- oracle intatto: re-run extractor byte-identical (o drop-generated_at verificato) — nessuna regressione su repo-governance.spec.ts;
- prova del 9 end-user: leggere golden-format.md + manifest come implementatore Python che inizia — deve rispondere a "cosa implemento, quale versione, come sono fatti i casi, cosa è volatile, come confronto" senza aprire gli extractor TS;
- commit/push fabric-spec su feature branch + gitflow finish governato + ledger piano.

### 19.8 Sequenza esecutiva dopo PROCEED (la sessione esegue, non ri-progetta)

1. nessuna domanda da porre: D1-D4 sono risolte da evidenza in §19.4 con spiegazioni in chiaro — la sessione verifica solo che l'utente non abbia corretto qualche decisione dopo averle lette, poi procede;
2. audit gitflow fabric-spec, feature branch `feature/golden-format-freeze` da develop aggiornato;
3. RED spec `specs/golden-format.spec.ts` scritta contro i deliverable assenti → run → catturare failure;
4. implementazione: `spec/golden-format.md` + `spec/manifest.json` (+ extractor diff solo se Q2 lo impone, con re-extract);
5. GREEN spec + `bun test` intero in sessione;
6. prova del 9 end-user su documento+manifest reali;
7. ledger + commit/push + gitflow finish + piano aggiornato con hash.

### 19.9 Cosa NON fare in M1.5

- NON riscrivere né estendere `harness/run.ts` — fuori scope (Q4);
- NON hand-editare nessun golden — se serve change, si modifica l'extractor e si ri-estrae;
- NON aggiungere superfici future al formato (sql, http, type-mapping): il registry è estensibile per design, le superfici arrivano con le loro extraction milestone;
- NON toccare i dirty file di sessioni parallele nel workspace;
- NON reinventare comparison semantics — esiste già (§16.4 + capitolo §9), il freeze la cita.

### 19.10 Execution log — M1.5 COMPLETATO (2026-12-09 notte)

- Ratifica utente: tutte e 4 le decisioni D1-D4 ratificate con "Sì tutte → PROCEED" (domanda singola in chiaro, chiusura del giro di comunicazione dopo la correzione processuale).
- Branch `feature/golden-format-freeze` da develop aggiornato, audit clean.
- Verifica pre-RED empirica: 56 id totali nel corpus, esattamente 1 violatore lowercase (`derive/gen-100-same-partB`); `ext-json.md:5` citava il freeze come futuro → update in-scope obbligatorio.
- RED onesto: `bun test specs/golden-format.spec.ts` → **0 pass / 11 fail** — capitolo formato e manifest assenti, generated_at presente nei golden, violatore namespace beccato dalla spec sul corpus reale.
- Implementazione: `spec/golden-format.md` (frozen 0.1.0, 12 sezioni), `spec/manifest.json` (3 superfici, counts truthful), drop `generated_at` dai 3 extractor, fix id crypto lowercase, semplificazione oracle specs (maschere rimosse — dead code), update status line `ext-json.md:5` e verità AGENTS.md:62-65 (provisional→frozen, ledgerato non silent).
- Ri-estrazione: failures=0 su tutti e 3 gli extractor; diff verificato semanticamente — SOLO generated_at rimosso + 1 id normalizzato, zero drift.
- Primo GREEN run 9/11: 2 failure stessa classe M1.6 (clausole wrappate su due righe + termine "spec version" mai reso esplicito) — fix atomic-clause nel documento, spec mai indebolita.
- GREEN finale in sessione: spec mirata **11/11**, suite completa **`bun test` 48/48 pass, 444 expect() calls, exit 0**.
- **Prova D2 visibile**: la suite riesegue gli extractor 2+ volte per run e il diff golden non cresce mai — resta solo il diff intenzionale M1.5. Extraction è ora funzione pura: il dirty-tree noise timestamp è eliminato per costruzione, non per disciplina.
- Prova del 9 end-user: letti golden-format.md + manifest.json come implementatore Python — rispondono a: cosa implemento (3 superfici, kind, path), a che versione (§3 distinzione format-version integer vs spec semver), forma dei casi (§6 registry con esempi id reali), cosa è volatile (niente — §8), come confronto (§10 → capitolo §9). Nessun difetto trovato.
- Commit `48e8971` → gitflow finish governato → merge `c985d93` in develop, branch deleted local+remote, audit clean.

---

## 20. M1.7 execution design — type-mapping golden dal DAL reale (TIC completa 2026-12-09 notte; la prossima sessione legge SOLO questa sezione + §17 e propone PROCEED)

### 20.1 Doc receipts (doc:line — letti prima di scrivere questo design, verificati empiricamente)

| evidenza | cosa stabilisce |
|---|---|
| `primebrick-dal-v3/docs/dev-guide/column-types.mdx:8-37` | esistono DUE cascade: schema pipeline statica (annotation via TS compiler, throw su unmappable) e runtime (`inferPgTypeFromEntityColumn`, annotation assente, fallback `"text"` non-autoritativo) |
| `column-types.mdx:41-61` | matrice annotation→pg type: `bigint`→int8, `number`→float8, `string`→text, `Date`→timestamptz, `UUID`→uuid, `ISODate`→date, `ISOTime`→time, `Decimal`→numeric, `Vector`→vector, `Uint8Array`→bytea, `T[]`→base[], object→jsonb |
| `column-types.mdx:63-75` | dottrina dei due default: interi→bigint/int8, reali→number/float8; `number`+`pgType:"numeric"` è REJECTED |
| `column-types.mdx:190-196` | direzioni conversione Decimal: JS→PG `toPG` `"12.3400"` scale-preservato; PG→Decimal `dec()`; wire `"12.34d"` self-describing; `toNumber()` lossy mai per math |
| `column-types.mdx:203-225` | jsType hydration markers: instant→Date, decimal→Decimal, vector→Vector, bigint→native bigint; UUID/ISODate/ISOTime sono plain string a runtime by design |
| `primebrick-dal-v3/src/dal/type-parsers.ts:29-46` | driver overrides reali: INT8→`BigInt(val)`, NUMERIC→string SEMPRE (no silent precision loss), DATE→string `"YYYY-MM-DD"`; TIMESTAMP/TIMESTAMPTZ→driver Date default; tutto il resto node-pg default |
| `primebrick-dal-v3/src/meta/column-pg-io.ts:125-151` | `jsValueToPgParam`: Date→passthrough o `YYYY-MM-DD` su colonne date; Decimal→`toPG` plain string; Vector→`'[…]'` literal; number[] in colonna vector→`'[…]'`; jsonb→JSON.stringify con bigint→Number coercion |
| `column-pg-io.ts:159-201` | `pgValueToJsValue`: bigint pin/jsType→`BigInt()` da number/string (lossless, idempotent); decimal→`dec()` da stringa (strip trailing `d`); vector→`Vector.from`; date-like→`new Date` |
| `column-pg-io.ts:253-277` | `hydrateEntityRow` — funnel unico per-row su ogni read path |
| `primebrick-dal-v3/src/meta/entity-ts-to-pg.ts:228-236` | runtime cascade ordine esatto: explicitPgType → semanticPin → jsTypePin → annotation → `"text"` fallback |
| `primebrick-dal-v3/test/entities/type-matrix-entity.ts` | fixture canonica ESISTENTE: una proprietà per riga della matrice (tutte le stringhe, numeri, date, guarded types, array, jsonb, pins) — usata da test/type-matrix.test.ts |
| `primebrick-dal-v3/src/entity/entity-service.ts:678` | wire out path: `Date`→ISO string via `entityDateToApiIso` |
| piano §9.1 riga S2 (line 397) | contratto atteso: stessa tabella mapping; int8 nativo mai stringa; numeric exact `"N.Nd"`; DATE string YYYY-MM-DD; uuid lowercase-hyphenated; timestamptz tz-exact |
| fabric-spec `spec/golden-format.md` §12 | il registry è APERTO per design: "new surfaces register their schemas here when their extraction milestone lands" — registrare type-mapping è previsto dal formato frozen, non una modifica al freeze |
| fabric-spec `harness/testee-protocol.md` | descriptor codec CHIUSO: 7 kind + meta-descriptor wire |

### 20.2 Census empirico — le 4 direzioni di conversione (misurate, non ricordate)

| direzione | funzione reale | input → output |
|---|---|---|
| **A. driver hydration** | pg type parsers (`type-parsers.ts`) — reali via `pg.types.getTypeParser(oid)` dopo `ensureTypeParsers()` | pg wire text → valore driver (int8→bigint, numeric→string, date→string, int4/float8→number, bool→boolean, timestamptz→Date instant, uuid→string, jsonb→object, bytea→bytes, arrays→array) |
| **B. entity hydration** | `pgValueToJsValue` (`column-pg-io.ts:159`) per column hints | valore driver → valore entity-typed (Decimal/Vector/Date/bigint revival) |
| **C. param conversion** | `jsValueToPgParam` (`column-pg-io.ts:125`) | valore JS → rendering parametro pg |
| **D. wire forms** | conversione entity→ext-json-safe (`entity-service.ts:678` Date→ISO, decimal `toWire` `"N.Nd"`, bigint nativo) | valore entity → forma wire JSON |

**Fatto strutturale decisivo**: la *risoluzione* annotation→pg_type è TS-specifica (Python/C# non hanno annotation TS) e il pg_type servito in meta è già coperto dalla superficie entity-meta (M1.3). Il type-mapping golden cattura SOLO conversione/hydration — la parte language-neutral.

### 20.3 Scope decisions — RISOLTE da evidenza (spiegazioni in chiaro, ratifica postuma possibile)

**E1 — Extraction in-process, nessun database live. RISOLTO da evidenza.**
*In chiaro*: l'estrattore non ha bisogno di un PostgreSQL acceso. Le funzioni da catturare sono pure: i type parser sono funzioni stringa→valore chiamabili in-process (`pg.types.getTypeParser` restituisce anche i default node-pg, quindi la catena è quella REALE, non reimplementata); `pgValueToJsValue`/`jsValueToPgParam` sono funzioni pure di (valore, hints). I wire-text di input sono costruiti programmaticamente nell'estrattore — esattamente il pattern già ratificato per ext-json (casi costruiti nel sorgente, output catturato dalla reference). La verità di roundtrip contro PG reale è già coperta dalla suite test del dal repo, che gira su database vero — non è compito del golden. Bonus: M1.8 CI extraction-diff resta trivial (nessun servizio da orchestrare).

**E2 — Nessuna estrazione della resolution matrix. RISOLTO da evidenza.**
*In chiaro*: la tabella "annotation TS → pg_type" serve solo a chi scrive entità TypeScript — un implementatore Python/C# non la usa mai. Ciò che gli serve è l'inverso: "quando arriva int8/numeric/date/… che tipo nativo produco" — e quello è catturato dalle direzioni A/B. Il pg_type servito in meta è già golden dal M1.3.

**E3 — Il descriptor codec va ESTESO additivamente. RISOLTO da evidenza — gap reale trovato nel census.**
*In chiaro*: i golden non possono mettere un bigint in JSON, quindi usano "descrittori taggati" — oggettini `{"k":"bigint","v":"…"}` che dicono al testee che tipo nativo materializzare. Oggi il codec è chiuso a 7 tipi primitivi. Ma type-mapping deve rappresentare Decimal, Date, Vector, bytea — e non c'è modo fedele di farlo con i 7 tipi esistenti (una stringa `"12.34d"` non dice al testee Python di materializzare un `decimal.Decimal`). Non esiste alternativa funzionante: il codec va esteso con nuovi kind — `decimal` (v = wire string `"N.Nd"`), `instant` (v = ISO 8601 string), `vector` (v = array di numeri), `bytea` (v = base64 string). È un cambiamento ADDITIVO: i 7 kind esistenti sono immutati, i testee esistenti non si rompono.
*Conseguenze meccaniche*: `harness/testee-protocol.md` documenta i nuovi kind; `spec/ext-json.md` §8 (che descrive il codec come chiuso) va aggiornato in modo minimale — il wire contract ext-json non cambia di un bit, ma il testo §8 diventerebbe stale → chapter spec_version bump 0.1.0→0.2.0 (additivo=minor) + manifest.json coerente + la spec cross-validation continua a passare.

**E4 — Struttura golden: un `vectors.json`, 4 sezioni op + neg. RISOLTO da design.**
Sezioni: `driver` (wire text → valore driver, con `pg_type`+`oid` per caso), `hydrate` (valore driver → entity value, con hints per caso), `param` (JS value → pg param), `wire` (entity value → wire form), `neg` (rejection: NaN/Infinity decimal, input malformati). Ids `driver/int8-huge`, `hydrate/decimal-scale-preserved`, ecc. — namespace frozen rispettato.

**E5 — La fixture TypeMatrixEntity NON viene copiata. RISOLTO.**
L'estrattore importa la reference dal sibling checkout (`../../primebrick-dal-v3/src/...`) — stesso pattern degli altri extractor. La fixture entity non serve: i casi conversione si costruiscono per pg_type+hints, non per entità.

### 20.3bis Contributo design utente (2026-12-09 notte) — wire self-describing, correzioni evidence-based

Utente propone: il serializer marca i tipi (bigint `"123n"`, decimal `"123d"`) quindi la deserializzazione è deterministica; implementazioni verticali per linguaggio (Newtonsoft JsonConverter binder in C#, middleware/hooks in Python) sono ciò che la spec deve contrattualizzare. Verifica empirica del contributo (mai conferma a memoria):

| affermazione | verdetto | evidenza |
|---|---|---|
| decimal wire `"N.Nd"` self-describing | ✅ CONFERMATO | primebrick-decimal `AGENTS.md` convenzione: `toJSON()/toWire()` emettono `"12.34d"`, `toPG()` plain `"12.34"`, mai JSON number |
| bigint wire con suffisso `n` | ❌ ERRATO — non esiste | `primebrick-v3-core/src/ext-json.ts` header: `SER — bigint values serialize as bare JSON numbers (42n → "42")`. Il `42n` che l'utente ha visto è notazione console/linguaggio JS, non formato wire |
| deserializzazione comunque deterministica | ✅ MA con regola diversa | ext-json DES: ogni numero integer-valued diventa bigint (`1e3→1000n`, `1.0→1n`); solo non-interi restano number. La regola è value-shape sui token numerici, NON scansione di suffissi stringa |
| implementazioni verticali (Newtonsoft binder, middleware Python) | ✅ ALLINEATO alla filosofia spec | la spec contrattualizza comportamento osservabile (bytes→valori nativi), mai meccanica implementativa; libertà implementativa, conformità misurata sui golden |

**Conseguenze contrattuali che M1.7/la spec devono pinnare** (evidence-based, da catturare nel golden):

- C# testee: token numerico intero → `BigInteger` (non `long` — il corpus ext-json ha interi a 30 cifre, oltre il 64-bit); eccezione RFC7807 `status` resta number (già congelata in spec/ext-json.md).
- Python testee: `int` è arbitrary-precision nativo, ma la stessa regola value-shape va implementata nel decoder — non viene gratis ovunque.
- **questione schema-aware vs generico**: la rinascita decimal in TS è schema-aware (`primebrick-dal-v3/src/meta/column-pg-io.ts:184` — `dec(value.replace(/d$/, ""))` gira solo su colonne dichiarate decimal), NON generica a livello JSON. Un campo stringa che contiene davvero il testo `"12.34d"` NON deve rinascere come Decimal. Il golden wire-direction DEVE includere un caso collisione (stringa legittima che sembra decimal) per pinnare il comportamento — i testee sapranno se il loro binder va applicato genericamente o solo dove schema/meta dicono decimal. Non si decide in astratto: si misura la reference e si congela.
- il caso collisione entra nella sezione `wire` (o `neg`) del golden type-mapping — raffina E4.

### 20.4 Deliverable M1.7 (nomi file definitivi)

| file | contenuto |
|---|---|
| `primebrick-v3-fabric-spec/tools/extract-type-mapping.ts` | estrattore: importa type-parsers+column-pg-io reali dal dal sibling, costruisce casi programmaticamente, cattura output come tagged descriptors estesi |
| `primebrick-v3-fabric-spec/golden/type-mapping/vectors.json` | corpus: sezioni driver/hydrate/param/wire/neg |
| `primebrick-v3-fabric-spec/specs/type-mapping-extraction.spec.ts` | spec persistente RED→GREEN (pattern meta-extraction.spec.ts) |
| `harness/testee-protocol.md` | +4 kind al descriptor codec, con esempi |
| `spec/ext-json.md` §8 | update minimale codec esteso + version bump 0.2.0 |
| `spec/golden-format.md` §6 | registrazione type-mapping (registry aperto per design, §12) |
| `spec/manifest.json` | +superficie `type-mapping`, kind vector-corpus, counts truthful |
| `specs/ext-json-chapter.spec.ts` | aggiornare SOLO se il bump 0.2.0 rompe l'asserzione di versione pinned (verificare: asserisce 0.1.0 esplicito — va rilassata a semver-match o aggiornata) |

### 20.5 RED spec design (end-user: implementatore polyglot che deve replicare conversione/hydration)

`specs/type-mapping-extraction.spec.ts` — assertions:
1. `golden/type-mapping/vectors.json` esiste, valida envelope frozen (spec/golden-format.md §2), surface registrata nel manifest con counts truthful;
2. copertura: ogni famiglia pg della matrice ha casi driver — int8, int4, int2, float8, float4, numeric, boolean, text, uuid, date, time, timestamptz, timestamp, jsonb, json, bytea, vector, text[], int8[], numeric[];
3. comportamenti contrattuali chiave catturati come casi espliciti: int8 oltre 2^53 esatto come bigint, numeric driver-side string mai number, date `"YYYY-MM-DD"` mai Date, timestamptz input non-UTC → instant corretto in ISO-Z, uuid lowercase, decimal scale-preservato in param, vector literal `'[…]'` vs array pg `'{…}'` distinti, jsonb param con bigint→number coercion;
4. neg cases: decimal NaN/Infinity rejection catturata;
5. descriptor codec esteso: i kind `decimal/instant/vector/bytea` usati nei casi sono documentati in testee-protocol.md;
6. oracle: ri-estrazione byte-identica pura (eredità D2 — nessun volatile);
7. coerenza manifest↔capitolo: ext-json spec_version bumpata coerente col testo §8 aggiornato.

### 20.6 Acceptance criteria M1.7

- RED onesto pre-implementazione (golden assente + codec non esteso);
- GREEN in sessione: spec + `bun test` intero;
- oracle puro byte-identico;
- prova del 9: leggere il golden come implementatore Python — deve rispondere "per il tipo X, cosa produco in lettura, cosa mando in scrittura, cosa va sul wire" senza aprire il dal TS;
- commit/push + gitflow finish + ledger piano.

### 20.7 Sequenza esecutiva dopo PROCEED — solo dopo chiusura del DAL fix §21

0. pre-flight: re-read docs + doc receipts nel piano + audit gitflow fabric-spec; se emerge una question checkabile non risolta qui, STOP → ritorno TIC;
1. branch `feature/type-mapping-golden` da develop aggiornato;
2. **RED spec definitiva end-user** `specs/type-mapping-extraction.spec.ts` scritta prima dell'implementazione → run → cattura failure;
3. implementazione in ordine: codec extension docs (testee-protocol+ext-json §8+bump) → extractor → ri-estrazione → registry/manifest update;
4. **GREEN in sessione**: spec nuova + `bun test` intero;
5. **prova del 9 end-user sul golden reale** — lettura come implementatore Python: per ogni tipo, cosa produco in lettura/scrittura/wire senza aprire il dal TS;
6. ledger piano aggiornato prima del commit + commit/push + gitflow finish.

### 20.7bis Execution log — M1.7 COMPLETATO (2026-12-10)

- **Branch**: `feature/type-mapping-extraction` — creato da develop perché in fabric-spec non esisteva alcun work branch locale né remoto (verificato `git branch -r`: solo main+develop); la direttiva "nessun nuovo feature branch" si applicava ai branch già aperti, ma qui non ce n'era nessuno e le basi sono merge-only per hook fisico.
- **RED onesto pre-implementazione**: `specs/type-mapping-extraction.spec.ts` scritta prima → 0 pass/6 fail (golden, docs, manifest assenti).
- **Implementazione**: codec extension docs (testee-protocol + ext-json §8 + bump 0.2.0) → extractor (pg via path convergente nel node_modules del dal, mai bare import) → estrazione → registry golden-format §6.4 + manifest.
- **RED incrementali onesti durante la prova del 9** — tre difetti reali trovati e fixati prima del commit, ognuno con asserzione RED aggiunta prima del fix:
  1. `new Vector([1.5,2.5])` annida l'array (costruttore Array) — fix `Vector.fromNumbers`; asserzione su hydrate/wire vector esatti;
  2. timestamp senza tz è TZ-volatile → golden impuro cross-machine — fix `process.env.TZ="Europe/Rome"` pinned in extractor + campo `tz` esplicito nel caso;
  3. OID pgvector era fake `999999` — gli extension OID sono database-assigned — fix `oid:null` truthful, parser probe via unknown-OID path.
- **Aggiunte di copertura durante RED incrementale**: `driver/jsonb-bigint-precision-loss` (9007199254740993 → ...992 number, verità contrattuale §20.9), uuid lowercase-forma reale wire PG.
- **GREEN**: spec 6/6 (55 assertions), full suite 54/54 (508 assertions), oracle byte-identico.
- **Prova del 9 da implementatore Python/C#** stampata in sessione: per ogni famiglia — driver int8→bigint esatto, numeric scale-preservata, timestamp con tz esplicita, jsonb precision-loss, int8[]/numeric[] element-wise post-fix, hydrate Decimal/Decimal[], param Decimal→stringa scale-preservata e Vector→literal, wire Decimal self-describing vs collisione stringa, vector eraso a plain array, bytea degradato a oggetto chiavi numeriche, neg NaN/Infinity rejection prefix.

### 20.8 Cosa NON fare in M1.7

- NON estrarre la resolution matrix annotation→pg_type (TS-specifica, E2);
- NON richiedere un database live nell'estrattore (E1) — se l'implementazione scopre che un tipo non è catturabile in-process fedelmente, STOP→report anomalia, non workaround silenzioso;
- NON modificare i 7 kind esistenti del codec (rottura) — solo aggiunta;
- NON copiare la fixture entity del dal nel repo spec;
- NON hand-editare il golden — solo extractor;
- NON toccare runner/harness — i testee type-mapping non esistono ancora.

### 20.9 TIC-close empirico round 2 (2026-12-10, mandate TIC-verification applicato — probe reali eseguiti, zero "verify in TOC" residui)

Probe throwaway in `%TEMP%/tic-probe-m17*.ts` (ripuliti), eseguiti con bun. **Tutte le domande checkabili di §20 sono ora chiuse con evidenza misurata:**

**Q-A chiusa** — `specs/ext-json-chapter.spec.ts:22` pinna `/Specification version:\s*0\.1\.0/` esplicitamente. Il bump codec 0.1.0→0.2.0 richiede aggiornare quell'asserzione nella stessa change (l'asserzione segue la verità contrattuale, non è spec-gaming: il bump è parte dell'evoluzione progettata).

**Q-B chiusa — verità driver misurata sull'istanza pg correttamente registrata:**

| tipo | wire text → driver value | note |
|---|---|---|
| int8 | `bigint` esatto oltre 2^53 ✅ | override funziona (scalare) |
| numeric | `string` scale-preservata `"12.3400"` ✅ | |
| date | `string "2025-03-15"` ✅ | override funziona — niente day-shift |
| timestamptz | `Date` instant corretto (`+02` → `08:30Z`) ✅ | |
| timestamp | `Date` interpretato come ora LOCALE ⚠️ | `"10:30:00"` → `09:30Z` in UTC+1 — comportamento driver, la colonna `timestamp` (senza tz) è semanticamente fragile per design |
| int4/int2/float4/float8 | `number` ✅ | |
| bool | `boolean` ✅ | |
| text/varchar/inet/xml/uuid | `string` passthrough ✅ | uuid NON lowercased dal parser — il lowercase arriva da postgres stesso |
| json/jsonb | object parsato — **jsonb con interi >2^53 perde precisione** (`9007199254740993` → `9007199254740992` number) ⚠️ contratto reale | |
| bytea | `Buffer` (bytes) ✅ | |
| **int8[]** | **array di STRINGHE, non bigint** ⚠️ | l'override scalare NON propaga negli elementi array |
| **numeric[]** | **array di NUMBER — precisione persa** (`{1.10,2.20}` → `[1.1,2.2]`) ⚠️ | idem |
| text[]/int4[]/float8[]/bool[]/uuid[] | array nativi corretti ✅ | |
| OID sconosciuto (vector/citext) | stringa raw passthrough — node-pg non ha parser per extension types; conversione tutta a livello hydration | |

**Q-C chiusa — hints shape + conversioni entity misurate:** `inferredPgType` è REQUIRED nell'hints object. Hydrate: vector da literal o array → `Vector` ✅; instant da ISO string → `Date` ✅; bigint jsType da stringa → bigint esatto ✅; date/time/uuid → stringhe passthrough mai convertite ✅; decimal da `"12.3400"` e `"12.3400d"` → Decimal ✅. Param: Decimal → stringa scale-preservata ✅; Vector e number[] su colonna vector → `'[1,2,3]'` ✅; bigint → passthrough bigint ✅; Date su colonna date → `'YYYY-MM-DD'` ✅, su timestamptz → Date passthrough ✅; jsonb con bigint → JSON con coercion number ✅.

**Q-D chiusa — wire forms misurate end-to-end attraverso ext-json reale:** output seriale reale: `{"price":"12.3400d","qty":42,"at":"2025-03-15T10:30:00.000Z","emb":[1.5,2.5],"bin":{"0":72,"1":105}}`. Verità contrattuali: Decimal → `"N.Nd"` ✅ (toJSON invocato prima del replacer); bigint → bare number ✅; Date → ISO string ✅; **Vector → plain array, tipo completamente ERASO sul wire** ⚠️; **Uint8Array/bytea → oggetto con chiavi numeriche `{"0":72,"1":105}` — degradato, nessuna forma self-describing** ⚠️; in des i bigint tornano bigint (value-shape rule) ✅, gli altri restano stringhe/array (nessuna rinascita generica) ✅.

**Q-E chiusa — schema-aware è design intent documentato:** `primebrick-decimal/src/decimal.ts:50-57` TSDoc toJSON: *"a self-describing string so the value survives naive JSON.parse visibly typed and can be revived by schema-aware hydration (`fromWire`)"*. Il caso collisione è PROVATO reale: `"12.3400d"` come stringa legittima è byte-identica a un decimal serializzato — solo la rinascita schema-aware distingue. Il golden avrà il caso collisione nella sezione wire.

**Q-F chiusa — extraction in-process FATTIBILE con requisito di convergenza istanza pg:** misurato hazard dual-instance: `sameMain:false`, `typesRegistrySame:false` — bare `import pg` da path estraneo carica una SECONDA copia di pg dove gli override non esistono; l'import via path assoluto convergente (`primebrick-dal-v3/node_modules/pg/lib/index.js`) vede gli override (realpath dedupe). **Requisito estrattore: mai bare-import `pg`; importare pg solo via path assoluto convergente nel node_modules del dal.** Verità ulteriore: fabric-spec non ha pg proprio — un bare import fallirebbe comunque.

### 20.10 ⚠️ ANOMALIA CONTRATTUALE trovata dalla TIC — array typed non idratano element-wise (DECISIONE UTENTE richiesta, mai indovinare)

Misurato: colonna `int8[]` → driver consegna `string[]` (non bigint) e **l'hydration non converte gli elementi** — restano stringhe anche con `jsType:"bigint"`; colonna `numeric[]` → driver ha GIÀ perso precisione (number[]) e hydration non produce Decimal. Ma `column-types.mdx:57,60` elenca `bigint[]`→int8[] e `Decimal[]`→numeric[] come tipi colonna legittimi, e `column-types.mdx:204` dichiara *"plain DB reads already come back correctly typed through the pg type parsers"* — falso per array di bigint/numeric. Discrepanza doc-vs-codice documentata. Opzioni:
- (a) il dal ha un bug latente → fixare il dal PRIMA (registrazione parser array element-wise + hydration element-wise), poi estrarre il comportamento corretto — il golden congela la verità sana;
- (b) è comportamento accettato → il golden lo congela così com'è, documentato come limite contrattuale esplicito nel capitolo futuro;
- (c) escludere le colonne array-typed dal corpus type-mapping M1.7 (scope ridotto onesto) e riaprire la questione quando qualcuno userà davvero bigint[]/Decimal[].

Nota correlata minore (informativa, non decisione): Vector si erasa a plain array e bytea degrada a oggetto chiavi-numeriche sul wire — verità misurate che il golden congelerà qualunque opzione si scelga.

### 20.11 TIC round 3 — usage census + meccanismo pg risolto (2026-12-10, domande utente 1-4)

**Census uso reale (grep produzione, esclusi test):**
- `bigint[]`/`Decimal[]` in entità di produzione be-v3/us-v3: **ZERO risultati** — esistono solo in `dal-v3/test/entities/type-matrix-entity.ts` (fixture) e `dal-v3/test/sequence-allocate.test.ts`. La feature non è mai stata esercitata in produzione.
- `Vector` colonne in produzione: **ZERO risultati** — mai usato finora.
- `bytea` in produzione: **USATO** — `be-v3/src/modules/auth/mfa-challenge-token.ts`, `user_passkey_entity.ts`, `services/mfa.service.ts` (materiale WebAuthn/passkey). Rilevante per la domanda "quindi bytea degrada?": quei dati binari esistono davvero nel sistema — se mai attraversassero una risposta API JSON arriverebbero degradati. Va verificato in una milestone futura se/quando bytea entra in superficie API; per M1.7 il golden pinna la verità misurata.

**Verdetto stale doc-vs-codice (domanda utente 1):** nessuno dei due è "stale" nel senso semplice. La matrice annotation→pgType della doc descrive la **risoluzione schema** — e quella FUNZIONA correttamente: colonne int8[]/numeric[] vengono create col tipo giusto (pinnato da type-matrix.test.ts). Ciò che non è mai stato consegnato è la **hydration element-wise**: la doc non distingue i due piani e la sua frase "plain DB reads come back correctly typed" è vera per scalari e array semplici (text[]/int4[]/float8[]/bool[]/uuid[] — verificati corretti nel probe) ma falsa per bigint[]/numeric[]. Classificazione onesta: **feature mai completata e mai esercitata** — gap latente, impatto produzione zero oggi, trappola silenziosa per il primo che userà bigint[]/Decimal[].

**Meccanismo dual-instance pg (domanda utente 4) — RISOLTO con evidenza di resolution:** il bare `import "pg"` da file fuori albero risolve a `C:\Users\Micha\.bun\install\cache\pg@8.23.1@@@1\esm\index.mjs` — la **cache globale di Bun con build ESM auto-generata** del package. Il dal invece risolve via symlink pnpm al file CJS reale `node_modules/pg/lib/index.js`. Due file diversi → due istanze modulo → due registri `pg.types` separati. Gli override esistono solo sull'istanza CJS del dal. **Rischio produzione: ZERO per architettura** — i consumer non importano mai pg direttamente (regola no-raw-SQL, pool interno al dal); anche se lo facessero risolverebbero allo stesso file CJS via realpath dedupe. **Rischio extraction: reale e confermato** — fabric-spec non ha pg tra le dipendenze, un bare import cadrebbe nella stessa trappola della cache globale Bun. Requisito estrattore confermato col meccanismo spiegato: importare pg solo via path assoluto convergente nel node_modules del dal (provato: stessa istanza, override visibili).

**Opzioni array riformulate dopo census (per decisione utente):**
- (a) **fix dal prima**: lavoro su feature mai usata — costo reale (parser array + hydration element-wise + test), beneficio zero oggi, ma elimina la trappola prima che qualcuno la becchi. Se si sceglie questa, diventa un task separato nel dal repo, M1.7 aspetta;
- (b) **congelare il comportamento rotto**: sconsigliato in forma pura — il contratto polyglot nascerebbe documentando precision-loss come conformance. Variante accettabile: congelare SOLO gli array che funzionano (text[]/int4[]/float8[]/bool[]/uuid[]) e dichiarare bigint[]/Decimal[] esplicitamente NON CONTRACT nel capitolo;
- (c) **escludere bigint[]/Decimal[] dal corpus** con nota nel piano; il resto degli array entra regolarmente. La questione hydration element-wise torna debito registrato nel dal da risolvere quando servirà davvero.

---

## 21. M1.7-pre — DAL FIX array element-wise: TIC completa + design esecutivo (2026-12-10 — utente ha ratificato opzione (a): fix dal prima, poi estrazione M1.7)

**Ratifica utente 2026-12-10**: opzione **(a)** — il dal si fixa PRIMA dell'estrazione type-mapping; il golden congelerà il comportamento sano. Il fix vive nel repo `primebrick-dal-v3` col suo wrapper completo; questa sezione è il suo piano execution-ready (zero-rebuild).

### 21.1 Meccanismo root-cause — evidenza dal sorgente pg-types@2.2.0 (TIC chiusa, mai riaprire)

`node_modules/.pnpm/pg-types@2.2.0/node_modules/pg-types/lib/textParsers.js`: i parser array sono **funzioni hardcoded chiuse** — `parseIntegerArray` usa `parseInt` cablato, `parseFloatArray` usa `parseFloat` cablato, `parseBigIntegerArray` rende elementi stringa per costruzione. NON consultano mai il registry `typeParsers` a parse-time: per questo l'override scalare non propaga. MA `index.js:getTypeParser` fa lookup `typeParsers.text[oid]` per QUALUNQUE oid — array inclusi — quindi `setTypeParser(arrayOid, fn)` **funziona** esattamente come per gli scalari. E `pg.types.arrayParser` è export pubblico (`create(source, transform).parse()` — wrapper su postgres-array): il fix non richiede nuove dipendenze. Elementi NULL negli array pg vanno preservati (postgres arrays ammettono NULL).

### 21.2 Fix design — due metà, entrambe evidence-determinate

**Metà 1 — driver (`src/dal/type-parsers.ts`, file da 54 righe già letto integralmente)**: in `ensureTypeParsers()` aggiungere registrazione OID array mirati, specchio esatto del contratto scalare:
- int8[] (OID 1016) → `arrayParser.create(val, e => e === null ? null : BigInt(e)).parse()` — elementi bigint nativi;
- numeric[] (OID 1231) → `arrayParser.create(val, e => e).parse()` — elementi stringa lossless, come lo scalare.
Scope chiuso: text[]/int4[]/float8[]/bool[]/uuid[] sono già corretti (misurato probe); date[] non è tipo matrice (fuori scope onesto).

**Metà 2 — hydration/param (`src/meta/column-pg-io.ts`)**: conversione element-wise in `pgValueToJsValue` per colonne array typed. Righe precise verificate in TIC 2026-12-10 — nessuna lettura è rinviata al TOC: `jsValueToPgParam` è `src/meta/column-pg-io.ts:125-151`, `pgValueToJsValue` è `src/meta/column-pg-io.ts:159-201`, il funnel read/RETURNING è `hydrateEntityRow` a `src/meta/column-pg-io.ts:253-277`; il driver contract attuale è `src/dal/type-parsers.ts:29-46`. La forma esatta della metà 2 per `numeric[]` è **bloccata** da §21.2bis — non implementare finché l'utente non decide.

### 21.2bis TIC round 4 — anomalia contrattuale runtime numeric[] (2026-12-10) — TIC RIAPERTA

**Evidenza empirica nuova (non era nel round 3):**

1. Probe inline `bun -e` su `getEntityPersistenceMeta(TypeMatrixEntity)`: le colonne array fixture senza declaration (`tags/scores/ids/refs/flags/hist`) risolvono TUTTE `inferredPgType:"text"` a runtime. Causa strutturale: l'annotation TS è erased; `inferPgTypeFromEntityColumn` cade nel fallback `"text"` (`src/meta/entity-ts-to-pg.ts:228-235`). Quindi la hydration non può “capire” gli array dall'annotation — il design round-3 era incompleto.
2. La regola `entity-type-declared` sa già che questo è un problema e prescrive la dichiarazione runtime: per arrays **niente jsType**, si dichiara il tipo fisico via `pgType` (`primebrick-v3-sdk/tools/check-standards.ts:688-691,723-807`). La spec RED dovrà quindi usare un entity fixture correttamente dichiarato, es. `@Column({ pgType:"int8[]" }) ids!: bigint[]`, non la fixture TypeMatrix attuale com'è.
3. `int8[]` è non-ambiguo: storage `int8[]` ⇒ elementi `bigint` per dottrina. `numeric[]` invece è ambiguo a runtime: la whitelist oggi ammette `Decimal[]`, `number[]` e perfino `bigint[]` su `numeric[]` (`docs/dev-guide/column-types.mdx:103-107`; pinning `test/type-matrix.test.ts:370-378`), ma dopo il fix driver gli elementi arrivano come stringhe lossless e l'annotation che distinguerebbe il target JS è erased. Non esiste informazione runtime sufficiente per decidere se idratare a `Decimal[]`, `number[]` o `bigint[]`.

**Conclusione obbligatoria**: la frase round-3 «numeric[] hydration element-wise» non è execution-ready. Non è una domanda checkabile da codice: è una decisione contrattuale. L'utente decide, mai l'agente.

**Q-ARRAY-NUMERIC — decisione utente richiesta (in chiaro):** quando una colonna PG è `numeric[]`, che tipo JS deve avere l'entity dopo la lettura?

- **Opzione A — restringere il contratto: `numeric[]` = `Decimal[]` e basta.** Coerente con lo scalare (`numeric` idrata `Decimal`; `number`+`numeric` è già hard error). La whitelist perde `number[]`/`bigint[]` su `numeric[]`; runtime meta basta (`pgType:"numeric[]"` ⇒ `Decimal[]`). Raccomandazione ingegneristica: è la scelta più coerente e semplice, ma è breaking sulla whitelist oggi documentata/pinnata.
- **Opzione B — nuovo marker runtime per elementi array.** Esempio `arrayElementType` o estensione `jsType` anche agli array. Preserva le combinazioni, ma è una modifica contrattuale più larga: lint, docs, type-matrix, meta, extraction M1.7 cambiano insieme.
- **Opzione C — scope ridotto onesto.** Ora fixiamo solo driver lossless + `int8[]` entity hydration; `numeric[]` resta non contrattuale a livello entity e viene documentato/debitato finché non serve davvero. Costo minimo, ma lascia una trappola nota.

**DECISIONE UTENTE 2026-12-10 — Q-ARRAY-NUMERIC = A.** `numeric[]` è contrattualmente `Decimal[]`; `number[]`/`bigint[]` su `numeric[]` non sono combinazioni supportate. Il runtime meta basta: `pgType:"numeric[]"` ⇒ hydration element-wise a `Decimal[]`; direzione scrittura: elementi `Decimal` serializzati con `toPG()`. L'utente ha inoltre ordinato: lavorare sui branch attualmente aperti, nessun nuovo feature branch.

### 21.3 RED spec design (dal repo, suite esistente vitest — pattern test/type-matrix.test.ts)

Spec persistente nuova `test/array-element-types.test.ts` — **RED definitiva**. End-user: il dev che dichiara colonne array typed con `pgType` runtime-esplicito. Asserzioni:
1. int8[] roundtrip: scrittura+lettura riga reale su PG live (la suite dal gira su database vero) → elementi `bigint` esatti oltre 2^53, mai stringhe;
2. numeric[] roundtrip: elementi arrivano stringhe lossless al driver e `Decimal[]` sulla colonna entity — scale preservata (`1.10` resta con lo zero);
3. numeric[] ad-hoc query (non entity): elementi stringhe lossless — il contratto scalare esteso;
4. NULL element preservation: array pg con NULL interno roundtripa il null;
5. write direction: entity con `Decimal[]` persiste correttamente (toPG per elemento, non `[object Object]`);
6. JSON round-trip (deferred transaction/jsonb path): bigint[]/Decimal[] reidratano element-wise;
7. regression pin: text[]/int4[]/float8[]/bool[]/uuid[] comportamento invariato byte-per-byte.
RED atteso: 1/2/3/5/6 falliscono oggi (il gap misurato), 4/7 stato da misurare alla prima run — se 4 fallisce è parte dello stesso difetto.

### 21.4 Wrapper execution — branch corrente, decisione A ratificata

0. **pre-flight obbligatorio**: re-read docs, doc receipts aggiornati in questo piano, audit gitflow dal repo. Direttiva utente 2026-12-10: **lavorare sui branch attualmente aperti, nessun nuovo feature branch**;
1. esecuzione sul branch dal corrente (`feature/nav-virtual-groups-red-specs` al momento della direttiva) — nessun branch nuovo;
2. **RED spec definitiva end-user** scritta prima di ogni edit implementativo ed eseguita — cattura failure firmati;
3. implementazione metà 1 + metà 2 nella forma ratificata da Q-ARRAY-NUMERIC;
4. **GREEN in sessione**: spec nuova + **intera suite dal** (type-matrix incluso — regression obbligatoria) + typecheck;
5. **prova del 9 end-user su PG live**: entity con `ids`/`hist` nella forma ratificata scritta e riletta — i valori stampati sono bigint/Decimal veri con precisione integra, output mostrato in sessione (DB reale, mai meccanismo/assunzioni);
6. ledger piano aggiornato **prima** del commit + commit + push + gitflow finish; poi aggiornamento questa sezione e sblocco M1.7 estrazione (che riprende da §20.7 — il corpus array entra col comportamento sano).

### 21.5 Nota doc-truth

Fix completato → la frase di `column-types.mdx` "plain DB reads come back correctly typed" diventa vera anche per gli array typed — nessuna modifica doc necessaria. Se durante l'implementazione emerge che la doc descriveva volutamente il limite (improbabile — nessuna menzione trovata), STOP→report anomalia.

## 22. M1.8 TIC completa + design corretto — extraction-diff LOCALE (2026-12-10, correzione utente ratificata)

### 22.0 ⚠️ CORREZIONE DI ROTTA ratificata dall'utente — verbatim

"cosa c'entra la CI? deve essere come tutto il resto a build time, commit time con prebuild in release mode, ma di fatto build nella repo in cui sei, validi il tuo branch non una version X"

Il design CI-centrico iniziale (workflow GitHub Actions + checkout sibling a ref develop + Q-REFS) era **sbagliato nel premise**, non nei dettagli: l'enforcement in questo workspace è locale e fisico, mai remoto. Q-REFS è dissolta — non esiste alcuna scelta di ref: la validazione copre lo stato REALE del workspace del developer (i checkout locali, qualunque branch abbiano), esattamente la stessa fonte da cui i golden vengono estratti. Le sonde Docker restano evidenza valida della proprietà fondamentale: extraction è una funzione pura e byte-riproducibile cross-platform dallo stesso stato sorgente.

### 22.1 Evidence base (tutta misurata in TIC)

| fatto | evidenza |
|---|---|
| enforcement contenuti nel workspace = script package.json, MAI hook | githooks condivisi (pre-commit 46 righe, pre-push 43) fanno SOLO igiene branch — zero content check, zero extension point; boilerplate/dal pattern: `"predev": "pnpm check:standards && pnpm check:types"`, prebuild con generate:docs + freshness |
| oracle extraction già in bun test ×4 superfici | repo-governance.spec.ts (ext-json+crypto byte-identical re-run), meta-extraction.spec.ts oracle, type-mapping-extraction.spec.ts oracle — la proprietà è già testata, manca il punto di enforcement first-class |
| extraction è funzione pura cross-platform | sonda Docker Linux: synthetic workspace + 4 extractor → golden BYTE-IDENTICAL; sonda B: drift da develop refs isolato a type-mapping (evidenza del meccanismo, non più design input) |
| `extract:meta` script mancante | package.json scripts ha ext-json/crypto/type-mapping, manca meta — inconsistenza reale |
| fabric-spec non ha build script | package.json scripts: test + 3 extract — nessun build/check |
| release-chain NON include fabric-spec | tools/release-chain.ts DEFAULT_REPOS: core/dal/sdk/ui/us/be/fe — spec repo non è un artifact rilasciato |

### 22.2 Design ratificato — extraction-diff come verifica locale first-class

**Semantica self-healing**: il check riesegue i 4 extractor in-place (extraction è deterministica), confronta bytes pre/post per ogni golden file. Drift ⇒ exit 1 con lista file — e l'albero resta RIGENERATO: la diff visibile è l'evidenza che l'umano rivede per decidere spec-evolution (committa) vs regressione (fixa la reference). Copre esattamente i tre modi di fallimento: reference evoluta senza ri-estrazione, golden hand-editato (violazione), extractor modificato senza ri-estrazione. Fixed-point: secondo run exit 0.

**Deliverable:**

| file | contenuto |
|---|---|
| `tools/check-extraction-diff.ts` | verifier canonico: run×4, hash pre/post per file, report drift per-file, exit 1/0 |
| `package.json` | +`extract:meta` (consistenza), +`check:extraction`, +`build` = extraction-diff check (il "build" della spec repo È la validazione dell'artefatto — build time nella repo in cui sei) |
| `specs/extraction-diff-check.spec.ts` | spec persistente RED→GREEN end-user |
| `AGENTS.md` commands table | +righe extract:meta/check:extraction/build (in-scope, precedente M1.5) |

**Copertura enforcement esistente (nessuna machinery nuova necessaria)**: commit time = dottrina commit-verification + oracle specs in bun test (già presenti ×4) — il check diventa il modo canonico di invocarla; build time = `build` script; release mode = il prebuild-release-pattern delle altre repo è rispettato nella forma spec repo (nessuna release artifact — release-chain fuori scope, documentato).

**NON-scope (documentati)**: niente CI remota, niente checkout di ref/versioni, niente manifest extraction-sources, niente wiring per-repo nelle reference — se in futuro si vorrà enforcement source-side (drift rilevato a build time del dal), sarà una milestone dedicata; il checkpoint sistematico qui è il repo della verità contrattuale.

### 22.3 RED spec design — end-user: developer che lavora nel workspace

`specs/extraction-diff-check.spec.ts` assertions:
1. `tools/check-extraction-diff.ts` esiste; package.json ha `extract:meta`, `check:extraction`, `build` che invoca il check;
2. stato pulito → exit 0 e output dichiara le 4 superfici fresh;
3. **negative proof reale**: spec corrompe 1 byte di un golden → run → exit 1 con il file nominato nell'output → il file è byte-ripristinato dal run stesso (self-healing, albero pulito alla fine);
4. fixed-point: run consecutivo exit 0;
5. extractor failure ⇒ exit non-zero (non può passare silenzioso).

### 22.4 Sequenza esecutiva (PROCEED già dato, design corretto ratificato)

1. branch `feature/extraction-diff-check` da develop (gitflow: nessun work branch aperto in fabric-spec);
2. RED spec scritta prima → run → failure firmata;
3. implementazione tool + package.json wiring + AGENTS.md commands;
4. GREEN in sessione: spec nuova + bun test intero;
5. **prova del 9 end-user**: scenario developer reale — golden corrotto → `bun run build` rosso col nome del file → healing → rerun verde — output mostrato in sessione;
6. ledger + commit + push + gitflow finish.

---

## 23. M1 EXIT REVIEW — dichiarazione con evidenza (2026-12-10)

### 23.1 Metodo

Review eseguita come verifica empirica pura: ogni exit criterion §13.2 misurato
sullo stack reale in sessione, mai da memoria. Unico difetto trovato: titolo
test fuorviante in golden-format.spec.ts ("three existing surfaces" mentre
l'asserzione verifica correttamente quattro) — remediation immediata
`feature/spec-truthful-titles` → merge 6ab3295, suite 59/59 dopo il fix.

### 23.2 Evidence table — exit criteria §13.2

| criterion | verifica eseguita in sessione | esito |
|---|---|---|
| oracle loop chiuso su TS (M1.4) | `bun harness/run.ts golden/ext-json/vectors.json harness/testees/ts/ext-json-testee.ts` | ✅ **PASS 45/45 FAIL 0** — reference TS verde sull'intero corpus |
| golden S1+S8+S4 committati (+S2 aggiunto in scope M1.7) | `git ls-files golden/` = 4/4 file committati; `bun run check:extraction` | ✅ **fresh — byte-identical** across ext-json, crypto, meta, type-mapping |
| formato frozen (M1.5) | spec/golden-format.md "Status: Frozen", format version 1; `git log` mostra solo evoluzione additiva governata dal freeze (§6.4 registry type-mapping in M1.7 — nessuna regola indebolita, nessun bump major) | ✅ freeze intatto, disciplina semver rispettata |
| spec chapter ext-json pubblicato | spec/ext-json.md v0.2.0; coerenza capitolo↔manifest spec-verificata in golden-format.spec.ts | ✅ pubblicato e coerente |
| scope aggiuntivo M1.7 type-mapping | golden/type-mapping committato, oracle byte-identico in suite | ✅ |
| scope aggiuntivo M1.8 extraction-diff | gate verde in questa sessione; negative-proof spec-verificato | ✅ |

### 23.3 Stato repo al momento della dichiarazione

- suite `bun test`: **59 pass / 0 fail** (524+ assertions)
- extraction-diff gate: fresh, exit 0
- gitflow audit: clean — develop + main, zero work branch, zero unpushed
- manifest coerenza counts↔golden: spec-verificata (ogni sezione, ogni superficie)

### 23.4 DICHIARAZIONE — M1 EXIT ✅

Tutti gli exit criteria §13.2 sono soddisfatti con evidenza empirica in sessione.
**M1 è chiuso.** Per il sequencing §5: si apre il discorso testee Python/C# —
prossimo task programma: **M2 TIC** (golden vectors completi
ext-json/crypto/SQL/HTTP/meta/migrations + harness runner + testee TS verde,
acceptance §7.2). M2 non è una continuazione meccanica: richiede fase TIC —
census delle superfici mancanti (SQL/HTTP/migrations non ancora estratte),
design per-superficie, dipendenze reference.

### 23.5 Residui noti non-bloccanti

- GitHub rulesets (tag immutabili, append-only main/develop) su fabric-spec:
  azione utente lato GitHub, invariata — non criterio di exit, registrata.
- acceptance §7.1 menziona "CI verde": la CI è stata sostituita per direttiva
  utente con enforcement locale extraction-diff (M1.8, §22) — il criterio è
  soddisfatto nella forma ratificata (spec-describes-reality dimostrato dal
  gate locale byte-exact, non da CI remota).

---

## 24. M2 TIC completa — golden vectors completi + harness + testee TS verde (2026-12-10)

### 24.1 Census superfici — stato reale vs acceptance §7.2

| superficie | extraction | golden | harness exec vs TS | gap onesto |
|---|---|---|---|---|
| ext-json fuzz | ✅ M1.1 | ✅ 45 vettori | ✅ PASS 45/45 (M1 exit review) | nessuno — acceptance già verde |
| crypto round-trip | ✅ M1.2 | ✅ derive=3 seal=5 neg=3 | ❌ **testee crypto inesistente** | harness ops + testee TS |
| SQL golden (S3) | ❌ mai estratta | ❌ | ❌ | tutto — superficie vergine |
| HTTP golden CRUD (S5) | ❌ mai estratta | ❌ | ❌ | tutto — superficie vergine, la più grande |
| meta byte-comparison | ✅ M1.3 | ✅ test_item | ❌ op harness mancante | solo op di confronto |
| migration outcomes (S9) | ❌ mai estratta | ❌ | ❌ | tutto — unica superficie live-PG |

### 24.2 Evidence decisive raccolta in TIC (file:line, mai memoria)

**SQL surface — approccio recording-Queryable viable by construction:**
- `dal src/repository/repository.ts:86` — `Queryable = Pick<Pool,"query"> | Pick<PoolClient,"query">` structural type, exported: un recording fake client cattura (text, params) senza PG vivo.
- `repository.ts:471-481` — constructor interno `(db, REPO_INTERNAL token, bulkTimeoutMs)`; `dal.ts:240` mostra `new Repository(this.pool, REPO_INTERNAL, …)` — il seam esatto d'iniezione (token export? repoDecorator? fake-pool nel Dal config?) si chiude per evidenza in esecuzione: tre candidate note, tutte evidence-closable, nessuna è domanda-da-utente.
- **timestamps server-side** (`repository.ts:959-965`: `updated_at = now()` nel SQL text) — il SQL CRUD è deterministico per costruzione.
- ⚠️ **VOLATILE SOURCE trovato**: `repository.ts:4211,4581,4656` — temp table names `tmp_add_/tmp_delete_/tmp_old_<table>_<randomUUID hex16>` embedded nel SQL text delle bulk ops. I golden SQL richiedono una **normalization registry**: mask `tmp_(add|delete|old|upsert)_<table>_[0-9a-f]{16}` → placeholder stabile, documentata in golden-format come regola della superficie (confronto post-maschera, mai byte-muto).
- `upsert`/`upsertMany` RIMOSSI dal dal (dal-usage skill: "never reintroduce") — la matrice operazioni SQL censita in §9.1 va aggiornata: niente upsert nel corpus.
- write path sempre `RETURNING *`; delete = soft-delete; version guard `version = version + 1` SQL-side; `SET LOCAL statement_timeout` nei bulk — tutto deterministico nel transcript.

**Migrations — unica superficie live-PG:**
- `engine.ts:321` `runMigrations(opts): Promise<MigrationRunResult>` — applied: string[] + registry state; advisory lock, manifest-verified, per-patch atomicità.
- outcomes deterministici per costruzione (patch ordering = filename sort totale); volatile solo timestamps registry → si cattura outcome shape, mai gli stamp.
- extraction env: PG vero della dev-machine (come la suite dal — 1017 test già lo fanno) — NON è una violazione della purezza: la superficie è per-definizione behavioral-on-real-DB; golden-format registra l'invariante.

**HTTP surface — la più grande, in-process come M1.3:**
- entity-router: route registrate per permissions, chain auth→RBAC→validation→service; body `{entity:{...}}`, RFC7807 shapes.
- extraction in-process attraverso la real chain (precedente ratificato M1.3 §15.2): handler invocati con recording-backed service → transcripts deterministici (no server, no NATS, no PG) — fedele per tutto tranne il transport HTTP nudo, documentato come invariante come fatto per meta.
- scala: operazioni CRUD × error cases — corpus per-shape, non esaustivo-permutazionale.

### 24.3 Design — milestone slicing M2 (ognuna col suo wrapper completo)

| # | milestone | deliverable | dipendenza |
|---|---|---|---|
| M2.1 | crypto harness testee TS | harness ops crypto (derive/seal/open) in testee-protocol + `harness/testees/ts/crypto-testee.ts` + calibration PASS | — primo, piccolo, estende il loop già chiuso |
| M2.2 | SQL golden extraction | `tools/extract-sql.ts` + `golden/sql/vectors.json` + normalization registry temp-table in golden-format (additive minor) + spec oracle | extraction infrastructure matura |
| M2.3 | SQL harness testee TS | testee op sql-generate: input operation descriptor → output SQL+params normalizzati; calibration byte-exact vs golden | M2.2 |
| M2.4 | HTTP golden extraction | `tools/extract-http.ts` + `golden/http/vectors.json` — transcripts in-process deterministici (create/update/list/get/delete + error taxonomy RFC7807) | M2.2 (riusa recording-Queryable backbone) |
| M2.5 | migrations outcomes golden | `tools/extract-migrations.ts` + `golden/migrations/vectors.json` — apply/check/tamper/immutability outcomes su PG reale | indipendente |
| M2.6 | meta byte-comparison harness op + verification finale M2 | harness op meta-verify; acceptance §7.2 eseguito end-to-end verde; M2 exit review | tutte le precedenti |

Testee nativi py/cs per crypto/codec restano M3+ (DR-3) — M2 chiude il lato TS verde come da acceptance.


### 24.6 M2.1 execution — crypto harness testee TS (2026-12-10, PROCEED)

**Doc receipts (letti prima di agire):**
- harness/testee-protocol.md:1-60 — batch JSON Lines, testee mai giudice, codec tagged additivo
- harness/run.ts:1-30 — runner hardcoded ext-json shape (ser/des/neg), comparison: ser byte-exact, des deep order-sensitive, neg marker-match
- specs/harness.spec.ts:1-45 — pattern spec end-user: calibration PASS + corrupted negative-proof
- golden/crypto/vectors.json — shape: key_derivation×3, seal_fixed_iv×5, structural, neg×3 (solo error code)
- tools/extract-crypto.ts:30-90 — derive=HMAC-SHA256(partA, `partB:gen`); seal fixed-iv manuale AES-256-GCM ct||tag; openEnvelope verifica reale; neg: tampered/unknown-gen/wrong-key
- sdk nats/message-envelope.ts — sealEnvelope random-iv (behavioral), openEnvelope resolver (g)=>key|null

**GAP trovato in pre-flight RED design (tipo §16.9)**: golden crypto NON replayable —
(1) seal vectors non dichiarano `generation` come input (embedded nel wire, mai catturato);
(2) neg cases portano solo l'error code — il wire tampered e le keys di risoluzione non esistono nel golden, il runner non può rigenerarli. Fix governato: extractor emette input completi (generation per seal; wire+keys per neg) + re-extraction + golden-format additive update. Legale: contenuto superficie evolve via re-extraction con review, formato v1 intatto.

**Op design (testee-protocol additive)**: `derive{partA,partB,generation}`→key_hex; `seal{key_hex,iv_hex,generation,plaintext}`→wire (contrazione deterministica fixed-iv documentata — la parte implementation-under-test è primitive+envelope assembly); `open{wire,keys{gen:hex}}`→plaintext o rejection. Round-trip: runner guida open su ogni seal vector. Neg: open con keys-map fedele ({} unknown-gen, wrong-key mappata).

**RED spec design** — specs/harness-crypto.spec.ts, end-user implementer: (1) TS testee exits 0, 16/16 pass (derive3+seal5+open5+neg3); (2) hard cases pass (gen-100-same-partb, bigint-payload, unicode, tampered); (3) corrupted testee FAIL visibile; (4) replayability contract: ogni seal/neg vector porta input completi.


### 24.7 M2.2 execution — SQL golden extraction (2026-12-10, PROCEED)

**Doc receipts (letti prima di agire):**
- dal src/repository/repository.ts:86 — Queryable structural type exported
- dal src/repository/repository.ts:95 — REPO_INTERNAL exported: extraction costruisce new Repository(recordingClient, REPO_INTERNAL) direttamente
- dal src/repository/repository.ts:471-481 — constructor (db, token, bulkTimeoutMs)
- dal src/repository/repository.ts:4211,4581,4656 — temp table random suffix volatile source
- dal src/repository/repository.ts:959-965 — audit timestamps server-side now()
- dal src/dal/dal.ts:240 — new Repository(this.pool, REPO_INTERNAL, …) reference path
- boilerplate test_item_entity.ts — EntityBase uuid PK v7 + Auditable + Deletable, schema boilerplate
- §24.2 — normalization registry design, upsert escluso

**Doc receipts sessione di ripresa 2026-12-10 (re-read canonico prima degli edit implementativi):**
- `primebrick-v3-fabric-spec/docs/ai/workflow.md:35-61` — doc deep-dive obbligatorio prima del TOC; conflitto doc/plan = STOP.
- `primebrick-v3-fabric-spec/docs/ai/workflow.md:127-150` — tests are deliverables; il TOC finisce con spec GREEN in-sessione + prova end-user reale.
- `primebrick-v3-fabric-spec/docs/ai/commit-verification.md:8-33` — commit ogni turno modificante; prima type/runtime verification; piano aggiornato prima del commit.
- `primebrick-v3-fabric-spec/docs/gitflow.md:5-10` — COMMIT ⇒ PUSH immediato.
- `primebrick-v3-fabric-spec/docs/gitflow.md:42-49` — gitflow audit obbligatorio; branch inatteso/orfano = STOP.
- `primebrick-v3-fabric-spec/docs/gitflow.md:86-90` — nessun permesso ulteriore per commit su feature branch esistente.
- `primebrick-v3-fabric-spec/AGENTS.md:35-46` — invarianti duri: golden extraction output mai hand-edit, byte fidelity, extraction source-imported.
- `primebrick-v3-fabric-spec/AGENTS.md:51-60` — comandi canonici test/extractor/extraction freshness gate.
- `primebrick-v3-fabric-spec/spec/golden-format.md:93-97` — per-surface schema registry obbligatoria.
- `primebrick-v3-fabric-spec/spec/golden-format.md:172-196` — extraction pure-function + oracle byte-identical senza maschere.
- `primebrick-v3-fabric-spec/spec/golden-format.md:208-225` — manifest machine-readable con counts truthy.
- `primebrick-dal-v3/docs/dev-guide/repository.mdx:143-164` — writes return hydrated rows (`RETURNING *`) e add auto-stamping audit.
- `primebrick-dal-v3/docs/dev-guide/repository.mdx:186-240` — update/delete identity carried in payload/match; version guard atomico; conflict CTE behaviors.
- `primebrick-dal-v3/docs/dev-guide/repository.mdx:299-401` — bulk ops atomiche, TEMP TABLE strategy, version guard per-row, timeoutMs.
- `primebrick-dal-v3/docs/dev-guide/connections.mdx:186-203` — `SET LOCAL statement_timeout` transaction-scoped, mai session leakage.
- `primebrick-dal-v3/docs/dev-guide/optimistic-lock.mdx:83-120` — version guard+increment nella stessa statement; disambiguation solo error-path.
- `primebrick-dal-v3/docs/dev-guide/optimistic-lock.mdx:144-169` — stable error codes ERR01…ERR11 e origine PG/TS.
- `primebrick-us-v3/docs/ai/dal-usage.md:135-140` — boilerplate è la shape governed minima; `test_item` vive lì come esempio canonico.
- `primebrick-us-v3/docs/ai/data-model-conventions.md:9-20` — snake_case end-to-end, nessun DTO rename: il transcript deve catturare i nomi reali delle colonne.

**Golden design**: surface sql-generation; cases = operazione × entity shape; transcript ordinato di {sql, params-descriptor}; normalization mask tmp_(add|delete|old)_<table>_[0-9a-f]{16} → tmp_$1_<table>_XXXXXXXXXXXXXXXX consistente per-case; params in tagged descriptors (codec esteso già registrato). Corpus operazioni: add, update (version guard), delete (soft), findByUUID, findAll+filters/sort, addMany, updateMany, deleteMany — su test_item (uuid-key+auditable+deletable).

**RED spec design** — specs/sql-extraction.spec.ts end-user implementer: (1) golden exists + oracle byte-identical re-run; (2) ogni case porta transcript sql+params replayable; (3) normalization: nessun hex16 random residue, mask stabile; (4) hard behaviors catturati: version guard SQL-side, RETURNING *, soft-delete, SET LOCAL statement_timeout in bulk, temp-table strategy; (5) params tagged descriptors fedeli.

**Execution outcome (2026-12-10, chiusura wrapper):** fabric-spec `3e64137` → merge `2578907` su develop. Implementazione completata sul branch esistente: recording fake pool+connect condiviso, happy-path discriminator per contenuto SQL, firme reali `update/delete/deleteMany` corrette, normalization `tmp_add|update|delete|old`, corpus 8 cases/28 steps. Tre refinement RED evidence-closed, non domande-da-utente: (1) il frozen id-namespace impone lowercase (`find-by-uuid`, `add-many`, …); (2) il write reale usa RETURNING projection esplicita full-row (`"col" AS "col"`) — la spec asserisce la proprietà end-user, non il literal `*`; (3) i timestamp audit reali sono `clock_timestamp()` server-side — la proprietà contrattuale è “nessun timestamp JS volatile”, non il nome di una specifica clock function. Gap census chiuso da evidenza: anche `tmp_update_` è volatile e mascherato. Registrazione completata: golden-format §6.5, manifest `sql-generation` cases=8, `extract:sql`, README/AGENTS, freshness gate a 5 superfici e relative specs. GREEN in-sessione: sql spec 10/10, full suite 74/74, extraction-diff fresh 5/5. Prova del 9 end-user: transcript `add/plain` e `update/version-guard` stampati leggendo solo `golden/sql/vectors.json`, con SQL completo e params tagged (`version` bigint `"1"`).

### 24.4 Domande aperte — NESSUNA da utente

Tutte le questioni emerse sono evidence-closable in esecuzione: seam iniezione Repository (3 candidate note), shape esatta transcripts HTTP, granularità normalization registry. Nessuna dipende da preferenza utente: il contratto è "cattura il comportamento reale deterministicamente" — il come è evidenza.

### 24.5 Sequenza esecuzione

PROCEED → M2.1 (wrapper completo: branch, RED end-user, implementazione, GREEN, prova del 9, ledger, finish) → M2.2 → … in ordine di dipendenza. Ogni milestone chiude con gitflow finish prima della successiva.

### 24.8 M2.3 execution design — SQL harness testee TS (2026-12-10, PROCEED "procedi")

**Doc receipts (letti in sessione prima di agire, riferimenti lineari):**
- `harness/testee-protocol.md:1-16` — batch JSON Lines stdio; testee esegue e riporta, mai giudice; exit 0 comunque.
- `harness/testee-protocol.md:49-70` — tagged descriptor codec condiviso, additivamente estensibile (bigint/decimal/instant…).
- `harness/testee-protocol.md:72-94` — pattern estensione additiva per-superficie (crypto ops): input plain documentati, output kinds nuovi, round-trip guidato dal runner.
- `harness/run.ts:84-153` — driver fabric-crypto surface-conditional nel runner: costruzione requests dai golden inputs, confronto byte-exact, negative = rejection attesa, report+exit code.
- `specs/harness-crypto.spec.ts:48-84` — pattern spec end-user harness: calibration PASS numerato + hard cases + corrupted negative-proof con evidenza onesta (mismatch, mai crash).
- `tools/extract-sql.ts:150-179` — GAP replayability (classe §16.9, identica a M2.1): gli input delle operazioni (values/match/rows/actor) sono embedded nei lambda dell'extractor e NON esistono nel golden — nessun testee può essere guidato dal solo artifact.
- `tools/extract-sql.ts:71-110` — recording fake: discriminazione per contenuto SQL (pg_raise probe senza RETURNING → zero rows; RETURNING/SELECT → fixture row; bulk target write → rowCount=input rows).
- `spec/golden-format.md:162-180` — §6.5 registrato in M2.2: cases `{id,op,entity,transcript}`; transcript `{sql,params}`; mask volatilità documentata.
- `primebrick-v3-fabric-spec/docs/ai/workflow.md:127-150` — tests are deliverables; TOC finisce con spec GREEN in-sessione + prova end-user reale.
- `primebrick-v3-fabric-spec/docs/ai/commit-verification.md:8-33` — commit ogni turno modificante; piano aggiornato prima del commit.
- `primebrick-v3-fabric-spec/docs/gitflow.md:42-49,86-90` — audit obbligatorio (eseguito: clean su develop); commit su feature branch senza permesso ulteriore.

**GAP replayability — fix governato (precedente M2.1 verbatim)**: extractor evolve per emettere `input` strutturato per-case (tagged descriptors, foglie uniformi) → re-extraction → golden-format §6.5 additive update. Legale: contenuto superficie evolve via re-extraction con review, formato v1 intatto — identico al fix generation/keys di M2.1.

**Input shape design** — il case porta già `op`+`entity` top-level; `input` contiene solo gli argomenti oltre entity, chiavi documentate per-op, tutte le foglie in tagged descriptor codec:
- add: `{values:<object-desc>, actor:<string-desc>}`; update: `{payload:<object-desc>, actor}` (identity+updates+version merged, come la firma reale); delete: `{match:<object-desc>, actor}`; findByUUID: `{uuid:<string-desc>}`; findAll: `{filter:<null-desc>}`; addMany/updateMany/deleteMany: `{rows:<array-desc>, actor}`.

**Op design (testee-protocol additive)**: `{"id":"add/plain","op":"sql-generate","input":{"entity":"test_item","operation":"add","args":{...}}}` → il testee costruisce il Repository reale sul recording client documentato, esegue l'operazione, risponde `{k:"sql-transcript", v:[{sql, params:[desc…]}…]}` con lo SQL grezzo (suffix random incluso). Il recording-client response contract è parte del protocollo (il port lo reimplementa): pg_raise-probe senza RETURNING → zero rows; RETURNING/SELECT → una fixture-row entity-shaped; bulk target write → rowCount = numero righe input; tutto il resto → zero rows.

**Runner driver sql-generation**: una request per case; confronto per-step: count eguale, sql byte-exact dopo mask runner-side `tmp_(add|update|delete|old)_…_[hex16]→XXXXXXXXXXXXXXXX` (la mask vive runner-side: il testee resta dumb, mai giudice né normalizzatore), params deep-equal order-sensitive; fail detail con step index + primo punto di divergenza — evidenza leggibile.

**Shared fixture module** `tools/sql-fixture.ts`: codec describe/materialize, makeRecorder, fixtureRow, normalizeSql, invokeOperation dispatch — UNA sola invocation path condivisa fra extractor e testee TS (anti-drift per costruzione: se divergono, il calibration fallisce). I port nativi reimplementano dal protocollo, mai da questo file.

**Corrupted testee (negative-proof onesta)**: generatore SQL naive hand-written (plain INSERT…RETURNING * senza conflict-CTE, UPDATE senza version guard, DELETE FROM hard-delete, bulk senza temp-table) — la classe esatta di errori di un port frettoloso; il runner deve condannare con byte-mismatch evidence, mai crash.

**RED spec design** — `specs/harness-sql.spec.ts`, end-user implementer di un port SQL: (1) replayability: ogni case golden porta input completo per-op; (2) calibration: TS testee exit 0, 8/8 pass; (3) hard cases passano (update/version-guard, delete/soft-delete, add-many temp-table); (4) corrupted naive port condannato con evidenza sql-mismatch; (5) protocollo/golden-format documentano la superficie (anti-drift doc).

**Baseline RED attesa**: tutti fail — input assente nel golden, driver/testee inesistenti. Misurata empiricamente.

**Execution outcome M2.3 (2026-12-10, chiusura wrapper):** fabric-spec `c0451cc` → merge `a3dca9f` su develop. RED onesto misurato pre-implementazione: 0 pass/8 fail (input assente, driver/testee/docs inesistenti) — baseline esattamente come disegnata. Implementazione: `tools/sql-fixture.ts` shared invocation path (codec describe/materialize simmetrici, makeRecorder, invokeOperation dispatch, captureTranscript, CASE_INPUTS canonical — la stessa data invocata è quella golden-recorded, truthfulness strutturale); extractor refactor + emissione `input` per-case; re-extraction con review diff: **172 inserimenti / 0 deletions** — puramente additivo, transcript byte-identici (evidenza che il fix è la sola input-completeness); runner driver sql-generation con firstDiff excerpt evidence; testee TS 40 righe thin-adapter; corrupted naive hand-written. GREEN in-sessione: spec harness-sql 8/8, full suite 82/82, extraction-diff 5/5 fresh. Prova del 9 tripla end-user: (1) calibration `PASS 8 FAIL 0`; (2) corrupted `FAIL 8` con excerpt leggibili — `DELETE FROM` hard-delete condannato verbatim contro la soft-delete CTE, bulk senza temp-table condannato come step-count mismatch 1-vs-7/8; (3) black-box stdio: request costruita leggendo solo il golden (come un implementatore Python/C#) → response byte-identica SQL+params, version guard SQL-side presente, bigint `"1"` esatto. Decisioni evidence-closed ledgered nel brief §17. Zero domande-da-utente emerse — tutto evidence-closable per costruzione.

### 24.9 M2.4 execution design — HTTP golden extraction (2026-12-11, PROCEED "procedi")

**Doc receipts (letti in sessione prima di agire, riferimenti lineari):**
- piano §24.2 (`arch-polyglot-root.md:1859-1862`) — HTTP surface census: in-process attraverso la real chain, handler invocati con recording-backed service, corpus per-shape non esaustivo.
- `primebrick-v3-sdk/src/http/entity-router.ts:10-26` — route table canonica: meta/list/create/get/update/delete/restore/bulk/purge/audit, chain auth→RBAC→validation→ONE service call→RFC7807.
- `primebrick-v3-sdk/src/http/rpc-router.ts:297-310` — `RouteHandler = (req, res, url) => Promise<boolean>` raw Node shape; `RpcRouterDeps` per port injection.
- `primebrick-v3-sdk/src/http/__tests__/entity-router-check-exists.test.ts:119-145` — precedente sdk in-process: stub `IncomingMessage`/`ServerResponse` fabrication, NESSUN server — il pattern canonico di invocazione.
- `primebrick-v3-sdk/src/auth/verify-http.ts:20-30` + `verify.ts:58-71` — microservices = GATEWAY-RESOLVED mode: `deserializeAuthUserFromHeaders`, nessuna porta/DB.
- `primebrick-v3-sdk/src/auth/auth-user-serializer.ts:83-140` — auth deserialization è plain header read (`x-user-*` defaults): anti-spoofing è provenance al transport edge, NON verificata in questa chain → in-process si guidano headers fixture, auth deterministico e fedele per costruzione; RBAC enforcement resta nella chain (permission set deserializzato) quindi 403 è catturabile davvero.
- `primebrick-v3-sdk/src/auth/auth-config-cache.ts:18-50` — `initAuthConfig(port)`+`loadAuthConfig()` fixture-injectable in-process.
- `primebrick-dal-v3/src/entity/domain-service.ts:55-76` — DomainService ctor I/O-free, `dal` lazy privato → `getDal()` singleton risolto al primo uso: l'extractor controlla la prima chiamata.
- `primebrick-dal-v3/src/dal/dal.ts:140-147,239-240` — seam `repoDecorator` nella DalConfig: `(repo) => Repository` backs `dal.entityService` — sostituzione recording-backed legittima per extraction; `entityService` accetta anche `cfg.repo`.
- `primebrick-dal-v3/src/dal/dal.ts:900-914` — `getDal(config)`: prima chiamata crea il singleton; pool pg lazy — `new pg.Pool` non connette fino alla prima query, che non arriva mai perché il repo è recording-backed.
- `primebrick-us-v3/boilerplate/src/controllers/http/entities-route.ts:1-58` — decl reale test_item: readPerms AUTHENTICATED_USER, writePerms AUTHENTICATED_ADMIN, envelope `{entity}` strict, service `new TestItemsService()` produzione.
- `tools/sql-fixture.ts` (M2.3) — recording client backbone riusato: transcript capture + pool-shape `connect()`.
- `primebrick-v3-fabric-spec/docs/ai/workflow.md:127-150` — tests are deliverables; spec GREEN in-sessione + prova end-user.
- `primebrick-v3-fabric-spec/docs/gitflow.md:42-49,86-90` — audit obbligatorio; commit su feature senza permesso ulteriore.

**Design extraction** — surface `http-crud` (vector-corpus):
- **Metodo**: stub req/res fabrication (precedente sdk test) + headers `x-user-*` fixture + `initAuthConfig` fixture port + `getDal` singleton con `repoDecorator` → recording-backed Repository. La chain reale gira: auth deserialize → RBAC → validation → service (DomainService produzione) → RFC7807. Zero server, zero NATS, zero PG.
- **Responder content-fidelity** (differenza chiave vs M2.2): l'HTTP materializza le risposte dai result set — il recording client deve rispondere content-truthful per shape di query (rows per SELECT dati, count per COUNT, fixture row per RETURNING/GET). Discriminazione per contenuto SQL documentata, estensione del contratto M2.2/M2.3. Determinismo per costruzione: i valori di risposta derivano dai fixture row, mai da orologi/uuid reali.
- **Case shape**: `{id, input:{method, path, query?, body?, user}, response:{status, body}}` — request/response wire transcripts. `user` = profilo fixture (admin/user/none) perché RBAC è parte del contratto wire.
- **Corpus per-shape**: create success 201, create validation-error 400 RFC7807, create forbidden 403 (user senza write perm), get success 200, get not-found 404, update success, delete success, list success wire-contract, list validation error, unauthenticated 401. Su test_item come da census.
- **Volatility audit**: risposte materializzate da fixture row → deterministiche; errori RFC7807: verificare empiricamente assenza di timestamp/instance volatili — se presenti, normalization registry documentata in golden-format §6.6.
- **Registry**: golden-format §6.6 nuova sezione surface + manifest entry + `extract:http` script + SURFACES gate + spec oracle — stesso wrapper M2.2.

**RED spec design** — `specs/http-extraction.spec.ts` end-user implementer Python/C#: (1) golden exists + oracle byte-identical re-run; (2) ogni case porta input request completo + response attesa replayable; (3) hard behaviors catturati: envelope `{entity}` strict validation 400, RFC7807 shape (type/title/status/internal_code), RBAC 403 con perm mancante, 404 not-found, list wire contract `{items,…}`, success shapes 200/201; (4) nessun volatile non-masked; (5) params/body tagged dove bigint appare.

**Baseline RED attesa**: tutti fail — golden+extractor inesistenti. Misurata empiricamente.

### 24.10 M2.4 execution outcome — HTTP golden extraction COMPLETATO (2026-12-11)

Wrapper 6-step senza eccezioni. **Restart brief §17: prossimo passo M2.5 — migrations outcomes golden extraction** (indipendente da M2.4). Zero rianalisi: evidence chiusa qui.

- **Implementazione**: `tools/extract-http.ts` + `tools/http-recording-pool.ts` + `golden/http/vectors.json` — 11 cases; merge **`17e28e3`** su develop (fabric-spec), implementazione `9b05c1f`.
- **Metodo ratificato empiricamente**: chain reale in-process — req/res fabricate (precedente sdk-test) → makeEntityRouter (auth gateway-headers fixture → RBAC reale → validation → **TestItemsService/DomainService produzione**) + boundary `mapDalError` REALE importato (i DAL error sono rethrown dal router per design: la mappa RFC7807 vive in createHttpServer). Persistenza: patch al driver seam pg (pnpm-store instance condivisa — verificato empirico) — no server/NATS/PG.
- **Scoperte di contratto reali** (il valore del golden): update richiede `version` nel body entity (ERR02); delete richiede `?version=` query (VERSION_REQUIRED 400); delete not-found → err03 "record vanished" 404 distinto da get NOT_FOUND; list wire shape `{rows, page, page_size, total}` — spec errata applicata (precedente M2.2: spec adeguata a behavior reale, mai behavior fake).
- **Dual-module hazard definitivamente risolto per extraction**: `@primebrick/sdk`/`dal-pg` risolvono a DIST dalla chain boilerplate (probe empirico: pkg===dist true, pkg===src false) — ogni import sdk/dal degli extractor DEVE essere dist, mai src, o si forka auth-cache/ALS/getDal singleton. Registrato per M2.5+.
- **Prova**: RED 0/9 → GREEN 9/9; full suite **91/91**; freshness gate **6/6** byte-identical; prova del 9 stampata (201 row body, 403 RBAC RFC7807, 404 NOT_FOUND leggibili senza sorgente).
- **Boundary documentato** (golden-format §6.6): internal-provenance transport edge fuori scope per costruzione — il golden cattura la chain a valle dell'edge, esattamente ciò che l'identità gateway-forwarded produce.

### 24.11 M2.5 execution design — migrations outcomes golden extraction (2026-12-11, PROCEED "procedi")

**Doc receipts (letti in sessione prima di agire, riferimenti lineari):**
- piano §24.2 (`arch-polyglot-root.md:1863-1866`) — census migrations: unica superficie live-PG per definizione behavioral-on-real-DB; outcomes deterministici per costruzione (ordering = filename sort totale); volatile solo timestamps registry → outcome shape, mai stamp.
- piano §24.3 — deliverable: `tools/extract-migrations.ts` + `golden/migrations/vectors.json` — apply/check/tamper/immutability outcomes su PG reale; indipendente.
- `primebrick-dal-v3/src/migrations/engine.ts:44-70` — `MigrationEngineOptions`: pool/schema/patchesDir/dbMetaDir/allowedTrust/approvedReviews/firstBoot/actor/lockWaitMs.
- `primebrick-dal-v3/src/migrations/engine.ts:321-470` — `runMigrations` flow reale: advisory lock primo → first-boot guard anti-bifurcation → registry self-bootstrap → readMode da `<schema>.config_entries` key `db_migration.mode` → manifest provenance gate (fail-closed, securityEvents) → sha per-file vs manifest → registry prefetch → immutability check → apply loop.
- `primebrick-dal-v3/src/migrations/engine.ts:476-565` — apply loop: atomic single-tx segment = DDL+registry row nella STESSA transazione; requires-review → pending_review + degraded + break; failure → status failed in tx propria + degraded + break ordering; nextMode re-read.
- `primebrick-dal-v3/src/migrations/patch-registry.ts:13-33` — `PatchRegistryRow` shape; volatili: duration_ms/applied_at/updated_at; status vocabulary pending/applied/failed/pending_review/approved/resolved_manual.
- `primebrick-dal-v3/src/migrations/manifest.ts:24-38,93-100` — `TrustedKey`(ed25519/spki base64/trust) + `PatchManifest`(version/key_id/issued_at/patches/signature) + `signManifest` — firma ed25519 su canonicalJson.
- `primebrick-dal-v3/src/schema-diff/patch-naming.ts:71-77` — patch identity = filename minus .sql; sha256 hex EOL-normalized.
- `primebrick-dal-v3/test/migrations-engine.test.ts:180-260` — fixture pattern del suite: generateKeyPairSync ed25519 per-run, DER export base64, writeManifestAndKeys, patch authoring programmatico — l'extractor riusa lo stesso pattern; la randomicità della chiave NON entra negli outcomes.
- `primebrick-dal-v3/test/dal.test.ts:1,31` — live-PG suite via `process.env.DATABASE_URL` + dotenv — precedente ratificato: extraction env legge lo stesso `.env` del dal.
- verifica empirica in sessione: PG 18.4 raggiungibile a 127.0.0.1:5432 db `primebrick_dal_test` — estrazione praticabile.

**Design extraction** — surface `migration-outcomes` (vector-corpus):
- **Metodo**: PG reale dev-machine (come la suite dal — invariante documentato, NON violazione di purezza: la superficie è behavioral-on-real-DB per definizione). Schema fixture dedicato `fabric_spec_mig` — DROP SCHEMA CASCADE + setup deterministico per-case-group: l'estrazione è pure function perché ogni run parte da stato iniziale identico per costruzione.
- **Cattura per case**: `{id, input:{setup, patches, options}, outcome:{kind: returned|thrown, result?/error?, registry?}}` — outcome = MigrationRunResult proiettato (mai duration/applied_at/updated_at/signed_key_id) + proiezione registry post-run (patch_name/status/attempts/atomic/error) + errori thrown con message esatto.
- **Corpus per-shape** (sequenziale, stateful per gruppo):
  1. `apply/fresh-boot` — 3 patch DDL, firstBoot → applied in ordine filename, registry 3 righe applied atomic
  2. `apply/idempotent-rerun` — stesso stato → applied [], skipped [3]
  3. `tamper/immutable-registered-patch` — file patch1 modificato + manifest re-firmato → thrown immutability
  4. `gate/requires-review-pending` — pragma requires-review → pendingReview, degraded, non applicata
  5. `gate/requires-review-approved` — resume con approvedReviews → applied (resume semantics autentica)
  6. `failure/atomic-rollback` — p2 SQL invalida → applied [p1], failed p2 con error PG reale, p3 mai tentata, degraded
  7. `guard/first-boot-refusal` — virgin schema senza firstBoot → thrown bifurcation message
  8. `guard/empty-registry-incomplete` — registry bootstrap vuoto poi run senza firstBoot → thrown incomplete materialization
  9. `tamper/manifest-sha-mismatch` — file ≠ manifest sha → thrown + securityEvents patch_sha_mismatch
  10. `tamper/manifest-missing` — patch presenti senza MANIFEST.json → thrown manifest_missing
  11. `check/pending-not-applied` — config_entries db_migration.mode=check → mode check, zero applicazioni, registry intatto
- **Volatility registry documentata**: error text PG è version-pinned (env PG 18.x — invariante in golden-format §6.7); duration/timestamps/key-id esclusi per costruzione; chiave ed25519 per-run random ma mai catturata (fixture-only, labeled fake in commento estrattore).
- **Dist-resolution**: import dal da `primebrick-dal-v3/dist/...` (lezione M2.4) — engine puro senza singleton, ma dist per uniformità.
- **Registry wiring**: golden-format §6.7 + manifest + `extract:migrations` script + SURFACES gate (7 superfici) + spec oracle — wrapper M2.2 standard.

**RED spec design** — `specs/migrations-extraction.spec.ts` end-user implementer Python/C#: oracle byte-identical (richiede PG vivo — skip loud con messaggio se irraggiungibile? NO — fail onesto: la superficie richiede env documentato); envelope surface/version/cases; hard behaviors: ordering filename-totale, atomicità registry-in-tx (status applied solo per patch riuscite), idempotenza rerun, immutability refusal, review-gate pending/degraded/resume, bifurcation guard, manifest fail-closed, proiezione registry senza volatili (mai applied_at/duration_ms nel golden).

**Baseline RED attesa**: tutti fail — golden+extractor inesistenti. Misurata empiricamente.

### 24.12 M2.5 execution outcome — migrations outcomes golden COMPLETATO (2026-12-11)

Wrapper 6-step senza eccezioni. **Restart brief §17: prossimo passo M2.6 — meta byte-comparison harness op + verification finale M2 (exit review)** — dipende da tutte le precedenti, tutte chiuse. Zero rianalisi.

- **Implementazione**: `tools/extract-migrations.ts` + `golden/migrations/vectors.json` — 11 cases; implementazione `4b331fe` → merge **`15cfcba`** su develop (fabric-spec), audit clean.
- **Metodo**: REAL runMigrations su PG vivo dev-machine (DATABASE_URL dal .env della suite dal — precedente ratificato census §24.2: superficie behavioral-on-real-DB per definizione). Oracle per costruzione: schema fixture `fabric_spec_mig` DROP+recreate per gruppo; keypair ed25519 per-run scaffolding mai catturata; proiezione registry senza stamp (duration/applied_at/updated_at/signed_key_id esclusi).
- **Volatile source trovata e masked**: mkdtemp random suffix embedded nei messaggi engine → mask `<dbmeta-dir>` (stessa classe temp-table M2.2) — registry documentata golden-format §6.7.
- **Spec errata su behavior reale** (precedente M2.2, mai behavior fake): (1) review-gate applica le patch ungated precedenti prima di pendere (ordering break AT the review patch); (2) securityEvents non osservabili su thrown — il result object non esce mai dal throw per engine design; la tassonomia refusal vive nei messaggi esatti.
- **Hard behaviors catturati**: apply order = filename sort totale; atomic=true registry rows; idempotent rerun skipped; immutability refusal anche con manifest re-firmato onesto; failure PG reale `syntax error at or near "THIS"` con registry failed + ordering stop; first-boot bifurcation + empty-registry guards; manifest sha-mismatch/missing fail-closed; check mode zero applicazioni.
- **Prova**: RED 0/11 → GREEN 11/11; full suite **102/102**; freshness gate **7/7** byte-identical (7 superfici); prova del 9 stampata in sessione.
- PG env pinning documentato: error text PG pinned a major version 18.x — env upgrade = governed re-extraction con human-reviewed diff.

### 24.13 M2.6 execution design — meta+HTTP+migrations harness ops + exit review M2 (2026-12-11, PROCEED "proceed" — scope ratificato dall'utente)

**Decisione utente (domanda aperta, risposta in sessione)**: acceptance §7.2 richiede harness verde su TUTTE le sei superfici — il slicing nominale di M2.6 (solo meta) era in tensione col criterio ratificato. L'utente ha deciso: **tutte e tre le op in M2.6** — meta-verify + http-serve + migrations-run, acceptance letteralmente verde.

**Doc receipts (letti in sessione prima di agire, riferimenti lineari):**
- piano §7 acceptance (`arch-polyglot-root.md:402-404`) — WS1-M2: harness esegue golden vectors contro testee TS su ext-json fuzz, crypto round-trip, SQL golden, HTTP golden CRUD, meta byte-comparison, migration outcomes.
- piano §24.1 gap matrix (`:1843`) — meta: solo op di confronto mancante; HTTP/migrations: harness op mancanti.
- `harness/testee-protocol.md` intero — transport JSONL batch, op ser/des/derive/seal/open/sql-generate, recording-client contract in 5 regole; testee mai giudica, mask solo runner-side.
- `harness/run.ts:52` (`drive`), `:83-153` (crypto driver), `:155-235` (sql driver come modello: requests da golden cases, compare byte-exact per-step con firstDiff excerpt, report+exit code) — i driver sono blocchi per-surface keyed off `golden.surface`.
- `golden/meta/test_item.json` — snapshot shape `{surface: entity-meta, meta}` (M1.3); `golden/http/vectors.json` — input GIÀ machine-readable `{method,path,user,body}` (design M2.4 replayable); `golden/migrations/vectors.json` — input in PROSA: gap replayability classe §16.9 confermato in sessione.
- `tools/extract-http.ts` + `tools/http-recording-pool.ts` — macchina in-process (fixture auth, fabricated req/res, recording pool seam, mapDalError boundary) da fattorizzare in modulo condiviso.
- `tools/extract-migrations.ts` — fixture authoring + runCase + resetSchema da fattorizzare; `makeFixture`/`signAll` già isolati.
- `harness/testees/ts/sql-testee.ts` + `corrupted/sql-testee-corrupted.ts` — modello testee thin-adapter + port naive hand-written.
- Lezioni M2.4 (`:2016`): sdk/dal risolvono a DIST — import dist ovunque nei testee come negli extractor.

**Design per-op:**

1. **meta-verify** (surface `entity-meta`, snapshot golden): op `meta-serve` input `{entity:"test_item"}` → testee risponde il meta object servito dalla real chain (makeEntityRouter sidecar — construction-time puro, nessun singleton in gioco); runner confronta deep order-sensitive contro golden.meta. TS testee importa la stessa declaration produzione (anti-drift = la declaration stessa). Corrupted: meta hand-written con drift sottile (action mancante, default colonna alterato).

2. **http-serve** (surface `http-crud`): op input `{method,path,user,body?}` → testee esegue la richiesta attraverso la SUA chain e risponde `{status, body}`; runner deep-compare order-sensitive. **Gap replayability trovato in design** (classe §16.9): il responder mode (happy vs empty-reads) è scenario — lo stato dello store è parte del contratto input. Fix governato: extractor emette `input.store` (`"fixture-rows"`/`"empty"`), re-extraction puramente additiva. **Fattorizzazione anti-drift**: `tools/http-fixture.ts` — UNA invocation path condivisa extractor+testee (auth fixture, recording pool, fabricated transport, boundary mapDalError, store-mode). Recording-client contract HTTP documentato in testee-protocol per i port nativi (responder content-truthful per shape: RETURNING/pagination `_total_records`/store mode). Corrupted: port naive — 200-per-create, envelope non strict, RFC7807 senza internal_code.

3. **migrations-run** (surface `migration-outcomes`): gap replayability maggiore — input in prosa. **Fix governato additivo**: extractor emette per-case `input.scenario` machine-readable: array di run `{patches:[{name,sql,pragma?}], manifest:"valid"|"stale"|"absent", options:{firstBoot?,approvedReviews?}, seed_config_mode?}` — la mutazione tamper è implicita nel contenuto patch del run successivo; ogni case è self-contained con la sua lineage (idempotent embeds boot-run come prior). Outcome resta del measured run (ultimo). **Fattorizzazione**: `tools/migrations-fixture.ts` — UNA scenario-execution path condivisa (reset schema, fixture authoring, sign states, runCapture). Op `migrations-run` input scenario → testee esegue su PG reale e risponde outcome proiettato (stessa proiezione no-stamps); runner deep-compare. Documentato in protocollo: la conformità migrations richiede PG vivo per definizione, fixture keypair per-run scaffolding. Corrupted: engine naive — niente advisory lock/atomic registry (applica anche patch failed come applied, niente immutability check).

**Acceptance §7.2 end-to-end**: exit review M2 con tabella evidence per le 6 superfici — harness PASS calibration TS + FAIL corrupted per ognuna.

**RED spec design** — tre spec persistenti (`specs/harness-meta.spec.ts`, `specs/harness-http.spec.ts`, `specs/harness-migrations.spec.ts`) sul modello harness-sql: calibration TS PASS byte-exact; corrupted FAIL con excerpt; black-box stdio request dal solo golden → response identica; per migrations anche oracle re-extraction additiva. Baseline RED attesa: ops/driver/testee inesistenti → fail onesti misurati.

### 24.14 M2.6 execution outcome — milestone M2 CHIUSA (2026-12-11, stessa sessione)

Wrapper 6-step senza eccezioni. fabric-spec commit `612b1c7` → gitflow finish → merge `159d711` su develop, audit clean.

**RED baselines oneste misurate**: meta 0/4, http 0/5, migrations 0/6 (inclusi i replayability-gap previsti — migrations senza scenario machine-readable, http senza input.store). GREEN finali in sessione: meta 4/4, http 5/5, migrations 6/6.

**Acceptance §7.2 eseguito end-to-end in sessione — EXIT REVIEW M2:**

| superficie | calibration TS reference | negative-proof corrupted |
|---|---|---|
| ext-json fuzz | PASS 45/45 | condannato (M1) |
| crypto round-trip | PASS 16/16 | condannato (M2.1) |
| SQL golden | PASS 8/8 | condannato verbatim (M2.3) |
| meta byte-comparison | PASS 1/1 | condannato — drift evidence key-path (actions enabled, column order) |
| HTTP golden CRUD | PASS 11/11 | condannato — 200-vs-201, envelope strictness, RFC7807, version guard |
| migration outcomes | PASS 11/11 | condannato semantico profondo — immutability thrown-vs-blind-apply, first-boot guard, atomicity bookkeeping; zero pass accidentali |

Full suite 117/117, extraction freshness 7/7 byte-identical.

**Esecuzione — scostamenti dal design §24.13, tutti evidence-based:**
- **meta driver**: scritto con drift-locator first-key-path (evidenza leggibile, non solo pass/fail).
- **http input.store**: re-extraction verificata puramente additiva — zero response alterate, solo input ristrutturato (diff linee: doc invariants + chiavi input).
- **migrations scenario forma ARRAY**: la RED spec (contratto end-user, scritta prima) attendeva scenario come sequenza ordinata di run con campo `sql` — la prima implementazione in forma oggetto `{arrange_runs, run}` è stata corretta SULLA spec (mai il contrario): array form, ultimo run = measured, `signed_sql` encoda sha-mismatch. Outcome verificati byte-identici pre/post rework (11/11).
- **corrupted migrations deepened in sessione**: la prima versione falliva solo per schema-missing (strawman); corretta per evidenza semantica profonda — la condanna ora dimostra drift comportamentale reale (blind-apply vs immutability refusal).
- Bash heredoc escaping si è dimostrato inaffidabile per contenuto TypeScript con template literal — le patch chirurgiche finali sono state applicate con edit esatti.

**M2 milestone CHIUSA** — tutti i deliverable §24.1 slicing M2.1-M2.6 completati, acceptance §7.2 letteralmente verde. Prossimo: M3 (testee nativi py/cs per DR-3) — fuori scope questa sessione.

## 25. M3 TIC completa — compliance matrix + divergence registry (2026-12-11)

### 25.1 Doc receipts (letti in sessione, riferimenti lineari)

- piano §5 sequencing (`arch-polyglot-root.md:368-377`) — M3: "compliance matrix bootstrap + divergence registry pubblicato → GATE: WS2 python può iniziare".
- piano §7.3 acceptance (`:406-407`) — "WS1-M3: compliance matrix pubblicata (ts colonna verde) + divergence registry con primi capitoli py/cs". Nessun riferimento a implementazione Python — il testee Python non è nel criterio.
- piano §3 architecture tree (`:300-316`) — repo spec: `compliance/` matrix +/-/N/A/blank viva; `registry/` divergence-points language-param; testee adapter python elencato sotto WS2, non WS1.
- piano DR-6 (`:354-357`) — formato OTel: feature rows × language columns, celle +/-/N/A/blank, blank = ignoto onesto; aggiornata dalla CI matrix, mai a mano.
- piano §23.5 + M1.8 (`:1824-1828`, ledger row M1.8) — la CI è stata sostituita per direttiva utente con enforcement LOCALE extraction-diff: la forma ratificata di "aggiornata dalla CI" è machine-generated + gate locale byte-oracle, mai editabile a mano.
- piano §2.8/P10 (`:259-262`, `:289`) — divergence registry include PERCHÉ ci discostiamo dagli standard ("why not industry default"): divergenza documentata = scelta, non documentata = bug.
- piano DR-3 (`:344-349`) — canonical test names nel registry documentati centralmente (modello gRPC); failure_list per linguaggio pubblica e shrinking-only.
- `spec/golden-format.md:78-95` (§5 Case Id Namespace) — gli id caso sono GIÀ canonici e frozen: `^[a-z0-9-]+/[a-z0-9-]+$`, centrally named, stable, mai riusati. Il canonical naming gRPC-style esiste già per costruzione: nome canonico = `<surface>/<case-id>`.
- `spec/golden-format.md:300-323` (§11 Manifest) — i capitoli prosa sono onestamente sequenziati DOPO le milestone di estrazione: 6 superfici su 7 dichiarano `spec_chapter: null` (solo ext-json ha capitolo 0.2.0).
- census repo fabric-spec in sessione: NESSUNA directory `compliance/` o `registry/` esiste; nessun `.github` (conferma M1.8); harness report shape `{surface, totals, cases[{id, verdict, detail?}]}` — input machine-readable per la matrix già disponibile.

### 25.2 Tensione trovata e risolta da evidenza (non serve domanda)

Il restart brief §17 (scritto da me in compressione) diceva "M3 — testee nativi py/cs". L'evidenza ratificata lo smentisce: acceptance §7.3 non menziona testee nativi, l'architecture tree colloca il testee adapter python in WS2. **M3 è pura infrastruttura di misura + capitoli di analisi — zero codice Python/C#**. La scrittura di §17 era imprecisa, la correggo nel ledger di chiusura TIC.

### 25.3 Design M3 — slicing in 4 milestone

- **M3.1 — canonical test-case registry**: `registry/test-cases.json` machine-GENERATED dai golden corpora (ogni caso = `{name: "<surface>/<case-id>", surface, kind, negative: bool}`), + capitolo `registry/README.md` che documenta il contratto di naming (rinvio a golden-format §5) e il formato failure_list: per linguaggio, array di nomi canonici, pubblico, shrinking-only (può solo perdere righe; aggiungere una riga richiede decision log root — DR-3). Spec di formato persistente.
- **M3.2 — compliance matrix generator**: `tools/build-compliance.ts` — esegue le sei harness-run contro il testee TS di riferimento (stesso vincolo ambientale documentato dell'estrazione: migrations richiede il PG dev-machine), legge i report, emette `compliance/matrix.json` (per-caso, machine-readable) + `compliance/matrix.md` (tabella OTel: righe = superfici, colonne ts/py/cs/rs; ts `+` solo se harness verde; py/cs/rs blank onesto = ignoto). **Mai editata a mano** — enforcement: spec byte-oracle che rigenera e confronta (stesso pattern extraction-diff M1.8 ratificato). Righe = 7 superfici (granularità feature OTel); il drill-down per-caso vive in matrix.json.
- **M3.3 — divergence registry primi capitoli py/cs**: `registry/divergence/` — capitoli PROSA authored (analisi, onestamente hand-written a differenza della matrix): i punti di divergenza linguaggio-specifica già visibili dall'evidenza: (1) bigint/tagged descriptors — JSON non li porta, §7 golden-format; (2) integer materialization widths per linguaggio (ext-json §4.1); (3) object key order significance — Python dict ordinata da 3.7, C# Dictionary non garantisce; (4) decimal scale preservation — Python Decimal arbitrario vs C# decimal 128-bit fixed: semantica NON equivalente; (5) ed25519 disponibilità/encoding per piattaforma; (6) PG error text pinning — i driver nativi espongono i messaggi errore in forma diversa; (7) timestamp/timezone materials; (8) il recording-client contract da reimplementare per sql/http in ogni linguaggio. Più i capitoli "why not industry default" (P10): bare-number encoding senza marker, formato spec interno vs industry format, no AsyncAPI foundation.
- **M3.4 — exit review M3 + GATE**: matrix pubblicata ts verde, registry completo, failure_list py/cs inizializzate vuote (blank onesto — linguaggi non ancora misurati), ledger + dichiarazione gate WS2-apribile.

### 25.4 STOP-GATE utente + correzione di processo (2026-12-11, stessa sessione)

L'utente ha bloccato la TIC: le due domande Q-M3-1/Q-M3-2 erano in gergo senza spiegazione E risolvibili da evidenza — ripetizione esatta dell'errore M1.5 già corretto e ledgerato (§17: mai gergo, mai domande evidence-resolvable). Inoltre i piani lingua non erano stati letti e contenevano requisiti veri. Rimediato in questa sezione: zero domande all'utente, tutto risolto da evidenza.

**Receipts piani lingua (letti dopo il blocco, mai prima):**
- `arch-polyglot-python-microservices.md:525` — divergence point attesi dal piano Python: contextvars, tx-scoping, fuzz vectors ext-json — contenuto seed del registry.
- `arch-polyglot-python-microservices.md:61` — WP5: matrix TS|py progettata per estendersi a TS|py|cs senza redesign; divergence registry language-parameterized.
- `arch-polyglot-csharp-microservices.md:56` — il piano C# ordina: il divergence registry DEVE correggere prima del port: bigint bare-number (ext-json emette bigint come bare JSON number senza marker — core/src/ext-json.ts:30-34) e Decimal convenzione "N.Nd" (entity-decorators.ts:183).
- `arch-polyglot-csharp-microservices.md:84` — WP6-CS: conformance matrix condivisa col piano Python, mai fork.

**Decisioni risolte da evidenza (mai domande):**
- **D-M3-1 righe matrix = superfici**: DR-6 già ratifica "feature rows"; le feature del conformance world sono le 7 superfici; drill-down per-caso in matrix.json machine-readable. Il formato OTel di riferimento conferma: righe feature leggibili, non scariche di casi.
- **D-M3-2 contenuto registry**: seed obbligatorio dai piani lingua (contextvars, tx-scoping, bigint bare-number, Decimal N.Nd — questi ultimi due ORDINATI dal piano C# come pre-port) + gli 8 punti tecnici evidence-based (bigint/tagged descriptors, integer widths ext-json §4.1, key-order py-dict-vs-cs-dictionary, decimal scale py-arbitrary-vs-cs-128bit, ed25519 per piattaforma, PG error text per driver, timestamp/tz, recording-client contract per sql/http) + i 3 why-not-industry ratificati da P10 (bare-number senza marker, formato spec interno vs industry, no AsyncAPI foundation).
- **D-M3-3 forma matrix**: machine-generated dal solo strumento, gate byte-oracle locale (forma ratificata M1.8 del requisito DR-6), mai editabile a mano; py/cs/rs blank onesto = non misurato, distinto da '-'.


## 26. M3.4 exit review — design e receipts (2026-12-11)

### Receipts (letti prima del design)

- acceptance §7.3 testuale (): "WS1-M3: compliance matrix pubblicata (ts colonna verde) + divergence registry con primi capitoli py/cs" — due artefatti, entrambi esistenti post-M3.1/M3.2/M3.3.
- design M3.4 (§25.3): matrix pubblicata ts verde + registry completo + failure_list py/cs inizializzate vuote (blank onesto) + ledger + dichiarazione gate WS2-apribile.
- RP7 (§6 tabella): spec semver — minor aggiunge, major rompe; il gate DR-5/WS2 consuma una versione stabile v0.x.

### Design M3.4

L'exit review è verifica integrata eseguita in sessione, non nuova implementazione. End user: l'implementatore Python WS2 che consuma la spec il primo giorno. Slice:

1. **spec end-user exit-gate persistente**  — codifica l'acceptance come contratto eseguibile integrato (le spec per-artefatto esistono già; questa verifica l'insieme come lo vive il consumatore):
   - matrix.md/matrix.json presenti, byte-oracle fresh (riemissione identica), ts verde sulle 6 superfici misurate, blank onesto altrove
   - registry/test-cases.json presente e coerente con matrix.json (i nomi canonici coprono le stesse superfici)
   - failure list py/cs presenti e vuote (blank onesto — mai misurati)
   - capitoli divergence presenti (9) e referenziati dal README del registry
   - la versione spec dichiarata nel manifest è semver v0.x (RP7 — consumabilità versionata)
2. **esecuzione fresca dell'acceptance in sessione**: rigenerazione matrix con harness reale (evidenza ts verde misurata oggi, non ereditata).
3. **prova del 9 consumatore WS2**: il percorso primo-giorno README → matrix → registry → capitoli, stampato come lo vive il porter.
4. **dichiarazione gate WS2-apribile** nel ledger piano + chiusura milestone M3.

Nessuna implementazione nuova attesa — se la spec RED evidenzia gap reali (es. README non punta ai capitoli, versione manifest assente), la correzione è il task implementativo di questa milestone e segue lo stesso wrapper.

### 26.1 M3.4 execution outcome — GATE WS2 APERTO (2026-12-11)

Exit review eseguita in sessione con wrapper completo. La RED spec ha fatto il suo lavoro: i 5 fallimenti iniziali non erano rumore ma i gap reali di consumabilita — versione semver assente (RP7), capitoli divergence orfani (nessun puntatore dal README registry), percorso consumatore assente dal README repo. Correzioni: spec release 0.1.0 dichiarata in spec/manifest.json (prima release gated — minor aggiunge, major rompe), sezione divergence chapters in registry/README.md, sezione day-one path in README.md. Acceptance §7.3 eseguito fresco: harness reale in sessione, sei superfici verdi misurate oggi. Milestone M3 chiusa: matrix pubblicata ts verde, registry completo, failure list py/cs vuote oneste, capitoli divergence consumabili. **GATE WS2 APERTO.**

### 25.5 M3.3 execution outcome — divergence registry (2026-12-11)

Esecuzione completa wrapper: RED 12 fail onesti → 9 capitoli authored-prose in `registry/divergence/` → GREEN 21/21 → suite 159/159 → merge `9bb8ecd` develop. La forma è prosa authored onesta (a differenza di matrix/registry machine-generated): la spec end-user è strutturale — copertura dei punti mandati, marker di contenuto, evidence citations, zero placeholder; i capitoli citano il contratto che analizzano (golden cases, spec chapters, file:line dei piani lingua). I mandate pre-port dei piani lingua sono verbatim nei capitoli. Lezione confermata: la spec strutturale ha condannato un contenuto genuinamente mancante (termine canonico bare number) — il contratto end-user funziona anche sulla prosa.
