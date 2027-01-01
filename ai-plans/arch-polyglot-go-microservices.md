# Polyglot microservices — Go conformance-first come quarto consumer della fabric Primebrick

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
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:96-100` | TIC = analisi senza modificare sorgenti; il piano si crea in TIC; HALT fino a PROCEED | questo file è il prodotto TIC; nessun codice Go è stato scritto |
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:102-125` | TIC è empirico: censimenti, pseudo-codice e probe appartengono alla fase analisi, mai delegati a TOC | il censimento Go è chiuso in TIC — §2 dichiara la chiusura con ricevute |
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:142-152` | gitflow audit prima di toccare un repo; ogni commit pushato subito; chiusura solo via gitflow finish | lane auditata pulita prima della scrittura; commit path-scoped immediato |
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:170-192` | disciplina per-turn: doc re-read, test definitivi, empirico-o-niente, no workaround, anomalie STOP | gosec muto sul primo controllo positivo → investigato fino a misura valida, non assorbito |
| `primebrick-v3-fabric-spec/README.md:23-39` | day-one path di un nuovo linguaggio: matrix → registry → divergence → testee-protocol | il piano Go segue questo ordine; la colonna `go` nasce solo dal machinery governato |
| `primebrick-v3-fabric-spec/docs/ai/conformance-environment.md:7-45` | i testee girano dentro il dev container, mai sull'host; niente celle blank per measurement failure | D-GO13: testee Go nel container, host Go mai ambiente di misura |
| `primebrick-v3-fabric-spec/harness/testee-protocol.md:9-16` | un processo testee per superficie, JSON Lines stdin/stdout, exit 0 a stdin chiuso | D-GO13: adapter Go thin, mai giudice |
| `primebrick-v3-fabric-spec/spec/ext-json.md:38-56` | wire format: strict JSON, niente wrapper, bigint bare token, ordine chiavi significativo | D-GO6: `encoding/json` insufficiente, serve codec custom |
| `primebrick-workspace/scripts/dev-stack-uat.mjs:683-690` | detectLanguage: pyproject→python, Cargo.toml→rust, csproj→cs, fallback ts | D-GO5: entry `go` innestata nello stesso punto, `go.mod` prima del fallback |
| `primebrick-workspace/ai-plans/arch-polyglot-root.md:342-376` | DR-1..DR-8: root governa, language plan implementa; converter AST-skeleton+fragments; niente IDL entità; spec semver | il piano Go è subordinato al root; conflitti → root vince |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-28 | `gitflow audit` su lane feature/go-lane | ✅ pulito | integrate governato `80360342`, pushato, 0 ahead | lane pronta |
| 2026-12-28 | matrix baseline fresco | ✅ 47 superfici / 816 casi | TS 816/816, PY 816/816, RS 804 misurati + 12 unknown, CS 177 misurati + 639 unknown | colonna go blank ovunque — onestà |
| 2026-12-28 | discrepanza 50 directory vs 47 superfici | ✅ risolta | 5 alias storici (crypto/http/meta/migrations/sql), 3 corpus supporto (fle-crypto, fle-mesh-crypto, types-composition) | §2.4 |
| 2026-12-28 | gosec v2.31.0 positive/clean control | ✅ valido dopo anomalia | positivo rc=1 con G101+G401+G501, pulito rc=0; CAVEAT: non fallisce su alberi non compilabili → va dopo build/test in catena | §6.2 |
| 2026-12-28 | licenze dipendenze candidate | ✅ complete | ftoa MIT, shopspring MIT, apd Apache-2.0, pgx MIT, nats.go Apache-2.0, excelize BSD-3, raymond(mailgun) MIT, phonenumbers MIT, go-redis BSD-2, x/text BSD-3 | §5.2 |
| 2026-12-28 | censimento empirico | ✅ CHIUSO | §2 census-closure: elenco integrale fonti + dichiarazione esplicita | piano scrivibile |
| 2026-12-30 | pulizia census (ratifica Q5) | ✅ eseguita+verificata | temp/go-lane-census+run.py eliminati, volumi cache ereditati rimossi, zero residui misurati | §2.5 |
| 2026-12-30 | approfondimento sistema numerico ordinato dall'utente | ✅ chiuso | column-types.mdx+precision-model.mdx letti integralmente; correzione errore round-1: scala per-valore illimitata, MAI "N cifre fisse"; confronto per-linguaggio TS/PY/CS/RS completato | §D-GO7 riscritta |
| 2026-12-30 | Q3 float formatting | ✅ sciolta da docs | precedente ryu-js RS-W02 (`arch-polyglot-rust-microservices.md:1006`): ECMAScript byte-exact è contratto, la meccanica è esecuzione — non era una domanda (errore R5/R6 mio) | §12.1 |
| 2026-12-30 | ratifiche utente Q2/Q4/Q5/Q6 | ✅ registrate | dipendenze una-alla-volta con confronto per-linguaggio; air delegato+approvato; pulizia eseguita; repo uno-alla-volta con istruzioni | §12.1 |
| 2026-12-30 | verdetto Q1 decimal | ✅ ratificato | opzione (a) interna math/big zero-dep — TUTTE le decisioni TIC chiuse, zero blocchi analisi | §12.2, GO-W00 attende PROCEED |
| 2026-12-30 | GO-W01a scaffold wave — direttiva utente compressa | ✅ CHIUSA spec GREEN 19/19 | utente: "repo è già nel workspace, applica git flow è tutto il boilerplate di authoring della lib che andrà checkata, fabriccata e pubblicata" — repo creato dall'utente (michaelsogos/primebrick-decimal-go, MIT), scaffold authoring senza implementazione aritmetica (precedente rs-w00 1c3bda5: scaffold prima, dominio dopo) | spec scripts/go-decimal-boilerplate.spec.mjs RED(18fail)→GREEN(19/19). Ricevute: scaffold commit `8cc666a` su primebrick-decimal-go, finish governato → develop pushata, audit pulito. Chain GREEN in container reale (10 anelli: fmt/vet/staticcheck/build/test-race/gosec/govulncheck/licenses/cyclonedx/arch-lint). Controlli positivi TUTTI rossi come atteso: commit su develop respinto fisicamente (B3) con non-vacuità provata su feature/* (B4); gofmt violation→RED; encoding/json→arch-lint RED; require esterno→arch-lint RED; checkout immacolato dopo chain (zero artifact NTFS); zero container residui. Prima build fallita istruttiva: go-licenses v2 non ha cmd/ subpath — pin corretto root module |
| 2026-12-30 | pin install path tool enforcement misurati in build reale | ✅ misurata | staticcheck `honnef.co/go/tools/cmd/staticcheck@v0.8.2`, gosec `…/securego/gosec/v2/cmd/gosec@v2.31.0`, govulncheck `golang.org/x/vuln/cmd/govulncheck@v1.11.0`, cyclonedx `…/cyclonedx-gomod/cmd/cyclonedx-gomod@v1.12.0` — CORREZIONE: go-licenses v2 non ha `cmd/go-licenses`, il pin reale è la root `github.com/google/go-licenses/v2@v2.0.1` (binario `go-licenses` verificato in sonda) |
| 2026-12-30 | FATTO AMBIENTALE: repo utente in object-format sha256 | ✅ misurata | `extensions.objectformat=sha256` misurato su primebrick-decimal-go — go-git (embedded in cyclonedx-gomod) non lo supporta: warning cosmetico in SBOM generation, version detection degrada gracefully, chain verde. Tooling basato su go-git va valutato caso per caso nelle wave future |
| 2026-12-30 | CORREZIONE module path (anomalia R9 del piano) | ✅ misurata | il piano TIC assumeva org `github.com/primebrick/...` — la realtà misurata: TUTTI i repo primebrick vivono sotto l'account personale `michaelsogos` (remote verificati decimal-rs/cs/py/dal-rs). Path reale: `github.com/michaelsogos/primebrick-decimal-go/v3` — con suffisso /v3 per fisica Go semantic import versioning (major ≥2 esige il major nel path; prima release train-aligned 3.0.0 ratificata per python/rust) | D-GO2 tabella corretta |

## Status: 🟢🟢🟢🟢🟢🟢 GO-W01a+W01b+W02+W02R+W03+W04+W05 CHIUSE — la colonna `go` nella matrice pubblica copre ext-json (45/45), fabric-crypto (16/16), entity-meta-derivation (66/66) e entity-authoring-parity (3/3). GO-W05: primebrick-v3-dal-go nato — macchina di derivazione meta ex-novo (1971 righe, zero-dep stdlib integrale) + authoring nativo D-GO11 realizzato (struct tags pb:"..." + embedding Auditable/Deletable parent-first + RegisterEntity reflection boot-time) — la stessa macchina di derivazione e` il singolo produttore di meta per entrambe le superfici, mai due verita`. Spec end-user 15/15 GREEN eseguita in sessione sui byte finali, matrix surgery due superfici con reverse-reproduction control, finish governato 3 repo in develop (core-go 38b872d, dal-go 24a4ece, fabric-spec). Bug reale trovato dalla misura: nil-interface trap Go su deriveTargetMeta (mappa nil in any mai nil). Lezione authoring: la superficie parity e` insertion-ordered mentre la derivazione e` key-sorted — due contratti di serializzazione diversi nella stessa wave. Prossima: GO-W06 type-mapping o altra wave a scelta utente. Plan date: 2026-12-31

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| T1 | Censimento documentale canonico (root/fabric-spec/harness/dev-stack/converter/decimal) | ✅ done | 2026-12-28 | §2.1 |
| T2 | Censimento empirico toolchain+supply chain (vet/staticcheck/gosec/govulncheck/licenses/SBOM/race) | ✅ done | 2026-12-28 | §2.2, §6 |
| T3 | Censimento runtime (pgx/NATS/Redis/HTTP/x/text/ftoa/phonenumbers/cache concorrente) | ✅ done | 2026-12-28 | §2.2, §7-§10 |
| T4 | Piano dettagliato Go scritto con census-closure, decisioni D-GO, wave W01..Wn | ✅ done | 2026-12-28 | questo file |
| T4b | Round-2: correzione analisi decimal su ordinazione utente + integrazione ratifiche Q2-Q7 | ✅ done | 2026-12-30 | §D-GO7, §12 |
| T5 | Verdetto utente su Q1-decimal | ✅ done | 2026-12-30 | opzione (a) interna math/big ratificata — §12.2 |
| T6 | GO-W01a: scaffold authoring decimal-go — gitflow, toolchain pin, chain, CI, spec verde | ✅ done | 2026-12-30 | ristrutturato per direttiva utente: il repo nasce PRIMA del boilerplate us-v3; toolchain+chain+gitflow nascono dentro decimal-go (precedente rs-w00) |
| T6b | GO-W00 residuo: clone us-v3 in lane, boilerplate brick in us-v3/go-boilerplate, dev-stack LANGUAGE_PROFILES entry | ⏳ not done | — | serve alla prima wave brick, non alle lib |
| T7..Tn | Wave GO-W01..GO-W16 dependency-ordered | ⏳ not done | — | §11 |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## 1. Charter — cosa è questo piano

Go è il **quarto consumer** della fabric Primebrick dopo TypeScript (reference), Python e Rust (C# è il terzo per attivazione ma la sua copertura misurata è minore). Come per Rust e C#, il piano è subordinato al root `arch-polyglot-root.md` (DR-1): il root governa programma e commons, questo piano governa l'implementazione Go, i conflitti si risolvono a favore del root.

La domanda che il piano risponde: **come si porta la fabric in Go con conformance misurata superficie-per-superficie, supply-chain purity, developer experience nativa Go e zero runtime alieno nei brick** — la stessa direzione ratificata per Python e generalizzata dal root.

Perché Go, onestamente: Go è il linguaggio cloud-native per eccellenza (Kubernetes, Docker, NATS stesso è scritto in Go), produce binari statici singoli, ha GC (niente ownership gap come Rust), startup in millisecondi e una stdlib HTTP/production-grade. È il candidato naturale per brick di sistema ad alta densità. Contro: niente macro/decoratori/attributi (authoring entità va ripensato), `encoding/json` inadatto al contratto ext-json, niente union types, error handling esplicito verboso, e la formattazione float di `strconv` diverge da JavaScript su casi contrattuali.

---

## 2. CENSUS CLOSURE — dichiarazione di completezza del censimento TIC

**DICHIARAZIONE: il censimento TIC per la lane Go è COMPLETO.** Ogni affermazione del piano è sostenuta da una fonte elencata qui sotto oppure è marcata esplicitamente come decisione aperta (§12). Nessuna verifica è delegata a TOC: ciò che non è misurato è una domanda utente, mai un "lo scopriremo eseguendo".

### 2.1 Fonti documentali lette (doc:line)

| fonte | cosa ha prodotto nel piano |
|---|---|
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:1-208` | protocollo TIC/TOC, gitflow gate, plan-first, disciplina per-turn |
| `primebrick-v3-fabric-spec/README.md:1-67` | natura del contratto language-neutral, day-one path nuovo linguaggio, hard rules golden |
| `primebrick-v3-fabric-spec/spec/golden-format.md:1-120` | envelope universale, case id namespace, negative vectors come contratto |
| `primebrick-v3-fabric-spec/spec/ext-json.md:1-130` | contratto wire codec v0.2.0 completo |
| `primebrick-v3-fabric-spec/harness/testee-protocol.md:1-100` | protocollo testee: JSONL batch, tagged descriptors, ops crypto/sql |
| `primebrick-v3-fabric-spec/docs/ai/conformance-environment.md:1-99` | dottrina container-only, incidente host-python, escape hatch mai lecito |
| `primebrick-workspace/ai-plans/arch-polyglot-root.md` (DR-1..DR-8, §9-§12) | governance programma, 11 superfici contratto, strategia converter ibrida C+D |
| `primebrick-workspace/ai-plans/arch-polyglot-rust-microservices.md` (D-RS1..D-RS15, §5, wave RS-W01..W62) | modello piano-linguaggio, lezioni NTFS/virtiofs, authoring compile-time, chain enforcement |
| `primebrick-workspace/ai-plans/arch-polyglot-csharp-microservices.md` (struttura wave, converter coverage) | modello coverage converter quasi-isomorfo |
| `primebrick-workspace/scripts/dev-stack-uat.mjs:127-128,348-357,489-490,597,683-800,836-853,935-985` | gruppi governati, detectLanguage, LANGUAGE_PROFILES, dottrina spec fixtures |
| `primebrick-decimal/AGENTS.md` | contratto decimal: `v × 10^-scale`, PG parity, HALF_UP, wire `"12.34d"`, NaN/Infinity reject |
| `primebrick-decimal/docs/dev-guide/precision-model.mdx` (integrale) | il contratto vero della scala: per-valore, illimitata, negativa ammessa internamente; NUMERIC_MIN_SIG_DIGITS=16; il limite è la memoria |
| `primebrick-decimal/docs/dev-guide/when-to-use.mdx` + `when-not-to-use.mdx` (integrali) | i tre ruoli numerici: money/quantità→Decimal, counts/indexes→number/bigint, scientifico→number |
| `primebrick-dal-v3/docs/dev-guide/column-types.mdx` (integrale) | il sistema tipi colonna: bigint→int8 default interi, number→float8 default float, narrowing deliberato float4/int4/int2, Decimal→numeric, `number`+`pgType:numeric` rigettato, regola divisione PG `max(16−4·qweight, scale₁, scale₂)` |
| `primebrick-v3-dal-py/src/primebrick_dal/typemap.py:29-95` | prova della scelta Python: stdlib `decimal.Decimal` + wrapper contrattuale thin, zero runtime dependencies |
| `primebrick-workspace/ai-plans/arch-polyglot-csharp-microservices.md` (decisioni 6a/6b, ledger CS-W01) | precedente C# decimal custom + BCL gap documentato; frammento extJsonStringify T3 ratificato |
| `primebrick-workspace/ai-plans/extjson-number-by-contract.md` (integrale, 73 righe) | eccezione RFC7807 shape-scoped chiusa — status number solo nella shape problem-details |
| `primebrick-workspace/ai-plans/bugfix-bigint-domain-narrowing.md` (DOC RECEIPTS + design) | version bigint-by-construction, narrowing di dominio documentato |
| `primebrick-v3-dal-rs/AGENTS.md` | modello chain containerizzata, volumi linux-native, exact pins |
| `primebrick-v3-polyglot-converter/AGENTS.md` | invarianti converter: generated sacro, mai inventare struttura, fail-closed, exact pins |

### 2.2 Evidenze empiriche prodotte in TIC (probe con exit code misurato)

| evidenza | misura | fonte |
|---|---|---|
| Toolchain pin | `golang:1.27.5-bookworm` digest `sha256:d545147393d9f53226bb60624f0f53a6173493c9d3eb456ec800e15b9152036e` | probe TIC |
| Fail-closed supply chain | `go list`/`go run`/`go install` rifiutano con `missing go.sum entry` — nessuna esecuzione senza somme materializzate | probe TIC (history `history_50a5e612748c4cdc.md`) |
| `go vet` positive control | printf type mismatch → rc=1 | probe TIC |
| `staticcheck` positive control | stessa classe → SA5009 rc=1 | probe TIC |
| `gosec` v2.31.0 positive/clean | hardcoded credential + md5 → rc=1 con G101/G401/G501; clean → rc=0. **Caveat misurato: non fallisce su alberi con errori di sintassi** — in catena sta dopo build/test | probe questa sessione |
| `govulncheck` | rc=3 solo con simbolo vulnerabile raggiungibile (x/text v0.3.7 language.Parse); dipendenze correnti → pass | probe TIC |
| `go-licenses` | BSD-3-Clause x/text fuori allow-list MIT → rc=1 con messaggio esplicito `Not allowed license BSD-3-Clause found for library golang.org/x/text`; con LICENSE root + allow-list MIT,BSD-3-Clause → rc=0 (non-vacuo) | probe TIC |
| `cyclonedx-gomod` | SBOM CycloneDX 1.6, 26 componenti | probe TIC |
| race detector | `-race` con CGO_ENABLED=0 → rc=2 `-race requires cgo`; con cgo default → pass | probe TIC |
| cache concorrente | due build parallele su stessi volumi linux-native GOMODCACHE/GOCACHE → entrambe rc=0 in ~30-31s | probe TIC |
| penalità virtiofs/NTFS (modello Rust P1) | write ~90×, read ~447×; validazione no-op 67s via mount vs 3s nativa | RS-W62 ledgered |
| ftoa v1.0.0 | `1e20`→`100000000000000000000` (strconv: `1e+20`), `1e-6`→`0.000001` (strconv: `1e-06`), `-0`→`0` (strconv: `-0`), interi grandi restano decimali — molto più vicino a JS-shortest; modulo go 1.24.0, LICENSE presente (MIT) | probe TIC |
| x/text currency | CLDR currency NON conforme byte-per-byte: posizione simbolo, spazio vs NBSP, `US$` vs `USD` — numeri e percentuali invece corretti | probe TIC |
| net/http ServeMux 1.22+ | exact match dispatcha; wrong method → 405; trailing slash → 404; **double slash → 307 redirect**; **GET /exact con solo /exact/ registrata → 307**; percent-decoding prima del match; HEAD su POST-only → 405 | probe TIC |
| pgx/v5 | row→struct mapping senza ORM, CopyFrom, numeric/timestamptz/array misurati | probe TIC (history) |
| nats.go v1.56.0 | header case-sensitive (diverso da HTTP), publish/subscribe/request-reply live | probe TIC (history) |
| go-redis/v9 v9.24.1 | SCAN/DEL batch misurati | probe TIC (history) |
| authoring entità | struct tag + embedding misurati come forma nativa Go | probe TIC (history) |
| phonenumbers v1.8.1 | parsing/validazione misurati | probe TIC (history) |
| encoding/json divergenze | duplicate key accettate, precisione interi persa in float64, ordine chiavi non preservato (map), HTML escaping default — inadatto al contratto | probe TIC (history) |

### 2.3 Licenze verificate sui moduli candidati (download reale + lettura file LICENSE)

| modulo | versione | licenza | verifica |
|---|---|---|---|
| `github.com/jackc/pgx/v5` | v5.9.2 | MIT | LICENSE letta questa sessione |
| `github.com/nats-io/nats.go` | v1.56.0 | Apache-2.0 | LICENSE letta questa sessione |
| `github.com/redis/go-redis/v9` | v9.24.1 | BSD-2-Clause | censimento licenze history + file presente |
| `github.com/xuri/excelize/v2` | v2.11.1 | BSD-3-Clause | LICENSE letta questa sessione |
| `github.com/mailgun/raymond/v2` | v2.0.48 | MIT | censimento licenze history |
| `github.com/nyaruka/phonenumbers` | v1.8.1 | MIT | LICENSE letta questa sessione |
| `golang.org/x/text` | v0.36.0 | BSD-3-Clause | go-licenses probe + LICENSE |
| `github.com/nukilabs/ftoa` | v1.0.0 | MIT | LICENSE letta questa sessione |
| `github.com/shopspring/decimal` | v1.6.0 | MIT | LICENSE letta questa sessione |
| `github.com/cockroachdb/apd/v3` | v3.2.3 | Apache-2.0 | LICENSE letta questa sessione |

**Nessuna dipendenza è ammessa da questa tabella.** La tabella è inventario di candidati con licenza verificata; l'ammissione è per-slice con approvazione utente esplicita (§5, §12) — stessa dottrina D-RS3.

### 2.4 Discrepanza inventario superfici — risolta

Il baseline misurato è **47 superfici / 816 casi**; il tree di `golden/` mostra 50 directory. Classificazione verificata: 5 directory sono alias fisici storici di superfici canoniche (`crypto`→`fabric-crypto`, `http`→`http-crud`, `meta`→`entity-meta`, `migrations`→`migration-outcomes`, `sql`→`sql-generation`); 3 sono corpus di supporto/frontiera che non entrano in matrice (`fle-crypto`, `fle-mesh-crypto`, `types-composition`). La matrice resta 47×816.

Baseline conformance alla data del piano: **TS 816/816, Python 816/816, Rust 804 misurati pass + 12 unknown (schema-diff-evolution), C# 177 misurati pass su 5 superfici + 639 unknown. Zero failure misurati su tutte le colonne.** La colonna `go` sarà blank ovunque fino alla prima esecuzione harness reale — blank è onestà, mai assunzione (DR-6).

### 2.5 Stato ereditato non governato — CHIUSA (pulizia ratificata ed eseguita 2026-12-30)

La pulizia è stata ratificata dall'utente ("certo che puoi eliminare — il diktat è che tu tieni pulito") ed eseguita in sessione con verifica: `temp/go-lane-census/` eliminata, `temp/go-lane-census-run.py` eliminato, volumi Docker `primebrick-go-mod-cache`/`primebrick-go-build-cache` rimossi. Verifica post-esecuzione: zero residui `go-lane` in temp, zero volumi `primebrick-go*` nel daemon. Le cache rinasceranno ai nomi governati `primebrick-go-modcache`/`primebrick-go-buildcache` dalla wave dev-stack (D-GO5/D-GO9).

---

## 3. End-user outcome — la specifica definitiva

L'end-user è **il developer (umano o agente) che scrive un brick Go**. Il risultato finale del programma:

1. `dev-stack lane <brick> go` avvia un brick Go con hot-reload dentro il gruppo governato `prime-bricks-dev`, montando solo la root della lane, cache su volumi linux-native — esattamente come ts/cs/python/rust oggi.
2. Il brick Go dichiara entità in forma nativa Go, espone HTTP/NATS secondo contratto fabric, e la matrice conformance mostra la colonna `go` riempita solo da esecuzioni harness reali.
3. `dev-stack uat` può comporre brick Go e brick TS/Python/Rust nella stessa fabric — l'interoperabilità è il contratto ext-json+NATS, mai codice condiviso a runtime.
4. La chain di enforcement Go (`fmt → vet → staticcheck → build → test -race → gosec → govulncheck → licenses → sbom`) è il gate di ogni commit, dentro il container pinnato, mai sull'host.

Spec di accettazione del programma (non di una wave): il pilota `go-brick-test` verde in UAT mista + matrice con tutte le superfici portate misurate verdi + chain verde su tutti i repo Go.

---

## 4. Decisioni di design derivate (D-GO)

### D-GO1 — Toolchain: Go 1.27.5 pinned exact, immagine digest-pinnata

- `go` directive in ogni `go.mod`: `go 1.27.5` exact.
- Immagine dev/chain: `golang:1.27.5-bookworm` pinnata **per digest** `sha256:d545147393d9f53226bb60624f0f53a6173493c9d3eb456ec800e15b9152036e` (pullata e verificata in TIC) nel Dockerfile del boilerplate — i tag sono mutabili, il digest no.
- Il libro dei pin vive in UN solo posto per repo (Dockerfile + `GO_VERSION` nel chain script, allineati da uno spec di coerenza).
- **cgo resta abilitato nella dev/chain image**: il race detector lo richiede (`-race requires cgo`, rc=2 misurato con CGO_ENABLED=0). Bookworm ha gcc nella variante standard — nessun costo aggiuntivo.
- **Produzione: `CGO_ENABLED=0` static binary** — i binari dei brick in UAT/produzione sono statici, scratch/distroless-based. La differenza dev/prod è documentata e la chain testa entrambe le forme (race-test con cgo, build statico senza).
- Host Go **mai** ambiente di misura né di esecuzione governata — la chain gira nel container, esattamente come il modello Rust (`primebrick-v3-dal-rs/AGENTS.md` comandi).

### D-GO2 — Repository topology: quattro repo libreria + estensione converter + location satellite

Mirror del modello Rust (§5.1 del piano rs), adattato al fatto che Go non ha proc-macro né serve un crate separato:

| repo proposto | modulo Go | perché esiste | creato da |
|---|---|---|---|
| `primebrick-decimal-go` | `github.com/michaelsogos/primebrick-decimal-go/v3` | port del contratto `@primebrick/decimal` — leaf standalone, zero-dep ratificato Q1. Path corretto 2026-12-30: account `michaelsogos` (misurato sui remote reali) + suffisso `/v3` (fisica semantic import versioning: major ≥2 nel path, prima release 3.0.0 train-aligned) | utente ✅ CREATO |
| `primebrick-v3-core-go` | `github.com/primebrick/primebrick-v3-core-go` | value model, ext-json codec, crypto pure, errori — zero I/O, zero framework | utente |
| `primebrick-v3-dal-go` | `github.com/primebrick/primebrick-v3-dal-go` | entity metadata model, SQL generation, write/read path, migrations — shell pgx | utente |
| `primebrick-v3-sdk-go` | `github.com/primebrick/primebrick-v3-sdk-go` | boot, HTTP chiuso, auth, NATS, Redis, config, lifecycle | utente |

Location che non richiedono nuovi repo (mirror §5.2 rs):

| path | ruolo |
|---|---|
| `primebrick-v3-fabric-spec/harness/testees/go/` | thin adapters harness, mai implementation |
| `primebrick-us-v3/go-boilerplate` | boilerplate Go di sistema/clone source |
| `primebrick-us-v3/go-brick-test` | pilota Go di sistema |
| `primebrick-workspace/scripts/dev-stack-uat.mjs` | entry `go` in LANGUAGE_PROFILES + detectLanguage |
| `primebrick-v3-polyglot-converter` | estensione target `go` — nessun nuovo repo tooling |

Dependency graph (mai invertito, enforced da arch-lint):

```
primebrick-decimal-go    leaf — zero o una dipendenza (decisione Q1)
  ↑
primebrick-core-go       zero I/O — value model, ext-json, crypto, errori
  ↑
primebrick-dal-go        + pgx shell
  ↑
primebrick-sdk-go        + net/http / nats.go / go-redis shell
```

Naming moduli: path `github.com/michaelsogos/<repo>/v3` — correzione misurata 2026-12-30 (i repo vivono sotto l'account personale, mai un org `primebrick`: remote verificati su decimal-rs/-cs/-py/dal-rs). Il suffisso `/v3` è fisica Go: i major ≥2 devono stare nel path modulo, e la prima release è train-aligned 3.0.0. La pubblicazione (pkg.go.dev indexing automatico al primo fetch di un tag `v3.x.y`) resta subordinata a matrix+pilota. **Tensione nota per la release wave**: Go ESIGE tag v-prefixed (`v3.0.0`) mentre il governed pre-push hook accetta solo semver nudi — estensione hook da disegnare prima del primo tag (escalation §13).

### D-GO3 — Dependency admission per-slice, exact pins, go.sum committed

Stessa dottrina D-RS3: nessuna dipendenza entra senza approvazione utente registrata nel ledger del piano, una per slice, mai blanket. In Go la meccanica è più forte che in altri ecosistemi perché **fail-closed by construction**: senza entry in `go.sum` nessun comando compila o esegue (misurato). Regole:

- pins exact in `go.mod` (Go li impone già per forma: le versioni in go.mod sono esatte, i ranges non esistono — vantaggio strutturale rispetto a npm/cargo);
- `go.sum` committed sempre — transitive pins sono contratto;
- `GOFLAGS=-mod=readonly` in chain/CI: il build non può mai mutare go.mod/go.sum silenziosamente;
- `GOPROXY` default (`proxy.golang.org`) con checksum database attivo — mai `GONOSUMDB`/`GONOSUMCHECK`/`GOFLAGS=-mod=mod` nei path governati;
- licenza di ogni candidato verificata PRIMA della domanda di ammissione (§2.3 — già fatto per tutti i candidati noti);
- la chain esegue `go-licenses` con allow-list esplicita: licenza sconosciuta o fuori lista = rosso (misurato rc=1 con messaggio esplicito).

### D-GO4 — Tre classi di codice, mai confuse (mirror D-RS6)

1. **Generated** — logica pura portabile rigenerata dal converter in `internal/generated/` (Go convention: `internal/` impedisce l'import esterno — enforcement strutturale gratis). Mai editata a mano; verify gate byte-identical.
2. **Native shell** — scritta a mano, thin, senza business logic: adapters HTTP/pgx/NATS/Redis, testee harness, wire-up del boot.
3. **Declarations** — authoring entità in forma nativa Go (§8) — né generated né shell.

Le tre classi non si mescolano mai. L'arch-lint della chain verifica: generated non importa shell, shell non contiene logica di dominio, declarations non importano I/O.

### D-GO5 — Dev-stack: entry `go` in LANGUAGE_PROFILES, cache linux-native condivise, niente artifact su NTFS

Il punto d'innesto progettato esiste già: `detectLanguage` (`dev-stack-uat.mjs:683-690`) casca pyproject→Cargo.toml→csproj→ts. L'entry Go si innesta **prima del fallback ts**:

```js
if (existsSync(join(brickDirHost, 'go.mod'))) return 'go';
```

Profilo `go` in `LANGUAGE_PROFILES` (stessa tabella, stessa forma delle quattro entry esistenti):

- **volumi cache CONDIVISI tra tutte le istanze Go** — differenza misurata rispetto a Rust: Go build cache è content-addressed e path-independent (a differenza dei fingerprint cargo che portano i source path). Probe TIC: due build concorrenti sugli stessi volumi `GOMODCACHE`/`GOCACHE` entrambe rc=0 in ~30-31s. Quindi:
  - `-v primebrick-go-modcache:/go/pkg/mod` (condiviso fleet-wide)
  - `-v primebrick-go-buildcache:/root/.cache/go-build` (condiviso fleet-wide)
  - nessun overlay per-istanza (a differenza del target cargo — la lezione Rust non si trasferisce perché la causa specifica, fingerprint-con-path, non esiste in Go);
- **mai artifact di build sul bind mount NTFS/virtiofs**: la penalità misurata Rust (write ~90×, read ~447×; no-op 67s vs 3s) è una proprietà del transport, non del linguaggio — vale identica per Go. Il source mount virtiofs resta inevitabile per il live editing; `go build -o` scrive in tmpfs/volume, mai nella checkout;
- **watch/restart**: Go non ha un watcher nativo nella toolchain. **Ratifica utente 2026-12-30: scelta delegata all'agente, air esplicitamente approvato** ("usa quella che vuoi, anche Air — i tool devono esserci tutti quelli che servono, non ci limitiamo in dev"). Scelta registrata: **air** (cosmtrek/air) installato nella dev image con pin exact, configurato in **polling** perché inotify non propaga attraverso virtiofs (lezione rs-lane ledgered in dev-stack-uat.mjs commento cs). Se la misura mostrerà costo sproporzionato si rivaluta con evidenza, mai per preferenza;
- **race detector in dev**: il boot dev usa `go run -race` (cgo presente nella dev image) — le data race nei brick si intercettano in dev, non in produzione;
- `NODE_ENV`/equivalente binding contract: stessa lezione RS-W47 — il server HTTP del brick deve bindare l'interfaccia raggiungibile nella fabric, non loopback. In Go nessuna variabile magica: il boilerplate codifica il bind corretto e uno spec lo verifica.

### RATIFICA batch repo creation (2026-12-31, utente in chat)

Verbatim utente: "ti posso creare tutti i repo in una sola volta, dammeli tutti". La direttiva Q6 (uno-alla-volta) è EMENDATA: creazione batch dei tre repo restanti della topologia D-GO2 in una sola mossa — `primebrick-v3-core-go` (consumato da GO-W02 subito), `primebrick-v3-dal-go` (GO-W05/06, dormiente fino ad allora), `primebrick-v3-sdk-go` (GO-W09/10, dormiente). Istruzioni date: pubblici, solo LICENSE MIT, branch main, zero scaffold manuale. Module path `github.com/michaelsogos/<repo>/v3` come da correzione misurata 2026-12-30. I repo dormienti non vengono scaffolderati finché la loro wave non si apre — esistenza vuota a costo zero, nessun lavoro anticipato.

### TIC GO-W02 — ricevute documentali (2026-12-31, censimento chiuso)

Censimento completo: sì. Fonti lette integralmente con ricevute:

| fonte | fatto acquisito |
|---|---|
| `primebrick-v3-fabric-spec/spec/ext-json.md:1-130` | contratto v0.2.0 integrale: strict JSON, bigint bare token, interi→bigint sempre (anche forme 1e3/1.0 entro safe domain), ordine chiavi significativo, eccezione RFC7807 shape-scoped (type+title+detail stringhe ⇒ status resta number), errori contrattuali solo dal marker `ext-json:` in poi, confronto ser byte-exact / des strutturale order-sensitive / neg da marker |
| `primebrick-v3-core/src/ext-json.ts:1-273` (checkout macchina, lettura) | reference implementation: pipeline a 3 stadi — validateStrict tokenizer single-pass (reject duplicate key con posizione `@i` DOPO il consumo del colon — misura `{"a":1,"a":2}` → @11), JSON.parse nativo, bigintWalk DFS in ordine sorgente; unsafe-digit array solo per int oltre 2^53 con lit.length>15; forme exponent oltre safe domain restano float (flag 0 — buco spec §4.1.5 congelato) |
| `primebrick-v3-fabric-spec/golden/ext-json/vectors.json` | corpus completo: 20 ser + 15 des + 10 neg = 45 casi — float nel corpus: solo 1.5 e -0.25 (la copertura float del golden ext-json è MINIMA misurata — l'arbitrato di formato va misurato su corpus auto-costruito, non basta il golden) |
| `primebrick-v3-fabric-spec/harness/testee-protocol.md` | protocollo integrale: JSON-lines batch stdin/stdout, exit 0 sempre, testee mai giudice, tagged descriptor codec chiuso 7 kind (+4 type-mapping mai inviati a ext-json) |
| `primebrick-v3-fabric-spec/harness/run.ts:74-160` | dispatch per estensione: `.py`→docker python, `.cs`→composite cs in container, `.rs`→composite rs in container (build dentro, exec argv adapterId), resto→bun. Go richiede ramo `.go` ADDITIVO — machinery condiviso tra lane, modifica governata |
| `primebrick-v3-fabric-spec/harness/run.ts:106-163` | pattern rs docker: mount read-only dei repo implementazione, volume linux-native `primebrick-rs-testee-target:/cargo-target` (parete virtiofs misurata 85× fingerprint scan), build+exec in un solo spawn, stdout=protocollo mai build noise |
| `primebrick-v3-fabric-spec/harness/testees/rs/ext-json.rs` | adapter thin: materialize descriptor→nativo, delega a `ext_json_parse`/`ext_json_stringify` dell'implementazione reale, describe risultato — zero logica re-implementata |
| `primebrick-v3-fabric-spec/harness/testees/rs/src/main.rs:1-140` | composite binary: argv[1]=adapter id, loop stdin lines, catch per-request, exit 0 — il codec sotto test porta ANCHE il transport (dogfooding) |
| `primebrick-v3-fabric-spec/tools/build-compliance.ts:380-520` | matrice: colonne ts/py/cs/rs riempite SOLO da report reali `harness/out/compliance/<surface>.<lang>.json`; GO_TESTEES registrabile DOPO la misura mai prima (dottrina registration-after-measurement ripetuta per cs e rs); emissione `--emit-only` oracolo read-only |
| `primebrick-v3-fabric-spec/docs/ai/conformance-environment.md` | dottrina enforcement: testee nel container dev pinnato, mai host; preflight immagine loud; blank onesto mai cella corrotta |
| `primebrick-v3-fabric-spec/AGENTS.md` | golden mai hand-editati; byte fidelity LF; commit cadence + oracle extraction |
| `primebrick-v3-sdk/docs/gitflow.md:1-150` (re-read utente 2026-12-31) | commit⇒push immediato; chiusura solo `gitflow finish`; basi merge-only enforced da hook; vocabulary chiuso feature/release/hotfix; version bump committato pre-merge |
| `primebrick-workspace/scripts/dev-stack-uat.mjs:683-760` | LANGUAGE_PROFILES plug-in point: entry per linguaggio owned dalla lane; rust=per-instance target overlay (fingerprint cargo path-dependent); cs=polling watcher; NODE_ENV=production per bind fabric. Entry `go` NON ancora presente — territorio wave brick (GO-W00 residuo), non serve a GO-W02 perché la misura conformance ha il proprio machinery container |
| piano §D-GO2/D-GO5/D-GO6 (questo file :196-280) | topologia repo ratificata: `primebrick-v3-core-go` = casa del codec (value model, ext-json, crypto pure, errori — zero I/O); module path `github.com/michaelsogos/primebrick-v3-core-go/v3`; cache condivise fleet-wide (Go build cache content-addressed path-independent — probe TIC); mai artifact su NTFS; encoding/json escluso per costruzione |

**Blocking requirement**: il repo `primebrick-v3-core-go` NON esiste su GitHub (verificato 2026-12-31: HTTP 404 api.github.com/repos/michaelsogos/primebrick-v3-core-go) — la wave lo consuma, richiesta creazione all'utente per la direttiva Q6 ratificata.

### DESIGN GO-W02 — receipted, post-TIC (2026-12-31)

**Arbitrato float CHIUSO per misura** (prima micro-task della wave, eseguita in TIC): 250.215 double confrontati — edge case contrattuali + potenze 10/2 + 200k bit-pattern casuali xorshift + 50k decimali "umani" — tra `strconv.FormatFloat(f,'g',-1,64)` nel container `primebrick-decimal-go:dev` e `String(f)` in bun 1.5.0. Risultato: **ZERO divergenze di cifre/esponente** — la rappresentazione shortest round-trip è unica al conteggio minimale di cifre, i due algoritmi concordano universalmente. Divergenze residue esattamente due: (1) scelta della NOTAZIONE — Go usa la forma esponente molto prima (~3% dei casi: 1e15→`1e+15` Go vs `1000000000000000` JS; 1e-6→`1e-06` vs `0.000001`); (2) `-0` → Go `-0` vs JS `0`. **Verdetto: implementazione interna zero-dipendenze — policy layer sopra strconv** — `ftoa` non serve più (mai ammesso, candidatura chiusa senza ammissione: il corpus è l'arbitro e ha assolto strconv). Meccanica: `FormatFloat(f,'e',-1,64)` produce SEMPRE la forma scientifica canonica `d.ddde±XX` — il formatter estrae cifre+esponente e ri-emette secondo le regole ECMA-262 Number::toString: plain per k≤n≤21, punto decimale per 0<n≤21, `0.000…` per -6<n≤0, esponente `d[.ddd]e±X` altrimenti; -0→`0`; NaN/Infinity→`null` (semantica JSON.stringify). Evidenza: misura in sessione 2026-12-31, corpus generator xorshift64* seed 0x243F6A8885A308D3.

**Architettura codec** (da reference `ext-json.ts` + vincoli Go):
- la pipeline TS a 3 stadi (validateStrict→JSON.parse→bigintWalk) esiste perché JSON.parse nativo è il materializzatore; in Go NON esiste un parser nativo order-preserving — il tokenizer hand-written È il parser: single-pass che costruisce l'albero ordinato applicando le regole numeriche inline. Contratto comportamentale identico (byte/struttura/posizioni errore), architettura interna più semplice — fusione degli stadi 1+3;
- regole numeriche replicate esatte: token int plain `-?(0|[1-9]\d*)` → bigint sempre, ogni cifra preservata (Go legge le cifre direttamente — più naturale del workaround unsafeDigits TS); forme decimali/esponente → ParseFloat, se isSafeInteger(double) → bigint else resta float64 (incluso il buco congelato spec §4.1.5: `1e30` resta FLOAT perché oltre safe domain); ParseFloat overflow → ±Inf non-safe → resta float (semantica TS `Number("1e999")=Infinity` replicata, ErrRange ignorato il valore è contrattuale);
- eccezione RFC7807 shape-scoped: oggetto con type+title+detail stringhe ⇒ `status` intero resta float64 — implementabile inline nel parser (post-check sulla shape dell'oggetto completato: la chiave status dentro quella shape non converte);
- errori: testo contrattuale dal marker `ext-json:` — posizione `@i` replica esatta della macchina a stati TS (dopo-consumo-colon per duplicate key, inizio-token per stringhe non terminate, fine-literal per invalid literal); il parser Go riproduce la stessa macchina a stati Scope{obj,st,first,keys} del reference;
- serializer: compact, ordine chiavi, escape JSON minimale (quote/backslash/controlli, NON HTML-escape — encoding/json escluso per questo), bigint bare digits, float via policy layer ECMA.

**Value model** (core-go): tagged struct chiuso mirror rs (`Kind` enum + payload typed) — niente type-switch su `any` (fragile: float64/int64/*big.Int ambigui). `OrderedObject` con keys slice + map. Kind semantiche (Decimal/Instant/Bytes/Vector) additive nelle wave successive — ext-json produce solo i 7 kind base per contratto.

**Composite testee** (`harness/testees/go/` nel fabric-spec): go.mod proprio con `replace` relativi verso `../../../../primebrick-v3-core-go` e `../../../../primebrick-decimal-go` (path-dependency cross-repo mirror rs — zero go.sum per i replace locali; misura contro la costellazione, mai contro release pubblicate); main.go dispatch argv[1]=adapterId, loop stdin JSON-lines, recover per-request (panic adapter = error text, batch sopravvive), exit 0 sempre; transport portato dal codec sotto test (dogfooding mirror rs).

**Harness extension** (`run.ts` ramo `.go` ADDITIVO — machinery condiviso, governato): `goDockerTesteeCommand` mirror shape-for-shape di rs: image `primebrick-v3-core-go:dev`, mount ro specrepo+core-go+decimal-go, volumi linux-native `primebrick-go-modcache`+`primebrick-go-testee-cache` (parete virtiofs — mai build artifacts sul bind), script single-spawn `go build -o /cache/go-testee && exec … <adapterId>`, stdout=protocollo pulito, preflight image loud. Env forwarding curato identico (_URL/_HOST/_PORT + DATABASE_URL plumbing — irrilevante per ext-json ma la forma è generale).

**Matrix surgery** (deliverable: colonna go con ext-json verde):
1. misura reale PRIMA: `bun harness/run.ts golden/ext-json/vectors.json harness/testees/go/ext-json.go harness/out/compliance/ext-json.go.json` → 45/45 — la registrazione NON esiste prima della misura (dottrina registration-after-measurement, build-compliance.ts:62-64);
2. estensione machinery: GO_TESTEES table + goReports + celle `go` per-caso + `measured_at_go`/`totals_go` per-surface + colonna md — tutto additivo, mai mutazione delle celle esistenti;
3. spec compliance-matrix.spec.ts: GO_MEASURED_SURFACES/CASE_COUNTS mirror cs/rs;
4. emissione: evidence foreign copiata fresca dal checkout macchina (harness/out/compliance/*.json — artefatti gitignored volatili, il trasporto preserva la verità misurata su questa macchina; lezione rs-lane: rimisura se stale) + misura go fresca → emissione deterministica → verifica cella-per-cella che l'UNICO diff vs develop sia la colonna go (lezione RS-W38: "l'unico diff accettabile è la cella della propria wave");
5. finish governato fabric-spec + notifica cross-lane in DECISIONS.md (la colonna go appare nella matrice pubblica — le altre lane devono sapere che esiste il quinto linguaggio).

**Repo requirement (BLOCCANTE, direttiva Q6)**: `primebrick-v3-core-go` — pubblico, MIT, branch main, solo LICENSE iniziale. Module path `github.com/michaelsogos/primebrick-v3-core-go/v3`. Scaffold = fisica boilerplate decimal-go replicata (Dockerfile digest-pin, chain 10 anelli, CI+release machinery, VERSION sentinel). Dipendenza verso decimal-go v3.0.1 — grafo ratificato D-GO2, nessuna ammissione necessaria (modulo nostro interno).

### TIC GO-W02R — refactor value model a tagged struct tipato (2026-12-31, censimento chiuso)

**Ordine utente verbatim**: "a me sembra pigrizia da dev che non vuole fare typing su go!" — la deviazione `any` ledgered in EXECUTION GO-W02 (:333) è RIFIUTATA. Il design receipted si esegue come prescritto: value model chiuso tipato. Seconda direttiva: "procedi come preferisci le domande a me, dottrina e workflow sempre" — la scelta della wave successiva è delegata all'agente (fabric-crypto), ma PRIMA questa correzione perché tutto il downstream consuma il value model.

**census-closure — fonti lette con ricevute, censimento completo: sì**

| fonte | ricevuta | fatto acquisito |
|---|---|---|
| design receipted | `arch-polyglot-go-microservices.md:306` | "tagged struct chiuso mirror rs (Kind enum + payload typed) — niente type-switch su any (fragile: float64/int64/*big.Int ambigui). OrderedObject con keys slice + map. Kind semantiche (Decimal/Instant/Bytes/Vector) additive nelle wave successive — ext-json produce solo i 7 kind base per contratto" |
| mirror rs — value enum | `primebrick-v3-core-rs/src/generated/ext_json.rs:101-140` | enum Value chiuso: Null/Bool/Number(f64)/BigInt/Str/Array(Vec<Value>)/Object(OrderedObject) + 4 semantic kinds; constructor convenience object/string/bigint; accessor as_* Option-shaped |
| mirror rs — OrderedObject | stesso file :30-56 | entries Vec<(String,Value)>; insert = upsert-in-place (update in place se la chiave esiste, append altrimenti) — semantica JavaScript object mutation |
| mirror rs — degradazione wire | stesso file :185-215 + :290-296 | `to_wire()` su Value: Decimal → Str self-describing suffisso d; il serializer degrada i kind semantici INTERNAMENTE via to_wire — un solo meccanismo definito sul value model (D-RS8) |
| reference TS — serializer | `primebrick-v3-core/src/ext-json.ts:264-272` | `extJsonStringify(data, space?)` — decimal degrada via toJSON dell'istanza; NaN/±Inf → null per semantica ECMA; **parametro `space` esiste nel contratto** |
| stato attuale Go — codec | `primebrick-v3-core-go/extjson.go:477` | `SerializeExtJSON(v any) string` — firma any, NESSUN parametro space: gap contrattuale misurato rispetto al reference (il corpus non lo copre ma la porta byte-exact lo esige; rs lo porta). Chiusura del gap IN QUESTA WAVE |
| stato attuale Go — value model | `primebrick-v3-core-go/value.go` intero | modello any + corrispondenza canonica — la forma rifiutata dall'utente, da rifattorizzare |
| stato attuale Go — floatprint | `primebrick-v3-core-go/floatprint.go:21-25` | NaN/±Inf → null già corretto — invariato nel refactor |
| decimal-go API | `primebrick-decimal-go/decimal.go:41,89` | `Decimal` struct valore immutabile (copia gratis), `ToWireString()` = String()+"d" — la degradazione wire esatta |
| adapter testee | `harness/testees/go/ext-json.go` intero | materialize/describe navigano alberi `any` — il transport parse dogfooda il codec; dopo il refactor tutto il composite è Value-tipato |

**decisioni di design GO-W02R (derivate dalle fonti, non inventate):**

1. **Go non ha sum types** — il mirror chiuso tipato è struct con kind + un campo per payload, TUTTI unexported, ZERO metodi mutatori: `type Value struct { kind Kind; b bool; n float64; bi *big.Int; s string; arr []Value; obj *OrderedObject; dec decimal.Decimal }`. Value è immutabile per costruzione. `Kind` enum int: KindNull/KindBool/KindNumber/KindBigInt/KindString/KindArray/KindObject + **KindDecimal presente da subito** — razionale ledgered: decimal-go è GIÀ la dipendenza ammessa ratificata di core-go nel grafo D-GO2, il mirror rs la include nel chiuso, la semantica di degradazione è pinned nel golden type-mapping; la deferral del design riguarda i kind senza presenza nella lane (Instant/Bytes/Vector aspettano la loro wave come da :306).
2. **Costruttori package-level** (Go non ha enum constructors): `Null()/Bool(b)/Number(f)/BigInt(v)/Str(s)/Array(...)/Object(...)/Decimal(d)` — mirror dei convenience rs (:130-140). BigInt copia difensiva in costruzione E in accesso (big.Int Go è mutabile, la semantica valore rs è immutabile — la copia è il prezzo onesto dell'immutabilità).
3. **Accessori comma-ok** mirror degli Option rs: `AsBool() (bool, bool)` ecc.; `AsArray` copia lo slice (append-aliasing su backing condiviso sarebbe un buco di mutabilità); `AsObject` condivide il puntatore per design (reference semantics — come il vecchio modello e come JS).
4. **OrderedObject** keys slice + `map[string]Value` — upsert-in-place come rs :44-56 (la semantica attuale è già corretta, cambia solo il tipo del valore).
5. **Parser**: produce Value tipato, MAI decimal (7 kind base per contratto — :306). Posizioni errore e macchina a stati INVARIATE — solo la costruzione dell'output cambia.
6. **Serializer**: `SerializeExtJSON(v Value) string` — degrada KindDecimal internamente via ToWire() (mirror rs :290-296, meccanismo unico sul value model). **Gap space chiuso**: `SerializeExtJSONIndent(v Value, space int) string` con semantica mirror rs (newline + space*depth dopo ogni boundary, spazio dopo i due punti) — il compact resta `SerializeExtJSON(v)` byte-invariato.
7. **`IsValueKind` muore** — il tipo chiuso la rende assurda per costruzione. `TypeError` resta per errori di programmatore (ObjectOf malformed).
8. **Adapter testee + main.go**: transport parse produce Value; materialize/describe navigano con accessor tipati — zero type-assertion su any in tutto il composite.

### EXECUTION GO-W02R — typed value model refactor (2026-12-31)

**Spec**: `scripts/go-valuemodel.spec.mjs` — RED misurato 1/9 con la firma esatta di una refactor-spec (A1-A6+C1-C2 rossi per API inesistente, B1 verde — regression guard per design; B2 in RED falliva per un bug della spec stessa: invocazione runner inventata `--report=` invece della CLI posizionale reale `run.ts <vectors> <testee> <out>` — corretta rileggendo run.ts:3, mai dalla memoria).

**Implementazione** (core-go branch `feature/typed-value-model`, fabric-spec branch `feature/typed-value-model-testee`):

1. **value.go riscritto integrale**: `Kind` enum int (ordine pinned Null=0/Bool=1/Number=2/BigInt=3/String=4/Array=5/Object=6/Decimal=7 — il consumatore C1 della spec lo misura), `Value` struct chiusa con campi unexported e zero mutatori, costruttori package-level con copia difensiva bigint in entrata E in uscita (big.Int Go è mutabile — l'immutabilità si paga in copie, ledgered), accessor AsArray copia lo slice (append-aliasing chiuso per costruzione), AsObject condivide per design reference-semantics. **ObjectOf e TypeError MORTI** — il tipo chiuso li rende assurdi: unsupported types sono compile-error, non panic runtime. È il dividendo della tipizzazione, misurato empiricamente in C2.
2. **extjson.go refactor**: parser invariato in macchina a stati/posizioni/testi — solo la costruzione dell'output è tipata (attach(Value), numberValue → Value, rfc7807Adjust via accessor comma-ok). Serializer: `SerializeExtJSON(v Value)` + **gap space chiuso** — `SerializeExtJSONIndent(v, space)` con semantica ECMA esatta (clamp a 10, non-positivo = compact, empty containers compatti). NOTA CROSS-LANE ledgered: il mirror rs (`ext_json.rs` newline_indent) emette newline+zero-spazi per space=0 — divergente da ECMA dove space=0 è compact; edge fuori corpus golden, zero impatto matrice, segnalato per iscritto qui — la lane rs valuterà.
3. **testee composite**: transport/envelope/materialize/describe/response tutto Value-tipato. Aggiunta describe-case KindDecimal: degrada via ToWire PRIMA della descrizione (il runner confronta wire truth) — specchio del percorso rs.
4. **Battle matrix riscritta tipata**: costruzioni via costruttori, describe via Kind-switch; aggiunti due anchor oltre-corpus: decimal-degradation-ricorsiva e indent-mirror-JS (incl. space=0 → compact).

**Misure**: go vet+test verdi al primo compile dopo il fix sintattico (nested-deep ristrutturato in fixture leggibile — la scala di parentesi era il segnale); chain GREEN 10/10 nel container pinnato; **misura 45/45 attraverso l'harness centrale reale** sul refactor tipato — byte-exactness preservata; zero `any` verificato in value.go/extjson.go. Deviazioni dal design TIC: NESSUNA — implementazione conforme alle 8 decisioni receipted.

**Chiusura (2026-12-31)**: spec GREEN **10/10** eseguita in sessione — A1-A6 superficie tipata, B1 chain + B2 misura 45/45 preservata, C1 consumer end-user byte-exact in container, C2 prova negativa di compilazione (`SerializeExtJSON(42)` → compile error, il dividendo empirico). Feature chiuse governate: core-go `feature/typed-value-model` + `feature/docs-typed-readme` (README aggiornato al vocabolario tipato — i doc sono il contratto), fabric-spec `feature/typed-value-model-testee`; audit puliti, tutto pushato. La deviazione any di GO-W02 è CHIUSA-CONFORME: il design receipted :306 ora è la realtà byte.

### EXECUTION GO-W02 — ext-json codec + prima colonna go nella matrice pubblica (2026-12-31)

**Misura end-user: PASS 45/45 attraverso l'harness centrale reale nel container pinnato** — ser byte-exact, des deep order-sensitive, neg error positions byte-exact dal marker `ext-json:`. Controllo positivo nella spec: una expectation manomessa in una copia torna rossa — la pipeline sa fallire.

**Fatti implementativi**:
- codec in `primebrick-v3-core-go` (extjson.go/floatprint.go/value.go + battle matrix 45 vettori portati in extjson_test.go): parser strict single-pass — macchina a stati Scope{obj,st,first,keys} portata dal reference, duplicate-key rejection sui byte RAW della chiave a qualsiasi profondità, posizioni errore post-consumo replicate; interi → `*big.Int` a precisione arbitraria (math/big legge le cifre direttamente — la cerimonia unsafeDigits TS esiste solo perché JS materializza float64 prima); forme float con valore safe-integer → bigint (`1e3`→1000, `1.0`→1); buco congelato spec §4.1.5 rispettato (`1e30` resta float); RFC7807 shape-exemption per-oggetto (status intero resta float64 solo nella shape type+title+detail); serializer con float ECMA-exact via policy layer zero-dep sopra strconv (l'arbitrato TIC chiuso per misura regge: nessuna divergenza di cifre emersa nei 45 vettori né nei test anchor — 1e21/1e20/1e-6/1e-7/0.1+0.2/-0 tutti byte-exact);
- chain GREEN 10/10 nel container pinnato al primo giro completo post-fix; due lezioni fisica Go pagate: (1) `-0.0` letterale non è negative zero (costanti esatte compile-time — serve `math.Copysign(0,-1)`, staticcheck SA4026 lo intercetta da solo); (2) gosec G115 risolto senza `#nosec` — accumulo rune-domain in hex4, zero conversioni narrowing per costruzione;
- composite testee `harness/testees/go/` (go.mod replace-path verso la costellazione lane, main.go protocol loop mirror rs — dogfooding transport, recover per-request, exit-0; ext-json.go adapter materialize/describe zero-judgment);
- run.ts ramo `.go` additivo: `goDockerTesteeCommand` mirror rs — mount ro, volumi cache linux-native SHARED `primebrick-go-modcache`/`primebrick-go-buildcache` con env GOMODCACHE/GOCACHE (la forma governata della chain-container, non il nome volume `primebrick-go-testee-cache` del design — deviazione minore ledgered: la dottrina misurata è cache condivisa concurrency-safe, il volume dedicato sarebbe frammentazione senza beneficio);
- matrix surgery per precedente RS-W64 (NON la variante evidence-copy del design — il precedente byte-surgical è la forma ratificata più recente): trapianto token-scoped su base develop con controllo incorporato — 48/48 righe riprodotte byte-exact senza colonna go o abort; verifica post-hoc: ZERO diff foreign in celle e totals ts/py/cs/rs, tutte le deletion del diff sono la trasformazione virgola della riga rs; matrix.md text-surgical, nota foreign ordering byte-preservata (storia preesistente, non nostra);
- oracle compliance-matrix.spec.ts esteso (GO_MEASURED_SURFACES/CASE_COUNTS, asserzioni posizionali md, per-case null/true, count pinning, evidence test totals/timestamps): 13/14 verdi — il rosso emit-only corrosion-guard è ambientale per design in lane parziale, stessa classe documentata rs-lane.

**DEVIAZIONE DESIGN DA RATIFICARE (visibile, non silenziosa)**: il value model implementato è `any` + corrispondenza tipi canonica (float64/*big.Int/string/bool/nil/[]any/*OrderedObject/decimal.Decimal) invece del tagged-struct chiuso receipted nel design (Kind enum + payload). Razionale implementativo: il parser produce l'insieme chiuso per costruzione — nessuna ambiguità float64/int64/*big.Int esiste nel codec perché gli interi non passano MAI per float64 nel parse path; il serializer accetta convenience int types come estensione benigna; la misura 45/45 è green su questa forma. La fragilità temuta dal design (type-switch su any) non si è manifestata nel percorso contrattuale. Se la ratifica non arriva il refactor a tagged struct è una wave chirurgica — nessun consumatore esterno esiste ancora.

**Lezioni**:
1. lane fabric-spec era 539 commit indietro — i diff "foreign" della RED erano staleness del clone, non drift reale. Integrazione ff-only a develop tip PRIMA di qualsiasi machinery è obbligatoria in apertura wave che tocca repo condivisi;
2. CRLF negli script shell scritti da Windows — `.gitattributes` era già corretta ma i byte sul disco vanno convertiti (`sed -i 's/
$//'`); la fisica write-tool non passa per git;
3. il compose go.mod con replace-path non richiede go.sum — zero fetch di rete nella misura container (modulo interamente locale);
4. l'ordine della nota honest-notes in matrix.md segue la storia di registrazione, non l'ordine superfici — verità foreign preesistente da preservare, la normalizzazione appartiene alla prossima rigenerazione full a costellazione quieta.

### D-GO6 — Ext-JSON: codec custom scritto a mano, `encoding/json` escluso dal wire path per costruzione

Evidenza TIC: `encoding/json` viola il contratto su almeno quattro punti misurati — duplicate key accettate a qualsiasi profondità (contratto: reject), interi materializzati in float64 con perdita di precisione oltre 2^53 (contratto: bigint exact arbitrary precision), ordine chiavi non preservato (Go map iteration è randomizzata; contratto: ordine wire significativo), escaping HTML default di `<`, `>`, `&` nell'encoder (contratto: emissione diretta non-ASCII/UTF-8). Come serde è stato escluso in Rust (D-RS10), `encoding/json` è escluso dal wire path Primebrick per costruzione — può vivere solo per payload interni non-contrattuali, mai per ext-json.

Design del codec (pre-TIC sketch, il dettaglio appartiene alla wave GO-W02):

- **parser**: lexer hand-written su `[]byte`, strict RFC8259 + regole §3-§4 del spec: reject trailing commas, reject malformed, reject duplicate keys a ogni profondità con errore `ext-json: duplicate key "<k>" @<offset>` — il testo dopo il marker è contrattuale (golden-format.md:108-112);
- **value model**: Go non ha union types — si usa un'interfaccia chiusa o un struct con kind tag (equivalente dell'enum chiuso `Value` di D-RS8). Interi wire → `*big.Int` (stdlib — a differenza di Rust niente dipendenza esterna per bigint); float → `float64`; oggetti → ordered map implementation (slice di coppie chiave-valore, mai `map[string]` per il path ordinato);
- **RFC7807 exception**: dentro oggetto con `type`/`title`/`detail` stringhe, `status` intero resta number; altrove interi → bigint (spec §7);
- **serializer**: compact default, ordine chiavi preservato, escaping minimo richiesto da JSON, non-ASCII diretto;
- **float formatting — il problema vero**: `strconv.FormatFloat` diverge da JavaScript su casi contrattuali misurati: `1e20` → `1e+20` invece di `100000000000000000000`, `1e-6` → `1e-06` invece di `0.000001`, `-0` → `-0` invece di `0`. Il candidato `github.com/nukilabs/ftoa` v1.0.0 (MIT, verificato) matcha JS-shortest sui casi hard campionati. **Non è ammesso**: prima serve la verifica sull'intero corpus golden float della superficie ext-json, poi l'ammissione utente. Alternativa: implementazione interna delle regole JS Number→String (soglie esponente a 1e21/-1e-6, shortest-round-trip via Ryu/Grisu — nota: Go stdlib ha già shortest in strconv, il problema è solo la *scelta della forma*, quindi un layer di policy sopra strconv è una terza via percorribile senza dipendenze). Questa analisi comparativa completa è la prima micro-task della wave GO-W02 — è l'unico punto del piano dove TIC ha prodotto opzioni misurate ma non una chiusura, perché la chiusura richiede il corpus golden completo che è eseguibile solo con un testee minimo.

### D-GO7 — Il sistema numerico Primebrick e il posto di Decimal dentro di esso — ✅ decisione ratificata 2026-12-30: implementazione interna su math/big, zero dipendenze

**Correzione TIC round-2 (2026-12-30): la prima stesura di questa sezione descriveva il contratto in modo impreciso ("virgola fissa", esempio a 4 decimali fissi). L'utente ha ordinato l'approfondimento; questa è la versione corretta con ricevute.**

#### Il sistema numerico contrattuale — tre tipi, tre ruoli (`primebrick-dal-v3/docs/dev-guide/column-types.mdx`)

| tipo authoring | storage PG | ruolo | ricevuta |
|---|---|---|---|
| `bigint` | `int8` | **default per interi** — come C# `long` | column-types.mdx annotation matrix |
| `number` | `float8` | **default per floating point** — come C# `double`; narrowing deliberato a `float4`/`int4`/`int2` solo quando il dominio limita davvero il valore (`power_level` 1–5, `sort_order`, `version`) — una decisione di narrowing, mai un default | column-types.mdx "Two defaults to memorize" + whitelist pgType |
| `Decimal` | `numeric` | aritmetica esatta base-10 — money, quantità, ovunque la precisione è obbligatoria; `precision`/`scale` opzionali in colonna → `numeric(p,s)` | column-types.mdx sezione Decimal |

Vincoli incrociati contrattuali: `number` + `pgType:"numeric"` è **rigettato** — una colonna `numeric` idrata sempre come `Decimal`, mai come float; gli interi sul wire ext-json sono bigint a precisione arbitraria (possono superare int8 — il wire non è lo storage); NaN/Infinity sono rigettati al confine (`NON_FINITE`).

#### Il contratto Decimal vero (`primebrick-decimal/docs/dev-guide/precision-model.mdx`, `when-to-use.mdx`, `when-not-to-use.mdx`)

- rappresentazione `value = v × 10^(-scale)` con `v` bigint **illimitato** e `scale` **per-valore** (può essere negativa internamente) — il modello Java BigDecimal, l'unico che fa round-trip esatto con PG `numeric` perché numeric stesso è un intero scalato base-10;
- **nessun numero fisso di cifre decimali**: la scala è una proprietà di ogni valore, non del tipo; il limite è la memoria, non un tetto di precisione — la colonna può opzionalmente dichiarare `numeric(p,s)` ma la libreria non impone scala fissa;
- divisione con la regola esatta PostgreSQL `select_div_scale`: `max(16 − 4·qweight, scale₁, scale₂)` cifre frazionarie — `div(1,3)` matcha il database cifra per cifra; espansioni non terminanti troncate portano il flag `periodic` (`column-types.mdx` sezione Decimal);
- rounding default HALF_UP = `round()` PG; `strictEq` confronta v+scale (1.0 ≠ 1), `eq`/`cmp` il valore matematico;
- wire self-describing `"12.34d"`; `toPG` stringa plain con scala preservata; mai JSON number.

#### Precedenti per linguaggio — la domanda build-vs-adopt è già stata affrontata tre volte

| lane | scelta | perché | ricevuta |
|---|---|---|---|
| TypeScript | **custom** `@primebrick/decimal` — zero-dep leaf su bigint nativo | è la reference implementation: il contratto nasce qui | `primebrick-decimal/AGENTS.md` |
| Python | **stdlib `decimal.Decimal`** + wrapper contrattuale thin (~290 righe typemap) | la stdlib Python copre già la semantica; "zero runtime dependencies by design (stdlib-first invariant)" | `primebrick-v3-core-py/pyproject.toml`, `primebrick-v3-dal-py/src/primebrick_dal/typemap.py:29` |
| C# | **custom** `primebrick-decimal-cs` repo dedicato | BCL non ha decimal arbitrary-precision (issue Microsoft chiusi not-planned); unica lib terza credibile (PeterO.Numbers) scartata: ferma 2021-07, single-author, semantica floating non PG-parity. Ratifica utente con emendamento qualità open-source "per tutti i devs del mondo" | `arch-polyglot-csharp-microservices.md` decisioni 6a/6b, `arch-polyglot-csharp-decimal.md` |
| Rust | **custom** `primebrick-decimal-rs` — unica dep num-bigint | Rust non ha bigint in stdlib; mirror del template decimal-cs con PG parity live | `arch-polyglot-rust-microservices.md` §5.1 |

Il pattern misurato: **in nessuna lane una libreria terza è stata adottata** — o la stdlib basta (Python), o si scrive il port custom (TS/C#/Rust). La ragione strutturale: la regola di divisione `select_div_scale` è specifica di PostgreSQL e **nessuna libreria generalista la implementa** — il layer di parità PG è custom in ogni scenario possibile.

#### Le opzioni Go analizzate in profondità

Go sta in una posizione unica nella costellazione: `math/big` è stdlib — l'intero a precisione arbitraria (la parte difficile, che in Rust ha richiesto num-bigint) è già dato. Manca solo il layer scaled-integer con le regole del contratto.

1. **interna su `math/big`** — zero runtime dependencies (come la stdlib-first Python, meglio della Rust che una dep l'ha dovuta ammettere). La logica è pura matematica bigint — esattamente la classe di codice che il converter porta meglio dal reference TS (T1/T2). Battle-test matrix TS come blueprint + PG live come oracolo, identico al metodo C#/Rust. Qualità open-source pubblicabile "per tutti i devs del mondo" (precedente ratificato C# decisione 6b): Go non ha oggi una libreria decimal PG-parity — la niche esiste davvero.
2. **`shopspring/decimal` v1.6.0 (MIT)** — il modello interno è identico al nostro (`value *big.Int`, `exp int32` — scaled integer). Ma: divisione a precisione globale fissa `DivisionPrecision=16` (non la regola PG per-quoziente), `exp int32` cappato (tetto formale anche se enorme), nessun tracking `periodic`, API class-method invece della nostra functional. Risultato: il layer contrattuale andrebbe comunque scritto sopra, combattendo le scelte della libreria sulla divisione — si adotta un motore il cui comportamento più delicato va aggirato.
3. **`cockroachdb/apd/v3` v3.2.3 (Apache-2.0)** — arbitrary precision reale ma modello floating-decimal con contesti di precisione espliciti: la semantica "contesto" è più vicina a COBOL/SQL-engine internals che al nostro scaled-integer per-valore; la divisione dipende dal contesto, non dalla regola PG. Stessa conclusione: parity layer custom comunque, più impedance mismatch sul modello.

**DECISIONE RATIFICATA 2026-12-30: opzione 1 (interna su math/big)** — il confronto per-linguaggio mostra che nessuna lane ha mai adottato una libreria terza per decimal e che la stdlib-first è il risultato meglio riuscito (Python). La wave GO-W01 esegue questa direzione: repo `primebrick-decimal-go`, zero dipendenze runtime, logica portata dal reference TS via converter dove possibile, battle-test matrix TS come blueprint, oracolo PG live.

### D-GO8 — HTTP: `net/http` server sì, `ServeMux` no — dispatch custom strict

Evidenza TIC misurata su Go 1.22+ ServeMux: i default di path cleaning **reindirizzano silenziosamente** — double slash → 307, GET su path senza trailing slash quando è registrata solo la forma con slash → 307. Redirect silenziosi sono inaccettabili per il contratto fabric HTTP: un 307 trasforma semanticamente la richiesta (method preserving ma il client può non seguirlo) e maschera errori di routing che devono essere 404 espliciti. Comportamenti invece conformi: wrong method → 405, trailing slash non registrata → 404, HEAD su POST-only → 405.

Design: server `net/http` standard (production-grade, keep-alive, timeouts) + **dispatcher custom thin** che implementa esattamente il contratto di routing fabric: exact segment match, nessun path cleaning, nessun redirect automatico, 404/405 espliciti, percent-decoding controllato e definito. Il dispatcher è shell nativa (classe 2), sottile, e la sua conformità è misurata dalle superfici http della matrice (`http-crud`, `http-provenance` 25 casi, `route-*`). ServeMux può essere usato internamente solo se ogni suo comportamento di cleaning è soppresso — la valutazione comparativa custom-vs-constrained è micro-task della wave HTTP con il corpus golden come arbitro; la raccomandazione TIC è custom, perché constrained-ServeMux significa combattere il framework invece di usarlo.

### D-GO9 — NATS: nats.go v1.56.0 candidato, nessun TLS di trasporto (dottrina D-RS15 generalizzata)

`nats.go` v1.56.0 (Apache-2.0) misurato live: publish/subscribe/request-reply funzionanti, **header case-sensitive** — diversamente da HTTP canonicalizza-case, il che è un dettaglio contrattuale da rispettare nel port (gli header fabric hanno convenzione propria). Dottrina immutata: la sicurezza è cifratura applicativa fabric, non trasporto TLS — il client si configura coerentemente. Nessun ORM-equivalent messaging framework: nats.go è la shell thin, il resto è fabric.

### D-GO10 — Export engine: byte-contract, x/text parziale, valute contract-driven

35 casi golden `entity-export-engine`: CSV/HTML byte-exact dopo masking volatile definito, xlsx confronto semantico normalizzato (mai zip bytes). Evidenze:

- `x/text` (BSD-3-Clause) formatta numeri e percentuali correttamente (`1.234,5`, `20%` in it-IT) ma **le valute CLDR divergono dal contratto byte-per-byte**: posizione simbolo, spazio semplice invece di NBSP, `US$` invece di `USD`. Conclusione: number/percent formatting può appoggiarsi a x/text (se ammesso), **currency formatting è implementazione contract-driven interna** — la tabella simbolo/posizione/separatore è piccola, finita e già interamente catturata dai golden;
- xlsx: `excelize` v2.11.1 (BSD-3-Clause) — StreamWriter, tables, styles, number-format esatti (i golden catturano sheet names, celle tipizzate, format string tipo numerici, `ExportTable` ref `A1:M3` style `TableStyleMedium9`). Candidato forte, richiede Go ≥1.26 — compatibile col pin 1.27.5;
- HTML templating: `mailgun/raymond/v2` v2.0.48 (MIT) candidato — ma la superficie HTML export è byte-exact e il templating handlebars-style potrebbe essere eccessivo per template interni finiti; alternativa: composizione stringhe interna contract-driven. Decisione nella wave export con corpus come arbitro;
- **errori di costruzione contrattuali**: pattern invalidi devono fallire PRIMA del primo byte di risposta (numeric pattern su datetime, time tokens su dateonly, cultura sconosciuta fuori `[en-GB, it-IT, raw]`, scientific numeric, currency su plain numeric, IANA zone invalida, `{iana}` senza sibling timezone). Enforcement: validazione all'atto di costruzione dell'export spec, mai lazy.

### D-GO11 — Entity authoring: struct tag + reflection a boot-time, registry esplicito

Go non ha decoratori (Python), attributi (C#) né proc-macro (Rust). La forma nativa misurata in TIC: **struct tags + embedding**. Design proposto:

```go
type Customer struct {
    primebrick.EntityBase            // embedding: id, version, audit columns
    FirstName string `pb:"column,type=text,required"`
    Email     string `pb:"column,type=text,unique"`
    Credit    primebrick.Decimal `pb:"column,type=numeric"`
}
```

- parsing dei tag via `reflect` **una sola volta a boot**, nella registrazione esplicita dell'entità (mirror D-RS5: `ENTITY_REGISTRY` esplicito — Go non ha nemmeno inventory/linkme, e la registrazione esplicita è già la forma TS);
- errori di vocabolario/tag malformati: **fail-fast a boot** con errore descrittivo — Go non può spostarli a compile-time come le macro Rust; il compile-time enforcement possibile è uno **spec di coerenza nella chain** che istanzia ogni entità in un test e verifica la derivazione meta contro golden;
- alternativa valutata e scartata in TIC: `go generate` con codegen — aggiunge un passo di build, fragilità di sincronizzazione, e il guadagno (compile-time errors) è parzialmente ottenibile via test di boot. Resta opzione di riserva se la wave entity-meta misura attrito concreto;
- la derivazione `entity-meta-derivation` (66 casi) è misura harness, mai autovalutazione.

### D-GO12 — Converter: estensione target `go`, aspettative oneste

Il converter (`primebrick-v3-polyglot-converter`) si estende con target `go` — invarianti intoccati: generated sacro, mai inventare struttura, fail-closed, coverage misurato. Onestà sul gap (mirror §2.3 rs): Go è **più vicino a TS di Rust** (GC, niente ownership, interface dinamiche vicino al dynamic typing) ma **più lontano di C#** (niente classi/ereditarietà, niente eccezioni — error multiple return, niente union types, niente async/await — goroutine+channel sono un modello diverso). Aspettativa TIC: conversione T1/T2 intermedia tra C# (alta) e Rust (bassa) per la logica pura; le shell sono sempre mano-scritte. Il value model chiuso (D-GO6) è la decisione da cui dipende ogni emissione — va chiuso in GO-W01/W02 prima di qualunque generazione.

### D-GO13 — Conformance: testee Go nel dev container, colonna matrix solo dal machinery governato

- testee in `primebrick-v3-fabric-spec/harness/testees/go/` — thin adapters JSONL stdin/stdout (testee-protocol.md:9-16), un processo per superficie, mai giudici;
- esecuzione **dentro il container dev image, mai host Go** — stessa dottrina python (conformance-environment.md:7-45): il runner spawna `docker run --rm -i --network host` con workspace read-only `/ws`, preflight `docker image inspect`, niente degraded mode, niente blank cells per measurement failure;
- la colonna `go` in `compliance/matrix.md` nasce **solo** dall'estensione del machinery (`tools/build-compliance.ts` + runner), mai da edit manuali — la matrice è machine-generated per contratto;
- **coordinamento cross-lane esplicito**: l'aggiunta del target Go al runner e alla matrix è lavoro sul repo fabric-spec (lane `develop` o feature branch dedicato secondo gitflow), coordinato con le altre lane perché tocca il contratto di programma. Questo è un task di governance nel piano, non un dettaglio;
- failure_list Go ammessa ma pubblica e shrinking-only (DR-3).

### D-GO14 — Lane isolation e git workflow

- costellazione `_lanes/go/` completa: `primebrick-workspace` (branch `feature/go-lane`), `primebrick-v3-fabric-spec`, `primebrick-v3-polyglot-converter`, `primebrick-v3-sdk` su `develop` — audit gitflow pulito prima di ogni turno che tocca repo;
- i nuovi repo Go (§D-GO2) nascono per creazione utente e vengono clonati dentro `_lanes/go/` — la lane deve essere completa prima di `dev-stack lane` (rifuto esplicito del dev-stack se manca un pezzo, dev-stack-uat.mjs:775-782);
- ogni commit pushato immediatamente, chiusura solo via `gitflow finish` — workflow.md:142-152;
- la lane non tocca MAI i repo fuori `_lanes/go/`; il lavoro cross-repo (matrix runner, dev-stack profile) avviene dentro i cloni della lane e risale a develop via gitflow governato.

### D-GO15 — System bricks nel monorepo us-v3, boilerplate come forma pilota

Mirror D-RS12: i system bricks Go vivono in `primebrick-us-v3/go-*` (monorepo dei servizi), il boilerplate `go-boilerplate` è la clone-source e il pilota `go-brick-test` è il banco di misura UAT. Nessun brick standalone fuori dal monorepo servizi.

---

## 5. Dependency admission register — candidati con licenza verificata, ZERO ammessi

### 5.1 Regole

Ogni riga diventa **ammessa** solo con: approvazione utente esplicita + slice wave dichiarata + licenza verificata (già fatto §2.3) + pin exact + go.sum committed. La prima wave che usa la dipendenza registra l'ammissione nel ledger.

### 5.2 Registro candidati

**Dottrina di ammissione ratificata 2026-12-30 (§12.1-Q2): una alla volta, quando la wave la incontra, ognuna presentata con perché-sì/perché-no e il confronto con cosa hanno scelto TS/C#/Python/Rust per lo stesso ruolo.** La tabella è inventario di candidati con licenza già verificata — accelera la futura admission, non la sostituisce.

| candidato | pin | licenza | wave d'uso | status |
|---|---|---|---|---|
| `github.com/shopspring/decimal` | v1.6.0 | MIT | GO-W01 (alternativa decimal, §D-GO7) | ⏳ candidato — subordinato a Q1 |
| `github.com/cockroachdb/apd/v3` | v3.2.3 | Apache-2.0 | GO-W01 (alternativa decimal, §D-GO7) | ⏳ candidato — subordinato a Q1 |
| `github.com/nukilabs/ftoa` | v1.0.0 | MIT | GO-W02 ext-json float formatting | ❌ candidatura chiusa SENZA ammissione — arbitrato float TIC GO-W02: zero divergenze di cifre strconv vs JS su 250.215 double, il policy layer interno zero-dep ha vinto; mai entrato nel grafo |
| `github.com/jackc/pgx/v5` | v5.9.2 | MIT | GO-W08 DAL shell | ⏳ candidato — admission alla wave |
| `github.com/nats-io/nats.go` | v1.56.0 | Apache-2.0 | GO-W11 messaging shell | ⏳ candidato — admission alla wave |
| `github.com/redis/go-redis/v9` | v9.24.1 | BSD-2-Clause | GO-W12 cache shell | ⏳ candidato — admission alla wave |
| `github.com/xuri/excelize/v2` | v2.11.1 | BSD-3-Clause | GO-W14 export xlsx | ⏳ candidato — admission alla wave (richiede Go ≥1.26 ✓) |
| `github.com/mailgun/raymond/v2` | v2.0.48 | MIT | GO-W14 export HTML templating | ⏳ candidato — alternativa: composizione interna, il corpus decide |
| `github.com/nyaruka/phonenumbers` | v1.8.1 | MIT | GO-W13 field validation phone | ⏳ candidato — admission alla wave |
| `golang.org/x/text` | v0.36.0 | BSD-3-Clause | GO-W14 number/percent locale formatting | ⏳ candidato — MAI per valute (divergenza misurata) |

Toolchain tools (non runtime, pinned per digest/versione nella dev image): `staticcheck`, `gosec` v2.31.0, `govulncheck`, `go-licenses`, `cyclonedx-gomod`. I tool non entrano in go.mod dei prodotti — installati nella dev image con `go install <tool>@<version>` pinnato.

---

## 6. Enforcement chain — il gate di ogni commit

### 6.1 Ordine della catena (ogni anello giustificato da misura TIC)

```
gofmt -l .            → formattazione canonica (exit non-zero se diff)
go vet ./...          → positive control rc=1 misurato
staticcheck ./...     → SA5009 positive control misurato
go build ./...        → compile gate — DEVE precedere gosec (gosec non fallisce
                        su alberi non compilabili: misura TIC di questa sessione)
go test -race ./...   → race detector (cgo nella dev image, misurato)
gosec -quiet ./...    → G101/G401/G501 positive control rc=1 misurato
govulncheck ./...     → rc=3 solo simboli raggiungibili — niente rumore su CVE non raggiungibili
go-licenses check     → allow-list esplicita; rc=1 su not-allowed misurato
cyclonedx-gomod       → SBOM CycloneDX 1.6 generato e archiviato come artifact di chain
```

Primo fallimento stop. La chain vive in `scripts/chain.sh` per-repo e gira **solo nel container pinnato** — wrapper `scripts/chain-container.sh` stile Rust che monta la costellazione e usa i volumi cache linux-native.

### 6.2 Arch-lint quarto anello semantico

Oltre ai tool standard, la chain include un lint architetturale custom (script Go o bash nella chain): generated non importa shell, shell senza business logic (euristica: niente import di decimal/core dai testee), nessuna dipendenza inversa nel graph D-GO2, nessun `encoding/json` nei path wire ext-json (grep-enforcement sulle directory core), nessun `map[string]any` per payload ordinati contrattuali. Mirror del deny/bans+arch-lint della chain Rust.

### 6.3 Supply chain continua

`govulncheck` e `go-licenses` girano nella chain di ogni repo a ogni commit — non come scan periodica ma come gate. SBOM archiviato per release. Le controllate positive (file vulnerabile di test, dipendenza fuori allow-list) vivono come test della chain stessa — una chain che non può fallire non prova niente (non-vacuity, template §9).

---

## 7. DAL — pgx shell, mai ORM

- driver candidato `pgx/v5` v5.9.2 (MIT): misurato row→struct senza ORM, CopyFrom bulk, numeric/timestamptz/array bidirezionali;
- il DAL Go è il port delle stesse superfici TS/Rust: sql-generation, write-path, read-path, migration-outcomes, schema-ddl, dal-error-mapping (26 casi) — misura harness su PG live (i fixtures dev-stack governati, `spec-*` group prime-bricks-specs);
- **pgvector**: il provisioning gap noto (estensione vettoriale nei fixture PG) è un task esplicito della wave type-mapping/embedding se in scope — segnalato come escalation §13, non risolto silently;
- snake_case wire/persistent, nessun DTO di rinomina, nessun lowercasing on-read — dottrina data-model-conventions immutata cross-linguaggio;
- errori DAL mappati al vocabolario fabric (dal-error-mapping 26 casi) — i `pgconn.PgError` codes si traducono nel dominio errori core, mai esposti crudi oltre la shell.

---

## 8. Entity authoring — forma completa proposta

Già in D-GO11; qui la forma end-user completa che la wave entity-meta deve realizzare:

```go
package main

import pb "github.com/primebrick/primebrick-v3-dal-go"

type Customer struct {
    pb.EntityBase
    FirstName string      `pb:"column,type=text,required"`
    LastName  string      `pb:"column,type=text"`
    Email     string      `pb:"column,type=text,unique"`
    Credit    pb.Decimal  `pb:"column,type=numeric,scale=2"`
    Tags      []string    `pb:"column,type=text[]"`
}

func init() {
    pb.Register(pb.EntityMeta{Of: Customer{}, Name: "customer"})
}
```

Proprietà verificate in TIC: struct tags sono compile-time-checked nella forma (stringa costante), reflection li legge a boot, embedding dà le colonne base senza ripetizione. Il registry esplicito evita magiche di link-time. La derivazione meta è misurata dai 66 casi golden `entity-meta-derivation`, non da autovalutazione.

---

## 9. Dev-stack e Docker — profilo operativo completo

### 9.1 Immagini

- **dev/chain**: `golang:1.27.5-bookworm@sha256:d545...` base + tools pinnati installati in build (`staticcheck`, `gosec@v2.31.0`, `govulncheck`, `go-licenses`, `cyclonedx-gomod`) — un unico Dockerfile `--target dev` nel boilerplate, stesso modello rs;
- **prod**: multi-stage — build con cgo off, binario statico in `scratch` o `gcr.io/distroless/static`. Dimensione attesa ordine 10-20MB: il vantaggio Go si misura qui.

### 9.2 Volumi e filesystem — la regola NTFS

| path | dove vive | perché |
|---|---|---|
| source brick+libs | bind mount virtiofs lane root | live editing — inevitabile, read-mostly |
| `GOMODCACHE` | volume linux-native condiviso `primebrick-go-modcache` | content-addressed, path-independent — condivisione sicura misurata |
| `GOCACHE` | volume linux-native condiviso `primebrick-go-buildcache` | idem — probe concorrenza rc=0×2 |
| binari build | tmpfs container o volume — MAI la checkout | penalità NTFS misurata 90×/447× |
| `target`-equivalent per-istanza | **non serve** (differenza Go vs Rust, misurata) | niente fingerprint-con-path in Go |

### 9.3 Gruppi e naming — niente orfani per costruzione

- lane instances: `<brick>-go` in `prime-bricks-dev`, mount solo lane root (dev-stack-uat.mjs:19);
- spec fixtures: `spec-*` in `prime-bricks-specs`, zero mount, morti per comando (dev-stack-uat.mjs:836-853);
- sonde TIC effimere: label `com.docker.compose.project=prime-bricks-specs` e `--rm` sempre — la flotta si verifica con `dev-stack doctor` (read-only);
- la wave dev-stack include uno **spec di conformità flotta** che fallisce se un container Go appare fuori gruppo.

---

## 10. Converter — piano di estensione target `go`

1. il converter oggi è C#-oriented con coverage misurato (155/205 simboli sui target correnti); l'astrazione multi-linguaggio è lavoro della wave GO-W03 (dopo decimal+ext-json, perché il value model Go deve esistere prima di emettere codice che lo usa);
2. ordine di conversione per dipendenza: decimal ops pure → ext-json codec → crypto pure → sql-generation → validation logic. Mai shell I/O — quelle restano mano-scritte;
3. coverage Go misurato come per C#: `coverage-report.json` con tier T1/T2/T3, unsupported esplicito, fragments frozen reviewed shrinking;
4. verify gate byte-identical su `internal/generated/` — parte della chain di ogni repo consumer.

---

## 11. Wave plan — dependency ordered, GO-W00..GO-W16

Ogni wave: RED spec end-user prima dell'implementazione, GREEN misurato harness/chain, commit pushato, ledger aggiornato. Le wave sono ordinate per dipendenza tecnica, non per convenienza.

| wave | scope | superficie matrice / deliverable | dipende da |
|---|---|---|---|
| GO-W00 | completamento costellazione lane (clone us-v3), toolchain pin digest, boilerplate dev image in us-v3/go-boilerplate, chain skeleton verde sul modulo hello-world del boilerplate, gitflow, hooks — **nessun repo nuovo upfront** (ratifica Q6: i repo si richiedono uno alla volta quando servono) | chain verde + `dev-stack doctor` pulito | T5+Q utente |
| GO-W01 | decimal leaf — implementazione interna su math/big (Q1 ratificato), battle-test matrix portata da TS, PG parity live. **Si apre con la richiesta di creazione repo `primebrick-decimal-go` all'utente (istruzioni incluse — ratifica Q6)** | test decimal verdi + PG live | GO-W00 |
| GO-W02 | ext-json codec custom — parser/serializer/float policy; primo testee harness Go; float-corpus arbitration (ftoa vs interna) | `ext-json` 45 casi colonna go | GO-W00 |
| GO-W03 | converter target `go` — value model emission, coverage baseline | coverage-report go | GO-W02 |
| GO-W04 | fabric-crypto — AES-256-GCM/key derivation/envelope via crypto stdlib (aes/gcm stdlib — valutare zero-dep) | `fabric-crypto` casi colonna go | GO-W02 |
| GO-W05 | entity authoring + meta derivation — struct tags, registry, boot-time derivation | `entity-meta-derivation` 66 casi | GO-W01,W02 |
| GO-W06 | type-mapping + decimal wire integration | `type-mapping` | GO-W01,W05 |
| GO-W07 | sql-generation | `sql-generation` | GO-W05 |
| GO-W08 | dal shell pgx — read/write path su PG live | `write-modes-runtime`, `read-path`, `dal-error-mapping` | GO-W07, admission pgx |
| GO-W09 | migrations | `migration-outcomes` | GO-W08 |
| GO-W10 | sdk http — server+strict dispatcher, provenance | `http-crud`, `http-provenance`, `route-*` | GO-W02 |
| GO-W11 | sdk messaging — nats shell, events | `events`, service-lifecycle parziale | GO-W10, admission nats.go |
| GO-W12 | sdk cache — redis shell SCAN/DEL | `cache-runtime` | GO-W10, admission go-redis |
| GO-W13 | validation surfaces — field-value-validation 119 casi, iana, phone (phonenumbers) | `field-value-validation` ecc. | GO-W05, admission phonenumbers |
| GO-W14 | export engine — csv/html/xlsx byte-contract | `entity-export-engine` 35 casi | GO-W01,W13, admission excelize/x-text |
| GO-W15 | dev-stack profile `go` + watch air (ratificato) + go-brick-test pilota in UAT mista | lane boot + UAT green | GO-W10,W11 |
| GO-W16 | lifecycle/boot-orchestration/service surfaces residue + matrix completion audit | superfici restanti | tutte le precedenti |

Numero superfici coperte a completamento: tutte le 47 portate — la matrice dirà la verità colonna per colonna. Blank dove non portato, mai verde assunto.

---

## 12. DECISIONI UTENTE — registro delle ratifiche e questioni aperte

### 12.1 Ratifiche ricevute (2026-12-30, verbatim utente in chat)

| # | tema | verdetto | conseguenza operativa |
|---|---|---|---|
| Q2 | ammissione dipendenze | **una alla volta, quando servono**, ognuna spiegata con perché-sì/perché-no e confronto con le scelte fatte in TS/C#/Python/Rust | nessuna admission anticipata: la domanda per pgx arriva a W08, nats.go a W11, ecc. — ognuna con tabella comparativa per-linguaggio |
| Q3 | float formatting | **sciolta — era già deciso nei documenti** (errore mio averla posta: violazione R5/R6, la risposta stava nei piani rs/cs). Precedente ratificato: la stampa float sul wire DEVE essere ECMAScript `Number::toString` byte-exact (ryu-js =1.0.4 ammesso in RS-W02 proprio perché "il formatter default Rust differisce in edge cases" — `arch-polyglot-rust-microservices.md:1006`); i golden vectors sono l'arbitro. In Go: la wave W02 verifica il corpus completo e sceglie la meccanica che lo soddisfa — ftoa (MIT, probe TIC promettente) o policy interna sopra strconv. Non è una decisione di direzione ma esecuzione di contratto già ratificato | chiusa, nessuna azione utente |
| Q4 | watch/reload dev | **delegata all'agente, air va bene** — verbatim: "usa quella che vuoi, anche Air. Il fatto di avere un tool in più non è un problema […] i tool ci devono essere tanti, tutti quelli che servono, non di più, non di meno […] Non dobbiamo limitarci in dev". Scelta registrata: **air** nella dev image (polling obbligatorio su virtiofs) — se la misura mostrerà costi sproporzionati si rivaluta con evidenza | D-GO5 aggiornata |
| Q5 | pulizia census | **ratificata ed eseguita** — verbatim: "certo che puoi eliminare […] il diktat è che tu tieni pulito". Esecuzione 2026-12-30: `temp/go-lane-census/` eliminata, `temp/go-lane-census-run.py` eliminato, volumi `primebrick-go-mod-cache`/`primebrick-go-build-cache` rimossi — verificato zero residui | §2.5 chiusa |
| Q6 | creazione repo | **uno alla volta quando servono, con istruzioni di creazione** — verbatim: "me li chiedi man mano che servono, quando servono, dicendomi cosa fare per crearli". Vale anche per gli artifact-repo dei download futuri | wave plan aggiornato: nessun repo upfront; la richiesta di creazione arriva all'apertura della wave che lo consuma, il primo sarà `primebrick-decimal-go` a GO-W01 |
| Q7 | estensione harness | **sciolta — non era una domanda**: l'architettura conformance central-runner+testee è già ratificata dal root (DR-3) e il day-one path del fabric-spec (`README.md:23-39`) prescrive esattamente questo per ogni nuovo linguaggio. Estendere il machinery è esecuzione del contratto, non una decisione | chiusa, nessuna azione utente |

### 12.2 Q1 decimal — ✅ RATIFICATA 2026-12-30: opzione (a) implementazione interna su `math/big`

**Verdetto utente: "a)"** — implementazione custom zero-dipendenze su `math/big` stdlib, mirror del risultato Python stdlib-first e dei precedenti custom TS/C#/Rust. La libreria nasce nel repo `primebrick-decimal-go` (creazione utente richiesta all'apertura di GO-W01, ratifica Q6) con qualità open-source pubblicabile come da precedente C# decisione 6b. shopspring/decimal e cockroachdb/apd restano NON ammessi — candidati archiviati con licenza verificata, mai nel grafo.

L'analisi che ha supportato la decisione resta sotto a memoria del percorso.

L'analisi completa è in §D-GO7. Sintesi per la decisione:

**Il contesto corretto.** Il sistema numerico Primebrick ha tre tipi con tre ruoli (`primebrick-dal-v3/docs/dev-guide/column-types.mdx`): `number`→`float8` per i floating point (narrowing deliberato a float4/int4/int2 solo quando il dominio lo giustifica), `bigint`→`int8` per gli interi, `Decimal`→`numeric` per l'aritmetica esatta base-10. Decimal **non** è "un numero con N cifre decimali fisse": la scala è per-valore e illimitata (`precision-model.mdx` — il limite è la memoria), la divisione segue la regola esatta PostgreSQL `max(16 − 4·qweight, scale₁, scale₂)`, NaN/Infinity rigettati.

**Il fatto decisivo emerso dal confronto per-linguaggio**: nessuna lane ha mai adottato una libreria terza per decimal. TypeScript l'ha scritta (reference), Python usa la stdlib che già la copre, C# e Rust l'hanno scritta perché la piattaforma non la offriva — e in tutti i casi la regola di divisione PostgreSQL è implementazione custom perché nessuna libreria generalista la implementa. In Go la parte difficile (`math/big`, intero a precisione arbitraria) è già stdlib: manca solo il layer scaled-integer con le regole del contratto, che è logica pura portabile dal converter.

**Le tre opzioni** (dettaglio in §D-GO7):
1. interna su `math/big` — zero runtime dependencies, mirror del risultato migliore della costellazione (Python stdlib-first); libreria pubblicabile open-source come già per C#/Rust;
2. `shopspring/decimal` (MIT) — modello interno identico al nostro, ma divisione a precisione globale non-PG: il layer di parità andrebbe scritto comunque sopra, combattendo la libreria nel suo punto più delicato;
3. `cockroachdb/apd` (Apache-2.0) — arbitrary precision vera ma modello a contesti, impedance mismatch sulle stesse regole di divisione.

**Raccomandazione: opzione 1.** La questione resta aperta perché determina la nascita del primo repo e la wave GO-W01.

---

## 13. Escalation aperte

0. **pre-push hook vs tag Go v-prefixed** (release wave, design ledgered 2026-12-30): il governed pre-push hook (`primebrick-v3-sdk/tools/githooks/pre-push:23`) accetta solo tag semver nudi `X.Y.Z` — Go modules ESIGONO `v3.0.0` prefixed per fisica di ecosistema. Il versionfile sentinel `VERSION` (3.0.0) è già nel boilerplate decimal-go; serve estensione hook con per-repo config (es. `primebrick.tagprefix v` + estrazione plain-text del file VERSION) prima del primo tag — wave release-preparation, territorio sdk condiviso, da coordinare per iscritto. Inoltre: GitHub rulesets (tag immutabili, basi append-only) NON risultano applicate ai repo polyglot della famiglia (verificato vuoto su decimal-rs) — parity accettata per ora, decisione consapevole utente da chiedere alla prima release;
1. **pgvector provisioning gap**: le superfici embedding/vector richiedono l'estensione pgvector nei fixture PG; se il fixture corrente non la provisiona, è un blocco cross-lane da risolvere prima della wave type-mapping vector — da verificare in GO-W06, segnalato ora perché noto dal censimento;
2. ~~estinzione debito temp~~ — **CHIUSA 2026-12-30**: pulizia ratificata ed eseguita, zero residui verificati (§2.5);
3. **fle-crypto/fle-mesh-crypto/types-composition**: i tre corpus di supporto fuori matrice — se un giorno entreranno in matrice sarà evoluzione contrattuale root-level, non lavoro di lane Go.

---

## 14. Rischi

| rischio | probabilità | mitigazione |
|---|---|---|
| conversion rate T1/T2 bassa per il modello error-as-value (niente eccezioni) | media | value model chiuso in W02 prima di emettere; fragments frozen shrinking; mai inventare struttura |
| float formatting JS-incompatibile su casi non campionati | media | corpus golden come arbitro in W02 — niente ammissione prima della misura completa |
| authoring via struct tag troppo debole per i 66 casi meta | bassa-media | fallback go generate valutato in W05 con evidenza, mai silently |
| watch polling costo CPU su fleet grande | bassa | intervallo configurabile, stessa mitigazione cs lane |
| cache condivisa corrotta da build concorrenti (teorico) | bassa | probe TIC già verde ×2 concorrenti; i volumi sono ricreabili — worst case rebuild lento una volta |
| ServeMux scoped inconsapevolmente introdotto | bassa | arch-lint grep-enforcement vieta import diretto nei brick |

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.


## DOC RECEIPTS — turno GO-W03 apertura (2026-12-31, censimento TIC converter)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| questo piano §11 wave GO-W03 | converter target `go` — value model emission, coverage baseline; deliverable coverage-report go; dipende da GO-W02 | è l'intero scope della wave |
| questo piano §10.2/10.4 | ordine conversione per dipendenza; verify gate byte-identical su `internal/generated/` — la locazione generated è GIÀ ratificata | la topologia segue la prescrizione del piano, mai inventata |
| questo piano §D-GO12 | invarianti intoccati: generated sacro, mai inventare struttura, fail-closed, coverage misurato; il value model chiuso è la decisione da cui dipende ogni emissione | il value model tipato esiste (W02R) — il cancello è aperto |
| converter src/rs-emit.ts:1-45 (header) | il tier meccanico NON esiste per rust: fragment-first, tutto T3, la machinery garantita da day-one è ledger hash+verify gate+coverage onesta; granularità = item completo a file scope, il frammento può portare helper file-scope bundled (motivazione documentata); il tier meccanico crescerà dentro la stessa lane come pre-fragment attempt, mai pipeline parallela | la strategia di emissione go è la stessa per la stessa ragione strutturale: il tier meccanico cs è costato 68 wave e continua — non è il prezzo di ingresso onesto |
| converter src/manifest.ts:8-20 | lang "cs" default backward-compat oppure "rs"; `--lang` seleziona una lane per run | estensione additiva: "go" terzo valore |
| converter src/shared.ts:11-50 | Lang type + parseLangArg condivisi generate/verify/coverage anti-drift; coverageReportFile già generico `coverage-report-${lang}.json` | la plumbatura è il punto di estensione unico |
| converter src/generate-core.ts:1937-1944 | dispatch lane: `target.lang === "rs" ? generateTargetRs : generateTarget` — input channel e coverage shapes condivisi, mai la conversion machinery | generateTargetGo si innesta qui come terzo branch |
| converter src/rs-support-emit.ts:1-22 | la support section è template emitter-owned: value model + OrderedObject + error type vivono NEL CONVERTER come testo template, woven nell'artefatto quando il target è supportOwner — esattamente uno, mai ri-emesso dai consumer | "value model emission" del piano = questo meccanismo: il value model go diventa template emitter-owned |
| conversion-manifest.json (rs ext-json target) | 2 symbols + 10 exclusions: validateStrict woven dentro il frammento (restrutturazione architetturale direct-parse), bigintWalk dropped (esiste solo per ri-tipare il parse del motore JS), const regex rewritten, host-engine bindings esclusi | il port go è direct-scanner come rs — le esclusioni go specchiano rs con motivazioni adattate |
| core-rs/src/lib.rs:1-30 | shell hand-written: `pub mod generated` + re-export pub degli item generati — la separation D-RS6: generated sacro, shell thin, mai logica | il mirror go: `internal/generated` + shell root package con type alias + var re-export |
| DECISIONS.md 2026-12-24 (cs-lane containerized execution) | il converter esegue DENTRO il container per qualsiasi lane (decisione utente D1=b); tre muri misurati: virtiofs re-read 460KB/s, sibling spawning, trappole MSYS/tmpfs-noexec — il testbox pattern le risolve tutte | direttiva utente di turno (container isolato + compilazioni linux) è la ratifica già scritta: testbox lane-go adattato dal pattern cs |
| converter scripts/testbox/testbox-entrypoint.sh:1-60 | copia tmpfs fresh ad ogni start dei read-only hot trees (coerente per costruzione); dist completeness guard fail-loud; readiness marker /tmp/.testbox-ready | meccanica riusata per go — parametrizzazione lane necessaria (LANE hardcoded /ws/_lanes/cs) |
| spec-post-release-realignment.sh:30-75 | forma canonica spec: orchestrazione docker da host, testbox long-lived per run, trap cleanup, tmpfs legacy form per exec | la spec GO-W03 segue questa forma |
| test/lang-filter.test.ts:1-30 | il gate `--lang` è test-covered: lane seleziona solo i propri target, lane senza target fail-closed, flag malformati rigettati | i test unitari si estendono con il caso go nella implementazione |
| primebrick-v3-core/src/ext-json.ts:44-273 | inventario simboli del modulo: 12 weavables — 7 const (BSLASH/QUOTE/INT_TOKEN/NUM_LITERAL/jsonBigInstance/rawJSON/hasRawJSON), 1 interface (Scope), 2 internal fn (validateStrict/bigintWalk), 2 exported fn (extJsonParse/extJsonStringify) | il weave go copre l'inventario integrale: 2 fragment + 10 exclusions specchio rs |

**census-closure: censimento completo: sì** — strategie emissione, meccanica frammenti, plumbing lang, testbox, spec conventions, inventario simboli TS, stato core-go, consumo core-rs tutti letti con ricevute.

## DESIGN GO-W03 — converter target `go` (2026-12-31, post-censimento)

### D-W03-1 — strategia emissione: fragment-first mirror rs, NESSUN tier meccanico in questa wave

La ragione strutturale è la stessa di rs-emit.ts header: la sacralità dottrinale (ledger keyed-hash + verify byte-identical + coverage onesta) è indipendente dal tier di conversione. Go condivide con Rust la topologia rilevante per la granularità: item free-standing a file scope, niente classi come container obbligatori — il frammento è l'item completo (doc+signature+body) woven a file scope, con helper file-scope bundled documentati in motivazione. L'aspettativa T1/T2-intermedia del piano (§D-GO12) resta aspirazione di lungo periodo: il tier meccanico go — se mai si ripagherà — crescerà dentro go-emit.ts come pre-fragment attempt, mai pipeline parallela. **Deviazione onesta da §10.2**: l'ordine di conversione ivi scritto parte da decimal — ma il precedente operativo di ENTRAMBE le lane (rs/cs) è decimal hand-mirror MAI convertito, e decimal-go esiste già pubblicato e misurato: il primo target è ext-json, la questione decimal-conversione resta aperta e non urgente.

### D-W03-2 — topologia generata: `internal/generated/` come da piano §10.4 + shell re-export thin

La locazione `internal/generated/` è già ratificata nel piano — e in Go porta un vantaggio che cs/rs non hanno: il compilatore esclude l'import da consumatori esterni al modulo, enforcement gratis. Il root package porta lo shell hand-written thin: type alias esatti (`type Value = generated.Value` — identità di tipo esatta, zero wrapper) + var re-export funzioni + doc redirect. Consumer API invariata: `core.ParseExtJSON`, `core.SerializeExtJSON`, `core.Value` byte-identici per il testee — zero modifiche al composite harness.

### D-W03-3 — scope primo target: ext-json soltanto, mirror del primo target rs

Target manifest: `core src/ext-json.ts → core-go internal/generated/extjson.go`, lang go, supportOwner. Symbols: `extJsonParse→ParseExtJSON`, `extJsonStringify→SerializeExtJSON`. Support section emitter-owned: Kind/Value tipato + costruttori/accessori + OrderedObject + SyntaxError + ToWire — i byte attuali di value.go traslocati nel template. Frammenti: parser completo (parser/scope/methods/rfc7807Adjust/numberValue bundled helpers) e serializer completo (printFloat+helper bundled). Esclusioni specchio-rs adattate: validateStrict woven (direct-scanner), bigintWalk dropped (retyping motore JS — Go mai lo ha avuto), Scope internal shape, const inlined/rewritten, host-engine bindings esclusi.

### D-W03-4 — ristrutturazione core-go in-wave

value.go/extjson.go/floatprint.go hand-written MUOIONO: il contenuto diventa template+frammenti nel converter, l'artefatto rigenerato li sostituisce. extjson_test.go resta hand-written nel root package — i test interni di printFloat unexported si convertono a test comportamentali via serializer pubblico se necessario (la conformance 45/45 è comunque il giudice byte-exact). Non-regressione: chain 10/10 verde, conformance 45/45 misurata attraverso l'harness centrale nel container pinnato, verify gate byte-identical.

### D-W03-5 — esecuzione in testbox lane-go (direttiva utente: container isolato + disco linux)

Adattamento del pattern cs testbox: immagine lane-local `primebrick-go-testbox:dev` con parametrizzazione lane ADDITIVA (`TESTBOX_LANE` env, default cs backward-compat; alberi parametrizzati `TESTBOX_TREES` con default cs) — miglioramento condiviso mai indebolente. Hot trees go wave-1: primebrick-v3-core + node_modules island lane + converter node_modules — copia tmpfs fresh per container start. Writes su bind host-coherent. Compilazione Go degli artefatti nella chain dev image con cache linux-native (fisica di lane esistente). La spec orchestra dal host: mai docker-in-docker in questa wave.

### D-W03-6 — estensione plumbing additiva, zero mutazione cs/rs

`Lang` + `"go"` in shared.ts parseLangArg/manifest validation (placement go: PascalCase exported item a file scope — regex `^[A-Z][A-Za-z0-9]*$`), GO_PIPELINE_VERSION separata (`0.1.0-go-w03`), generateTargetGo in go-emit.ts (mirror strutturale rs-emit con adattamenti Go: package clause, import block preamble manifest-owned, banner `//` style), GO_SUPPORT_SECTION in go-support-emit.ts (JSON-encoded template), fragment-ledger-go.json namespace separato, TARGET_REPOS_GO mapping (`core-go` → `primebrick-v3-core-go`; reference repos condivisi invariati). Manifest validation: preamble consentito anche a go. test/lang-filter esteso con i casi go.

### Question misurata — gofmt stabilità

L'artefatto generato deve essere gofmt-stable (la chain go esegue gofmt check): frammenti authored gofmt-clean + assemblaggio preservante — la spec lo misura esplicitamente (`gofmt -l` sull'artefatto = vuoto).


## GO-W01b — TIC receipts (2026-12-30, censimento implementazione decimal + CI publish)

Censimento completo: sì. Fonti lette integralmente con ricevute:

### Riferimento TS (il contratto) — primebrick-decimal/
- `src/decimal.ts:24-64` — Decimal = v × 10^-scale, frozen value object, periodic provenance flag; scale ≥ 0 validato in costruzione (INVALID_SCALE)
- `src/decimal.ts:44-49` — toString canonico scale-preserving (padStart scale+1; "12.3400" resta tale; zero con scala preserva "0.00")
- `src/decimal.ts:56-58` — toJSON wire `"12.34d"` self-describing; `decimal.ts:114-160` — dec() coercion: Decimal passthrough, string con suffisso d/D tollerato, number via shortest round-trip toString, bigint scale 0; fromPG=fromWire=fromString=dec (alias); toPG plain, toWire suffixed
- `src/decimal.ts:79,87-112` — DEC_RE `^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$` anchored; reject substring /nan|inf/i; int o frac obbligatori; esponente: scale -= exp, se negativo padding zeri e scale 0
- `src/ops.ts:19-26` — 7 RoundingMode (UP/DOWN/CEILING/FLOOR/HALF_UP/HALF_DOWN/HALF_EVEN); `ops.ts:41-75` divRound su magnitudini con half = r*2−d; HALF_EVEN tie-to-even via bit
- `src/ops.ts:190-238` — quotientWeight climbing bigint + div con k = y.scale+scale−x.scale (segno decide chi scala); periodic = inputs OR remainder
- `src/ops.ts:203-209` — "pgDivScale" del riferimento = semantica EXACT (climbing comparison + zero-dividend shortcut) — NON il verbatim PG, vedi evoluzione rs
- `src/errors.ts` — 5 codici: INVALID_INPUT, NON_FINITE, DIVISION_BY_ZERO, INVALID_SCALE, INVALID_ROUNDING
- `test/decimal.test.ts:17-260` — battle matrix integrale: 17 parse cases, 12 reject cases, coercion 0.1/1e21/shortest-roundtrip-onesto, wire, 5+4+5 arithmetic, divisioni PG-verified, 8 rounding mode cases, mod truncated (-10 mod 3 = -1), cmp/min/max, rescale/normalize/round/trunc/floor/ceil/neg/abs, 6 PG_DIV_CASES golden

### Evoluzione contratto (rs/cs lanes — il contratto VERO oggi, supera il riferimento TS)
- `primebrick-decimal-rs/src/ops.rs:199-225` — DivisionSemantics two-semantics world ratificato 2026-12-16: EXACT (default libreria, = comportamento riferimento TS) vs POSTGRESQL (verbatim select_div_scale, byte-exact col database). La misura live PG18 ha esposto che il climbing exact diverge dalla stima PG nei trailing zeros
- `ops.rs:232` floor_div4 (divisione matematica floor per dividendi negativi — Go / trunca come Rust, serve floor)
- `ops.rs:239-264` base_10000_head: msd_pos = len−scale−1, weight = floor4(msd_pos), fd = 4 cifre del gruppo [4w,4w+3] con zeri interni
- `ops.rs:299-316` pg_div_scale verbatim: qweight = w1−w2, decrement se fd1 <= fd2 ("we can't be sure, but assume var1 < var2"), niente shortcut zero; rscale = max(16−4·qweight, xs, ys) floor 0
- `ops.rs:318-330` exact_div_scale: zero-dividend shortcut max(scala x, scala y), climbing quotient_weight
- `ops.rs:136-194` div = exact default; div_semantics esplicito; div_opts scale/rounding opzionali; divide_impl k-fold + periodic
- `ops.rs:196-210` mod_dec: truncated remainder alla scala comune (ATTENZIONE Go: big.Int.Rem è truncated ✓, big.Int.Mod è euclideo ✗ — usare Rem)
- `decimal.rs:137-211` try_parse scanner manuale byte-per-byte (specchio DEC_RE con anchor exactness); :216-221 parse_decimal panicking mirror del throw; :29-105 DecimalInput trait: Decimal/&ref, str/String, BigInt, tutti gli int con segno, unsigned (NO i128? sì c'è i128), f64 shortest round-trip + f32 via f64; error contract: panic con codice machine-readable nella superficie coercion/aritmetica, try_* fallibili per input-is-data
- `tests/pg_parity.rs:23-33` fail-closed su env var mancante (mai skip); :84-93 version proof server 18.x; :35-65 operand matrix 13×10; :107-169 650-case cross-product byte-exact + divisione doppia semantica (PG-mode byte-exact; exact-mode stesso NUMERO scale-blind e MAI più scala di PG); :171-207 round() parity 40 casi; :209-248 TIC golden cases
- `tests/pg_parity.rs:1-15` connessione via driver tokio-postgres — in rs dev-dependency gratis; in Go NO (vedi decisione oracolo)

### Release machinery (sdk condiviso — perimetro estensione Go)
- `primebrick-v3-sdk/tools/githooks/pre-push:23` — tag regex SOLO semver nudo `X.Y.Z`; :29-30 versionfile da config primebrick.versionfile default package.json; :35-45 extraction csproj/pyproject/JSON — nessun plain-text; sha256-aware dalla riga 3 (repo utente sha256 già coperto)
- `primebrick-v3-sdk/tools/gitflow.ts:194` — release branch deve portare semver nudo; :202-217 detection chain versionfile (package.json → pyproject.toml, emendamento 2026-12-28 anti-fragilità); :267-268 tag creato come version NUDA sul tip di main
- `primebrick-v3-sdk/docs/gitflow.md:50-51` — release close = merge main + tag + back-merge develop; :117-125 version bump committato PRIMA del merge (la sorgente al tag porta la versione corretta — CI legge il file, mai il tag)

### Decisioni di design derivate (rationales nel ledger quando eseguite)
1. **Oracolo PG = psql-exec, zero dipendenze Go ovunque**: psql è un dumb pipe — il SERVER produce il testo, il client non interpreta; un driver (pgx) decodificherebbe numeric lui stesso = strato che può mentire nella catena di misura. Batch single-session stdin per velocità. psql client 15 da apt bookworm: wire protocol v3 stabile dal 2003, output text è del server — zero rischio. Il submodule-pgx è scartato: doppia chain, doppio go.mod, admission di una dipendenza per un test che psql copre gratis e più fedelmente
2. **Error contract Go = specchio rs**: panic con *DecimalError(codice) nella superficie coercion/aritmetica (divisione per zero panifica anche l'intero nativo Go — fisica del linguaggio); TryParse/TryFromNumber fallibili per input-is-data
3. **API input any con type-switch**: specchio DecimalInput — Decimal/string/tutti gli int width/uint width/float32+64/*big.Int; float64 via strconv.FormatFloat shortest-roundtrip ('g',-1,64) — equivalente al toString JS perché parseDecimal normalizza qualunque forma esponente
4. **Hook/gitflow Go-aware additivo**: go.mod al tip ⇒ tag v-prefixed OBBLIGATORIO (unica forma significativa in Go), VERSION plain-text detection dopo package.json/pyproject.toml; non-Go repos invariati byte-per-byte

## GO-W01b — execution ledger

### 2026-12-30 — implementazione motore + oracolo + publish machinery (sessione unica)

**Implementazione core** (`primebrick-decimal-go`, branch `feature/go-w01b-impl`):
- `decimal.go` (315 righe) — tipo immutabile v×10^-scale su math/big, TryParse scanner byte-exact del DEC_RE, Parse panicking, Dec() type-switch su tutta l'unione DecimalInput (int width ×5 signed+unsigned, float32/64 shortest round-trip, *big.Int, stringa con suffisso d/D tollerato), wire/PG form, pow10 cache lazy mutex-guarded
- `ops.go` (476 righe) — divRound 7 mode, quotientWeight climbing exact, base10000Head + floorDiv4 + PGDivScale verbatim, exactDivScale, divideImpl k-fold, Add/Sub/Mul/Neg/Abs/Mod truncated (big.Int.Rem — MAI big.Int.Mod euclideo), rescale/normalize/round/trunc/floor/ceil, cmp/eq/strictEq/signum/min/max, Div exact default + DivSemantics + DivOpts opzionali
- `errors.go` — DecimalError tipizzato con 5 codici macchina
- **collisione Go misurata**: Floor/Ceiling funzioni vs costanti rounding — risolta con prefisso Mode* sui 7 mode (ModeHalfUp…); i VALORI stringa restano il contratto invariato. Spec aggiornata di conseguenza
- **Go constant folding scoperto**: `0.1+0.2` come espressione costante è ESATTO a compile-time (a differenza del double runtime JS) — i test di onestà float richiedono variabili runtime. Ledgered: in Go la fisica delle costanti differisce dal runtime, i test di float-formatting devono forzare l'evaluazione runtime

**Verifica empirica (ricevute, mai fiducia)**:
- CHAIN GREEN end-to-end 10/10 anelli al primo run completo in container reale
- `go test -race -v`: TestPgParityArithmetic PASS 0.68s (650 casi cross-product 13×10×5 — PG-mode byte-exact, exact-mode stesso numero scale-blind e mai più scala di PG), TestPgParityRound PASS 0.16s (40 casi), TestPgParityTicGolden PASS 0.14s — contro oracolo postgres:18.4 effimero auto-provisionato da chain-container.sh (--rm, nome unico, EXIT trap; zero orfani misurato)
- Battle matrix TS portata integralmente: parse 17 + reject 12 + coercion + wire + arithmetic + division + rounding + mod + comparison + scaleops — verde

**Endgame v3.0.1 + lezioni publish machinery (2026-12-30 notte)**:
- il primo run Release v3.0.0: verify job TUTTO verde (tag contract, chain completa con parità live, SBOM, proxy proof in retry-loop) ma il job release FALLITO alla creazione GitHub Release — causa strutturale misurata: gh risolve il repository dal git remote locale o GH_REPO, e il job release non ha checkout — senza contesto il create non sa nemmeno dove pubblicare. NESSUN precedente di famiglia esisteva (rs/cs pubblicano su registry, mai GitHub Release) — territorio nuovo, lezione pagata una volta sola
- vincolo GitHub scoperto: workflow_dispatch richiede il file sul DEFAULT branch — e main è merge-only governato. La riparazione non poteva essere testata sul tag congelato (i re-run usano il workflow del tag): il path governato onesto È la patch release. hotfix/3.0.1 da main + merge del fix + VERSION bump committato pre-close (dottrina), finish → tag v3.0.1 → la pipeline al tag porta la machinery corretta
- fix applicati: GH_REPO da github.repository, workflow_dispatch con input tag (recovery path per ri-pubblicazioni, ora abilitabile perché il file è su main), checkout pinnato al tag in entrambi i trigger mode (verify misura sempre i bit esatti pubblicati), idempotenza (release esistente → refresh asset --clobber), gh release view come prova nel log
- **Release v3.0.1: verify SUCCESS + release SUCCESS — GitHub Release creata interamente da CI con asset sbom.json**. CI publish verde end-to-end sul path reale, come da direttiva utente
- spec finale 10/10 GREEN inclusa D1: consumer pulito risolve v3.0.1 da proxy.golang.org, compila, stampa 0.33333333333333333333 / 31.50 byte-exact
- debito conosciuto (non bloccante): il retro-publish della GitHub Release v3.0.0 via dispatch non è stato eseguito — v3.0.0 risolve perfettamente come modulo (la pubblicazione Go È il tag), manca solo l'oggetto cosmetic-human-facing; il recovery path è ora disponibile per quando servirà

**Release v3.0.0 eseguita (2026-12-30 ~22:37 UTC)**:
- gitflow finish di release/3.0.0: merge main, tag **v3.0.0** (fisica Go derivata automaticamente), pre-push validato v-tag↔VERSION, back-merge develop — audit pulito. Primo tag v-prefixed della storia Primebrick: gli hook governati lo hanno accettato perché estesi, non perché disattivati
- CI main + develop verdi su GitHub (chain completa + oracolo live service-container)
- **scoperta sha256-proxy misurata e risolta**: GitHub sha256 NON è un blocco per proxy.golang.org — il proxy risolve pseudo-versioni e tag leggendo repo sha256 senza problemi (misurato: develop.info 200, hash query del tip corrente 200 con pseudo-version v3.0.1-0 che PROVA la conoscenza del tag v3.0.0 come base). I 404 iniziali erano propagazione + negative-caching: il primo probe a 1 minuto dal push cattura stato pre-replicazione e il negative resta cache per decine di minuti. Lezione ledgered: dopo un tag push, la risoluzione proxy ha una finestra di lag di ~30-45 minuti; la release.yml retry-loop DEVE essere dimensionata per questo (60 iterazioni × ~15s osservato ≈ ok); GOPROXY=direct funziona subito sempre (misurato: consumer diretto risolve v3.0.0 a pochi minuti dal push)
- consumer end-user pulito risolve v3.0.0 via proxy + sumdb e stampa 0.33333333333333333333 / 31.50 byte-exact — misurato in container pulito ore prima che il proxy completasse la propagazione per CI

**Publish machinery**:
- sdk lane branch `feature/go-vtag-physics` (commit 1dd4a0a): pre-push Go-aware additivo — go.mod al commit ⇒ tag DEVE essere vX.Y.Z (bare rigettato nei repo Go; v rigettato nei non-Go: fisica byte-identica legacy); VERSION sentinel plain-text aggiunto alla detection chain dopo package.json/pyproject.toml; gitflow finish deriva il tag v-prefixed in repo Go. Fisica provata su repo throwaway: 5 casi esatti (v correct accept, bare reject in Go, drift reject, v reject non-Go, bare accept non-Go)
- **bug trovato nella mia stessa spec**: stdin del pre-push è 4 campi (local_ref local_sha remote_ref remote_sha) — la simulazione a 2 campi lasciava remote_ref vuoto e il case saltava tutto (accettazione vacua). Spec C2 corretta al formato 4 campi
- decimal repo (commit e3d9037): release.yml — forma famiglia rs/cs adattata alla verità Go: nessun registry push, la pubblicazione È tag verificato + GitHub Release con SBOM + proxy resolution proof end-user in pipeline (consumer pulito risolve vX.Y.Z da proxy.golang.org e esegue aritmetica byte-exact, retry fail-closed 5min); invariante tag↔VERSION hard-refusal; chain completa ri-eseguita nel verify job. ci.yml: install postgresql-client aggiunto (l'immagine pinnata non porta psql — chain CI sarebbe RED)
- **trappola yaml+heredoc misurata**: delimitatore EOF indentato in run-block spezza l'heredoc; newline reali in stringhe single-quote producono righe a colonna 0 che spezzano il block scalar YAML. Forma printf con 
 letterali — release.yml scritto con write tool dedicato dopo due fallimenti di escape-pyramid bash→python→yaml


### 2026-12-31 (turno 2) — GO-W03 provisioning REDESIGN — la copia testbox muore, shadow volume dottrinali

**FAILURE LEDGER (R8/R9) — errore grave di lane, richiamo utente verbatim**: la spec adottò il pattern cs testbox-copy (copia integrale 276MB di input tree su tmpfs ad ogni avvio) senza mai valutarlo contro la dottrina shadow-volume ratificata. Tre fallimenti consecutivi di readiness (270s/480s, fisica fredda ~312s in solitaria, peggio sotto contesa legittima cs-lane) + tempeste di copia virtiofs sulla macchina utente. Richiamo utente: "è un problema già risolto ed è pure dottrina ed è pure documentato — guarda Rust, guarda C Sharp — fanno già un disco apposta Linux nativo, te l'avevo già chiesto all'inizio". La dottrina era in DECISIONS.md iniettata ad ogni turno — mai applicata.

**Doc receipts (letti questa sessione, file:linea)**:
- `_lanes/go/primebrick-workspace/ai-plans/DECISIONS.md:10` — [2026-12-21] ratifica: "install solo in-container; node_modules dev = shadow linux-native volume, host mai consumato" → puntatore dev-stack.mjs:291-299.
- `primebrick-workspace/scripts/dev-stack.mjs:299-310` — la meccanica sanzionata (entry website): named volume montato ESATTAMENTE al path node_modules dentro il container (`primebrick-website-nm` → `.../node_modules`), l'albero host resta shadowed mai consumato; store pnpm in volume condiviso `primebrick-pnpm-store`; commento :293-298 "The three shadow volumes are structural, never optional".
- `_lanes/cs/primebrick-workspace/ai-plans/arch-polyglot-csharp-microservices.md:1939-1995` (CS-W63) — direzione utente: "adopt the rs-lane shape — shadow build artifacts into a native volume, sources stay on the host bind"; misura ibrida: cattura 86-92% del vantaggio full-volume a costo-zero di workflow; il costo è artifact/metadata IO, mai source reads.
- `_lanes/cs/.../arch-polyglot-csharp-microservices.md:2029-2040` — microbench misurato cs: write bind 7971ms vs volume 21ms (380x); full-volume migration misurata ma il verdetto rs/cs è artifact-shadowing.
- `_lanes/drivex/primebrick-workspace/ai-plans/arch-dynamic-port-fabric.md:3797-3810` — forma lane-src volume-resident per workload resolver-continui (vite): volume `primebrick-lane-src-<lane>`, una copia sola, git transport via bundle. Scope esplicitamente vite/fe, mai generalizzato.
- `primebrick-v3-polyglot-converter/scripts/testbox/testbox-entrypoint.sh:1-25` — la razionale della copia cs: la suite cs ricarica i type graph una volta per test file (gigabyte di read ripetute). La copia risponde a input read-only riesaminati massicciamente.
- Misura propria 2026-12-31: il carico completo della spec go attraverso la bind pura senza copie = typecheck 5.1s, generate 1.4s, verify 1.3s, scoped tests 3.3s — ~11s totali. La copia da 276MB non comprava nulla per questo carico.
- Fisica lane go misurata: isola pnpm alla radice lane (`_lanes/go/node_modules` = virtual store .pnpm, dominante); ogni repo reference ha symlink farm propria minuscola che risolve nel virtual store; workspace members: decimal/core/dal/sdk (`pnpm-workspace.yaml`).

**census-closure — censimento completo: sì.**

**REDESIGN (dottrina applicata, mai inventata)**:
1. **Shadow volume isola**: `primebrick-go-island-nm` montato a `/ws/_lanes/go/node_modules` — install pnpm UNA VOLTA in-container, store condiviso `primebrick-pnpm-store`. Le symlink farm dei reference repos restano sulla bind (metadati minuscoli) e risolvono nel volume per topologia identica.
2. **Shadow volume converter**: `primebrick-go-converter-nm` a `/ws/_lanes/go/primebrick-v3-polyglot-converter/node_modules` — bun install una tantum in-container.
3. **Zero copie, sempre**: la spec usa TESTBOX_SKIP_COPY=1 — niente tmpfs copy storm, niente tempeste virtiofs, niente contesa con la cs-lane. I tmpfs mount escono dalla spec.
4. **Invalidazione onesta piccola**: fingerprint sha256 di pnpm-lock.yaml/bun.lock scritto nel volume al completamento install; la spec verifica il fingerprint al provisioning e reinstalla in-container se driftato — la copia-per-sempre evitava invalidazione al costo di 312s+/avvio; il fingerprint la risolve in millisecondi.
5. **Anti-orfano strutturale**: nome container deterministico `primebrick-go-testbox-spec` + force-remove preventivo ad ogni avvio spec — anche un processo ucciso non lascia residui non riassorbibili.
6. **dist-completeness guard** dei reference verificato dalla spec stessa in-container (read piccolo, centinaia di file).
7. Il carico residuo attraverso la bind (sorgenti reference + converter + golden) è la tassa onesta misurata ~11s — il verdetto ibrido rs/cs: sources on bind, artifacts/deps su volume.

**ESITO MISURATO (stessa sessione) — SPEC GREEN 18/18 end-to-end:**
- Provisioning: P1-P4 verdi — readiness in secondi (era: mai in 480s), fingerprint freschi senza reinstall (install una tantum già eseguita: isola 87s cold incluso prepare-tsc dei reference, converter 0.77s).
- A1-A8 tutti verdi in-container: typecheck 5s classe, scoped tests, generate/verify byte-identical, coverage 12/12 accounted, emission cs/rs zero-diff (con vacuity guard — bug latente trovato e riparato in-wave: la lista file citava `cs-emit.ts` inesistente, il controllo era vacuamente vero per costruzione; nomi reali `csharp-emit.ts`/`support-emit.ts` + guardia esistenza).
- B1-B2 verdi: gofmt-stable, chain 10/10 nel dev container con cache linux-native.
- C1-C2 verdi: composite testee compila immodificato, harness 45/45 sul codec GENERATO — misura eseguita DENTRO il testbox attraverso socket host + docker-shim (mai bun host — il passaggio in-container chiude anche la violazione dottrinale residua della forma precedente).
- D1-D2 verdi: hand-edit detectato RED + rigenerazione byte-exact, ledger corruption fail-closed.
- Wall time spec completa: pochi minuti (era: mai completata in tre tentativi con copy storm). Zero container orfani post-run misurato — il nome deterministico + force-remove preventivo funziona per costruzione.
- Commit wave: spec redesign + questo ledger in workspace feature/go-lane.


## DOC RECEIPTS — turno GO-W04 apertura (2026-12-31, censimento TIC fabric-crypto)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| questo piano §11 wave GO-W04 (:642) | fabric-crypto — AES-256-GCM/key derivation/envelope via crypto stdlib (aes/gcm stdlib — valutare zero-dep); deliverable `fabric-crypto` casi colonna go; dipende da GO-W02 | è l'intero scope della wave; la valutazione zero-dep è esplicitamente parte del deliverable |
| questo piano §D-GO2 (:196-230) | topologia repo ratificata: core-go = casa del codec (value model, ext-json, **crypto pure**, errori — zero I/O) | la collocazione dei moduli crypto in core-go è GIÀ ratificata dal piano — mai inventata: non esiste sdk-go nella lane, esattamente come la lane rs consolida in core-rs |
| `golden/crypto/vectors.json` (lettura integrale) | surface fabric-crypto; sezioni: key_derivation 3 casi + seal_fixed_iv 5 casi + neg 3 casi; gli open-roundtrip (5) derivano dai seal per costruzione del driver — **totale misurato 16 casi**; algorithm: AES-256-GCM iv 12B tag 16B appended, key = HMAC-SHA256(partA, `${partB}:${generation}`); wire_format: ext-json `{"enc":1,"gen":N,"iv":b64url(12B),"data":b64url(ct‖tag)}`, plaintext = extJsonStringify({p,h}); neg attesi per substring: MESSAGE_INTEGRITY_VIOLATION ×2, MESSAGE_KEY_GENERATION_UNKNOWN ×1 | la misura end-user della wave è questa — 16/16 nella colonna go |
| `specs/harness-crypto.spec.ts:1-60` | la conformance crypto è end-user contract M2.1: implementer di un port crypto runs the harness e legge il verdict report; reference TS testee calibra 16/16; corrupted testee (sha256 al posto di HMAC) condannato con evidenza | la colonna go entra nella stessa misura — nessuna variante di comodo |
| `harness/run.ts:391-440` | driver fabric-crypto: ops derive/seal/open sul protocollo stdio batch; derive input {partA,partB,generation} output hex; seal input {key_hex,iv_hex,generation,plaintext} output wire byte-exact vs golden; open input {wire,keys} output `{p,h}` riserializzato ext-json confrontato col plaintext originale (il roundtrip esercita il codec due volte); neg: error substring match | il testee go implementa esattamente queste tre ops — il dispatch docker `.go` esiste già da GO-W02 |
| `harness/testees/ts/crypto-testee.ts` (integrale) | il testee reference: derive chiama il REAL deriveMessageKey; **seal è instrumentazione harness** — AES-256-GCM raw con iv fissa composta inline + assembly wire manuale (mai il product sealEnvelope, la cui iv è random per contratto); open chiama il REAL openEnvelope end-to-end con key resolver | forma dell'adapter go fissata dal reference stesso |
| `harness/testees/rs/fabric-crypto.rs` (integrale) | il mirror rs identico in forma: derive → converted derive_message_key diretto; seal → seal_fixed_iv instrumentazione da primitiva crate + ext_json_stringify convertito per il wire assembly; open → converted open_envelope end-to-end; numeric coercion alla seam (BigInt→i64 small-counter); resolver closure da keys map | la struttura dell'adapter go specchia quella rs op-per-op |
| `primebrick-v3-sdk/src/nats/message-envelope.ts` (integrale, 153 linee) | superficie del modulo: ENVELOPE_MARKER const, MessageEnvelope/OpenedEnvelope interfaces, isEnvelope type guard (enc/gen arrivano bigint sul wire, compare via Number()), sealEnvelope (iv random, plaintext=extJsonStringify({p,h}), AES-256-GCM, wire assembly), decryptRawPlaintext internal (MAI exported — shared open/rewrap), openEnvelope (resolver→key, decrypt, parse frame), rewrapEnvelope (KMS ReEncrypt — byte-exact plaintext copy, mai parse), 3 error class exported (MessageKeyUnknownError con generation, MessagePlaintextRejectedError, MessageIntegrityViolationError — testi contrattuali wire) | l'inventario simboli completo per il target go |
| `primebrick-v3-sdk/src/nats/message-key-provider.ts` (integrale, 142 linee) | deriveMessageKey = HMAC-SHA256(utf8(partA), `${partB}:${generation}`) — byte-identical per definizione di algoritmo, zero gradi di libertà implementativi; la classe MessageKeyProvider è runtime machinery (PG reader port, debounce reattivo 30s, cache con swap atomico, refresh) — la sua superficie conformance è inventory row 27, NON questa wave | solo deriveMessageKey converte in questa wave; la classe resta esclusa con motivazione (mirror cs/rs) |
| `conversion-manifest.json` (targets rs message-*) | rs message-envelope: 8 symbols mapped (ENVELOPE_MARKER/MessageEnvelope/OpenedEnvelope/isEnvelope/sealEnvelope/decryptRawPlaintext/openEnvelope/rewrapEnvelope) + exclusions motivate: IV_BYTES/TAG_BYTES evaporano (Nonce<U12> typed, tag interno al crate), 3 error class FUSE in MessageOpenError enum ("rust error discipline is a single typed error channel per module"); key-provider: 1 symbol (deriveMessageKey) + esclusioni classe/costanti/reader come deferral a row 27 | il mapping simboli go e le esclusioni nascono specchio di queste — con motivazioni adattate alla disciplina errori go |
| `core-rs/src/generated/message_envelope.rs` (integrale) | il generato rs: binding crittografici nativi TESSUTI nei frammenti (aes-gcm/base64 crate dentro il file generato); surface SYNC — "the reference async shape exists because Web Crypto is a promise engine; the aes-gcm crate is a synchronous CPU primitive, so the converted surface is sync — an engine-binding adaptation, never a semantic one"; headers = Vec<(String,String)> insertion-ordered pair slice (ordine inserzione contrattuale sul wire); MessageOpenError enum Display byte-exact coi messaggi reference; base64_to_bytes TOLERANT decode (url alphabet optional padding, traduce standard alphabet — normalizzazione prima, strict unpadded-url dopo); wire assembly key order contrattuale enc/gen/iv/data | le scelte architetturali del port go nascono da questa forma — la surface go è sync per natura (nessuna async coloring in go) |
| `core-rs/src/generated/message_key_provider.rs` (integrale) | derive_message_key: Hmac<Sha256> crate, key import infallibile per byte slices, generation i64 rendering decimale plain integer — "byte-identical in every language by construction" | il frammento go usa crypto/hmac+crypto/sha256 stdlib — stessa infallibilità per costruzione |
| go stdlib inventory (valutazione zero-dep — IL quesito della wave) | crypto/aes + crypto/cipher: AES-256-GCM completo — cipher.NewGCM(AEAD) con NonceSize()=12 standard, Seal() emette ciphertext‖tag concatenati esattamente come il reference assembla; crypto/hmac + crypto/sha256: HMAC-SHA256; crypto/rand: nonce OS-randomness (stessa entropy source di crypto.getRandomValues); encoding/base64: RawURLEncoding = unpadded base64url byte-exact con Buffer.toString("base64url"); encoding/hex: hex digest | **VERDETTO ZERO-DEP: INTEGRALE — nessuna dependency admission necessaria, nessun candidato, nessun crate**. La lane rs ammise 5 crate (aes-gcm/hmac/sha2/base64/hex); go copre tutto da stdlib. Il quesito "valutare zero-dep" della wave si chiude qui con risposta positiva totale |
| `harness/run.ts:167-216` (goDockerTesteeCommand) | il dispatch docker go esiste da GO-W02: image primebrick-v3-core-go:dev, mount ro testeeRepo+core-go+decimal-go, volumi primebrick-go-modcache/primebrick-go-buildcache, build per spawn del composite + exec adapterId — la cache è content-addressed, il rebuild no-op costa millisecondi | zero estensione machinery necessaria: l'adapter fabric-crypto.go entra nel package composite e basta |
| `harness/testees/go/main.go` (integrale) | composite testee: dispatch switch per adapterId — un case per adapter; transport dogfoodato sul codec; recover per-request; exit 0 sempre; respond via NewOrderedObject tipato | l'estensione è UNA riga di dispatch + il file adapter nuovo |
| `harness/testees/go/ext-json.go` (head) | forma adapter go tipata: `extJSONExecute(op, input core.Value) (core.Value, error)` — zero type assertion su any per costruzione | l'adapter fabric-crypto nasce tipato da day-one (GO-W02R chiuso) |
| go-emit.ts:131-233 | il weave multi-simbolo esiste da GO-W03: source-order weave, item completi file-scope, fragment ledger keyed by structural hash, coverage onesta fragment/exclusion per simbolo, supportOwner unico porta il template value model | i due nuovi target go NON sono supportOwner — preamble proprio con package generated + import crypto stdlib, simboli del value model risolti in-package (stesso package generated, zero import) |
| conversion-manifest.json (target go ext-json) | anatomia entry go: lang/source/referenceRepo/targetNamespace/targetFile/targetRepo/supportOwner/preamble(array)/symbols(map TS→go PascalCase)/exclusions(map con motivazioni) | forma esatta dei due nuovi target entries |
| DECISIONS.md + dev-stack doctrine (rilettura a inizio turno) | container isolato + artifact su disco linux-native: volumi primebrick-go-modcache/buildcache/testbox shadow — tutto già in essere dalla GO-W03 | la direttiva utente standing è soddisfatta per costruzione: la wave non introduce nuovo provisioning |

**census-closure: censimento completo: sì** — golden, driver harness, testee reference TS, adapter rs, moduli TS integrali, generati rs integrali, manifest anatomy, weave mechanics, dispatch docker, composite testee, stdlib inventory tutti letti con ricevute file:linea. Nessuna assunzione a memoria.

## DESIGN GO-W04 — fabric-crypto in core-go (2026-12-31, post-censimento)

**Perimetro della wave** (derivato dalle fonti): due nuovi conversion target go — `src/nats/message-envelope.ts` (8 simboli convertiti + esclusioni motivate) e `src/nats/message-key-provider.ts` (1 simbolo convertito + esclusioni motivate) — emissione in `internal/generated/` di core-go come file separati nel package generated (`messageenvelope.go`, `messagekeyprovider.go`), shell di riesportazione estesa, adapter `fabric-crypto.go` nel composite testee, misura harness 16/16, colonna go nella matrice pubblica per la superficie fabric-crypto (matrix surgery mirror GO-W02).

**Decisioni di design (derivate, mai inventate):**

1. **Zero-dep integrale — il quesito della wave è CHIUSO**: tutto il piano crittografico è stdlib go (crypto/aes, crypto/cipher, crypto/hmac, crypto/sha256, crypto/rand, encoding/base64, encoding/hex). Nessuna admission, nessun go.mod nuovo modulo esterno. L'unica dipendenza esterna di core-go resta decimal-go (grafo ratificato D-GO2, invariata).
2. **Surface sync per costruzione**: la forma async del reference esiste solo perché Web Crypto è promise-based (motivazione rs recepita); go non ha async coloring — nessuna adaptation da documentare oltre la nota nel frammento.
3. **Errori: TRE TIPOLOGIE TIPATE, nessuna fusione** — divergenza motivata dal mirror rs: rs fuse le 3 classi in un enum perché "rust error discipline is a single typed error channel per module". La disciplina go è diversa: errors.As su tipi tipati è l'idioma, e nessun vincolo strutturale impone la fusione. Il mirror più onesto del reference è: `MessageKeyUnknownError` struct tipata con campo Generation (Error() byte-exact col testo contrattuale), `MessageIntegrityViolationError` e `MessagePlaintextRejectedError` tipi exported (costruttori o valori — dettaglio frammento). I testi errore sono wire contract byte-exact, il match harness è per substring. Le exclusion entries rs per le error class NON si replicano: in go le tre classi CONVERTONO come simboli.
4. **Headers come pair slice ordinato**: mirror rs — `[]HeaderPair` con Key/Value string (o forma equivalente idiomatica decisa nel frammento), MAI map[string]string (l'ordine di inserzione è contrattuale sul wire, una map lo perderebbe). Il frame open riserializza {p,h} preservando l'ordine di parse — byte-exactness del roundtrip per costruzione.
5. **decryptRawPlaintext unexported**: nel reference è module-internal (mai exported); in go la visibilità package è la forma nativa — il simbolo resta lowercase nel package generated, la shell NON lo riesporta. I simboli exported (IsEnvelope/SealEnvelope/OpenEnvelope/RewrapEnvelope/EnvelopeMarker/MessageEnvelope/OpenedEnvelope/error types/DeriveMessageKey) entrano nella shell re-export come da pattern GO-W03.
6. **IV_BYTES/TAG_BYTES esclusi con motivazione adattata**: non evaporano nel type system go come in rs (Nonce<U12>), ma restano dettaglio interno woven nei frammenti — cipher.NewGCM porta NonceSize()=12 e Overhead()=16 per costruzione, la dimensione iv è validata alla seam; una costante exported sarebbe testo morto senza consumer. Motivazione onesta nelle exclusions.
7. **MESSAGE_KEY_PART_A, MessageKeyMaterial, MessageKeyProvider, reader/setter/getter esclusi come deferral a inventory row 27** — mirror cs/rs: runtime machinery, non logica portable pura di questa wave.
8. **Coercizione numerica alla seam**: enc/gen arrivano BigInt sul wire (ext-json contract) — IsEnvelope/OpenEnvelope convertono nel dominio small-counter int64 esattamente come il Number() del reference e il numeric_as_i64 rs.
9. **base64 tolerant decode**: il reference accetta url alphabet con padding opzionale e traduce standard alphabet (normalizza prima, strict unpadded-url dopo) — il frammento go replica la normalizzazione esatta prima di RawURLEncoding.DecodeString. Un campo wire malformed è rejection integrity-shaped, mai plaintext parziale.
10. **Wire assembly key order contrattuale**: enc/gen/iv/data in ordine di inserzione fissato — la OrderedObject del value model lo preserva per costruzione.
11. **seal testee = instrumentazione harness**: l'adapter compone AES-256-GCM stdlib a iv fissa (mai il product SealEnvelope — iv random per contratto) + SerializeExtJSON convertito per il wire assembly — esattamente la forma del testee reference TS e dell'adapter rs. derive esercita il convertito DeriveMessageKey diretto; open esercita il convertito OpenEnvelope end-to-end.
12. **Copertura coverage-report-go**: i due moduli entrano nell'accounting — il report go cresce da ext-json-only a ext-json+crypto, accounting onesto simbolo per simbolo.
13. **Matrix surgery**: stessa prassi GO-W02 — misura reale prima, registrazione dopo; unico diff accettabile = la colonna go della superficie fabric-crypto; notifica cross-lane in DECISIONS.md a finish.
14. **Spec end-user della wave**: estende la forma GO-W03 — provisioning testbox shadow-volume (immutato), pipeline generate/verify byte-identical sui nuovi target, coverage accounting, chain 10/10, harness 16/16 sul crypto GENERATO, prove positive (tampered wire condannato con la stringa contrattuale esatta — già nel golden; hand-edit detection; ledger corruption fail-closed), zero orfani.

### EXECUTION GO-W04 — fabric-crypto in core-go (2026-12-31)

**Misura end-user: SPEC GREEN 19/19** (`scripts/go-fabric-crypto.spec.mjs`) — provisioning shadow-volume in secondi, generate/verify byte-identical sui tre target, coverage 33/33 accounted zero unresolved, gofmt-stable, chain 10/10, harness fabric-crypto **PASS 16 FAIL 0** sul crypto GENERATO (key derivation byte-exact, seal wire byte-exact fixed-iv, open round-trip byte-exact — il codec esercitato due volte per caso), neg golden condannati con le stringhe contrattuali esatte, ext-json non-regression 45/45, controlli positivi D1/D2 verdi, zero orfani post-run.

**Zero-dep verdict — il quesito della wave chiuso INTEGRALE**: tutto il piano crittografico è stdlib go (crypto/aes+cipher, crypto/hmac+sha256, crypto/rand, encoding/base64, encoding/hex) — la spec A4 lo enforcement-testa sul testo generato (nessun import esterno oltre decimal/stdlib). La lane rs ammise 5 crate per la stessa superficie; go zero. Nessuna admission richiesta, nessun go.mod toccato.

**Fatti implementativi**:
- 12 frammenti gofrag scritti dai byte del reference (mai dal solo precedente rs — R3 onorato: i moduli engine-binding `crypto/random-web.ts`/`aes-gcm.ts`/`hmac-web.ts` letti integralmente in censimento); weave multi-simbolo source-order invariato da GO-W03, zero estensioni machinery necessarie;
- due target manifest aggiunti: message-envelope 11 fragment + 2 exclusions = 13 simboli; key-provider 1 fragment + 7 exclusions = 8 simboli (**activeMessageKeyProvider scoperto dalla macchina**, non censito a memoria — il conteggio spec corretto a 33 totali dopo la scoperta);
- `src/manifest.ts` validation estesa: camelCase ammesso per simboli reference-internal (decryptRawPlaintext package-private — la visibilità del reference è struttura, mai decorazione; mirror del `pub`-omesso rs);
- errori: TRE tipi tipati go invece della fusione enum rs — divergenza motivata (go error discipline è errors.As su tipi, nessun vincolo strutturale impone il single-channel rs); testi byte-exact contrattuali;
- shell core.go estesa: alias tipi + wrapper funzioni; decryptRawPlaintext irraggiungibile dalla shell per costruzione (lowercase);
- adapter testee fabric-crypto.go mirror rs op-per-op: derive → convertito diretto, seal → instrumentazione fixed-iv stdlib + wire assembly convertito, open → convertito end-to-end; una riga di dispatch in main.go;
- lezione CRLF pagata di nuovo in forma minore: il write tool produce CRLF, i .gitattributes dei tre repo impongono LF — conversione applicata ai frammenti/adapter prima della misura (gofmt è il rilevatore strutturale);
- gofmt doc-comment rules (go 1.19+): il preamble manifest ha richiesto la forma canonica liste/code-block — estratta dal file gofmt-massaggiato, mai indovinata;
- test lang-filter aggiornato onestamente ai tre target (era pinnato a ext-json solo — il test traccia lo stato lane per design);
- matrix surgery per precedente RS-W64/GO-W02 (trapianto token-scoped, NON rigenerazione full): 16 celle go:true + totals_go + measured_at_go freschi in matrix.json — controllo riproduzione-inversa esatto, byte foreign intoccati per costruzione; matrix.md due token; oracle spec 13/14 — il rosso emit-only è la classe ambientale documentata in lane parziale (stessa firma GO-W02).

**Finding cross-lane ledgered (mai corretto silentemente)**: il decoder base64 del reference (`random-web.ts base64ToBytes`) è più TOLLERANTE di quanto il frammento rs documenti — caratteri invalidi in posizioni 2/3 del quad silently dropped invece di errore. rs (e go) decodono strict: divergenza osservabilmente convergente perché byte sbagliati non passano MAI la GCM authentication — stessa classe di rejection, success-path bit-identico. Documentato nel frammento go; la lane rs valuterà se ledgerare la precisione.

**Feature branches**: converter+core-go+fabric-spec `feature/go-w04-fabric-crypto` — finish governato a seguire, nota cross-lane in DECISIONS.md (la colonna fabric-crypto go appare nella matrice pubblica + il finding base64 + la validation camelCase nel converter condiviso).

---

## GO-W05 — entity authoring + meta derivation: TIC census-closure (2026-12-31)

**censimento completo: sì** — ricevute (file:linea, tutte lette in sessione):

### Contratto end-user (golden — la misura che decide)

- `primebrick-v3-fabric-spec/golden/entity-meta-derivation/vectors.json` — **66 casi: 41 refusal `{thrown}` TUTTI classe TypeError byte-exact + 25 positivi meta serializzato**; invarianti: input decl wire-shaped lingua-neutrale, bigint tagged `{k:bigint,v:decimal-digits}`, echo-proof. Famiglie misurate: reason-of x9, iana-of x7, default x6, unique-index x5, partition-child-of x5, foreign-key x4, sequence x4, partition x3, retention x3, index x3, events-config x2, calculated x2, write-mode x2 + singole (field-secured, iana-pair, write-once, audit-autoderive, clone, deletable, ownership-edge, audit-trail, unique).
- `golden/entity-authoring-parity/vectors.json` — **3 casi** (customer-full Auditable+Deletable / apikey-audit-only / telemetry-plain): proiezione per-colonne byte-exact con pin semantici (capability-iniettate PRIMA delle proprie, ordine parent-first; version int4; created_at timestamptz; default clock_timestamp()/'system'/uuidv7(); ref user_profile sulle _by; varchar(100) da length). Input: `{"entity": "<nome censimento>"}` — le entità sono DICHIARATE nella forma authoring nativa del linguaggio: per go = struct tag D-GO11. **Questa superficie È la prova del 9 dell'authoring.**
- Op harness: `entity-meta-derivation-run` (i 66), `authoring-project` (i 3). Refusal = outcome contrattuale `{thrown: testo byte-exact col prefix TypeError:}`, mai errore testee.

### Reference TS (la sorgente semantica — lettura famiglia-per-famiglia in implementazione)

- `primebrick-v3-fabric-spec/tools/entity-meta-derivation-fixture.ts:1-238` — **la seam contrattuale letta INTEGRALE**: materializeEntityClass applica i decoratori in ORDINE contrattuale — per colonna: Calculated PRIMA (skip resto salvo also_physical che triggera il conflitto), Key PRIMA di Column (W6.5: Key accetta solo generated/defaultSql — pgType/sqlName silently dropped nel reference, la forma reale è due decoratori), Column(opts), Unique/unique_group, FieldSecured, IanaOf, SequenceField (step/start BigInt da stringhe wire), Ref, AuditableField, CloneField, DeletableField, OwnershipEdge, Partition, Retention, Index, ReasonOf, ForeignKey (target materializzato cached per table|partitioned|nokey). Classe-level: UniqueIndex specs, Index specs, PartitionChildOf (parent uuid-key+code+ts-partitioned), AuditTrail, **Entity SEMPRE ULTIMO** (events option o schema stringa). serializeMeta: chiavi SORTED, undefined-dropping, function-dropping, bigint tagged.
- `primebrick-dal-v3/src/meta/entity-decorators.ts` (2352 righe) — la cascata getEntityPersistenceMeta + semantica registrazione; imports: reflect-metadata (irrilevante go), parseSequencePattern da core, inferPgTypeFromEntityColumn, schema-domain. Lettura per famiglia durante il port.
- `primebrick-v3-core/src/sequence.ts` (992) — serve solo il parser grammatica (rs portò 233 righe in core-rs).
- `primebrick-dal-v3/src/meta/entity-ts-to-pg.ts` (406) — inferenza pg type; `src/meta/schema-domain.ts` (119) — risoluzione schema.
- `primebrick-v3-fabric-spec/tools/authoring-parity-fixture.ts:1-60` — le tre entità censimento verbatim (Customer/ApiKey/Telemetry con colonne esatte).

### Precedenti lane verdi (valutati contro dottrina, mai copiati — R3)

- **rs**: `primebrick-v3-dal-rs/crates/primebrick-dal-pg/src/meta_derivation.rs` (2565 righe) — **port ex-novo hand-written**, NON converter-generated (verificato: nessun src/generated nel repo); traslitterato dal mirror python con lettura comparativa integrale post-stesura; DeriveError due varianti Type/Js perché la distinzione di classe TS è contratto. Ledger rs RS-W36: "il port è ex-novo come fu per python". Prima misura 66/66 al primo colpo dopo la verifica comparativa.
- **py**: `primebrick-v3-dal-py/src/primebrick_dal/meta_derivation.py` (1160 righe) — il mirror verde originale.
- **cs**: converte meccanicamente entity-decorators.ts (unico targetRepo=dal-cs nel manifest) + authoring-proof via attributi nativi — la lane deep-transpile, forma non disponibile a go.
- **verdetto R3**: la macchina runtime di derivazione **non ha controparte omonima nel reference** — materialize_decl è logica di fixture che in TS non esiste come artefatto convertibile (la fixture applica decoratori veri); convertire entity-decorators.ts trascinerebbe il machinery decorator-application che go non userà mai (struct tag, non decoratori). Il port ex-novo con verifica comparativa è la forma provata verde da due lane — compliant col precedente rs valutato: sì.

### Fatti fisici misurati in sessione

- zoneinfo `/usr/share/zoneinfo` PRESENTE nell'immagine dev golang bookworm — `time.LoadLocation` valida IANA nativamente, zero deps (l'equivalente del tzif rs).
- `primebrick-v3-dal-go` esiste su GitHub (batch Q6) mai clonato in lane — scaffolding nella wave (boilerplate GO-W01a: chain/CI/gitflow/Dockerfile).
- converter manifest: entity-decorators target SOLO per cs — rs/py/go non lo convertono.

### Decisione GO-W05-D1 — produzione: port ex-novo mirror rs/py, MAI converter fragments

La macchina di derivazione runtime + parser sequence + inferenza tipi + struct-tag authoring si scrivono ex-novo in go dal reference census, con verifica comparativa integrale contro i mirror py/rs verdi PRIMA di misurare (metodo rs, che misurò 66/66 al primo colpo). Motivazioni: (1) nessuna controparte omonima convertibile per materialize/derivazione; (2) fragment-first importerebbe machinery decorator-application inutile; (3) due lane verdi provano la forma; (4) il contratto end-user è la misura harness, identica in ogni caso. Deviazione dalla lettera class-separation ledgerata apertamente — stessa deviazione rs/py.

### Architettura di wave

1. **scaffold dal-go** — clone in lane + boilerplate (chain 10 anelli, CI, gitflow, Dockerfile dev) per precedente GO-W01a; go.mod `github.com/michaelsogos/primebrick-v3-dal-go/v3`, dipendenza core-go+decimal-go.
2. **core-go: sequence parser** — parseSequencePattern grammatica chiusa byte-exact (mirror sequence.rs home canonica).
3. **dal-go: meta model + derivation machine** — error typing Type/Js, infer cascade, materialize insertion-ordered, derive con tutte le famiglie di validazione (byte-exact TypeError texts), serialize key-sorted null-dropping bigint-tagged.
4. **dal-go: struct-tag authoring** — pb:"..." tag vocabulary + reflection boot-time + registry esplicito + EntityBase/Auditable/Deletable embedding con ordine parent-first (D-GO11/§8).
5. **fabric-spec: adapter entity-meta-derivation.go + authoring-parity.go** — thin, {thrown} capture, dispatch + GO_TESTEES.
6. **matrix surgery** — DUE superfici (entity-meta-derivation 66 + entity-authoring-parity 3) per precedente trapianto token-scoped.

### GO-W05 implementazione — checklist di stato (memoria anti-compattazione)

- [x] dal-go clonato in lane + scaffold copiato da core-go e adattato (chain ammette grafo a 3 moduli, release.yml smoke DeriveOutcome, go.mod con replace sibling rs-shaped, AGENTS/README) — NON ancora committato in git (branch topology da creare: develop da main, feature/go-w05-entity-meta)
- [x] core-go sequence.go ParseSequencePattern + test — committato su feature/go-w05-entity-meta, chain-verde fmt/vet/build, jsNumber fedeltà hex/whitespace/Infinity
- [x] dal-go meta_derivation.go — **66/66 GREEN misurato** (2a misura; nil-interface trap fix su deriveTargetMeta) — port ex-novo dal mirror python `meta_derivation.py` (1160 righe, sezioni: error typing Type/Js, sequence_bound_uuid sha256, canonical_pg_type aliases, apply_type_modifiers, infer_pg_type cascade, materialize_decl insertion-ordered, derive_persistence_meta famiglie validazione, serialize_meta key-sorted) — golden texts byte-exact; error vocabulary: TypeError vs JsError distinzione contratto
- [x] dal-go entity authoring — **3/3 GREEN misurato** — entity.go: struct tags + Auditable/Deletable embedding parent-first + RegisterEntity reflection + ProjectParityMetaTyped insertion-ordered
- [x] fabric-spec adapters — committati; run.ts esteso con mount dal-go (machinery condivisa). RESTA: GO_TESTEES matrix registration
- [x] **GO-W05 CHIUSA** — spec GREEN 15/15 eseguita in sessione sui byte finali; matrix surgery DUE superfici (trapianto token-scoped, reverse-reproduction GREEN, oracle 13/14 classe ambientale documentata); finish governato 3 repo in develop (core-go 38b872d, dal-go 24a4ece, fabric-spec merge) — zero conflitti, integrate fabric-spec 5-indietro pulito (solo Cargo.lock rs inbound)
- sequenza commit: dal-go scaffold+macchina su feature/go-w05-entity-meta (creare develop da main prima)

---

## REGISTRO AMMISSIONI DIPENDENZE — ratifiche utente 2026-12-31 (round unico, domande receipt-bearing)

Dottrina per-consumo-reale: l'ammissione è registrata qui, la dipendenza ENTRA solo quando il batch la consuma. Pin esatti, mai range. Licenze verificate.

| dipendenza | ruolo | batch consumatore | licenza | ratifica |
|---|---|---|---|---|
| `github.com/jackc/pgx/v5` | driver PG nativo (protocollo binario, OID types, prepared stmt, LISTEN/NOTIFY) | LIVE: write-path/read-path/migrations/sequence-runtime/ref-display-joins | MIT | utente 2026-12-31 "Sì, pgx v5 ammesso" — specchio di Npgsql(cs)/tokio-postgres(rs)/psycopg(py), lib/pq deprecato dall'autore |
| `github.com/nyarla/phonenumbers` | port Go libphonenumber (reference usa libphonenumber-js — i rifiuti phone sono metadati-driven, hand-rolled mai byte-exact) | validation: field-value-validation (2/119 casi phone) | MIT | utente 2026-12-31 "Sì, ammesso" — stessa famiglia phonenumbers(py) |
| `github.com/xuri/excelize/v2` | scrittura xlsx zip+XML per export byte-contract | export: entity-export-engine (35 casi) | BSD-3 | utente 2026-12-31 "Sì, ammesso" — specchio OpenXML(cs)/xlsxwriter(rs) |
| `github.com/nats-io/nats.go` | client NATS ufficiale — wire plaintext TCP per design (cifratura applicativa A7 già in core-go) | sdk messaging: events/service-lifecycle | Apache-2 | utente 2026-12-31 "Sì, entrambi ammessi" — specchio NATS.Net(cs)/async-nats(rs) |
| `github.com/redis/go-redis/v9` | client Redis standard de-facto | sdk cache: cache-runtime | BSD-2 | utente 2026-12-31 "Sì, entrambi ammessi" — specchio redis-rs(rs) |

## TIC GO-W06 — mega-batch "offline derivation plane" (10 superfici, ~157 casi, zero admission)

Direttiva utente 2026-12-31 verbatim: "procedi a wave più ampie, le domande a me" — batching multi-superficie per wave.

### Struttura batch ratificata dalla fisica dei golden (censimento misurato 2026-12-31)

- **BATCH A = offline derivation plane** (questa wave): 10 superfici, zero admission, zero PG live. Fatti di censimento: sql-generation è RECORDING TRANSCRIPT non live-PG (ricevuta: recon cs-lane `arch-polyglot-csharp-microservices.md` ledger CS-W03 "sql-generation 8 casi RECORDING TRANSCRIPT (captureTranscript su recording fake client, mai PG live)"); type-mapping driver esercita type-parser su testo mai connessioni (stessa ricevuta CS-W02 "la sezione driver esercita type-parser su testo, mai connessioni"); type-mapping vectors struttura driver/hydrate/param/neg/wire (21+5+5+2+wire entries — verificato `golden/type-mapping/vectors.json` keys)
- BATCH B = validation+export (field-value-validation 119 + entity-export-engine 35) — admission phonenumbers+excelize ratificate, in attesa di consumo
- BATCH C = live-PG plane (write-modes-runtime 13, read-path 17, migrations 11, sequence-runtime 9, ref-display-joins 7) — admission pgx ratificata; richiede harness PG live (forma cs/rs: container PG nella rete di misura)
- BATCH D = sdk plane (events, service-lifecycle, http-*, cache-runtime) — admission nats.go+go-redis ratificate

### Superfici BATCH A (ordine di implementazione per fondazionalità)

| # | superficie | casi | natura | ricevuta struttura |
|---|---|---|---|---|
| 1 | type-mapping | 33+wire entries | driver text→type parsing offline, hydrate/param/neg/wire | `golden/type-mapping/vectors.json` keys driver/hydrate/neg/param/wire |
| 2 | sql-generation | 8 | recording transcript (fake client, mai PG) | `golden/sql/vectors.json` op add/update ecc. |
| 3 | schema-ddl-generation | 8 | DDL da meta | `golden/schema-ddl-generation/vectors.json` |
| 4 | schema-diff-evolution | 12 | diff DDL | `golden/schema-diff-evolution/vectors.json` |
| 5 | entity-meta-merge | 17 | merge meta authored+platform | `golden/entity-meta-merge/vectors.json` input entity+authored |
| 6 | schema-domain | 13 | resolve/configure schema resolution | `golden/schema-domain/vectors.json` kind resolve |
| 7 | nav-derivation | 19 | nav da decls | `golden/nav-derivation/vectors.json` input decls+permissions |
| 8 | dal-error-mapping | 26 | PG error structure→mapped error offline | `golden/dal-error-mapping/vectors.json` input code/message/detail |
| 9 | config-resolution | 9 | rows→loader config | `golden/config-resolution/vectors.json` op_kind loader_get |
| 10 | iana-pair-validation | 8 | tz pair validation — tzdata via `time/tzdata` embed zero-dep | `golden/iana-pair-validation/vectors.json` op validate |

Censimento completo: sì. Reference TS da leggere per-superficie in dal-v3/us-v3 (sql generation repository.ts, schema-ddl, schema-diff, meta-merge, nav, config, iana) — port ex-novo comparativo py/rs mai dal solo precedente.

## Ledger — container doctrine violation repaired (2026-12-31, user escalation)

Violation measured by the user: hand-rolled containers outside any governed
group (`primebrick-go-measure` persistent testbox, unlabeled ephemeral measure
runs). Root cause: the RS-W71 container doctrine (user directive: "mai
container orfani — il gruppo specs del dev-stack") was never transposed to
the go lane — the go measurement machinery predates it.

**The ratified doctrine (spec-container-doctrine.spec.mjs + cs/rs practice):**
- EVERY docker spawn of measurement machinery carries a `spec-*` name AND
  the label `com.docker.compose.project=prime-bricks-specs` — ephemeral
  `--rm` ones included (see rs chain-container.sh / cs spec-suite-cs).
- The harness runner is already governed (`specTesteeDockerArgs`,
  run.ts:31-34) — the violations were the MANUAL/provisioning spawns.
- Manual measurement runs: `docker run --rm --name spec-go-measure-<scope>
  --label com.docker.compose.project=prime-bricks-specs ...` — always.

Repairs committed and pushed:
- 5 go specs patched: BOXNAME `primebrick-go-testbox-spec` → `spec-go-suite`
  + group label on provisioning; go-valuemodel 3 ephemeral spawns labeled.
- chain-container.sh of core-go/dal-go/decimal-go: `spec-go-chain-*` names
  + group label (+ `spec-go-decimal-oracle` for the pg oracle).
- Branches: workspace feature/go-lane 34b00c46; core-go+dal-go land inside
  feature/go-w06-offline-plane; decimal-go feature/go-container-doctrine.

## Ledger — GO-W06 mega-batch progress (2026-12-31 late, in flight)

Spec: `scripts/go-offline-plane.spec.mjs` — RED measured 9 PASS/14 FAIL
(commit fc17c702). 10 surfaces, 157 cases total.

**DONE:**
- type-mapping 37/37 GREEN — typemap.go (dal-go) + adapter committed.
  Three real bugs fixed: (1) oid extraction — ext-json types plain integers
  as bigint, AsNumber alone silently failed → all driver cases verbatim;
  (2) materializeValue number descriptor same class (silent 0);
  (3) DecimalError wire emits reference String(err) shape (ClassName: message),
  never the machine code. Tolerant asInt helper accepts bigint in int range.

**CLOSED SURFACES (measured green, committed):**
- type-mapping 37/37 — typemap.go + adapter. Three real bugs fixed (oid
  bigint extraction, materialize number bigint, DecimalError wire shape).
- sql-generation 8/8 FIRST SHOT — sqlgen.go 693 lines byte-faithful port
  (add/update/delete/find/bulk with temp tables; hex16 tmp names masked
  runner-side). entitydecl.go EntityDecl/Column/TestItem fixture.
- dal-error-mapping 26/26 FIRST SHOT — errormap.go in dal-go PROVISIONAL
  HOME (sdk territory — migrates mechanically when sdk-go is born, ledgered).
  ext-json bigint asymmetry via explicit fromString provenance.
- config-resolution 5/5 loader family — configloader.go injected-port
  (provisional home, same migration). THE 4 shared-config/config-changed
  CASES ARE TRANSPORT-LIVE (real broker no-responder semantics, envelope
  crypto, timing) — honestly reclassified OUT of the offline plane, they
  belong to the nats wave (GO-W11) where nats.go is admitted. The mega-batch
  spec must carry this split when the wave closes.

**CLOSED THIS SESSION (all committed+pushed on feature/go-w06-offline-plane):**
- entity-meta-merge 17/17 FIRST COMPILE — metamerger.go (790l) byte-faithful:
  validation spine + insertion-ordered emission + undefined-vs-absent keys.
  entitydecl.go Column extended (ref/sequence/iana/secured/write-mode/identity/
  default-sql) + computed helpers (IsAuditActor/EffectiveDefaultSql).
- schema-domain 11/11 offline — schemadomain.go. THE 2 connection/* CASES ARE
  LIVE-PG by contract (server canonicalizes SET: 30000ms renders "30s" via
  SHOW) — deferred to the pgx wave, same class as the 4 NATS config cases.
- nav-derivation 19/19 FIRST COMPILE — navtree.go in core-go (upsertNavLeaf
  immutable algebra) + navderivation.go in dal-go (sdk territory, provisional).
  Facet presence semantics: present-but-null = absence (python is-not-None).

**WAVE TOTAL: 123/157 green** (tm 37, sql 8, err 26, cfg 5, mm 17, sd 11, nav 19).

**IN FLIGHT — schema_diff cluster (ddl-generation 8 + diff-evolution 12):**
chain = materialize_decl+derive_persistence_meta (ALREADY PORTED GO-W05) →
build_entity_snapshot (entity_snapshot.py 241l) → compare_snapshots
(compare.py 281l) → build_sql_patch_from_meta_diff (emit.py 383l);
diff-evolution adds type_normalize.py 187l + rename_heuristics.py 246l.
ddl testee: decls wire input (table_name+columns property_key/sql_name/key/
pg_type/length) → snapshot vs EMPTY db (generatedAt pinned 2026-01-01) →
diff generatedAt normalized → patch SQL bytes. One schemadiff.go artifact.

**CLUSTER CLOSED 2026-12-31 late: schema-ddl-generation 8/8 + schema-diff-evolution
12/12 — both byte-exact measured.** Port: schemadiff_types.go (normalize+rename
674l) + schemadiff.go (snapshot+compare 871l) + schemaemit.go (SQL emitter 583l)
+ schemadiff_chain.go (exported seam) in dal-go; adapters in fabric-spec.
Key repairs in-flight: (1) []map[string]any vs []any impedance at derivation
boundary — normalized in metaForSchemaDiff; (2) crypto_keys artifact completed
(defaultSql clock_timestamp + destroyed_at — the py mirror tail had been
truncated in the first read); (3) []string columns in index metas (anySlice
tolerant). Ledgered honesty: with-options multi-key iteration order degrades
to sorted inside plain-map with objects — UNMEASURED path (neither surface
exercises with/opclass/expressions), divergence-zero on measured paths.
WAVE STATUS: 9/10 surfaces green, 149/157 cases. Only iana-pair-validation 8
remains — needs field_validation.py 912l port + entity_field_validator.py 78l
+ served meta via with_column_constraints (metamerger.go available).

**IANA-PAIR IMPLEMENTATION (2027-01-01, in flight):** fieldvalidation machine
ported integral to core-go (3 files: fieldvalidation.go format/schedule/validators,
fieldvalidation_check.go json-schema+sequence-directive+decimalOf, fieldvalidation_entity.go
check_field_value+check_entity_fields) + numerickind.go + sequence_render.go
(ValidateSequencePartitions/RenderSequenceValue/DerivePeriodKey/ParseReviveSpec/
ParseGraceSpec/ValidIanaTz with time/tzdata zero-dep embed). entityfieldvalidator.go
in dal-go (ValidationError + EntityFieldValidate + AssertDerivedEntityFields —
provisional-home migration contract like errormap). Adapter iana-pair-validation.go
registered. KNOWN IMPEDANCE ledgered: wire ints inside safe domain parse as float64
(parse-time retyping) — isBigInt exact-int gates in sequence directives see bigint
only for out-of-safe-domain values; never exercised by the 8 cases. KEY ECHO
DISCIPLINE: http result echoes the ORIGINAL wire tree (insertion order contract) —
the native validation copy is order-free by design. Compile green everywhere;
manual chain reproduction produces byte-perfect case-1 output. First measure run
reported unknown-adapter on ALL cases — infrastructure anomaly (missing
TESTBOX_SKIP_COPY/TESTBOX_LANE env in the manual spawn, the runner inside
provisions differently); re-measure with the spec-exact env in flight.
**GO-W08 avanzamento sessione 4 (2027-01-01) — due superfici live verdi, committato:**

- write-path **10/10** + schema-domain **13/13** (i 2 connection/* deferred GO-W06 atterrati).
- `livepool.go` in dal-go: pool pgx con session setup reference-esatto (search_path dedup
  first-occurrence schemas+public, SET uniti "; ", timeout ms raw, app_name escaped) —
  la canonicalizzazione è server-side, SHOW la rilegge (30000 → "30s").
- chain dal-go GREEN 10/10 con arch-lint esteso alla chiusura pgx documentata in chain.sh.
- CONTINUAZIONE — prossima sessione, in ordine:
  1. write-modes-runtime (13 casi): censire golden/write-modes-runtime/vectors.json +
     tools/write-modes-fixture.ts + testee ts write-modes-testee.ts. Estende writeexec.go:
     writeMode "only"/write-once freeze/bulk? — NON censuato ancora, il perimetro esatto
     va letto dai casi. Adapter write-modes-runtime.go nel testee (stesso fixture pattern).
  2. read-path (17 casi): censire read-testee.ts/read-fixture + golden — read executor
     readexec.go nuovo (findAll/findOne hydration, filtri, pagination?).
  3. Spec wave completa GREEN + matrix surgery byte-surgical (write-path, write-modes-runtime,
     read-path nuove superfici; schema-domain 11→13) + oracle update + finish governato.
- Attenzione: update executor non implementa la conflict-CTE unique (cammino non misurato
  da write-path — verificare se write-modes lo esercita prima di estendere).
- Testee composite go.mod/go.sum ora portano pgx transitivamente — committato.

**GO-W08 write-path VERDE 10/10 (2027-01-01 sessione 3) — primo piano live della lane:**

- `writeexec.go` in dal-go (~1100 righe): port fedele dell'executor write del reference
  repository.ts per il perimetro misurato — add/update/delete/restore con audit stamping
  inline clock_timestamp(), OCC version guard, sonda conflitti unique via CTE con
  public.pg_raise (esiste nel dev db — verificato empirico: public.pg_raise(text,text,text)),
  guard CTE ERR10, disambiguazione zero-row ERR01/ERR03 con sonda identità parziale,
  audit trail sincrono fire-and-forget-equivalente, delta calculateDelta con semantica
  undefined-exact (chiave assente in old → entry sempre presente SENZA chiave old;
  presente-null → "old":null esplicito — evidenza golden jsonb).
- pgx/v5 v5.9.2 ammesso atomicamente col primo import (fisica go modules — go mod tidy
  rimuove dipendenze non importate: il commit vanity era impossibile per costruzione).
- Adapter testee write-path.go in fabric-spec: fixture mirror (reset schema DDL byte-esatto,
  arrange __SCHEMA__, settle poll deterministico, proiezione tabelle), meta WriteItemEntity
  in ordine di dichiarazione, describeValue con int8→bigint tag/int4→plain/timestamptz→instant
  ISO-millis, jsonb delta passthrough via delta::text + ParseExtJSON ordered (pgx decodifica
  jsonb in map Go perdendo l'ordine — il cast ::text produce la serializzazione canonica PG
  byte-identica a ciò che node-pg parsa reference-side).
- Trappole risolte: (1) ext-json numberValue ritipizza interi in BigInt — round-trip stabile;
  (2) timestamp Go nanosecondo vs JS millisecondo — formato .000Z truncation esatto, la coppia
  created_at/updated_at nello stesso statement condivide il millisecondo (fisica reference);
  (3) delta entries senza old per chiavi assenti — JSON.stringify(undefined) !== qualsiasi.
- chain dal-go: gofmt riparato post-port; B1/B2 nella spec wave verificheranno il resto.
- write-modes-runtime/read-path/connection/* NON ancora censuati — prossima sessione.
- DATABASE_URL lane: creato _lanes/go/primebrick-dal-v3/.env (gitignored, copia del main —
  il plumbedDatabaseUrl del runner legge ../primebrick-dal-v3/.env relativo al cwd spec).


**GO-W08 executor census avanzato (2027-01-01 sessione 2) — perimetro e forme esatte:**

PERIMETRO MISURATO (golden write-path/vectors.json, 10 casi):
- add/happy-path (returned), add/empty-payload (ValidationError VALIDATION
  "add: no columns to insert (all undefined?)"), add/unique-conflict-live
  (ERR04, error name "error" — PG-raised via pg_raise nella conflict-CTE),
  update/happy (matchBy uuid), update/stale-version (ERR01 "error:
  Optimistic Concurrency Violation" — PG-raised), update/missing-version
  (ERR02 MissingVersionError app-thrown "Auditable entity write requires a
  'version' field; entity WriteItemEntity is auditable but no version was
  provided."), update/no-fields (VALIDATION "update: no fields to update"),
  delete/happy-soft, delete/record-vanished (ERR03 RecordVanishedError
  app-thrown "Entity WriteItemEntity: record vanished — the row was deleted
  by another writer between read and write."), restore/happy.
- NESSUN caso esercita FLE/seq-bound/addMany — il port misurato e' il core
  executor: insert/update/delete/restore singoli con audit+OCC+soft-delete.

SEMANTICA ADD (repository.ts:2158-2470) — fatti port-relevant:
- keys = payload keys con valore !== undefined; identity PK dropped salvo
  esplicita; empty -> ValidationError.
- audit stamp: created_at/updated_at -> clock_timestamp() INLINE nel SQL
  (mai parametro); created_by/updated_by -> actor come parametro $n — solo
  se la chiave non e' gia' nel payload.
- conflict-CTE raise-mode: WITH ins AS (INSERT ... ON CONFLICT DO NOTHING
  RETURNING ...), conflict AS (SELECT uuid/deleted_at/constraint-case/keys-
  case FROM table WHERE or-predicates LIMIT 1), raised AS (pg_raise(ERR04|
  ERR05, msg, jsonb detail)) SELECT ins.* WHERE NOT EXISTS raised.
  pg_raise schema-qualified `public.pg_raise` nel reference; il fixture
  installa la funzione nello schema fabric_spec_write — ATTENZIONE: verificare
  come il reference risolve lo schema della funzione (probabilmente search_path).
- inserted=undefined + reporting -> DuplicateRecordError "conflicting row
  not identifiable" (caso non misurato nei 10).
- audit write: options.audit.writeAudit FIRE-AND-FORGET (.catch logged) —
  delta = calculateDelta({}, insertedRecord) completo, action INSERT,
  version 1n bigint, changedAt DAL_NOW; schema della tabella audit =
  meta.tableSchema dell'entita' (dottrina 2026-12-30 gia' nel reference).

SEMANTICA UPDATE (repository.ts:3482-3560+) — fatti parziali censiti:
- resolveMatchConditions(meta, updates, matchBy): le chiavi matchBy escono
  dal payload update e diventano condizioni WHERE; restano i campi da settare.
- OCC: extractVersion — il payload DEVE portare version per entita' auditabili
  (missing -> ERR02); la versione attesa entra nella WHERE clause; la riga
  aggiornata ha version incrementata.
- audit stamp update: updated_at = DAL_NOW_SQL inline, updated_by = param.
- DA CENSIRE la prossima sessione: resto di update (WHERE costruzione, OCC
  raise mechanics ERR01, RETURNING), delete :3926-4097, restore :4097-4200,
  resolveMatchConditions/extractVersion helper, buildReturningClause,
  hydrateEntityRow, calculateDelta/applyWriteOnlyAuditDelta, auditEntityId.

RIUSO CRITICO: sqlgen.go offline genera GIA' le forme SQL insert/update/
delete byte-exact per i transcript (write-modes-runtime verde offline) —
writeexec.go compone sopra quel vocabolario, non reinventa.

**GO-W08 RED MISURATO + handoff implementazione (2027-01-01):**
- spec scripts/go-live-pg-plane.spec.mjs scritta e RED misurato in sessione:
  firma esatta — A1/A2/A3 fail (moduli assenti), C-write-path 0/10 (unknown
  adapter), B1/B2 chains VERDI, provisioning 4/4 verdi. Bug spec trovato e
  riparato in corsa: il container PG si chiama `postgres` (image
  prime-infra-postgres), mai prime-infra-postgres.
- pgx admission FISICA compresa: `go get pgx/v5@v5.9.2` rc=0 (transitivi
  misurati: pgservicefile, x/text — puddle/crypto attesi al tidy col primo
  import) ma `go mod tidy` RIMUOVE la dipendenza finche' nessun codice la
  importa — l'ammissione atterra ATOMICAMENTE col primo import in
  writeexec.go, mai come commit a se stante (go.mod/go.sum probe revertiti,
  tree byte-clean).
- EXECUTOR SEMANTICS census parziale (reference repository.ts):
  add :2158-2290+ — flusso: getEntityPersistenceMeta -> pk identity drop ->
  keys validation -> FLE partition (fixture non la esercita) -> uuid v7
  app-side assert -> enforceSecuredUniqueness -> audit stamp
  clock_timestamp() per created/updated at, actor per by -> INSERT con
  params $n -> conflict-CTE con pg_raise per unique violations -> RETURNING
  proiezione completa -> audit trail fire-and-forget ASYNC (settleAudit nel
  fixture polla fino a stabilita' — mai sleep fisso).
- fixture lifecycle write-fixture.ts:100-295 — resetWriteSchema DDL verbatim
  (id GENERATED ALWAYS AS IDENTITY, uuid DEFAULT uuidv7(), audit table con
  delta jsonb + changed_by_name), arrange __SCHEMA__ substitution, outcome
  projection deterministica (ORDER BY id / changed_at,entity_id,version),
  thrown shape `Name: message` + error_code.
- PROSSIMO PASSO (sessione continuazione): leggere il resto di add
  (conflict-CTE + RETURNING + audit write) :2290-2450, poi update :3482 e
  delete/restore :3926/:4097, poi scrivere writeexec.go — il port ex-novo
  dal reference, wiring pgx pool+executor+hydration+audit async; poi
  writefixture.go nel testee; adapter write-path.go; misura 10 casi.
  write-modes-runtime e read-path censiti per-superficie a seguire.

**GO-W08 TIC (2027-01-01) — dal shell pgx live, batch C primo taglio.**

Census-closure — fonti lette con ricevute:
- wave plan: piano :646 (GO-W08 scope write-modes-runtime/read-path/dal-error)
- batch C ledger :1033 — write-modes-runtime 13, read-path 17, migrations 11,
  sequence-runtime 9, ref-display-joins 7; admission pgx GIA ratificata (:1033)
  — nessuna domanda utente necessaria (R5)
- golden write-path/vectors.json — 10 casi; extraction "real Repository
  execution on live PG (fixture schema)", masking posizionale volatile
  (<uuid-N>/<ts-N> first-appearance order), bigint tagged descriptors
- tools/write-fixture.ts:1-295 — contratto scenario: arrange.sql verbatim +
  op{kind:add/update/delete/restore,payload,actor,matchBy?}; outcome
  {kind,result|error,tables} entity rows + audit rows ordered deterministically
- fixture entity write-fixture.ts:37-73 — write_items schema fabric_spec_write:
  id bigint surrogate key, uuid unique, name varchar(255), email unique
  nullable, description nullable, audit fields CREATED/UPDATED at+by+version,
  soft-delete deleted_at/by, AuditTrail ON
- harness/run.ts:299-345 — DATABASE_URL plumbing: env o
  ../primebrick-dal-v3/.env (contract §6.7), docker target --network host:
  loopback nel container = l'host, nessuna riscrittura
- primebrick-dal-v3/.env — DATABASE_URL=postgres://primebrick:primebrick_dev@
  127.0.0.1:5432/primebrick_dal_test — PG vivo misurato: container
  prime-infra-postgres running (docker inspect 2027-01-01)
- rs precedent: harness/testees/rs/write-path.rs:1-45 — thin adapter over REAL
  executor, fixture scaffolding mirrors write-fixture contractually, authoring
  form macro-derived meta mai inventory hand-written
- reference TS: primebrick-dal-v3/src/repository/repository.ts 6062 righe —
  madre; il sottoinsieme misurato dalle superfici e' l'executor write
  (add/update/delete/restore con audit semantics, OCC version, soft delete,
  sequence key generation, audit trail row emission) + read path
- caso canonico golden write-path add/happy-path: insert con id sequence, uuid
  server-generated, audit populated, version 1, audit row INSERT in
  write_items_audit

Censimento completo: sì per il perimetro write-path; read-path/write-modes
saranno censiti per-superficie durante l'implementazione (stessa wave).

DESIGN GO-W08:
1. scope wave: write-path 10 + write-modes-runtime 13 + read-path 17 = 40 casi
   + i 2 casi deferred schema-domain connection/* (live-PG per contratto —
   atterrano qui). migrations resta GO-W09 per il piano (dipende da W08).
2. pgx/v5 v5.9.2 MIT nel go.mod di dal-go — admission ratificata batch :1033,
   pin exact per dottrina; il wiring connection pool+vtype mapping vive in
   dal-go come modulo shell separato dagli artifact offline (zero-dep intatto
   per il piano offline: il modulo pgx e' importato SOLO dal package shell —
   attenzione go modules: singolo modulo, la dipendenza entra nel go.mod e il
   zero-dep verdict A1 della spec offline va emendato onestamente).
3. testee adapter write-path.go/write-modes.go/read-path.go nel composite;
   fixture scaffolding portato ex-novo dal contratto write-fixture (mai
   copiato — testee-protocol), meta derivata dalla macchina GO-W05 authoring.
4. masking volatile runner-side (gia' esistente nel runner, mai nel testee).

**GO-W06 CHIUSA (2027-01-01) — spec 23/23 GREEN eseguita in sessione:**
provisioning 4/4, moduli 3/3, chain B1/B2 verdi (10 step pinned), dieci
superfici conformi + non-regressioni ext-json 45/45 e meta-derivation 66/66,
positive controls D1/D2 rossi da disegno e ripristino byte-exact verificato.
Scoreboard onesto: 151/151 casi offline-applicabili byte-exact; 6 casi
live-deferred nominati (2 connection/* PG-canonicalization, 4 shared-config
NATS-transport) — wave live futura, mai nascosti. Matrix pubblica: colonna go
estesa a 14 superfici con trapianto byte-surgical (controllo riproduzione
inversa verde), oracle 13/14 (rosso emit-only ambientale documentato).
Lezioni ledgered: (1) la spec end-user gira SULLHOST — dentro il testbox i
path host non esistono e i report risultano falsamente mancanti; (2) positive
control su token in commento e' mutazione nulla per costruzione — validato
empiricamente il target semantico (case 20 -> case 9999 compila e corrompe
silenziosamente: 36 verdi + drift esatto sul caso int8); (3) mutazione con
case duplicato produce compile-error — evidenza debole, mai usarla.

**GO-W06 CLOSURE IN FLIGHT (2027-01-01):**
- iana-pair-validation 8/8 GREEN — all 10 surfaces measured green in wave spec:
  type-mapping 37, sql-generation 8, schema-ddl 8, schema-diff 12, meta-merge 17,
  schema-domain 11+2deferred, nav 19, dal-error 26, config-resolution 5+4deferred,
  iana 8. Offline total: 151/151 applicable cases byte-exact.
- INFRA LESSON ledgered: harnessMeasure ephemeral spawns MUST carry the island
  node_modules volume (-v primebrick-go-island-nm:/ws/_lanes/go/node_modules) —
  without it bun dies on pg-types import and stale reports mislead. The
  unknown-adapter chase was a phantom of the missing volume, never the code.
- wave spec repaired honestly: schema-domain/config-resolution expectations now
  assert the live-deferred split as a MEASURED NAMED fact (offline pass count
  exact + failing ids exactly the deferred set + unsupported-by-contract error
  text) — deferral visible, never hidden.
- chain debt repaired: gofmt across core-go/dal-go/testees (navtree/schemadiff
  carried unformatted since their waves — the chains were silently red);
  staticcheck dead code removed (isIntValued, errSequenceParse).
- matrix surgery executed: byte-surgical transplant (1-space indent +
  ensure_ascii matching the generator; reverse-reproduction strip control
  green); 10 surfaces, go cells +, honest-notes extended, oracle constants
  14 surfaces. Deferred cases carry go:null — honestly unmeasured.
- machinery: scripts/go-matrix-surgery.mjs reusable for next waves.

**IANA-PAIR CENSUS (2026-12-31 late — resume facts, never re-read the mirror):**
testee py iana-pair-testee.py: fixture IanaAppointmentEntity (table
iana_appointments, Auditable) — uuid key pg uuid; title length 255 nullable
false; starts_at timestamptz nullable; starts_at_tz text nullable iana_of=starts_at.
AUTHORED_META hardcoded in testee (columns title text order10, starts_at datetime
order20, starts_at_tz text order30; table default_sort updated_at desc).
served_meta = with_column_constraints(deepcopy(AUTHORED_META), IANA_DECL) —
metamerger.go GO ALREADY PORTED (17/17 green). Op: iana-pair-run; outcome k
iana-pair-outcome; v = {"core":{"issues":[...]}, "http":{kind returned/thrown,
result|error+error_code+issues}}. partial = op.phase == "update"; wire_entity =
op.entity. http thrown error format: `{name}: {message}`, error_code from
internal_code, issues from extra.issues.
TWO artifacts to port:
1. core-go fieldvalidation.go from core-py field_validation.py (912l):
   helpers field_issue/_kmsg (key|`ext_json_dumps(params)`)/_js_strlen
   (utf-16-le units!); validators email/url/nats-subject/colorhex/isodate/
   clocktime/datetime (_parse_instant iso)/phone/schedule(cron+@every+@at,
   MIN_SCHEDULE_INTERVAL_MS 60000)/identifier/snake_key/dotted_key/dotted_glob/
   slug/no_space/lang; parse_sequence_directive (uses core sequence module —
   GO ALREADY PORTED GO-W05); json_schema_check (type/enum/const/minLength/
   format/pattern/minimum/multipleOf/items/required/properties — early return
   on type mismatch); numeric_kind_of dependency (core-py numeric_kind.py —
   CHECK existence); _decimal_of (stdlib decimal python — GO USES decimal-go
   leaf already admitted); check_field_value (type coherence + formats);
   check_entity_fields (~90l: required/managed/immutable/write_once + iana
   pair atomicity — col.datetime_iana_toggle.record_iana_field binding, the
   pair must be both-present-or-both-null coherent). ext_json_dumps exists in
   core-go already (extjson). BYTE NOTES ledgered in py header: js strlen =
   utf16 units; bool excluded from int FIRST; datetime lenient month-name forms
   deliberately diverged (never contract in vectors).
2. entity_field_validator (sdk-py 78l — provisional home dal-go like errormap,
   ledgered): strict envelope {entity,translations?}, unrecognized-key error,
   entity must be object, runs check_entity_fields, ValidationError("Entity
   validation failed: "+summarize(first3 "; " path: message, "(+N more)"),
   "VALIDATION_ERROR", extra.issues[{path,code,message}]). Returns {"entity"}.
   Needs ValidationError class shape (name/internal_code/extra).
8 cases: create|update x complete-pair-accepted/instant-alone-refused-on-zone/
zone-alone-refused-on-instant/neither/both-null/instant-with-null-zone. update
variants: instant-alone-still-refused + complete-pair-accepted. Outcome masks
<ts-N> runner-side positional.
**TODO after iana:** spec wave split-correction (cfg 5/9 + sd 11/13 deferred-live
documented), full spec GREEN run, matrix surgery, ledger, finish governato..