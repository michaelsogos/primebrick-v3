# enforcement-home-migration — casa neutrale per i byte dell'enforcement

> **🟢 DONE WITH DRIFT — archived 2026-12-29** (archival census diretto dall'utente).
> EH-1 GREEN 9/9 + EH-2 GREEN 13/13, prova del 9 live 3/3. Drift re-homed:
> calibrazione heredoc-aware del git-guard → `tech-debt-register.md` item 12.
> Coperto altrove: EH-2c (ripristino checkout macchina) vive nella standing note di
> DECISIONS.md con condizione di chiusura ratificata — iniettata a ogni turno, mai persa.

**Wave**: EH-1 — direttiva utente 2026-12-24 (scelta "2" in chat): spostare gli
script di controllo fuori dal branch della lane rust, in un posto neutro
condiviso. Esecuzione py-lane, perimetro transversale.

## DOC RECEIPTS (letti questa sessione, verbatim verificabili)

1. `devin-workspace/hooks/stop-gate.mjs:113-141` — hookIntegrity è
   junction-following per costruzione: `realpathSync(root/.devin)` → se finisce
   in `devin-workspace` il repo è il parent, qualunque esso sia. La migrazione
   NON richiede modifiche al controllo di integrità — compatibile per design.
2. `devin-workspace/hooks/session-ledger.mjs:15-16` — root =
   `DEVIN_PROJECT_DIR` (radice workspace), stateDir = `root/temp/hookstate` —
   lo stato vivo delle sessioni sta FUORI da qualsiasi checkout git: la
   migrazione non lo tocca per costruzione.
3. `devin-workspace/hooks/protocol-inject.mjs:60,75` — l'iniezione legge
   `DECISIONS.md` e `SELF-RULES.md` da `root/primebrick-workspace/ai-plans/`
   (il checkout macchina). ACCOPPIAMENTO residuo: il checkout macchina resta
   portante per il contesto iniettato — fuori scope di questa wave, segnalato.
4. `devin-workspace/hooks.v1.json:1-42` — gli hook sono invocati come
   `node "$DEVIN_PROJECT_DIR/.devin/hooks/<name>.mjs"` — tutto il consumo
   avviene attraverso la junction, mai per path assoluto del checkout.
5. `.gitignore:11,14` — `temp/` e `devin-workspace/config.local.json` sono
   gitignored: la config macchina-locale è untracked e va copiata byte-exact
   nella nuova copia di servizio.
6. `ai-plans/DECISIONS.md:94-102` (branch py-lane) — la proposta scritta che
   l'utente ha approvato: casa su develop per i byte transversali.
7. `ai-plans/arch-polyglot-rust-microservices.md:1719` — "restauro main
   checkout a develop pulito resta decisione utente (suo territorio)": il
   checkout macchina è territorio utente, la rs-lane stessa non lo tocca.
8. `ai-plans/arch-polyglot-python-microservices.md:5394` — `ws-share-wt` è la
   sede SANCTIONED dell'install pnpm unificato, occupata e sporca di lavoro
   altrui: NON è una casa neutrale candidata.
9. `ai-plans/arch-compliance-center-document-generation.md:368` — il discovery
   del workspace root fallisce già con "ambiguous workspace roots" per i
   pnpm-workspace.yaml dei worktree: la copia di servizio NON deve aggiungere
   un altro pnpm-workspace.yaml alla topologia → sparse checkout.
10. Root `AGENTS.md` — "AI agents MUST NOT create or modify files in workspace
    governance locations (.devin/) — write only after explicit user approval":
    l'approvazione esplicita è la direttiva utente "2" del 2026-12-24 in chat.

## CENSIMENTO CHIUSO (misure questa sessione)

- `origin/develop` NON contiene affatto `devin-workspace/` — tutto il
  machinario trasversale (hooks 4+2 spec, skills lucide-icons-watch+make-docs,
  rules/sse-standard, wiki.json: 11 file, +1576 righe) vive SOLO su
  `feature/rs-lane`. Su develop esiste invece la VECCHIA generazione
  `hooks/{protocol-inject,session-ledger,stop-gate}.mjs` alla radice —
  predecessori morti, fuori scope, segnalati per cleanup futuro.
- Checkout macchina `primebrick-workspace` su `feature/rs-lane` (tip 820abf8),
  sporco solo di `ai-plans/arch-compliance-center-document-generation.md` e
  `pnpm-lock.yaml` (lavoro altrui in corso) — `devin-workspace/` pulito.
- develop è già checked out in `ws-share-wt` → impossibile un secondo worktree
  su develop nello stesso repo (vincolo git); un clone ha namespace refs
  indipendente → vincolo aggirato per costruzione.
- Junction `.devin` → `primebrick-workspace/devin-workspace` (verificato con
  fsutil/dir). Creazione junction testata in temp: funziona SENZA admin.
- Remote workspace repo: `https://github.com/michaelsogos/primebrick-v3.git`.
- `.devin.bak` alla radice — relitto pre-sistemata, non toccato.

## DESIGN RATIFICATO

1. **Casa canonica**: `devin-workspace/` byte-exact da `feature/rs-lane` tip
   (820abf8) mergiato su `develop` — branch `platform/devin-home` off develop,
   merge --no-ff, push, branch chiuso (semantica gitflow finish).
2. **Copia di servizio**: clone SPARSE a `D:\git\primebrick\_platform\workspace-develop`
   con cone = solo `devin-workspace/`, su develop. Sparse ⇒ zero
   pnpm-workspace.yaml nel working tree ⇒ zero aggravio del problema
   ambiguous-roots (receipt 9). Clone ⇒ namespace indipendente dal repo del
   checkout macchina. La junction `.devin` viene ripuntata a
   `_platform/workspace-develop/devin-workspace`.
3. **config.local.json** copiata byte-exact nella copia di servizio
   (untracked in entrambi, receipt 5).
4. **Zero scritture nel checkout macchina**: estrazione byte da object store
   git (`git checkout feature/rs-lane -- devin-workspace` dentro il clone,
   mai toccando il working tree altrui). Sporcizia rs-lane intatta — misura
   hash prima/dopo nella spec.
5. **Dottrina emendamenti** (da coordinamento scritto in DECISIONS.md): le
   modifiche all'enforcement nascono su branch off develop, mergiano subito,
   la copia di servizio si aggiorna con `git pull`. Mai edit su branch lane.

## FUORI SCOPE — segnalati, mai toccati

- Vecchia generazione `hooks/` alla radice di develop (dead duplication).
- `protocol-inject` legge DECISIONS/SELF-RULES dal checkout macchina (receipt
  3): il checkout macchina resta portante per il contesto — neutralizzare
  anche quello richiede una decisione sul canone di DECISIONS.md, non della
  py-lane singola.
- Sporcizia e ruolo di `ws-share-wt` (sede pnpm sanctioned, lavoro altrui).

## SPEC END-USER

`devin-workspace/hooks/enforcement-home.spec.mjs` — audit eseguibile
permanente. Asserts:
- A1: `origin/develop` contiene `devin-workspace/hooks/stop-gate.mjs`
  (RED ora: assente per costruzione)
- A2: la junction `.devin` risolve in `_platform/workspace-develop`, NON nel
  checkout macchina (RED ora: punta al checkout macchina)
- A3: il serving copy è un git repo pulito sui file hook (drift-free alla
  nascita) e il suo HEAD contiene devin-workspace
- A4: entrambe le suite hook verdi eseguite ATTRAVERSO la junction
  (14/14 hardening + 8/8 doc-first)
- A5: integrità live drift=null (stop-gate probe sul sistema reale)
- A6: preservazione territoriale — checkout macchina: branch invariato,
  hash byte-exact dei file sporchi identici pre/post (baseline catturata al
  RED), zero modifiche ai tempi di accesso degli hook rs-lane
- A7: `config.local.json` byte-identico tra vecchia e nuova copia di servizio
- A8: `hooks.v1.json` raggiungibile e parsabile attraverso la junction

## PROVA DEL 9 (end-user, stack reale)

- La sessione STESSA è la prova: al turno successivo alla migrazione
  protocol-inject spara attraverso la NUOVA junction (evidenza: realpath del
  processo eseguito) — l'enforcement dimostra sé stesso in produzione.
- Invocazione live di stop-gate e protocol-inject via junction post-migrazione
  con evidenza del path fisico risolto.
- Verifica finale che rs-lane non ha perso un byte (hash comparati).

| data | task | stato | note |
|---|---|---|---|
| 2026-12-24 | EH-1 TIC chiuso: censimento completo, junction-cap testata, accoppiamenti misurati | completato | ricevute sopra; ws-share-wt escluso (occupato); sparse-clone design per receipt 9 |
| 2026-12-24 | EH-1 spec RED + implementazione migrazione | completato — GREEN 9/9, prova del 9 3/3 | RED genuino 5/9 (A1/A2/A3/A7 assenti per costruzione + A6 baseline-capture by design); regressioni A4/A5/A8 verdi già al RED. Implementazione: clone sparse non-cone `/devin-workspace/**`+`/.gitignore` a `_platform/workspace-develop`, estrazione byte-exact da origin/feature/rs-lane (diff vuoto verificato), commit 65d5eca su platform/devin-home, merge --no-ff 26dc78e su develop pushato. INCIDENTI di wave (tutti nella misura/costruzione, mai nel risultato): (1) sparse non-cone pattern `/devin-workspace/` copre la dir non i contenuti → corretto in `/devin-workspace/**`; (2) MSYS path conversion mangia `/.gitignore` → `C:/Program Files/Git/.gitignore` — stessa trappola ledgered cs-lane per docker, cura MSYS_NO_PATHCONV; (3) la regola ignore config.local.json viveva solo su feature/rs-lane — parte della modernizzazione trasversale, estratta byte-exact in emendamento platform/eh1-completion (merge cc3ccbf); (4) A6 racy per costruzione su checkout lavorato attivamente da lane straniera (rs-lane ha committato RS-W29 mid-migration, verificato 6140606) — invariante corretta a branch-stability+repo-health+nessuna-perdita-inspiegata, evoluzione straniera riportata informational. Emendamento eseguito seguendo la dottrina che la wave stessa stabilisce: branch off develop → merge → push — primo dogfooding. Junction ripuntata con finestra sub-secondo (rmdir+mklink /J in catena singola). GREEN 9/9 misurato in sessione. PROVA DEL 9 3/3 sul sistema reale: realpath junction → `_platform/workspace-develop`; ledger di TRE sessioni live scritti nel minuto corrente (hook in produzione attraverso la nuova casa); iniezione live completa 22214 chars, DECISIONI presente, drift assente. Pushato develop cc3ccbf. |
| 2026-12-24 | EH-1 coordinamento scritto + chiusura | completato | nota DECISIONS.md con dottrina emendamenti + 3 residui aperti (protocol-inject accoppiamento, vecchia generazione root hooks, checkout macchina) — ledger pushato d2e3b42 |

---

## EH-2 — chiusura integrale dei tre residui (direttiva utente "non si lascia indietro niente", 2026-12-24)

### DOC RECEIPTS EH-2 (letti questa sessione)

1. `%APPDATA%/devin/hooks/primebrick-git-guard.mjs:1-30` — guardia staging:
   blocca staging wholesale (add di punto/asterisco/tutto/directory/-u) e
   commit -a su ogni segmento shell. Capacità UNICA del sistema user-level,
   assente nel workspace. Falso positivo misurato in sessione: il regex
   scansiona il testo dei comandi e colpisce anche stringhe dentro heredoc
   che CITANO comandi git — limite da ledger, non bloccante.
2. `%APPDATA%/devin/hooks/primebrick-stop-gate.mjs:1-15` — lo stop-gate
   user-level verifica ANCHE i commit non pushati (push-check con correlazione
   per-file anti-rumore cross-lane, commit 7df2ca1). Il workspace stop-gate
   NON ha push-check — capacità unica da portare.
3. `%APPDATA%/devin/hooks/primebrick-prompt-context.mjs:19-27` — il testo
   "PROTOCOLLO OPERATIVO" che vediamo ogni turno viene dal sistema user-level,
   più la lista piani-caldi-24h. Il workspace protocol-inject inietta
   DECISIONS/SELF-RULES/escalation/drift — contenuti COMPLEMENTARI, non duplicati.
4. `git log` lineage: hooks-userlevel (originale) → hooks/ radice
   (generazione intermedia, fix async-stdin/evidence-classification) →
   devin-workspace/hooks (corrente, commit ecff02a "live path is a junction").
5. Misura live: journal user-level scritti al minuto corrente per le stesse
   sessioni del ledger workspace — I DUE SISTEMI SPARANO IN PARALLELO oggi.
   Le copie installate in APPDATA sono DIVERGENTI dai byte versionati su
   develop = enforcement live non versionato (violazione di governance).
6. `ai-plans/` esiste su develop (template, COMPLETED) ma DECISIONS.md e
   SELF-RULES.md vi sono ASSENTI — esistono solo su feature/rs-lane
   (127/81 righe). L'iniezione legge il checkout macchina per questo.
7. SELF-RULES.md (rs-lane tip) — R1-Rn disciplina agente "ratificate dal
   dolore" 2026-12-23: contenuto transversale per costruzione.
8. `hooks/` radice su develop: predecessori immediati della generazione
   corrente (stessa famiglia, fix inclusi in devin-workspace) — morti veri.
   hooks-userlevel su develop: sorgente versionata STANTIA del sistema
   user-level live — non morta finché il sistema user-level è attivo.

### FATTI TIC STRUTTURALI

- Lane straniere attive misurate al minuto corrente (hookstate+journal):
  l'evizione del checkout macchina con lane vive è impossibile senza danno —
  il punto 3 richiede lane ferme (decisione utente) o auto-migrazione coordinata.
- Sparse clone della copia di servizio già operativo per gli emendamenti
  (dottrina EH-1): tutti gli edit enforcement avvengono lì.

### DESIGN EH-2 RATIFICATO

**EH-2a — canone neutrale DECISIONS/SELF-RULES** (residuo 1): i due file
vengono ospitati in `devin-workspace/` su develop (casa della governance
trasversale — stesso perimetro degli hook, sparse cone già coperto, serviti
via junction). protocol-inject li legge self-relative al proprio file —
zero accoppiamento al checkout macchina. Contenuto iniziale = byte-exact
dell'iniettato oggi (zero regressione comportamentale) + note transversali
py-lane. Dottrina: le ratifiche transversali si promuovono qui via
emendamento governed; le note lane restano in ai-plans per-branch (flusso
leggero invariato, lettura cross-lane via fetch+show come oggi).

**EH-2b — consolidamento dei due sistemi in UNO** (residuo 2, forma vera):
il sistema workspace è il canonico (versionato, junction-servito, lane-neutrale,
hardened). Port nella generazione workspace:
  1. `git-guard.mjs` — port byte-fedele, registrato PreToolUse exec
  2. push-check dentro stop-gate workspace (logica per-file anti-rumore,
     timeout alzato — il check ha costo git misurabile)
  3. PROTOCOL wrapper + hot-plans dentro protocol-inject
Poi il ritiro: unwiring config utente (backup prima), rimozione copie
installate APPDATA, cancellazione `hooks/` radice e `hooks-userlevel/` da
develop. SEQUENZA VINCOLANTE: prima copertura verificata verde, poi unwiring
— mai un gap di enforcement intermedio.

**EH-2c — checkout macchina** (residuo 3): preparazione completa +
coordinamento scritto; l'esecuzione finale richiede lane ferme —
decisione utente al termine.

### SPEC END-USER

`devin-workspace/hooks/enforcement-consolidation.spec.mjs` — audit RED→GREEN:
- B1 hooks.v1.json registra git-guard su PreToolUse exec
- B2 git-guard blocca staging wholesale e passa staging per-file (esecuzione reale)
- B3 stop-gate blocca sessione con commit non pushato in repo toccato (fixture)
- B4 protocol-inject emette il testo PROTOCOLLO OPERATIVO + lista piani caldi
- B5 config utente %APPDATA% senza hook primebrick (ritiro avvenuto)
- B6 hooks/ radice e hooks-userlevel/ assenti su origin/develop
- B7 copertura senza gap: ogni capacità user-level censita ha portata verde
- B8 regressioni: suite enforcement-hardening 14/14 + doc-first 8/8 + home 9/9
- A1 iniezione byte-equivalente pre/post (zero regressione contenuti)
- A2 lettura DECISIONS/SELF-RULES risolve fuori dal checkout macchina
- A3 i due file canonici esistono su develop in devin-workspace/

| data | task | stato | note |
|---|---|---|---|
| 2026-12-24 | EH-2 TIC chiuso: due sistemi paralleli vivi censiti, capacità uniche mappate, lineage risolto | completato | ricevute sopra; residuo 2 ri-scoped onestamente da "byte morti" a consolidamento — la premessa "morto" era errata per hooks-userlevel |
| 2026-12-24 | EH-2a canone neutrale DECISIONS/SELF-RULES | completato | riga stale riparata in archival census 2026-12-29 — la chiusura è ledgerata nella sezione finale EH-2 (spec 13/13, prova del 9 3/3) |


## EH-2 — consolidamento enforcement: CHIUSO 2026-12-24 sera (spec 13/13, prova del 9: 3/3)

Verdict: i tre residui sono chiusi o governed con condizione esplicita.
Misure: consolidation spec RED 5/13 → GREEN 13/13; regressione hardening
14/14, doc-first intatta, home 9/9. Prova del 9 live 3/3: iniezione canonica
completa (28.5k chars, zero drift warning), user-level veramente morto
(config pulito + copie rimosse), ledger di sessioni straniere aggiornati
nel minuto corrente dal sistema workspace — un solo sistema vivo.

Cosa è stato fatto: (1) EH-2a — canone dottrinale devin-workspace/DECISIONS+
SELF-RULES (unione lane), inject self-relative, accoppiamento macchina reciso;
(2) EH-2b — port capacità user-level: git-guard (stdin hardened), push-check
con correlazione per-file anti-rumore, piani-caldi estesi ai worktree lane,
wrapper protocollo merged; ritiro user-level con backup, unwiring chirurgico,
rimozione copie; cancellazione generazioni morte hooks/+hooks-userlevel/ su
develop; .devin.bak archiviato e rimosso; (3) EH-2c — checkout macchina:
lane straniere attive dentro misurate (19:35-19:37), sfratto impossibile
senza distruggere lavoro altrui — coordinamento ratificato in DECISIONS con
condizione di chiusura esplicita. L'enforcement NON dipende più da esso.

Incidenti di wave (onesti): (1) due false positive operativi del git-guard
su stringhe git dentro heredoc/test — limitazione ledgered nel file stesso,
la scansione per-testo non distingue comandi da citazioni; la calibrazione
(heredoc-aware) è debito tecnico aperto per una wave futura; (2) due difetti
di MISURA corretti documentando — regex drift troppo larga su prosa dottrinale
(marcatore esatto HOOK INTEGRITY DRIFT è il segnale), regex anti-accoppiamento
che colpiva la scoperta piani invece della lettura dottrina; (3) push iniziale
respinto due volte da push concorrenti della deploy-lane — integrato con merge,
mai rebase.

Push: develop bab1ad3 (coverage) → 06bb44d (retirement) → 2dc57d8 (closure).
Ledger py-lane: questo file.
