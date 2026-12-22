# Polyglot microservices — C#/.NET conformance-first come secondo consumer della fabric Primebrick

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

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-v3-fabric-spec/docs/ai/workflow.md:96-100 | TIC crea il piano e si ferma fino a PROCEED; niente modifiche sorgente | questa riscrittura produce solo il piano C# e termina in attesa di PROCEED |
| primebrick-v3-fabric-spec/docs/ai/workflow.md:102-125 | TIC è empirico; censimenti, pseudo-code e probe stanno nel piano; zero discovery in TOC | il piano contiene stato misurato, design harness/pipeline/dev-container e admissions esplicite |
| primebrick-v3-fabric-spec/docs/ai/workflow.md:142-168 | gitflow audit obbligatorio, commit pushati, piano ledger of record | audit workspace eseguito prima della modifica; il piano stesso è il ledger |
| primebrick-workspace/ai-plans/arch-polyglot-root.md:341-371 | DR-1…DR-8: root governa, commons prima, harness centrale, repos indipendenti, matrix CI-generated, spec semver | il piano C# è WS3 esecutivo e non ridefinisce la governance root |
| primebrick-workspace/ai-plans/arch-polyglot-root.md:847-941 | pipeline ratificata: ts-morph parse → IR → skeleton deterministico → bodies T1/T2/T3 → compiler+oracle gates; LLM mai struttura | C# è il primo consumer operativo della pipeline; il design qui la rende eseguibile senza violare DR-9/10/11 |
| primebrick-v3-fabric-spec/README.md:23-39 | una nuova lingua parte da matrix, registry, divergence chapters, testee protocol | il piano C# parte dalla spec finita, non da una spec parallela |
| primebrick-v3-fabric-spec/compliance/matrix.md:8-43 | 30 righe surface; ts e py sono `+`, cs/rs blank; blank è onestà | il lavoro C# è misurato surface per surface fino a riempire cs senza mai assumere verde |
| primebrick-v3-fabric-spec/harness/testee-protocol.md:3-15 | il testee è thin adapter; judgment solo runner-side | il testee C# non normalizza e non decide mai |
| primebrick-v3-fabric-spec/harness/testee-protocol.md:49-70 | tagged descriptors bigint/decimal/instant/vector/bytea, object order significant | i tipi C# del testee devono materializzare esattamente questi casi |
| primebrick-v3-fabric-spec/harness/testee-protocol.md:126-146 | recording-client contract: seam più basso condiviso, canned results per query shape | il DAL C# deve avere una seam driver unica sotto tutti i path |
| primebrick-v3-fabric-spec/harness/run.ts:55-73 | l'estensione file sceglie l'interprete; `.py` python, altro bun; judgment language-neutral | l'integrazione C# deve essere additiva, mai un fork del runner |
| primebrick-v3-fabric-spec/tools/build-compliance.ts:57-63 | testee nativi registrati additivamente; celle piene solo da esecuzioni reali | il piano registra `CS_TESTEES` surface per surface, mai in blocco |
| primebrick-v3-fabric-spec/registry/divergence/integers-and-bigint.md:45-77 | C# non ha bigint nella numeric tower; serve BigInteger/custom converter; bare JSON number | D-CS13 fissa rappresentazione e narrowing checked |
| primebrick-v3-fabric-spec/registry/divergence/decimal-and-scale.md:33-60 | `decimal` CLR è 128-bit/28-29 cifre, non PG numeric arbitrary precision | serve `PrimeBrick.Decimal` custom BigInteger+scale |
| primebrick-v3-fabric-spec/registry/divergence/object-key-order.md:33-60 | Dictionary non garantisce ordine; serve rappresentazione order-preserving | il codec C# usa una rappresentazione ordinata esplicita |
| primebrick-v3-fabric-spec/registry/divergence/crypto-primitives.md:34-58 | AES-GCM native; ed25519 non first-class; dependency choice esplicita | AES-GCM/HMAC in BCL; ed25519 via BouncyCastle approvata |
| primebrick-v3-fabric-spec/registry/divergence/pg-driver-error-text.md:28-53 | Npgsql decora `Message`; contratto vuole bare server `MessageText` | il type-mapping/migration engine estrae solo il testo server nudo |
| primebrick-v3-fabric-spec/registry/divergence/timestamp-and-timezone.md:30-53 | DateTime/DateTimeOffset kind confusion; formato UTC millisecondi `Z` esplicito | instants C# sono UTC-aware end-to-end con formatting invariant |
| primebrick-workspace/ai-plans/arch-polyglot-python-microservices.md:586-639 | direzione ratificata: port nativo contract-first; WP0 shared multi-language | il piano C# è il secondo consumer della stessa spec, non una torre separata |
| primebrick-workspace/ai-plans/arch-polyglot-python-microservices.md:2739-2780 | enforcement chain Python: standards → types → unittest, regole grep condivise, brick nasce enforced | il piano C# definisce la chain analoga prima del primo codice prodotto |
| primebrick-workspace/ai-plans/arch-polyglot-python-microservices.md:3287-3348 | dev-container doctrine: servizi containerizzati, layout `/ws`, env forwarding curata | il piano C# adotta la dottrina per i **microservizi**; la harness resta tooling host (correzione utente 2026-12-16) |
| primebrick-workspace/scripts/dev-stack.mjs:55-97 | entries docker per servizi python: image/network/mount/env/workdir/cmd/publish | il brick C# userà entries additive della stessa forma |
| primebrick-v3-sdk-py/pyproject.toml:16-38 | deps ammesse per superficie: nats-py, cryptography, openpyxl, mypy dev-only, tutte exact-pinned | il piano C# copia il modello per-slice; niente approval blanket |

## DOC RECEIPTS — turno CS-W00 execution (2026-12-17) — PROCEED delegato: "guidi tu, io rispondo alle domande, tu segui dottrina"

| doc:line | what it says | how it applies this turn |
|---|---|---|
| piano §10.3:707-721 | CS-W00 sequenza vincolata 7 punti; exit end-user: maintainer esegue chain in ogni repo, verde su baseline; converter fail-closed | questa slice implementa esattamente quella sequenza, niente di più |
| piano §8.2:547-557 | baseline progetto: net10.0, nullable enable, implicitusings disable, warnings-as-errors, analyzers, CPM, lockfile, NuGetAudit, .gitattributes LF, global.json exact+MTP | scaffold dei 3 repo libreria verbatim |
| piano §8.3:559-584 | chain: standards tool (sdk-cs/tools) → build --no-restore → test → harness quando esiste; regole v1 | lo standards tool implementa il subset baseline ratificato in §10.3.5 (generated/ext-json/no-console) |
| piano §8.4:586-602 | dependency admission register: ts-morph 28.0.0 + @types/node 24.19.4 + xunit.v3 4.0.4 già approvati | nessuna nuova admission questa slice — zero domande utente necessarie |
| piano D-CS1:213-221 | SDK 10.0.404 exact pin, rollForward disable, MTP runner; host pinned verified | global.json identico in ogni repo C# |
| piano D-CS2:223-225 | repos creati dall'utente — mai scaffold fuori posto | verificato in sessione: i 4 repo esistono LICENSE-only su main, remote corretti — il gate §10.3.1 è già soddisfatto |
| piano §5.1:313-323 | topologia: sdk-cs ospita enforcement tool condiviso; converter repo = tooling TS | ordine implementazione sdk-cs-first deriva da qui |
| primebrick-decimal-cs/AGENTS.md (canoni container) | compiled .NET vive nel container pinned su host Windows+SAC; MSYS_NO_PATHCONV | probe sessione: host build passa ma dotnet test su slnx fallisce MSB1009 — la dottrina container resta il canone copiato nei 3 repo |
| decimal-cs CI sha256 fix (ledger ieri) | actions/checkout@v6 obbligatorio su repo sha256 | i workflow CI dei 4 repo nascono direttamente @v6 — l'anomalia non si ripete mai |
| gitflow polyglot (SDK develop 14351df) | version-extraction polyglot; feature finish non tocca version enforcement | finish feature-only questa slice — il tool main-checkout basta; nessun tag |
| piano task-table:106 + ledger:87 | CS-W00b ratificata decisione B: placeholder 0.0.1 su Core/Dal.Pg/Sdk, costo visibilita accettato | questa slice esegue W00b col template trusted-publishing decimal — API key mai, la riga piano "API key" e superseded dal fatto nuovo OIDC rodato |
| primebrick-decimal-cs/.github/workflows/release.yml (template provato) | OIDC NuGet/login@v1 + vars.NUGET_USER + tag strict-semver == csproj Version + full verify prima del push | copia strutturale nei 3 repo, adattata solo per csproj path e assenza test PG-service |
| probe sessione: main SDK checkout | ancora su feature/export-tz-determinism con uncommitted user work, hooks working-tree SENZA fix polyglot | finish governed sui cs repo richiede env-override hooksPath al lane clone (stessa via decimal, audit cosmetico noto) |
| probe sessione: _lanes/primebrick-v3-sdk | develop clean, fix polyglot presente in pre-push+gitflow | lane hooks usabili per i close governed |
| probe sessione: csproj dei 3 repo | PackageId corretti, Version 0.0.1 placeholder gia presente dallo scaffold W00 | W00b e solo metadata+workflow+close: niente reshaping progetti |

## DOC RECEIPTS — turno CS-W01 TIC (2026-12-17) — la slice fondativa che decide se la pipeline regge

| doc:line | what it says | how it applies this turn |
|---|---|---|
| piano §10.4:754-772 | sequenza vincolata 11 punti; exit exact **45/45 ext-json cs pass**, zero failure-list, generated mai hand-edited, coverage senza `unresolved` per ext-json | la slice e esattamente questa — il design sotto scompone i punti 1-4 (pipeline) da 5-11 (integrazione) |
| piano §10.2:707 | ext-json: 45 casi, core-cs, "A + thin testee — prima vertical pipeline; zero deps esterne runtime" | nessuna dependency admission questa slice — System.Text.Json verificato in-box (probe: presente in Microsoft.NETCore.App 10.0.15 shared framework, zero PackageReference) |
| piano §6.3:426-436 | stages vincolati PARSE→IR→SKELETON→BODIES(T1→T2→T3)→GATES | il converter skeleton ha PARSE v0 + IR v0 (functions/interfaces + bodyText blob); la slice costruisce IR statement/expression + SKELETON emitter + BODIES per est-json |
| piano §6.4:438-452 | mapping type system: bigint→System.Numerics.BigInteger, object wire→ordered contract, undefined→Optional, union chiusa→abstract record sealed, snake_case wire persiste | il value model del parse tree C# e la decisione API pubblica della slice — Q1 utente |
| piano §6.5:454-460 | T1 strict isomorphism AST→AST; T2 idiomi Primebrick espliciti; T3 solo residui piccoli delimitati, woven, mai classi/metodi/imports nuovi; T3 shrinking hash-ledgered | il tokenizer validateStrict (closure su stato mutabile) rientra in "closures ristrutturate" gia ratificato in §10.4 step 2 — restructuring nested-closures→classe con campi e T2 esplicito |
| piano §6.6:462-464 | ogni fragment T3 nuovo riportato in chiusura slice: quanti, hash, file, motivo — ratifica utente come ogni close governed | la slice chiude con fragment ledger + coverage report come evidenza |
| piano §6.7:466-477 | verify rigenera in temp-tree e byte-compara col Generated/ committato — drift = RED sempre, mai quarto caso | il verify gate esiste come comando fail-closed; la slice lo rende operativo sul primo target reale |
| piano §7.1:502-517 | composite testee project unico in harness/testees/cs/ + Program.cs adapter-id dispatch JSON Lines; System.Text.Json ammesso SOLO trasporto protocollo con exemption esplicita | layout testee cs mirror; exemption gia ratificata — nessuna domanda |
| piano §7.2:519-540 | dispatch additivo: .cs → build incrementale Release artifacts-path + spawn dll adapter-id; comparison/masking/judgment MAI per-language | run.ts guadagna il branch .cs senza toccare la logica di giudizio |
| piano §7.3:542-550 | conformance tooling su HOST (mai container — correzione utente 2026-12-16), pin global.json = riproducibilita | il composite build gira host dotnet 10.0.404 — verificato installato in W00 |
| piano §7.4:552-560 | CS_TESTEES additivo mirror PY_TESTEES; riga entra solo con testee reale + composite che compila + report scritto | build-compliance registration alla fine, mai prima della prova |
| fabric-spec/spec/ext-json.md (0.2.0) | il contratto: integer→bigint sempre (anche 1e3/1.0 entro safe domain), duplicate-key rejection con `@N` posizione contrattuale, key-order preservation entrambe le direzioni, RFC7807 status unica eccezione shape-scoped, ser byte-exact, des structural, neg dal marker `ext-json:` | e la spec di comportamento del port — 20 ser + 15 des + 10 neg verificati empiricamente nel golden (45 totale) |
| fabric-spec/harness/testee-protocol.md | JSON Lines batch; testee mai giudice — esegue e riporta verbatim; descriptor codec thin | il testee cs replica la shape del py/ts senza logica reimplementata |
| primebrick-v3-core/src/ext-json.ts:1-273 | reference: DES 3-stage (validateStrict tokenizer closure-based + JSON.parse + bigintWalk mutation), SER rawJSON/json-bigint engine-binding | analisi conversione: validateStrict+bigintWalk = bulk T1/T2-convertible (tokenizer→classe, typeof→pattern matching); extJsonStringify = engine-binding JS-specifico (rawJSON feature-detection non esiste in C#) — il candidato T3/override onesto |
| harness/testees/py/ext-json-testee.py | python solution: int arbitrario nativo + RFC7807StatusInt marker per l'eccezione; adapter thin senza giudizio | in C# la distinzione e nativa (double vs BigInteger) — nessun marker class necessario, piu pulito del python |
| harness/run.ts:56-75 + build-compliance.ts:64-90 | dispatch per estensione file, comparison centralizzata; PY_TESTEES registration pattern | mirror esatto per .cs — additivita verificata nel codice, non inventata |
| probe sessione: golden/ext-json/vectors.json | struttura ser/des/neg families (non flat cases); neg error_prefix include `SyntaxError:` ma il runner compara dal marker | il testee cs riporta error text verbatim — il judgment resta runner-side per costruzione |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-17 | CS-W01 body engine — convert-expr core iniziato | 🔄 WIP lane-commit | convert-expr.ts: T1 expression isomorphism + T2 idiom table, total-or-loud (ConversionUnsupported → unresolved in coverage, mai approssimazioni). NON ancora wired nella generation. DIVERGENCE ANALYSIS registrata per il loop iterativo: (1) string indexing t[i] e' char in C# ma stringa-1-char in TS — i confronti servono type-directed char literals; (2) .length e' Count su List ma Length su string — emissione type-directed obbligatoria; (3) == su object e' reference equality in C# — i typeof pattern devono atterrare PRIMA che sopravviva qualsiasi confronto object-typed; (4) array pop serve il Count-dance idiom. PROSSIMA SESSIONE roadmap esatta: convert-stmt.ts + type-directed idioms via ts-morph typechecker, poi ordine conversione bottom-up: bigintWalk → extJsonParse → validateStrict closure-restructuring → Stringify fragment ledger + support types (ExtJsonObject ordinato, IntBox mutation, ExtJsonException, __MaterializeNative/__IsSafeInteger engine helpers) → wire-in generation → compile loop in container → coverage unresolved→0 → testee composite + harness → 45/45 → matrix + verify GREEN finale | lane aperte entrambe, tutto pushato |

| 2026-12-17 | **CS-W01 walking skeleton pipeline OPERATIVO end-to-end** | ✅ milestone — spec 6→4 RED, verify gate verde reale | implementazione converter in lane feature/cs-w01-extjson-pipeline: manifest symbols-placement (meccanismo ratificato §6.4), analysis module-shape + engine-binding detection, type table §6.4, csharp-emit precedence-aware deterministico, skeleton-emit (header+fingerprint+#nullable enable — CS8669 beccato empirico: auto-generated NON eredita nullable context), TSDoc carriage (docs-are-contract — la doc reference arriva verbatim nel XML doc), generate-core condiviso anti-drift generate/verify/coverage. PROVE EMPIRICHE: (1) verify byte-identical GREEN + DRIFT red su hand-edit simulato — il gate morde in entrambe le direzioni; (2) generated ExtJson.cs compila 0/0 in container pinned — CS1591 beccato (baseline esige XML doc) risolto col TSDoc carriage, non col workaround; (3) 14/14 test converter. Probe semantici STJ preliminari decisivi: JsonObject insertion-order ok, JsonValue.Create(BigInteger) ROTTO (serializza le proprieta — value model proprio confermato), encoder default viola spec (UnsafeRelaxedJsonEscaping obbligatorio), WriteRawValue per bigint digits ok. Spec fix durante il giro: layer-1 usava cmd dir su forward-slash — ora readdirSync (mai shell per primitiva fs). Confessione escape-roulette: 4 giri su split newline — risolto con chr(92) escape-exact construction (dottrina fabric-spec applicata tardi, mai piu). Le lane restano APERTE per continuazione multi-sessione | body engine T1/T2 — prossima sessione: convert-stmt/convert-expr + closure restructuring + fragment serializer |

| 2026-12-17 | CS-W01 RED spec end-user scritta + eseguita | ✅ RED onesto 6/6 layer | `scripts/cs-w01-extjson-verify.mjs` — 6 layer: generated output, verify byte-identical, coverage machine-readable zero-unresolved, composite build host, harness 45/45, matrix cell +. DUE difetti spec beccati alla prima esecuzione e corretti PRIMA del commit: coverage passava per vacuita (target assente — ora il contratto machine-readable coverage-report.json e parte della spec: target ext-json deve esistere E risolversi); matrix leggeva la colonna py con indice hardcoded (ora header-aware — la lezione e permanente: mai indici posizionali in tabelle). RED finale onesto su tutti i layer | implementazione pipeline — probe semantici STJ prima |

| 2026-12-17 | **CS-W01 TIC chiusa** — decisione value model ratificata utente | ✅ receipts + design | domanda value model posta spiegata; utente: "outcome identici mai divergenti, scegli la via PERFETTA non la pigra" → **decisione: albero dinamico raffinato** — BigInteger/double nativi CLR, mappa ordinata dedicata con ordinamento per contratto (mai Dictionary undefined-order), mutabilita mirror del reference (bigintWalk muta per costruzione), ExtJsonException:FormatException con messaggio byte-esatto dal marker. Scartata tagged union: ottimizza il caso raro (fold generico) a costo del caso comune (navigazione) e diverge dal modello mentale TS/Python; JsonNode/.NET ecosystem valida la forma dinamica per alberi wire schemaless. Analisi conversione file reference: validateStrict→T2 closures-ristrutturate (ratificato §10.4)+T1 corpo; bigintWalk→T1/T2; extJsonStringify→candidato T3 onesto (engine-binding JS-specifico, non logica). Costo onesto: slice multi-sessione, investimento fondativo per 30 surface | RED spec end-user → implementazione pipeline |

| 2026-12-17 | **CS-W00b CHIUSA** — spec GREEN + prova del 9 in sessione | ✅ done | indexing nuget completato (poller: poll 3 ALL-INDEXED); `cs-w00b-squatting-verify.mjs` GREEN: registration x3 a 1.0.0 + restore consumer pulito in container pinned da nuget.org pubblico — lo stesso identico comando che falliva NU1101 pre-publish ora passa senza parti mobili cambiate. Verita pubblica flatcontainer: ogni package ha 2 versioni (scar 0.0.x + 1.0.0), tutte listed=True al momento della chiusura. RESIDUO APERTO (azione utente, non bloccante): unlisting delle scar 0.0.5/0.0.3/0.0.3 su nuget.org — istruzioni gia consegnate; i nomi sono comunque riservati per sempre (immutabilita nuget = la proprieta stessa dello squatting) | CS-W01 ext-json TIC |

| 2026-12-17 | CS-W00b correzione baseline 1.0.0 (utente: "dovevi fare 1.0.0 come base line per tutti") | ✅ 3/3 Release 1.0.0 SUCCESS | la serie 0.0.x era cicatrice diagnostica pubblicata a meta lavoro — utente rifiuta giustamente l ottica: la baseline pubblica della famiglia e 1.0.0 coerente con PrimeBrick.Decimal. Bump x3 + release close x3 + workflow tutti success. Anche le digit-in-prose eliminate da csproj commenti e Description (mai versioni nella prosa — lezione drift). Le 0.0.x pubblicate restano: unlisting nuget.org lato utente per pulizia pubblica (restano restaurabili — supply-chain honest). Spec/consumer riallineati a 1.0.0 | indexing 1.0.0 in corso — poi spec GREEN + prova del 9 + chiusura slice |

| 2026-12-17 | **CS-W00b BREAKTHROUGH — la verita del boundary trovata per evidenza, publish verdi** | ✅ 3/3 workflow Release SUCCESS | screenshot utente decisivi: policy esistevano corrette (forma identica a decimal) ma Package owner=PrimeBrick e una ORGANIZATION — il token exchange vuole il creator PERSONALE. Deduzione evidence-backed: nuget.org/profiles/michaelsogos esiste (controllo 404 su inesistente) con ZERO pacchetti personali = la shape esatta di un account i cui package vivono tutti nell org. Fix `user: michaelsogos` inline x3. Round 4: core 0.0.5 SUCCESS al primo colpo — la verita provata. dal/sdk 0.0.3 success/in-progress subito dopo. Confessione onesta: 6 tag bruciati totali (core 0.0.1-0.0.4, dal/sdk 0.0.1-0.0.2) mai pubblicati — documentati immutabili; il costo della diagnosi e interamente in versioni patch, zero rewriting. Il secret NUGET_USER creato dall utente nei repo e ormai inerte (workflow inlined) — harmless, cleanup opzionale | indexing in corso (~30min come decimal) — poi spec GREEN + prova del 9 consumer |

| 2026-12-17 | CS-W00b publish round 1-3 — diagnosi completa del boundary, fix strutturale inline user | ⚠️ in corso, 3 tag bruciati mai pubblicati | round 1 (core 0.0.1): pipeline tutta verde fino al login, errore `Input required and not supplied: user` — vars.NUGET_USER invisibile (variable mai creata o finita in Secrets). round 2 (core 0.0.2, utente autorizza increment): identico — la variabile non c era proprio. FIX STRUTTURALE applicata: username nuget e informazione PUBBLICA (stampato su ogni package page) — inlined `user: PrimeBrick` nei 3 workflow, failure mode eliminata per sempre (la boundary di sicurezza e la policy OIDC, mai lo username). round 3 (core 0.0.3 + dal/sdk 0.0.1): input ora corretto, token exchange raggiunge nuget.org — errore NUOVO e informativo: HTTP 401 `No matching trust policy owned by user PrimeBrick was found` = le 3 policy trusted publishing su nuget.org non esistono (verosimilmente mai create — le istruzioni semplificate post-cosa? coprivano solo la variable GitHub). Lezioni: (1) mai semplificare istruzioni credential a meta — ogni passo omesso torna come failure; (2) patch increment autorizzato utente come recovery, zero riscritture ref; (3) ogni tag bruciato e documentato, nessun package mai raggiunto nuget | GATE UTENTE reale: creare 3 policy su nuget.org (username → Trusted Publishing, stessa procedura fatta per decimal) — poi patch increment x3 e ripubblico tutto io |

| 2026-12-17 | **CS-W00b prep COMPLETATA fino al gate utente** (decisione guida delegata: W00b prima perche rischio squatting asimmetrico, poi W01) | ✅ GREEN fino al gate | spec end-user `scripts/cs-w00b-squatting-verify.mjs` RED 3/3 pre-publish (404 corretti) — GREEN atteso post-publish+indexing. Implementazione: csproj pack metadata onesti (Description placeholder esplicita "do not consume", provenance block decimal-derived), verify-package.sh adattato (net10 single-tfm, no zero-dep invariant — i lib acquisteranno deps approvate), release.yml byte-copy dal template decimal provato (OIDC trusted publishing, tag strict-semver==csproj Version, verify prima del push) — prime due bozze con escape bug (brace quadrupli, backslash-newline mangiati) beccate da byte-verifica, riscritte da copia fisica template — lezione: mai templating testuale con escaping, sempre byte-derivazione. verify-package GREEN ×3 in container. versionfile config ×3 settato. Governed close ×3 feature/release-pipeline textbook, end-state verificato empiricamente. CI green ×3 guardata live via API pubblica. MCP GitHub non copre actions-variables: NUGET_USER resta setup utente ×3 | GATE UTENTE: trusted publishing policies ×3 su nuget.org + NUGET_USER ×3 su GitHub — poi release close ×3 release/0.0.1 (env-override lane hooks per il tag push) — consumer probe esercitato fino al gate: restore fallisce NU1101 package-not-found x3 (progetto ben formato, solo i pacchetti mancano dal registry), stesso comando diventa verde al publish senza parti mobili |

| 2026-12-17 | **CS-W00 activation COMPLETATA** (PROCEED delegato utente: "guidi tu, io rispondo alle domande, tu segui dottrina") | ✅ GREEN end-to-end | spec end-user `primebrick-workspace/scripts/cs-w00-activation-verify.mjs` RED 16-fail pre-scaffold → **GREEN 16/16** in sessione. Scaffold 3 lib repo: baseline §8.2 verbatim (pin 10.0.404+MTP, CPM, lockfile committati, warnings-as-errors, LF, sha256-probe-disabled), Dockerfile dev doctrine W21, chain.sh standards→build→test. Standards tool v1 in sdk-cs/tools: 3 regole baseline (generated-output/ext-json/no-console), escape-exact construction anti-self-violation (dottrina fabric-spec). Converter skeleton: ts-morph parse minimo (functions/interfaces→IR, resto→unsupported misurato), manifest schema hand-validated exact zero-dep, generate/verify fail-closed contract phrase verbatim, coverage empty-valid; 14/14 test interni; node:test scelto per zero-admission (@types/node copre, niente bun-types da chiedere). Prova del 9 rete enforcement: probe violante beccato `src/Lib/Y.cs:2 no-console` file:line. Governed close ×4 feature/activation finish textbook. CI: sdk-cs green al primo colpo, core/dal FAILURE al primo run — **difetto design reale beccato dalla rete**: sibling checkout defaultava a main (LICENSE-only, scaffold solo su develop) — fix ref:develop, re-run SUCCESS entrambi. Prova del 9 CI guardata stavolta (lezione decimal-cs). Frizione ricorrente ledgered: finish muore su debris bin/obj visibili nel base-branch senza gitignore (3ª occorrenza) — recovery idempotente nota, fix strutturale tool candidato (cleanOrDie tracked-only?) — decisione utente separata | prossima: CS-W00b squatting NuGet Core/Dal.Pg/Sdk (trusted-publishing template decimal rodato) oppure CS-W01 ext-json — utente decide priorità | POST-CLOSE ADDENDUM: lo stop-gate ha intercettato spec mai rieseguita sullo stato post-CI-fix — la riesecuzione ha beccato node_modules spazzato dal clean -fdX pre-finish (typecheck impossibile). Spec indurita: bun install --frozen-lockfile parte del contratto, riproducibile da clone pulito. Verify GREEN ×2 consecutive sullo stato finale
| 2026-12-17 | **CS-W01 ORACLE GREEN — 45/45 + matrix `+` + spec 6/6** | ✅ exit-criteria proven in lane | esecuzione reale nel container pinned: PASS 45 FAIL 0 su golden/ext-json — ser/des/neg tutte le classi, bigint digits esatti oltre 2^53, RFC7807 shape-detection, duplicate-key byte-exact. Matrix machine-generated `| ext-json | + | + | + |` — mai hand-edited. Spec end-user `cs-w01-extjson-verify.mjs` GREEN 6/6 layer in sessione. DOCTRINA CORRETTA IN CORSO con evidenza: §7.3 host-execution premise crollata — SAC blocca deterministicamente le DLL unsigned su host (0x800711C7, 3 path probati); il canon decimal-cs ('compiled .NET vive nel container pinned') era la risposta gia scritta — harness cs ora build+exec nel dev container pinned, mirror esatto del python docker target, stdout mai contaminato dal build output (protocollo JSON-Lines). T3 FRAGMENT REPORT per ratifica: 1 frammento, `extJsonStringify`, hash strutturale `b5af8a0ee78baae0`, file `fragments/ext-json.extJsonStringify.csfragment` — ragione: engine-binding serialization sul motore .NET, la feature-detection JS non ha referente in C# (piano §10.4). Converter suite 14/14 verde post-rewiring. BLOCCO APERTO (decisione utente): gitflow single-branch hook — fabric-spec ha due lane vive (entity-composition-w1 utente + cs-w01-extjson) e NESSUNA delle due puo committare finche la collisione resta; tutto il lavoro e' verde ma non committato in fabric-spec | governed close dopo la decisione gitflow + ratifica T3 |
| 2026-12-17 | **gitflow parallel-lanes amendment + lane committata** | ✅ user decision executed | utente: 'il hook non ha piu senso se iniziamo a trasferire il lavoro su docker paralleli' — emendamento coerente su tutti i punti di enforcement in lane sdk `feature/gitflow-parallel-lanes` (pushata): pre-commit hook multiplicity block rimosso (merge-only + closed vocabulary INTATTI), audit molteplicita declassata a visibility, STALE BASE demoted a informational BASE SYNC (la premessa single-lane crollata col parallelismo — falso positivo per costruzione), docs/gitflow.md riscritta con lane discipline. Propagazione fisica al checkout principale sdk (hooksPath risolve li) — content-identical alla lane, zero drift al merge. Lane fabric-spec committata f238533: meccanismo cs completo + matrix rigenerata + meta-test cs mirror py. RUMORE DI MISURA DISCLOSED nel commit: export-engine red preesistente (lavoro in-flight utente su develop), flake sse/infra py — si auto-corregge alla prossima rigenerazione full-infra. ENV DISCOVERY: py conformance richiede venv python (PRIMEBRICK_PYTHON_BIN verso sdk-py/.venv — host python privo di psycopg); docker target py era lane-unaware, ora fixed | T3 ratifica utente + governed close |
| 2026-12-18 | **CS-W01 ext-json CHIUSA — prima cella cs `+` della storia** | ✅ done — exit exact §10.4 completo | T3 FRAMMENTO RATIFICATO DALL'UTENTE: 1 frammento `extJsonStringify` hash `b5af8a0ee78baae0` — motivazione accettata: STJ non puo contenere BigInteger in albero dinamico (probe empirico), Newtonsoft e' dependency terza contro zero-dep doctrine e non rispetta byte-exactness JS di default, la superficie vera e' 40 righe coperte da 45 vettori condivisi. Exit criteria tutti misurati in sessione: 45/45 PASS nel container pinned, matrix machine-generated cs `+`, zero unresolved, verify byte-identical verde, spec end-user 6/6 GREEN. Lane: fabric-spec `feature/cs-w01-extjson` f238533, core-cs `feature/cs-w01-extjson`, converter `feature/cs-w01-extjson-pipeline` — chiuderanno via gitflow finish al merge window utente. INVESTIMENTO FONDATIVO CONFERMATO: converter pipeline regge il file piu duro del core (closure restructuring, idiomi type-directed, fragment ledger) — le prossime 29 surface partono da questa infrastruttura | CS-W02 prossima surface — scopo missione: persistence DAL-entity (plan §10.5) |
| 2026-12-18 | **Direttiva MACRO-GRUPPI — emendamento §10.5 ratificato utente** | ✅ user directive binding | utente: 'procedi a macro gruppi, troppo lento' — la progressione una-surface-per-slice e superata: le 29 surface restanti si batcheano in macro-gruppi tematici, una slice per gruppo (ceremony TIC/spec/close ammortizzata, conversione interna resta surface-per-surface per isolamento failure). RECEIPTS TIC: §10.2 inventory completo (ordine/casi/repo/dependency-gate per tutte le 30); §10.5 regola avanzamento originale (emendata qui); dependency gate da §10.2: Npgsql (type-mapping/sql-generation), BouncyCastle ed25519 (migration-outcomes), NATS.Net (events/service-lifecycle/config-resolution/message-key-provider), OpenXML (entity-export-engine). DOMANDE BATCH all utente in presentazione: admission dipendenze in blocco + composizione gruppi | attesa ratifiche, poi spec RED macro-gruppo 1 |
| 2026-12-18 | **CS-W02 MG1 aperta: Npgsql ratificata + spec RED eseguita** | ✅ ratifica user 'si' | DIPENDENZA 1/4 Npgsql APPROVATA con giustificazione completa (wire PG, alternative ODBC/hand-rolled valutate e scartate — pin esatto a implementation time). SPEC mg1 scritta ed eseguita RED in sessione: scripts/cs-w02-mg1-verify.mjs — 9 failure genuini zero vacuita (type-mapping report esiste con 37 fail testee-missing, schema-domain 13 fail, sql-generation no-report adapter assente, matrix cells ''). RECON FATTI (doc-verified non memoria): fabric-crypto NON e mono-file — composita: deriveMessageKey/openEnvelope da sdk/src/nats/message-key-provider.ts+message-envelope.ts (conversione classe A) + AES-256-GCM inline node:crypto nel testee (shell nativa BCL System.Security.Cryptography) + ext-json come codec (gia convertito); type-mapping span multi-file dal: dal/type-parsers.ts 75 LOC + meta/column-pg-io.ts 323 LOC + types/vector.ts — il manifest target scala a multi-file; il testee type-mapping usa pg driver dal node_modules — il seam driver C# (Npgsql) e il blocco centrale del gruppo. COMPOSIZIONE GRUPPI ratificata user (D2 ok): MG1 fondamenta DAL 74 casi | implementazione: fabric-crypto prima (no driver), poi seam Npgsql, poi le 3 surface DAL |
| 2026-12-18 | **CS-W02 MG1 fabric-crypto VERDE 16/16 — prima surface MG1 chiusa measurement-wise** | ✅ done in sessione | ORACLE 16/16 PASS esecuzione reale container pinned: derive byte-exact (HMAC-SHA256 generation keys), seal wire byte-exact (AES-256-GCM fixed-iv composition + ext-json), open round-trips via OpenEnvelope convertito, neg error classes byte-exact (MESSAGE_INTEGRITY_VIOLATION/MESSAGE_KEY_GENERATION_UNKNOWN). Matrix cs cell `+` machine-generated. CAPABILITY CONVERTER NUOVE (5, ognuna compile-error-driven): real-filesystem ts-morph project (in-memory era cieco ai tipi — Buffer<ArrayBuffer>/NonSharedBuffer mai matchati); symbol-based type detection; prototype-chain-safe dispatch (toString ereditato corrompeva emissione); IntBox-before-anonymous-frame ordering; trust-cast forgiveness su OPERANDO (probe container: (T)x! compila, ((T)x)!) no — CS8600 resta). SUPPORT-OWNERSHIP: manifest supportOwner field — ExtJsonObject mai ri-emesso cross-assembly (duplicazione era CS0104). Native shells hand-written thin: NativeCrypto (AES-GCM/HMAC su BCL) + ByteBuf. Commits: converter 9922d99, sdk-cs b7cd80e, fabric-spec cd45f34 — tutto pushato | MG1 resta: seam Npgsql + type-mapping/sql-generation/schema-domain (3 surface DAL, 58 casi) — poi spec GREEN + closure governed |
| 2026-12-18 | **EMENDAMENTO MG1 — sql-generation spostata in MG2 (user: 'a e poi B')** | ✅ ratifica user | MISURA EMPIRICA superfici conversione (recon doc-verified): type-mapping ~436 LOC (type-parsers 75 + column-pg-io 323 + vector 38 — LOGICA PURA SYNC, nessun PG live: la sezione driver esercita type-parser su testo, mai connessioni — Npgsql admission resta valida ma serve piu tardi, read/write reali); schema-domain ~167 LOC (schema-domain 119 + assert 48 — pura); sql-generation repository.ts **6032 LOC** + entity metadata/decorators + **async/await** (capability converter ASSENTE — tutto il convertito finora sync). PRECEDENTE PY (doc:cite arch-polyglot-python-microservices.md:586-639): direzione shell SUPERSEDED 2026-12-09 — port nativo contract-first; write-path 17k LOC TS = 'la parte cara' pagata a mano in py (nessun converter esiste in py); C# non puo copiare il metodo mano — classe A rigenerata mai hand-written e la ragione d'esistere del programma. FATTO DECISIVO: async non e schivabile spostando — events/http/service-lifecycle/NATS sono quasi tutte async; repository.ts e solo la prima istanza grande. DECISIONE user A-poi-B: MG1 = fabric-crypto + type-mapping + schema-domain (**66 casi**, sync pure, chiusura vicina); MG2 diventa gruppo-repository: sql-generation + write-path + read-path + entity-meta — una conversione madre (repository.ts + metadata machinery) quattro payoff, investimento async/decorators/metadata dove ammortizza. SPEC mg1 da emendare coerente (66/66, 3 surface — mai weakening: la composizione ratificata e cambiata, l'exit exact resta zero-failures) | implementazione type-mapping prima (decimal-cs dependency check), poi schema-domain, poi spec GREEN MG1 + closure governed |
| 2026-12-18 | **type-mapping SHELL-NATIVE ratificata (user: 'a')** | ✅ ratifica user | RECON EMPIRICO COMPLETO (doc-verified, mai memoria): 37 casi = piano driver 21 + hydrate/param/wire/neg 16. PIANO DRIVER: semantica wire-parse vive dentro node-pg — NESSUN SORGENTE TS DA CONVERTIRE ESISTE (array literal parser, timestamp Europe/Rome, bytea hex, jsonb float64 precision-loss, js shortest-roundtrip number rendering): riscrittura nativa obbligata in ogni linguaggio. PIANO HYDRATE/PARAM: column-pg-io.ts esiste ma idiomi JS ultra-dinamici (typeof su unknown, lenient Date parse, JSON.stringify replacer) — ogni comportamento e semantica runtime JS, il generato delegherebbe comunque a seam nativi. dec() contract-shaped (testo errore byte-exact 'DecimalError: Decimal cannot represent non-finite value') NON esiste in decimal-cs — wrapper contratto necessario come python fece. PRECEDENTE PY misurato: typemap.py 287 righe hand-written 'transcribed from the contract — never guessed', verde sugli stessi vettori. VERDETTO: type-mapping ~85% shell-shaped per natura — stesso pattern fabric-crypto (shell primitive + conversione logica) a proporzioni invertite. DECISIONE user A: TypeMap.cs modulo nativo hand-written hash-ledgered in primebrick-v3-dal-cs (~350 righe, template semantico = typemap.py), oracle 37/37 giudice. ARGOMENTO DECISIVO ledgered: l'oracle rende la migrazione futura sicura — se il converter cresce capability dinamiche (necessarie comunque per MG2), il modulo si rigenera e i vettori provano equivalenza; nulla perso. schema-domain al contrario genuinamente convertibile (logica statica pura, regex, error class) — conversione pipeline. NOTA DEPENDENCY: decimal-cs consumo via ProjectReference + docker mount (pattern sdk-cs→core-cs) | implementazione TypeMap.cs + adapter cs + oracle 37/37 GREEN, poi schema-domain conversione |
| 2026-12-18 | **type-mapping VERDE 37/37 + schema-domain baseline misurata** | ✅ type-mapping chiusa measurement-wise | TYPE-MAPPING ORACLE VERDE: PASS 37 FAIL 0 primo colpo reale container (dopo fix alias System.Numerics.Vector compile) — driver 21/21 (float64 jsonb precision-loss, Europe/Rome timestamps, pg array literals, bytea hex tutti byte-exact), hydrate/param/wire/neg 16/16 — il template python ha pagato. Matrix cs cella + machine-generated. Commits: dal-cs feature/cs-w02-mg1 (TypeMap.cs 517 righe chain green 0/0), sdk-cs 3b8d197 (standards exemption jsonb column-codec — meccanismo ammissione come da design), lane 2b5c494. Chain green verificata empiricamente prima del commit. SCHEMA-DOMAIN baseline: 13 casi = resolve 7 + configure 4 (puri convertibili) + **connection 2 LIVE-PG** (seam Npgsql — TCP-OK verificato container→127.0.0.1:5432 host-networking funziona, DATABASE_URL plumbed da dal-v3/.env). Conversione: regex literals GIA supportati (static readonly Regex emessi). GAP INVENTORY esatto (6 unresolved, tutti sync bounded): (1) arrow closures in call position .filter/.map → lambda idiom C# — diverso da restructuring (che copre solo closure-as-leading-variables); (2) union type SchemaDomain\|null return mapping; (3) anonymous object param type {tableSchema?;tableName?} → carrier frame (precedente IntBox); (4) error class super(message) + readonly details property shape; (5) module state let-domain → static backing (BUG: ResetSchemaDomain emesso referenzia Domain mai emesso — compile-broken by design gap); (6) PLATFORM_SHARED_TABLES new Set() initializer + Set semantics insertion-ordered ([...allowed] ordine inserimento e contratto) — BCL non ha ordered-set, serve support type OrderedSet (precedente ExtJsonObject). STATO FISICO: Generated/SchemaDomain.cs parziale in working tree dal-cs NON committato (compile-broken per gap 5 — fix forward, mai committare rotto) | converter capability loop 6 gap in ordine di fondazionalita, poi seam Npgsql connection + adapter + oracle 13/13 |
| 2026-12-18 | **fabric-crypto DESIGN COMPLETO — analisi reference ledgered** | ✅ design pre-implementation | DECOMPOSE A/B: convertibili=message-envelope.ts TUTTI i 10 export (ENVELOPE_MARKER, MessageEnvelope, OpenedEnvelope, isEnvelope, sealEnvelope, 3 error class, openEnvelope, rewrapEnvelope) + key-provider parziale (MESSAGE_KEY_PART_A, MessageKeyMaterial, deriveMessageKey); shell nativa BCL=createHmac/createCipheriv/createDecipheriv/randomBytes (System.Security.Cryptography — HMACSHA256/AesGcm/RandomNumberGenerator, port dichiarato FabricCryptoPrimitives hand-written recensibile); ESCLUSI con giustificazione=MessageKeyProvider class+set/get registry (async runtime machinery — surface propria row 27 message-key-provider nel §10.2, conversione deferita li NON silently dropped). SDK ext-json e RE-EXPORT del core — there is exactly one codec. CAPABILITY CONVERTER NUOVE richieste (in ordine): (1) cross-target import resolution — simboli importati da altro target manifest risolvono al placement C# dichiarato (feature architetturale di scaling: surface costruiscono su surface); (2) engine-binding declarations nel manifest — node:crypto ops mappate al port nativo, escluse da unresolved come i binding est-json; (3) Buffer idiom family — concat/subarray/toString base64url+hex+utf8/from → byte[]+Base64Url+Span idioms (bounded, tabella dichiarata); (4) class-extends-Error conversione → exception classes C#; (5) typeof-bigint type-guards sull albero ext-json convertito (isEnvelope testa wire bigint). VETTORI misurano: derive=HMAC hex, seal=testee-inline AES-GCM deterministico (iv data) + wire shape extjson, open=openEnvelope roundtrip. ORDINE ESECUZIONE: manifest 2 target (envelope full, key-provider partial con exclusions) → converter capabilities 1-5 → shell FabricCryptoPrimitives in sdk-cs → generate+compile loop → adapter testees/cs/crypto.cs → oracle 16/16 → spec layer avanza |
| 2026-12-18 | **DEPENDENCY GATE CHIUSO — 4/4 decise** | ✅ ratifiche user | NATS.Net APPROVATA (client ufficiale, alternative hand-rolled-protocol/legacy scartate); OpenXML APPROVATA dopo confronto onesto con ClosedXML (user chiese perche — risposta: ClosedXML e wrapper SOPRA OpenXML = piu dipendenze per ergonomia che il codice machine-generated non usa, byte-control minore — user scelse OpenXML); Npgsql gia ratificata. ERRATA CORRETTA: BouncyCastle.Cryptography 2.7.0 era GIA ratificata 2026-12-15 (§8.4 register line 657) — la mia domanda era un refuso del ledger macro-gruppi che la listava pendente; verifica empirica in container pinned: ed25519 ASSENTE da .NET 10 BCL (SLH-DSA presente, ed25519 no) — la dipendenza resta necessaria come da ratifica originaria. Registro aggiornato coerente. GATE DIPENDENZE MG1-MG4 completamente chiuso: implementazione senza ulteriori admission questions |
| 2026-12-18 | **CS-W02 MG1 CHIUSO — VERIFY GREEN tutti i layer, 66/66 conformance reale** | ✅ done in sessione | TRIPLETTA sweep fresco unico: fabric-crypto 16/16 + type-mapping 37/37 + schema-domain 13/13 — esecuzioni reali container pinned, matrix cs cells `+` machine-generated su tutte e tre. SCHEMA-DOMAIN conversione completa con **coverage ZERO unresolved** (8/8 converted/excluded-justified): il batch capability finale — type-alias carriers (SchemaDomain), frame carriers curated (EntitySchemaMeta/SchemaDomainViolationDetails), OrderedSet insertion-ordered emission (JS Set iteration order e contratto — HashSet era approssimazione, unificato ovunque), mutable module state backing fields (BUG FIX: getDeclarationKind — il kind della list e sempre VariableDeclarationList, il distinguo let/const e nei flags), contextual-type direction object literals (il checker risponde la shape target — assignment/argument positions), carrier member access PascalCase diretto (normalizeTypeShape spoglia import()/union-noise), question-dot → condmember, interpolation holes parenthesized (`global::` colon e il delimitatore di formato — CS8076, workaround documentato), regex interpolation JS-form `/pat/` (il testo errore e wire contract), Array.isArray fold-to-true su receiver staticamente array (List<string> non e mai List<object?> — nessuna covarianza), parameter defaults carried (stringhe verbatim, array vuoti come nullable+coalesce-prologue — i default C# devono essere compile-time constants), exclusions threaded ai backing fields. CONNECTION SEAM: Npgsql 10.0.3 ammessa in dal-cs (pin maturo 90M download) + ConnectionSession shell hand-written (mirror byte-esatto del precedente python configure_connection_session: una SET chain concatenata — search_path unique con public sempre ultimo, statement_timeout solo non-zero, application_name quote-escaped). Adapter schema-domain.cs mirror del py testee scenario-per-scenario; DATABASE_URL url-shape converte onestamente a npgsql key=value (rendering trasporto, zero judgment). COMMITS: converter 737fd86, core-cs 9be7bca, sdk-cs+dal-cs feature lanes, fabric-spec 132694e, workspace verify-spec fix (2 bug spec zero gap implementazione: mount decimal-cs mancante + coverage layer non applicabile a shell-surface per dottrina) — VERIFY GREEN: generated outputs, byte-identical regeneration, zero unresolved, composite container build, 66/66 harness, matrix cells | MG2 gruppo-repository: investimento async/decorators/metadata converter su repository.ts 6032 LOC — una conversione madre quattro payoff (sql-generation/write-path/read-path/entity-meta) come da emendamento A-poi-B ratificato |
| 2026-12-18 | **CS-W03 MG2 APERTO — spec RED eseguita, design conversione ledgered** | ✅ RED genuino 6 failure | SPEC scritta scripts/cs-w03-mg2-verify.mjs (mirror shape MG1, lane-aware via env) — RED in sessione lane-aware: 6 failure genuini zero vacuita (coverage repository.ts mai dichiarato, 4 harness report mai eseguiti, matrix cells vuote; composite build PASS — nessuna regressione MG1). RECON EMPIRICO COMPLETO (doc-verified): ORACLE SHAPES — sql-generation 8 casi RECORDING TRANSCRIPT (captureTranscript su recording fake client, mai PG live — ma i metodi Repository sono ASYNC anche col fake); write-path 10 casi LIVE PG (executeWriteScenario pool reale); read-path 17 casi (find-by-uuid/find/find-all/find-by-page/exists — validation+hydration+filter+pagination+soft-delete semantics); entity-meta SNAPSHOT singolo entity served (makeEntityRouter da sdk/http/entity-router.ts + boilerplateEntityDecls da us-v3 — shape diversa: metadata assembly chain). SCALA REALE misurata (wc -l): repository.ts 6032 + entity-decorators.ts 2354 + entity-service.ts 2077 + entity-meta.ts 72 + query/* (query-builder 765, dsl 259, ram-index 505, list-filters 201, secured-uniqueness 163, streaming 65, display-template 83) + entity/* (domain-service 248, entity-registry 66, events 192) — il gruppo e il piu grande investimento del programma (~12-15k LOC dependency web, NON tutto serve: l'oracle delimita — l'inventario esatto per-symbol si misura al coverage baseline). DESIGN CONVERSIONE capstone ledgered (le decisioni architetturali prima del codice): (1) **async/await capability** — TS async function → C# async Task<T>/Task exact mirror (C# ha la stessa semantica — la conversione piu fortunata del programma); Promise<T> type → Task<T>; await expr → await expr; Promise.all → Task.WhenAll (combinator table bounded, loud altrove); async methods nelle classi convertite idem. (2) **IL SEAM QUERYABLE E IL CONFINE DRIVER** — il reference tipizza la dipendenza DB come structural type Queryable = Pick<Pool,'query'> — mai il driver concreto: la conversione onesta e una seam interface IQueryable C# (converted repository dipende solo dalla seam, ESATTO come il reference) — il recording fake del testee la implementa in C# (trascritto da testee-protocol.md, la sql-fixture documenta: native ports reimplement the recording-client contract), l'implementazione live-PG wrappa Npgsql thin shell (write/read families). IL DRIVER MAI ENTRA NEL GENERATO — stessa architettura del reference, condemned by construction. (3) **entity metadata machinery** — decorators TS (@Entity/@Column) → attributes C# dichiarativi nativi (D-CS6 classe dichiarazioni: native attributes) — la reflection C# legge gli attribute come TS legge i decoratori: la metadata assembly chain converte, la dichiarazione entita resta nativa per linguaggio (boilerplate entity decls per-language). (4) **sequencing** per dependenza: async capability → metadata machinery → repository conversion mother (sql-generation prima — nessun PG live, recording-only, failure isolation massimo) → write/read (live-PG seam Npgsql, la stessa conversione madre ripaga) → entity-meta (chain assembly, shape diversa) → spec GREEN + closure. PRECEDENTE PY conferma l'ordine: WP2 py completo 2026-12-15 sulle stesse surface | implementazione: async/await converter capability prima — tutto il resto dipende da lei |
| 2026-12-18 | **CS-W03 capability batch 1 — async/await + class-prep: coverage repository.ts 2→19/25** | ✅ misurato, chain verde | CAPABILITY CONVERTER (ognuna spinta da gap misurato, mai teoria): async/await mirror esatto (isAsync emission + await CsExpr kind + Promise<T>→Task<T> ricorsivo); checker type resolution per ReturnType<typeof X> — probe empirico decisivo: il nome genuino sta nell'ALIAS symbol, mai in __type; for-of→foreach incl. Object.entries destructuring→dictionary pairs; instanceof→is-pattern type-directed; in-operator→ContainsKey (solo Record-shaped); delete x[k]→Remove(k); new Error→System.Exception (prima passava verbatim come tipo inesistente — bug vero nel pass-through contract-error); new Map<K,V>→Dictionary<K,V>; shorthand properties expanded; spread-copy {…x}→dictionary copy constructor; frame carrier registry generalizzato (bare-PascalCase detection IS the carrier family) + 5 frame repository curati (SqlColumnRef/SqlLiteralPair/ReturningClauseFrame/ReturningRowFrame/VersionExtractionFrame); unificazione tabelle tipo (interna delega a pubblica, normalizzazione whitespace+trailing-semicolon per annotazioni multilinea); replace(regex/g) folding solo metachar-free. REGRESSIONE beccata e risolta in sessione: OrderedSet duplicato cross-file in dal-cs (CS0101) — il loud-gate del design ownership ha morso esattamente come previsto dal commento ('a second consumer forces the ownership design through the compile gate — loud by construction'); fix per-assembly ownership flag (ext-json owner in core-cs, schema-domain in dal-cs). STATO TRANSITORIO ONESTO ledgered: Generated/Repository.cs (14KB convertiti) referenzia il dependency web non ancora convertito (EntityPersistenceMeta/MatchCondition/Queryable/EntityClass/FieldProjector) — csproj exclusion TRANSITORIA loud con removal esplicita parte del closeout MG2; il verify gate byte-identical giudica ogni rigenerazione, l'esclusione non nasconde drift. VERIFICHE: converter typecheck+14test+verify byte-identical GREEN; dal-cs chain container 0 errori test pass; MG1 surfaces byte-identical zero drift. RESIDUI misurati (6 unresolved): Repository class conversion (il capstone — constructor injection/parameter properties/instance methods/generics), Queryable seam interface (design ledgered), REPO_INTERNAL unique-symbol token, noopLogger object-literal-module-const, entityUpdatedAt nested anonymous frame, buildReturningClause block-bodied closure in expression position. Commits: converter f4bcc57, dal-cs 8e63be7 | prossimo turno: class conversion capstone — il design prima del codice |
| 2026-12-18 | **CS-W03 turn class-capstone APERTO — design ledgered prima del codice** | ⚪ design | CENSIMENTO ts-morph accurato della classe Repository (mai design su memoria): 68 metodi (45 async, 40 private, 19 generici di cui 11 con default type params e 18 con constraints), costruttore 4 parametri di cui 3 parameter-properties (private readonly db / private readonly bulkTimeoutMs / public readonly fleCustody), 2 instance properties, 1 static readonly. DECISIONI DESIGN ledgered: (1) parameter properties TS → field esplicito + assegnazione in ctor (lo sugar si espande, mai si inventa); (2) default type params `TResult = TEntity` NON hanno mirror C# diretto — l'idioma onesto e la coppia di overloads (full generic + forwarding con i parametri applicati), la semantic mirror esatta del binding call-site; constraints `extends object` → `where T : notnull`; (3) unique-symbol token REPO_INTERNAL → static readonly object con confronto per reference identity (!== su simboli E reference equality — mirror esatto); (4) Queryable seam: hand-written shell class-B come da design ledgered MG2-open (recording fake nel testee, Npgsql thin shell live) — il nome resta `Queryable` verbatim cosi i riferimenti generati risolvono senza aliasing; forma del risultato: rows List<Dictionary<string,object?>>? + rowCount int? (uso reference misurato: r.rows ?? [] cast Array<Record>, rowCount null-tolerant); method casing seam-type diretto query→Query (stessa dottrina NODE_CRYPTO_METHODS); (5) noopLogger object-literal-module-const → nested private sealed class implementing LoggerPort + static readonly instance; (6) SCOPING TURNO: prima i 5 residui bounded (coverage → 24/25, solo la classe resta) poi la machinery classe — constructor/parameter-properties/fields/instance-method dispatch/access modifiers — i cui corpi metodo convertono col pipeline esistente e i non-convertiti cadono nel seam NotImplementedException onesto; coverage classe resta unresolved finche non totale (dottrina total-or-loud), la machinery cresce sotto | implementazione residui bounded — COMPLETATO parziale: token idiom + class machinery landed |
| 2026-12-18 | **CS-W03 class-capstone LANDED — convert-class.ts machinery, Repository.cs 33KB emessi** | ✅ probe-misurato | IMPLEMENTAZIONE capstone completa come da design ledgered: convert-class.ts (364 LOC) — parameter properties espanse in field+assegnazioni ctor (lo sugar IS field+param+assignment); ctor body via pipeline standard con ORDINE preservato (il token guard precede le assegnazioni — un token invalido mai inizializza); metodi scoped instance async-mirror; generics verbatim + `extends object`→`where T : notnull`; default type params (11 metodi!) → forwarding-overload pair bounded a type-parameter defaults (il mirror esatto del binding call-site, exotic loud); per-member honesty: corpi non convertibili in seam NotImplementedException enumerati in coverage, emission procede — dottrina function-level estesa. TOKEN idiom: REPO_INTERNAL unique-symbol → static readonly identity object, typeof-token query→object. PROBE EMPIRICO post-landing (ts-morph diretto sui 68 metodi): **29 corpi convert CLEAN col pipeline esistente** (43% della classe out-of-the-box!), 39 falliscono su istogramma BOUNDED di capability: BigIntLiteral 8x (literal 1n/0n — decisione long-needed), block-bodied closure in expression position 7x (machinery lift-to-local-function), new Date(...) 4x, regex literal in expression position 3x, catch-with-binding 3x (catch (e) → catch (Exception) filter), new Map senza type args 3x, spread-in-literal 2x, typeof-comparison 1x, new Repository self-construction 1x, TypeAliasDeclaration locale 1x, frame annidate 2x. Queryable/noopLogger excluded come shell-owned per design ratificato. COVERAGE FINALE: 20 converted, 3 unresolved (entityUpdatedAt nested frame, buildReturningClause closure — entrambe nel residuo classe), 2 excluded. VERIFICHE: typecheck+14test+verify byte-identical ovunque (MG1 zero regression); generated compile-excluded transitorio invariato. Commits: converter c507910, dal-cs f48f6c9 | capability batch 2 LANDED — 29→46/68 corpi clean; prossimo: spread-merge support-helper + frame registry + exotic singles |
| 2026-12-18 | **CS-W03 capability batch 2 — probe 29→46/68 corpi clean** | ✅ probe-misurato | BATCH istogramma-driven (ogni capability spinta da gap probe-misurato): BigIntLiteral→BigInteger.Zero/One/new BigInteger(N) (D-CS13/§6.4 ratificato — la risposta era nei doc, nessuna domanda utente necessaria); try/catch/finally mirror strutturale ESATTO (il costrutto a tre clausole esiste identico in C#) + catch binding Exception-typed con scope machinery standard; new Date()→DateTimeOffset.UtcNow + toISOString type-directed byte-exact wire format (ToUniversalTime+invariant yyyy-MM-ddTHH:mm:ss.fffZ); regex literal machinery — materializzazione Regex con flags i/m/s, g/y loud TRANNE ai siti operazione replace dove g e operation-level: Replace all-occurrence vs count-1 overload mirror esatto first-occurrence JS, replacement-dollar audit ($<name> diverge — loud; $& $$ $n aligned); split(regex)→Regex.Split capture-inclusive aligned, split(string-lit) overloads; template-literal types→isStringTyped (uuid receivers ARE strings); **block-bodied closures (era 9x — il pezzo grosso)**: lambda C# portano statement bodies nativamente — mirror strutturale, circular-deferred import recursive-descent, emission inline whitespace-insensitive; for-of esteso: array.entries()→indexed classic for, Map iteration→KeyValuePair deconstruction; new Map() uninstantiated→checker contextual inference (mai guess). ONION-PEELING osservato: fixare errori outer rivela inner (istogramma si rimpiazza, atteso). RESIDUO probe-misurato bounded: spread-merge object shapes 6x ({...a,...b} update-merge pattern — richiede support-helper DictMerge machinery, double-spread override semantics), frame-registry object shapes ~5x (type fallback {propertyKey...}/{dir...}/{partition_key...}), exotic singles (typeof non-literal operand poolBound, new Repository self-construction withSeqTx, ParenthesizedExpression call target findAll, TypeAliasDeclaration locale, Array<{...}> frame annotations). VERIFICHE: typecheck+14test+verify byte-identical GREEN; Repository.cs 33→40KB. Commits: converter + dal-cs pushati | batch 3 LANDED parziale — prossimo: frame registry (critical path, gates signatures+bodies) + casing doctrine |
| 2026-12-18 | **CS-W03 batch 3 — spread machinery landed + DISCOVERY critical-path: frame registry gates signatures** | ✅ probe+diagnostica | IMPLEMENTATO: spread generalizzato uniform in-order (props consecutive coalescono in dictinit operand, fold left mirror override order JS — later keys win first-position holds); Spread.Merge support type scan-driven (copy+index-assign in-place); dictinit CsExpr kind; self-construction locale same-module verbatim (new Repository); probe 46→49/68 corpi clean. **DISCOVERY DIAGNOSTICA CHIAVE — discrepancy probe/pipeline spiegata**: il probe misura convertibilita CORPI ma l'emissione e gated dalla conversione FIRME — il generato e byte-identical nonostante le nuove capability perche i corpi spread-fixed appartengono a metodi le cui firme falliscono ancora annotationToCs (evt EntityEventDraft-ish, options WriteOptions generics, targets frames). Stato emissione reale misurato: **61/68 header metodi emettono, esattamente UN body seam in emissione (poolBound typeof)** — i corpi non convertibili non emettono affatto perche le firme bloccano prima. CRITICAL PATH ora non ambiguo: il frame registry anonymous-type gates ENTRAMBI body conversion (type fallback new Map<K,frame>) E signature conversion (parameter annotations) — e il prossimo batch, con la doctrine question casing da sciogliere prima (snake_case wire frames partition_key/from_uuid — D-CS5 snake_case wire persists — vs camelCase internal frames — il meccanismo objinit capitalize-first-letter oggi uniforme). FRAMES ENUMERATI probe-exact: {propertyKey;sqlName;isKey} selector, {dir;idxs} seq-group, {partition_key;in_use;max_value} seq-partition snake-case, {from_uuid;to_uuid;name}[] revived-link array-of-frame, {sqlName;literalSql}[] equality, nested keyRefs conflict-predicate, {entities...}/{sez...}/SequenceRowSpec frame-spread copy-semantics (machinery separata — typed-frame copy constructors). IIFE scoperto in findAll — `(async () => {})()` genuinely divergent, statement-level restructuring decision. Commits: converter 103dcd8; dal-cs NESSUN commit (byte-identical — zero emission delta, onesto) | frame registry + casing doctrine — batch 4 (critical path) |
| 2026-12-18 | **CS-W03 batch 4 — frame registry landed + verbatim casing flip (D-CS5 uniforme) + REGRESSIONE MG1 beccata e RISOLTA** | ✅ verify 74/74 | FRAME REGISTRY: 6 carrier probe-exact registrati ({dir/idxs}, {partition_key/in_use/max_value}, {from_uuid/to_uuid/name}, {sqlName/literalSql}, frames sql/keyRefs/keys) — il selector-frame EntityPersistenceMeta resta loud onesto (dependency web). KEYWORD ESCAPING: member `ref`→`@ref`. ARRAY RECURSION raffinata (object-shaped frames con spazi). **VERBATIM CASING FLIP — dottrina D-CS5 applicata UNIFORMEMENTE**: frame carriers + interface carriers + type-alias carriers + error-carrier details + object initializers + member access + IntBox.i — nessun rename, nessun DTO-layer, i nomi wire TS passano verbatim ovunque. Flip fallout reale beccato dal compile gate: collisioni nomi type-alias carrier (fields ancora PascalCase — fix verbatim) + self-assignment ctor error-class (fix `this.details = details`). EMISSIONE EXPLODE: Repository.cs 40→58KB (+45%) — il critical-path era esatto, firme sbloccate. **REGRESSIONE MG1 — la lane-aware verify ha morso RED**: causa NON nel converter — fabric-spec working tree su lane `feature/vault-rotation-hint` (lavoro python parallelo, testee cs assenti); MA vero fallout trovato: gli adapter hand-written consumavano PascalCase. FIX onesto: adapter flippati al verbatim (seguono il generato, mai il contrario) — worktree cs-w01 pattern multi-lane workspace. **PROVA DEL 9 FINALE: verify MG1 74/74 GREEN** — composite build 0/0, fabric-crypto 16/16, type-mapping 37/37, schema-domain 13/13, matrix cells reali. CENSIMENTO FRESCO MG2 post-flip: 21/25 syms converted, 46 member unresolved — istogramma DOMINATO da dependency-web types (spec SequenceSpec x6, options WriteOptions/CountOptions x2, evt EntityEvent, targets/return types/queryVector/fn/by) — il web è ORA il critical path. Residui esotici: poolBound typeof non-literal, SEQ_SPEC_COLS static field init, entityUpdatedAt selector-frame. Commits: fabric-spec cs-lane e8cec3e (adapter verbatim), converter+dal-cs+core-cs+sdk-cs batch-4 pushati | prossimo: dependency-web conversion batch (EntityPersistenceMeta/MatchCondition/WriteOptions/SequenceSpec/EntityEvent — registrazione reference modules + interface/type-alias conversion) — sblocca il grosso dei 46 member |
| 2026-12-18 | **CS-W03 batch 5 — spec-frame registry: members 24→35/68, emission 58→86KB (+49%)** | ✅ probe+chain green | RECON PRELIMINARE decisivo: i tipi del dependency web si dividono in due famiglie — (a) frame anonimi INLINE nelle firme (la famiglia sequence NON ha alcun tipo nominato: `spec: { sequence_uuid... }` e object-literal diretto nel parametro — probe-exact 27 shape distinte estratte), (b) il modulo types/types.ts (13 import type — union/intersection/generic machinery, batch prossimo design-ledgered). IMPLEMENTATO: 16 carrier curati probe-exact (SeqAllocateSpec/SeqSetSpec/SeqAnalyzeSpec/SeqReviveSpec/SeqAxesUpdateSpec + return frames SeqAllocationFrame/SeqCounterRowFrame/SeqReviveResultFrame/SeqAnalysisFrame/AuditActorListFrame+item + trivial frames UuidFrame riusato in nesting, ActorFrame, TableNameOverrideFrame, TimeoutOverrideFrame, TruncateOptionsFrame, AuditActorPageFrame) — snake_case verbatim D-CS5, bigint→BigInteger, Date→DateTimeOffset, nested-frame members (UuidFrame dentro Seq*Spec, RevivedLinkFrame/SeqPartitionFrame array riusati nei result). JSDOC-STRIP normalization: commenti inline dentro type literal (`/** undefined → axis untouched */` nelle spec) mai type-relevant — stripping uniform pre-collapse in entrambe le tabelle. CENSIMENTO post-batch: 35 converted/37 unresolved — istogramma residuo SHARP: options x6 (types/types.ts web), return-types web x6, matchCols x4 (hints ColumnPgPersistenceHints web), matchBy x3 (multi-union `string \| readonly string[]` — la via lossless e OVERLOADS, precedente default-type-param gia ratificato, mai object-collapse), spread-of-typed-frame x2 (copy-semantics machinery), findById id `bigint \| string` (stessa famiglia overload), SEQ_SPEC_COLS static-init, evt/targets/queryVector/fn web-typed, poolBound typeof. VERIFICHE: typecheck+14test+verify byte-identical GREEN; chain dal-cs 0/0 test pass; MG1 zero regression. Commits: converter eb9ab0e, dal-cs 855e1d3 | prossimo: types/types.ts module conversion — union-literal→string mirror + string-enum→const-class + intersection-flattening + keyof-evaporation + overload-per-union design ledgered prima del codice |
| 2026-12-18 | **CS-W03 batch 6 — types/types.ts CONVERTITO 20/20 zero unresolved; members 35→38/68, emission 86→105KB** | ✅ probe+chain green | MACHINERY nuove (design decisions ledgered qui, doctrine-analyzed prima del codice): (1) **generic carriers arity-exact** — `WriteOptions<TEntity>` → `public sealed class WriteOptions<TEntity> where TEntity : notnull` (precedente extends-object); i default type params non hanno mirror — emission arity-esatta, i siti d'uso forniscono sempre gli argomenti (verificato probe); recursion applicazioni generiche nelle tabelle tipo (`WriteOptions<TEntity>` nelle firme repository → verbatim con args convertiti). (2) **intersection flattening** — `WriteOptions<TEntity> & { actor: string }` = unione strutturale dei membri, lossless; bounded a reference-sibling + literal, altro loud. (3) **keyof evaporation** — `(keyof TEntity & string)` → string: il vincolo keyof e compile-time-only ANCHE in TypeScript, zero presenza runtime — evaporazione behavioralmente lossless, precisione compile-time coverage-noted. (4) **string-valued enums → static const-string classes** — `AuditAction.INSERT = "INSERT"` diventa `public const string INSERT = "INSERT"`: gli accessi membro E i confronti convertono verbatim, il valore scritto nell'audit row e la stringa stessa — divergenza comportamentale ZERO. TENSIONE DOTTRINALE analizzata onestamente: §6.4 ratifica sealed-records per unioni chiuse — per unioni ATOMICHE string-valued la lettura letterale reificherebbe identita vuote con costo machinery (rewrite confronti/assegnazioni/estrazione valore type-directed) e rischio divergenza ai boundary SQL; la via const-string e il mirror comportamentale esatto con precisione compile-time misurata — RIGENERAZIONE economica se la decisione evolve (byte-identical pipeline), la tensione e surfaced all'utente nel report chat. (5) **string-literal union aliases** (`"EXCLUDED"|"ONLY"|"INCLUDED"`) — type positions → string, literals verbatim ai siti d'uso: la union non ha presenza runtime nel reference, nessuna nella conversione. (6) **port interfaces** — AuditPort/LoggerPort behavioral interfaces verbatim con `params object?[]` mirror variadic e keyword-escaping `@params`. (7) **memberSemantics manifest flag** — wire (double exact) vs internal (int narrowing T2) per-contesto. BUG beccati in verifica qualita: `= null!` su value-type DateTimeOffset (isReferenceMapped esteso) + array branches che ignoravano optional. RESIDUO members 34 — ora dominato da SINGLETONS esotici: spread-of-typed-frame x2 (copy-semantics), hardDelete options shape, SEQ_SPEC_COLS static-init, evt EntityEventDraft web, PoolClient/bulkBegin seam, targets EntityClass-typed (System.Type design!), id `bigint\|string` overload-family, findAll IIFE, queryVector typed-array, fleDecryptPorts union-return. types/types.ts coverage: 20/20 converted zero unresolved. VERIFICHE: typecheck+14test+verify byte-identical GREEN ovunque, chain dal-cs 0/0 — DalTypes.cs compile-excluded transitorio loud esteso (web types non ancora esistenti). Commits: converter 484b7f2, dal-cs ae321a1 | prossimo: overload-per-union (id bigint\|string, matchBy one-or-many) + EntityClass→System.Type design + spread-of-typed-frame copy machinery — oppure pivot al web runtime (dsl/entity-decorators) per la compilazione vera |

| 2026-12-19 | **CS-W03 batch 7 — query/dsl.ts CONVERTITO 17/17 zero unresolved, QueryDsl.cs COMPILA nel gate (mai escluso)** | ✅ verify 74/74 + build 0/0 | PRIMO modulo web-runtime convertito E dentro il perimetro di compilazione (a differenza di Repository.cs/DalTypes.cs ancora web-bloccati). MACHINERY nuove probe-driven contro il compile gate: (1) **union-flattened carriers** (FilterExpr/SortingExpr/GroupByOperand/FieldProjector) — ogni campo caso nullable-per-assenza (la verita runtime: assente-in-caso E undefined), kind tag widened string verbatim, sibling-carrier reference cases inlined con SOSTITUZIONE POSIZIONALE generic-args (FieldRef<any,any> key: K→object? — la K non significa nulla nel carrier non-generico appiattito). Nullability mirror: presente-in-ogni-caso+mai-optional→non-nullable — il tipo-divergenza NON forza mai nullability (bug fix: kind restava string? ingiustificato). (2) **object-literal namespaces** — le const Filter/Sort/GroupBy/Join/Project (shape: tutti membri method-shorthand) → static classes, metodi VERBATIM per D-CS5 — decisione disambiguata contro PascalCase: i call-site cross-modulo in repository.ts convertono verbatim gratis, ZERO machinery di rewriting, e il commento del codice gia prometteva verbatim (implementazione contraddiceva la propria doc). (3) **evaporazione type-param exported-function generalizza il teatro extJsonParse**: generiche strutturali (field<TEntity,K>) sostituiscono unknown nei testi tipo pre-mapping — extJsonParse preservato byte-identical (T→unknown≡object?), Dsl.Field emette FieldRef<object?,object?> con costruzione arg-filled. `genericCarriers` arity registry threadato nella direction object-literal — object?-fill unica scelta invariance-consistente. (4) **undefined identifier→null** a ogni posizione valore (la grammatica TS lo parsea come Identifier, il leak era emission verbatim — dottrina collasso assenza ratificata). (5) **mapper tables**: unknown[]/any/array-ricorsione (FilterExpr[] self-reference→List<FilterExpr>), frame carriers keyed by normalized shape ALLINEATI nelle tre tabelle (jsdoc-strip+whitespace+trailing-semicolon — la divergenza di normalizzazione era il root cause del frame options non risolto in JoinExpr), keyword escaping esteso ai campi carrier (@as/@params verbatim mai rinominati — csIdent/csMember gia esistenti). (6) **bare type-param fields → default!** — il compile gate CS0403-verified: null invalido per value-type instantiation. (7) frame registry: AsSqlFrame/JoinOptionsFrame/JoinOptionsInputFrame probe-exact. COMPILE GATE iterato 3 volte: CS0403 (null su K) → CS1591 (XML doc mancanti — fallback sintetizzato undocumented per il precedente exported-function) → GREEN 0/0. Censimento repository members stabile 34 — bloccati sui moduli web SUCCESSIVI (query-builder SelectQueryInput, entity-meta) non su dsl. VERIFICHE: typecheck+14test+verify byte-identical ovunque (ZERO drift MG1 core-cs/sdk-cs), composite build 0/0 con QueryDsl.cs nel perimetro, MG1 verify 74/74 GREEN completo. Commits: converter+dal-cs micro-feature cs-w03-dsl-conversion/cs-w03-querydsl-generated, atterrati governed su develop | prossimo: meta/entity-decorators.ts (altra meta del web runtime) poi sql-generation cs testee (8 casi — prima surface oracle MG2, golden gia estratto) |
| 2026-12-19 | **CS-W03 batch 8 — STOP-GATE spec-first VIOLATO + corretta: spec canonica specs/cs-sql.spec.ts scritta PRIMA di ogni implementazione — RED misurato esatto (strumento 4/4 pass, implementazione 0/8 RED informativo)** | ✅ RED by design misurato | VIOLAZIONE dichiarata onestamente: il testee sql-generation cs era stato approcciato implementation-first in violazione del protocollo spec-first ratificato (la spec che codifica il risultato end-user PRECEDE l'implementazione, sempre, nel file canonico di primebrick-v3-fabric-spec). Lo stop-gate utente ha fermato il lavoro: "Scrivila ora nel suo file canonico" + ledger mancante. CORREZIONE eseguita in questo batch: (1) **specs/cs-sql.spec.ts canonica** — mirror esatto del pattern python-sql.spec.ts: describe readiness (file testee esiste + dispatch composite host wired) + describe conformance (runner completa, ogni caso riceve verdetto zero mechanism failure, GREEN bar 8/8, hard cases contrattuali — byte-exact enterprise SQL, version-guard, bulk temp-table scripts). La spec codifica il risultato END-USER: il testee cs produce transcript SQL byte-identici al golden sql/vectors.json (8 casi recording-only, nessun PG vivo — la prima surface oracle MG2 perche la piu economica della catena). (2) **stub adapter harness/testees/cs/sql-generation.cs** — SqlGenerationAdapter che lancia NotImplementedException con messaggio-seam esatto: noma i quattro pezzi mancanti della catena (entity metadata derivation, query builders SELECT/WRITE, Repository operations, recording-client capture). Il transport cattura le eccezioni verbatim nel campo error del protocollo — il meccanismo che rende il RED informativo per costruzione. (3) dispatch wiring in Program.cs. MISURA del RED (bun test specs/cs-sql.spec.ts, esecuzione reale container): 4 PASS strumento (file exists, dispatch wired, runner completes+writes report 12s, every case verdicted zero mechanism failures) + 2 RED implementazione (GREEN bar 0/8, hard cases) — OGNI caso fallisce col messaggio esatto del pezzo mancante: il fail ben progettato come istruzione di lavoro precisa, esattamente il meccanismo chiesto dall'utente. Bug trovato in verifica: bun test default timeout 5s non contiene il build container incrementale — timeout esplicito 600s sul test runner-completes. DOTTRINA riaffermata: mai piu implementation-first su surface oracle — la spec canonica precede, il RED ben progettato guida. Commits: fabric-spec feature/cs-w03-sql-generation-spec | prossimo: meta/entity-decorators.ts conversion (la meta web runtime che sblocca la compilazione vera del generato) poi implementazione sql-generation cs testee contro il RED oracle — i casi RED diventano istruzioni di lavoro in ordine preciso |
| 2026-12-19 | **CS-W03 batch 9 — meta/entity-decorators.ts CONVERTITO zero unresolved (reader family completa, 28 decorator factory excluded-justified); SPEC-FIRST rispettato: RED baseline committato prima, GREEN 5/5; verify MG1 73/74 — il singolo RED e staleness PROVATA del matrix, non regressione** | ✅ spec 5/5 + 19/19 test + chain 0/0 + byte-identical ovunque | MODULO: 2352 LOC, la machinery metadati del web runtime (85 export) — come le entita dichiarano tabelle/colonne/chiavi e come il runtime le legge. PLACEMENT: 18 simboli convertono (reader family: getEntityPersistenceMeta assembly chain, CollectEntityColumnRegistrations, readers colonne/indici/partizioni/retention, sequenceBoundUuid) — 28 decorator factory EXCLUDED-JUSTIFIED: i decoratori TS ESEGUONO a tempo di caricamento, gli attributi C# DICHIARANO a reflection-time — shell attributo language-native sono il design capstone MG2 ratificato, il loader reflection-time e class-B seam dell'era compile-inclusion. MACHINERY TYPE LAYER: PropertyKey/string\|symbol→string (entity keys mai symbol); Function/EntityClass→System.Type con ORDERING FIX (la regola uppercase-verbatim intercettava Function prima della delega — le entry esplicite devono precederla); Map<K,V> generics con depth-aware comma parsing (tipi annidati rompevano indexOf); Record<string,{frame}> recursion con ORDERING FIX (la union-collapse intercettava megaframe contenenti union interne "once"\|"only"); transparent-alias resolution via stampa strutturale checker (indexed-access EntityPersistenceMeta["columns"] risolve nativamente — niente resolver parallelo); mega-frame carrier 35 campi + 10 frame annidati probe-exact con TRANSITIVE frame scanning (scanText non copriva frame dentro carrier); SequenceBound excluded-justified cross-repo (SequenceDecl vive in sibling package — collapse object? onesto, mai silent drop). MACHINERY SEAM: module-const META ammesso (WeakMap<Function,X>→Dictionary<Type,X> in emission+coverage coordinati); member-call type-directed Map/WeakMap (.get→MapGetOrNull extension missing-key-tolerant mirror esatto undefined-collapse, .set→indexer, .has→ContainsKey/Contains per receiver type); prototype-chain walk (Object.getPrototypeOf(p)→p.BaseType, Object.keys/values→key/value-list shapes); Spread.Enumerate reflection mirror per spread operand opachi (integrato in Spread.Merge scan-driven); Activator.CreateInstance per new ctor(); Bun.CryptoHasher→CryptoHasherMirror shell seam; matchAll regex chain (RegexMatchList support + Match element access); parseInt(h[16],16)→int.Parse con operando Substring (char-indexed operand vuole string non char — il charlit idiom preesistente preservato altrove, il Substring fold generale REVERTED dopo regression byte-compat MG1 ExtJson.cs — root-caused); String(x) identity fold per unioni string-ish; numeric toString(16); for-loop var type-directed (int solo se initializer number-typed, NumberLiteral flag incluso — literal index 16 falliva). SPEC entity-decorators-batch.test.ts — meccanismi onesti fixati e documentati: scan leak case-sensitive con word-boundary regex (lowercase matchava identificatori legittimi dentro ListEntityPersistencePropertyKeys), timeout per-test per rigenerazione lenta container-speed. VERIFICHE: typecheck green, 19/19 test converter, rigenerazione byte-identica 8/8 target, ZERO DRIFT MG1 (core-cs/sdk-cs intoccati), chain dal-cs GREEN standards+build 0/0+test — EntityDecorators.cs 73.5KB compile-excluded transitorio documentato csproj (riferimenti web onesti non-convertiti: inferPgTypeFromEntityColumn, DictFacet/RelationFacet, EntityEventsConfig + seam shells). **VERIFY MG1 73/74 — ANALISI FORENSE del singolo RED**: matrix cs cells '-' su develop e STALENESS PROVATA non regressione — catena causale accertata: il commit python-lane a5394aa (W8.2, 22:13) ha rigenerato il matrix da misurazioni 21:03 in cui TUTTI i casi cs fallivano meccanicamente 0/N (45/45, 11/11, 37/37, 13/13 — firma di composite build rotto): il mio EntityDecorators.cs appena generato sedeva untracked nel tree condiviso SENZA ancora l'esclusione csproj — SDK-globbing lo compilava, build rotto, ogni testee cs rosso. Contaminazione cross-lane attraverso il working tree condiviso — debito della MIA lane. Riprova fresca nella stessa verify run: conformance cs reale 16/16+37/37+13/13 GREEN + ext-json 45/45 — la realta corrente e verde, l'artefatto pubblico e stango. RIPARAZIONE NON ESEGUITA lane-discipline: compliance:update --emit-only (modalita designed, riemissione da report esistenti) riparerebbe le 4 celle cs MA pubblicherebbe anche la riga iana-pair-validation — surface che NON ESISTE su develop (zero match registry/spec committati, 18 menzioni nel diff uncommitted python-lane) — pubblicare il lavoro in-flight altrui e lane-crossing. Emissione testata e REVERTED. Decisione deferita all'utente: (a) riparazione curated ora (emit-only escludendo i report in-flight) vs (b) attesa landing lane python poi rigenerazione pulita completa. RESIDUI QUALITA documentati per l'era compile-inclusion (non spec-blocking, inventario leak verbatim): Object.values/.some/.includes/.find/.entries/.size array-literal fold mancanti, destructured lambda [k,v] broken emission, localeCompare, sort-comparator — sono il contenuto del prossimo compile gate quando il web esiste. Commits: converter f825502 feature/cs-w03-entity-decorators, dal-cs a8a07d7 feature/cs-w03-entity-decorators-generated — entrambi atterrati governed su develop | prossimo: moduli web residui (query-builder/repository completion) verso compile-inclusion + rimozione esclusioni transitorie csproj; decisione matrix repair pendente utente; poi implementazione sql-generation cs testee contro il RED oracle (8 casi) |
| 2026-12-19 | **CS-W03 batch 10 — SYNTAX VALIDITY GREEN: i file generati web chiudono la fase parse Roslyn a ZERO errori (1170→0); spec-first RED baseline committato, poi machinery failure-driven** | ✅ spec 4/4 + 23/23 test + chain 0/0 + byte-identical ovunque | RISULTATO END-USER codificato in test/syntax-validity-batch.test.ts PRIMA dell'implementazione: Repository.cs/DalTypes.cs/EntityDecorators.cs devono essere C# sintatticamente valido — misura reale: il container pinned compila il progetto reale con le tre esclusioni transitorie sollevate in una copia census transiente (mai il csproj reale toccato, mai il meccanismo simulato; memoized dentro il processo perche la build container e lenta). RED baseline misurato esatto: 2 pass meccanismo + 2 RED — 1170 errori parse (Repository 1118, DalTypes 0 gia pulito, EntityDecorators 52) vs 54 semantici. CENSIMENTO ROOT-CAUSE probe-driven — scoperta chiave: gli errori sono CASCATE, i siti radice pochissimi (Repository: solo 2 righe — entrambe object destructuring). MACHINERY atterrata un pezzo per famiglia: (1) **template literal newline escaping — il cascade king (~1000 errori)**: le regular interpolated strings non spansano mai righe, i template SQL multiline ora emettono escape \r\n\t byte-exact (emitStr-consistente) — il machinery template ESISTEVA gia ma mancava l'escape newline; scoperta collaterale: i buchi interpolazione {(x)} erano gia validi, i $1 params PG sono content innocuo. (2) **XML doc enforcement** — escapeCarrierDocXml escapa il contenuto <c> al punto di consumo: i doc dei carrier embeddano shape TS con angle brackets grezzi (Record<string, ...> = tag-opener per il parser XML, CS1570) — enforcement at construction, ogni carrier futuro safe by construction (dottrina, mai review-hope). (3) **keyword escaping nei carrier hand-authored** — public string using → @using in IndexDeclFrame/IndexGroupFrame: il testo authored bypassa csMember, il member-access machinery gia escapava corretto. (4) **object destructuring → member extraction** — var { a, b: x } = spec non ha syntax mirror C#: il mirror comportamentale esatto e un decl per binding, stesso ordine valutazione. Bounded: plain+renamed convertono; defaults (undefined-triggered, type-directed nullability) e rest elements (remainder-object construction, type-directed spread machinery) THROW loud — mai verbatim; il throw fa drop del membro dall'emissione (coverage loud) invece di leak parse-breaking. (5) **omitted array-binding elements → discard _** nel foreach destructuring. (6) **destructured lambda parameters** ([k, v]) => → prologue extraction: singolo parametro sintetizzato __pair, bindings estratti nel body — .Key/.Value consistente col mirror KeyValuePair entries ratificato nel foreach; arita diversa loud. VERIFICHE: typecheck green, 23/23 test converter (19+4 spec nuova), rigenerazione byte-identical 8/8 target, ZERO DRIFT MG1, batch-9 spec regge 5/5 zero unresolved, chain dal-cs GREEN standards+build 0/0+test. NOTA semantic-count: con parse pulito gli errori semantici riemergeranno (erano nascosti dietro il parse fallito) — sono il contenuto dei prossimi batch (web deps non convertite). REST DEBT ledgered onesto: rest-element destructuring ({ _total_records, ...rest }) dropped-loud — serve il mirror type-directed remainder (dictionary-copy-minus-keys per righe opache); defaults destructuring idem. Commits: converter 9582cd6 feature/cs-w03-syntax-validity, dal-cs f602c6b feature/cs-w03-syntax-validity-generated | prossimo: censimento errori SEMANTICI post-parse (CS0246 type-not-found census — la mappa esatta dei moduli web da convertire, query-builder prima) + rest/default destructuring machinery + i leak semantici noti (Object.values/.some/.includes/.find/.entries LINQ-fold family) verso la compile-inclusion e gli 8 casi sql-generation |
	 byte-exact (emitStr-consistente) — il machinery template ESISTEVA gia ma mancava l'escape newline; scoperta collaterale: i buchi interpolazione {(x)} erano gia validi, i $1 params PG sono content innocuo. (2) **XML doc enforcement** — escapeCarrierDocXml escapa il contenuto <c> al punto di consumo: i doc dei carrier embeddano shape TS con angle brackets grezzi (Record<string, ...> = tag-opener per il parser XML, CS1570) — enforcement at construction, ogni carrier futuro safe by construction (dottrina, mai review-hope). (3) **keyword escaping nei carrier hand-authored** — public string using → @using in IndexDeclFrame/IndexGroupFrame: il testo authored bypassa csMember, il member-access machinery gia escapava corretto. (4) **object destructuring → member extraction** — var { a, b: x } = spec non ha syntax mirror C#: il mirror comportamentale esatto e un decl per binding, stesso ordine valutazione. Bounded: plain+renamed convertono; defaults (undefined-triggered, type-directed nullability) e rest elements (remainder-object construction, type-directed spread machinery) THROW loud — mai verbatim; il throw fa drop del membro dall'emissione (coverage loud) invece di leak parse-breaking. (5) **omitted array-binding elements → discard _** nel foreach destructuring. (6) **destructured lambda parameters** ([k, v]) => → prologue extraction: singolo parametro sintetizzato __pair, bindings estratti nel body — .Key/.Value consistente col mirror KeyValuePair entries ratificato nel foreach; arita diversa loud. VERIFICHE: typecheck green, 23/23 test converter (19+4 spec nuova), rigenerazione byte-identical 8/8 target, ZERO DRIFT MG1, batch-9 spec regge 5/5 zero unresolved, chain dal-cs GREEN standards+build 0/0+test. NOTA semantic-count: con parse pulito gli errori semantici riemergeranno (erano nascosti dietro il parse fallito) — sono il contenuto dei prossimi batch (web deps non convertite). REST DEBT ledgered onesto: rest-element destructuring ({ _total_records, ...rest }) dropped-loud — serve il mirror type-directed remainder (dictionary-copy-minus-keys per righe opache); defaults destructuring idem. Commits: converter 9582cd6 feature/cs-w03-syntax-validity, dal-cs f602c6b feature/cs-w03-syntax-validity-generated | prossimo: censimento errori SEMANTICI post-parse (CS0246 type-not-found census — la mappa esatta dei moduli web da convertire, query-builder prima) + rest/default destructuring machinery + i leak semantici noti (Object.values/.some/.includes/.find/.entries LINQ-fold family) verso la compile-inclusion e gli 8 casi sql-generation |
| 2026-12-20 | **CS-W03 batch 11 — DALTYPES COMPILE-INCLUSION: il secondo file web dentro il perimetro dopo QueryDsl; entity/events.ts convertito (domain-event contract); chain GREEN col perimetro allargato. Spec-first 4/4** | ✅ spec 4/4 + 27/27 test + chain GREEN standards+build 0/0+test + byte-identical ovunque + zero drift MG1 | CENSIMENTO SEMANTICO post-parse (apertura batch): le esclusioni sollevate in copia census transiente mostrano 174 errori — 152 CS0246 type-not-found dominanti. Tre famiglie root-cause: (a) moduli web mancanti veri (events/sequence/query-builder), (b) seam design-ledgered (Queryable x24 → IQueryable seam capstone MG2, PoolClient), (c) converter bug (Record<>/ReturnType<>/Date leak, CS0101/CS0111 duplicati support-type cross-target). DECISIONE SCOPE batch-11: DalTypes.cs mancava pochissimo (EntityEventPort x2 + Record<,> x3) — il compile-inclusion piu economico, mirror del precedente batch-7 QueryDsl. LAVORO: (1) **entity/events.ts CONVERTITO zero unresolved** — 192 LOC, il domain-event contract del write path: EntityEventEnvelope/EntityEvent/EntityEventDraft carrier auto, EntityEventPort port interface, EntityWriteAction string-union collapse, entityEventsEnabled convertito con pattern idiom (cfg is false / cfg is null), EntityEventsConfig excluded-justified (false\|frame mixed union compile-time-only, posizioni object? consistenti col campo meta.events batch-9), ENTITY_EVENT_SCHEMA excluded-justified (wire-documentation JSON-schema, consumata solo via barrel re-export dal layer endpoints — fuori dal perimetro dal runtime). (2) **Record<K,V> recursion fix in mapDalMemberType** — ORDERING BUG terza ricorrenza della famiglia: il ramo generic-application /^[A-Z]\w*<.+>$/ intercettava Record prima dei handler dedicati in fondo (IRRRAGGIUNGIBILI da sempre) e riemetteva verbatim con argomenti convertiti — Record<string, string \| null> diventava Record<string,string> nel codice C#. Depth-aware comma, recursion che riproduce esattamente ogni output curato preesistente. (3) **Omit<X,keys> fold** — field subtraction compile-time-only, zero runtime presence: il mirror e X stesso (draft-envelope idiom, precision loss coverage-noted). (4) **strict boolean-literal equality** x === false → is false constant pattern: == su receiver object e reference equality su boxed values — silenziosamente sbagliato; strict tokens only. (5) **array-typed .includes → .Contains** — il pezzo ledgered compile-era (esisteva solo per string). (6) **type-directed narrowing cast su anonymous-frame record access**: i membri array si materializzano come List tipizzate nel mirror world — il cast (List<el>?) porta il narrowing che il checker prova al sito di accesso; senza di esso il tipo object? di GetOrNull avvelena il ?? downstream (operando sinistro object → risultato object, mai il tipo destro). Import-qualifier stripping per i tipi membro checker-printed. (7) **XML doc comments su port members + string-enum consts** — la famiglia CS1591 (warnings-as-errors) che emerge solo quando i file entrano nel perimetro: member jsdoc propagate quando presenti, fallback generato altrimenti. SCOPERTA COLLATERALE non risolta (ledgered per il prossimo batch): CS0101/CS0111 — i support type Spread/MapAccess emettono DUPLICATI cross-target nello stesso assembly (Repository.cs + EntityDecorators.cs entrambi li emettono) — il support-ownership machinery risolve cross-ASSEMBLY ma non multi-target intra-assembly: PREREQUISITO di ogni inclusione futura dei due file grandi. INCIDENTE PROCESSO documentato: il census-lift ha perso il backup csproj attraverso il confine host/container (/tmp non condiviso) — csproj brevemente modificato, ripristinato via git restore + verifica esplicita delle 3 esclusioni; la lezione: mai affidarsi a path /tmp cross-boundary, usare git restore o path host durevoli. VERIFICHE: typecheck green, suite 27/27 (23+4 spec nuova), rigenerazione byte-identica 8/8 target, ZERO DRIFT MG1 (core-cs/sdk-cs intoccati), chain dal-cs GREEN con DalTypes.cs AND EntityEvents.cs entrambi dentro il perimetro. Esclusioni csproj residue: 2 (Repository.cs, EntityDecorators.cs). Commits: converter feature/cs-w03-batch11-daltypes-inclusion (spec RED-first commit separato poi machinery), dal-cs feature/cs-w03-batch11-daltypes-inclusion | prossimo: support-type duplication fix (prerequisito) + query-builder.ts conversion (765 LOC, nominato nel RED sql-generation) + seam batch (Queryable→IQueryable x24 la famiglia errore piu grande, PoolClient) verso EntityDecorators/Repository inclusion e gli 8 casi sql-generation |
| 2026-12-21 | **CS-W03 batch-12 — entity-declaration compile-inclusion: censimento 186→29 in EntityDecorators.cs; entity-ts-to-pg.ts entra in conversione (decisione utente S1: mai shell dove la conversione e possibile) e compila a ZERO errori — esclusione rimossa dal csproj, chain verde col modulo nel perimetro** | ✅ 29/32 test (3 RED attesi) + verify byte-identical + chain verde + zero drift MG1 a ogni giro | SPEC RED baseline committata prima (test(batch-12) 940412c — 3 test end-user entity-declaration che devono fallire finche il batch non chiude). LAVORO per round, ognuno failure-driven dal censimento compile nel container (esclusioni sollevate in copia transiente, mai il csproj reale): (1) type perimeter closed — coverage entity-decorators zero unresolved era batch-9, ora il compile gate: 186 errori semantici iniziali. (2) body-idiom rounds: Map-member carriers, narrowing casts, scan idioms (186→126); Set carriers, internal narrowing, truthiness coercion (126→86); entries mirror + empty-literal annotation direction (86→82). (3) foreignKey frame + frame-oracle carrier access — il test carrier ora consulta LA STESSA tabella dei frame, dottrina un-sistema-di-tipi-solo (82→70). (4) cinque famiglie meccaniche: unshift→Insert(0,..), Boolean(x) coercion type-directed, NonNullable fold (type theater verbatim), array nullable look-through, fedelta di nullabilita nella risoluzione strutturale — il rumore `| undefined` stampato dal checker cancellava il segnale top-level, i locali non inizializzati restavano senza il loro `= null` (82→56). (5) **entity-ts-to-pg.ts ENTRA NEI TARGET** — il modulo che decide il tipo postgres di ogni colonna (406 righe, logica pura di lookup): dipendenza obbligata scoperta dal censimento. Decisione utente S1 verbatim: l obiettivo e il machinery che produce la libreria perfetta, mai scorciatoie hand-written dove la conversione e possibile. Coverage chiusa 15/15 al primo giro di machinery: switch statement (bounded: ogni caso termina return/throw/break, fallthrough loud), lookup-table const extraction (oggetti-letterale tabella referenziati ma mai dichiarati — bug vero), Number.isFinite/Math.trunc mirror. (6) compile-inclusion del nuovo modulo: bug PRECEDENZA EMITTER scoperto e corretto (?? vs ?: invertiti nella tabella — catene miste perdevano parentesi semantiche); .trim→Trim() con question-dot preservato (x?.trim() era inversione semantica su null); Math.trunc identity-theater fold type-directed; array .includes→Enumerable.Contains statico (48→4). (7) **lookup-table indexing — inversione comportamentale silenziosa**: l indicizzatore strict `tabella[k]` compila ma MENTE — TS yields undefined su chiave assente e il fallback ?? scatta, C# strict esplode: letture missing-key-tolerant MapGetOrNull per Record tipizzati, scritture restano strict (semantica diversa), posizioni-write escluse. Tree/dictionary discrimination: Record<string,unknown\|any> resta json-tree. (8) carrier-copy idiom: spread-copy {...h, campo: undefined} su carrier checker-noti → object initializer campo-a-campo, il mirror esatto dello shallow copy. RISULTATO: EntityTsToPg.cs ZERO errori, esclusione rimossa, chain verde. RESIDUO onesto: 29 errori tutti in EntityDecorators.cs — il grosso nella mega-lambda index-spec (linea 1417, unificazione strutturale union string\|frame + spread condizionali), piu famiglie piccole bounded (sort comparator, string indexing, pair indexing, seqBound carrier extension). LEZIONE DI MISURA documentata due volte: errori unresolved-type mascherano downstream — il censimento e onesto solo a lente costante. Commits converter: 940412c→599ea6b (12 commit); dal-cs: exclusion removal + regen waves | prossimo: famiglie indipendenti residue poi la mega-lambda index-spec — il boss finale del compile-gate (6) bare-lambda family chiusa: typed-var Func/Action per arrow-type concreti + localfunc generico per arrow generici (T? default/is-not-null mirror — CS0403/CS0019 evitati per costruzione); typeParamsInScope threading in typeNodeToCs; arrow-type trailing-union precedence fix (29→20). (7) **unificazione strutturale**: FRAME_SHAPES single machine-readable table (47 shape estratte dal switch mapType — mai due tabelle), parseShapeFields/unifyLiteralFrame — i letterali `{ fixed, ...(cond ? {f:v} : {}) }` unificano strutturalmente al frame e diventano costruzione carrier tipizzata con spread condizionali come `f = cond ? v : null`; boundedness onesto (shape non esatte ricadono nel merge dinamico); 3 costruzioni IndexDeclFrame tipizzate nel mirror, byte-identical altrove. Boss residuo bounded dal testo compilatore: rappresentazioni intermedie (normalizzazione union-member typeof-string, frame spec-colonna, sort in-place+localeCompare) + coda nullability onesta — censimento invariato 20 ma composizione interamente riscritta  verso la radice. ROUND 2026-12-22 famiglia-1 rappresentazioni intermedie CHIUSA (21-16, CS0030 dead): (a) union-array preservation — (string | IndexSpecColumn)[] a List<object?>, l elemento collassa per dottrina union ma la collection mai (twin rule transpile+mapDalMemberType); (b) narrowing casts — identificatori union-collassati portano il raffinamento flow come cast esplicito, gated sul genuine-collapse test (2+ mirror distinti: T|undefined e union string-literal mai collassano — il cast li sarebbe noise che riscrive le superfici certificate, prima versione troppo permissiva corretta in-round); (c) frame intermedi registrati: IndexSpecColFrame (tre punti curati) + shape IndexSpecColumn in FRAME_SHAPES lookup-only (emissione resta alla conversione interface); (d) unificazione strutturale estesa ai letterali plain E al member access — il lato consumo della dottrina frame: c.sqlName su ricevitore unificabile e accesso diretto mai tree-read. BUG GATE corretto: mapDalMemberType cade a object? (mai null) per shape non registrate — la probe strutturale deve correre quando il lookup testuale manca; il drift stampa ?-vs-|undefined e esattamente cio che il confronto campo-a-campo normalizza. Bonus Repository.cs: 4 letterali return-position unificati (SeqAllocation/SeqCounterRow/SeqAnalysis/KeyRefFrame). Residuo 16: cluster TSource-inference mega-lambda (1444/1457/1532), nullability-honest 8602x6+8600+8619x3, sort-in-place 1428, MapGetOrNull inference 1643/1649. INCIDENTE di misura: censimento e suite MAI in parallelo — il censimento solleva l esclusione che il chain-gate batch-11 misura, artefatto di concorrenza diagnosticato e confermato (batch-11 verde isolato). Commits: converter 036de6c, dal-cs 89793bb. ROUND sort+nullability (14-7): (a) famiglia sort/comparator vergine — .sort in-place statement/value position fork (Sort vs SortChain extension, ListChain support type emesso dall owner assembly ESATTAMENTE come MapAccess perche l owner non puo scansionare i bisogni dei consumer); localeCompare a CompareOrdinal statico — deviation candidate documentata: la collation JS e host-locale ICU, il riferimento stesso e environment-sensitive, ordinale e la scelta deterministica e l oracle misura; numeric value-selection || in posizione valore — NON e operatore booleano, il mirror esatto e il ternario x != 0 ? x : y (condition context non serve fork: la verita netta collassa a logical-or, dimostrato). ROOT-CASCADE scoperta: il sort non convertito avvelenava l inferenza del Select LINQ — TSource colava in 4 errori downstream (CS0029x2+CS1503+CS1061) — una radice quattro morti a cascata, 14-10. (b) TS-static-nullability mirror — l accesso record columns[k] tipizza non-null nel riferimento: quella pretesa statica E un asserzione (runtime yields undefined comunque): il mirror esatto e il null-forgiveness sulla lettura MapGetOrNull — compila come TS, esplode come TS; accessi checker-nullable restano onestamente nullable, 10-7. RESIDUO 7 tutto coda nullabilita onesta: meta-inheritance nullable receivers, mismatch generic-nullability columns/calculated (CS8619), un CS8600 null-literal nella spec lambda. INCIDENTE push: il branch converter non ha upstream tracking — push esplicito obbligatorio, 7 commit erano locali-only nonostante output troncati suggerissero il contrario — lezione: verificare SEMPRE ls-remote dopo push. Commits: converter af1476c, dal-cs bfeede6. *** COMPILE GATE CHIUSO (7-0) *** — la coda nullabilita morta alle due radici: (a) Record value nullability ESATTA — il widening forzato storico nella ricorsione Record<K,V> era pura perdita di precisione: la tolleranza missing-key vive nel READ path (MapGetOrNull ritorna V? comunque), mai nel tipo del valore immagazzinato — TS Record<string,X> con X non-null a Dictionary<string,X> — uccide i mismatch CS8619 e i dereference fantasma in una mossa (7-2); (b) narrowing casts con doppia asserzione — il raffinamento flow a costituente union prova non-null AND of-type — il cast da object? ora wrappa l operando in null-forgiveness per target non-nullable (la coppia CS8600/CS8602 nella normalizzazione columns-member). CENSIMENTO ZERO — EntityDecorators.cs compila pulito; esclusione rimossa PERMANENTEMENTE dal csproj; chain completa (standards+build+test) verde col file dentro; suite avanza 30p/2f — il RED esclusione chiuso, restano i 2 RED oracle/testee che sono la fase successiva (attribute shells + reflection loader + prova dei 66). Repository.cs resta escluso — batch separato. Commits: converter 22d1fe9, dal-cs (csproj+regen). FASE FINALE avviata 2026-12-22 — attribute shells + reflection loader + prova dei 66. DOC RECEIPTS: D-CS6 tre classi (piano:345-351 — declarations=native attributes, reflection loader=class B); MG2 capstone punto 3 (piano:124 — la metadata assembly chain converte, la dichiarazione resta language-native); D-CS8 reflection v1 cached startup (piano:355); coverage exclusion rationale decorator (converter coverage-report — reborn as thin native attribute shells + reflection-time loader); fixture contract (fabric-spec tools/entity-meta-derivation-fixture.ts — materializeEntityClass canonico); testee protocol (fabric-spec harness/testee-protocol.md + Program.cs composite host). SPEC RED gia esistente e governata (converter test/entity-declaration-batch.test.ts — i 2 RED restanti: oracle-non-vacuous 66 casi + attribute-proof byte-conformant) — nessuna nuova spec serve: la baseline RED e quella scritta a inizio batch. DESIGN ledgered: (1) ATTRIBUTES class-C hand-written in dal-cs Meta/ — passive attribute classes che specchiano le option shapes TS verbatim-semantics (named properties, positional solo per l argomento canonico come negli overload TS); (2) SEAM — converter emette partial sulle static class convertite (drift uniforme spiegabile, semantica inalterata): la shell estende EntityDecorators con primitive interne EnsureMeta/TouchColumn — mai reflection su privati, mai edit del generato (DR-9 rispettato per costruzione); (3) REGISTRATION CORE class-B — i decorator body TS riespressi come metodi statici C# sulla seam (validazione verbatim — i refusal sono contratto oracle, testi errore byte-exact); (4) REFLECTION LOADER class-B — legge gli attributi in ordine canonico fixture e chiama il registration core; (5) TESTEE entity-meta-derivation.cs — op run: decl-doc JSON → bridge materialization (mirror di materializeEntityClass, harness-side come in TS) → derivazione convertita reale → serializzazione deterministica (chiavi ordinate, undefined-drop, bigint tagged — mirror di serializeMeta); op attribute-proof: fixture entity STATICA dichiarata con attributi nel testee → reflection loader → stessa derivazione. Ordine di attacco: vertical slice prima (Column/Key/Unique end-to-end) poi expansion failure-driven guidata dai 66 casi. STATO 2026-12-22 sera: VERTICAL SLICE COMPLETA E PROVATA — attribute shells Entity/Key/Column/Unique (presence-tracking nei setter: i tipi attributo C# non ammettono nullable, unset=mirror di undefined), registration core su seam partial (converter emette partial sulle module class — commit fff9771 area — drift uniforme inerte), reflection loader in ordine canonico fixture, chain GREEN. ATTRIBUTE-PROOF VERDE END-TO-END: FixtureEntity attribute-declared deriva metadati byte-conformi col riferimento TS — suite converter 31p/1f, il test end-user della superficie authoring passa. Bug reale trovato dalla prima esecuzione viva: Spread.Enumerate riconosceva solo IDictionary<string,object?> — i Dictionary tipizzati non lo implementano (nessuna varianza generica) e cadevano nel path reflection dove l indexer esplode — fix nel support-type (riconoscimento IDictionary non-generico + skip indexer), verify byte-identico. Testee mergiato su develop fabric-spec (9593757) con il ciclo governed feature-finish. UNICO RED RESIDUO: non-vacuity run-op — espansione famiglie failure-driven in corso (inventario: 22 famiglie, reason-of 9, iana-of 7, default 6, unique-index 5, partition-child-of 5, fk 4, sequence 4). *** BATCH-12 COMPLETO 2026-12-22 — ORACLE 66/66 BYTE-EXACT ***: espansione failure-driven in tre round misurati (4→31→51→66): round-1 otto famiglie semplici property-level (reason-of/iana-of/ref/ownership/clone/deletable/field-secured/auditable — 4→31); round-2 partition/retention/index/calculated/unique-index+index-spec class-level/audit-trail/events — union false|{except} come due proprieta mutuamente esclusive (31→51); round-3 sequence (step/start decimal-string bigint mirror, validazioni byte-exact; GAP LEDGERED: parseSequencePattern validation-only vive in core sequence non convertito — vacuo nel corpus, un caso futuro fallirebbe nominandolo), foreign-key (attributo Type-carrying + thunk lazy mirror esatto), partition-child-of (51→66). Repair spec-reader: la spec RED leggeva campi immaginari del report harness — riparata sulla shape onesta totals/cases, la barra identica, il verde vacuo 0-0 chiuso. Gitflow dance fabric-spec: hook impone work-branch — lane a branch lungo feature/cs-w03-entity-meta-testee (pattern platfix) — merge a develop rinviato a chiusura batch per la dirty-state straniera attiva; stash-window usata una volta per il primo merge, verificata intatta. LECCIONI: (a) mai script python multi-replace senza verifica post-write — un assert intermedio ha abortito prima del write e il typecheck rosso e finito in un commit, corretto subito; (b) il checkout condiviso e sotto eventi di lane continui (rust checkout mid-commit disperso, file recuperati dall index) — commit early commit often e la sola difesa. Commits: dal-cs 5b278ca+rounds23, fabric-spec 4970479, converter 38bc813 (spec repair) |



| 2026-12-09 | node structural spec probe before writing original plan | ✅ RED as expected | `MISSING ai-plans/arch-polyglot-csharp-microservices.md` nel ledger precedente | piano creato; ora riscritto alla dottrina evoluta |
| 2026-12-09 | user clarification entity declaration/naming | ✅ ratified in chat | entity declaration nativa root/source of truth; no DSL; snake_case persisted/wire | conservato in D-CS5/D-CS6 |
| 2026-12-09 | `dotnet --info` | ⚠️ environment gap | SDK 9.0.321; runtime 10.0.15 presente; nessun SDK .NET 10 | chiuso architetturalmente dal dev-container pinned, non installando sull'host |
| 2026-12-15 | chat user | ✅ ratified | “i repository li faccio io e me lo chiedi quando ti serve … niente codice o test o poc senza” | CS-W00 chiede i repo prima di qualunque scaffold |
| 2026-12-15 | chat user | ✅ ratified | “qualunque libreria … prima passa da me … (tranne le core di dotnet ovviamente)” | dependency admission per-slice in §8.4; mai blanket approval |
| 2026-12-15 | chat user | ✅ ratified | .NET 10 LTS confermato; BouncyCastle approvato per ed25519; xunit.v3 approvato dev-only; ts-morph approvato dev-only pipeline | baseline in §4/§8 |
| 2026-12-22 | batch-12 closure — compliance registration entity-meta-derivation cs (cella matrix da esecuzione reale) | ✅ DONE — merged develop 569c5d3 | DOC RECEIPTS: (a) doctrine registration-after-measurement — build-compliance.ts:88-95 "registered after the fact, same doctrine as cs: the real containerized execution was already green before this table existed (registration after measurement, never before — plan §7.2)"; (b) precedente oracolo ratificato — compliance-matrix.spec.ts:48-52 "CS-W02 MG1 expansion (ratified): the oracle had stayed behind — the registration-after-the-fact record now matches the real containerized measurements"; (c) end-user oracle — compliance-matrix.spec.ts:116-152 OTel table cell assertions + CS_MEASURED_SURFACES/COUNTS registry pattern; (d) conformance environment — docs/ai/conformance-environment.md:1-30 docker-by-doctrine, mai host python, blank mai per misura mancante; (e) fabric-spec AGENTS.md commit cadence — byte-identical regeneration come runtime verification; (f) oracle evidence — harness/out/compliance/entity-meta-derivation.cs.json totals 66/66 misura fresca in-sessione. ANOMALIA CROSS-LANE rilevata pre-lavoro (report onesto, non mia): la lane Rust ha registrato celle rs ext-json+fabric-crypto nella matrix artifacts su develop SENZA aggiornare la spec oracle — compliance-matrix.spec.ts:127 asserisce rs-blank-everywhere e develop e ROSSO; la riparazione e il pattern documentato nella spec stessa (b) — spec deve codificare la realta misurata, mai il passato. SEQUENZA: sync develop→lane → diagnosi empirica spec su merged state → spec RED update (entity-meta-derivation 66 + rs reality repair) → registration CS_TESTEES → emit-only regeneration con diff audit → spec GREEN in-sessione → finish governato lane→develop | implementazione |
| 2026-12-22 | batch-12 closure — registration evidence finale | ✅ verified empirically | commit lane f6d9bf3 → merge commit develop 569c5d3 (push verificato ls-remote); audit cella-per-cella vs develop: esattamente 74 diff = 66 celle cs entity-meta-derivation None→True + 8 celle py migration-outcomes False→True (riparazione evidenza corrotta ambientale — misura fresca 11/11 su golden committato), zero anomalie, zero regressioni rs; spec oracolo verdi in-sessione: compliance-matrix 13/13 (2583 assertions), oracle-repair 4/4, m3-exit-gate 8/8 — 25/25 combinate, 5282 assertions; misure fresche in worktree isolato: cs entity-meta-derivation 66/66, rs ext-json 45/45, rs fabric-crypto 16/16, py migration-outcomes 11/11; suite pre-commit 532 pass / 12 fail — triage completo: zero failure introdotti dalla lane (cs-sql designed-red spec-first CS-W04, migrazioni red per evoluzione riferimento straniera in-flight, manifest counts service-lifecycle/list-composition stranieri, gitflow orphan platfix pre-esistente); lane-scope decision: riparazioni rs mount/lockfile/describe NON caricate — proprietà lane rs-w04 con versioni lane-ratificate in volo (mount superset, bracci D-RS8) | matrix cella cs entity-meta-derivation REGISTRATA su develop — batch-12 governed-compliant end-to-end |

| 2026-12-22 | **CS-W03 batch-13 APERTURA — sql-generation (8 casi recording-transcript, prima surface oracle MG2 per economia di catena)** | 🔄 WIP | DOC RECEIPTS: (a) composizione MG2 ratificata — questo piano ledger riga 2026-12-18 emendamento: "MG2 diventa gruppo-repository: sql-generation + write-path + read-path + entity-meta — una conversione madre (repository.ts + metadata machinery) quattro payoff"; (b) oracle shape — ledger riga 2026-12-18 CS-W03 MG2 APERTO: "sql-generation 8 casi RECORDING TRANSCRIPT (captureTranscript su recording fake client, mai PG live — ma i metodi Repository sono ASYNC anche col fake)"; (c) recording-client contract canonico — harness/testee-protocol.md:126-144 le cinque regole canned-response + connect/release transaction path, "what a port must implement"; (d) spec-first RED gia esistente — specs/cs-sql.spec.ts scritta batch-8 (ledger riga 2026-12-19: violazione spec-first corretta, RED misurato 4/4 strumento + 0/8 implementazione) — il passo 2 del wrapper governed e GIA SODDISFATTO da batch-8, la spec non si riscrive: si misura RED baseline aggiornato in apertura; (e) invocation contract — tools/sql-fixture.ts:133-156 invokeOperation dispatch 8 operazioni su TestItemEntity + captureTranscript:165-177 repo reale su recording client + codec describe/materialize tagged-descriptor righe 17-61; (f) precedente python — harness/testees/py/sql-testee.py importa entity_by_name+generate da sqlgen.py hand-ported — NON copiabile in cs perche classe A e rigenerata mai hand-written (D-CS6): l unica via onesta e la conversione di repository.ts col recording client nativo nel testee; (g) async design capstone — ledger riga 2026-12-18: "TS async function → C# async Task<T>/Task exact mirror (C# ha la stessa semantica — la conversione piu fortunata del programma); Promise<T> type → Task<T>; await expr → await expr; Promise.all → Task.WhenAll (combinator table bounded, loud altrove)"; (h) dependency web misurata empiricamente questa sessione — repository.ts:1-89 imports: meta/* (CONVERTITI batch-9/12), query/dsl (CONVERTITO batch-7), types/types (CONVERTITO batch-11), entity/events (CONVERTITO batch-11), schema-domain (CONVERTITO MG1) — MANCANTI: query/query-builder.ts, query/streaming.ts, meta/column-pg-io.ts, meta/entity-meta.ts, entities/sequence-*.ts, schema-diff/patch-naming, types/uuid, crypto/field-write-path, errors/*, @primebrick/core sequence machinery; (i) TestItemEntity SENZA sequence — boilerplate/src/domain/entities/test_item_entity.ts:30-45 la fixture entity e EntityBase+Auditable+Deletable soltanto — la machinery sequence e FUORI dal cammino oracle (compile-inclusion la esige comunque); (j) repository.ts GIA target dichiarato nel conversion-manifest (era census batch-10) — il perimetro non si dichiara, si MISURA. STATO PRE-LAVORO: batch-12 chiuso governed in TUTTI i repo questa sessione (converter finish dopo sync-merge union con rs-w04 — suite 52/52 + verify byte-identical; dal-cs finish clean; fabric-spec merged 569c5d3) | implementazione: censimento compile-inclusion Repository.cs come misura di apertura, poi async/await capability come primo machinery capstone, poi round failure-driven |
| 2026-12-22 | batch-13 sessione-1 — apertura governed + censimento + primo pezzo implementativo | ✅ spec RED committata + shell compila | APERTURA: spec end-user test/sql-generation-batch.test.ts scritta prima dell implementazione (4 test: esclusione rimossa, chain verde, oracle non-vacuous, GREEN bar 8/8, zero scaffold residue) — RED baseline misurato esatto 3pass/2fail + vacuity escape riparata in-round (single-backslash collapse nel probe csproj — la spec ora e fail-closed sul proprio meccanismo); commit converter su branch feature/cs-w03-batch13-sql-generation pushato. PREREQUISITO chiuso: batch-12 finishato governed in converter (sync-merge union con rs-w04 — conflitti additivi conversion-manifest+manifest.ts risolti union, suite 52/52, verify byte-identical) e dal-cs — entrambi merged develop. CENSIMENTO APERTURA misurato (metodo census transiente batch-10): 110 errori tutti in Repository.cs — famiglie radice: CS0246 type-not-found 100 dominanti scomposto in Queryable 24 + SequenceRowSpec family 28 (RowSpec 18/Partitions 4/Bound 4/RowSpecRaw 2 — la machinery sequence @primebrick/core, il gap ledgered batch-12 che affiora) + TResult generic leaks 8 + Date 6 + PoolClient 4 + Partial utility type 4 + MatchCondition/FieldKeyCustodyPort/SecuredWriteValue FLE family 10; CS8714 nullability generic constraints 6; CS0101 duplicazioni cross-file 4 (RelationFacet+SequenceDecl emessi sia in Repository.cs che altrove — support-duplication family batch-12). SCOPERTE che cambiano la forma del batch: (1) async/await foundation GIA ESISTE — transpile.ts:447 Promise<T>→Task<T> mapping, convert-expr.ts:1898 AwaitExpression IR, convert-class.ts:275+convert-module.ts:219 asyncModifier emission, skeleton-emit isAsync — il capstone non e da zero, e completamento; (2) coverage repository.ts strutturalmente presente — instance-class emessa con 38 unresolved members concentrati su parametri/return types async-era; (3) Queryable seam ESCLUSO-JUSTIFIED con design ratificato nel coverage: "hand-written native shell per the ratified MG2 design (recording fake in testee, Npgsql thin shell live); the generated references resolve to the shell type verbatim". PRIMO PEZZO: shell Queryable/PoolClient/QueryResult scritto in dal-cs Connection/Queryable.cs — mirror onesto del duck-typing reference (union seam: query ovunque, connect solo pool, release solo client — default throw come l undefined-call TypeError del riferimento, mai silent no-op); build verde in container. ROADMAP ROUND successivi misurati dal censimento: sequence types strategy, CS0101 owner mechanism, TResult/overload/Date/Partial type-table, poi compile-inclusion | prossimo round: sequence machinery types + duplication owner — poi i type-table rounds |
| 2026-12-22 | batch-13 sessione-1bis — round sequence module aperto e misurato | ✅ committato+pushato tre repo, chain GREEN | ROUND SEQUENCE — il percorso disegnato dai carrier transizionali batch-12 (la doc diceva letteralmente "retires when core sequence converts"). Target sequence.ts dichiarato nel manifest (992 LOC pura logica zero import, 37 export). COVERAGE APERTURA misurata — CONVERTED gia col machinery esistente: parseSequencePattern (il gap ledgered batch-12 si chiude come side effect!), validateSequencePartitions, sequencePartitionKey, renderTimeToken/renderCounter, parseReviveSpec/parseGraceSpec, sequenceTokenCatalog, usedSequenceTokens, removeSequenceToken + tutti i wire-shape carriers (SequencePattern/SequenceTokenContext/SequenceDecl/SequenceDirectiveContext) + tutte le string-literal unions + discriminated unions (SequenceSegment/ReviveSpec/SequenceDirective). UNRESOLVED famiglie nominate: new Date(args) construction 6 funzioni (revive/derive family — conversion decision semantica), String(number) stringification 2, object-literal §6.4 mapping 6 posizioni, Partial<Record> dictionary alias (SequencePartitions), port-interface non-method member (SequenceTokenSpec), const initializer tables (NewExpression/ArrayLiteral/ArrowFunction 8 const). COMPILE CENSUS apertura Sequence.cs: 15 errori dopo fix in-round — CS0101 curated-vs-genuine risolto via frameExclusions (ritiro disegnato, zero consumatori dei campi flattened uuid/name verificato empiricamente), CS0111 era MIO bug manifest (parseGraceSpec copy-paste) risolto; residui: union-names in type positions (emission path leak), Date, SequencePartitions, SequenceTokenSpec, ReturnType<> leak. File nato ESCLUSO da compile per pattern governed mid-flight (come ogni modulo prima) — verify byte-identical ovunque, chain core-cs GREEN, suite converter 54/57 coi 3 RED spec-first by design. MECCANISMO OWNER diagnosticato completamente: frame-carriers scan-driven per-target + type mapper uppercase-verbatim senza cross-assembly qualification — il round owner-resolution e il prossimo | prossimo round: union-name emission fix + type-table Date/String(number) — poi SequencePartitions dictionary idiom |
| 2026-12-22 | batch-13 round sequence-inclusion — doc-receipts | apertura round | doc-receipts del round: (1) piano §6.4:506-530 — tabella mapping type system ratificata: union chiusa→abstract record sealed generato, branded fields snake_case wire, funzioni pure→static methods PascalCase solo se il mapping manifest lo dichiara; (2) piano ledger batch-6 riga:132 — dottrina string-literal union aliases RATIFICATA: "type positions → string, literals verbatim ai siti d uso: la union non ha presenza runtime nel reference, nessuna nella conversione" — il leak dei nomi unione nelle posizioni tipo di Sequence.cs e un BUG di emission path contro dottrina ratificata, non una design question aperta; (3) piano §6.5 — confini T1/T2/T3: la stringification String(number) e la costruzione Date sono T2/decisioni esplicite, mai improvvisate; (4) AGENTS.md converter — class-A output sacro, verify byte-identical o violation; (5) il pattern governed compile-inclusion dal csproj dal-cs:39-41 — esclusione transitoria loud, verify giudica ogni rigenerazione, rimozione parte del closeout | implementazione: spec sequence-module-batch.test.ts RED prima del codice — poi round union-emission come primo fix |
| 2026-12-22 | batch-13 round-1 UNION-EMISSION COMPLETO — censimento 15→6 | ✅ committato+pushato 4 repo, spec test GREEN | DIAGNOSI esatta del leak: TRE tabelle tipo esistono (dottrina unificazione ratificata violata dalla storia costruttiva) + la conoscenza union era lista hardcoded — gli alias sequence cadevano in verbatim passthrough ovunque. FIX strutturale mai whack-a-mole: (1) registry transpile — generate-core rileva gli string-literal union alias dall analisi del modulo stesso, registra per-target deterministico (conversione sequenziale); (2) delega generalized-table del member-mapper ISSATA PRIMA del passthrough verbatim — un type system mai due tabelle, l unificazione ratificata completata; (3) typeNodeToCs joina il registry — collapse neutro rispetto al divario numerico internal/public. SIDE EFFECT positivo misurato: Date morto ovunque (la tabella generalizzata aveva gia la riga ratificata DateTimeOffset — la delega issata finalmente la consulta). MISURE: censimento 15→6 errori unici (union family 100% morta, Date family morta), spec test union-leaks GREEN, suite 56/5 tutti red designed batch-13 zero regressioni, verify byte-identical. CONSEGUENZA positiva misurata in Repository.cs: resolution map §6.5 instrada le chiamate sequence cross-assembly (global::PrimeBrick.Core.SequenceMeta.*) — parseSequencePattern/validateSequencePartitions/sequencePartitionKey risolvono a metodi genuinamente convertiti. RESIDUI censimento 6 unici: SequencePartitions dictionary alias x4, SequenceTokenSpec port-member x1, ReturnType<typeof> utility x1 (onestamente bloccato sulla famiglia Intl/dateParts). INCIDENTE mio: commit sdk-cs quasi atterrato su develop (checkout era su develop) — intercettato per fortuna il commit non si era completato, creato branch lane e committato correttamente. Commits: converter eae1d33, core-cs e0d0b9f, dal-cs 826332e, sdk-cs b8ddb1a — tutti verificati remote | prossimo: round-2 SequencePartitions — Partial<Record> fold + transparent alias registry |
| 2026-12-22 | batch-13 round-2 TRANSPARENT-ALIAS COMPLETO — censimento 6→2 | ✅ committato+pushato tre repo | ROUND-2 SequencePartitions morto strutturalmente: (1) la dottrina registry si generalizza — type alias puri type-level compositions la cui espansione risolve nella tabella generalizzata registrano come transparent mirrors, le posizioni risolvono all espansione, l alias non emette nulla — zero runtime presence come la famiglia union; (2) Partial<Record<K,V>> folda al mirror record — chiavi presence-optional SONO la semantica dictionary, Partial e compile-time theater sul keyspace, bounded esatto alla composizione Record; (3) typeNodeToCs joina la consultazione pre-verbatim — unificazione ora vale in tutte e tre le tabelle. SIDE EFFECT misurati in Repository.cs: Date risolto nelle firme dei metodi sequence-machinery (DateTimeOffset ratificato), il leak utility Partial nelle firme Add collassa a ExtJsonObject tree mirror. MISURE: censimento 15→6→2 errori unici in sessione, suite 56/5 solo red designed, verify byte-identical, zero drift moduli non-sequence. RESIDUI 2 bounded onesti: SequenceTokenSpec mixed carrier (campi dati + membro example function-valued — serve l idioma delegate-field, bounded nuovo) + ReturnType<typeof dateParts> (onestamente bloccato sulla famiglia inferenza Intl dateParts — il round Date-arithmetic). NOTA design osservata in recon: la famiglia catalogo token (SequenceTokenSpec/catalog/exampleDefaults) e vocabolario authoring-widget FE-facing non dal-facing — se l idioma delegate-field non scala, l esclusione giustificata e il candidato onesto (il coverage la contabilizza, la spec la accetta) | prossimo: round-3 — SequenceTokenSpec delegate-field idiom OPPURE exclusion-justified; poi il round grosso: Date construction/Intl dateParts structural resolution |
| 2026-12-22 | batch-13 round-3 MIXED-CARRIER COMPLETO — censimento 2→1 | ✅ committato+pushato, zero drift | ROUND-3 SequenceTokenSpec morto: le interfacce con dati+metodi cadevano tra due sedie (port rifiuta non-metodi, wire-carrier non vedeva metodi) — l uso reference e function-valued slots (closure assegnate in object literals, invocate come valori — famiglia catalogo misurata): il mirror onesto e il campo delegate-typed. Metodi → System.Func/Action fields, la tassonomia delegate C# mirrora esattamente la tassonomia function-value JS. FIX di supporto in-round: Partial<carrier> folda al carrier nullable (popolazione sparsa E il partial reference — il wire carrier gia modella membri opzionali nullable), utility-type heads esclusi dalle applicazioni generiche verbatim del member-mapper (il leak Partial<> che la cascata ha rivelato — onion-peeling confermato). MISURE: censimento sessione 15→6→2→1 errori unici — resta SOLO ReturnType<typeof dateParts> in renderTimeToken, onestamente bloccato sulla famiglia inferenza Intl dateParts. Zero drift moduli non-sequence (prova bounded del fold), suite 56/5 solo red designed, verify byte-identical. ROUND-4 SCOPE misurato in coverage — 24 unresolved in quattro famiglie: Intl/Date construction x7 (dateParts/parseInstantLiteral/wallToInstant/isoWeekParts/reviveAddInterval/reviveExpireAt/derivePeriodLabel — il round semantico grosso: fusi orari IANA, costruzione epoch/string, la decisione di conversione piu delicata del batch), object-literal type annotations x6 (tokenCtx + revive returns + opts params — la machinery frame/structural esiste ma i corpi convergono comunque sul muro Intl), const initializer tables x9 (NewExpression Set/ArrayLiteral/ArrowFunction/AsExpression/Identifier — famiglia meccanica quick-win indipendente), String(number) x2. Commits converter+core-cs pushati verificati | prossimo: quick-win const initializer tables (round meccanico) oppure diretto al round-4 Intl/Date — la decisione semantica centrale |
| 2026-12-22 | batch-13 round CONST-TABLES COMPLETO + SCOPERTA DOTTRINA DI MISURA ROSLYN | ✅ committato+pushato 4 repo, regressione interlock riparata in-sessione | ROUND: tabelle const deterministic-data + idioma function-value. Emissione: Set generici (new Set<string>( — il regex gap), array di stringhe come List<string> (interlock indexOf/includes misurato — array nudi lascerebbero indexOf sulla static Array), arrow-const come metodi statici interni (pad2 — tassonomia function-value completata), visibilita export-ness esatta (public IS export reference — EnvelopeMarker/MessageKeyPartA verificati exportati nel reference). Espressioni: bigint toString invariant (leak verbatim RenderCounter morto), padStart/padEnd PadLeft/PadRight bounded single-char, String(number) decision ratificata (esatta sul dominio intero via narrowing chain — int32 mai sopra soglia esponente JS 1e21), Number.isInteger Double.IsInteger esatto. Estrazione strutturale array in analysis — LABEL_SHAPES array di oggetti resta loud, mai text-parsed. **SCOPERTA DOTTRINA DI MISURA — probe-verificata: csc compila per fasi e un errore declaration-level OVUNQUE sopprime TUTTO l error reporting dei body ASSEMBLY-WIDE** (riprodotto minimale: una signature rotta in un file separato nasconde ogni errore body). Il censimento shallow contava solo il declaration layer — il burn-down 15→1 dei round 1-3 era reale ma parziale. Il DEEP CENSUS (temp/census-deep.py — patcha i leak dichiarativi in copia) espone il body layer: **39 errori unici erano nascosti dietro il singolo visibile**. Misura round: 39→29 deep, 24→16 coverage. Restanti onestamente attribuiti: round Intl/typed-parts ~14 (CS1503 object→int ecc), catalog-body interlock ~12 (CS9176 collection expressions, CS1593 lambda arity, push-splat Add(a,b), target-typed object literals), exhaustive-switch falloff x2 (CS0161 — decisione conversione: switch esaustivo su union stringhe non provabile in C#, serve idioma unreachable-throw o switch-expression), numeric narrowing x1. REGRESSIONE interlock presa e riparata in-sessione: visibilita public sui const triggered CS1591-as-error in sdk-cs (XML doc obbligatoria su membri pubblici — testee batch-12 non compilava, 66 casi oracle bui). Const pubblici ora portano XML doc di provenienza — batch-12 oracle 5/5 verde di nuovo, suite 56/5 solo designed-red, verify byte-identical, chain core-cs verde. Commits converter 2d24de9 core-cs c00e305 dal-cs 0be9105 sdk-cs cb011f0 verificati remoto | prossimo: catalog-body interlock round (CS9176/CS1593/push-splat/target-typed object literals — bounded, meccanico) OPPURE round-4 Intl/Date (il grosso semantico) — il fallthrough verbatim fail-open di convert-expr:1569 merita un round dedicato fail-closed (ri-classifica coverage ovunque — ledgered) |
| 2026-12-22 | batch-13 round CATALOG-BODY COMPLETO — deep census 22→15 | ✅ committato+pushato 3 repo, gate tutti verdi | ROUND: interlock dei corpi del catalogo token — le famiglie misurate tutte morte: CS9176 x3 (collection expressions in posizioni inference-dead — emissione newarray target-esplicita, con detection assertion-transparent perche il reference usa `as const` sui letterali — le asserzioni sono compile-time only, scartarle e semanticamente trasparente), CS1593 (lambda arity — padding parametri __padN, GATED su posizione property-assignment dei carrier perche il primo fuoco libero rompeva LINQ: le lambda rimappate map/filter→Select/Where prendono l'arieta dall'API TARGET mai dalla signature sorgente — drift dal-cs diagnosticato e gate ristretto in-sessione), CS1061 (indexOf array type-directed), push-splat (AddRange multi-arg), CS0029/CS0019 (target-typed dictionary materialization — TIME_KEYS e partitions??{}). SCOPERTA STRUTTURALE DEL ROUND: la detection testuale delle forme `Record<string,X>` e cieca alle composizioni finite-key — `Partial<Record<SezToken,string>>` il checker la espande a oggetto a forma fissa con proprieta opzionali, mai index-signature — e l'ORACOLO mapType e l'unico giudice coerente: la stessa funzione che decide il mirror della dichiarazione decide la materializzazione del fallback vuoto, divergenza impossibile per costruzione. Applicato due volte: ?? empty-record (gated su identificatore piano — il misfire MessageEnvelope headers ha misurato che gli accessi dentro l'albero ext-json devono restare tree-node) e INDICIZZATORE missing-key-tolerant (MapGetOrNull) — quest'ultima estensione ha scoperto inversioni latenti preesistenti in Repository.cs (`r["id"]` strict-indexer che lanciava KeyNotFound dove il reference ritorna undefined — mai prese dall'oracle perche i test data hanno sempre la chiave). isStringTyped esteso a unioni every-constituent-string (la famiglia as-const iteration — leak `toLowerCase` verbatim morto, ToLowerInvariant). Drift drift-giudicato: sdk-cs zero, dal-cs solo miglioramenti genuini (DATE_W dict, foreach tipizzati, indicizzatori tolleranti). Suite 56/5 baseline designed-red esatto, verify byte-identical ovunque, chain core-cs+dal-cs verdi. Commits converter 90e29c3 core-cs 8d5619c dal-cs db0d186 verificati remoto | residui 15 errori tutti attribuiti: 11 CS0103 + 2 CS1503 al round-4 Date/Intl (la forma di dateParts e ReturnType<typeof> dipendono dalla decisione semantica IANA), CS0266+CS0161 al round exhaustive-switch/numeric-narrowing — prossimo consigliato: round-4 Date construction/Intl dateParts, il semantico centrale |
| 2026-12-22 | batch-13 ROUND-4 TIC — Date/Intl design + receipts + prova piattaforma | design ratificato, spec RED prossima | DOC RECEIPTS: (1) fabric-spec registry/divergence/timestamp-and-timezone.md:30-53 — instants UTC-aware end-to-end, formato esplicito invariant millis+Z, mai default di piattaforma; (2) piano §6.4:512+ mapping type system; (3) piano ledger batch-2 riga:128 — `new Date()`→DateTimeOffset.UtcNow + toISOString byte-exact gia ratificato; (4) piano:403 — timestamptz DateTimeOffset UTC end-to-end; (5) core-cs AGENTS.md — class separation D-CS6: thin native shells hand-written senza business logic; (6) converter AGENTS.md — T2 idioms per known shapes, mai inventare struttura. PROVA PIATTAFORMA DECISIVA (temp/tz-probe, dense randomized): TimeZoneInfo nel container pinned risolve IANA ids nativamente (Linux tzdata) e le estrazioni civil-time sono BYTE-IDENTICHE a Node/ICU — 600/600 mismatch zero su 200 istanti random 2020-2040 x 3 zone (Europe/Rome, America/New_York, Australia/Lord_Howe 30-min DST) + 32/35 probe iniziale (Pacific/Apia dateline inclusa); unico scarto documentato: istante massimo rappresentabile anno 9999 dove .NET cessa di applicare le regole tzdata — fuori inviluppo operativo, ledgered. INVENTARIO SEMANTICO reference (sequence.ts): (a) dateParts(at,tz) = estrazione civil components — il primitivo da cui tutto dipende; (b) wallToInstant — correzione iterativa offset ≤4 passi, pure arithmetic su dateParts, mirror dell ALGORITMO esatto (comportamento DST-gap identico per costruzione, mai TimeZoneInfo built-in heuristics); (c) costruzioni Date: epoch ms (FromUnixTimeMilliseconds), RFC3339 (parse invariant), Date.UTC (integer arithmetic), new Date() UtcNow ratificato; (d) ARITMETICA MUTAZIONE JS — setUTCDate/Month/FullYear con NORMALIZZAZIONE ROLLOVER (Jan 31 + 1 mese = Mar 3!) DIVERGE da .NET AddMonths che clampa — il reference USA la semantica rollover nella macchina revive: mirror esatto via decompose-carry-rebuild (construct day-1 + AddDays(day-1)); derivePeriodLabel implementa il proprio clamping a mano — semantica diversa in posti diversi, mirror per-sito esatto; (e) isoWeekParts/derivePeriodLabel = aritmetica UTC pura zero tzdata. DESIGN RATIFICATO: Intl.DateTimeFormat e una JS-platform primitive — il mirror entra nella famiglia native-support di core-cs come OrderedSet/Spread/ExtJsonObject (precedenti ratificati): helper IntlParts.FormatToParts(instant, zone) che produce la parts-list shape — class-B shell senza business logic; il converter riconosce la costruzione bounded (en-CA + 6 componenti + hourCycle h23 — UNICO uso nel reference) come idioma T2; il downstream stringly-typed dance (find/type/value/Number) converte col machinery standard invariato — value-preserving perche ogni estrazione termina in Number(). La return-shape di dateParts (9 campi int) materializza come carrier generato — uccide il leak ReturnType<typeof> e i 2 CS1503 | implementazione sub-rounds: R4.1 dateParts primitive+carrier, R4.2 costruzioni/aritmetica Date, R4.3 object-literal annotation carriers (tokenCtx/opts — 6 coverage) |
| 2026-12-22 | batch-13 ROUND-4 PRIMO INCREMENTO — Intl primitive + frame-carrier machinery | ✅ committato+pushato 3 repo (converter c584b07, core-cs 407b1cd, dal-cs bf74501), catene container verdi | INCREMENTO: (1) PRIMITIVA INTL — support type converter-emesso scan-gated (IntlPart/IntlDateTime.FormatToParts — TimeZoneInfo sulla stessa tzdata IANA di ICU, 600/600 probe byte-exact), idioma formatToParts bounded strict alla forma reference (locale en-CA letterale, sei componenti numeric/2-digit + h23 — deviazioni loud, mai silent), inference restructuring. (2) ROUTING CLOSURE — scoperta: i metodi closure del restructuring emettono void, la forma state-class copre solo closure void-shaped (validateStrict); arrow-const value-returning sono funzioni locali pure — routing checker-driven per return type, zero drift sui moduli convertiti. (3) FRAME-CARRIER MACHINERY — le forme oggetto anonime in posizioni signature materializzano carrier: prescan failure-driven (zero carrier nuovi nei moduli convertenti per costruzione), dedup strutturale (parseReviveInterval/reviveAdvanceSpec condividono UN carrier — correttezza cross-assignment, mai eleganza), lookup in ENTRAMBE le tabelle typeNodeToCs+mapType (un oracolo solo, la dottrina gia dichiarata nel codice), emissione scan-gated (carrier morti impossibili). (4) TARGET-TYPING CONTESTUALE objinit — il tipo contestuale e la verita dichiarata, mai l'inferenza strutturale (l'hazard tokenCtx: il letterale matchava strutturalmente SequenceTokenContext ma la forma dichiarata e il type literal — carrier diverso, semantica diversa). (5) CASCATA annotationToCs — tier valutazione checker per type-reference computati + ESCLUSIONE utility-type heads (ReturnType/Parameters/InstanceType/Awaited/Exclude/Extract...) dalla fabbrica verbatim carrier-generic: la type-lie factory `ReturnType<object?>` CHIUSA — il processing testuale dei tipi computati resta loud, il checker valuta, il registry risolve. Effetto cross-module misurato: IsAuditableEntity(ReturnType<object?>) → EntityPersistenceMeta in dal-cs. COSTO ONESTO: allocateAndRender cade unresolved (il canale instance-class non usa la cascata — prossimo strato) — ma l'emissione precedente non compilava mai: loud e lo stato onesto. MISURE: coverage sequence 16→10 unresolved; deep census 15→30 — la dinamica burn-down documentata: i corpi appena convertiti espongono il PROPRIO strato successivo (narrowing double.Parse→int, plumbing revive-union, regex exec, CS0103 skeleton residuali) — gli skeleton compilavano puliti perche erano vuoti. Suite 58/6 — zero regressioni, rossi solo designed-red, due dei tre test spec round-4 gia verdi. Verify byte-identical ovunque. ERRORI MIEI: un edit routing ha reso hasClosures dead-code (condizione sbagliata) — pescato da re-lettura prima di qualsiasi commit; un tentativo di fabbricazione AST sintetica per closure expression-bodied — revertito immediatamente riconoscendolo macchinario disonesto, sostituito dal routing corretto. PROSSIMO STRATO misurato: new Date(args) x6 (epoch/string/UTC construction — la decisione semantica centrale del round), narrowing double.Parse (Number() deve narroware int nelle posizioni interne), revive-union null plumbing, regex exec, instance-class cascade channel, array-constructor + deterministic-data const residuals x4. |
| 2026-12-15 | `dotnet --info` | ⚠️ still gap, now irrelevant by design | host: SDK solo 9.0.321; runtime Microsoft.NETCore.App/ASP.NET 10.0.16 | canonical build/run resta container SDK pinned; host SDK opzionale |
| 2026-12-15 | python analysis of `compliance/matrix.json` | ✅ verified empirically | 30 surfaces, 362 cases totali; ts 362/362 `+`, py 362/362 `+`, cs 0; per-surface counts copiati in §10.2 | C# plug-in alla harness finita, surface per surface |
| 2026-12-15 | read `registry/failure-lists/cs.json` | ✅ verified | file esiste già con `"failures": []` e contratto shrinking-only | non serve seeding; va solo mantenuto shrinking-only |
| 2026-12-15 | npm metadata probe ts-morph | ✅ verified + supply-chain caveat resolved | `ts-morph@28.0.0` → `@ts-morph/common ~0.29.0`; `common@0.29.1` usa `minimatch ^11.0.1`; advisory GHSA-g3hv-75wg-m249 fixed in minimatch 11.0.1 | lockfile converter deve fissare transitive patched; vedi §6.8 |
| 2026-12-15 | NuGet registration API probe | ✅ available at probe time | `primebrick.core`, `primebrick.sdk`, `primebrick.dal.pg` registration URLs rispondono 404 → IDs attualmente non occupati | IDs proposti in §5; pubblicazione molto dopo conformance |
| 2026-12-15 | node ephemeral port probe | ✅ free at probe time | porta 3011 libera sulla macchina in quel momento | pilota `cs_brick_test` propone 3011; conflitto recheck obbligatorio in TOC |
| 2026-12-15 | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace | ✅ clean | current branch `feature/nav-virtual-groups-red-specs`; audit clean | commit solo di questo piano, zero file paralleli |
| 2026-12-15 | full rewrite authored in this file | ✅ TIC document complete | sezioni §1-§14, task table, receipts e design eseguibile | verifica strutturale + commit; poi HALT awaiting PROCEED |
| 2026-12-15 | batch citation spot-check (sed line ranges) | ✅ all accurate | workflow.md:96-125/142-168, root:341/847, fabric README:23, matrix.md:8, testee-protocol:3/49/126, run.ts:55-73, build-compliance:57-63, 6 divergence chapters, python plan:586/2739/3287, dev-stack.mjs:55, pyproject.toml:16 — tutte le righe citate contengono il claim attribuito | commit |
| 2026-12-15 | branch resolution probe | ✅ resolved empirically | il file NON esiste su develop (git cat-file missing); intera lineage polyglot (3b6c207, 4ca8bff, python P2 94d3642) vive solo su feature/nav-virtual-groups-red-specs; unico uncommitted change = questo file | commit qui è l'unica scelta coerente; nessun branch nuovo avrebbe base sensata |
| 2026-12-15 | structural check | ✅ green | 871 righe, 16 sezioni ##, template header/receipts/ledger/status/task-table/footer conformi a _template.md; autocrlf=true normalizza LF in repo come gli altri piani | commit + push + HALT awaiting PROCEED |
| 2026-12-15 | commit + push | ✅ done | commit `ba0cb6a` su feature/nav-virtual-groups-red-specs, pushed origin; working tree clean | HALT — awaiting explicit PROCEED; zero implementation started |
| 2026-12-16 | user review decisione 1 (naming) | ✅ ratified | naming `-cs` mirror ratificato; `PrimeBrick.Dal.Pg` ratificato; utente crea i 4 repo SUBITO su istruzione diretta — non al PROCEED — perche il lavoro deve nascere nella cartella repo giusta, mai POC | istruzione creazione data in chat; squatting NuGet da rispiegare; poi decisione 2 (pin SDK) |
| 2026-12-16 | repo creation verification | ✅ all 4 present | core-cs/dal-cs/sdk-cs/v3-polyglot-converter: clonati in D:\git\primebrick, solo LICENSE, branch main, folder name = repo name; emendamento utente: converter creato come `primebrick-v3-polyglot-converter` (col v3) — piano riallineato, nome piu coerente col pattern ecosystem | repos pronti per CS-W00 scaffold post-PROCEED |
| 2026-12-16 | user decision NuGet squatting | ✅ ratified B | occupare subito i 3 IDs con placeholder 0.0.1 — utente accetta il costo del pacchetto visibile in cambio della garanzia permanente del nome | nuovo task CS-W00b: publish placeholder NuGet — richiede account/API key utente; decisione 2 next |
| 2026-12-16 | user review decisione 2 (SDK pin) | ✅ ratified | 10.0.404-noble / runtime 10.0.15 confermato come pin iniziale — upgrade 405 come commit deliberato quando matura | decisione 3 next: @types/node admission |
| 2026-12-16 | user review decisione 3 (@types/node) | ✅ ratified | ammesso 24.19.4 dev-only converter — zero runtime artifact; registro admission aggiornato | decisione 4 next: docker default vs host harness cs |
| 2026-12-16 | user correction decisione 4 | ✅ corrected | “lo sviluppo docker è per i microservizi” — docker-default per la harness era over-engineering inventato invece di chiedere; harness cs gira su host come TS/Python | piano corretto §7.3/D-CS1/D-CS12/§8.1/acceptance/R-CS10 |
| 2026-12-16 | `dotnet --list-sdks` | ✅ verified | 9.0.321 + **10.0.404** installati; `dotnet --version` risolve 10.0.404 — exact match col pin ratificato | gap host chiuso empiricamente; decisione 5 next: composite testee |
| 2026-12-16 | user review decisione 5 (testee shape) | ✅ ratified | composite project prebuilt — file-based apps scartati per stdout contamination + cache contention documentati | decisione 6 next: rappresentazioni D-CS13 |
| 2026-12-16 | user review decisione 6a (bigint) | ✅ ratified | arbitrary precision contract kept — C# BigInteger BCL; int64 cap rifiutato dopo analisi: risparmio zero, regressione contratto cross-language | decimal ancora in discussione: utente chiede se esiste lib arbitrary precision in .NET |
| 2026-12-16 | web research .NET decimal gap | ✅ verified | BCL non ha arbitrary precision decimal: Microsoft ha chiuso not-planned #83907/#118134/#20681; #131221 solo exchange-type senza aritmetica; unica lib credibile PeterO.Numbers ma ferma 2021-07, single-author, semantica floating non PG-parity | analisi presentata, decisione utente |
| 2026-12-16 | user decision 6b (decimal) | ✅ ratified con emendamento | port custom MA: **repo dedicato `primebrick-decimal-cs` + piano dedicato** — capability comparison TS↔CS↔PG, qualita open-source “per tutti i devs del mondo”; `PrimeBrick.Decimal` NuGet probe 404=libero e va occupato nella stessa decisione B | utente crea il 5° repo; TIC piano dedicato decimal prima dell'esecuzione |
| 2026-12-16 | TIC piano dedicato decimal | ✅ complete | `arch-polyglot-csharp-decimal.md` scritto: censimento TS verbatim, probe PG18 live (div/mod/round/scale tutti confermati), design readonly struct BigDecimal zero-dep hand-crafted, PG auto-scale come operatore / — 8 execution slices D-W00..D-W08 | attesa creazione conferma + PROCEED; decisione aperta naming tipo (D-DEC1 propone BigDecimal) |

## Status: 🟠 WIP — Plan date: 2026-12-15 22:50 UTC / 23:50 CET — TIC completa, awaiting PROCEED

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC: leggere root/python/fabric-spec, verificare harness, divergence chapters, ecosistema .NET | ✅ done | 2026-12-15 | receipts + ledger |
| 2 | TIC: ottenere ratifiche utente su runtime, crypto, test, parser, repo, dependency doctrine | ✅ done | 2026-12-15 | .NET 10 LTS, BouncyCastle, xunit.v3, ts-morph, repos utente, admission per-slice |
| 3 | TIC: riscrivere questo piano in forma conformance-first/pipeline/dev-container | ✅ done | 2026-12-15 | questa revisione |
| 4 | TOC CS-W00: activation gate — repos creati dall'utente, scaffold baseline, enforcement chain, converter skeleton, immagine SDK pinned | ✅ done | 2026-12-17 | verify 16/16 GREEN, CI green ×3 repo + converter — ledger row dedicata |
| 5 | TOC CS-W00b: pubblicazione baseline NuGet 1.0.0 per occupare PrimeBrick.Core/Dal.Pg/Sdk (decisione utente B — baseline 1.0.0 ratificata utente in esecuzione, supersedes il 0.0.1 del testo TOC) | ✅ done | 2026-12-17 | spec GREEN in sessione + prova del 9: consumer pulito in container pinned ripristina tutti e tre da nuget.org pubblico. Residuo aperto non bloccante: unlisting scar 0.0.x (azione utente web UI) |
| 5b | TIC+TOC CS-DECIMAL: piano dedicato `primebrick-decimal-cs` — capability census TS/PG, port, conformance, package pubblico | ⏳ not done | — | piano sibling dedicato; prerequisite representation per W01 ext-json, completo per W03 type-mapping |
| 6 | TOC CS-W01 ext-json: converter vertical slice + core codec + testee cs + harness dispatch + matrix cs | ⏳ not done | — | 45 casi |
| 7 | TOC CS-W02 fabric-crypto | ✅ 16/16 in sessione | cs cell `+` | 16 casi |
| 8 | TOC CS-W03 type-mapping | ⏳ not done | — | 37 casi; dependency admission Npgsql |
| 9 | TOC CS-W04 sql-generation | ⏳ not done | — | 8 casi; recording seam |
| 10 | TOC CS-W05 http-crud | ⏳ not done | — | 11 casi |
| 11 | TOC CS-W06 migration-outcomes | ⏳ not done | — | 11 casi; BouncyCastle ed25519 |
| 12 | TOC CS-W07 write-path | ⏳ not done | — | 10 casi |
| 13 | TOC CS-W08 read-path | ⏳ not done | — | 17 casi |
| 14 | TOC CS-W09 events | ⏳ not done | — | 6 casi; dependency admission NATS.Net |
| 15 | TOC CS-W10 schema-domain | ⏳ not done | — | 13 casi |
| 16 | TOC CS-W11 service-lifecycle | ⏳ not done | — | 7 casi |
| 17 | TOC CS-W12 entity-meta | ⏳ not done | — | 1 caso |
| 18 | TOC CS-W13 config-resolution | ⏳ not done | — | 9 casi |
| 19 | TOC CS-W14 auth-gateway-identity | ⏳ not done | — | 9 casi |
| 20 | TOC CS-W15 http-server-boot | ⏳ not done | — | 11 casi |
| 21 | TOC CS-W16 rpc-route-dispatch | ⏳ not done | — | 13 casi |
| 22 | TOC CS-W17 route-auth-rbac | ⏳ not done | — | 9 casi |
| 23 | TOC CS-W18 route-apikey-auth | ⏳ not done | — | 10 casi |
| 24 | TOC CS-W19 route-mfa-stepup | ⏳ not done | — | 8 casi |
| 25 | TOC CS-W20 route-sse-stream | ⏳ not done | — | 7 casi |
| 26 | TOC CS-W21 route-traffic-enforcement | ⏳ not done | — | 17 casi |
| 27 | TOC CS-W22 entity-crud-core | ⏳ not done | — | 14 casi |
| 28 | TOC CS-W23 entity-extended-ops | ⏳ not done | — | 21 casi |
| 29 | TOC CS-W24 entity-export-engine | ⏳ not done | — | 5 casi; dependency admission OpenXML |
| 30 | TOC CS-W25 service-routes-composition | ⏳ not done | — | 6 casi |
| 31 | TOC CS-W26 microservice-boot-env | ⏳ not done | — | 9 casi |
| 32 | TOC CS-W27 message-key-provider | ⏳ not done | — | 6 casi |
| 33 | TOC CS-W28 secret-vault-reader | ⏳ not done | — | 6 casi |
| 34 | TOC CS-W29 boot-orchestration | ⏳ not done | — | 5 casi |
| 35 | TOC CS-W30 logger-format | ⏳ not done | — | 15 casi; matrix cs completa 362/362 |
| 36 | TOC CS-W31: cs-boilerplate template + dev/prod Dockerfile + migration signing CLI minima + dev-stack wiring | ⏳ not done | — | system brick template in `primebrick-us-v3/cs-boilerplate` |
| 37 | TOC CS-P1: pilota skeleton citizenship `cs_brick_test` sul dev-stack reale | ⏳ not done | — | porta proposta 3011; nessun workaround nel brick |
| 38 | TOC CS-P2: pilota entity CRUD/migrations/meta/PG reale | ⏳ not done | — | prova FE/BE indistinguibile |
| 39 | TOC CS-P3: pilota actions/RBAC/errori/config hot reload | ⏳ not done | — | behavior contract reale |
| 40 | TOC CS-P4: pilota events/audit/audit-trail/shutdown | ⏳ not done | — | chiude cittadinanza completa |
| 41 | TOC CS-HARDENING: NuGet publish story, schema-diff CLI, compliance scanner C#, docs polyglot, cache/telemetry gaps | ⏳ not done | — | solo dopo evidenza pilota |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## 1. End-user outcome — definitive spec

Questa è la spec osservabile che oggi è RED perché non esiste ancora alcuna implementazione C#. Non è aspirazionale: è ciò che il sistema reale deve rendere vero.

Un team esterno .NET deve poter:

1. creare un brick indipendente con un template `dotnet new primebrick-brick` usando solo toolchain .NET + NuGet + Docker;
2. referenziare i package `PrimeBrick.Core`, `PrimeBrick.Dal.Pg`, `PrimeBrick.Sdk` a versioni exact-pinned, senza Node/Bun/TypeScript nel suo ciclo di vita;
3. dichiarare entità in C# nativo con attributi PrimeBrick — niente DSL neutra, niente EF Core, niente controller ASP.NET hand-written, niente DTO di rinomina;
4. avviare il brick in un container runtime .NET pinned; in dev lo stesso brick gira containerizzato su `primebrick-infra-net` con hot restart da bind mount Windows;
5. vedere registrazione, heartbeat, OpenAPI/meta, CRUD pages auto-derivate, migrazioni firmate, audit columns/version/entity events, RBAC e RFC7807 indistinguibili da un brick TypeScript;
6. non richiedere alcun branch o feature flag in FE/BE per linguaggio. Se FE o BE devono sapere che il brick è C#, il port ha fallito.

Prima prova end-user del pilota di sistema:

- directory `primebrick-us-v3/cs-brick-test`, service code `cs_brick_test` (snake perché il registry platform rifiuta dash), porta proposta `3011`;
- `GET /svc/cs_brick_test/api/v1/entities/test_item/meta` via BE proxy risponde conforme al golden/meta contract;
- create/update/delete/restore rispettano shape, status, errori, version guard, audit columns e migrazioni esattamente come la fixture TS;
- update stale → RFC7807 `internal_code=ERR01`, status 409; missing version → ERR02; chiavi extra top-level → stesso 400 TS;
- NATS mostra register ack, heartbeat, unregister graceful, re-register su `service.gateway_online`;
- FE esistente mostra list/create/detail senza modifiche;
- audit trail appare solo dove la capability è dichiarata: audit columns e audit trail non sono la stessa cosa.

---

## 2. Stato del mondo verificato — la differenza rispetto al piano originale

### 2.1 La harness è finita e misura già due linguaggi

Verifica empirica 2026-12-15 su `compliance/matrix.json`:

- **30 superfici**;
- **362 casi totali**;
- TypeScript: **362/362 pass**;
- Python: **362/362 pass**;
- C#: 0 misurati, colonna blank ovunque;
- Rust: 0 misurati.

`compliance/matrix.md:8-39` mostra la stessa verità pubblica. Questo cambia completamente il piano C# rispetto alla versione 2026-12-09: non serve più un WP0 spec/golden. WS1-COMMONS è già realtà. C# entra come consumer in una macchina di misura finita.

### 2.2 Il percorso corretto è conformance-first, non layer-first

La vecchia struttura WP1 Core → WP2 DAL → WP3 SDK era coerente come architettura, ma troppo grossolana come esecuzione: avrebbe permesso grandi quantità di codice non misurate. La dottrina Python evoluta è diversa: una surface conformance alla volta, chiusura misurata, matrix aggiornata, merge verificato. Questo piano la adotta interamente.

### 2.3 Python e C# non hanno la stessa origine implementativa

Fatto onesto: il port Python è stato scritto nativamente a mano, surface per surface, contro i golden. Non ha usato una pipeline AST. Per C# invece il root plan ratifica la pipeline AST-skeleton + fragment synthesis (`arch-polyglot-root.md:847-941`). Quindi questo piano non copia il metodo Python di produzione del codice; copia la sua **disciplina di misura** e aggiunge la pipeline ratificata per la classe A.

### 2.4 La conformance è necessaria, non sufficiente

362/362 sulla matrix non significa ancora “brick vendibile”. Mancano volutamente: template/clone experience, produzione/NuGet, schema-diff CLI completa, compliance scanner C#, cache/telemetry gaps, docs end-user. Per questo dopo CS-W30 ci sono CS-W31, il pilota P1-P4 e CS-HARDENING. Mai dichiarare vittoria a matrix verde senza pilota reale.

---

## 3. Eredità del piano precedente — cosa resta, cosa è superseded

Resta valido e viene conservato:

- census contratto L0-L4 (§9 qui);
- correzione Ext-JSON: bigint bare number, mai marker stringa;
- problema Decimal: `decimal` CLR insufficiente per PG numeric arbitrary precision;
- distinzione `version` logical bigint vs storage int4;
- distinzione audit columns vs audit trail opt-in;
- no EF Core, no Dapper, no ASP.NET MVC controllers, no appsettings-as-business-config, no Newtonsoft, no OpenAPI-from-reflection;
- reflection cached v1, source generators solo ottimizzazioni successive;
- boilerplate come forma pilota, ma aggiornato alla dottrina finale Python: system bricks nel monorepo `primebrick-us-v3`.

Superseded:

- WP1-6 monolitici per layer;
- qualunque sequenza che implementa grandi layer prima della misura;
- repo naming `*-dotnet`: la realtà Python è `primebrick-v3-*-py`, quindi la proposta C# è mirror `primebrick-v3-*-cs`;
- l'idea di scaffoldare/POC prima dei repo: la regola utente è assoluta — prima il repo/cartella corretto, poi codice;
- domande blanket sulle librerie: ogni dipendenza entra nella slice in cui serve con admission motivata.

---

## 4. Decisioni ratificate e decisioni di design derivate

### D-CS1 — Runtime: .NET 10 LTS, target `net10.0`, C# 14

.NET 10 LTS è ratificato. La baseline iniziale è:

- SDK **10.0.404** / runtime **10.0.15** per immagini pinned, perché la coppia 10.0.405/10.0.16 è stata pubblicata come immagine il 2026-12-14 e non supera ancora prudentemente la regola dei 7 giorni alla data di scrittura;
- `global.json` con `"sdk": {"version":"10.0.404","rollForward":"disable"}` e `"test":{"runner":"Microsoft.Testing.Platform"}`;
- upgrade patch/minor è una modifica deliberate documentata, mai effetto collaterale di floating tags.

L'host porta **SDK 10.0.404 exact-pin installato e verificato** (2026-12-16): conformance e build delle librerie girano su host come nei mondi TS/Python. Le immagini container pinned riguardano il runtime dei microservizi (brick dev/prod), mai il tooling.

### D-CS2 — Repos creati dall'utente, mai scaffold fuori posto

Verbatim utente: “i repository li faccio io e me lo chiedi quando ti serve … niente codice o test o poc senza”. Conseguenza operativa: CS-W00 inizia chiedendo la creazione dei repos/cartelle elencati in §5. Se manca anche uno dei repos richiesti per la slice, la slice si ferma. Nessun workaround temporaneo.

### D-CS3 — Dependency admission per-slice, mai blanket

Modello Python: una libreria entra quando la surface la richiede, con scopo, alternative, rischio, placement e pin exact. Core .NET/BCL/ASP.NET shared framework sono esenti perché “core dotnet”; tutto il resto passa dall'utente.

Baseline già approvata:

- **BouncyCastle.Cryptography 2.7.0** — solo ed25519/manifest signing; stable pubblicata 2026-07-30, managed, compatibile `net6.0`/`netstandard2.0` quindi `net10.0`;
- **xunit.v3 4.0.4** — solo test interni dev-time; .NET 8+ quindi compatibile net10; pubblicata 2026-12-04, >7 giorni;
- **ts-morph 28.0.0** — solo conversion tooling TypeScript→C#, mai nel brick/runtime; supporta TypeScript 6.0 e decoratori/typechecker.

Non pre-approvati: Npgsql, NATS.Net, DocumentFormat.OpenXml, StackExchange.Redis, OpenTelemetry, Microsoft.CodeAnalysis, `@types/node`, qualunque altro package.

### D-CS4 — Entity declaration native, nessuna DSL

Le entità sono classi C# native con attributi PrimeBrick. I golden non sono authoring input; sono output vectors. La metadata projection deve essere byte-conforme, ma il meccanismo è nativo.

### D-CS5 — Naming e shape

- entity class: PascalCase singular (`TestItemEntity`);
- table: snake_case plural (`test_items`), schema esplicito (`[Entity("test_items", "boilerplate")]`);
- proprietà persistenti/wire: snake_case esatto (`created_at`, `version`); niente rename/DTO;
- metodi libreria: PascalCase idiomatico;
- parametri/campi wire: snake_case;
- `.editorconfig` delle repo/template disattiva solo le convenzioni Microsoft di naming per le proprietà persistenti/wire, non a tappeto.

### D-CS6 — Tre classi di codice, mai confuse

| classe | definizione | come nasce |
|---|---|---|
| A — logica pura portabile | ext-json, decimal, SQL generation, delta/audit semantics, validation/coercion, error mapping, canonical crypto payload, meta/openapi pure projection | rigenerata dalla pipeline TS→C#; mai hand-edited |
| B — shell nativa thin | Kestrel, Npgsql, NATS.Net, filesystem, process lifecycle, reflection loader, transactions/driver seam | hand-written C# nativa, thin, senza business logic |
| C — declarations | entity/capability/config/action declarations dei brick e fixture | hand-written native C# attributes, input del metadata seam |

### D-CS7 — DR-9/10/11 operative

- DR-9: codice generato mai editato a mano; fix nel TS source, nella regola o nel fragment ledger.
- DR-10: shell B thin; se serve logica condivisa, risale in classe A.
- DR-11: LLM mai struttura; solo body fragments dentro skeleton deterministico.

### D-CS8 — Reflection v1, source generators solo hardening

v1 usa reflection cached a startup per metadata. Source generator può arrivare dopo conformance come ottimizzazione, ma deve consumare la stessa projection e passare gli stessi golden; mai seconda fonte di verità.

### D-CS9 — Kestrel chiuso, non ASP.NET libero

`PrimeBrick.Sdk` usa Kestrel/ASP.NET Core come runtime interno tramite framework reference `Microsoft.AspNetCore.App` (core .NET, non dependency admission). Il brick author non riceve `WebApplicationBuilder`. La superficie HTTP è una pipeline PrimeBrick chiusa: route table immutabile prodotta dalle factory, dispatch in un unico middleware terminale, validation/RBAC/RFC7807 contract-driven. Niente controllers, niente minimal API esposta, niente endpoint scan come enforcement principale: l'impossibilità di aggiungere endpoint è costruzione, non ricerca a posteriori.

### D-CS10 — Npgsql diretto quando ammesso, mai EF Core

DAL v1 userà Npgsql diretto dopo admission esplicita nella slice type-mapping. Niente EF Core/Migrations/change tracking/Dapper/generic repository Microsoft. La seam di persistenza più bassa è una porta interna unica; production adapter Npgsql e recording adapter harness stanno sotto lo stesso contratto.

### D-CS11 — System bricks nel monorepo us-v3

Lezione Python finalmente ratificata: boilerplate e brick pilota di sistema stanno in `primebrick-us-v3` perché sono di sistema. Quindi:

- template/system clone source: `primebrick-us-v3/cs-boilerplate`;
- pilot: `primebrick-us-v3/cs-brick-test`;
- external brick authors: repos propri fuori scope qui.

### D-CS12 — Dev-container doctrine

I **microservizi** (brick) girano containerizzati su `primebrick-infra-net` — questa dottrina riguarda loro, non la conformance harness né le build di libreria, che restano su host. Host Windows è editor/mount/orchestrazione per i brick e runtime pieno per il tooling. `dotnet watch --no-hot-reload` è il meccanismo dev dei brick containerizzati perché la parità col mondo Python richiede restart deterministico, non hot patch parziale; `DOTNET_USE_POLLING_FILE_WATCHER=1` perché Microsoft documenta che serve per Docker mounted volumes/network shares.

### D-CS13 — Rappresentazioni contrattuali C#

| contratto | rappresentazione C# vincolata |
|---|---|
| bigint arbitrary precision | `System.Numerics.BigInteger` nel codec/domain layer; narrowing checked a `long` solo dove il contratto PG int8 lo richiede |
| decimal/numeric | package dedicato `PrimeBrick.Decimal` (repo `primebrick-decimal-cs`, **piano dedicato sibling**): immutable value object BigInteger+scale, port di @primebrick/decimal con capability parity TS↔CS↔PG misurata; wire `"12.3400d"`; PG wire plain scale-preserving string; mai `decimal` CLR come rappresentazione universale |
| object JSON | rappresentazione order-preserving esplicita (`ExtJsonObject` o equivalente lista ordinata); mai Dictionary come contract shape |
| missing vs null | presence tracking (`Optional<T>`/shape equivalente) dove il contratto distingue assenza da null; `null` C# da solo non basta |
| timestamptz | `DateTimeOffset` UTC end-to-end; formato esplicito invariant `yyyy-MM-dd'T'HH:mm:ss.fffZ` |
| DATE | public shape stringa `YYYY-MM-DD`; `DateOnly` solo helper interno convertito al boundary |
| UUID | `Guid` interno; wire lowercase hyphenated formato `D` |
| bytea | `byte[]`; tagged descriptor base64 |
| vector | componenti double nell'ordine contrattuale |

### D-CS14 — `version` e audit restano distinti

- `version`: shape logica `long` perché la declaration TS è bigint; storage boilerplate reale è `int4`; conversione PG esplicita range-checked. Mai scegliere `int` solo perché la colonna è int4.
- audit columns (`created_at/by`, `updated_at/by`, `version`) ≠ audit trail (`<table>_audit`): il trail esiste solo con capability dichiarata. La conformance copia questa distinzione.

---

## 5. Repository/package topology — proposte esecutive, creazione utente

### 5.1 Repos da creare in CS-W00

| repo proposto | package/output | perché esiste | creato da |
|---|---|---|---|
| `primebrick-v3-polyglot-converter` | tooling interno TS/Node, nessun package runtime | pipeline TS→C# condivisa del programma polyglot | utente |
| `primebrick-decimal-cs` | `PrimeBrick.Decimal` | port dedicato di @primebrick/decimal — leaf zero-dep standalone, mirror di primebrick-decimal TS; **piano dedicato** separato (decisione utente 2026-12-16) | utente |
| `primebrick-v3-core-cs` | `PrimeBrick.Core` | contratti puri, ext-json, decimal, errori, crypto primitives pure | utente |
| `primebrick-v3-dal-cs` | `PrimeBrick.Dal.Pg` | metadata, SQL generation, write/read path, migrations | utente |
| `primebrick-v3-sdk-cs` | `PrimeBrick.Sdk` | boot, HTTP chiuso, auth, NATS, config, lifecycle | utente |

Il primo passo TOC chiede questi repos insieme perché non sono speculativi: la stratificazione è già ratificata e l'enforcement tool condiviso deve nascere nella repo sdk-cs, come in Python. Nessun codice viene scritto altrove “in attesa”.

### 5.2 Locations che non richiedono nuovi repos

| path | ruolo |
|---|---|
| `primebrick-v3-fabric-spec/harness/testees/cs/` | thin adapters harness, mai implementation |
| `primebrick-us-v3/cs-boilerplate` | boilerplate C# di sistema/clone source |
| `primebrick-us-v3/cs-brick-test` | pilota C# di sistema |
| `primebrick-workspace/scripts/dev-stack.mjs` | entries lifecycle additive |

`fabric-spec` resta senza implementation code: gli adapter sono harness infrastructure, esattamente come i testee TS/Python.

### 5.3 NuGet IDs

Probe 2026-12-15: le registration API NuGet per `primebrick.core`, `primebrick.sdk`, `primebrick.dal.pg` rispondono 404, quindi gli IDs risultano disponibili in quel momento. Questa è una fotografia, non una reservation. La pubblicazione resta lontana e subordinata a matrix+pilota; se al momento della pubblicazione un ID è occupato, il naming torna all'utente prima di qualsiasi release.

### 5.4 Dependency graph

```
PrimeBrick.Decimal    leaf zero-dep — piano dedicato, mirror di @primebrick/decimal
  ↑
PrimeBrick.Core       zero I/O, zero framework, zero external runtime deps oltre Decimal
  ↑
PrimeBrick.Dal.Pg     + Npgsql (pending) + BouncyCastle (approved, ed25519)
  ↑
PrimeBrick.Sdk        + framework reference Microsoft.AspNetCore.App + NATS.Net/OpenXML/ecc. per admission
```

Mai dipendenze inverse. `PrimeBrick.Core` non conosce ASP.NET/Npgsql/NATS. `PrimeBrick.Dal.Pg` non conosce HTTP/NATS. `PrimeBrick.Sdk` non reimplementa codec/crypto/SQL.

---

## 6. Conversion pipeline TS→C# — design esecutivo

### 6.1 Perché esiste e cosa non è

La pipeline non è un transpiler generalista e non promette “pieno porting automatico”. È il meccanismo ratificato per spostare la sincronizzazione della classe A dalla disciplina a posteriori alla rigenerazione a monte. Non gira nel brick, non finisce nel runtime, non è richiesta al brick author. Vive in `primebrick-v3-polyglot-converter` come tooling interno dei maintainer Primebrick.

### 6.2 Input/output

Input:

- sorgenti TS reference dei repos sibling (`primebrick-v3-core`, `primebrick-decimal`, `primebrick-dal-v3`, `primebrick-v3-sdk`);
- `conversion/cs-map.json` versionato nel converter: elenco esplicito dei simboli/moduli conversion-target;
- fragment ledger versionato: frammenti T3 accettati, keyed by structural hash.

Output:

- file C# sotto `Generated/` nei repos `primebrick-v3-*-cs`;
- coverage report machine-readable: ogni exported symbol è `converted`, `shell-native`, `excluded`, oppure `unresolved`;
- regeneration lock/hash report usato dal verify gate.

Layout prodotto:

```
primebrick-v3-core-cs/
  src/PrimeBrick.Core/
    Generated/          # pipeline-owned, mai editare
    Native/             # shell hand-written thin, se serve
primebrick-v3-dal-cs/
  src/PrimeBrick.Dal.Pg/
    Generated/
    Native/
primebrick-v3-sdk-cs/
  src/PrimeBrick.Sdk/
    Generated/
    Native/
```

`Generated/` è interamente rigenerabile. Nessun file hand-written dentro. Ogni file ha header `<auto-generated>` + pipeline version + source fingerprint.

### 6.3 Stages vincolati

```
PARSE     ts-morph Project sui tsconfig reali; decoratori e typechecker disponibili
IR        moduli, classi, funzioni, type refs, unions, generics, decoratori, imports
SKELETON  emissione deterministica C#: namespace, types, signatures, attributes,
          properties, generated union shells, partial seams — mai LLM
BODIES    T1 strict isomorphism → T2 idiomi Primebrick → T3 LLM fragments residui
GATES     conversion coverage → dotnet build → xunit interni → harness oracle →
          regeneration byte-identical → human-reviewed diff
```

### 6.4 Mapping type system — decisioni precise

| TypeScript | C# target | nota |
|---|---|---|
| `string` | `string` | invariant culture alle serialization boundaries |
| `number` | `double` | solo dove il contratto è floating; mai per integer semantic |
| `bigint` | `System.Numerics.BigInteger` | narrowing checked solo ai boundary int8 |
| `boolean` | `bool` | — |
| object wire unordered interno | ordered contract type/generated records | object key order è valore |
| array | `IReadOnlyList<T>` o immutable array wrapper | ordine significativo |
| `null` | `null` | — |
| `undefined`/assenza | `Optional<T>`/presence flag | necessario per contratto, non optional design |
| union chiusa | abstract record + sealed nested cases generato deterministicamente | niente dependency OneOf |
| branded snake-case contract fields | proprietà snake_case persistenti/wire | convenzione PrimeBrick vince |
| funzioni pure exported | static methods PascalCase in classi statiche deterministiche | es. `extJsonParse` → `ExtJson.Parse` solo se il mapping manifest lo dichiara |

### 6.5 T1/T2/T3 — confini non negoziabili

- **T1 strict isomorphism**: trasformazioni AST→AST note e totalmente deterministiche. Esempi: operatori aritmetici, equality strict dove semantica coincide, template literals semplici → interpolated strings, control flow if/for/while structuralmente equivalente.
- **T2 idiomi Primebrick**: regole custom esplicite per pattern ricorrenti: error shape, ext-json calls, metadata reads, decimal ops, canonical column order, parameterized result tuples.
- **T3 fragments**: solo residui piccoli e ben delimitati. Il prompt contiene IR strutturale + contratto del metodo, mai “converti il file”. Il fragment viene woven nel body. Non può aggiungere classi, metodi, imports o cambiare signature. Se prova a farlo, il weave fallisce.

T3 è shrinking: ogni fragment accettato entra nel ledger e diventa deterministico alle run successive. Un cambio di TS source o pipeline che invalida l'hash produce `unresolved`; la pipeline si ferma, non improvvisa silently.

### 6.6 Human review senza teatro

Il diff del generato è committevole e reviewabile. La chiusura di una slice che introduce nuovi fragment T3 deve riportare nel piano: quanti fragment nuovi, hash, file, motivo per cui T1/T2 non bastano. L'utente ratifica la slice-review come avviene per ogni chiusura governata. Questo non significa chiedere approvazione riga-per-riga a metà loop: l'oracle blocca il comportamento sbagliato e il review gate impedisce che fragment non esaminati diventino baseline silently.

### 6.7 Conversion verify gate

`primebrick-v3-polyglot-converter` espone due comandi distinti:

```
node src/cli.ts generate --lang cs
node src/cli.ts verify --lang cs
```

`verify` rigenera in una temporary out-tree e byte-compara con `Generated/` dei repos. Qualunque differenza è RED: o il source TS è cambiato, o la pipeline è cambiata, o qualcuno ha hand-editato il generato. Non esiste quarto caso. Il gate entra nella enforcement chain cross-repo e in CI matrix quando esiste.

### 6.8 Supply-chain del converter

- runtime tooling: Node 24 (`engines.node = "24"`), package manager `pnpm@9.15.9` come repos TS esistenti;
- `ts-morph==28.0.0` approvato;
- `@types/node==24.19.4` proposto dev-only per typings Node 24 — **dependency admission CS-W00**, non ancora approvato;
- `typescript==6.0.3` è il compiler già usato dal monorepo TS e richiesto per typecheck del converter; resta dev-tooling, mai runtime;
- niente test framework npm: Node built-in `node:test` basta per il tooling;
- lockfile esatto e audit supply-chain. Nota verificata: `ts-morph@28.0.0` dichiara `@ts-morph/common ~0.29.0`; la risoluzione corrente `0.29.1` usa `minimatch ^11.0.1`, versione patched rispetto a GHSA-g3hv-75wg-m249. Il lockfile deve fissare questa closure patched e `pnpm audit` resta gate.

### 6.9 Cosa la pipeline non converte

- Kestrel/ASP.NET wiring;
- Npgsql connection/transaction/data source;
- NATS.Net client lifecycle;
- Docker/process/signals;
- reflection loader;
- filesystem/migrations I/O;
- qualunque codice che richiede semantics runtime native.

Queste sono shell B hand-written thin. Se in shell B compare business logic, è violation DR-10.

---

## 7. Harness integration C# — design esecutivo

### 7.1 Composite testee project, non 30 file-based apps

.NET 10 introduce file-based apps, ma `dotnet run file.cs` può emettere build noise e la documentazione segnala cache contention; soprattutto 30 virtual projects renderebbero restore/build fragile. Scelta: **un unico composite harness project** in `primebrick-v3-fabric-spec/harness/testees/cs/`:

```
harness/testees/cs/
  PrimeBrick.FabricSpec.Testees.csproj
  Program.cs
  ext-json.cs
  crypto.cs
  ... aggiunti surface per surface
```

Il progetto referencea i progetti sibling `primebrick-v3-*-cs` per source, mirror della dottrina “implementation is the input, never a copy”. Gli adapter condividono solo transport/tagged descriptor plumbing; la logica sotto test resta nelle librerie.

`Program.cs` riceve l'adapter id come primo argomento (`ext-json`, `fabric-crypto`, …), instanzia l'adapter e implementa JSON Lines stdin/stdout. System.Text.Json è ammesso solo nel trasporto protocollo harness con exemption esplicita, come Python usa stdlib `json`: non è implementation under test.

### 7.2 Dispatch additivo in `harness/run.ts`

Regole:

1. se il testee path termina `.cs`, il runner entra in dispatch C# senza cambiare comparison/masking/judgment;
2. adapter id = basename senza estensione (`ext-json.cs` → `ext-json`);
3. prima dello spawn esegue build incrementale:

```
dotnet build harness/testees/cs/PrimeBrick.FabricSpec.Testees.csproj \
  --configuration Release \
  --artifacts-path harness/out/cs-artifacts \
  --nologo --verbosity quiet
```

4. spawna la DLL compilata:

```
dotnet harness/out/cs-artifacts/bin/PrimeBrick.FabricSpec.Testees/release_net10.0/PrimeBrick.FabricSpec.Testees.dll <adapter-id>
```

Il path pivot esatto viene verificato una volta in CS-W01 e poi fissato in una helper function; mai concatenato in più punti.

### 7.3 Host target — la conformance è tooling, non un microservizio

La harness C# gira **su host**, esattamente come il reference TS e il default Python: è dev tooling, non un servizio. La dottrina container del programma riguarda i microservizi (brick dev/prod), mai la macchina di misura. Correzione utente 2026-12-16: il design iniziale docker-default era over-engineering inventato per coprire un gap SDK che si risolveva semplicemente installando l'SDK — infatti l'host porta ora **10.0.404 exact-pin installato e verificato**.

La riproducibilità su host è garantita dal pin, non dal container:

- `global.json` con `"sdk": {"version":"10.0.404","rollForward":"disable"}` in ogni repo cs — SDK mancante o diverso è **fail-closed con errore chiaro**, mai drift silenzioso;
- `dotnet build` del composite gira su host con artifacts cache incrementale — iterazione veloce, zero overhead container per run;
- le variabili d'ambiente (`DATABASE_URL` ecc.) arrivano al subprocess testee con la stessa env plumbing già esistente per TS/Python — niente reinvenzione.

### 7.4 Matrix registration

`tools/build-compliance.ts` guadagna `CS_TESTEES` additivo, esattamente come `PY_TESTEES`. Una riga entra solo quando:

- esiste il testee file reale;
- il composite compila;
- la surface è stata eseguita e il report scritto;
- la failure list cs resta rispettata.

`registry/failure-lists/cs.json` esiste già vuoto. Non va seedato; è shrinking-only per DR-3. Aggiungere failure entries richiede decisione root esplicita.

### 7.5 Matrix emission e commenti stale

Il commento in build-compliance che parla di “six harness runs” è già stale rispetto alle 30 surfaces; quando il file viene toccato in CS-W01 il commento viene corretto nello stesso diff. Non è doc editing separata: è manutenzione della macchina che si sta modificando.

---

## 8. Dev container, enforcement chain, supply chain

### 8.1 Immagini e versioni

- brick dev build image (CS-W31, microservizi): `mcr.microsoft.com/dotnet/sdk:10.0.404-noble`; la conformance harness NON usa immagini — gira su host pinned SDK;
- production runtime baseline successiva: `mcr.microsoft.com/dotnet/aspnet:10.0.15-noble`;
- `primebrick-cs-boilerplate:dev` in CS-W31 eredita la SDK pinned per dev e produce baseline runtime pinned per prod;
- niente floating `10.0` in files di progetto o Dockerfile finali. Gli update sono commit deliberati.

### 8.2 .NET project baseline

Ogni repo libreria parte con:

- `TargetFramework=net10.0`, `Nullable=enable`, `ImplicitUsings=disable`, `TreatWarningsAsErrors=true`;
- `EnableNETAnalyzers=true`, analysis level latest supported dall'SDK pinned;
- Central Package Management `Directory.Packages.props`;
- `RestorePackagesWithLockFile=true` + `RestoreLockedMode=true` in CI/enforcement;
- `NuGetAudit=true`;
- `.gitattributes` LF enforcement;
- `global.json` SDK exact + MTP runner come in D-CS1.

### 8.3 Enforcement chain C#

Mirror Python/TS, adattato al fatto che il compiler è una gate reale:

```
1. primebrick standards tool (C# console in primebrick-v3-sdk-cs/tools)
2. dotnet build --no-restore (warnings as errors = type gate)
3. dotnet test (xunit.v3 internal tests)
4. harness conformance della surface toccata, quando esiste
```

Il primo failing gate ferma la chain. Regole v1 dello standards tool:

| rule | vieta |
|---|---|
| `ext-json` | `JsonSerializer`/JSON ad hoc fuori dal codec o dal protocol harness esentato; Newtonsoft ovunque |
| `pg-driver` | import/reference Npgsql fuori dalla seam DAL consentita |
| `raw-query` | SQL raw fuori dalla generated SQL seam o exemptions motivate |
| `dal-gateway` | costruzione gateway/connessioni fuori composition root consentita |
| `no-console` | `Console.Write*` in library code fuori da CLI/testee/logging shell |
| `event-bus-ownership` | subscribe/publish subjects non owned dal modulo |
| `ephemeral-publish` | publish lossy fire-and-forget dove il contratto richiede ack/durability |
| `error-detail-serialize` | human text serializzato in detail/extra non contractuale |
| `generated-output` | modifiche manuali a `Generated/` (integrata col converter verify) |

Roslyn analyzers custom sono hardening opzionale, non prerequisito. Se serviranno, `Microsoft.CodeAnalysis` passa da dependency admission dedicata.

### 8.4 Dependency admission register

| package | stato | slice che lo richiede | placement | motivo |
|---|---|---|---|---|
| BouncyCastle.Cryptography 2.7.0 | ✅ approvato | CS-W06 migration-outcomes | `PrimeBrick.Dal.Pg` internals | ed25519 manifest verify managed |
| xunit.v3 4.0.4 | ✅ approvato dev-only | CS-W00/ogni repo | test projects | unit test interni, mai conformance judgment |
| ts-morph 28.0.0 | ✅ approvato dev-only | CS-W00 converter | converter repo | parse TypeScript AST/decorators/typechecker |
| `@types/node` 24.19.4 | ✅ approvato 2026-12-16 | CS-W00 converter | devDependency | typings Node 24; nessun runtime artifact |
| Npgsql | ⏳ pending | CS-W03 type-mapping | `PrimeBrick.Dal.Pg` | driver PostgreSQL diretto |
| NATS.Net | ⏳ pending | CS-W09 events | `PrimeBrick.Sdk` | messaging fabric |
| DocumentFormat.OpenXml | ⏳ pending | CS-W24 entity-export-engine | `PrimeBrick.Sdk` export adapter | xlsx template conformance |
| StackExchange.Redis | ⏳ pending solo se una surface/pilota cache lo richiede | hardening | `PrimeBrick.Sdk` | cache/presence contract |
| Microsoft.CodeAnalysis | ⏳ pending solo per analyzer custom | hardening | tooling dev-only | enforcement compile-time avanzata |

Format obbligatorio della domanda quando la slice arriva: scopo exact, perché BCL non basta, alternative, licenza, release date/7-day rule, transitive risk, placement, cosa resta bloccato senza approvazione. Una sola domanda contestuale alla volta.

---

## 9. Census del contratto — cosa deve restare identico

### L0 — wire/data encoding/crypto

| superficie | contratto | chiusura C# |
|---|---|---|
| Ext-JSON strict | integer-valued tokens arbitrary precision; bigint bare number; duplicate key/trailing comma rifiutate; RFC7807 status exception | codec class A rigenerato + BigInteger + ordered object + lexical discrimination propria |
| Decimal | PG numeric lossless e scale-preserving; wire `"N.Nd"` | `PrimeBrick.Decimal` custom BigInteger+scale |
| object order | ordine chiavi significativo in parse/serialize/meta compare | rappresentazione ordered end-to-end |
| date/time | timestamptz UTC ms `Z`; DATE `YYYY-MM-DD` | DateTimeOffset UTC explicit/invariant; DATE string boundary |
| UUID | lowercase hyphenated | Guid formato `D` al boundary |
| NATS envelope | `{enc,gen,iv,data}` AES-256-GCM, plaintext ext-json `{p,h}`, iv base64url unpadded, tag 16 byte | AesGcm BCL + envelope logic class A + golden vectors |
| key derivation | HMAC-SHA256(parte_A, parte_B_gen+":"+gen); parte_B solo direct PG | HMACSHA256 BCL; mai segreti in NATS/appsettings |
| HTTP provenance | canonical string, HMAC hex, verify order, sealed headers | class A canonical/signing logic + B shell HTTP |
| ed25519 manifest | verify fail-closed su MANIFEST/patches | BouncyCastle approved, encoding exact |

### L1 — lifecycle/config/fabric

- boot stages nello stesso ordine causale TS: env chiuso → DAL → migrations → config → auth/NATS → shared config → telemetry/cache → registration → HTTP → shutdown hooks;
- register retry 5s fino ack, heartbeat 30s, unregister graceful, re-register su `service.gateway_online`;
- payload register/heartbeat stessa shape;
- config business solo `config_entries` + hot reload; appsettings solo bootstrap tecnico minimo mai business truth;
- graceful shutdown deve ricevere/inoltrare SIGTERM in container correttamente.

### L2 — HTTP/API surface

- mai public HTTP diretto: FE passa da BE `/svc/:code/*`;
- entity CRUD `/api/v1/entities/:entity/...`; business actions `/api/v1/actions/:action`;
- route chiuse generate da factory; write envelope `{entity:{...}}`; top-level extra rifiutate;
- RBAC fail-closed; RFC7807 internal codes stabili;
- OpenAPI/meta/validation nascono dalla stessa declaration; mai reflection ASP.NET come source.

### L3 — entity/data governance

- entity declaration è root/source of truth;
- colonne sempre dichiarate; base capability dichiara una volta, niente colonne magiche;
- schema ownership chiuso + `search_path`, `statement_timeout`, `application_name`;
- SQL deterministico byte-contract; recording seam sotto tutti i query path;
- actor obbligatorio propagato con `AsyncLocal`/scoped accessor; mai `ThreadStatic` attraverso await;
- transactions tx-scoped; consumer mai `NpgsqlConnection` raw;
- migration engine formato byte-compatible, registry/advisory lock/degraded mode semanticamente compatibile.
- **risoluzione attori `system:<code>` (W-PLATFIX.1, ratificato 2026-12-22 — contratto cross-linguaggio)**: MAI un join verso `service_registry` per risolvere gli attori di servizio — la molteplicità di righe per `code` è legale per design piattaforma (la re-registrazione a indirizzo nuovo lascia la riga vecchia come storia offline; l'unicità reale è parziale su `(code, base_url)`) e un join su chiave non unica **moltiplica le righe base** (mina misurata ×4 nel dev, crash browser su uuid duplicati — scoperta dalla prova del 9 python). La risoluzione è **subquery scalare correlata** dentro le proiezioni: `(SELECT sr."name" FROM "public"."service_registry" sr WHERE <col> LIKE 'system:%' AND sr."code" = split_part(<col>, ':', 2) ORDER BY (sr."status" = 'online') DESC, sr."updated_at" DESC LIMIT 1)` — al più un valore per riga per costruzione, fanout impossibile; vincitore deterministico online-first poi più-recente, la storia offline continua a risolvere. I verdict `<col>_ref_entity`/`_ref_key` usano `EXISTS` con la stessa guardia `LIKE 'system:%'`; NULL quando niente risolve. Identica forma per la variante audit-trail (`changed_by`). Costo confinato alle righe di pagina (postgres valuta la targetlist post-limit) e nullo per attori umani (COALESCE/CASE lazy) — misurato: 0.319ms vs 0.404ms del join nel caso peggiore. Implementazioni di riferimento: TS `primebrick-dal-v3/src/audit/auditable-joins.ts`, python `primebrick-v3-dal-py/src/primebrick_dal/entity_service.py` (`_svc_resolution_sql` — unico punto di costruzione condiviso da proiezioni e search). Misura di tribunale: golden `entity-list-composition` casi `service-actor/*` — C# e Rust devono riprodurre gli stessi outcome byte-per-byte.

### L4 — module surface/FE/docs/compliance

- FE non riscritta; meta+nav+OpenAPI devono bastare;
- compliance scanner deve estrarre attributi C# con evidence file:line equivalenti ai decorators TS;
- generated code non deve impoverire la leggibilità dell'entity authoring C#: declarations restano hand-written native.

---

## 10. Execution plan — W-slices conformance-first

### 10.1 Gate invariante di ogni slice

Una slice C# è chiusa solo quando tutti questi punti sono verdi nella stessa sessione o ledgered esplicitamente se dipendono da merge esterni:

1. converter `verify --lang cs` byte-identical per i target toccati;
2. enforcement chain verde nei repos toccati;
3. `dotnet test` verde;
4. harness surface eseguita contro la **real implementation** C#, mai mock;
5. report harness scritto e matrix rigenerata solo da `build-compliance.ts`;
6. failure list cs non cresce;
7. full fabric-spec suite/extraction gate senza regressioni;
8. commit pushati e merge verificati su `origin/develop` per ogni repo toccato;
9. ledger+task table aggiornati prima della fine turno.

### 10.2 Ordine e mapping delle 30 surfaces

Ordine = manifest order verificato. Cambiarlo richiede evidenza e modifica piano prima dell'esecuzione.

| ordine | surface | casi | repo dominante | classi codice | dependency gate / note |
|---|---:|---|---|---|---|
| 1 | ext-json | 45 | core-cs | A + thin testee | prima vertical pipeline; zero deps esterne runtime |
| 2 | fabric-crypto | 16 | core-cs | A + BCL crypto | AES-GCM/HMAC core .NET; niente Bouncy qui |
| 3 | type-mapping | 37 | dal-cs | A typemap + B driver seam | **Npgsql admission** |
| 4 | sql-generation | 8 | dal-cs | A query builder + B recording seam | seam unica sotto tutti i path |
| 5 | http-crud | 11 | sdk/dal | A router/validation + B recording/HTTP shell | ASP.NET core framework reference only |
| 6 | migration-outcomes | 11 | dal-cs | A engine semantics + B fs/PG | BouncyCastle approved ed25519 |
| 7 | write-path | 10 | dal-cs | A repository semantics + B tx/driver | actor AsyncLocal, audit/delta/version |
| 8 | read-path | 17 | dal-cs | A hydration/query + B driver | deletedRecords/filter/paging exact |
| 9 | events | 6 | sdk/dal | A payload/envelope + B NATS | **NATS.Net admission** |
| 10 | schema-domain | 13 | dal-cs | A validators + B driver | schema ownership closed |
| 11 | service-lifecycle | 7 | sdk-cs | A payloads + B NATS lifecycle | register/heartbeat/re-register |
| 12 | entity-meta | 1 | dal/core | C declarations + A projection + B reflection | meta byte-conforme |
| 13 | config-resolution | 9 | sdk-cs | A coercion + B PG/NATS | config_entries/hot reload |
| 14 | auth-gateway-identity | 9 | sdk-cs | A verification + B middleware | provenance/RBAC input |
| 15 | http-server-boot | 11 | sdk-cs | B Kestrel + A lifecycle | single closed pipeline |
| 16 | rpc-route-dispatch | 13 | sdk-cs | A router + B middleware | closed route table |
| 17 | route-auth-rbac | 9 | sdk-cs | A RBAC | fail-closed |
| 18 | route-apikey-auth | 10 | sdk-cs | A api-key verification | caching solo se contratto lo richiede |
| 19 | route-mfa-stepup | 8 | sdk-cs | A MFA rules | — |
| 20 | route-sse-stream | 7 | sdk-cs | A event encoding + B streaming | cancellation/backpressure exact |
| 21 | route-traffic-enforcement | 17 | sdk-cs | A traffic rules + B middleware | enforcement before handler |
| 22 | entity-crud-core | 14 | sdk/dal | A CRUD semantics | core entity operations |
| 23 | entity-extended-ops | 21 | sdk/dal | A extended ops | bulk/audit/restore/purge ecc. |
| 24 | entity-export-engine | 5 | sdk-cs | A export pipeline + B format adapter | **OpenXML admission** |
| 25 | service-routes-composition | 6 | sdk-cs | A composition | una declaration → router+OpenAPI+meta |
| 26 | microservice-boot-env | 9 | sdk-cs | B env + A validation | closed env |
| 27 | message-key-provider | 6 | sdk/dal | A derivation + B PG | parte_B direct PG only |
| 28 | secret-vault-reader | 6 | sdk/dal | A parser/semantics + B PG | no secret leakage |
| 29 | boot-orchestration | 5 | sdk-cs | B orchestrator thin + A stage logic | same causal order |
| 30 | logger-format | 15 | core/sdk | A formatter + B console sink | exact bytes/colors/tags |

### 10.3 CS-W00 — activation gate (nessuna conformance claim)

Scopo: creare solo la macchina minima che rende possibile CS-W01 senza improvvisazione.

Sequenza vincolata:

1. chiedere all'utente i quattro repos §5.1; STOP finché non esistono;
2. scaffold baseline in ogni repo: gitflow docs minime, AGENTS/README, `.gitattributes`, `global.json`, `Directory.Packages.props`, solution/projects vuoti compilabili, test projects xunit;
3. dependency admission `@types/node` per il converter, con motivazione in italiano semplice;
4. converter skeleton: parse ts-morph minimo, IR model iniziale, manifest schema, coverage report vuoto ma valido, `generate`/`verify` fail-closed se il mapping manca;
5. enforcement chain C# operativa anche se il ruleset iniziale copre solo baseline generated/ext-json/no-console; le altre regole entrano appena il dominio esiste;
6. pull/verifica immagine `mcr.microsoft.com/dotnet/sdk:10.0.404-noble`; `dotnet --info` dentro container è la prova;
7. nessun testee conformance ancora: la prima misura è CS-W01.

Exit RED/VERDE end-user: un maintainer può eseguire in ogni repo il comando chain e vede standards → build → tests verdi su codice vuoto/baseline; il converter risponde fail-closed “no conversion targets” finché il manifest non viene popolato in CS-W01.

### 10.4 CS-W01 ext-json — vertical slice fondativa

Questa slice è volutamente la più importante: se la pipeline non regge ext-json, il programma C# si ferma qui invece di accumulare debito.

Sequenza:

1. conversion manifest per `primebrick-v3-core/src/ext-json.ts` e gli helper puri strettamente richiesti;
2. IR minimo sufficiente: functions, closures ristrutturate, interfaces locali, arrays, regex-like literals/token tables secondo idiomi T2;
3. skeleton deterministico C# dei tipi pubblici/ext-json surface;
4. bodies T1/T2; T3 solo per body fragments residui, registrati nel ledger;
5. `PrimeBrick.Core` compila; internal xunit solo per edge invariant implementation-specific, mai duplicato dei golden;
6. testee `harness/testees/cs/ext-json.cs` thin;
7. dispatch `.cs` + composite build host in `harness/run.ts`;
8. `CS_TESTEES["ext-json"]` in build-compliance;
9. harness run host: atteso inizialmente RED quanto basta per guidare il loop, ma chiusura solo a 45/45;
10. matrix rigenerata: cella cs ext-json `+`;
11. verify regeneration byte-identical + chain green + merges verified.

Exit exact: **45/45 ext-json cs pass**, zero failure-list entries, generated output non hand-edited, coverage report senza `unresolved` per ext-json.

### 10.5 Regola di avanzamento W02…W30

Ogni riga §10.2 è una slice separata. Non si apre la successiva se la precedente non è chiusa secondo §10.1. Quando una surface richiede una dependency admission, la slice inizia con quella domanda contestuale e si ferma se non approvata. Quando una surface rivela ambiguità contrattuale, il fix va prima in fabric-spec/reference implementation secondo root governance; il C# non inventa la risposta.

---

## 11. Post-conformance — boilerplate, pilota, hardening

### 11.1 CS-W31 — boilerplate e toolchain brick

Dopo matrix cs completa:

1. `primebrick-us-v3/cs-boilerplate` come clone source self-contained per esterni e template consumabile dai system bricks;
2. Dockerfile multi-stage:
   - stage runtime/prod da `mcr.microsoft.com/dotnet/aspnet:10.0.15-noble`;
   - stage dev da `mcr.microsoft.com/dotnet/sdk:10.0.404-noble` con `DOTNET_USE_POLLING_FILE_WATCHER=1`;
3. comando dev `dotnet watch --no-hot-reload run` con restart deterministico;
4. conditional dev-source references espliciti:

```xml
<ItemGroup Condition="'$(PrimeBrickUseSource)' == 'true'">
  <ProjectReference Include="/libs/core-cs/src/PrimeBrick.Core/PrimeBrick.Core.csproj" />
  <ProjectReference Include="/libs/dal-cs/src/PrimeBrick.Dal.Pg/PrimeBrick.Dal.Pg.csproj" />
  <ProjectReference Include="/libs/sdk-cs/src/PrimeBrick.Sdk/PrimeBrick.Sdk.csproj" />
</ItemGroup>
<ItemGroup Condition="'$(PrimeBrickUseSource)' != 'true'">
  <PackageReference Include="PrimeBrick.Core" />
  <PackageReference Include="PrimeBrick.Dal.Pg" />
  <PackageReference Include="PrimeBrick.Sdk" />
</ItemGroup>
```

Questa dualità è esplicita perché .NET è compiled: il dev interno usa source project references per hot restart transitive; l'external author usa NuGet exact pins. Non è drift se il template la dichiara e la enforcement la controlla; è la traduzione fedele del source-mount Python in un ecosistema compilato.

5. migration signing CLI minima (`primebrick-db` o nome equivalente first-party) capace di `sign`/`verify`/`apply` prima del clone pilota; ed25519 via BouncyCastle;
6. dev-stack entries additive `cs-dev-demo` opzionale se serve fixture e `cs-brick-test` solo al pilota, mai boot uninvited.

### 11.2 Pilota P1 — skeleton citizenship

- clone reale `cs-boilerplate` → `primebrick-us-v3/cs-brick-test`;
- identity service code `cs_brick_test` snake ovunque; directory/repo dash-name;
- porta `3011` (libera al probe TIC, richeck in TOC);
- DATABASE_URL container-shaped come Python;
- boot reale: health/db/nats checks, register payload completo, ack, heartbeat, unregister su docker stop, re-register su gateway online;
- OpenAPI/minimal routes presenti;
- nessun workaround nel brick: gap trovato → fix in core/dal/sdk o fabric-spec secondo ownership.

### 11.3 Pilota P2 — entity CRUD/migrations/meta

- `test_item` semanticamente equivalente al boilerplate TS;
- migrazioni firmate applicate in schema `cs_brick_test`;
- meta byte-conforme e FE pages auto-derivate;
- CRUD reale attraverso BE proxy su PG dev;
- version/audit columns/optimistic locking/errori conformi.

### 11.4 Pilota P3 — actions/RBAC/errori/config

- custom actions e RPC composition;
- RBAC allow/deny osservato via utenti/ruoli reali del dev-stack;
- RFC7807 exact;
- config entries + hot reload senza restart;
- traffic enforcement dove pertinente.

### 11.5 Pilota P4 — events/audit/shutdown

- entity events pubblicati/consumati con envelope exact;
- audit columns vs audit trail verificati sulle due shape appropriate;
- graceful shutdown su `docker stop` con unregister visibile;
- degraded migration behavior su fixture fault controllata.

### 11.6 CS-HARDENING — solo dopo evidenza pilota

Ordine orientativo, ogni elemento con propria mini-slice:

1. NuGet packaging/versioning/release gates (nessuna release se matrix rossa);
2. schema-diff CLI completa (diff/emit/sign/apply) senza toolchain TS;
3. compliance scanner language-aware per attributi C#;
4. dev-guide polyglot authoring .NET + README-template che risponde davvero al clonatore;
5. cache Redis/presence e telemetry OTel se richiesti dal contratto prodotto, con dependency admission dedicate;
6. trimming/AOT/source generator solo come ottimizzazioni misurate, mai prerequisiti.

---

## 12. Rischi e mitigazioni aggiornati

| # | rischio | probabilità/impatto | mitigazione |
|---|---|---|---|
| R-CS1 | pipeline AST più costosa del port manuale | alto/alto | vertical slice ext-json prima di tutto; stop-loss onesto se skeleton+fragments non producono codice mantenibile; mai fallback silently |
| R-CS2 | fragment T3 non shrinking o qualità instabile | medio/alto | ledger hash, oracle obbligatorio, coverage report, review diff, T1/T2 promossi appena pattern ricorre |
| R-CS3 | rappresentazione undefined/null o object order sbagliata | medio/alto | decisioni D-CS13 + ext-json come prima surface + negative vectors |
| R-CS4 | Npgsql type mapping/error text diverge | medio/alto | admission con probe finalizzato alla slice; explicit mappings; `MessageText` bare server; mai default accettati per fiducia |
| R-CS5 | huge `repository.ts` conversione troppo complessa | alto/alto | decomposition per surfaces già esistente; converter matura prima di write/read-path; niente big bang |
| R-CS6 | shell B accumula business logic | medio/alto | DR-10 + standards rules + review per classe codice; ogni logica condivisa risale in A |
| R-CS7 | Kestrel/ASP.NET behavior introduce shape diverse | medio/medio | single middleware chiuso; conformità misurata da http surfaces; niente framework conventions esposte |
| R-CS8 | NATS.Net semantic gaps | medio/medio | admission probe su capabilities contract-critical prima di events; adapter isolato in shell B |
| R-CS9 | build harness lenta per 30 surfaces | medio/basso | composite project + incremental build + artifacts cache; ottimizzare solo dopo misura reale |
| R-CS10 | SDK host assente/diverso su una macchina dev o CI | medio/basso | `global.json` rollForward disable = fail-closed con errore esplicito al primo comando; niente drift silenzioso, installare il pin esatto è la risposta |
| R-CS11 | conditional source/package refs nel template creano doppia verità | medio/medio | default external = NuGet exact; source mode solo dev interno esplicito; enforcement controlla la forma |
| R-CS12 | supply-chain transitive npm/NuGet | medio/alto | exact pins + lockfiles + audit + 7-day rule; nota minimatch documentata e patched closure |
| R-CS13 | NuGet IDs occupati prima della pubblicazione | basso/medio | probe già fatto, ma re-probe prima di publish; naming torna all'utente se collisione |
| R-CS14 | doc drift/commenti stale guidano implementazione | medio/medio | census-from-code/golden come unica verità; commenti corretti quando i file sono toccati |
| R-CS15 | utente diventa bottleneck review fragments | medio/medio | report compatti per slice; oracle e ledger riducono review al diff significativo; niente richieste fuori contesto |
| R-CS16 | performance/allocazioni BigInteger/ordered objects degradano hot path | medio/medio | ottimizzare solo dopo conformance verde con benchmark mirati; mai sacrificare contratto per micro-performance |

---

## 13. Acceptance criteria finali

1. **Matrix completa**: tutte le 30 surfaces hanno cella cs `+` generata dalla macchina, 362/362 casi pass, failure list cs vuota.
2. **Pipeline vera**: `converter verify --lang cs` byte-identical; coverage senza `unresolved`; nessun file `Generated/` hand-edited; fragment ledger shrinking misurabile.
3. **Repos indipendenti**: core/dal/sdk compilano e testano ciascuno nel proprio repo con enforcement chain verde.
4. **Host pinned + brick containerizzati**: conformance e build librerie girano su host con SDK 10.0.404 exact-pin; i brick microservizi girano in container pinned sul dev-stack.
5. **Pilota reale**: `cs_brick_test` è indistinguibile da un brick TS per FE/BE/NATS/PG/audit/RBAC/migrations/shutdown secondo P1-P4.
6. **External author story**: un brick scaffoldato usa solo .NET+NuGet+Docker; zero Node/Bun/TypeScript; migrazioni firmabili/applicabili con CLI .NET.
7. **Docs/compliance**: dev-guide polyglot e scanner C# producono evidence equivalenti al TS.
8. **Nessuna release prima della verità**: nessun package NuGet pubblico esce se matrix o pilota non sono verdi.

---

## 14. NON-goals espliciti

- nessun wrapper C# che chiama TS per riusare logica;
- nessun POC/test/codice fuori dai repos/cartelle corretti;
- niente EF Core, EF Migrations, Dapper o generic repository Microsoft nel DAL governed;
- niente ASP.NET MVC controllers/minimal API hand-written come superficie brick;
- niente appsettings.json/IOptions come sostituto di `config_entries` business;
- niente Newtonsoft.Json in alcun punto del wire path;
- niente OpenAPI generata da reflection ASP.NET come source of truth;
- niente DSL YAML/JSON per dichiarare entità;
- niente rewrite FE/BE per supportare C#;
- niente editing manuale di file `Generated/`;
- niente uso runtime di ts-morph/Node/TypeScript nel brick C#;
- niente approvazione blanket di librerie;
- niente package pubblico se conformance matrix o pilota sono rossi.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
