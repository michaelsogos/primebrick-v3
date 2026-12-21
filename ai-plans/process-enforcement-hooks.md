# Process enforcement hooks — prova del 9 meccanica nel lifecycle dell'agente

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
| hooks/overview.mdx (devin-cli docs) | `.devin/hooks.v1.json` standalone, project+ancestors discovery; exit 2 o decision:block bloccano; updatedInput riscrive | il config vivrà in `D:\git\primebrick\.devin\hooks.v1.json` |
| hooks/lifecycle-hooks.mdx | stdin porta session_id/prompt_id/tool_input; Stop ha `stop_hook_active`; UserPromptSubmit accetta additionalContext | lo stato per-sessione è costruibile via file in temp keyed by session_id; anti-loop via stop_hook_active |
| workflow.md fe-v3 | spec-first, prova del 9 end-user, ledger, commit-cadence | sono gli invarianti che il gate enforcea meccanicamente |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-11-27 | ls .devin root workspace | esiste con config.local.json, rules/, skills/ | `D:\git\primebrick\.devin` | hooks.v1.json va lì |
| 2026-11-27 | grep hooks user config | zero hook configurati oggi | %APPDATA%\devin\config.json | partenza pulita |

## Status: 🟠 WIP — hooks implemented but not end-proven; scope extended 2026-12-09 to turn-planning workflow/template hardening

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC: doc hooks + evidenza discovery + piano | ✅ done | 2026-11-27 | questo file |
| 2 | Ratifica design utente | ✅ done | 2026-11-27 | Q1 DURO, Q2 duro, Q3 sì |
| 3 | `hooks/protocol-inject.mjs` + config `.devin/hooks.v1.json` | ✅ done | 2026-11-27 | approvato in Q3 |
| 4 | `hooks/session-ledger.mjs` — osservatore PostToolUse | ✅ done | 2026-11-27 | unit-verificato |
| 5 | `hooks/stop-gate.mjs` — gate di fine turno | ✅ done | 2026-11-27 | unit-verificato block+pass |
| 6 | Verifica empirica end-to-end: sessione reale, violazione provocata, gate che blocca | ⏳ not done | — | la prova del 9 del meccanismo stesso |
| 7 | Doc utente in dev-guide workspace + commit/push | ⏳ not done | — | |
| 8 | TIC turn-organization hardening — evidenze workflow/template/hooks + design proposto | ✅ done | 2026-12-09 | § TURN-ORGANIZATION HARDENING TIC sotto; scope extension user-directed |
| 9 | Rafforzare `primebrick-workspace/ai-plans/_template.md` con turn map, current state, decision queue, collision guard | ⏳ not done | — | scrivere solo dopo ratifica del testo proposto; file governance-adjacent |
| 10 | Emendare `docs/ai/workflow.md` shared e propagare ai governed repos | ⏳ not done | — | alto blast radius; prima risolvere drift FE/decimal e ratifica testo |
| 11 | Allineare hook/stop-gate alla semantica ratificata | ⏳ not done | — | solo dopo rows 9-10: il meccanismo implementa la dottrina, mai il contrario |
| 12 | Prova end-to-end del processo aggiornato su un task reale controllato | ⏳ not done | — | include row 6 se ancora aperta |

---

## Scopo (perché questo piano esiste)

Fallimento documentato in crm-migration-completion.md: workflow letta e non applicata
per mesi; l'unico enforcement che ha funzionato empiricamente è quello fisico
(gitflow pre-commit hook → compliance immediata). Obiettivo: spostare gli invarianti
del workflow dalla disciplina di lettura alla barriera meccanica nel lifecycle.

## Design ratificabile — i tre hook

### A. `protocol-inject.mjs` — eventi UserPromptSubmit + PostCompaction
Inietta ad ogni prompt utente (e dopo ogni compaction) il protocollo operativo
compatto — 14 righe, non la doc intera (la diluizione è il nemico):

```
PROTOCOLLO OPERATIVO — ogni task governed segue il wrapper, niente eccezioni:
1. doc receipts nel piano (doc:line) prima di agire
2. spec definitiva RED che codifica il risultato END-USER — prima dell'implementazione
3. implementazione (il task vero)
4. spec GREEN
5. prova del 9 end-user sullo stack reale — guarda il risultato come lo vede
   l'utente (browser/HTTP/DB), mai il meccanismo
6. ledger + commit + push — lo stop-gate verifica 2/4/6 meccanicamente
Domande aperte → l'utente decide, mai indovinare. Anomalia → STOP → report.
```

### B. `session-ledger.mjs` — evento PostToolUse (observer, mai blocca)
Registra in `primebrick/temp/hookstate/<session_id>.json` ogni evento rilevante:
- edit/write di file → classificato: `spec` (*.{spec,test}.ts) vs `impl` (src/**) vs `plan` (ai-plans/**) vs altro
- exec di comandi test (`playwright test`, `vitest`) → run registrato con esito
Ledger meccanico per-sessione: niente forensi git, stato perfetto per costruzione.

### C. `stop-gate.mjs` — evento Stop (il gate)
Legge il ledger di sessione. Se `stop_hook_active` è già true → non bloccare
(anti-loop, lo dice la doc). Invarianti meccanici:
```
impl toccati E zero commit nuovi nei repo toccati     → BLOCK "committa o spiega"
impl toccati E zero spec nel ledger                   → BLOCK "spec-first violato:
                                                         la spec end-user prima"
spec scritte/modificate E mai eseguite                → BLOCK "esegui la spec"
impl toccati E ai-plans mai toccato                   → BLOCK "ledger del piano"
```
Dopo 2 blocchi consecutivi nella stessa sessione sulla stessa classe → warning
visibile invece di blocco (anti-loop di coda). Turni di sola chat/zero edit: passa tutto.

## Cosa NON enforcea (onestà di design, ratifica esplicita richiesta)
- La semantica end-user delle asserzioni — non è verificabile meccanicamente;
  resta la ratifica TIC. Il gate enforcea l'ORDINE (spec-first), che è il proxy
  strutturale: una spec scritta prima non può codificare l'artefatto.
- La prova del 9 visiva — il gate ricorda/obbliga la dichiarazione, non può
  guardare lo screenshot al posto dell'agente.

## Files impattati
- `primebrick-workspace/hooks/*.mjs` — i tre script (repo workspace, content normale)
- `D:\git\primebrick\.devin\hooks.v1.json` — config governance: RICHIEDE APPROVAZIONE ESPLICITA
- `primebrick/temp/hookstate/` — runtime state (gitignored)

## Criteri di accettazione (il risultato atteso END-USER del meccanismo)
1. `/hooks` mostra i tre hook caricati dalla sorgente giusta
2. Provocando una violazione (edit impl senza spec + stop) il gate BLOCCA con reason leggibile
3. Scaricando l'obbligo il turno si chiude — niente loop infinito
4. Ogni prompt utente mostra il protocollo iniettato nel contesto agente
5. Turno di sola chat: zero blocchi (no falsi positivi)

## Domande per la ratifica
Q1. Soglia spec-first: blocco duro anche per fix typo/refactor? Proposta: sì —
    il gate non distingue, l'agente spiega all'utente nel reason-response.
    Alternativa: matcher solo su feat/behavioral — non distinguibile meccanicamente.
Q2. Il blocco "ai-plans mai toccato" vale anche per micro-edit? Proposta: sì,
    il ledger è sempre dovuto in presenza di impl — altrimenti il gate ha una scappatoia larga quanto il mondo.
Q3. config in `.devin/hooks.v1.json` alla root workspace (condiviso da ogni
    sessione nel tree, discovery antenati) — ok?

---

## TURN-ORGANIZATION HARDENING TIC — 2026-12-09, user-directed

### Evidenze empiriche raccolte

1. **Failure mode reale nel piano security**: la mappa S1-S5 era chiara macro, ma S5 nascondeva prerequisiti (form body RFC6749, OAuth error format, control union, boot-gate). Turn 8/9a sono emersi durante l'esecuzione. Il problema non è lo STOP gestito: è che il percorso non era completo prima del TOC.
2. **`ai-plans/_template.md` oggi** impone doc receipts, verification ledger e task table, ma non impone una mappa turno-per-turno con tipo turno, prerequisiti, decisioni, RED target, prova end-user e stato.
3. **`docs/ai/workflow.md` oggi** impone TIC empirico, plan-first, ledger e zero discovery in TOC, ma non dice esplicitamente che il piano deve contenere una **TURN MAP upfront** separata dalla task table.
4. **Drift governance già presente**: `primebrick-v3-docs/scripts/shared-files-manifest.json` dichiara `.devin/rules/workflow.md` e `docs/ai/workflow.md` `identical` across governed repos, ma il check locale trova varianti multiple: baseline BE/SDK/US/DAL/Core/UI, variante FE con sezioni E2E/dev-stack, variante `decimal` stale. Non è una semplice copia da propagare: prima va decisa la politica canonical-vs-variant.
5. **Hook attuali**: lo stop-gate verifica meccanicamente spec-first, esecuzione spec, commit, piano aggiornato; non sa se il piano aggiornato è quello governante né se la turn map esiste/è coerente. Quindi il meccanismo è utile ma non copre la semantica di organizzazione a turni.
6. **Parallel sessions**: l'utente ha dichiarato 5 sessioni aperte invisibili a questa. Ogni modifica governance multi-repo è alto rischio collisione e richiede testo ratificato + collision check, mai propagation opportunistica.

### Design proposto — contratto minimo da ratificare

#### A. Ogni piano deve avere una `## TURN MAP` prima del primo TOC

Separata dalla task table:

| turn | type | scope rows | prerequisites | decisions needed | RED target | end-user proof | status | commit |
|---|---|---|---|---|---|---|---|---|

- `type`: `TIC` / `DECISION` / `TOC` / `VERIFY` / `DOCS` / `GOVERNANCE`.
- Una row implementativa senza turno `TOC` mappato è fuori scope.
- Un turno `TOC` senza prerequisites/RED target/end-user proof non può partire.
- La task table resta l'inventario degli outcome; la TURN MAP è la sequenza operativa.

#### B. Un solo `## CURRENT STATE / NEXT TURN` canonico

Niente cold-start multipli che restano indistinguibili dallo stato attuale. Le sezioni storiche possono restare, ma devono essere marcate `HISTORICAL` e mai contenere il next-step corrente. Header `## Status` e task table devono concordare; una divergenza blocca nuovo TOC finché non è riconciliata.

#### C. `## DECISION QUEUE` obbligatoria quando esistono scelte utente

| decision | blocks rows | status | ratified value | when |
|---|---|---|---|---|

Mai seppellire decisioni nella prosa. Una row implementativa dipendente da una decisione `open` non può entrare in TOC.

#### D. Collision/parallel-session guard

Ogni piano che tocca repo condivisi dichiara:

- repo/path coinvolti;
- file caldi noti;
- sessioni parallele dichiarate dall'utente;
- verifica `git status` + re-read/hash prima di edit;
- regola: se il contenuto cambia rispetto alla lettura pre-edit, STOP e re-reconcile.

#### E. TIC exit criteria espliciti

TIC è chiuso solo quando per ogni TOC previsto esistono: census/prerequisiti, file target, pseudocodice o design, decisioni chiuse, RED target, prova end-user, stop conditions. Se non ci sono, il prossimo turno è TIC/DECISION, mai implementazione.

#### F. Residual/open debt classification

Ogni debito residuo va classificato come `code` / `docs` / `decision` / `verification` / `governance`, con dipendenze e complessità. Questo evita sia la sfilza indistinta sia l'ordine implicito inventato a code time.

### Emendamento workflow proposto — headline, non testo finale

Aggiungere a `docs/ai/workflow.md` una sezione normativa tipo:

> **Turn-map-first — organization before execution.** Every governed plan must contain an upfront TURN MAP before the first TOC turn. The task table inventories outcomes; the turn map sequences execution. A TOC turn without declared prerequisites, closed decisions, RED target and end-user proof is not executable. Discovery of a missing prerequisite is a STOP back to TIC, never silent re-slicing at code time.

E rafforzare plan-status:

> stale header/current-state/task-table divergence blocks new TOC work until reconciled.

### Emendamento template proposto — headline, non testo finale

`ai-plans/_template.md` deve includere scaffold obbligatori:

1. `## CURRENT STATE / NEXT TURN`
2. `## TURN MAP`
3. `## DECISION QUEUE`
4. `## COLLISION SURFACE / PARALLEL SESSIONS`
5. task table outcome inventory
6. residual debt classification quando il piano chiude una fase ma non il progetto

### Decisioni aperte da far decidere all'utente prima dell'implementazione governance

1. **Canonical-vs-variant workflow**: la sezione FE su E2E/dev-stack deve entrare nel canonical shared workflow, restare variante FE dichiarata nel manifest, oppure spostarsi in doc FE-specifica?
2. **decimal stale**: allineare al canonical completo o dichiarare profilo ridotto?
3. **hook enforcement semantico**: vogliamo che lo stop-gate controlli anche presenza/coerenza minima di TURN MAP/CURRENT STATE/DECISION QUEUE, o resti solo su spec-first/GREEN/commit/ledger?
4. **ordine implementativo governance**: prima `_template.md` (piccolo, workspace-only), poi workflow multi-repo, poi hook — proposto. Invertire solo per decisione esplicita.

### Sequenza consigliata semplice→complesso dopo ratifica

1. finalizzare testo template e aggiornare `_template.md` (workspace-only, blast radius basso);
2. applicare il template a un piano pilota esistente senza riscrivere la storia (security o questo stesso piano);
3. decidere canonical-vs-variant e allineare `docs/ai/workflow.md` nei governed repos in un turno coordinato unico;
4. aggiornare il manifest/drift debt se la variante è legittima;
5. solo alla fine modificare hook/stop-gate e dimostrare end-to-end il nuovo gate su un task reale.

Questa è TIC/design, non implementazione. Nessun file workflow/template/hook è stato modificato in questo turno.

---

## TURN W1 — TIC/TOC mandate propagation (2026-12-10, PROCEED utente diretto "aggiorna il piano template e il workflow — tutti i repo")

### Doc receipts

| doc:line | cosa dice | come si applica |
|---|---|---|
| `primebrick-be-v3/docs/ai/workflow.md:102-125` | sezione "TIC is empirical" esiste ma non ha impedito il fallimento R18 ("da verificare in TOC" scritto nel piano security) | la dottrina va rafforzata, non solo ripetuta — mandate esplicito + divieto verbatim |
| `primebrick-be-v3/docs/ai/workflow.md:122-125` | "TOC contains zero discovery work" — presente ma debole | rinforzo con sezione dedicata TOC-is-transcription |
| user directive 2026-12-10 (verbatim) | "tutti i test, o ricerche web, o di codice o altro sono tutti possibili anche per simulazioni fintanto che non fanno modifiche di codice prodotto. ED E' MANDATORIO CHE VENGANO SVOLTI IN FASE TIC, la fase TOC deve solo seguire il piano e se incontra anomalie o drifta si ferma e chiede a me, ma non facciamo in TOC analisi, mai! alla fine di TOC, sempre E2E test definitivo" | testo normativo derivato quasi verbatim |
| `primebrick-v3-docs/scripts/shared-files-manifest.json` | `.devin/rules/workflow.md` + `docs/ai/workflow.md` mode identical across 8 governed repos | propagation deve essere uniforme; drift check come prova del 9 |
| branch census 2026-12-10 | 6 repo su feature/nav-virtual-groups-red-specs; ui su feature/tables-dictionary-icon; decimal su feature/licensing-notices | commit path-scoped sul branch corrente di ogni repo (regola one-open-branch), mai toccare dirty foreign |

### Scope

- insert identico della sezione "TIC verification is mandatory — TOC is transcription, never analysis" in `docs/ai/workflow.md` × 8 repo (fe/be/us/sdk/dal/ui/core/decimal), prima di "## Tests are deliverables";
- `_template.md` workspace: mandate nel TURN PROTOCOL block;
- spec persistente `primebrick-workspace/scripts/check-tic-toc-mandate.test.mjs` come regression guard;
- NON scope: riallineare la copia decimal stale o le varianti FE (drift reconciliation = decisione aperta separata); unificare altre sezioni.

## TURN H1 — stop-gate push precision: fine del rumore cross-lane (2026-12-21, user directive "procedi con anche hook fastidioso")

### DOC RECEIPTS (doc:line — letti prima di agire)
| doc:line | what it says | how it applies |
|---|---|---|
| `ai-plans/process-enforcement-hooks.md:78-90` | il design originario del gate: invarianti meccanici, anti-loop, mai bloccare turni di sola lettura | il fix preserva il contratto: enforcement su ciò che la sessione possiede, mai sul mondo |
| `ai-plans/arch-dynamic-port-fabric.md` R.9 (matrice sopravvivenza) | branch pushata = sopravvive a qualunque crash; push-cadence è enforcement meccanico | il push-check resta — il rumore muore, la dottrina no |
| `%APPDATA%/devin/hooks/primebrick-stop-gate.mjs:1-13` | header del gate vivo: "scoped to what THIS session actually touched — foreign lanes' in-flight state never triggers the gate" | il bug è lo scarto tra il contratto dichiarato e il check 3 — il fix chiude lo scarto |
| `%APPDATA%/devin/hooks/primebrick-journal.mjs:1-30` | journal per-sessione: file_path per edit, command per exec | i dati per la correlazione esistono già — niente machinery nuova |

### Evidenza del difetto (misurata 2026-12-20/21, tre episodi live)
Il gate user-level (sistema nuovo, NON quello committato in `hooks/` del workspace repo — due sistemi coesistono) implementa il check push così: per OGNI repo in `reposWorked` (qualunque repo dove la sessione ha toccato anche un solo file, piani inclusi) esegue `git rev-list --count @{u}..HEAD` sul branch corrente del checkout principale e blocca se > 0. Misurato in diretta: la sessione drive (lane chiusa, lavoro finito in worktree altrove) è stata bloccata TRE volte per commit manuali dell'utente su `feature/vite-dev-hardening` e `feature/rs-lane` nel checkout principale del workspace repo — file che la sessione non aveva mai toccato, lane che non le appartengono. La granularità repo è troppo grossolana per il repo workspace condiviso da tutte le lane: il contratto dichiarato ("foreign never triggers") è violato dal check 3.

### Design ratificabile — correlazione per-file (stessa filosofia del discharge già presente)
Un commit non pushato nel repo R è affare della sessione SOLO SE tocca almeno un file che la sessione ha editato. Misura: `git log @{u}..HEAD --name-only --format=` nel repo, intersezione con i path del journal (normalizzati lowercase forward-slash come il resto del gate). Commit foreign che toccano file mai editati dalla sessione → invisibili per costruzione: il rumore muore alla radice, l'enforcement sui propri commit resta intatto.
- Caso misto (commit che spazza file propri e altrui): conservativo = blocca — spiegabile all'utente, e la dottrina vieta comunque commit non path-scoped.
- Worktree/multi-checkout: il controllo resta sul checkout principale per costruzione git (`git -C` risolve lì); la correlazione per-file è indipendente dal branch — i file della sessione sono gli stessi ovunque.
- Niente fetch nel gate: network in un hook di lifecycle = rischio di wedge; `@{u}` stale è il compromesso accettato (il push aggiorna il ref localmente nello stesso repo — copre il flusso normale).
- ANOMALIA strutturale emersa: l'intera hook-suite user-level (4 script + installer) vive solo in `%APPDATA%/devin/hooks/` — non versionata in nessun repo. Un wipe di AppData cancella l'enforcement della dottrina senza traccia. Cura in questo turno: copia canonica in `primebrick-workspace/hooks-userlevel/` con README di deployment — la copia resta specchio fedele, il fix nasce nella canonica e si deploya.
- Rapporto col sistema vecchio (committato in `hooks/`, wired project-level): convivenza ereditata, la fusione/assorbimento è decisione di design oltre questo task — segnalata, non decisa qui.

### Spec end-user (RED prima dell'implementazione)
`primebrick-workspace/scripts/stopgate-push-precision.test.mjs` — fixture git reali in temp: repo finto con remote, journal finto, hook come subprocess con env puntato ai fixture (PRIMEBRICK_HOOKS_HOME/PRIMEBRICK_WS_ROOT già parametrizzati — la testabilità è proprietà del design esistente). Gate behavior atteso:
1. commit non pushato che tocca file editati dalla sessione → BLOCK con PUSH MISSING (enforcement intatto)
2. commit non pushato che tocca SOLO file mai editati dalla sessione → PASS (il rumore muore)
3. tutto pushato → PASS
4. caso misto propri+foreign nello stesso commit → BLOCK (conservativo)
5. turno senza edit → PASS (regressione anti-falsi-positivi)
Eseguibile in buildbox (docker-infra) per dottrina esecuzione-in-container.

### H1 ledger esecuzione (2026-12-21)
- spec RED scritta `scripts/stopgate-push-precision.test.mjs` — 5 gate end-user su fixture git reali. RED onesto catturato: **P1+P4 fallivano** — e la radice misurata è doppia: non solo la granularità repo-wide, ma il path di scan hardcoded `D:/git/primebrick/` mentre ogni altro check onora `WS_ROOT` — il gate era intestabile per design e cieco a clone/lane radicati altrove. P2 passava vacuamente PER IL BUG STESSO (scansione di path inesistente → skip) — la riprova dopo il fix è il green vero.
- implementazione nella canonica `hooks-userlevel/primebrick-stop-gate.mjs`: correlazione per-file via `git log @{u}..HEAD --name-only` ∩ file editati dalla sessione; caso misto conservativo=blocco; hardcode rimosso.
- **spec GREEN 5/5 su host** e **5/5 nel buildbox docker** (dottrina esecuzione-in-container onorata: `docker run primebrick-buildbox:dev node --test`).
- canonica della hook-suite user-level stabilita in `primebrick-workspace/hooks-userlevel/` (era non versionata in AppData — l'anomalia strutturale chiusa); deploy canonica→AppData verificato byte-identical.
- prova del 9 end-user: eseguita col commit di questo ledger stesso come fixture reale (vedi chat di sessione — scenario foreign/own/discharged contro il gate deployato reale).
- **prova del 9 VERDE** (2026-12-21, gate deployato reale in AppData, fixture = il commit ledger di questo turno lasciato unpushed): gamba A — sessione foreign (edit su dev-stack.mjs + altro piano) col commit unpushed presente → PASS, il rumore cross-lane è morto; gamba B — sessione propria (edit include il file del piano toccato dal commit) → BLOCK con messaggio che nomina il file esatto; gamba C — dopo il push reale → PASS, scarico corretto. Journal di prova puliti.
- aperto verso la lane hooks/utente: rapporto tra hook-suite user-level (nuova, journal-based) e sistema project-level (vecchio, in `hooks/` + `.devin/hooks.v1.json`) — coesistenza ereditata, fusione/assorbimento = decisione di design non presa qui.
