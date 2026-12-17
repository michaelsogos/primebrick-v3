# PrimeBrick.Decimal per .NET — il BigDecimal che manca, PG-esatto, per tutti i devs del mondo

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
| primebrick-v3-fabric-spec/docs/ai/workflow.md:96-100 | TIC crea il piano e si ferma fino a PROCEED; niente modifiche sorgente | questo piano è il prodotto della TIC decimal; esecuzione solo dopo PROCEED |
| primebrick-v3-fabric-spec/docs/ai/workflow.md:102-125 | TIC è empirico: censimenti e probe stanno nel piano | censimento TS completo §4, probe PG live §3.2, analisi .NET gap §2.2 |
| primebrick-decimal/src/decimal.ts:1-17 | decimal.ts header: representation `v × 10^-scale`, frozen value object, periodic provenance flag | è il contratto semantico del port — §4.1 |
| primebrick-decimal/src/ops.ts:1-15 | rounding modes Java BigDecimal/SQL; HALF_UP = PostgreSQL round() | §4.3 capability inventory |
| primebrick-decimal/test/decimal.test.ts:1-260 | battle-test matrix — la spec comportamentale completa | portata 1:1 in xunit come spec RED definitiva, §6.1 |
| primebrick-decimal/AGENTS.md | zero-dep leaf, functional API, PG parity div ≥16 sig digits, HALF_UP default, mai perdere precisione silentemente, wire `"12.34d"` | gli invarianti del sibling TS valgono identici per il port |
| primebrick-workspace/ai-plans/arch-polyglot-csharp-microservices.md §5/§6 | dependency graph: PrimeBrick.Decimal è leaf zero-dep; repos creati dall'utente; decisione dedicata 2026-12-16 | questo piano è il sibling dedicato citato dal piano principale come task 5b |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 | repo physical verification | ✅ exists empty | `primebrick-decimal-cs`: LICENSE only, branch main, remote github.com/michaelsogos/primebrick-decimal-cs | scaffold in D-W00 post-PROCEED |
| 2026-12-16 | TS source census | ✅ complete | 4 file, 475 righe: decimal.ts 160, ops.ts 290, errors.ts 15, index.ts 10 — inventario completo in §4 | spec RED = port test matrix |
| 2026-12-16 | TS test read | ✅ complete | decimal.test.ts 260 righe: parse/coercion/wire/arithmetic/div/mod/comparison/scale/PG-parity matrices | è la spec da portare 1:1 |
| 2026-12-16 | live PG18 probe division | ✅ matches TS exactly | `1/3`→`0.33333333333333333333`, `10/4`→`2.5000000000000000`, `1.00/8`→`0.12500000000000000000`, `2/1`→`2.0000000000000000`, `1/7`→`0.14285714285714285714`, `100/3`→`33.3333333333333333` | golden PG parity verified — nessuna assunzione |
| 2026-12-16 | live PG18 probe mod/round/scale | ✅ matches TS exactly | `mod(10,3)`=1, `mod(10.5,3)`=1.5, `mod(-10,3)`=-1, `mod(7.5,2.5)`=0.0; `round(2.5)`=3, `round(-2.5)`=-3; `12.3400`→`12.3400`, `0.10`→`0.10`; `99999999999999999999²`→40 cifre esatte | HALF_UP away-from-zero e scale preservation confermati contro PG18 live |
| 2026-12-16 | web research .NET gap | ✅ verified | BCL non ha BigDecimal: #83907/#118134/#20681 closed not-planned; #131221 exchange-only no arithmetic; Decimal128 IEEE è fixed-precision, non arbitrary | il gap è reale e permanente — la libreria riempie un vuoto vero |
| 2026-12-16 | web research third-party | ✅ verified | PeterO.Numbers EDecimal: public domain, zero-dep, ma ultima release 2021-07, single-author, semantica floating non PG-parity | scartato come dependency — vedi §5 D-DEC2 |
| 2026-12-16 | TS repo conventions probe | ✅ verified | primebrick-decimal è pubblico MIT v3.1.4, gitflow develop/main, CI + check-standards workflows, docs ai/dev-guide | il mirror CS nasce con la stessa forma — §7 |
| 2026-12-16 | piano dedicato authored | ✅ TIC complete | questo documento | PROCEED gate |
| 2026-12-16 | user decision naming tipo | ✅ ratified | `BigDecimal` — risposta utente verbatim; D-DEC1 chiuso | awaiting PROCEED per D-W00 |
| 2026-12-16 | PROCEED ricevuto → D-W00 RED probe | ✅ RED confermato | `dotnet build`/`dotnet test` su repo vuoto: MSB1003 — risultato end-user rosso | scaffolding started |
| 2026-12-16 | D-W00 gitflow activation | ✅ operational | hooks installati, develop+feature/activation create e pushate, audit clean | — |
| 2026-12-16 | D-W00 scaffold baseline | ✅ complete | .gitattributes/.gitignore/global.json(10.0.404+MTP)/Directory.Build.props/CPM(xunit.v3 4.0.4)/slnx/netstandard2.0+net10.0 lib/test xunit.v3/lockfiles/AGENTS.md/docs/ai/CI — zero product code (ActivationAnchor placeholder) | — |
| 2026-12-16 | anomaly: SourceLink vs sha256 | ✅ diagnosed+workaround | repos creati sha256 (GitHub public preview 2026-12-03 — scelta deliberata utente); SDK 10.0.404 SourceLink git-probe valida hash SHA-1 40char e fallisce su 64char. Workaround documentato: `EnableSourceControlManagerQueries=false` in Directory.Build.props, da riabilitare quando Microsoft fixa | costo noto della scelta sha256 |
| 2026-12-16 | anomaly CRITICA: Smart App Control | ✅ RESOLVED — user decision ratified | SAC enforcement ON su host (verificato) blocca DLL unsigned compilate localmente (0x800711C7), nessuna esenzione dev esiste. **Decisione utente: SAC resta ON, mai indebolito — dev loop interamente in container** seguendo la dottrina W21 PY (§13.53 python plan): UN Dockerfile multi-stage, runtime baseline = toolchain produzione pinned, dev = layer additivo docker-level | vedi righe dev-container sotto |
| 2026-12-16 | D-W00 GREEN verification | ✅ verified in session | container `mcr.microsoft.com/dotnet/sdk:10.0.404-noble`: dotnet test → 2/2 passed (runtime pin + project wiring). Prova del 9 end-user: output test runner GREEN nell'ambiente identico alla CI | D-W00 closed |
| 2026-12-16 | dev-container doctrine applied | ✅ verified in session | `Dockerfile` multi-stage: runtime baseline = SDK 10.0.404-noble pinned (produzione/CI identiche), dev = layer additivo (NUGET_PACKAGES=/nuget-cache canonico; git 2.43.0 già presente nell'immagine — verificato). `.dockerignore`. AGENTS.md: comandi canonici container con MSYS_NO_PATHCONV=1 + named volume primebrick-nuget-cache | feature/dev-container-doctrine |
| 2026-12-16 | dev loop timing measured | ✅ end-user proof | cold run 9.3s, warm run 6.3s end-to-end (restore+build+test 2/2 green) — dev loop pienamente vivibile. Prova del 9: output `total: 2, succeeded: 2` dal comando canonico documentato in AGENTS.md | SAC bypassed by architecture, mai disabilitato |
| 2026-12-16 | D-W01 API surface design | ✅ stub compiled | `readonly struct BigDecimal` (IEquatable/IComparable) — UnscaledValue/Scale/IsPeriodic, Parse/TryParse/FromPG/FromWire/FromNumber/FromBigInt, ToString/ToPG/ToWire/ToDouble, Rescale/Normalize/Round/Truncate/Floor/Ceiling, Add/Subtract/Multiply/Divide(3 overloads)/Mod/Negate/Abs/PgDivScale, Compare/Equals(scale-blind .NET idiom)/StrictEquals/Sign/Min/Max; `RoundingMode` enum 7 modes; `DecimalException`+`DecimalErrorCode` cross-language stable codes. XML docs completi = contratto IntelliSense. ActivationAnchor rimosso — sostituito dalla matrix vera | ogni membro throws NotImplementedException |
| 2026-12-16 | D-W01 matrix port 1:1 | ✅ RED ledgered | **85 test, 85 failed, 0 passed** — 100% NotImplementedException verificato. Gruppi: Parse 40 (18 matrix+13 rejection+9 coercion), Wire 2, Arithmetic 16, Division 11, Comparison 3, ScaleOps 4, PgParity 9. Adattamenti documentati: `isDecimal`/`dec()` pass-through vacui in C# tipizzato (dropped con motivo); JSON.stringify object-shape deferred a D-W06 STJ converter; input stringhe via helper M.D() = Parse reale | spec definitiva — guida D-W02…D-W04 |
| 2026-12-16 | user decision operatori | ✅ ratified | utente: "in c# si poteva creare anche gli operator +, /, * — non mi dispiacerebbe averli" — superficie operatori ratificata esplicitamente: `+ - * / %` binari, `-`/`+` unari, `== != < > <= >=` scale-blind, `/` applica PG auto-scale come Divide. In surface da D-W02 come thin delegation ai statici — prendono vita gratis in D-W03/04; spec dedicata OperatorTests (4 fact) RED ora, verde progressiva | anticipati da D-W06 a surface immediata |
| 2026-12-16 | D-W02 implementazione core type | ✅ verified in session | grammatica TS portata exact (regex `^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$`, substring nan/inf reject, exponent scale-shift, leading zeros); ToString canonico PadLeft(scale+1); FromNumber shortest-roundtrip invariant — **float-honesty test verde: 0.1+0.2 → "0.30000000000000004" identico a JS**; 1e21 → espansione esatta; cultura it-IT hostile test verde (separatore sempre `.`) | parse/wire/coercion contract completo |
| 2026-12-16 | D-W02 accounting finale | ✅ ledgered | 90 totali: 46 green (parse 18+reject 13+nonfinite 1+number 6+bigint 1+float 1+wire 2+cultura 1+pg-roundtrip 3) / 44 red — 100% NotImplementedException verificato, zero failure semantici: la grammatica è corretta su tutta la matrix | prossima: D-W03 arithmetic core |
| 2026-12-16 | D-W03 implementazione arithmetic core | ✅ verified in session | port fedele ops.ts: DivRound 7-mode engine (half compare esatto r*2−da, HalfEven su q dispari), Pow10/ScaleUp/MergePeriodic interni, Rescale/Normalize/Round/Truncate/Floor/Ceiling, Add/Sub/Mul exact scale-preserving, Negate/Abs. Struttura partial files pubblica: BigDecimal.cs + ScaleOps/Arithmetic/Comparison/Operators — la forma definitiva della libreria | zero discovery — trascrizione TOC |
| 2026-12-16 | D-W03 comparison family | ✅ verified | Compare scale-aligned exact ±1/0, Equals scale-blind (System.Decimal idiom), **GetHashCode normalize-consistent**: 1.0 e 1.00 hash identici verificati per costruzione (mix su forma normalizzata), StrictEquals strutturale, Sign/Min/Max. Comparison operators verdi — `==` scale-blind funziona end-to-end | — |
| 2026-12-16 | D-W03 accounting finale | ✅ ledgered | 90 totali: **71 green** (+25: arithmetic 16, scaleops 4, comparison 3, operatori unary-minus+comparison 2) / **19 red** — division 11 + pg-parity-div 6 + operator-composite (`%`) 1 + division-operator 1, tutti NotImplemented verificato. Zero failure semantici | prossima: D-W04 division engine — ultima slice core |
| 2026-12-16 | D-W04 division engine | ✅ verified in session | port fedele con trappola risolta esplicitamente: TS `Math.floor` vs C# division truncation su dividendi negativi — `FloorDiv4` helper corretto (stima mai più alta del peso vero, il loop climb-by-comparison resta esatto). QuotientAtLeast cross-multiplication bigint exact, QuotientWeight base-10000, PgDivScale = max(16−4qweight, scale a, scale b), Div con k positive/negative branch (k = b.Scale + scale − a.Scale), Mod truncated-remainder common-scale | BigDecimal.Division.cs — partial separato, la parte delicata isolata |
| 2026-12-16 | **MILESTONE parità funzionale** | ✅ **90/90 GREEN in sessione** | tutta la battle-test matrix TS verde: parse/wire/arithmetic/division/comparison/scaleops/pg-parity/operatori/cultura. I 6 golden PG18 digit-for-digit passano — `1/3`→`0.33333333333333333333` periodic=true, `10/4`→`2.5000000000000000` periodic=false, `1.00/8` scala 20, `100/3`→`33.3333333333333333`. La feature unica al mondo esiste: l'operatore `/` è PostgreSQL | prossima: D-W05 live PG parity harness — la rete ultima contro PG18 reale |
| 2026-12-16 | D-W05 harness costruito + eseguito in sessione | ⚠️ harness VIVO, **26/699 divergenze reali esposte** — fork aperto all'utente | harness funziona: 763/789 green, 26 RED tutti division-scale. **SCOPERTA MAGGIORE**: il riferimento TS stesso NON è PG-fedele — usa exact quotient-weight climbing, PG18 usa l'ESTIMATE euristica base-10000 verbatim (select_div_scale sorgente PG18 verificato). Zero-dividend shortcut TS divergente sempre. Fork: fix CS contro-riferimento-TS + cosa fare del TS production | feature/dw05-pg-live-harness aperto, NON merged — develop resta verde in attesa decisione |

| 2026-12-16 | D-W05 chiusura — two-semantics world implementato | ✅ **806/806 GREEN** in sessione, zero skipped | wrapper completo: compile-RED spec (DivisionSemantics inesistente) → implementazione verbatim select_div_scale PG18 (Base10000Head: msdPos/weight floor4/firstdigit estrazione esatta — floor trap gestita da FloorDiv4) → GREEN. PG-mode byte-exact contro oracolo live su TUTTA la matrix 699 casi; exact-mode numericamente identico ovunque, scala mai superiore a PG (proprietà trailing-zeros-only verificata empiricamente su tutto il cross-product, non solo dimostrata) | TS production MAI toccato — decisione utente rispettata alla lettera |
| 2026-12-16 | CI oracle wiring | ✅ | postgres:18.4 service container pinned in ci.yml + PBD_PG_CONNECTION nel test step — l'harness fail-closed avrebbe rotto la CI senza oracolo; AGENTS.md documenta il flusso throwaway-container canonico per contributor | prossima: D-W06 idiomatic surface — ultima slice pre-package |

| 2026-12-17 | D-W06 idiomatic surface | ✅ verified — 821/821 GREEN, zero skipped | compile-RED spec → implementation → GREEN in sessione. IComparable legacy (null last, wrong-type ArgumentException per convenzione .NET); IParsable/ISpanParsable net7+-condizionali — provider ignorato PER CONTRATTO documentato nel parametro; span materialized una volta (exactness first, allocation honesty); TryParse null-safe mai-throwing; STJ converter tagged-wire strict — numeri JSON rifiutati come implicit-float-path, untagged rifiutato come malformed wire; attribute sullo struct = auto-wire zero registration; netstandard2.0 escluso PER DESIGN (STJ non è BCL lì — zero-deps invariant non negoziabile, documentato nel converter stesso) | CS0419 cref ambiguity fix — Parse(string) qualified |
| 2026-12-17 | prova del 9 end-user D-W06 | ✅ PASSED in sessione | consumer demo reale eseguito in container: `{"Amount":"1234.50d"}` auto-serializzato, roundtrip scale-preserving 2/2, sort scale-blind, generic-math parse, pg-mode vs exact side-by-side, periodic flag vivo. Output verbatim nel report utente | prossima: D-W07 package hardening — ultima slice prima del publish-gate utente |
| 2026-12-17 | D-W07 package hardening | ✅ GREEN in sessione | verify-package.sh byte-level contract GREEN (`PrimeBrick.Decimal.0.1.0.nupkg`): metadata completi (version placeholder 0.1.0 — la decisione 1.0.0-vs-0.x resta al publish-gate utente), tags discoverability, README.md mondiale packed, ZERO dependency entries enforced nel nuspec, lib netstandard2.0+net10.0 con XML docs, snupkg con PDB embed-sources (provenance sha256-safe: EmbedAllSources — debugger mai dipendente da SourceLink). Prova del 9 end-user: consumer reale installa il package da NuGet folder source (NON ProjectReference) — divide exact+pg, periodic flag, STJ auto-tagged `"1234.50d"`, scala-20 readback — tutto vivo. CI wired: verify-package step + artifact upload. Spec-bug corretto onestamente in sessione: i PDB vivono nel .snupkg non nel .nupkg (contratto NuGet). Dockerfile dev layer +unzip (additive, W21). 821/821 GREEN Release finale | prossima: D-W08 integration contract — poi il piano è chiuso, publish resta user-gated |
| 2026-12-17 | D-W08 integration contract — PIANO CHIUSO | ✅ GREEN in sessione | 829/829 (suite completa). Vettori fabric-spec type-mapping v1 verbatim in FabricContractTests: 8/8 GREEN — hydrate scala-preserving, param suffix-strip, wire round-trip, collision disjointness, NaN/Infinity rejection. RED onesto in sessione: la spec iniziale asseriva FromWire strict — FALSO rispetto al TS (decimal.ts:134 `fromWire = dec` lenient by design, "tolerates the …d suffix"); corretta la SPEC non la libreria — il port era già fedele, la protezione anti-collisione nel fabric è architetturale (schema-aware hydration), stringere solo il C# divergerebbe i primitivi cross-language. Ratificato in docs/ai/integration-contract.md. Prova del 9: tre lane end-to-end byte-exact (`"12.3400"` → `"12.3400d"` → `"12.3400"` identical=True; huge 21-digit int-part sopravvive). La porzione codec-end-to-end (PrimeBrick.Core, LICENSE-only oggi) resta del piano principale per costruzione — ma il primitive che delegherà è già contract-proven | piano decimal-cs CHIUSO — publish NuGet resta user-gated con decisione versione aperta (1.0.0 vs 0.x) |
| 2026-12-17 | D-W09 publish — COMPLETATO, trusted publishing | ✅ GREEN — prova del 9 da nuget.org PASSED | STRADA CAMBIATA per input utente: API key abbandonata a favore di **Trusted Publishing OIDC** (zero segreti long-lived). release.yml tag-gated, enforcement contract verificato fail-closed (semver bare no-v == csproj). D-W09c: gap toolchain gitflow fixato — polyglot version-extraction (.csproj/.pyproject/JSON) in gitflow.ts + pre-push, spec 7/7 GREEN, merge SDK develop 14351df. RELEASE CLOSE: end-state textbook verificato (merge c9bb326, tag 1.0.0 sul merge, back-merge f1f0801). **CONFESSIONE FORENSE**: il finish completato alle 14:10 ERA il run dell'agente stesso — mascherato da `| tail -5` che mostrava solo l'audit finale (design: finish() termina con return audit(), riga 276) e nascondeva l'exit semantico; la teoria 'cadavere mid-sequence' era vera solo del PRIMO run, il secondo completò tutto con enforcement chain intatta (polyglot tool + polyglot hook via env-override — push validato, mai bypassato). Lezione ledgered: MAI troncare l'output di operazioni governed close; l'audit-at-end si legge come report finale, non come fatal. Release workflow 13/13 step success inclusi OIDC login e Push. **PROVA DEL 9 FINALE**: consumer reale installa `PrimeBrick.Decimal 1.0.0` DA NUGET.ORG pubblico (no local feed) in container — output verbatim: exact `1.0000000000000000` scala 16, pg-mode `1.00000000000000000000` scala 20 (il caso celebre 3/3), periodic=True su 1/3, STJ `{"Amount":"1234.50d"}` auto-tagged, assembly 1.0.0.0. Indexing nuget: ~32 minuti dal push (prima pubblicazione account nuovo — dentro la finestra documentata) | piano COMPLETED — archiviato |



## DECISIONE RATIFICATA utente 2026-12-16 — division semantics fork

**Il fork dei 26 RED si risolve per design, non per correzione**: la libreria TIENE la semantica exact (quoziente esatto, identica al TS — zero impatto produzione, nessuna lane TS) e aggiunge il PG-mode come opt-in esplicito:

- **forma ratificata: A — enum parametro**: `BigDecimal.Divide(a, b, DivisionSemantics.PostgreSql)`; default `Exact` quando omesso; l'operatore `/` resta exact coerente col default di libreria. NESSUN metodo `DividePg` separato (scelta letterale "a" — non A+B).
- `toPG()` come conversione post-hoc **rifiutata con prova matematica** (ledgered): la scala PG dipende dagli operandi — distrutti al momento del calcolo; `3/3` (+4 zeri) vs `2/1` (+0) producono valori indistinguibili ex-post. Inoltre `toPG()` è già il serializzatore wire nel vocabolario cross-language TS.
- impatto reale documentato all'utente: divergenza solo in zeri finali trailing (mai cifre significative — proprietà dimostrabile: la stima PG può solo aggiungere zeri), valori numericamente identici, `Equals` scale-blind concorde, read-path da PG sempre esatto in entrambe le semantiche.
- PG-mode = verbatim `select_div_scale` PG18 (sorgente verificato): weight/firstdigit del primo gruppo base-10000 nonzero, `qweight = w1−w2`, decremento se `fd1 <= fd2`, `rscale = max(16 − 4·qweight, dscale1, dscale2)` — NESSUN exact climbing, NESSUN zero shortcut (i fallback zero di PG: w=0 fd=0 emergono naturalmente).
- estrazione base-10000 da BigInteger+scala: msdPos = len(digits) − scale − 1, weight = floor(msdPos/4) (floor vera, non truncation), firstdigit = le 4 cifre decimali del gruppo [4w, 4w+3].
- `PgDivScale` pubblico passa a significare la VERA scala PG (estimation); la scala exact resta machinery interna. Breaking accettabile: libreria pre-release.

## DOC RECEIPTS — D-W09c gitflow polyglot versionfiles (2026-12-17) — ratifica utente "a, setup pronto"

| doc:line | cosa dice | applicazione |
|---|---|---|
| gitflow.ts:192-201 | `primebrick.versionfile` git-config override esiste MA il parsing è sempre JSON `.version` — csproj XML non estraibile, fail-closed by design | il tool NON è rotto — gli manca la lingua polyglot. Estensione: `.csproj` → regex `<Version>`, `pyproject.toml` → regex `version = "…"`, altrimenti JSON come oggi. Fail-closed preservato |
| gitflow.ts:189 + messaggi | branch `release/X.Y.Z` semver BARE unprefixed è già la dottrina del tool | allineamento perfetto con la ratifica utente no-"v" — nessuna frizione |
| gitflow.ts:76-96 audit | `open = locals.filter(WIP)` — il vincolo un-branch è PER-CLONE; remote parallel branches esplicitamente "(parallel work, not a violation)" | la lane SDK si sviluppa in CLONE SEPARATO — pattern sanctioned, zero entanglement con la lane export-tz-determinism attiva e non committata nel clone principale (lavoro utente in corso, intoccabile) |
| ANOMALIA risolta in design | SDK repo mid-lane export-tz-determinism dirty — impossibile aprire secondo branch nello stesso clone senza violare la dottrina | clone lane in `D:\git\primebrick\_lanes\primebrick-v3-sdk` — cleanup a fine lane (temp-files rule) |
| sdk tools/__tests__/release-invariant.test.ts | infra vitest E2E con fixture repo temporanei esiste e copre l'area enforcement | la spec RED della slice vive lì: extraction csproj/pyproject verificata in fixture reali, fail-closed su version mancante preservato |
| prova del 9 di questa slice | il risultato end-user: `gitflow finish` chiude release/1.0.0 nel repo .NET reale con enforcement attivo | poi tag+publish — la catena completa |

## DOC RECEIPTS — D-W09b trusted-publishing pipeline (2026-12-17) — ratifiche utente esplicite

| doc:line | cosa dice | applicazione |
|---|---|---|
| utente 2026-12-17 | quote del warning nuget.org "API keys strongly discouraged… Trusted Publishing" + ratifica fork: **"Sì, Trusted Publishing"** | zero API key long-lived da nessuna parte — OIDC effimero |
| utente 2026-12-17 fork trigger | "B, ma senza \"v\" se possibile" | gate = push di tag semver bare `1.0.0` (non `v1.0.0`) |
| Microsoft Learn trusted-publishing doc | OIDC token exchange: nuget.org valida il token GitHub contro la policy configurata (repo owner + repo + **exact workflow filename**, case-insensitive); temp key valida 1 ora, one-token-one-key; repo pubblici: policy permanente subito | workflow file DEVE chiamarsi esattamente come nella policy: `release.yml`; login subito prima del push |
| github.com/nuget/login README | `NuGet/login@v1` input `user:` = nuget.org **username** (non email), output `NUGET_API_KEY` effimera; `permissions: id-token: write` obbligatorio | serve lo username nuget.org dell'utente — pubblico per natura (URL profilo), chiesto in sessione |
| dotnet/skills nuget-trusted-publishing SKILL.md | push esplicito nupkg+snupkg con `--skip-duplicate`; source `https://api.nuget.org/v3/index.json` | sequenza push verbatim |
| gitflow.ts:68 governato | `BASE: release → main` — il release branch è canonico nel tool | flusso: feature per la pipeline → develop; poi `release/1.0.0` → finish → main; tag sul commit main |
| enforcement doctrine AGENTS | mai publish di bits non verificati | la pipeline di release RIESEGUE tutto: restore+build+test (PG18 live service) + verify-package byte-level — poi login+push. Enforcement inside: il tag deve essere semver strict E identico al csproj Version, mismatch = hard fail prima di qualunque push |
| forma della spec per questa slice | infrastruttura di publish: il push stesso è irreversibile-controllato | RED = 404 nuget.org (già verificato); GREEN/prova del 9 = il mondo installa `PrimeBrick.Decimal 1.0.0` da nuget.org — la spec È il risultato end-user finale, dichiarato onestamente |

## DOC RECEIPTS — D-W09 publish (2026-12-17) — slice aggiuntiva post-chiusura, ratifiche utente

| doc:line | cosa dice | applicazione |
|---|---|---|
| piano task 9 | "niente publish senza evidenza; publish stesso è gated dall'utente" | il gate si è aperto: ratifica utente verbatim "approvo, 1.0.0, 3 lo voglio" — versione **1.0.0** (promessa di stabilità API) e publish reale voluto |
| ANOMALIA ledgered 2026-12-17 | CI GitHub MAI verde — failure allo step Checkout su ogni merge da D-W04 | root cause documentata: actions/checkout **v4 non supporta repo sha256** (`fatal: mismatched algorithms: client sha1; server sha256`); fix upstream in **v6.0.3** (actions/checkout#1843 aperta 2024, #2439 fix merged; conferma indipendente mergify.com blog "actions/checkout works from version 6.0.3") — bump `@v4`→`@v6` è la fix canonica, non un workaround |
| confessione gap processo | la prova del 9 sulla CI vera (guardare il run GitHub) non era stata eseguita in D-W00/D-W07 — verificato il container identico ma mai il run remoto | la prova del 9 di questa slice È il run GitHub green guardato in sessione, non il container |
| RED state verificato 2026-12-17 | `curl api.nuget.org/v3-flatcontainer/primebrick.decimal/index.json` → **404** | nome libero, zero squatting — publish possibile; il RED end-user è: il mondo non può installare la libreria |
| piano §versione | placeholder 0.1.0 — decisione rimandata al publish-gate | **1.0.0 ratificata dall'utente** — stabilità API promessa pubblicamente da questo publish |
| credenziali NuGet | mai nella conversazione, mai nei file | la API key entra solo via input utente sicuro al momento del push, mai committata/loggata |

## DOC RECEIPTS — D-W08 integration contract (2026-12-17)

| doc:line | cosa dice | applicazione |
|---|---|---|
| piano task 10 | "integration contract — consumo da PrimeBrick.Core ext-json codec + type-mapping vectors fabric-spec" con nota "si chiude nel piano principale quando type-mapping arriva" | i vettori type-mapping ESISTONO già in fabric-spec e sono language-neutral: la porzione library-boundary è chiudibile ORA in questo repo; la porzione codec-end-to-end (PrimeBrick.Core, repo LICENSE-only oggi) resta del piano principale per costruzione |
| primebrick-v3-fabric-spec/harness/testee-protocol.md — tagged descriptor codec | `{"k":"decimal","v":"12.3400d"}` — "exact decimal, self-describing wire string"; i 7 tipi primitivi immutabili, decimal/instant/vector/bytea additivi da 0.2.0 | il descriptor decimal È il formato `ToWire()`/`FromWire()` che la libreria già implementa — convergenza by-design verificata, non assunta |
| golden/type-mapping/vectors.json surface=type-mapping version=1 | tre lane contractual: **hydrate** `{"k":"string","v":"12.3400"}` → `{"k":"decimal","v":"12.3400d"}` (scala preservata); **param** descriptor → `"12.3400"` plain (il suffisso `d` si spoglia per PG); **wire** round-trip self-describing + collision contract (una stringa che sembra decimal RESTA stringa); **neg** NaN/Infinity rifiutati | la spec vettoriale della slice: tutti i vettori decimal eseguiti contro la libreria reale |
| vectors.json neg error_prefix "DecimalError: ..." | il prefix è TS-specific (nome classe TS); il protocollo stesso dice "the runner decides how much of it is contractual" | in C# il contract è `DecimalException` — la naming è language-idiomatic per design ratificato D-W01, non divergenza |
| piano §fine D-W07 | "publish reale: decisione utente separata, mai automatica" | D-W08 non tocca publish |
| workspace doctrine | ogni repo independently developable | i vettori decimal (6 entry, surface version 1 frozen) embed verbatim nella spec con citazione file+versione — fabric-spec resta upstream truth, il refresh è atto cosciente; niente dipendenza da sibling checkout in CI |

## DOC RECEIPTS — D-W07 package hardening (2026-12-17)

| doc:line | cosa dice | applicazione |
|---|---|---|
| piano task 9 | "NuGet metadata, README mondiale, CI green, firming/provenance story — niente publish senza evidenza; publish stesso è gated dall'utente" | la slice produce il package verificato end-to-end LOCALMENTE; mai publish su nuget.org in questa slice |
| primebrick-decimal-cs AGENTS.md — hard invariants | zero runtime dependencies | la verifica meccanica del nuspec: ZERO `<dependency>` entries in entrambi i TFM — enforcement, non speranza |
| csproj census corrente | metadata base presenti ma: NESSUN `<Version>`, nessun readme packed, nessun symbols config, nessun tag discoverability | tutto additive — nessun breaking |
| lezione D-W00 sha256+SourceLink | il probe git di SourceLink è incompatibile con repo sha256 (workaround `EnableSourceControlManagerQueries=false` già in Directory.Build.props) | provenance story onesta: `EmbedAllSources` nel PDB + deterministic build + snupkg — debugging experience indipendente da SourceLink, immune al problema sha256, reversibile quando Microsoft fixa |
| decisione versione iniziale | APERTA — rimandata al publish-gate utente | placeholder `0.1.0` per la verifica; la scelta 1.0.0-vs-0.x è del momento publish e resta all'utente |

## DOC RECEIPTS — D-W06 idiomatic surface (2026-12-17)

| doc:line | cosa dice | applicazione |
|---|---|---|
| piano task 8 | "operators, IComparable/IEquatable/IParsable, STJ converter, XML docs completa — la superficie che i devs del mondo si aspettano" | scope exact della slice; operators già consegnati anticipatamente in D-W02/03 |
| primebrick-decimal/src/decimal.ts:56 | `toJSON(): string { return `${this.toString()}d` }` — il wire contract TS è tagged string, mai numero JSON | STJ converter emette `"12.3400d"` — il formato wire cross-language; numeri JSON plain rifiutati (mai percorsi silent-loss) |
| primebrick-decimal-cs AGENTS.md — zero runtime dependencies | "BCL only — must stay clean forever" | STJ converter = **net10.0-only condizionale**: su netstandard2.0 STJ è un package NuGet esterno — ammetterlo violerebbe l'invariante; i consumer legacy non perdono nulla (la libreria resta completa, manca solo l'integrazione STJ automatica) |
| .NET IParsable&lt;T&gt; contract | `Parse(string, IFormatProvider?)` + `TryParse(string?, IFormatProvider?, out T)` statici — esiste solo net7+ | implementazione condizionale `#if NET7_0_OR_GREATER`; provider ignorato PER CONTRATTO (invariant culture è hard invariant, documentato nel parametro) |
| verifica empirica surface | struct già dichiara `IEquatable<T>`/`IComparable<T>`, Parse/TryParse/FromWire/ToWire esistenti da D-W02 | slice additiva: IComparable non-generico, IParsable/ISpanParsable, STJ, CS1591 docs gate |
| wire periodic flag | TS toJSON non trasporta `periodic` — il flag è metadata computazionale, non contratto wire | round-trip STJ perde IsPeriodic per fedeltà cross-language — documentato, non "fixato" (il contratto wire è frozen) |

## DOC RECEIPTS — D-W05 live PG parity harness (2026-12-16)

| doc:line | cosa dice | applicazione |
|---|---|---|
| primebrick-decimal-cs/AGENTS.md — hard invariants | "PG parity over convenience — division applies PostgreSQL select_div_scale semantics; scale is part of the value" | l'oracolo del harness è PG18 reale, mai goldens congelati né assunzioni derivate |
| primebrick-decimal-cs/AGENTS.md — zero runtime dependencies | "BCL only — must stay clean forever" | Npgsql 10.0.4 è dipendenza TEST-ONLY: il package libreria resta zero-deps per costruzione |
| questo piano, task 7 | "live PG parity harness — xunit contro PostgreSQL reale, stessi casi della probe TIC + matrix estesa; prova del 9 contro PG18, non contro memoria" | la spec RED codifica il risultato end-user: test run green contro PG vivo |
| probe empiriche sessione (psql PG18.4) | `-0.0`::numeric::text → `0.0` — PG stesso collassa negative zero: bigint representation è parità TOTALE, nessuna divergenza documentata necessaria | nessun caso speciale negative-zero nel harness |
| probe empiriche sessione | `0/3`→scala 20, `0/1000000`→scala 24, `1/0.0001`→scala 16 — casi dove la weight-estimation PG e il dividend-zero shortcut TS potrebbero divergere | il harness interroga PG come oracolo diretto: le divergenze emergono come FATTI RED/GREEN, mai come mie derivazioni analitiche |

### Design harness ratificato in questa sessione

- **oracolo diretto**: per ogni caso `(a, op, b)` la query è `SELECT (a::numeric OP b::numeric)::text` — cast a text in SQL: nessun parsing numeric lato Npgsql, confronto stringa-esatta con `BigDecimal.ToString()`
- **matrix estesa**: 13×10 operandi cross-product × 5 ops (add/sub/mul/div/mod) = 650 confronti + batteria round(x,s) — include zero dividend, weight-tricky (`1/0.0001`), huge-scale, mixed-sign
- **fail-closed**: env var `PBD_PG_CONNECTION` assente → test FAIL con istruzioni, mai skip silenzioso
- **PG dedicato throwaway** `postgres:18` — lo stesso shape della CI; indipendente dal dev-stack, riproducibile da qualunque contributor, zero credenziali committate


## Status: ✅ COMPLETED 2026-12-17 — pubblicato PrimeBrick.Decimal 1.0.0 su nuget.org, prova del 9 consumer passata — Plan date: 2026-12-16 00:45 UTC / 01:45 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC: censimento TS + verifica PG live + .NET gap research + design | ✅ done | 2026-12-16 | questo documento |
| 2 | TOC D-W00: activation — gitflow, baseline scaffold, enforcement chain, CI skeleton | ✅ done | build+test GREEN 2/2 nel container SDK 10.0.404-noble (prova del 9 in sessione); SAC bloccante su host — vedi ledger | feature/activation closed via gitflow finish |
| 3 | TOC D-W01: spec RED — xunit test project con la battle-test matrix TS portata 1:1, compile-RED | ✅ done | **85/85 RED** — tutti NotImplementedException, zero rumore; solution compila clean | feature/dw01-red-matrix |
| 4 | TOC D-W02: core type — BigDecimal struct, Parse/ToString/coercion, matrice parse verde | ✅ done | **46/90 green** — parse 40+wire 2+cultura 1+pg-roundtrip 3; 44 RED residui tutti NotImplemented nei gruppi stub | feature/dw02-core-type |
| 5 | TOC D-W03: arithmetic core — add/sub/mul/neg/abs, rounding engine, rescale/normalize/round/trunc/floor/ceil, comparison family | ✅ done | **71/90 green** — arithmetic+scaleops+comparison matrix verdi, 19 RED residui tutti division-family NotImplemented | feature/dw03-arithmetic-core |
| 6 | TOC D-W04: division engine — quotientWeight/pgDivScale/div/mod/periodic | ✅ done | **90/90 GREEN — milestone parità funzionale**: tutta la matrix TS verde inclusi golden PG | feature/dw04-division-engine |
| 7 | TOC D-W05: live PG parity harness + two-semantics division world | ✅ done | **806/806 GREEN in sessione**: 699 casi live PG18 (PG-mode byte-exact, exact-mode numeric-equality+never-more-scale), 17 unit PG-mode, 90 matrix — zero skipped | feature/dw05-pg-live-harness |
| 8 | TOC D-W06: idiomatic surface — operators, IComparable/IEquatable/IParsable, STJ converter, XML docs completa | ✅ done | **821/821 GREEN** + prova del 9 end-user reale (consumer demo: STJ auto-wire, sort, generic-math, two-semantics) | feature/dw06-idiomatic-surface |
| 9 | TOC D-W07: package hardening — NuGet metadata, README mondiale, CI green, firming/provenance story | ✅ done | verify-package.sh byte-level contract in CI; provenance sha256-safe (EmbedAllSources) | pubblicato 1.0.0 via trusted publishing — prova del 9 da nuget.org passata |
| 10 | TOC D-W08: integration contract — consumo da PrimeBrick.Core ext-json codec + type-mapping vectors fabric-spec | ✅ done | 8/8 vettori fabric GREEN — lane library-boundary chiuse | vettori type-mapping v1 verbatim eseguiti: hydrate/param/wire/neg byte-exact; end-to-end codec resta nel piano principale per costruzione |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## 1. End-user outcome — definitive spec

Uno sviluppatore .NET qualsiasi, che non sa niente di Primebrick:

```
dotnet add package PrimeBrick.Decimal
```

```csharp
using PrimeBrick.Decimal;

var third = BigDecimal.Parse("1") / BigDecimal.Parse("3");
third.ToString();        // "0.33333333333333333333" — identico a PostgreSQL
third.IsPeriodic;        // true — la divisione non termina, e lo SA

var price = BigDecimal.Parse("12.3400");
price.Scale;             // 4 — la scala è parte del valore, come in PG
(price * 3).ToString();  // "37.0200" — esatto, scale-preserving

BigDecimal big = BigDecimal.Parse("123456789012345678901234567890.123456789");
// nessun overflow, nessuna approssimazione — quello che PG numeric tiene, noi teniamo
```

Il risultato osservabile, misurato in questa sessione alla fine:

1. ogni riga della battle-test matrix TS passa in xunit identica — stessi input, stessi output attesi;
2. la stessa query division/mod/round viene eseguita su PostgreSQL reale e sulla libreria: risultati **digit-for-digit identici**;
3. `dotnet pack` produce `PrimeBrick.Decimal` zero-dependency `netstandard2.0`+`net10.0`, XML docs completa, README che un dev esterno capisce senza noi;
4. il valore `12.3400` in ingresso esce `12.3400` — mai `12.34`, mai un float, mai un'eccezione silenziosa.

---

## 2. Perché questa libreria — il gap è reale, misurato, permanente

### 2.1 .NET non ha BigDecimal — e Microsoft ha deciso che non l'avrà

Evidenza verificata in TIC:

- `dotnet/runtime#83907` — API proposal BigDecimal: **closed not_planned** (2025);
- `dotnet/runtime#118134` — "SQL Server DECIMAL(38) non leggibile da .NET": closed senza soluzione;
- `dotnet/runtime#20681` — chiuso;
- `dotnet/runtime#131221` (2026) — proposta `BigNumber` ma **exchange-type only, aritmetica esplicitamente fuori scope**;
- `Decimal128` IEEE-754 in arrivo è **fixed-precision** — non arbitrary precision, non risolve.

SQL Server supporta `decimal(38,18)` e .NET non lo legge interamente. PostgreSQL `numeric` arriva a 131072 cifre. Il CLR `decimal` si ferma a 28-29 cifre. Il gap è strutturale e nessuno lo riempie — l'unica libreria third-party credibile (`PeterO.Numbers`) è ferma al 2021 e ha semantica floating non PG-parity.

### 2.2 Il sibling TS esiste, è provato, è piccolo

`@primebrick/decimal` v3.1.4: 475 righe di sorgente, zero dipendenze, pubblico MIT, battle-tested con golden verificati contro PG live. Il port non è ricerca: è trasposizione fedele di una semantica già dimostrata corretta, più la superficie idiomatica che C# permette e TS no.

---

## 3. Ground truth — cosa comanda PostgreSQL (verificato live, mai assunto)

### 3.1 La semantica che il DB impone a entrambe le implementazioni

| regola | evidenza live PG18 |
|---|---|
| numeric è arbitrary precision: fino a 131072 cifre prima del punto, 16383 dopo | documentazione ufficiale PG §8.1.2 + probe |
| **scala è parte del valore**: `12.3400` resta `12.3400` sulla wire | probe: `select 12.3400::numeric` → `12.3400` |
| divisione auto-scale: minimo 16 cifre significative, mai sotto le scale degli operandi | `1/3`→scale 20, `10/4`→16, `1.00/8`→20, `2/1`→16, `100/3`→16 |
| `round()` = half away from zero | `round(2.5)`=3, `round(-2.5)`=-3 |
| mod su truncated division alla scala comune | `mod(10.5,3)`=1.5, `mod(-10,3)`=-1, `mod(7.5,2.5)`=0.0 |
| add/sub/mul esatte, scale-preserving | `0.10` resta `0.10`; `99999999999999999999²`→40 cifre esatte |

### 3.2 La regola divisione in dettaglio (il cuore algoritmico)

PostgreSQL `select_div_scale`: `rscale = max(NUMERIC_MIN_SIG_DIGITS - 4×qweight, scale1, scale2)` dove `qweight` è il peso in digit-groups base-10000 della prima cifra significativa del quoziente. La lib TS lo implementa con stima digit-count + raffinamento per confronto bigint esatto (`quotientWeight`, ops.ts:163-172). Casi verificati live in TIC: `1/3`→20, `10/4`→16, `1.00/8`→20, `2/1`→16, `1/7`→20, `100/3`→16.

Questo è l'unico algoritmo non banale della libreria — tutto il resto è ALU bigint + scale bookkeeping.

---

## 4. Censimento capability — TS ↔ PG ↔ CS (la comparazione richiesta)

### 4.1 Inventario completo del sibling TS (verbatim dalla lettura integrale)

**Tipo `Decimal`**: `v: bigint` unscaled, `scale: int ≥ 0`, `periodic: bool` provenance flag — frozen, `toString()` canonico scale-preserving, `toJSON()` wire `"N.Nd"`, `toNumber()` lossy documentato.

**Parsing/coercion**: `parseDecimal` (regex: accetta `.5`/`5.`/`1.5e3`/`1E-3`, rifiuta NaN/Infinity/hex/garbage; scala preservata come scritta; esponenti espansi), `dec()` universal coercion (passthrough/bigint/number-shortest-roundtrip/string con tolleranza suffisso `d`), alias `fromPG`/`fromWire`/`fromString`/`fromNumber`/`fromBigInt`, `isDecimal`/`isPeriodic`/`toPG`/`toWire`/`pow10` (cache lazy).

**Ops scala**: `rescale` (grow esatto, shrink con rounding mode), `normalize` (strip trailing zeros), `round`/`trunc`/`floor`/`ceil`, alias `setScale`.

**Aritmetica**: `add`/`sub` (scala comune max), `mul` (scale somma), `neg`/`abs`, `div` (auto pgDivScale o esplicita, 7 rounding modes, periodic flag), `mod` (truncated alla scala comune), `cmp`/`eq` scale-blind, `strictEq` strutturale, `signum`/`min`/`max`.

**Rounding modes**: UP, DOWN, CEILING, FLOOR, HALF_UP, HALF_DOWN, HALF_EVEN.

**Errori**: `DecimalError` con codes INVALID_INPUT/NON_FINITE/DIVISION_BY_ZERO/INVALID_SCALE/INVALID_ROUNDING.

**Costanti**: ZERO/ONE/TEN, NUMERIC_MIN_SIG_DIGITS=16.

### 4.2 La tabella comparativa a tre vie

| capability | PG numeric | TS @primebrick/decimal | CS PrimeBrick.Decimal (questo piano) |
|---|---|---|---|
| representation | dscale+weight base-10000 | bigint+scale+periodic | **identica a TS** (BigInteger+int+bool) |
| parse text | input function | parseDecimal regex | **Parse/TryParse** idiomatici, stessa grammatica |
| scale preservation | nativa | toString canonico | **identica** — mai normalizzare silenziosamente |
| + − × | esatte | pure ALU bigint | **operatori** `+ - *` + metodi statici |
| ÷ auto-scale | select_div_scale | pgDivScale mirror | **operatore `/` = semantica PG** + Div() esplicita con scale/rounding |
| mod | truncated common-scale | identica | **operatore `%`** + Mod() |
| rounding | round()=HALF_UP | 7 modes | **enum RoundingMode** 7 valori identici |
| confronto | scale-blind | cmp/eq/strictEq | **`==` scale-blind**, StrictEquals esplicito, operatori `<` `>` `<=` `>=` |
| periodic awareness | no (PG non sa di essere periodico) | flag provenance propagato | **identico a TS** — è il nostro valore aggiunto su PG |
| NaN/Infinity | ammessi in unconstrained | rifiutati (DecimalError) | **identico a TS** — dominio escluso dal contratto |
| wire format | text plain | plain + `"N.Nd"` self-describing | **entrambe** — STJ converter in-box |
| coercion da floating | n/a | shortest-roundtrip onesto | **explicit operator da double** — mai implicito, mai silenzioso |
| functional API | n/a | add(a,b) | metodi statici + **operatori** (ciò che TS non può avere) |

### 4.3 Cosa il CS ha in più (e perché non è drift)

TS non può avere operatori né interfaces — il linguaggio non li supporta. Il port fedele copre la **semantica**; la superficie idiomatica è aggiunta deliberata, non drift: `IComparable<BigDecimal>`, `IEquatable<BigDecimal>`, `IParsable<BigDecimal>`, operatori, `readonly struct`. Ogni aggiunta rispetta la stessa semantica misurata dalla matrix — mai un comportamento diverso "più comodo".

---

## 5. Design decisions

### D-DEC1 — Tipo: `readonly struct BigDecimal` in namespace `PrimeBrick.Decimal`

- `struct` perché i numeri in .NET sono value types (int, decimal, DateTime, Guid): niente null, copia economica, `default(BigDecimal)` è uno zero valido (v=0/scale=0) — coerente e utile;
- `readonly` enforce immutabilità a compile-time — equivalente del freeze TS;
- `BigInteger` di System.Numerics è a sua volta struct — il layout è interamente value-type;
- nome **`BigDecimal`**: `decimal` è keyword C#, `Decimal` colliderebbe concettualmente con `System.Decimal`; `BigDecimal` è il nome che Java/Kotlin/Scala usano da vent'anni — ogni dev del mondo capisce cosa è al primo sguardo. **Ratificato dall'utente 2026-12-16: il tipo si chiama `BigDecimal`.**

### D-DEC2 — Zero dependencies, BCL only

Niente PeterO.Numbers né altro: la matematica grezza su `BigInteger` BCL è la parte facile e il controllo totale della semantica PG-parity è il prodotto. Il package sarà dependency-foundation di PrimeBrick.Core: deve essere pulito come il sibling TS.

### D-DEC3 — Divisione: operatore `/` = semantica PostgreSQL

La scelta che rende la libreria unica al mondo: la divisione di default applica `select_div_scale` (minimo 16 cifre significative, mai sotto le scale degli operandi) e **flagga `IsPeriodic`** quando l'espansione non termina. Java BigDecimal lancia eccezione sul non-terminating; noi diamo il risultato PG-esatto e diciamo la verità sull'approssimazione. Controllo esplicito via `Div(a, b, scale, rounding)`.

### D-DEC4 — Equality: `==` scale-blind, strictness esplicita

`1.0 == 1.00` è `true` (come CLR decimal, come `eq()` TS). Uguaglianza strutturale valore+scala solo via `StrictEquals`/`strictEq` — perché il confronto naturale tra numeri è numerico. `GetHashCode` coerente: normalizza prima di hashare.

### D-DEC5 — Cultura: invariant sempre, mai culture-sensitive

`ToString()`/`Parse` usano sempre il punto decimale invariant — un tipo numerico da wire/storage non deve mai dipendere dalla culture della macchina. È il bug classico .NET da prevenire in costruzione, non in review.

### D-DEC6 — Hand-crafted, non pipeline-generated

La libreria è **scritta a mano** con la matrix TS come spec. Ragione onesta: la superficie idiomatica (operatori, struct, interfaces) non esiste in TS — la pipeline non avrebbe niente da convertire per metà del valore. Il core aritmetico è piccolo e la conversione TS→C# via pipeline sarà validata DOPO usando questa libreria come oracle — il port perfetto per misurare se la pipeline funziona. Questa libreria diventa la prova del nove della pipeline, non il suo primo prodotto.

### D-DEC7 — Target frameworks: `netstandard2.0` + `net10.0`

`netstandard2.0` per la massima compatibilità mondiale (perfino .NET Framework legacy), `net10.0` per le ottimizzazioni moderne (IParsable static abstract, span overloads). BigInteger esiste in netstandard2.0 via System.Runtime.Numerics — verifica in D-W02, fallback netstandard2.1 se serve.

### D-DEC8 — Wire format JSON: `"…d"` di default, plain opt-in

Il converter System.Text.Json in-box emette `"12.34d"` (self-describing, PrimeBrick-compatible) di default; opzione plain string per chi non è nel mondo Primebrick. Mai bare JSON number — perderebbe precisione nel 99% dei parser del mondo, che è esattamente il bug che la libreria esiste per prevenire.

---

## 6. Conformance strategy — come si misura la verità

### 6.1 Spec RED: la battle-test matrix TS portata 1:1

Il file `test/decimal.test.ts` (260 righe) è la spec comportamentale completa. D-W01 lo porta in xunit **caso per caso identico**:

- PARSE_CASES: 18 righe input → (v, scale, string);
- rejection cases: NaN/Infinity/abc/empty/hex/`1.2.3`/`--5`/`e5`/`1e`/`.`/`-`;
- coercion matrix: 0.1→"0.1", 1e21→espanso, `0.1+0.2`→"0.30000000000000004" onesto;
- ADD/SUB/MUL tables incluse le moltiplicazioni a 20 e 40 cifre;
- division: PG-cases, rounding modes completi, periodic propagation;
- mod table, comparison/scale/normalize/trunc/floor/ceil tables.

In .NET la RED spec è compile-RED: i test non compilano finché l'API non esiste — la forma del RED è fisica, non teatrale. Prima l'API surface come tipi vuoti/stub che compilano con `throw new NotImplementedException`, test RED eseguiti e ledgered, poi implementazione fino al GREEN. Questo è il wrapper operativo applicato alla lettera.

### 6.2 Live PG parity harness

xunit collection dedicata che esegue **le stesse espressioni su PostgreSQL reale e sulla libreria** e confronta digit-for-digit:

- connessione via env var `PRIMEBRICK_DECIMAL_TEST_PG` — se assente, i test PG-live sono skipped con messaggio esplicito (mai silent pass);
- in CI GitHub Actions: service container `postgres:18` — stessa forma del dev-stack;
- casi: la probe TIC §3.1 estesa a matrix — divisioni, mod, round a scale variate, boundary a precisioni estreme (30/100/1000 cifre), scale preservation round-trip `toPG`→PG→re-parse.

### 6.3 Cosa NON serve

- niente integrazione fabric-spec in questo repo: la libreria è standalone per il mondo; il consumo contract Primebrick (ext-json tagged descriptors, type-mapping surface) è misurato lì nel piano principale (D-W08);
- niente benchmark come gate v1 — la correttezza comanda, le performance si misurano dopo con dati, mai prima.

---

## 7. Activation design — "git, docs e tutto quello che serve" (D-W00)

Il repo esiste già (LICENSE only). D-W00 produce:

```
primebrick-decimal-cs/
  .gitattributes             # LF enforcement, come tutto l'ecosistema
  .gitignore                 # dotnet standard
  global.json                # sdk 10.0.404 exact-pin, rollForward disable, MTP runner
  Directory.Packages.props   # central package management — anche se v1 ha zero deps esterne
  PrimeBrick.Decimal.slnx    # solution moderna .NET 10
  src/PrimeBrick.Decimal/    # la libreria
  test/PrimeBrick.Decimal.Tests/  # xunit.v3 4.0.4 (già approvato dev-only)
  docs/ai/ + docs/dev-guide/ # struttura docs mirror dell'ecosistema
  .github/workflows/ci.yml   # mirror del sibling TS: build+test+standards+pg-service
  AGENTS.md                  # governance mirror — docs are the contract
  README.md                  # facciata pubblica — ultimo, quando la superficie è vera
```

- **gitflow**: branch `develop` creato da `main`, lavoro su `feature/*`, audit con il tool standard dell'ecosistema;
- **enforcement**: standards tool — per questo repo la chain minima è dotnet build warnings-as-errors + analizzatori + xunit; regole custom (no float literals in math paths, invariant culture) entrano quando il codice esiste;
- **docs lingua inglese** — libreria pubblica per il mondo;
- **CI**: build matrix netstandard2.0+net10.0, test, PG service container per la parity suite;
- niente README mondiale finto in anticipo: si scrive in D-W07 quando la superficie è quella vera.

---

## 8. Execution slices

### D-W00 — activation (nessuna conformance claim)
scaffold §7, repo verde vuoto: `dotnet build` + `dotnet test` girano e passano su skeleton. Exit: CI verde su commit zero-product.

### D-W01 — spec RED
xunit matrix completa portata dal TS + API surface come stub. Exit: solution compila, **tutti i test della matrix falliscono** (RED ledgered con count), nessuna implementazione.

### D-W02 — core type
`BigDecimal` struct, campi, validazione scala, `Parse`/`TryParse` (grammatica identica a `parseDecimal` incluse le forme `.5`/`5.`/esponenti/rejections), `ToString` canonico scale-preserving, coercion constructors/factories. Exit: **parse/serialize/coercion/rejection matrices GREEN** — il resto ancora RED, ledgered.

### D-W03 — arithmetic core
`add/sub/mul/neg/abs`, rounding engine `divRound` con i 7 modes, `rescale/normalize/round/trunc/floor/ceil`, comparison family, hashcode/equals. Exit: arithmetic+scale+comparison matrices GREEN.

### D-W04 — division engine
`quotientWeight` base-10000 + `pgDivScale` + `div` auto/esplicita + `mod` + periodic propagation. La parte algoritmicamente delicata: port fedele della logica TS verificata PG-live. Exit: div/mod/periodic matrices GREEN — **tutta la matrix TS verde** (milestone: parity funzionale).

### D-W05 — live PG parity
harness §6.2 contro PG18 reale. Exit: ogni espressione produce digit-for-digit lo stesso risultato su PG e sulla libreria, ledgered con gli output. Prova del 9 end-user: uno screenshot/output di psql e del test runner fianco a fianco sugli stessi numeri.

### D-W06 — idiomatic surface
operatori, conversioni explicit/implicit sicure, interfaces, STJ converter con opzioni wire, XML doc comments completi su ogni membro pubblico (è la documentazione che apparirà in IntelliSense ai devs del mondo), analizzatori verdi. Exit: surface tests verdi, zero warning docs.

### D-W07 — package hardening
NuGet metadata completi (license MIT expression, readme, repository link, deterministic build, symbols), README mondiale scritto sulla superficie vera, CI matrix completa verde, SBOM/licensing notices mirror del sibling TS se applicabile. Exit: `dotnet pack` artifact ispezionato a mano — nupkg aperto, contenuto verificato. **Publish reale: decisione utente separata, mai automatica.**

### D-W08 — integration contract (nel piano principale)
consumo da `PrimeBrick.Core` ext-json: tagged descriptor `decimal` materializza `BigDecimal`; type-mapping fabric-spec surface lo misura end-to-end. Questo è il momento in cui la libreria diventa infrastruttura Primebrick — ma il suo valore standalone è già completo in D-W07.

---

## 9. Rischi

| # | rischio | mitigazione |
|---|---|---|
| R-DEC1 | `pgDivScale`/`quotientWeight` portato male — l'unico algoritmo non banale | la matrix TS copre tutti i casi + live PG harness è la rete ultima; port linea-per-linea con la fonte TS aperta |
| R-DEC2 | struct con campi mutable accidentalmente (readonly dimenticato) | `readonly struct` + analizzatori; test di immutabilità |
| R-DEC3 | cultura: `.` vs `,` in parse/tostring su macchine europee | invariant hard-coded + test con culture modificata esplicitamente |
| R-DEC4 | `default(BigDecimal)` zero-implicito confonde (`default` è valido!) | documentato come feature: zero valido, coerente con numerici .NET |
| R-DEC5 | scope creep verso generic math INumber<T> | esplicitamente fuori scope v1 — candidato v2 dopo feedback |
| R-DEC6 | naming: `BigDecimal` non piace all'utente | decisione richiesta prima di D-W02 — vedi D-DEC1 |
| R-DEC7 | netstandard2.0 manca API moderne (span parse) | multi-target: netstandard2.0 baseline + net10.0 con surface moderna, testati entrambi in CI |
| R-DEC8 | performance BigInteger non misurata | corretta prima; benchmark informativi post-v1, mai gate |

---

## 10. Acceptance criteria finali

1. matrix TS portata 1:1 verde in xunit — stessi input/output, zero casi saltati silently;
2. live PG parity verde contro PG18 — digit-for-digit, output ledgered;
3. zero runtime dependencies; target netstandard2.0+net10.0 entrambi verdi in CI;
4. XML docs su ogni membro pubblico; README mondiale vero;
5. `dotnet pack` ispezionato; publish mai automatico — gated dall'utente;
6. la libreria diventa l'oracle designato per validare la pipeline AST in futuro (registrazione nel piano principale).

---

## 11. NON-goals espliciti

- niente generic math `INumber<T>` in v1;
- niente supporto NaN/Infinity — dominio escluso dal contratto come nel TS;
- niente conversioni implicite da `double`/`float` — sempre explicit, mai silent precision channel;
- niente pipeline AST per questa libreria — hand-crafted per design, vedi D-DEC6;
- niente publish NuGet senza decisione utente separata;
- niente integrazione fabric-spec in questo repo — il contract consumption è nel piano principale;
- niente ottimizzazioni SIMD/unsafe — la libreria è managed pure, la correttezza comanda.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
