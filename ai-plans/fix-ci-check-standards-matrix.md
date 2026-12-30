# fix-ci-check-standards-matrix — riparazione CI us-v3 (strato A ridotto)

> Wave py-lane su direttiva utente "procedi" (2026-12-29 sera). Territorio:
> `.github/workflows/check-standards.yml` in primebrick-v3-microservices develop —
> file di piattaforma condiviso, wave trasversale ledgered qui e in DECISIONS.md.

## census-closure (R1)

Fonti lette integralmente, con ricevute:

1. `.github/workflows/check-standards.yml` @ `origin/develop` tip di
   `michaelsogos/primebrick-v3-microservices` — matrice hardcoded
   `service: [ai, boilerplate, crm, emailsender, chancellor, kay]`;
   check-types job con checkout `michaelsogos/primebrick-dal-v3` ref main.
2. `primebrick-v3-sdk/tools/check-standards.ts` @ develop — docstring regole
   righe 1-120; baseline mode righe 2320-2387: `.devin/check-standards-baseline.json`
   honored ma `--write-baseline` RIMOSSO (exit 2) — "debt is never declared"
   è dottrina del tool, mai riaprirla (R5).
3. Inventario servizi @ tip via `git ls-tree origin/develop` + probe
   `src/index.ts` per directory: ESATTAMENTE 13 servizi TS
   (avalon avscan bedivere blaise boilerplate chancellor crm galahad herald
   kay lancelot nimue waker); py-boilerplate/rs-boilerplate senza src TS —
   correttamente fuori perimetro.
4. Misura violazioni per servizio eseguita in scratch clone fresco di develop
   (`_lanes/py/_scratch-ci/usv3-measure`, tool da clone sdk+core canonici,
   stessa geometria CI): 10 servizi CLEAN, bedivere 10 violazioni
   [i18n-sql-key-ref] (patch rate-limit security-lane di oggi 20261229131000),
   lancelot 2 [raw-query/raw-sql] (config-version.ts security-lane, già
   segnalato in DECISIONS), waker 1 [ext-json] (index.ts:38 log line).
   Il debito di dicembre (lancelot 215, herald 24) è stato PAGATO — non serve
   amortizzare nulla: i residui sono minuscoli, recentissimi e owned.
5. Run reali GitHub Actions osservate via API (token credential-helper,
   repo pubblici): tutte le run develop di oggi FAILURE — run 52551264721:
   gambe ai+emailsender failure (directory morte), 4 gambe reali success,
   check-types failure al checkout: `repository primebrick-dal-v3 not found`.
6. Verifica nomi repo via API: primebrick-v3-sdk/core/decimal/ui/microservices
   esistono pubblici; **primebrick-dal-v3 NON esiste** — il repo reale è
   `primebrick-v3-dal` (remote del clone macchina, branch main HTTP 200).
   Branches referenziati tutti esistenti (dal/main, core/main+develop,
   decimal/main, ui/main, sdk/develop).
7. Costi: repo tutti PUBBLICI (private:false via API) — minuti Actions gratis,
   la matrice allargata non costa nulla. Preoccupazione costi evaporata.
8. Fisica GitHub verificata nella wave di analisi: push-triggered CI non può
   bloccare push (reazione post-bytes); nessun ruleset/PR-protection viene
   toccato da questa wave — zero impatto sul flusso di push delle lane.

censimento completo: sì

## Root cause

Il fossile ha due radici distinte, entrambe da estirpare:

- **RC1 — matrice manutenuta a mano**: ogni servizio nuovo/morto richiede un
  edit manuale che nessuno fa. ai+emailsender morti da mesi falliscono sempre;
  9 servizi reali (incluso lancelot) mai coperti. La copertura a mano è
  fossilizzata per costruzione — enforcement-over-verification esige scoperta
  dinamica: la matrice si deriva dal filesystem a ogni run, mai si edita.
- **RC2 — nome repo sbagliato nel check-types**: `primebrick-dal-v3` non è mai
  esistito sotto quel nome (o è stato rinominato): il checkout muore al
  primo step e il typecheck net non ha mai corso. Nome vero: primebrick-v3-dal.

## Design (TOC)

1. **Discover job dinamico**: job `discover` che lista `*/src/index.ts` e
   produce la matrice come output JSON; il job check-standards la consuma via
   `fromJSON(needs.discover.outputs.services)`. Pattern GitHub Actions
   standard. Effetto: un servizio nuovo è coperto dal primo push, uno morto
   sparisce — il fossile non può rinascere. py/rs-boilerplate esclusi per
   costruzione (nessun src/index.ts).
2. **Fix checkout dal**: `primebrick-dal-v3` → `primebrick-v3-dal` nel
   check-types job. Il job poi corre davvero: se il typecheck di develop ha
   errori reali, rosso onesto visibile — è lo scopo.
3. **Nessuna baseline**: la dottrina del tool vieta di coniare debito
   (--write-baseline rimosso, R5). Le 13 violazioni residue restano visibili
   come gambe rosse che nominano file e regola — i proprietari (security-lane
   per bedivere+lancelot, da assegnare per waker) le ripagano. Rosso onesto
   piccolo e mirato, mai rumore.
4. **Nessun gate di push**: niente branch protection, niente rulesets —
   la CI informa, mai blocca (vincolo di design ratificato in analisi).

## Spec end-user (RED prima dell'implementazione)

Vettori in `scripts/ci-check-standards-matrix.spec.mjs` nel lane workspace:

- V1: il workflow YAML parsa senza errori
- V2: nessuna lista hardcoded di nomi servizio nella matrice (il pattern fossile)
- V3: discover job presente con output services consumato via fromJSON
- V4: la scoperta simulata localmente produce ESATTAMENTE i 13 servizi
- V5: nessuna occorrenza di `primebrick-dal-v3` (nome morto) nel workflow
- V6: tutti i repo referenziati esistono via API GitHub
- V7: tutti i branch referenziati esistono via API
- V8: nessuna aggiunta di branch protection / required checks / rulesets
      (grep negative sul workflow)
- V9 (prova del 9 post-merge): run reale su develop — discover produce 13
      gambe, ogni gamba corre e il suo esito corrisponde alla misura locale
      (10 verdi, bedivere/lancelot/waker rosse con violazioni vere nominate),
      check-types supera lo step di checkout dal.

## Prova del 9

Push del merge su develop → osservazione della run reale via API
(`/actions/runs`) fino a completamento: conteggio gambe, nomi, esiti.
L'utente vede la prova riportata in chat con i numeri della run.

## Ledger esecuzione

- 2026-12-29 TIC: censimento chiuso, design scritto, PROCEED utente ricevuto.
- 2026-12-29 TOC: implementazione completata in scratch `_scratch-ci/primebrick-us-v3`,
  spec 8/8 GREEN pre-merge in sessione (RED vera 4 fail sul fossile: V2/V3/V5/V6).
  Chiusura governata gitflow finish → merge `60fb0f4` in develop, pushato.
  PROVA DEL 9 sulla run reale 52564992086: spec --verify-run 4/4 GREEN —
  discover success, 13 gambe esatte, zero gambe morte, ogni esito uguale alla
  misura locale (10 verdi; bedivere/lancelot/waker rossi onesti), check-types
  supera il checkout dal. Fallimento check-types residuo = mismatch sdk-develop
  vs core-main (EntityCustomAction): biforcazione design ref lib riportata
  all'utente, NON decisa unilateralmente (R9).
- Detrito hooks-userlevel cancellato in workspace develop (merge via
  feature/hooks-userlevel-detritus-cleanup, commit 8318aa6f) — B6 verde su
  origin/develop misurato (0 occorrenze). Nota cross-lane in DECISIONS mergiata
  (commit bb50630b), copia di servizio pullata.
- Deviazione di wave ledgered: la spec iniziale scritta via heredoc perse i
  backslash doppi (shell mangling) — falso PASS iniziale di V2 scoperto e
  corretto riscrivendo la spec col canale file diretto; RED vera rieseguita.
  Due branch remoti fossili ci-matrix-* censiti: zero commit avanti a develop,
  riguardano build-docker non standards — nessuna collisione.
- 2026-12-29 TOC-2 (decisione utente A): la biforcazione typecheck e' chiusa —
  la rete misura la costellazione develop, mai il mix released-libs. Micro-wave
  feature/ci-check-types-develop-constellation: nuovo vettore spec V10 (RED
  misurata: 4 ref:main), implementazione refs→develop, spec 9/9 GREEN in
  sessione, chiusura governata merge `ac3abdb`. Verificato pre-volo: tutti i
  branch develop delle 5 lib esistono (HTTP 200). Prova del 9 = run reale
  52567179137 osservata a completamento: spec --verify-run 4/4 GREEN e
  check-types SUCCESS — la costellazione develop compila, la decisione A e'
  validata empiricamente. La run resta failure solo per le tre gambe di
  debito onesto (bedivere/lancelot/waker): esattamente lo stato finale
  disegnato. Wave chiusa, scratch puliti.
