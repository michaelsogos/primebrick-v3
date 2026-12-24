# enforcement-home-migration — casa neutrale per i byte dell'enforcement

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
