# OPS — risoluzione escalation enforcement (campagna)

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
| `_lanes/py/primebrick-us-v3/py-boilerplate/README.md:107,114-115` | harness canonico py = `python -m unittest discover` in container (docker run effimero o docker exec) | è la forma che il rilevatore deve riconoscere |
| `devin-workspace/hooks/session-ledger.mjs:123-124` | mentionsTest copre playwright/vitest/bun test/bun-test-runner/pytest/cargo/dotnet; testEvidence copre le firme output di quegli harness — unittest assente in ENTRAMBI | il buco da riparare |
| `devin-workspace/hooks/stop-gate.mjs:266-274` | violazione spec-run: implEdits>0 + specEdits>0 + zero test_runs dopo l'ultima spec edit | la meccanica che ha generato l'escalation |
| `devin-workspace/hooks/protocol-inject.mjs:134-143` | escalation iniettate solo dentro finestra 48h temporale — nessun meccanismo di chiusura | decisione utente 2026-12-28: NON si tocca |
| `devin-workspace/hooks/enforcement-hardening.spec.mjs:126-136` | B2.1 testa pytest-in-docker — forma che la lane py non usa mai | la spec della wave va estesa qui (famiglia B2) |
| `primebrick-v3-core-py/AGENTS.md` (unico hit pytest nei repo py) | pytest menzionato solo in doc | pytest assente come dipendenza e uso in tutti e 4 i repo python (censimento pyproject 2026-12-28) |
| `arch-polyglot-python-microservices.md` (piano py-lane) | "zero dipendenze runtime E dev: unit test in stdlib unittest — pytest arriverà solo quando serve qualcosa che unittest non fa" | unittest è IL harness py per dottrina stdlib-first |
| `arch-dynamic-port-fabric.md` R.26e/R.26j/R.29-R.30 (linee 1123-1390 piano) | migrazione harness vitest→bun test ratificata e in corso: sdk migrato (bun-test-runner), moduli convertiti NON girano più su vitest-node (Bun globale assente); "vitest workers non ereditano il runtime bun né sotto bun x vitest" (:1754) | vitest nei lib/servizi TS = debito in estinzione, non direzione |
| `package.json` su origin/develop (misurati 2026-12-28) | fe-v3/core/dal/ui test script = vitest run; sdk = bun-test-runner; boilerplate brick = bun test; lancelot/avalon/blaise/herald = vitest (legacy) | stato reale della transizione |
| fe-v3 misura live 2026-12-28 | node_modules host presente, vitest 4.1.10 ESEGUE su host (win32-x64 node v24), 64 file unit test in src/ | vitest in fe-v3 = canonico e vivo oggi — nessuna evidenza migrazione FE nel perimetro censito (piano port-fabric R.26-R.30) |

## VERIFICATION LEDGER (source of truth for state)

| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-28 14:15Z | ledger carefree-crowberry forensics | escalation spec-run 26/12 16:47:41: spec edit py 16:22-16:35, ZERO test run registrati in tutto il 26/12, budget 2/2 consumato | `temp/hookstate/carefree-crowberry.json` | causa radice |
| 2026-12-28 14:20Z | piano py-lane W-REFJOIN/W-IANA closeout | spec brick eseguite in-container quella sera: 13/13, brick 175/175 poi 191/191 — "tutte in container, mai host" | piano py §W-IANA-CHIUSURA | violazione fattualmente falsa |
| 2026-12-28 14:36Z | suite brick completa in container canonico | **Ran 239 tests / OK** — entrambe le spec incriminate dentro e verdi | docker run effimero, output sessione | stato fattuale: scaricata |
| 2026-12-28 14:50Z | unittest anatomia live in container | output TUTTO su stderr; verdict `Ran N test(s) in Xs` + `OK`/`FAILED (failures=n)`/`(errors=n)`; exit 0 green / 1 red; verdict sopravvive `tail -3`; singolare "1 test" vs plurale "N tests" | probe stdin-pipe boilerplate-py | input design regex |
| 2026-12-28 15:00Z | pytest census 4 repo py | zero dipendenze pytest, zero uso; unico hit = menzione in core-py AGENTS.md | rg + pyproject.toml | pytest = ammissione futura, mai presente |
| 2026-12-28 15:05Z | vitest stato reale | fe-v3: canonico vivo host (4.1.10 esegue, 64 unit file); core/dal/ui/lancelot/servizi: script legacy vitest in estinzione (vitest workers mai bun-runtime, moduli convertiti non vi girano); sdk+boilerplate: bun canonico | package.json origin/develop + piano port-fabric | vitest resta nel rilevatore PER IL FE |

> Campagna nata 2026-12-28: l'utente ha ordinato la risoluzione delle escalation
> aperte una per una. Lane home: `_lanes/ops/primebrick-workspace` su
> `feature/ops-lane`. Prima escalation analizzata: spec-run carefree-crowberry.

## Status: 🟠 WIP — Plan date: 2026-12-28 15:10 UTC

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC escalation #1 (spec-run carefree-crowberry) + report utente | ✅ done | 2026-12-28 | verdetto: falsa positivo strutturale — cecità unittest |
| 2 | Decisioni utente D1/D2/D3 | ✅ done | 2026-12-28 | D1 ripara rilevatore; D2 rename entità dominio (regola intatta); D3 escalation engine NON toccare |
| 3 | TIC censimento harness reale (unittest/pytest/vitest/bun) | ✅ done | 2026-12-28 | census-closure sotto |
| 4 | Spec RED famiglia B2 — unittest detection in enforcement-hardening.spec.mjs | ⏳ not done | — | branch enforcement off develop |
| 5 | Implementazione mentionsTest+testEvidence in session-ledger.mjs | ⏳ not done | — | minimale, solo forme misurate |
| 6 | Spec GREEN in sessione + prova del 9 end-to-end | ⏳ not done | — | prova del 9 = evento realistico attraverso l'hook vero |
| 7 | Merge --no-ff develop + push + serving copy + ledger + commit | ⏳ not done | — | dottrina EH: branch corto off develop |
| 8 | TIC rename entità test_item py-boilerplate (blast radius) | ⏳ not done | — | direzione utente: nome intelligente che inizi per "entity" — proposta da censimento |
| 9 | Wave rename entità (governata, spec-first) | ⏳ not done | — | us-v3/py territory — attenzione lane attiva |
| 10 | TIC escalation #2 (spec-run vivacious-fish) | ⏳ not done | — | anatomia diversa (35 run registrati!) — non generalizzare |
| 11 | TIC escalation #3-7 una per una | ⏳ not done | — | horse-gravity x2, coal-estimate, tasty-firefly push, gleaming-witness commit |

## census-closure — TIC detector (2026-12-28)

Fonti lette integralmente (perimetro dichiarato):
1. `temp/hookstate/carefree-crowberry.json` — ledger sessione completo (3476 righe)
2. `devin-workspace/hooks/stop-gate.mjs` — intero file (304 righe)
3. `devin-workspace/hooks/session-ledger.mjs` — intero file
4. `devin-workspace/hooks/protocol-inject.mjs` — intero file
5. `devin-workspace/hooks/enforcement-hardening.spec.mjs` — harness + famiglia B2
6. `_lanes/py/primebrick-us-v3/py-boilerplate/README.md` — harness canonico
7. `_lanes/py/primebrick-us-v3/py-boilerplate/tests/test_boilerplate.py` — wiring sys.path
8. `_lanes/py/primebrick-us-v3/py-boilerplate/src/boilerplate/__main__.py` — sibling resolution
9. pyproject.toml ×4 (sdk-py, dal-py, core-py, py-boilerplate) — dipendenze reali
10. package.json test scripts su origin/develop ×5 repo TS + 5 servizi us-v3
11. `arch-dynamic-port-fabric.md` sezioni R.26→R.30 — migrazione harness (perimetro: quelle sezioni)
12. piano py-lane closeouts W-REFJOIN/W-IANA/W-LANE.1 — misure in-container ledgered
13. unittest output anatomy — misurata live in container (plain/-v/-q/fail/import-error/pipe)
14. vitest eseguibilità host fe-v3 — misurata live (4.1.10 win32-x64)

**censimento completo: sì** — per le domande del detector repair.
Perimetro onesto NON censito: migrazione harness FE (nessuna evidenza trovata
nel piano port-fabric R.26-R.30, ma il piano è lungo — la negazione è scoped
a quel perimetro); stato test core/dal/ui oltre gli script package.json.

---

## Parte A — Escalation #1: analisi chiusa (2026-12-28)

Verdetto consegnato in chat e ratificato dall'utente con le decisioni D1/D2/D3.
Fatti chiave: la violazione spec-run di carefree-crowberry è meccanicamente vera
(il ledger non registra esecuzioni) e fattualmente falsa (le spec furono eseguite
verdi in-container quella sera — evidenza piano py-lane con hash di consegna).
Causa radice: doppia cecità del rilevatore su `python -m unittest`
(prefilter + firma output) — hardening 24/12 coprì pytest che la lane non usa
mai per dottrina stdlib-first.

Stato fattuale verificato in questa sessione: suite completa brick 239/239 OK
in container canonico. La violazione sottostante è scaricata nei fatti.

## Parte B — design riparazione detector (TIC chiusa, pronta per TOC)

**Scope**: SOLO `session-ledger.mjs` — due regex. Nient'altro.

**mentionsTest**: aggiungere alternativa `python3?\s+-m\s+unittest\b`.
Forme misurate in lane: `python -m unittest discover /app/tests` (docker run),
`python -m unittest discover -s /app/tests` (docker exec). Variante python3
ammessa per robustezza. NESSUNA variante con flag interposta — mai misurata,
mai inventare (R7).

**testEvidence**: aggiungere `^Ran\s+\d+\s+tests?\s+in\s` (multiline — la
firma di completamento unittest; singolare/plurale misurati: "Ran 1 test",
"Ran 3 tests"). OK/FAILED non servono: la riga Ran esiste solo a corsa
completata; l'esito vero resta nel campo success (exit code). Zero-test
(`Ran 0 tests`) conta come esecuzione — l'obbligo è eseguire, il contenuto
è affare della suite.

**vitest: NESSUNA modifica** — resta nel rilevatore perché fe-v3 canonico
(misura: vivo su host, 64 file, zero evidenza migrazione FE nel perimetro
censito). Rischio regressione libs annotato ma fuori scope detector:
vitest nei lib è in estinzione fisica (non gira i moduli convertiti;
morto in container) e la legittimità harness è piano standards-toolchain,
non detector. Documentato nel commento del hook.

**pytest: NESSUNA modifica** — resta (già presente). Assente oggi da tutti
i repo py ma ammesso dalla dottrina come futuro. Costo zero, evita ri-cecità
quando arriverà. Spiegazione utente consegnata in chat.

**Spec RED** (estende famiglia B2 in enforcement-hardening.spec.mjs):
- B2.4 docker exec python -m unittest + output `Ran N tests/OK` → test_run registrato
- B2.5 variante docker run + singolare `Ran 1 test` + `FAILED (failures=1)` → registrato con success=false
- B2.6 output unittest SENZA riga Ran (crash pre-collezione) → NON registrato (prova non-vacuità: evidenza assente = niente registrazione)
- B2.7 comando unittest con output vuoto → NON registrato (anti-falso-positivo: menzione senza esecuzione)

## Parte C — escalation restanti (coda, una per una, mai generalizzare)

Anatomie già misurate diverse dalla #1: vivacious-fish ha 35 test_runs
registrati EPPURE escalata spec-run — causa diversa, TIC propria. Le classi
push/commit delle altre richiedono forensics per-sessione.

## Ledger esecuzione — escalation #1 spec-run (2026-12-28, sessione regular-hammer)

**CHIUSA — causa radice riparata e misurata live.**

- RED genuino misurato pre-implementazione: B2.4/B2.5 FAIL, B2.6/B2.7 PASS
  (guardie negative), baseline pre-esistente 14/14 verde — non-vacuità ok.
- Implementazione: 2 alternative regex in session-ledger.mjs + spec B2.4-B2.7
  (emendamento tracciato, branch feature/enf-unittest-detection off develop
  nel clone di servizio, merge --no-ff fbdf1ee, push develop 71cdb8b).
- GREEN 18/18 attraverso la junction (spec end-user sul dispiegato).
- Prova del 9 live: corsa unittest REALE in container (probe 3 test) registrata
  nel ledger di sessione regular-hammer — entry 16:00:37Z con success=true.
  Suite brick completa 239/239 OK misurata in container (23.7s).
- Integrazione: durante la wave s9-waker ha pushato su develop (file disgiunti:
  scripts/dev-stack, waker test, piano port-fabric) — merge onesto, zero overlap.

**Limiti misurati riportati all'utente (non scope, non riparati):**
1. Comandi test lunghi backgrounded dall'exec tool (>10s idle): la corsa
   full-suite 23s NON si registra — l'evento PostToolUse scatta quando il
   comando va in background, output ancora assente. Classe temporale, non regex.
2. Falsi positivi evidence-coincidence preesistenti: un grep su file spec
   registrato come test_run (output conteneva letteralmente "113 passed"
   nel testo della spec). Classe coincidenza-firma, preesistente.
3. Drift preesistente misurato durante la wave: hooks-userlevel/ risorto su
   develop (merge propagation da drivex-lane, un file) — B6 audit FAIL;
   checkout macchina su feature/s9-waker-publish (A6 FAIL, residuo noto).

## Parte B-bis — classificatore spec: file test_*.py in src/ sono produzione (ratifica utente 2026-12-28, opzione B)

### census-closure

Fonti lette integralmente prima del design:
- `devin-workspace/hooks/session-ledger.mjs:40-52` — classifyPath: linea 47 classifica
  spec QUALUNQUE file test_*.py / *_test.py ovunque nel filesystem, prima del check impl
  (linea 50) che non può mai vincere su quei nomi dentro src/
- perimetro completo `find /d/git/primebrick -name "test_*.py" -not -path "*/tests/*"`
  (maxdepth 6, esclusi node_modules/__pycache__/.git): gli UNICI file sono i 5 moduli
  di produzione del boilerplate (test_item_meta, test_customer_meta, test_actions,
  services/test_items, services/test_customers) — presenti in entrambi i checkout
  (lane py + checkout macchina us-v3)
- `src/boilerplate/test_actions.py:1-9` — docstring: superficie RPC demo del boilerplate,
  produzione servita a runtime
- `src/boilerplate/service_routes.py:31-32` — importa TEST_ITEM_META/TEST_CUSTOMER_META
  per servirli: i meta sono wiring di produzione
- `tests/` py-boilerplate: 25+ file spec reali, TUTTI già dentro tests/ — zero file
  da spostare fisicamente, la disciplina-cartella è già la realtà misurata
censimento completo: sì

### design (ratifica opzione B)

La regex python `test_*.py` / `*_test.py` resta per i file FUORI da src/ (script,
harness), ma dentro `/src/` i nomi test_* sono entità di dominio nel nostro mondo
(l'entità demo si chiama test_item — il modulo riflette l'entità, non la test-ness).
Fix: i pattern-python-nome non si applicano a percorsi sotto `/src/`; la regola
directory `/tests?/` (già prima alternativa, invariata) copre tutti i test reali.
Conseguenza corretta: i 5 moduli diventano classificazione impl — gli edit su di essi
cadono sotto spec-first come ogni produzione, e spec-run misura le spec vere in tests/.

### Spec RED (estende enforcement-hardening.spec.mjs)
- B4.1 edit di `py-boilerplate/src/boilerplate/test_item_meta.py` → classificato impl, NON spec
- B4.2 edit di `py-boilerplate/tests/test_entities_authoring.py` → classificato spec (regressione: la regola directory regge)
- B4.3 edit di `scripts/test_probe.py` fuori src e fuori tests → spec (la forma-nome python sopravvive fuori src)
- B4.4 edit src .ts ordinario → impl (controllo negativo invariato)

### Ledger esecuzione B-bis (2026-12-28, sessione regular-hammer) — CHIUSA

- RED genuino: 21 test, solo B1.4 rosso — le guardie B1.5/B1.6 verdi, zero
  regressioni sulle famiglie esistenti (incluso il blocco unittest B2.4-2.7).
- INCIDENTE di wave ledgered (R8): la prima stesura dei test e' avvenuta su
  copia STANTIA del file spec nel worktree — la lane ops non aveva integrato
  develop e i byte unittest-wave erano solo nel clone di servizio. Conteggio
  test anomalo (17 vs 21 attesi) ha rivelato la deriva prima del deploy —
  zero danno, recovery via INTEGRATE DEVELOP dottrinale. Lezione: il conteggio
  test e' un segnale di drift, mai arrotondarlo narrativamente.
- Scoperta strutturale: il classificatore esiste in TRE copie deliberate e
  documentate (session-ledger, doc-first-gate, stop-gate — "self-contained,
  shared imports would rot them apart"). Il primo GREEN mancato (B1.4 rosso
  dopo la copia) ha rivelato che la spec misura il GATE, non il ledger —
  emendamento applicato byte-aligned alle tre copie.
- GREEN 21/21 attraverso la junction. Prova del 9 live: eventi edit realistici
  attraverso l'hook vero — test_item_meta.py → impl, test_items.py → impl,
  tests/test_entities_authoring.py → spec.
- Merge develop 5f2c00f (branch feature/enf-testname-classification, --no-ff,
  push, cleanup). Regression audit consolidation invariata: 11/13 con i soli
  fallimenti preesistenti noti (B6 hooks-userlevel risorta, B8c cascata A6).
- Conseguenza operativa per le lane py: edit dei moduli entita test_item/
  test_customer ora contano come implementazione — spec-first e spec-run si
  applicano correttamente alla produzione, le spec vere stanno in tests/.

## Parte C — stato RISOLTO per le escalation (ordine utente esplicito 2026-12-28: "se è risolta deve sparire — o è risolto o non è risolto, scegli")

### census-closure

Fonti lette integralmente:
- `devin-workspace/hooks/protocol-inject.mjs:135-150` — escalationsBlock: legge
  temp/hookstate/escalations.jsonl, filtra solo finestra 48h, NESSUN concetto
  di risoluzione — l'uscita per vecchiaia è l'unico silenzio esistente
- `devin-workspace/hooks/stop-gate.mjs:204-212` — scrittura append-only
  {class, ts, session_id} + ledger.escalated[cls]=true
- `temp/hookstate/escalations.jsonl` — 10 entries reali, forma verificata;
  entries stellari/gleaming 24-25/12 già scadute dalla finestra ma presenti in audit
- `devin-workspace/hooks/enforcement-hardening.spec.mjs:378-393` — forma test D.1/D.2
censimento completo: sì

### design (minimo, audit-preserving)

Risoluzione come EVENTO append-only nello stesso log — mai cancellazione:
`{class, session_id, ts, resolved: true, evidence, actor}`. Regola injection:
una escalation è APERTA se entro 48h E non esiste risoluzione stessa
classe+sessione con ts POSTERIORE (risoluzione copre solo escalation
precedenti — una violazione nuova dopo la risoluzione torna a nagare,
corretto). CLI governata `escalation-resolve.mjs <class> <session> <evidence>`:
rifiuta se la coppia non ha escalation aperta (anti-typo, anti-risoluzione-del-nulla).
Il motore anti-loop di stop-gate NON si tocca (ordine utente immutato) —
questa wave riguarda solo visibilità/estado delle escalation, non il gate.

### Spec RED (famiglia D estesa)
- D.3 escalation aperta + risoluzione posteriore stessa coppia → injection silenziosa
- D.4 escalation + risoluzione di sessione DIVERSA → nagging presente (controllo negativo)
- D.5 risoluzione con ts ANTERIORE all'escalation → nagging presente (semantica ordinamento)
- D.6 CLI: appende entry benformata per coppia aperta; rifiuta coppia inesistente

## Escalation #3 horse-gravity (spec-run 27/12 00:03 + commit 28/12 11:19) — ENTRAMBE RISOLTE

### TIC (forensics ledger temp/hookstate/horse-gravity.json + ricevute lane)

**Anatomia spec-run**: sessione drivex multi-giorno (dal 20/12). 26/12 sera edita
drive-ux-r72.test.mjs (21:50-22:43), il turno si chiude a mezzanotte in una
catena di commit (00:00-00:02) senza aver mai eseguito la spec dopo l'ultima
modifica — violazione meccanicamente VERA al fuoco. Budget spec-run cumulativo
vita-sessione gia' a 2 → apertura invece di blocco. SCARICA FATTO: R7.2 GREEN
FINALE in-session il 27/12 — spec 24/24 verde + evidenza visiva archiviata
(ricevuta: feature-drive-file-explorer.md:2216, ledger implementazione :2189).

**Anatomia commit**: 28/12 mattina impl edits 10:10-10:11 su tre repo della
wave badge-icona (core entity-meta, dal column-constraints, fe TableCell),
turno chiuso 11:19 senza commit — vero al fuoco, stessa meccanica cumulativa.
SCARICA FATTO: wave committata il 28/12 stesso (core 33b1143/c1ee5c3,
dal 4526eb7, fe 358eaf3c/a56288aa/7d67d52f) — verifica empirica git log
per-file nei tre worktree lane + zero sporcizia residua oggi.

**Verdetto**: ENTRAMBE RISOLTE — niente cecita' del rivelatore per queste due;
il pattern e' il budget-cumulativo su sessioni lunghe (stessa anatomia strutturale
di vivacious-fish, gia' riportata — motore intoccato per ordine utente).
Risoluzioni registrate nel log audit con evidence, sparite dall'iniezione reale.

**Rumore ledger osservato (non scope, riportato)**: falsi positivi in entrambe
le direzioni — comandi `cat` e heredoc python registrati come test_run, script
di emendamento file registrati come commit. Classi coincidence-signature note,
quantificabili in wave dedicata se l'utente la ordina.

## Escalation #4 coal-estimate (spec-run 27/12 18:00) — FALSA: seconda cecita' rivelatore misurata

### TIC chiusa — census-closure

Fonti lette integralmente:
- ledger temp/hookstate/coal-estimate.json: ZERO test_runs in tutta la sessione
  (51 edits, 41 commits — sessione iam-lane attivissima), unico spec edit
  probe.spec.mjs 26/12 12:51, escalation 27/12 18:00 con budget gia' consumato
- `scripts/ory-iam-probe/probe.spec.mjs:3-5` — forma canonica: `node scripts/.../probe.spec.mjs`
  plain-script, NON node --test NON bun test NON vitest — nessuna alternativa
  della mention-regex la copre
- `probe.spec.mjs:161-163` — verdetto stampato `N/N GREEN` + exit code;
  enforcement audits stampano `name: PASS x/y` — forme eterogenee censite
- `iam-ory-replaces-casdoor.md:247` — probe.spec 15/15 GREEN misurato 26/12
  (dopo l'edit incriminato!); :1141 — batteria probe+frontier+tls verde 26/27;
  :1625-1633 — regressioni misurate e batteria riverde: la lane ESEGUIVA le spec
  in continuazione, l'escalation e' falsa in verita'
- `regular-hammer.json` (mia sessione): zero registrazioni delle MIE corse
  `node --test enforcement-hardening.spec.mjs` (decine) — node --test e' cieco
  misurato, lo usa la compliance-lane (ricevute piani compliance)
- censimento .spec.mjs plain-script nel workspace: pattern trasversale
  (iam/cs/compliance — devstack, lane-command, infra specs)
censimento completo: si

### Design riparazione (minimo, stessa architettura mention+evidence)

Mention aggiunte: `node\s+--test\b` e `(?:node|bun)\s+[^\s"';|]*\.spec\.(?:mjs|mts|ts|js)\b`
(esecuzione diretta di file classificati spec — la forma plain-script canonica).
Evidence aggiunte: `\d+\/\d+\s+GREEN` (famiglia probe iam), `^ℹ\s+pass\s+\d+`
(TAP summary node --test), `PASS\s+\d+\/\d+` (famiglia audit enforcement).
Doppio strato mantenuto: menzione E evidenza entrambe richieste — la lezione
heredoc resta. Gap residui onesti: spec con output non standard non coperte —
il perimetro copre le forme misurate in uso, non l'universo.

### Spec RED (estende famiglia B2)
- B2.8 `node scripts/ory-iam-probe/probe.spec.mjs` + output `15/15 GREEN` → registrato
- B2.9 `node --test enforcement-hardening.spec.mjs` + output `ℹ pass 25` → registrato
- B2.10 variante red: output `5/15 GREEN` (fallimenti) + success=false → registrato con success=false
- B2.11 menzione spec-file con output vuoto → NON registrato (guardia anti-rumore)

## Escalation #4 coal-estimate — RISOLTA (chiusura wave con incidente di concorrenza)

### Esito riparazione + INCIDENTE assorbimento cross-lane (ledgered per intero)

Wave eseguita con procedura standard: spec RED genuino misurato (B2.8/9/10 rossi,
B2.11 guardia verde), implementazione, bug reale scoperto dalla prova del 9
(path quotati esclusi — regression B2.12 aggiunta, RED genuino, fix), GREEN
30/30 attraverso la junction, prova del 9 live verde (esecuzione quotata reale
registrata nel ledger 18:11:20 — il primo check a zero era artefatto di misura:
il checker girava dentro lo stesso evento exec che doveva ancora completarsi).

**INCIDENTE**: mentre la wave era in volo (byte non committati nella copia di
servizio), la py-lane ha chiuso W-ALARM.3 (commit 5985662, 18:10:41 UTC) e ha
ASSORBITO INTEGRALMENTE i byte non committati — implementazione e test, verificato
byte-identici compreso il fix virgolette esistito per 22 secondi e la voce
autoriale della regressione B2.12. Esito finale corretto per costruzione:
develop completo (30 test, regex riparate), serving clone pulito, zero drift.
Lezione coordinamento: byte non committati nella copia di servizio sono
integrita'-drift visibile a tutte le lane — la lane che li trova deve segnalare,
mai assorbire silenziosamente; qui l'esito fu benigno ma la forma e' da
registrare. Nessuna danza git residua necessaria: tutto e' gia' su develop.

**Risoluzione registrata**: spec-run coal-estimate coperta nel log audit con
evidence. L'iniezione reale (verificata dopo il merge py-lane, che include il
nuovo blocco surface-alerts) resta corretta: 3 escalation aperte rimanenti.

### Coda aggiornata
- tasty-firefly push 27/12 23:33 — classe NUOVA, anatomia mai vista
- gleaming-witness commit 28/12 08:36 + push 28/12 16:43 — stessa sessione, due classi

## Escalation #5/#6/#7 — push tasty-firefly, commit+push gleaming-witness — TUTTE RISOLTE + terza riparazione mergiata

### TIC classe push — difetto strutturale misurato e riparato (develop 0e15895)

**Scoperta**: il push-check misurava `@{u}..HEAD` (delta upstream). Ma i branch
di lane creati off origin/develop ereditano upstream=origin/develop per il
default git autoSetupMerge — censimento flotta: security us-v3, compliance
fe/us-v3, cs core-cs/sdk-cs confermati. Per quelle lane @{u}..HEAD NON SI SVUOTA
MAI per l'intera vita del branch: disciplina di push perfetta non puo' scaricare
l'obbligo. Misura decisiva live: 16 commit "non pushati" in security us-v3
mentre origin/feature/security-lane == HEAD esattamente (contenimento reale: 0).

**Riparazione**: push-check ora misura la verita' di consegna — contenimento in
QUALSIASI ref remoto (`git log HEAD --not --remotes=origin`), mai l'integrazione
in develop. Effetto collaterale corretto: branch senza upstream non sono piu'
invisibili (il contenimento non ne ha bisogno). Spec B4.1/B4.2 RED genuini
(entrambe le direzioni: falso positivo riparato + vero positivo preservato),
fixture D.1 completata onestamente, suite 32/32 GREEN attraverso la junction,
merge 0e15895 su develop pushed. Edge verificato: repo senza remoti degrada a
tutto-non-consegnato (corretto), mai errore.

### Scariche fattuali misurate (contenimento reale, oggi)
- security-lane: 0 commit non consegnati in tutti i repo — tasty-firefly push RISOLTA
- compliance-lane: 0 commit non consegnati nei 4 repo — gleaming-witness push RISOLTA
- gleaming-witness commit: compliance-actions-route.ts committato il 28/12 stesso
  (86db38b), worktree puliti — RISOLTA (vero-al-fuoco transitorio, solita anatomia
  budget-cumulativo)

### STATO FINALE CODA: zero escalation aperte nell'iniezione reale.
Residuo audit-only: 4 coppie aged-out oltre la finestra 48h (gleaming-witness
spec-run 24/12, stellar-foam commit+spec-run 25-26/12, tasty-firefly spec-run
25/12) — invisibili per sempre per costruzione della finestra, risoluzione
cosmetica opzionale se l'utente la ordina.
