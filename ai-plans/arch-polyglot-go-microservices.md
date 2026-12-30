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

## Status: 🟠 TIC COMPLETA — piano draft scritto, in attesa di decisioni utente (§12) e PROCEED. Plan date: 2026-12-28

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| T1 | Censimento documentale canonico (root/fabric-spec/harness/dev-stack/converter/decimal) | ✅ done | 2026-12-28 | §2.1 |
| T2 | Censimento empirico toolchain+supply chain (vet/staticcheck/gosec/govulncheck/licenses/SBOM/race) | ✅ done | 2026-12-28 | §2.2, §6 |
| T3 | Censimento runtime (pgx/NATS/Redis/HTTP/x/text/ftoa/phonenumbers/cache concorrente) | ✅ done | 2026-12-28 | §2.2, §7-§10 |
| T4 | Piano dettagliato Go scritto con census-closure, decisioni D-GO, wave W01..Wn | ✅ done | 2026-12-28 | questo file |
| T5 | Decisioni utente raccolte (§12 — decimal, authoring, dipendenze, volumi ereditati, watch, repo) | ⏳ not done | — | BLOCCANTE per TOC |
| T6 | GO-W00: creazione repo (utente), toolchain pin, chain, gitflow, boilerplate | ⏳ not done | — | dopo T5 + PROCEED |
| T7..Tn | Wave GO-W01..GO-Wn dependency-ordered | ⏳ not done | — | §11 |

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

### 2.5 Stato ereditato non governato — inventario e trattamento

| oggetto | stato | trattamento proposto (decisione utente §12-Q5) |
|---|---|---|
| `temp/go-lane-census/` | probe workspace TIC con go.mod, sonde, `.toolbin` (cyclonedx-gomod, go-licenses, govulncheck), hostexec | eliminare dopo harvest ricevute — i test definitivi vivranno nei repo governati, mai in temp |
| volume `primebrick-go-mod-cache` | cache moduli Go condivisa delle sonde | eliminare e ricreare dal profilo dev-stack governato, oppure assorbire rinominando nel nome governato |
| volume `primebrick-go-build-cache` | cache build Go condivisa delle sonde | idem |
| `temp/go-lane-census-run.py` | launcher sonde | eliminare — temp files si puliscono a fine sessione |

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
| `primebrick-decimal-go` | `github.com/primebrick/primebrick-decimal-go` | port del contratto `@primebrick/decimal` — leaf standalone. Go ha `math/big` in stdlib: l'implementazione interna è una candidata seria (§12-Q1) | utente |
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

Naming moduli: path `github.com/primebrick/<repo>` — la pubblicazione su pkg.go.dev resta subordinata a matrix+pilota, esattamente come crates.io per Rust e NuGet per C#. Nessuna reservation preventiva.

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
- **watch/restart**: Go non ha un watcher nativo nella toolchain (a differenza di `dotnet watch` e `cargo watch` installabile). Candidati misurabili: `air` (cosmtrek/air, il più diffuso), `reflex`, oppure un wrapper `dev-watch.mjs` stile TS che spawna/restarta `go run`. La scelta è decisione utente §12-Q4 perché determina la DX quotidiana; il vincolo non negoziabile: polling o delay-based, perché inotify **non propaga attraverso virtiofs** (lezione rs-lane già ledgered in dev-stack-uat.mjs commento cs);
- **race detector in dev**: il boot dev usa `go run -race` (cgo presente nella dev image) — le data race nei brick si intercettano in dev, non in produzione;
- `NODE_ENV`/equivalente binding contract: stessa lezione RS-W47 — il server HTTP del brick deve bindare l'interfaccia raggiungibile nella fabric, non loopback. In Go nessuna variabile magica: il boilerplate codifica il bind corretto e uno spec lo verifica.

### D-GO6 — Ext-JSON: codec custom scritto a mano, `encoding/json` escluso dal wire path per costruzione

Evidenza TIC: `encoding/json` viola il contratto su almeno quattro punti misurati — duplicate key accettate a qualsiasi profondità (contratto: reject), interi materializzati in float64 con perdita di precisione oltre 2^53 (contratto: bigint exact arbitrary precision), ordine chiavi non preservato (Go map iteration è randomizzata; contratto: ordine wire significativo), escaping HTML default di `<`, `>`, `&` nell'encoder (contratto: emissione diretta non-ASCII/UTF-8). Come serde è stato escluso in Rust (D-RS10), `encoding/json` è escluso dal wire path Primebrick per costruzione — può vivere solo per payload interni non-contrattuali, mai per ext-json.

Design del codec (pre-TIC sketch, il dettaglio appartiene alla wave GO-W02):

- **parser**: lexer hand-written su `[]byte`, strict RFC8259 + regole §3-§4 del spec: reject trailing commas, reject malformed, reject duplicate keys a ogni profondità con errore `ext-json: duplicate key "<k>" @<offset>` — il testo dopo il marker è contrattuale (golden-format.md:108-112);
- **value model**: Go non ha union types — si usa un'interfaccia chiusa o un struct con kind tag (equivalente dell'enum chiuso `Value` di D-RS8). Interi wire → `*big.Int` (stdlib — a differenza di Rust niente dipendenza esterna per bigint); float → `float64`; oggetti → ordered map implementation (slice di coppie chiave-valore, mai `map[string]` per il path ordinato);
- **RFC7807 exception**: dentro oggetto con `type`/`title`/`detail` stringhe, `status` intero resta number; altrove interi → bigint (spec §7);
- **serializer**: compact default, ordine chiavi preservato, escaping minimo richiesto da JSON, non-ASCII diretto;
- **float formatting — il problema vero**: `strconv.FormatFloat` diverge da JavaScript su casi contrattuali misurati: `1e20` → `1e+20` invece di `100000000000000000000`, `1e-6` → `1e-06` invece di `0.000001`, `-0` → `-0` invece di `0`. Il candidato `github.com/nukilabs/ftoa` v1.0.0 (MIT, verificato) matcha JS-shortest sui casi hard campionati. **Non è ammesso**: prima serve la verifica sull'intero corpus golden float della superficie ext-json, poi l'ammissione utente. Alternativa: implementazione interna delle regole JS Number→String (soglie esponente a 1e21/-1e-6, shortest-round-trip via Ryu/Grisu — nota: Go stdlib ha già shortest in strconv, il problema è solo la *scelta della forma*, quindi un layer di policy sopra strconv è una terza via percorribile senza dipendenze). Questa analisi comparativa completa è la prima micro-task della wave GO-W02 — è l'unico punto del piano dove TIC ha prodotto opzioni misurate ma non una chiusura, perché la chiusura richiede il corpus golden completo che è eseguibile solo con un testee minimo.

### D-GO7 — Decimal: contratto esatto `v × 10^-scale`, tre opzioni misurate, decisione utente

Il contratto è fisso (`primebrick-decimal/AGENTS.md`): rappresentazione esatta base-10 `v × 10^-scale` (Java BigDecimal), parità PostgreSQL inclusa divisione con scala ≥16 cifre significative, rounding default HALF_UP = `round()` PG, NaN/Infinity rejected, wire `"12.34d"` self-describing, `toPG` plain string, mai JSON number.

Opzioni implementative (tutte con licenza verificata §2.3):

1. **interna su `math/big`** — zero dipendenze, controllo totale delle regole PG-parity, costo: implementare divisione/rounding/scale rules e testarle contro PG live (la battle-test matrix esiste già in TS come blueprints di casi);
2. **`shopspring/decimal` v1.6.0 (MIT)** — il più diffuso in Go, API ricca, ma: divisione con `DivisionPrecision` globale non PG-parity out-of-the-box, rounding HALF_UP disponibile, internals int64+int32 che potrebbero non coprire la precisione arbitraria del contratto;
3. **`cockroachdb/apd/v3` v3.2.3 (Apache-2.0)** — arbitrary precision reale, contesti espliciti, più vicino semanticamente a BigDecimal, ma API più complessa e orientata a contesti di precisione fissi.

La raccomandazione tecnica del TIC è l'opzione 1 (interna su math/big): Go è l'unico linguaggio della costellazione dove bigint è stdlib, la logica decimal Primebrick è interamente pura (candidata T1/T2 del converter dal TS) e ogni dipendenza in meno è supply-chain purity guadagnata. Ma è decisione utente (§12-Q1) perché determina la prima wave esecutiva.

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

| candidato | pin | licenza | slice d'uso | status |
|---|---|---|---|---|
| `github.com/shopspring/decimal` | v1.6.0 | MIT | decimal (alternativa Q1) | ⏳ candidato — subordinato a Q1 |
| `github.com/cockroachdb/apd/v3` | v3.2.3 | Apache-2.0 | decimal (alternativa Q1) | ⏳ candidato — subordinato a Q1 |
| `github.com/nukilabs/ftoa` | v1.0.0 | MIT | ext-json float formatting | ⏳ candidato — subordinato a verifica corpus golden completo + Q3 |
| `github.com/jackc/pgx/v5` | v5.9.2 | MIT | DAL shell | ⏳ candidato — Q2 |
| `github.com/nats-io/nats.go` | v1.56.0 | Apache-2.0 | messaging shell | ⏳ candidato — Q2 |
| `github.com/redis/go-redis/v9` | v9.24.1 | BSD-2-Clause | cache shell | ⏳ candidato — Q2 |
| `github.com/xuri/excelize/v2` | v2.11.1 | BSD-3-Clause | export xlsx | ⏳ candidato — Q2 (richiede Go ≥1.26 ✓) |
| `github.com/mailgun/raymond/v2` | v2.0.48 | MIT | export HTML templating | ⏳ candidato — alternativa: composizione interna, wave export decide con corpus |
| `github.com/nyaruka/phonenumbers` | v1.8.1 | MIT | field validation phone | ⏳ candidato — Q2 |
| `golang.org/x/text` | v0.36.0 | BSD-3-Clause | number/percent locale formatting | ⏳ candidato — MAI per valute (divergenza misurata) |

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
| GO-W00 | repos creati dall'utente, toolchain pin digest, chain skeleton verde su hello-world, gitflow, hooks, boilerplate dev image | chain verde + `dev-stack doctor` pulito | T5+Q utente |
| GO-W01 | decimal leaf — implementazione opzione Q1, battle-test matrix portata da TS, PG parity live | test decimal verdi + PG live | GO-W00, Q1 |
| GO-W02 | ext-json codec custom — parser/serializer/float policy; primo testee harness Go; float-corpus arbitration (ftoa vs interna) | `ext-json` 45 casi colonna go | GO-W00 |
| GO-W03 | converter target `go` — value model emission, coverage baseline | coverage-report go | GO-W02 |
| GO-W04 | fabric-crypto — AES-256-GCM/key derivation/envelope via crypto stdlib (aes/gcm stdlib — valutare zero-dep) | `fabric-crypto` casi colonna go | GO-W02 |
| GO-W05 | entity authoring + meta derivation — struct tags, registry, boot-time derivation | `entity-meta-derivation` 66 casi | GO-W01,W02 |
| GO-W06 | type-mapping + decimal wire integration | `type-mapping` | GO-W01,W05 |
| GO-W07 | sql-generation | `sql-generation` | GO-W05 |
| GO-W08 | dal shell pgx — read/write path su PG live | `write-modes-runtime`, `read-path`, `dal-error-mapping` | GO-W07, Q2-pgx |
| GO-W09 | migrations | `migration-outcomes` | GO-W08 |
| GO-W10 | sdk http — server+strict dispatcher, provenance | `http-crud`, `http-provenance`, `route-*` | GO-W02 |
| GO-W11 | sdk messaging — nats shell, events | `events`, service-lifecycle parziale | GO-W10, Q2-nats |
| GO-W12 | sdk cache — redis shell SCAN/DEL | `cache-runtime` | GO-W10, Q2-redis |
| GO-W13 | validation surfaces — field-value-validation 119 casi, iana, phone (phonenumbers) | `field-value-validation` ecc. | GO-W05, Q2-phone |
| GO-W14 | export engine — csv/html/xlsx byte-contract | `entity-export-engine` 35 casi | GO-W01,W13, Q2-excelize/x-text |
| GO-W15 | dev-stack profile `go` + watch + go-brick-test pilota in UAT mista | lane boot + UAT green | GO-W10,W11,Q4 |
| GO-W16 | lifecycle/boot-orchestration/service surfaces residue + matrix completion audit | superfici restanti | tutte le precedenti |

Numero superfici coperte a completamento: tutte le 47 portate — la matrice dirà la verità colonna per colonna. Blank dove non portato, mai verde assunto.

---

## 12. DECISIONI UTENTE APERTE — bloccanti per TOC (T5)

Ogni domanda è self-contained: cosa è, perché conta, cosa cambia in pratica.

### Q1 — Decimal: implementazione interna o libreria terza?

Il tipo `numeric` dei database (prezzi, quantità, valute) richiede aritmetica esatta base-10 — i float non bastano mai. Il contratto Primebrick è già fisso (virgola fissa `valore × 10^-scala`, stesse regole di PostgreSQL). Tre opzioni:

1. **implementazione interna su `math/big`** (l'intero a precisione arbitraria della stdlib Go): zero dipendenze, controllo totale, la logica è pura e il converter può portarla dal TS. Costo: dobbiamo implementare e testare noi divisione/arrotondamenti contro PostgreSQL live — ma la matrice di test esiste già in TS come blueprint;
2. **`shopspring/decimal`**: la libreria più diffusa in Go (MIT), ma la sua divisione non segue le regole PostgreSQL di default e la precisione interna potrebbe non coprire i casi estremi del contratto;
3. **`cockroachdb/apd`**: precisione arbitraria vera (Apache-2.0, la usa CockroachDB), più vicina semanticamente, ma API più complessa.

Raccomandazione TIC: **opzione 1** — in Go bigint è stdlib (unico linguaggio della costellazione), e ogni dipendenza in meno è supply chain più pulita. La domanda: approvi l'implementazione interna, o preferisci una delle due librerie?

### Q2 — Ammissione dipendenze per slice: approvi i candidati core?

Le licenze sono tutte verificate e permissive (MIT/Apache/BSD). Le ammissioni restano per-slice: pgx quando inizia la DAL (W08), nats.go a W11, go-redis a W12, excelize+x/text a W14, phonenumbers a W13. In pratica: posso registrare l'ammissione condizionata alla wave, o preferisci approvare slice-per-slice quando la wave parte? Entrambe rispettano la dottrina; la seconda è più lenta ma più granulare.

### Q3 — Float formatting: verifica corpus completo prima di ammettere ftoa

La formattazione dei numeri float sul wire deve essere byte-identica a JavaScript (il contratto nasce dalla reference TS). La stdlib Go diverge su casi reali (`1e20`, `-0`, numeri piccoli). Il candidato ftoa (MIT) ha superato i casi hard campionati, ma non l'intero corpus golden. Le opzioni: (a) wave GO-W02 verifica ftoa sul corpus completo e se passa lo ammettiamo; (b) implementiamo internamente le regole JS sopra strconv (zero dipendenze, ~100 righe di policy); (c) ibrido: interna se la policy è dimostrabilmente completa, ftoa altrimenti. Raccomandazione: (c) — la wave decide con il corpus come arbitro. Approvi?

### Q4 — Watch/reload in dev: quale meccanismo?

In dev il brick deve ripartire quando editi il sorgente. TS usa un wrapper interno (`dev-watch.mjs`), C# usa `dotnet watch`, Rust uno script cargo. Go non ha nulla di nativo. Opzioni: (a) `air` — il tool più diffuso della community, file config semplice, ma è una dipendenza della dev image (non del runtime); (b) `reflex` — più minimale, stesso ruolo; (c) wrapper interno stile dev-watch.mjs — zero dipendenze, controllo totale, ma lo manteniamo noi. Vincolo certo in tutti i casi: polling, perché gli eventi filesystem non passano attraverso virtiofs (misurato nella lane Rust). Raccomandazione: (c) wrapper interno, coerente con ciò che già manteniamo per TS. Approvi o preferisci air?

### Q5 — Stato ereditato del censimento: elimino o assorbisco?

Tre oggetti creati durante le misure: la cartella `temp/go-lane-census/` (sonde+tool) e due volumi Docker cache (`primebrick-go-mod-cache`, `primebrick-go-build-cache`). Proposta: elimino la cartella temp (le ricevute sono già nel piano, i test definitivi vivranno nei repo) e i due volumi (la wave W00 li ricrea coi nomi governati `primebrick-go-modcache`/`primebrick-go-buildcache` — nota: i nomi ereditati differiscono per un trattino, quindi non sono già conformi). Approvi la pulizia completa?

### Q6 — Creazione repository: i quattro nomi proposti

`primebrick-decimal-go`, `primebrick-v3-core-go`, `primebrick-v3-dal-go`, `primebrick-v3-sdk-go` — mirror della famiglia Rust (`-rs`). I repo li crei tu (come per Rust: mai scaffold fuori posto). Approvi i nomi o vuoi varianti (es. `primebrick-go-decimal` stile org o `-golang`)?

### Q7 — Estensione harness: finestra di coordinamento cross-lane

Aggiungere la colonna `go` alla matrice significa modificare il runner nel repo fabric-spec, che è condiviso con le altre lane. Il lavoro avviene nel clone della lane go su feature branch e risale via gitflow, ma tocca il contratto di programma. Approvi che questa estensione avvenga dentro GO-W02 (primo testee) con il machinery esistente, senza cambiare il protocollo testee (che è già language-neutral)?

---

## 13. Escalation aperte

1. **pgvector provisioning gap**: le superfici embedding/vector richiedono l'estensione pgvector nei fixture PG; se il fixture corrente non la provisiona, è un blocco cross-lane da risolvere prima della wave type-mapping vector — da verificare in GO-W06, segnalato ora perché noto dal censimento;
2. **estinzione debito temp**: la pulizia di Q5 è subordinata a risposta utente — finché aperta, `temp/go-lane-census/` resta in essere ma inutilizzato;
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
