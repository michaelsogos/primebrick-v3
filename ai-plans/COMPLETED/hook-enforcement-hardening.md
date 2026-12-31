# Hook enforcement hardening — strati B/C/D: perimetro polyglot, backstop filesystem, integrità hook, escalation visibility

> **🟢 DONE WITH DRIFT — archived 2026-12-29** (archival census diretto dall'utente).
> Wave completa: spec 14/14 GREEN, regressione 8/8, prova del 9 live. Drift re-homed:
> strato A (CI server-side anti-elusion, decisione aperta) → `census-open-debts.md`
> tabella decisioni-utente pendenti 🔴. Tutto il resto è chiuso o coperto:
> l'anomalia territoriale (:128-135) è risolta da `enforcement-home-migration.md` EH-1/EH-2.

> Lane: trasversale, esecuzione py-lane su direttiva utente esplicita 2026-12-24:
> "procedi tranne A si può?" — gli strati B/C/D della proposta anti-elusione,
> escluso lo strato A (CI server-side) che resta decisione aperta.
> Coordinamento lane: nota in DECISIONS.md alla chiusura — il macchinario è
> condiviso da TUTTE le lane, ogni modifica è tracciata pubblicamente.

## Doc receipts (misurate in sessione, file:linea)

| doc:line | cosa dice | come si applica |
|---|---|---|
| .devin/hooks/session-ledger.mjs:44 | impl regex = solo `\.(ts\|svelte\|js\|mts\|mjs)$` — py/rs/cs invisibili al gate | B1: estendere classificazione |
| .devin/hooks/session-ledger.mjs:82-83 | test detection = playwright/vitest/bun soltanto — pytest/cargo/dotnet invisibili | B2: estendere detection test runs |
| .devin/hooks/doc-first-gate.mjs:11 | auto-dichiarato: "exec-driven file writes (python/heredoc) — same blind spot" | B3: backstop filesystem allo Stop |
| .devin/hooks/stop-gate.mjs:7-20 | invarianti DURO: spec-first/spec-run/commit/plan-ledger su ledger di sessione | B3 alimenta la stessa logica |
| .devin/hooks/stop-gate.mjs:85-93 | anti-loop: dopo 2 blocchi/classe il gate si apre, violazione solo su stderr | D: escalation visibile persistente |
| .devin/hooks/protocol-inject.mjs:60-93 | iniezione protocollo + DECISIONS + SELF-RULES ogni turno — canale di visibilità persistente | D: superficie di nagging escalation; C: superficie warning integrità |
| .devin/hooks.v1.json | registrazione: UserPromptSubmit/PostCompaction/PreToolUse(edit,write,notebook)/PostToolUse(+exec)/Stop — timeout 5s per hook | vincolo budget: backstop ≤3s |
| ops-release-2026-12-23.md:150-152 | root cause debito 260: checker vivo + dev non builda mai; RECOMMENDATION CI develop | strato A — ESCLUSO per direttiva, resta aperto |
| workspace AGENTS.md (radice) | divieto modifiche .devin/ senza approvazione esplicita utente | approvazione = "procedi" verbatim 2026-12-24 |
| misura TIC 2026-12-24 | git status per repo ~150-215ms sequenziale; 25 repo radice + 39 worktree lane = 64 totali; radice NON è un repo git | backstop parallelo + scoped ai repo toccati dalla sessione; manifest integrità vive nel workspace repo (versionato) |

## Fatti di minaccia misurati (perché il disegno è questo)

1. Le lane scrivono via exec (heredoc/python/sed) e dentro container: invisibili
   ai tool-edit hooks PER COSTRUZIONE — dottrina docker e perimetro hook oggi incompatibili.
2. La classificazione impl copre solo TS: le lane py/rs/cs sono fuori perimetro.
3. L'anti-loop apre dopo 2 blocchi e la violazione muore su stderr (l'utente non la vede).
4. Gli hook sono file .mjs scrivibili dagli agenti stessi, radice non-git: tampering silenzioso possibile.
5. Threat model realistico: non malizia ma degradazione di processo — il backstop
   deve coprire i cammini realistici di degradazione, non la crittoanalisi.
   Residuo poroso onesto: exec che scrive in un repo mai menzionato in nessun
   comando né edit della sessione — chiuso solo dallo strato A (CI), ledgered.

## Scope (strati ratificati dall'utente — B/C/D, escluso A)

- **B1** — classificazione polyglot: impl += .py/.rs/.cs; spec += /tests/, test_*.py, *_test.py, *Tests.cs (spec matcha PRIMA di impl)
- **B2** — test-run detection: pytest (`\d+ passed` in output), cargo test (`test result: ok. N passed`), dotnet test (`Passed!`/`Failed:`)
- **B3** — backstop filesystem allo Stop: repo toccati (da edit paths + path nei comandi exec + workdir) scansionati in parallelo con git status --porcelain; file impl/spec/plan con mtime ≥ T0 sessione alimentano la stessa logica violazioni con flag backstop; commit augmentation via git log --since; budget hard-cap 3s, degradazione solo-additiva (mai assolve, mai blocca per errore di misura)
- **C** — integrità hook: manifest sha256 di hooks/*.mjs + hooks.v1.json, versionato in primebrick-workspace (hook-integrity.json); verifica in protocol-inject (warning persistente iniettato) + classe violazione hook-integrity nello stop-gate; il manifest stesso deve essere pulito in git (catena tamper-evident: chi tocca enforcement lascia commit pubblico)
- **D** — escalation visibility: quando l'anti-loop apre (entrambi i gate), l'evento va in ledger.escalations + log append-only temp/hookstate/escalations.jsonl; protocol-inject inietta il nagging ad ogni turno finché la sessione vive; il report finale DEVE riportarla (testo del nagging lo impone)

## Spec end-user (RED prima — eseguita contro gli hook REALI come subprocess)

L'end-user è l'operatore (Micha) che osserva l'enforcement scattare. La spec
`enforcement-hardening.spec.mjs` esegue gli hook veri come subprocessi con
payload stdin esatti contro sandbox fixture (repo git veri in tmp):

1. edit impl python (.py in src/) senza ledger → doc-first BLOCK (oggi passa — RED)
2. tests/test_x.py classificato spec, mai impl (niente falso blocco sulle spec)
3. edit impl rust (.rs) e csharp (.cs) → BLOCK
4. `docker exec … pytest` con output `=== 113 passed` → test_run registrato
5. `cargo test` + `dotnet test` output shapes → test_run registrato
6. Stop con ledger vuoto ma file impl dirty (mtime nella finestra) in fixture repo menzionato in un comando exec → BLOCK spec-first (oggi passa — RED)
7. come 6 ma mtime precedente a T0 sessione → PASS (niente falsi positivi su sporcizia preesistente)
8. impl dirty + commit nel git log della fixture dopo T0 → la ragione NON contiene "committa" (commit augmentation) ma resta il blocco spec-first
9. integrità: hook file tamperato → protocol-inject emette warning drift + stop-gate BLOCK hook-integrity
10. manifest integro e hook intonsi → nessuna violazione integrity
11. anti-loop: terza violazione stessa classe → gate apre MA escalation registrata nel log append-only
12. escalation aperta → protocol-inject la porta nel contesto iniettato (nagging)

Non-vacuità: i punti 1/3/4/5/6 falliscono contro gli hook attuali per costruzione
(le capacità non esistono) — RED genuino misurato prima dell'implementazione.

## Prova del 9 (end-user, stack reale)

Composizione bit-per-bit della produzione: gli hook .mjs reali in .devin/hooks
eseguiti come subprocess node con gli stessi payload che il harness emette —
contro fixture git reali. Più: verifica live che gli hook di QUESTA macchina
risultano integri nel manifest generato, e che il registro hooks.v1.json è
inalterato (nessuna riconfigurazione necessaria — la wave è solo dentro gli hook).

## Ledger

### TIC — 2026-12-24 (pre-implementazione)

- meccanica attuale censita integralmente (5 file, 514 righe) — vedi receipts
- timing git-scan misurato: 150-215ms/repo sequenziale; parallelo Promise.all
  rientra nel budget 5s con scoping per-sessione
- ledger reali presenti (10 sessioni) — macchinario vivo dal 23
- DECISIONS.md injection legge il checkout principale del workspace (oggi rs-lane)

## Ledger esecuzione — 2026-12-24

### RED misurato (pre-implementazione): 10/13 fallimenti genuini
- B1.1/B1.3 (polyglot impl invisibile), B2.1/B2.2/B2.3 (pytest/cargo/dotnet +
  repo_mentions inesistenti), B3.1/B3.3 (backstop inesistente), C.1 (integrity
  inesistente), D.1 (escalation inesistente) — fallimenti per ASSENZA reale
  delle capacità, mai per difetto di sonda. I 3 pass erano vacui-corretti.

### Implementazione (4 hook, nessuna modifica a hooks.v1.json — la wave è interna)
- session-ledger.mjs: classificazione polyglot (spec BEFORE impl: /tests/,
  test_*.py, *_test.py, *Tests.cs; impl += .py/.rs/.cs), detection pytest/cargo/
  dotnet, repo_mentions extraction filesystem-verified, campo created (T0)
- stop-gate.mjs: backstop filesystem (git porcelain parallelo cap 10 repo /
  2s per repo, mtime ≥ T0, additive-only), commit augmentation via git log
  --since, hook-integrity git-as-truth (porcelain su devin-workspace/hooks +
  hooks.v1.json), escalation recording pre-apertura, shell-note nel reason
- doc-first-gate.mjs: classificazione polyglot speculare + escalation su
  apertura anti-loop (dedupe per sessione)
- protocol-inject.mjs: blocchi iniettati escalation (finestra 48h) e hook
  integrity drift — nagging persistente con obbligo di report all'utente

### Incidenti di wave (onesti)
1. NUL byte mangiato nella scrittura del parsing porcelain -z — split("")
   invece di split("\0"); rilevato dal fallimento spec, riparato a forma escaped
2. blocco violazioni legacy duplicato sopravvissuto alla ristrutturazione —
   ReferenceError commitsAfter is not defined in produzione probe; rimosso
3. fixture D.1 difettosa: budget non esaurito sulle altre classi bloccava
   legittimamente — la spec mentiva, non l'implementazione; fixture corretta
4. scoperta anti-wholesale-staging: esiste un gate exec contro `git add -A`
   attivo e operante — censimento hook iniziale incompleto (hooks.v1.json
   riguarda solo il quintetto protocollo; altri gate vivono altrove)

### GREEN eseguito in sessione
- enforcement-hardening.spec.mjs: 14/14 PASS
- regressione doc-first-gate.spec.mjs: 8/8 PASS (perimetro TS intatto)

### Prova del 9 live (macchina reale, non sandbox)
1. drift REALE in corso (edit di questa wave non ancora committati) rilevato
   da protocol-inject E stop-gate con nomi file esatti — PASS
2. scrittura cieca python nella lane reale (probe in dal-py src/, zero eventi
   ledger) bloccata spec-first con shell-note esplicita — PASS; probe rimosso,
   worktree verificato pulito
3. ciclo completo post-commit: integrità silenziosa — da misurare dopo commit

### Anomalia territoriale DICHIARATA (non nascosta)
I byte live dell'enforcement esistono solo nel checkout macchina del workspace
repo (junction .devin → devin-workspace). Il checkout è su feature/rs-lane con
lavoro rs-lane in corso nel tree. Il commit di questa wave avviene lì per
necessità fisica (direttiva utente esplicita "procedi"), con staging a path
espliciti dei SOLI file hook — mai il lavoro rs-lane. Proposta strutturale in
DECISIONS.md: i byte transversali dovrebbero vivere su develop e il checkout
macchina andrebbe riposizionato — decisione non mia, coordinamento per iscritto.
