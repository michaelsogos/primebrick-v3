# Polyglot ROOT — programma fabric multi-linguaggio Primebrick (governance di programma)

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

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-09 sera | handoff consolidato §10 scritto — la prossima sessione parte da lì | ✅ done | DR ratificate tabellate in §10.1, FAQ chiuse in §10.2, proposta transpiler con valutazione preliminare in §10.3, prossimo passo esatto in 4 step in §10.4, vincoli invarianti in §10.5 | sessione fresca: eseguire §10.4 step 1→4, nient'altro |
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

## Status: 🟠 WIP — TIC IN CORSO / LEGGERE §10 SESSION HANDOFF PER PRIMO: tutte le decisioni ratificate, FAQ chiuse, e il prossimo passo esatto (valutazione transpiler → decisione utente → chiusura TIC). Zero implementazione avvenuta.

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC: ricerca web industria polyglot SDK/conformance (9 fonti primarie) | ✅ done | 2026-12-09 | §2 — Stripe, OTel, Temporal, Smithy, GAPIC, gRPC, Pulumi, protobuf, AsyncAPI |
| 2 | TIC: sintesi pattern applicabili e anti-pattern | ✅ done | 2026-12-09 | §2.10 |
| 3 | TIC: struttura programma root/commons/languages + decisioni DR-1…DR-8 | ✅ done | 2026-12-09 | §3-§4 |
| 4 | TIC: allineamento piani Python/C# al root (parent link, ownership) | ✅ done | 2026-12-09 | ledger dei sibling |
| 5 | TOC WS0: governance operativa — decision log vivo, matrix/template compliance, registry struttura | ⏳ not done | — | post-PROCEED, leggero, continuo |
| 6 | TOC WS1-COMMONS: fabric-contract spec repo, extraction tooling, golden vectors, conformance harness, compliance matrix | ⏳ not done | — | PRIMO workstream esecutivo — vedi §4 DR-2 |
| 7 | TOC WS2-PY: implementazione Python (piano sibling) | ⏳ not done | — | parte dopo WS1 milestone M1 — vedi §5 |
| 8 | TOC WS3-CS: implementazione C#/.NET (piano sibling) | ⏳ not done | — | parte in parallelo o dopo WS2 secondo capacity — §5 |
| 9 | TOC WS4: Rust evaluation (consumatore terzo, costo misurato da WS1 spec) | ⏳ not done | — | futuro, D2 |
| 10 | TOC WS5: module certification/attestation (debito piattaforma amplificato dal polyglot) | ⏳ not done | — | piano dedicato, non risolto qui |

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

### 10.4 PROSSIMO PASSO — esattamente questo, in questo ordine (TIC continuation)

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
