# ops-release-py-3.0.2 — patch release python libs: consegna fix contrattuali ai consumatori pip

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line`.
9. Non-vacuity: every prova del 9 carries evidence the problem existed BEFORE the fix.
10. Stop-gate mechanical: implementation edit without pre-existing RED spec / spec never
    executed GREEN in-session / missing commit / plan not updated — each BLOCKS closure.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| governed-release-automation.md DESIGN (ratificato) | invariante tag X.Y.Z: sentinel version == tag, enforcement fisico nei githooks pre-push di ogni repo; la chain e' orchestration convenience — l'enforcement NON vive nella chain | il percorso manuale chain-driven resta governato per costruzione: nessuna sequenza puo' pushare un tag drifted |
| primebrick-v3-sdk/tools/release-chain.ts:57-63 | i repo python stanno nella chain DOPO le lib TS, ordine interno core-py → dal-py → sdk-py; la chain legge il layout fisico machine (`WORKSPACE = resolve(TOOL_DIR,"..","..")`) | esecuzione nei checkout macchina D:/git/primebrick/primebrick-v3-*-py — puliti, su develop, mai territorio di lane terze |
| release-chain.ts:244-252 | drift guard: si attiva SOLO se nella run ci sono lib TS reference (core/dal/sdk/ui); "Python/rs/cs releases are NEVER blocked — the train must never obstruct the alignment itself" | run py-scoped legittima e prevista dal design ratificato W-ALARM.3 — il meccanismo --repos e' la forma di scoping |
| release-chain.ts:368-430 | loop per-repo: checkout develop → ff-pull → release/X.Y.Z → version-sync → VERIFY versione disco → commit bump → build (py: governance spec + compileall) → finish governato → verifica tag su origin + main aligned + back-merge | la sequenza esatta che la wave esegue, mai inventata |
| release-chain.ts:162-175 | buildRepo python: `python specs/check_governance.py` + `python -m compileall -q src` su host — la verifica release python e' il contratto documentato del repo (AGENTS.md), mai CI | precondizione: python host presente e governance stdlib-only — verificato in TIC |
| py-release-loop.spec.mjs (us-v3/scripts, W-REL.1) | executable definition del loop release python: version-sync per repo, gitflow sentinel pyproject auto-detection, workflow tag-trigger OIDC publish ×3, release-chain ordine dipendenze, metadata PyPI production-grade | la spec machinery esiste gia' e copre il loop — la wave la esegue come regression pre-flight |
| DECISIONS cross-lane rs (2026-12-30, RS-W64) | "dopo il fix del port serve re-misura + ripubblicazione cella + patch release secondo il vostro governo" — handoff esplicito: la patch release py e' attesa | la wave e' la risposta documentata al handoff — direzione ratificata, non inventata |
| DECISIONS release python (2026-12-28) | pip pubblico obbligatorio, postura produzione sempre, 3.0.x allineato al train | il perimetro blast = i tre repo py; mai la chain piena TS (us-v3 ha 334 commit unreleased di lane terze — la release trasversale e' cerimonia user-directed, non questa wave) |
| censimento unreleased (TIC sessione) | core-py: ed25519 signature primitive + docs; dal-py: solo docs; sdk-py: machine: grammar + org/team serialization (BUG PRODUZIONE TEAM_*) + config tri-state + entity cta merge + export tombstone P8 | contenuto della 3.0.2 — ogni fix gia' misurato verde al tribunale in develop |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-31 | git log 3.0.1..develop ×3 repo | CENSUS | core-py 4 commit (ed25519+3 docs), dal-py 3 commit (docs), sdk-py 6+ commit (4 fix contrattuali+docs) | release scope confermato |
| 2026-12-31 | stato checkout macchina py | CENSUS | core-py develop pulito behind 2, dal-py pulito behind 0, sdk-py pulito behind 8 — zero dirty, zero branch aperti | ff-pull + chain |
| 2026-12-31 | blast radius chain piena | CENSUS STOP | TS: sdk 81, us 334, fe 32, dal 18, core 8, ui 5 commit unreleased — la chain piena e' release trasversale = cerimonia utente, MAI questa wave | scoping --repos ai tre py |

## Status: 🟠 WIP — Plan date: 2026-12-31

## Scope della wave (dichiarato, mai creep)
1. spec RED end-user: pip-probe 3.0.2 in container pulito (fallisce ora — 3.0.2 non esiste su PyPI)
2. esecuzione release chain-driven scoped ai tre repo py (core-py → dal-py → sdk-py → 3.0.2)
3. verifica publish CI PyPI (tag-trigger OIDC, il canale gia' provato da 3.0.1)
4. spec GREEN end-user in sessione: pip install primebrick-{core,dal,sdk}==3.0.2 da PyPI pubblico
   in container pulito + assert comportamenti fixati (ed25519 sign/verify, tri-state None,
   tombstone 5-chiavi, machine: grammar, org/team serialization)
5. ledger + commit + report utente

FUORI SCOPO (dichiarato): bump pin produzione boilerplate/base-image 3.0.1→3.0.2 (wave separata
con verifica pipeline UAT — il pin vive in us-v3/py-boilerplate e machinery deploy); chain
trasversale TS; wave-4 certification challenge-response.

## TOC — esecuzione (trascrizione, zero analisi)

| # | step | stato |
|---|---|---|
| 1 | spec RED end-user pip-probe — RED misurato non-vacuo: `ERROR: No matching distribution found for primebrick-core==3.0.2` (la release non esiste su PyPI pubblico) | ✅ RED corretto |
| 2 | preflight chain: host python 3.14.11 + governance GREEN host; orfano dal-py `feature/platfix-audit-actor-subquery` verificato indipendentemente fully-merged (tip 5b6e648 contenuto in develop — detrito puro) e chiuso governato; dry-run pulito: piano esatto core-py/dal-py/sdk-py 3.0.1→3.0.2 | ✅ preflight |
| 3 | esecuzione chain --yes scoped — in corso | 🟠 |
| 4 | verifica CI publish PyPI ×3 | ⬜ |
| 5 | spec GREEN end-user in sessione (pip probe container pulito) | ⬜ |
| 6 | commit spec machinery in us-v3 lane + finish governato + ledger finale | ⬜ |

## ANOMALIA R9 — il treno 3.0.2 pubblicato è ROTTO end-user (misurato, in riparazione)

**Misura live**: core/dal/sdk 3.0.2 tutti su PyPI, MA `pip install primebrick-core==3.0.2 primebrick-dal==3.0.2` → ResolutionImpossible: `primebrick-dal 3.0.2 depends on primebrick-core==3.0.1`. Idem sdk 3.0.2 (pin core==3.0.1 + dal==3.0.1).

**Radice (ricevute)**: i pin incrociati inter-pacchetto sono testo statico in pyproject.toml — `primebrick-v3-dal-py/pyproject.toml` dependencies `primebrick-core==3.0.1`, `primebrick-v3-sdk-py/pyproject.toml` dependencies `primebrick-core==3.0.1`/`primebrick-dal==3.0.1`. `scripts/version-sync.mjs` riscrive SOLO la versione propria (sorgente letto: sentinel regex su `^version`), mai i pin family. `release-chain.ts` non ha logica inter-pin (gap di design mai implementato — verificato grep integrale). PyPI immutabile: 3.0.2 non sovrascrivibile. Effetto end-user: install esplicita del treno = errore risolutore; install semplice `primebrick-sdk` = treno MISCHIATO silenzioso (sdk 3.0.2 + core/dal 3.0.1). Il peccato originale: i pin non furono mai bumpati nemmeno al treno 3.0.1 (erano ==3.0.0 dentro i 3.0.1) — la spec end-user pip-probe ha fatto esattamente il suo lavoro: RED non-vacuo sulla ragione vera.

**Riparazione in wave (direzione forzata da dottrina ratificata — pin esatti obbligatori + treno installabile)**: (1) version-sync.mjs esteso in tutti e tre i repo: riscrive i pin `primebrick-core==`/`primebrick-dal==` alla versione del treno in rilascio; (2) merge develop per repo; (3) treno 3.0.3 rieseguito colla machinery riparata — i pin si auto-bumpano sui branch release; (4) spec end-user parametrizzata a 3.0.3 → GREEN. 3.0.2 resta pubblico rotto-resolution — documentato, mai yank (non è un incidente di sicurezza, e 3.0.3 lo supera in ore).

| # | step | stato |
|---|---|---|
| R1 | version-sync inter-pin extension ×3 repo + merge develop | 🟠 |
| R2 | treno 3.0.3 con machinery riparata | ⬜ |
| R3 | spec end-user GREEN 3.0.3 in container pulito | ⬜ |
| R4 | ledger finale + cross-lane note (orfano rs hungry_swirles spento, gap chain segnalato al proprietario) | ⬜ |

### R1 dettaglio esecutivo — tre difetti riparati nella stessa wave

1. **version-sync inter-pin** (causa radice del treno rotto): `applyTrainVersion` pura esportata + spec comportamentale `scripts/version-sync.spec.mjs` 6/6 GREEN in tutti e tre i repo — pin family `primebrick-(core|dal|sdk)==X` riscritti alla versione treno, mai pin terze parti, idempotente. Riparato anche il bug early-exit: la vecchia logica usciva "nothing to do" se la versione propria era già corretta anche con pin stale.
2. **estrazione silent-partial** (difetto latente scoperto in wave): `extract_api_docs.py` in tutti e tre i repo portava `except Exception: continue` — i moduli non importabili SPARIVANO in silenzio dall'artefatto. Misurato: estrazione dal senza sibling core = 103 simboli/24 moduli vs 207/34 con geometria completa — l'artefatto committato nel 3.0.2 era parziale. Ora fail-closed: la prova negativa nomina i 10 moduli esatti che prima sparivano (authoring/entity_events/executor/repository/…). Prova positiva verde.
3. **geometria estrazione release**: la procedura chain-mirror corretta esige full-sibling PYTHONPATH (`/ws/core/src:/ws/dal/src:/ws/sdk/src`) per QUALUNQUE estrazione — documentato nel messaggio di errore stesso del fail-closed.

Nota host-3.14 (già ledgered, rilevante qui): l'estrazione su host python 3.14 produce ForwardRef-drift falso — la verifica governance DEVE correre in container 3.13 (dottrina os-dependent confermata da seconda misura indipendente).

### R2 — treno 3.0.3 eseguito con machinery riparata

- tooling fix (inter-pin + fail-closed extraction + spec 6/6) merged in develop ×3 con finish governati.
- treno 3.0.3: version-sync ha auto-allineato i pin family (`primebrick-core==3.0.3` in dal, `core+dal==3.0.3` in sdk — prova visibile della riparazione); estrazioni byte-stabili nella geometria full-sibling corretta (core 55/11, dal 207/34, sdk 223/48); governance+compileall verdi in container 3.13 per tutti e tre; finish governati; tag 3.0.3 su origin ×3; CI Release 3.0.3 success ×3.
- nota verifica: 4 errori unittest dal (fle_read/write_path, schema_ddl_dx) sono connessioni live-db `127.0.0.1:5432` inesistente nella geometria effimera — ambientali per costruzione (setUpClass connection-refused, mai raggiunto codice sotto test; zero src/tests toccati nella wave — prova byte `git diff --stat`). Debito lane: i test live-db di dal-py non hanno geometria d'invocazione documentata — da censire come igiene lane futura, non blocco release.
- PyPI: pubblicazione propagata in modo disuniforme sugli edge CDN — core visibile subito, dal in ritardo. Spec end-user in attesa di propagazione completa.

## CHIUSURA — wave completata verde end-user

| # | step | stato |
|---|---|---|
| R1 | version-sync inter-pin ×3 + fail-closed extraction ×3 + docs dal rigenerate — merged develop, finish governati | ✅ |
| R2 | treno 3.0.3 con machinery riparata — tag ×3 su origin, CI Release success ×3 | ✅ |
| R3 | spec end-user GREEN in container pulito: 6/6 PASS su artifact PyPI pubblico (eseguita in sessione, due run) | ✅ |
| R4 | DECISIONS cross-lane ×3 in develop workspace (treno 3.0.3 + gap chain + orfano rs); spec machinery `scripts/py-release-verify.spec.mjs` finita in us-v3 develop (merge d1f2217) | ✅ |

Note di chiusura oneste: (1) il treno 3.0.2 resta pubblico rotto-resolution — superato da 3.0.3, mai yank per dottrina; (2) la spec end-user ha catturato il conflitto inter-pin al PRIMO run — esattamente il lavoro per cui esiste; durante la calibrazione finale due bug di costruzione della sonda stessa corretti (aspettativa versione hardcoded, chiamata apikey con header sbagliato — l'implementazione legge `authorization: apikey <key>` correttamente); (3) 4 test live-db di dal-py rossi in geometria effimera per connection-refused — ambientali preesistenti, debito lane documentato non bloccante.
