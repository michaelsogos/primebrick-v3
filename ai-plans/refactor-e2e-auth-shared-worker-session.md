# Refactor E2E auth — shared worker session (anti rate-limiter)

> Status: **D5 + test-6 redesign CHIUSI 2026-12-13 (mappa verita' prodotto session-expired empirica) — residuo: D4/D6, bucket B preview-lane, item 1b legacy launcher**
> Per riprendere in sessione vergine: leggi SOLO la sezione "RIPARTI DA QUI (2026-12-12 sera)"
> più i doc receipts puntuali quando serve il dettaglio. Zero rianalisi.

---

## ⏩ RIPARTI DA QUI — stato post-fix (2026-12-12 sera tardi)

### COMPLETATO e verificato in questa sessione — NON riverificare

1. **`/` resolver + deep-link contract** — implementato, GREEN: `boot-default-landing.spec.ts` 4/4 in 17s — **ri-verificata 4/4 (15.0s, zero fallback warning) contro il codice finale committato post-purge-fix** (stop-gate closure: la spec non era mai stata rieseguita dopo l'ultima modifica del suo helper); vitest nav-projection 19/19 finale; svelte-check 0/0. run-as-editorial 5/5 (restore seriale: primo test 11.3s login reale, successivi ~6s restore).
2. **Fix parallelIndex** — `TEST_PARALLEL_INDEX` (slot stabile) al posto di `TEST_WORKER_INDEX` (per-processo, incrementa a ogni respawn — type docs playwright testuali). Validato: zero errori `username empty` in due batch consecutivi.
3. **Fix purge fallback** — il fallback fresh-login ora purga cookies+mirror (`expires_at=0` in-place — falsy → `isTokenExpired()` true incondizionato; stick perché init-script è set-if-absent e sessionStorage persiste per tab). Validato batch run 3: singolo falso-negativo su w2 si è auto-risanato, **zero cascate white-login**.
4. Probe corretta: `sidebar-profile-menu-trigger` (chrome universale) — `sidebar-nav-group-item` esiste solo con gruppi nel subtree.

### APERTO — prossima sessione parte da qui (in ordine)

1. ~~Triage 6 failure test-content batch run 3~~ ✅ **TIC fatto (2026-12-12)** — classificazione forense ledgerata sotto: nessun failure è del refactor auth. **Bucket A re-homed → `fix-jobs-pages-batch-failures.md`** (321 product bug testid duplication, 362 spec contract update, 1198 orphan-row decision). ~~bucket C jobs-pages:916~~ ✅ **CHIUSO 2026-12-13 — scope C-min ratificato utente, GREEN 1/1 46.8s** (sezione chiusura sotto). **Resta qui solo bucket B**: entity-events context-closed + run-as-editorial reason-hint (flake da lane-violation, da falsare in preview — item 2).
1b. **Debito legacy re-homed (decisione utente A/C-min)**: `access-filtering.spec.ts:106,110,117` e `module-ownership.spec.ts:140-145,600,609` usano ancora `data-module-id`; module-ownership pinna anche la colonna fissa Pages e l'esperimento multi-root. NON è edit meccanico — richiede redesign end-user contro la recursive cascade. Scope: candidato a plan dedicato, decisione utente.
2. ~~Falso-negativo validation: vite cold-compile~~ ✅ **RISOLTO 2026-12-13 — il framing era sbagliato, la soluzione esisteva ratificata dal 3 dicembre**. Riverifica empirica completa: (a) warmup già misurato INEFFICACE — `vite.config.ts` comment verbatim: batch outcome identico con/senza, la contesa residua è la pipeline single-threaded di vite dev sotto client concorrenti, non il cold transform; (b) la dottrina lane `primebrick-fe-v3/docs/ai/e2e-environments.md` (ratificata utente 2025-12-03) misura: batch pesanti in dev-HMR saturano deterministicamente a workers=4 (10-11/20 fallimenti, nessuna mitigazione li muove — narrow imports/warmup/prebundling tutti falliti), gli STESSI batch in vite preview passano 18/20 in 1.1 minuti; (c) i white-page del batch 22:45 del 12-12 erano saturazione dev-HMR prevista, non cold-compile né BE respawn. **Root cause reale: mancata adozione della lane doctrine** — questo piano non menzionava mai preview/test-stack. La preview lane copre i bisogni auth per costruzione: preview.proxy raggiunge il BE dev-stack (vite.config.ts:17-25), PLAYWRIGHT_BASE_URL commutabile (playwright.config.ts:54, global.setup.ts:36), login/rate-limit invariati. Regola operativa binding d ora in poi: loop TOC narrow in dev-HMR (max ~10 test, workers=1) — verifica massiva SOLO in preview lane via `test-stack.mjs start --build`.
2b. **D5 analisi empirica 2026-12-13 (TIC, zero implementazione)**: il target scritto nel piano (`nav-sidebar-collapsed-overlay.spec.ts`) e' **factualmente sbagliato** — quella spec non esegue MAI logout, asserisce solo esistenza/ordine di `sidebar-logout-button` nel popover profilo; convertirla a fresh sarebbe costo puro senza beneficio. Il vero logout spec e' `auth-login-boot.spec.ts` ("Login boot, redirect & logout"): unico `sidebar-logout-button.click()` di tutta la suite (linea 86), e usa `loginAsTestAdmin` (shared cache) in beforeAll. Meccanismo del danno: POST /auth/logout invalida la sessione server-side (la spec stessa lo asserisce: "refresh fails") → se la sessione era quella shared del worker, la cache resta avvelenata per i file successivi dello stesso worker → self-heal paga 1 login extra nascosto per worker, contro la dottrina rate-limit. Verdetto: **D5 ancora VERO ma riformulato** — target reale = auth-login-boot → `loginAsTestAdminFresh`; nav-sidebar resta shared (corretto cosi'). Nota collaterale: `auth-passkey.spec.ts:294` e `auth-mfa.spec.ts:138` fanno logout API-level — specs auth-subject per contratto, da includere nella verifica D4 mai completata.
3. **D5** logout spec → fresh-login path; **D6** guard statico ban `login-submit-button` fuori dalle 5 auth spec + helpers, wired in `pnpm check`.
4. **Discrepanze doc da proporre** (già ledgerate sotto — testo da proporre, non scrivere unilateralmente).
5. Prova quantitativa finale: Redis keys auth-public bounded durante batch.
6. Batch re-run per conferma stabilità post-triage.

### DOC RECEIPTS — diagnostica anomalie 4.1/4.2 (2026-12-12, pre-azione)

| doc:line | cosa dice | applicazione in questa diagnostica |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:9-15` | il workflow va riletto a ogni turno che analizza/pianifica/codifica | questa diagnosi riparte da una lettura fresca, non dalla memoria della sessione |
| `primebrick-fe-v3/docs/ai/workflow.md:102-137` | TIC è empirico: se una domanda è verificabile con processi, file, API o test, va verificata subito e l'evidenza va nel piano | le domande 4.1/4.2 vanno risolte con git/processo/HTTP/log, non con supposizioni |
| `primebrick-fe-v3/docs/ai/workflow.md:177-184` | BE/FE/job-handler/CRM devono restare attivi tra turni e sessioni, avviati detached tramite dev-stack | lo stato lifecycle BE è parte del contratto operativo, non un dettaglio ignorabile |
| `primebrick-fe-v3/docs/ai/workflow.md:202-227` | zero assunzioni; anomalie sono STOP e vanno spiegate prima di continuare | la diagnosi si limita a capire e riportare; nessuna riparazione silenziosa |
| `primebrick-fe-v3/docs/ai/dev-server.md:9-38` | lifecycle agent-owned; mai duplicare/migrare porte; stack detached; branch churn può uccidere watcher e richiede restart verificato | determina se lo `STALE` è debito di lifecycle o un processo vivo che già segue il codice corrente |
| `primebrick-fe-v3/docs/ai/dev-server.md:73-94` | log canonico e output sono evidenza primaria; fatal output è STOP; mai diagnosticare solo dalla porta | la diagnosi deve leggere `temp/logs/be.log` e state files, non fermarsi al 200 HTTP |
| `primebrick-fe-v3/docs/ai/dev-server.md:96-121` | porta occupata → identificare owner e parent chain; user-started mai ucciso, orphan può essere riavviato sulla stessa porta | si classifica il processo 3001 empiricamente prima di proporre qualunque remediation |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:173-186` | cold-run Vite e checkout/stash-bisecting confondono l'evidenza E2E | il triage futuro dei 6 failure non userà stash-bisect; serviranno warm rerun e strumentazione dentro spec persistenti |
| `primebrick-fe-v3/docs/ai/e2e-test-users.md:24-42` | gli E2E usano actor effimeri, mai il dev `admin` | qualunque verifica auth successiva resta dentro il contratto degli actor per-worker |

### VERDETTO diagnostica anomalie 4.1/4.2 (2026-12-12 14:30)

| domanda | evidenza empirica | verdetto |
|---|---|---|
| 4.1 — i commit workspace sono miei/di questa sessione? | commit trailer `Generated by Devin (SWE-2.1 Max)`; durante la diagnosi il workspace è avanzato fino a `c455591` (14:25) su piani `user-locked`, `dev-c`, `cerebellum`; processo bash alle 14:05 stava renderizzando template mail `user_locked` v4; questo thread non ha emesso quei commit | NON è questa conversazione. Sono sessioni Devin precedenti/parallele; almeno una risulta ancora operativamente attiva o molto recente. Git non può distinguere quale istanza/sessione Devin, solo che è Devin SWE-2.1 Max |
| 4.2 — il BE è stale-code o solo stale-lifecycle? | porta 3001 servita da `node.exe` pid 145344, child del watcher orfano pid 39616; watcher creato 2026-12-09, child respawnato 2026-12-12 14:06:35; newest source BE `dal-gateway.ts` 14:05:47.989, newest SDK `auth/types.ts` 14:06:35.311; nessuna sorgente BE/SDK più nuova del child alle 14:27; `GET /api/v1/health` 200 | **lifecycle stale/untracked, codice NON stale**. Il watch mode ha respawnato il processo dopo gli edit che poi sono diventati commit BE `a66a040` / SDK `eac4706` |
| come hanno potuto passare gli E2E? | health 200 con db/redis/nats/idp ok; `dev-stack.ps1 start be` ha risposto `port 3001 held by FOREIGN pid 145344 — not started`; nessun duplicato creato | gli E2E non dipendono dalla state-file: colpiscono HTTP su `:3001`. Il BE untracked era vivo e aggiornato, quindi i risultati restano validi sul piano funzionale |
| cosa è cambiato durante la diagnostica? | prima `temp/dev/be.json` conteneva pid morto; dopo il probe governed la state-file risulta assente e `dev-stack status` classifica `be` come `UNTRACKED pid 145344` | il probe ha solo rimosso/normalizzato metadata stale e rifiutato lo start; nessun processo killato/riavviato, nessuna riparazione |
| bisogna risolvere anomalia 4 prima del triage E2E? | le sessioni parallele stanno ancora avanzando ledger/codice su altri piani; codice condiviso BE/SDK può cambiare sotto un batch | **sì, va risolta la governance prima del triage**: non perché il BE serva codice vecchio, ma perché il triage richiede baseline stabile + ownership processi. Minimo necessario: sospendere/coordinare le sessioni parallele e poi reimpostare il lifecycle BE governed sulla stessa porta 3001 |

**Ratifica utente (2026-12-12 14:35)**: le sessioni parallele `user-locked`/`dev-c`/`cerebellum` sono **intenzionali e in uso attivo** — 4.1 chiusa come NON-anomalia. Restano due vincoli di coordinamento, non stop: (1) la live proof `user-locked` (failed logins → lockout) e il batch/triage E2E auth condividono il login path e l'IP bucket rate-limit (`50/300s`, penalty escalation già ledgerata) → **mai eseguire in concorrenza, sequenziare**; (2) la questione 4.2 (rehome BE governed su `:3001`) resta APERTA — il BE untracked è in uso attivo dalle sessioni parallele e un kill+restart governed lo interromperebbe per alcuni secondi. Decisione utente pendente.

### TIC triage 6 failure — classificazione forense (2026-12-12 15:00, read-only, zero traffico live)

Nessun failure è causato dal refactor auth — il refactor è **scagionato**. Tre bucket distinti:

| failure | verdetto | evidenza file:line / empirica | fix direction |
|---|---|---|---|
| jobs-pages:321 strict-mode `entity-form-field-run_as` ×2 | **product regression reale** da FE `3600edb2` (Dec 10) — pre-esistente al refactor | wrapper `EntityFormSurface.svelte:838` + controllo badge `FormFieldDispatcher.svelte:1375` portano lo stesso testid; `run_as` è l'unico badge tra i 7 campi; spec editorial immune perché usa locator concatenati (combobox interno risolve 1 solo elemento) | rinominare testid controllo in `entity-form-control-${key}` — la eye-CTA deriva `{testid}-toggle-disabled` (combo-select.svelte:1127) e lo spec editorial matcha per suffisso, quindi zero rotture; RED già esistente = jobs-pages:321 stessa |
| jobs-pages:362 deep-equality meta contract | **spec stale** — vocabolario error_code cresciuto 9→14 intenzionalmente in us-v3 `1b47ce0` (Dec 8, failure-budget/FLE era) | statico: `job.meta.ts` ha 14 codici (5 extra: AUTH_USER_CONTEXT_MISSING + 4 MESSAGE_*), la spec pinna i 9 di `b9263995` (Nov 17); job-handler pid 64692 (Dec 9 22:31) più nuovo del file → serve meta corrente | aggiornare il set atteso nella spec a 14 — i codici nuovi sono deliberati (piano FLE); richiede ratifica utente perché è un contract-update |
| jobs-pages:1198 orphan-row | **spec premise uccisa deliberatamente** dalla dottrina row 19 (us-v3 `2be2f5d`, Dec 9) | DB probe live: trigger fixture `e2e-gate-1793665359607` esiste soft-deleted ma `schedule_uuid null` — tutte le righe orphan hard-deleted dal reconcile (`deadUuidsAmong` = soft-deleted-or-missing, drop incondizionato any-status, boot + ogni 300s) | il contratto "identity sopravvive" resta valido per job_run (audit) ma NON per schedule operativi — droppare o invertire il test (pinnare la nuova dottrina: dead-owner rows non servite). Decisione utente |
| jobs-pages:916 app-launcher | ✅ **CHIUSO — spec stale, fixata C-min, GREEN 1/1 46.8s** | repro live fresca 2026-12-13: falliva in attesa di `[data-module-id='job']`; l'error-context mostrava `Process Management` + CTA `Go to` già visibile. Meccanismo: `data-module-id` ritirato deliberatamente da FE `572043f0` con la cascade ricorsiva; row correnti `data-node-id` | fix applicato: locator → `data-node-id='job'` + commento recursive cascade; zero edit prodotto. Chiusura completa ledgerata sotto |
| entity-events keyboard.press context-closed | **flake da lane-violation — riclassificato 2026-12-13** | non cold-compile: saturazione single-threaded vite-dev sotto batch massivo in dev-HMR (dottrina e2e-environments.md misurata 12-03); verde narrow, fallisce solo in batch dev-HMR | nessun fix prodotto/spec — validazione massiva in preview lane (item 2) |
| run-as-editorial reason-hint | **flake da lane-violation — riclassificato 2026-12-13** | passata run 2 + standalone 5/5; translations e reason wiring esistono | come sopra — preview lane |

**Correzione metodologica ledgerata**: il piano suggeriva "git stash test" per pre-esistenza — la doc e2e-browser-session.md:173-186 lo vieta (Vite serve il working tree). La classificazione pre-esistente/regressione è stata fatta per git archaeology + evidence statiche, non stash.

**Decisioni utente pendenti prima di TOC**: (D-321) approvare direzione fix testid controllo; (D-362) ratificare contract-update error enum 9→14; (D-1198) droppare vs invertire il test orphan; (916) repro live quando user-locked libera il login path.

### DOC RECEIPTS — re-analisi bucket C / jobs-pages:916 (2026-12-13, pre-azione)

| doc:line | cosa dice | applicazione in questa re-analisi |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:9-15` | il workflow va riletto a ogni turno che analizza/pianifica/codifica | questa re-analisi riparte da letture fresche; la memoria della sessione precedente è solo ipotesi da falsare |
| `primebrick-fe-v3/docs/ai/workflow.md:35-64` | doc prima, codice secondo; il codice è prova, mai fonte primaria del contratto | il contratto launcher/nav viene letto in `docs/dev-guide` prima di ispezionare `SidebarAppLauncher` |
| `primebrick-fe-v3/docs/ai/workflow.md:102-149` | TIC empirico: ogni domanda verificabile va verificata subito; TOC è trascrizione; ogni fine è E2E/prova end-user | stabilità nav, attributi DOM, locator 916 e churn git vengono verificati ora; nessuna implementazione in questo turno di analisi |
| `primebrick-fe-v3/docs/ai/workflow.md:153-176` | le verifiche comportamentali sono spec persistenti, mai probe usa-e-getta; pre-read E2E obbligatorio | la riprova di 916 usa la spec persistente esistente, non script temporanei |
| `primebrick-fe-v3/docs/ai/e2e-environments.md:7-27` | dev-HMR solo loop narrow max ~10 test/workers=1; massivo solo preview | un eventuale rerun di 916 è single-test in dev-HMR; la validazione batch resta alla preview lane |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:163-171` | E2E headed, spec persistenti, mai modificare produzione per far passare il test | la re-analisi non tocca produzione; se la spec è stale si aggiorna la spec nel TOC autorizzato |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:173-186` | cold-run/stash-bisecting confondono evidenza | niente stash/re-checkout: stabilità e failure mechanism si provano con git log, DOM contract e rerun controllato |
| `primebrick-fe-v3/docs/ai/e2e-testid-convention.md:11-22` | i testid sono brittle-on-purpose: un locator che fallisce segnala refactor strutturale/UX | il fallimento del locator 916 va trattato come segnale di contratto cambiato, non soppresso con locator cosmici |
| `primebrick-fe-v3/docs/ai/e2e-testid-convention.md:46-58` | non rimuovere testid senza aggiornare le spec; locator primario `getByTestId` | la direzione è aggiornare la spec al nuovo contratto, non reintrodurre attributi legacy solo per compatibilità |
| `primebrick-fe-v3/docs/ai/e2e-test-users.md:24-42` | test auth solo actor effimeri, mai dev admin | qualunque rerun live resta dentro `loginAsTestAdmin` e gli actor per-worker |
| `primebrick-fe-v3/docs/dev-guide/app-shell.mdx:134-144` | il launcher è cascade ricorsiva: gruppi/virtual groups discendono, foglie navigano, CTA goto sui gruppi | questo è il contratto end-user contro cui va riscritta la spec 916 |
| `primebrick-fe-v3/docs/dev-guide/app-shell.mdx:162-168` | System compone owner-folder per modulo + un solo folder Impostazioni Globali | la forma attesa non è modulo flat ma owner-folder nel root System |
| `primebrick-fe-v3/docs/dev-guide/components/sidebar-app-launcher.mdx:10-25` | non esistono colonne fisse modules/pages; ogni colonna è children-slice della selezione precedente | la spec non può assumere semanticamente la vecchia colonna “module” flat |
| `primebrick-fe-v3/docs/dev-guide/components/sidebar-app-launcher.mdx:27-40` | click gruppo discende; foglie navigano; ogni gruppo ha goto CTA al default leaf visibile | per raggiungere job home la spec deve cliccare la CTA dell'owner-folder/gruppo, non cercare una foglia modulo |
| `primebrick-fe-v3/docs/gitflow.md:34-50` | audit gitflow a session start/prima di operazioni; anomalie branch STOP | audit già eseguito su workspace+FE: branch unico legale, dirty foreign presenti e mai da toccare |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:102-112` | task table/ledger aggiornati ogni sessione; commit plan changes | questa re-analisi viene ledgerata nel piano prima della chiusura |

### TIC re-analisi bucket C — verdetto empirico completo (2026-12-13 01:36-01:40)

**Scope del turno**: analisi/read-only + rerun della spec persistente. Zero edit prodotto/spec. La richiesta era re-analizzare e riallineare, non ancora TOC.

| domanda | evidenza empirica fresca | verdetto |
|---|---|---|
| 916 è ancora RED? | comando eseguito in dev-HMR narrow: `npx playwright test src/e2e/jobs-pages.spec.ts --project=chromium --workers=1 -g "is reachable through the app launcher" --reporter=line`; risultato **1 failed**, timeout mentre attende `[data-module-id='job']` (`jobs-pages.spec.ts:939-942`) | **RED fresco confermato** |
| il prodotto è rotto? | l'artifact `test-results/jobs-pages--system-job-pag-f6088-p-launcher-job-module-home--chromium/error-context.md` mostra il launcher aperto: root `System` selezionato e, nella colonna Module, `Process Management Go to` con button `Go to`; screenshot allegato identico | **no**: il risultato end-user richiesto è già presente; è la spec che cerca un attributo morto |
| qual è il meccanismo esatto? | `SidebarAppLauncher.svelte:724-735` renderizza ogni nodo ricorsivo con `data-node-id={node.id}`; `data-module-id` non esiste più nel componente. `572043f0` (2026-12-05 23:12, "recursive launcher cascade checkpoint") ha sostituito deliberatamente la tripla colonna fissa root/module/page con cascade ricorsiva | **spec stale da refactor intenzionale**, non flake e non regressione prodotto |
| il job è annidato sotto un altro virtual group? | no: `projectRootForests` avvolge i moduli `part_of:'system'` in owner-folder al livello 2 (`nav-projection.ts:68-89`); l'error-context mostra `Process Management` direttamente nella prima children-column di System | la formulazione precedente "figlio diretto/anatomia pre-virtual" era imprecisa: il problema primario è **attributo/locator legacy**, non profondità extra |
| la nav è stabile? | FE unit: `nav-projection.test.ts` + `modules-shell.test.ts` **33/33 pass** in sessione; BE unit: `module-discovery.service.test.ts` **34/34 pass** in sessione; BE test pinna recursive virtual groups/access regression (`module-discovery.service.test.ts:579-645,647-772`). Git: ultimo commit launcher `ce30cd9e` 2026-12-11 17:14 (fix `/`, non anatomia); ultima anatomia launcher `0c012c7b`/`8828fe99` 2026-12-08; zero commit nav/launcher nelle ultime 20h; zero dirty file nav | **stabile e protetta da test**; churn parallelo presente solo fuori nav (bench/i18n fallback) |
| la destinazione attesa resta `job_triggers`? | `primebrick-us-v3/job-handler/src/nav-declaration.ts:61-64`: `triggers` è `default:true`, `schedules` e `runs` seguono; launcher CTA gruppo → default visible descendant (`SidebarAppLauncher.svelte:353-359,761-772`) | **sì**, `/system/job/job_triggers` resta il modulo-home atteso |

### SPEC RED definitiva bucket C-min — end-user, prima dell'implementazione

Comportamento end-user da codificare nella spec persistente esistente `jobs-pages.spec.ts` (nessuna nuova spec):

1. utente autenticato parte da `/system/settings/profile`;
2. apre l'app launcher e seleziona il root **System**;
3. nella prima children-column vede l'owner-folder del modulo job (label localizzata "Process Management"/"Gestione Processi") con CTA `Go to`;
4. attiva la CTA dell'owner-folder job;
5. arriva su `/system/job/job_triggers` e vede la tabella.

Locator consentiti dal contratto attuale: root via `data-app-root='system'`; owner-folder via `data-node-id='job'` dentro `app-launcher-modules`; CTA via `data-testid='launcher-cta'`; mai visible-text come locator primario. RED già eseguito sopra. Implementazione prevista: update della sola spec/commento, nessuna modifica prodotto.

### Debito legacy scoperto dalla census — decisione utente richiesta

Il problema non è isolato a 916. `data-module-id` sopravvive in:
- `access-filtering.spec.ts:106,110,117` — reveal-switch launcher test: stessa classe di staleness, probabilmente RED se eseguito;
- `module-ownership.spec.ts:140-145` helper + `:600,609` multi-root test;
- `module-ownership.spec.ts` pinna anche la vecchia colonna fissa Pages (`LAUNCHER_PAGES`) e l'esperimento multi-root, mentre la dottrina corrente è recursive cascade + exactly-one-prefix. Quindi non è una sostituzione meccanica: va riprogettato/diviso, non "fixato" con sed.

**Opzioni**:
- **C-min (raccomandato per chiudere il batch residuo)**: aggiornare solo jobs-pages:916 ora; re-homing del debito legacy in row/plan separato.
- **C-full**: includere subito access-filtering + module-ownership; scope più largo, richiede design della loro nuova matrice end-user e non è un edit meccanico.

**Ordine master invariato salvo riprioritizzazione utente**: prima validazione preview-lane del batch (bucket B), poi esecuzione TOC di bucket C. La presente re-analisi ha solo rimosso l'incognita: bucket C-min è pronto ed eseguibile.

### CHIUSURA bucket C-min — TOC eseguito (2026-12-13 00:49-00:55 UTC)

**Ratifica utente**: scope **A / C-min** (2026-12-13). Esecuzione narrow dev-HMR workers=1 — lane doctrine compliant (single-spec loop), indipendente dalla validazione massiva preview-lane (bucket B resta aperto).

| step wrapper | evidenza |
|---|---|
| 1 doc receipts | sezione DOC RECEIPTS sopra (committata prima dell'implementazione, commit workspace `eaa4b2e`) |
| 2 spec RED definitiva | sezione SPEC RED sopra + RED fresco rieseguito 01:36 (timeout su `data-module-id='job'`, error-context con `Process Management` visibile) |
| 3 implementazione | `jobs-pages.spec.ts:930-943` — locator `data-module-id='job'` → `data-node-id='job'` + commento riallineato al contratto recursive cascade; **zero edit prodotto**, zero altri file |
| 4 spec GREEN in sessione | `npx playwright test src/e2e/jobs-pages.spec.ts --project=chromium --workers=1 -g "is reachable through the app launcher" --reporter=line` → **1 passed (46.8s)**, 2026-12-13 00:50 UTC |
| 5 prova del 9 end-user | la spec headed sullo stack reale È la prova end-user: utente autenticato apre launcher da settings → seleziona System → vede owner-folder job nella prima children-column → click CTA Go to → atterra su `/system/job/job_triggers` con tabella visibile. Le assertion sono risultati utente (URL finale + table visibile), mai meccanismo |
| 6 ledger+commit+push | questo ledger + commit FE spec + commit workspace, path-scoped (foreign dirty `en-GB-fallback.json` e file object-storage mai toccati) |

**Nota sul redde rationem**: nessuna modifica prodotto necessaria — il prodotto era già corretto; il fallimento era puro test-contract drift dal refactor intenzionale `572043f0`. La proprietà end-user "job raggiungibile dal launcher" è ora protetta dalla spec migrata al contratto stabile.

### TOC D5-rev — receipts + RED definition (2026-12-13, pre-implementazione)

| doc:line | cosa dice | applicazione |
|---|---|---|
| `src/e2e/helpers/admin-login.ts:26-28` | auth-subject spec MUST use `loginAsTestAdminFresh`/`loginAs` — shared cache hide the behavior they assert | auth-login-boot e' auth-subject (boot/redirect/logout) |
| `src/e2e/helpers/admin-login.ts:252-256` | docstring Fresh: "Reserved for suites whose subject IS authentication (login boot, logout…)" — cita testualmente questa spec | lo strumento dottrinale esiste dal refactor; il mancato uso e' gap D4 |
| `src/e2e/auth-login-boot.spec.ts:86` | unico `sidebar-logout-button.click()` della suite e2e | target reale confermato |
| `src/e2e/helpers/admin-login.ts:180` | log `[E2E] restore validation outcome=rejected/timeout` = firma self-heal per sessione morta | rende l'avvelenamento cache misurabile nel output della run |

**RED definitiva end-user**: batch workers=1 `auth-login-boot.spec.ts` + victim test (`nav-sidebar` "fixed folder-box glyph in a settings context") — la victim gira DOPO il logout e invoca `loginAsTestAdmin`: il restore punta alla sessione uccisa server-side → attesa linea `restore validation outcome=` nel log (prova dell'avvelenamento) + costo nascosto re-login. **GREEN atteso post-fix**: stesso batch, zero linee `restore validation outcome`, 7/7 pass. **Implementazione**: `auth-login-boot.spec.ts` beforeAll → `loginAsTestAdminFresh` (2 righe). **Prova del 9** = il batch GREEN stesso sullo stack reale: logout flow genuino da fresh login, victim senza re-login nascosto.

### TIC test 6 auth-login-boot — mini-investigation (2026-12-13, INCOMPLETA — riprendere da qui)

**RED run batch workers=1**: 6/7 pass (victim nav-sidebar inclusa — self-heal funziona come progettato, costo nascosto confermato strutturalmente ma non misurabile via log perche' il self-heal passa sempre). Fallisce SOLO test 6 `forced 401 → session-expired dialog` a linea 117: `getByRole('dialog')` mai visibile — la pagina va diretta a `/login?redirect_path=%2Fsystem%2Fsettings%2Fprofile` (redirect_path corretto, nessun dialog).

**Evidenza contratto prodotto raccolta (file:line verificato)**:
- `src/lib/api.ts:283-296` verbatim: no-local-session → hard-navigate login con redirect_path preservato; "The inline SessionExpiredDialog survives exclusively for the expired-mirror branch below (mid-work expiry with pending state worth resuming in place)" — cioe' il dialog DOVREBBE apparire per mirror scaduto.
- `src/lib/auth/session-check.ts:29-41` `hasLocalSession()`: extJsonParse del mirror, true se `idp_code || username` — il forge del test include username → TRUE → ramo no-session NON dovrebbe scattare.
- `session-check.ts:50-68` `isTokenExpired()` — **SOSPETTO BIGINT RITRATTATO 2026-12-13**: il codice usa `Number(expiresAt) - 30000 < now` con commento verbatim sulla trappola bigint gia' gestita in produzione. Nessun bug bigint in session-check. Resta la contraddizione codice-vs-comportamento: a lettura il dialog dovrebbe aprirsi ma empiricamente si va su /login.
- ORTODOGONALITA' certa: test 6 fallisce dentro la suite seriale dove la cache shared non interviene mai dopo beforeAll — il fix D5 non lo influenza in nessun caso.

**Aperto per sessione fresca**: (1) leggere il resto di isTokenExpired + il punto esatto dove il boot decide dialog-vs-redirect (layout `(app)/+layout.svelte` ~linea 135 `res.status === 401` branch, e chi chiama apiFetch /auth/me a boot); (2) verificare empiricamente se expires_at bigint rompe l'aritmetica — riprodurre in console browser con mirror forgiato; (3) redesign test 6: lo scenario dialog genuino e' mirror valido + refresh server-side fallito — lo stato che il logout crea gratis; (4) D5 fix resta autorizzato e ortogonale — eseguibile indipendentemente.

### TIC test 6 — MECCANISMO PROVATO empiricamente (2026-12-13, probe live)

Probe `test-results/probe/probe.mjs` (forge mirror expired + goto protected, console/network capture):
- il branch dialog SCATTA: 7× `[api] Token refresh failed, opening session-expired dialog` (api.ts:311) — refresh senza cookie 401 REFRESH_TOKEN_MISSING;
- le prime fetch 401 a boot (preferences/config/ecc) entrano nel branch expired → `userProfileStore.clear()` (api.ts:315) wipa il mirror → enqueue dialog;
- `/auth/me` del layout 401a DOPO il wipe → `hasLocalSession()` false → branch no-session (api.ts:277-297) → `goToLoginPage()` hard redirect → pagina smontata, dialog mai renderizzato. **Race interna ad api.ts tra branch-dialog e branch-redirect, vinta dal redirect a boot-time per la tempesta di fetch parallele.**
- Redirezione con redirect_path preservato corretta — end-user outcome a boot ragionevole (a boot non c'e' lavoro in corso da riprendere; il dialog ha valore mid-work, come da commento api.ts:290-296).

**DOMANDA DI PRODOTTO per l'utente (mai indovinare)**: il comportamento boot-time attuale (redirect vince sul dialog quando il mirror e' scaduto e la sessione e' morta) e' accettabile-per-design oppure il dialog deve vincere anche a boot? Se accettabile: test 6 va riprogettato sullo scenario mid-work genuino (sessione valida dentro l'app → morte server-side → prossima fetch utente → dialog) — che e' cio' che il dialog esiste per coprire. Se il dialog deve vincere anche a boot: bug di prodotto nella coordinazione dei branch api.ts.

### TOC D5-rev CHIUSO (2026-12-13) — logout spec su fresh-login path

| step | evidenza |
|---|---|
| 1 receipts+RED def | ledgerati pre-implementazione nella sezione TOC D5-rev sopra |
| 2 RED | batch 13:47: victim passata ma SOLO via self-heal (costo nascosto strutturalmente provato: logout uccide la sessione catturata) — piu' scoperta test-6 failure ortogonale |
| 3 implementazione | `auth-login-boot.spec.ts:17,39` — import+beforeAll a `loginAsTestAdminFresh`, 2 righe, zero prodotto |
| 4 GREEN in sessione | stesso batch workers=1 (test 6 escluso — pendente decisione prodotto): **6/6 passed in 1.0m, zero linee `restore validation`** — la victim non paga piu' self-heal nascosto |
| 5 prova del 9 | il batch stesso sullo stack reale: logout flow genuino da fresh login (cookie wipe + mirror wipe + form persiste — asserzioni end-user del test 5), victim nav anatomy verde senza re-login nascosto; timing 1.0m coerente con design (~6s/test restore-free). Typecheck: diff di sole 2 righe import/call con firme identiche `(page)=>Promise<Page>` — il modulo e' stato caricato ed eseguito dalla run stessa (risoluzione import provata a runtime) |
| 6 ledger+commit+push | questo row + commit FE |

**Resta aperto (decisione utente, non tecnica)**: test 6 — domanda di prodotto ledgerata nella sezione TIC sopra (dialog-vs-redirect a boot). **D4/D6 restano aperti** come da APERTO list.

### TOC test-6 redesign CHIUSO (2026-12-13) — mid-work single-fetch, dialog PROVATO funzionante nel prodotto di oggi

**Ratifica utente**: opzione A — redirect a boot e' design, il dialog esiste per mid-work. Ulteriore direttiva vincolante: *"fai ulteriori prove empiriche, stai modificando qualcosa che oggi va — non creare debito e workaround"* → studio empirico completato PRIMA di qualunque chiusura, zero modifiche di prodotto.

**Mappa di verita' di prodotto (empirica, instrumented runs)**:

| scenario | trigger | esito misurato |
|---|---|---|
| boot, mirror expired + sessione morta | goto deep link | redirect /login (design ratificato) — race ledgerata in TIC sopra |
| mid-work burst (remount navigazione: 3-4 fetch parallele roles/me/meta/me + list) | goBack+goto configurations | redirect vince: primo handler wipa mirror (api.ts:315 per design passkey), la list 401 tardiva trova hasLocalSession false → branch no-session. redirect_path corretto preservato |
| **mid-work single-fetch (UN click utente = UNA fetch)** | click `-page-next` su customers paginata | **IL DIALOG FUNZIONA END-TO-END OGGI**: 401 list → refresh REFRESH_TOKEN_MISSING → dialog in place → wrong-password 401 dentro il dialog → `session-expired-goto-login` visibile → click → `/login?redirect_path=%2Fcrm%2Fcustomers` → login reale 200 → lands back su `/crm/customers`. Catena completa verde, zero redirect prematuri |

**Verdetto sul sospetto iniziale**: il dialog NON e' dead code e NON e' rotto — copre lo scenario a fetch singola per cui esiste. La zona di inconsistenza e' ristretta ai burst multi-fetch (redirect invece di dialog): outcome utente quasi equivalente (redirect_path preservato → re-login → lands back), differenza reale = stato form non salvato. **RATIFICA UTENTE FINALE (2026-12-13) — questione MORTA, zero lavoro**: il prodotto e' completo e corretto cosi' com'e'. Utente senza accesso su route protetta → redirect login → login → redirect alla pagina: corretto. Utente dentro l'app con sessione scaduta → SessionExpiredDialog e la pagina sottostante si auto-rinfresca: corretto ed esistente. Nessuna convergenza da costruire, nessuna decisione pendente — "esiste gia' tutto".

**Implementazione test 6** (spec-only, zero prodotto): scenario genuino mid-work — reset anonimo idempotente (logout+sessionStorage clear — necessario in run isolate perche' /login auto-entera con sessione viva del beforeAll, il contratto del test 1) → login fresh → landing customers → forge mirror expired → kill server-side → click paginazione (single fetch) → dialog → wrong password → goto-login → redirect_path → relogin → lands back. Strumentazione temporanea usata per la diagnosi rimossa prima del commit.

| step wrapper | evidenza |
|---|---|
| 4 GREEN in sessione | **6/6 passed in 1.0m** — full suite seriale auth-login-boot incluse interazioni test5-logout→test6-reset |
| 5 prova del 9 | la run strumentata sullo stack reale headed: sequenza NET/BROWSER/NAV completa del flusso dialog (tabella sopra) — l'utente vede: click pagina → dialog in place → errore password → vai al login → ritorno esatto sulla pagina di lavoro |
| harness dependency ledgered | il click `-page-next` richiede pagina 2 esistente — e2e seed porta centinaia di customer; brittle-on-purpose per contratto (segnala evoluzione seed/paginazione) |

**APERTO aggiornato**: D4 (verifica auth-subject specs passkey/mfa logout API-level), D6 (guard statico), bucket B (preview-lane, attesa solo cleanup cerebellum), item 1b (legacy launcher debt, decisione plan dedicato). Test 6 + D5 chiusi oggi.

### TOC bucket B — validazione preview-lane IN CORSO (2026-12-13 ~16:15 UTC)

Direttiva utente: "verifica bene empiricamente Bucket B". Esecuzione da restart brief, zero discovery:

| step | evidenza |
|---|---|
| precondizione standards | **VERIFICATA EMPIRICAMENTE ORA** (mai fidarsi del ledger altrui): `check-standards: clean [profile=fe]` — zero violazioni attive, 31 suppressed baseline dichiarata pre-esistente. Cerebellum ha davvero chiuso le 6 bench (loro row 21 ✅) |
| baseline Redis (item 5) | 2 keys pre-batch: `ip:auth-public:GET translations/public` + il tracker penalty archeologico — catturata in temp/redis-before.txt |
| RED della validazione (predizione falsificabile, da brief) | i 5 white-page del batch dev-HMR 22:45 del 12-12 SPARISCONO in preview; zero fallimenti test-content. **Qualunque fallimento in preview = difetto reale, non lane-noise** |
| batch scope | jobs-pages.spec.ts (batch grosso originale) + entity-events-choreography + run-as-editorial (le due spec flake riclassificate) — preview porta 4173 |

**ESITO batch preview (16:35-16:37 UTC): 6 failed / 22 passed in 1.6m — STOP anomalia, verdict mattutino PARZIALMENTE RIBALTATO**:

- preview lane INFRASTRUTTURA verificata sana: asset hash match build odierna (`.svelte-kit/output/client` 19:09), proxy `/api` preview configurato (vite.config.ts:158-161), SSR serving 200;
- **ma**: 4/6 failure firma `login-username-input` mai visibile — form stuck su "Loading…" (error-context snapshot); 2/6 `locator('table')` non trovato (stessa radice a valle);
- probe Redis live post-batch: **`ip_block:auth-public:GET /api/v1/auth/config:127.0.0.1` ATTIVO** + penalty PTTL refreshato a ~24h (era 12.9M ms pre-batch) + nuove points-keys `POST login`/`POST refresh`; `curl /api/v1/auth/config` via preview → **429 in questo momento**;
- **verdict empirico**: il batch massivo parallelo colpisce l'IP-cap auth/config (50/300s condiviso su 127.0.0.1) ANCHE post-refactor — le nuove points key lo provano. I 6 failure sono artefatti rate-limit, NON difetti di prodotto e NON vite-lane-noise;
- **correzione onesta al verdict delle 16:00**: la non-collisione valeva per run NARROW seriali (auth-login-boot 6 test, victim batches) — il batch massivo parallelo e' una densita' diversa: N worker × login fresh + form renders → cap IP condiviso. La decisione (a)-(d) NON e' morta per il caso batch — era morta solo per il narrow;
- nota forense retrospettiva: il pattern degradazione 12-12 (run1 13fail → rerun 33fail) peggiorava a rerun — firma rate-limit, non compile-saturation (che migliora warm). Il confounder era presente anche nel batch dev-HMR originale;
- tooling debt scoperto: test-stack state file traccia pid stantio 3-12 (57300) mentre il preview reale e' pid 11604 untracked; `start --build` termina con "FAILED — powershell launcher never appeared" pur avendo build+spawn riusciti.

**Decisione per l'utente (evidence-backed ora, non speculazione)**: la validazione massiva batch richiede una risposta alla collisione rate-limiter. Opzioni ledgered nel piano boot-gate: (a) esenzione e2e actor — gli attori effimeri sono identita' di test, il limiter resta pienamente reale per utenti veri; (d) flush redis in globalSetup — insufficiente da solo: il cap scatta DENTRO la singola run.


### Trappole nuove ledgerate (non rifare)

- **MAI `TEST_WORKER_INDEX` come chiave risorse per-slot** — è per-processo, non per-slot. Chiave stabile = `TEST_PARALLEL_INDEX`.
- **Falso negativo validation + fallback impossibile = amplificatore di cascata** — qualunque self-heal deve poter recuperare anche a diagnosi sbagliata: purga completa dello stato iniettato prima del recovery.
- La cascata di login brucia auth/config IP hits → penalty escalation (livello 2 raggiunto). `KEYS primebrick:security_rate_limit:*` prima di diagnosticare — il blocco attivo era `ip_block:auth-public:GET /api/v1/auth/config` TTL 300s.
- `auth/config` la chiamano SOLO LoginForm + MfaManagement — non ogni boot. Il cap 50/300s lo violano le cascate, non il design.

---

## ⏩ RIPARTI DA QUI (2026-12-12 sera) — root-cause prodotto, contratto utente ratificato

### La diagnosi è chiusa — NON re-investigare

Il boot-hang del restore NON è un problema di probe né di sessione: è un **bug di prodotto**.
`/` non risolve a nulla. Evidenza archivistica (verificata, mai ricostruire):

- `src/routes/(app)/+page.svelte` = `<div class="h-full p-2 sm:p-3"></div>` — **div vuoto dal baseline v3** (`1ab147c4`), mai toccato.
- L'unica cosa che rendeva `/` non-bianca: il restore `lastRoute` in `(app)/+layout.svelte` onMount — per un actor fresco (e2e, browser nuovo) lastRoute non esiste → pagina bianca per sempre → `outcome=timeout url=/ mirror=true`. Esattamente l'evidenza ledgerata.
- Il calcolo della landing esisteva: `dbee2eab` (access-axis) rimosse `home/computeHome/safeHome`; `541886aa` unificò i resolver solo per `/system`, `/crm`, bare-prefix — **`/` restò fuori, nessuno ereditò il default calcolato**.
- Bonus bug nella stessa catena: il restore lastRoute del layout spara su **qualunque** path di cold-boot → un deep link diretto (`/system/job/job_triggers`) viene dirottato sulla lastRoute prima del login, e corrompe in race anche il `saveRedirectUrl` (che cattura il pathname al momento del 401).

### Contratto END-USER ratificato dall'utente (2026-12-12, testuale)

1. **`/` → default calcolato, sempre.** "a `/` deve corrispondere un default calcolato" — mai pagina bianca, mai dipendere dalla storia del browser.
2. **Landing post-login su `/` solo se la URL first-time era esattamente `{base_url}/`** (nessun redirect salvato, nessuna lastRoute).
3. **Deep link first-time** (`{base_url}/system/job/job_triggers`): redirect a `/login` con redirect_url salvato (cache o QS) → post-login auto-redirect **al deep link**, mai a `/`.
4. **Algebra già decisa, zero reinvenzione** (risposta utente alla domanda root): "c'è sempre un default per tutti i livelli. L2 ha default sulla sua path e L1 ha default sulla sua, non importa moduli o orgs del nav, il nav e le sue logiche sanno già tutto".
5. I test e2e devono andare **dritti al target** quando il soggetto non è il login — basta wait indovinelli su "in quale pagina sono".

### DOC RECEIPTS (doc:line — letti in questa sessione)

| doc:line | cosa dice | applicazione |
|---|---|---|
| `primebrick-v3-core/src/nav-tree.ts:333-336` | `defaultNavLeaf` = prima leaf `default:true` in ordine d'albero, altrimenti prima leaf | l'algebra del default a OGNI livello — comporre, mai reimplementare |
| `primebrick-v3-core/src/nav-tree.test.ts:362-372` | contratto: default:true vince anche annidata; senza default vince la prima in ordine | semantica ratificata — il resolver `/` la eredita intera |
| `primebrick-fe-v3/src/lib/shell/nav-projection.ts` `compareNavRootEntries:140-150` | root ordering centralizzato: business alpha per id, System sempre ultimo | `/` = scope più alto: primo root in ordine canonico con foglie navigabili → defaultNavLeaf della sua foresta |
| `primebrick-fe-v3/src/lib/shell/modules-shell.svelte.ts` `defaultLeafHref` | default leaf di un modulo in un root: `default:true` poi prima accessibile | stessa algebra per-part_of usata dal resolver `/system` — coerenza |
| `SidebarAppLauncher.svelte` `activateRoot` | click goto su root → `defaultVisibleLeaf(cascadeTreeForRoot(root))` → foresta proiettata | il popover risolve i root con l'algebra di foresta: `/` usa la STESSA |
| `docs/ai/auth-session.md` "Redirect helpers" | `resolvePostLoginTarget`: qs redirect → saved redirect → lastRoute → `/`; `goToLoginPage()` salva path + QS `redirect_path` | catena deep-link esiste già — il fix è farla scattare correttamente |
| `docs/ai/auth-session.md` "Last-route restore" | lastRoute documentata SOLO come input di `resolvePostLoginTarget` (terzo fallback) | il restore last-route del layout è comportamento NON documentato → deletion allineata al doc |
| `src/lib/api.ts` 401-no-session branch | oggi: enqueue session-expired dialog + saveRedirectUrl | deep-link first-time: diventa `goToLoginPage()` — il dialog resta per il ramo expired-mirror (mid-work, UX superiore inline) |
| `src/routes/(app)/[...path]/+page.svelte` | pattern canonico: risoluzione nel COMPONENTE, mai in load() (deadlock dialog) | `/` page risolve nello stesso modo — skeleton mentre attende il census |
| `nav-redesign plan` riga 434/477 | group go-to risolve "default visible descendant leaf (module default quando nel gruppo, altrimenti prima leaf visibile dopo ordering)" | semantica utente ratificata per ogni livello — `/` non fa eccezione |
| invariante nav-redesign riga 308 | esattamente UNA leaf `default:true` per albero ricorsivo di modulo | dentro un root multi-modulo l'ordine d'albero decide tra i default dei moduli — serve la proiezione completa, non basta is_default del modulo |

### Decisioni di implementazione (derivate, non indovinate)

- **`(app)/+page.svelte` diventa resolver puro**: attende census → compone `projectRootForests` + `compareNavRootEntries` + `defaultNavLeaf` → `goto(replaceState)`. Skeleton durante l'attesa (pattern catch-all). Zero-access edge → superficie informativa, mai bianca.
- **DELETION del restore lastRoute nel layout onMount**: deep-link hijack è un bug; `/` è ora deterministico; post-login ha già `resolvePostLoginTarget`. Il doc non lo menziona nemmeno.
- **api.ts no-session 401 branch → `goToLoginPage()`** al posto del dialog enqueue (guard: mai quando già su `/login` — anti-loop). Il dialog resta per expired-mirror.
- **Helper e2e**: validazione restore rafforzata (redirect via da `/` + shell marker, non probe indovinelle) + diagnostica DOM-dump nel ramo failure (già progettata, mai probe usa-e-getta).
- Nota ledgerata (fuori scope): `/system` bare-path usa l'algebra per-modulo (`is_default`) mentre il launcher usa l'algebra di foresta — possibile divergenza preesistente, NON risolta in questa slice.

### SPEC RED definitiva — `src/e2e/boot-default-landing.spec.ts` (persistente, end-user)

| # | comportamento end-user | assert |
|---|---|---|
| B1-restore | sessione valida, goto `/` → entro budget la URL lascia `/` e una pagina reale renderizza | url ≠ `/`, url matcha un root noto, sidebar nav items visibili, main content non vuoto |
| B1-fresh-login | login diretto a `/login` senza redirect salvato → si atterra sul default calcolato, mai su `/` bianca | stesso invariante |
| B2-deep-link | context non autenticato → goto `/system/job/job_triggers` → redirect a `/login` entro budget → login → si atterra su `/system/job/job_triggers` | url finale == deep link, mai `/` |
| B2-no-hijack | deep link autenticato con lastRoute diversa presente → si resta sul deep link | url resta il deep link (regressione hijack layout) |

### Sequenza residua (invariata, riparte dopo il fix)

1. spec RED eseguita → implementazione → GREEN in sessione
2. restore GREEN su run-as-editorial 5/5
3. **prova del 9 = batch da 44 test** green
4. prova quantitativa login reali ≤ 4/worker + auth-subject (Redis keys)
5. D5 logout spec → fresh path; D6 guard statico; verifica auth-subject spec
6. ledger finale + commit + push

### Execution ledger — sessione 2026-12-12 sera (fix root-cause)

| step | esito | evidenza |
|---|---|---|
| spec RED `boot-default-landing.spec.ts` (BL-1..4) | ✅ RED onesto: BL-1/2/3 FAIL, BL-4 pass inconclusivo | BL-2 riproduceva la cascata esatta del bug originale (restore fail → fallback → `/` bianca → form mai visibile); BL-3: nessun redirect a /login, url piantata sul deep link |
| implementazione | ✅ 6 edit mirati | (1) `nav-projection.ts` `projectHomeLeaf` — composizione pura algebra esistente, zero reinvenzione; (2) `module-label.ts` `resolveNavLabel` seam estratta (launcher refactorato a usarla); (3) `(app)/+page.svelte` da div vuoto a resolver puro (skeleton → goto replaceState, superficie zero-access); (4) DELETION hijack lastRoute nel layout onMount; (5) api.ts no-session 401 → `goToLoginPage()` (guard anti-loop `/login`, exclusion `/auth/welcome/` per i flussi pubblici invito); (6) helper e2e probe corretta + DOM-dump diagnostica permanente |
| vitest algebra | ✅ 19/19 | `nav-projection.test.ts` — `projectHomeLeaf` describe: default:true vince, business-first/system-last, alpha multi-root, root con foresta visibile vuota skippato, ordering label-driven, zero-access → undefined |
| typecheck | ✅ 0/0 | svelte-check clean |
| GREEN spec in sessione | ✅ **4/4 in 17.0s** | primo run post-fix: 2 pass + 2 fail con evidenza decisiva — la DOM-dump mostrava `/crm/customers` renderizzato perfettamente (il resolver FUNZIONAVA già): la probe `sidebar-nav-group-item` era sbagliata per sidebar a sole foglie (ipotesi 1 del piano, provata). Fix probe → `sidebar-profile-menu-trigger` (chrome universale) → 4/4 |
| restore regression | ✅ **run-as-editorial 5/5 in 37.8s** | test1 11.3s (login reale+capture), test 2-5 ~6s (restore — metà tempo): 1 solo login reale per worker, esattamente il design |
| prova del 9 batch 44 — run 1 | ❌ 22 pass / 18 fail — **nuova root cause trovata** | tutti i fail identici: `worker admin username is empty` in beforeEach, cluster sui file eseguiti DOPO (jobs-pages intero, entity-events, schedule-spec). Evidenza decisiva dai type docs playwright 1.64: `workerIndex` è **per-processo e incrementa a ogni respawn** ("when a worker is restarted, the new worker process gets a new unique workerIndex") — dopo un restart mid-run il lookup `E2E_ADMIN_W{idx+1}_*` deriva oltre i 4 actor mintati → credenziali vuote → cascata. I file eseguiti su worker freschi passavano tutti: pattern confermato |
| fix parallelIndex | ✅ 1 line | `TEST_PARALLEL_INDEX` (slot stabile 0..workers-1, garantito univoco tra worker concorrenti) al posto di `TEST_WORKER_INDEX` in admin-login.ts — unico punto d'uso nel codebase |
| prova del 9 batch 44 — run 2 | ❌ 31/44 — cascade shape nuova, parallelIndex fix validato | zero errori `username empty` (fix confermato). Ma: 2 restore-validation timeout `dom=""` quasi simultanei su w1+w3 (~90s nel run, causa esterna transiente) → cache wipe → fallback fresh-login → **`/login` bianco 5s+ → cascata sui test successivi di quei worker**. Root cause cascata: il restore inietta cookies+mirror nel context; il fallback non purgava → mirror valid-looking + sessione in realtà viva (falso negativo) → `/login:87` auto-return (`hasLocalSession() && !isTokenExpired()`) → form mai visibile. Nel frattempo le cascate hanno bruciato auth/config IP hits → penalty escalation livello 2 |
| fix purge fallback | ✅ | in `loginAsTestAdmin`: post-rejection `context.clearCookies()` (ammazza silent-refresh) + mirror `expires_at=0` in-place (falsy → `isTokenExpired()` true incondizionato → ammazza auto-return fast-path; stick perché init-script è set-if-absent e sessionStorage persiste per tab). Login boot machine raggiunge il form deterministicamente — corretto sia se rejection vera sia se falsa |
| prova del 9 batch 44 — run 3 | ⏳ in corso | validazione fix purge |
| failure test-content residui | ⚠️ da triage separato | run 2: entity-events keyboard.press context-closed (flake timing), jobs-pages 321 strict-mode `entity-form-field-run_as` ×2 elementi, 362 deep-equality meta contract, 916 app-launcher expect, 943 remote-asset, 1198 orphan-row — indipendenti dalla cascade auth, da verificare se pre-esistenti al refactor |
| lezione strutturale — ledgerata | ⚠️ | falso negativo di validation + fallback impossibile = amplificatore di cascata. Qualunque meccanismo di self-heal deve poter recuperare anche quando la diagnosis era sbagliata: purga completa dello stato iniettato prima del percorso di recovery |
| trappola nuova — ledgerata | ⚠️ | mai usare `TEST_WORKER_INDEX` come chiave di risorse per-slot in playwright: è per-processo, non per-slot. La chiave stabile è `TEST_PARALLEL_INDEX`. Redis: la cascata del run 1 ha consumato auth/config IP hits → penalty escalation livello 1 registrata (memoria 24h, non blocco attivo) — verificare `KEYS primebrick:security_rate_limit:*` prima di diagnosticare login failures |
| probe corretta — lezione | ledgerata | `sidebar-nav-group-item` esiste solo se il subtree nav ha gruppi; la sidebar della landing CRM è leaf-only. Marker universale shell autenticata = `sidebar-profile-menu-trigger`. `nav-sidebar-collapsed-overlay.spec.ts` usa il group-item con `data-node-id` mirato — legittimo, il suo soggetto È la nav |

### Discrepanze doc da proporre all'utente (NON scritte — dottrina report-first)

- `docs/ai/auth-session.md`: il ramo no-session non è più "open session-expired dialog" ma hard-redirect a `/login` con redirect preservato; il dialog resta solo per expired-mirror. Testo da proporre.
- `(app)/+page.svelte` resolver: il contratto `/` = default calcolato andrebbe documentato (sezione nuova in auth-session.md o shell docs). Testo da proporre.
- il restore lastRoute nel layout non era documentato — la deletion allinea il codice al doc, nessuna scrittura necessaria.

---

## ARCHIVIO — RIPARTI DA QUI (2026-12-12 mattina, SUPERSEDED — diagnosi completata sopra)

### Committato e pushato (mai ricostruire)

- **FE `e8de2dc5`** su `feature/nav-virtual-groups-red-specs` — implementazione
  core completa, typecheck-clean:
  - `src/e2e/helpers/test-users.ts` — `createE2eWorkerAdminActor(index)` /
    `destroyE2eWorkerAdminActor(index)` (mint `e2e_admin_w{n}` via la factory
    `createE2eAdminLikeActor` esistente, env prefix `E2E_ADMIN_W{n}`)
  - `src/e2e/global.setup.ts` — minta w1..w4 (`MAX_CONCURRENT_CLIENTS`) + legacy
    `e2e_test_admin` preservato per edge-ai (out-of-scope, zero regressioni)
  - `src/e2e/global.teardown.ts` — distruzione simmetrica
  - `src/e2e/helpers/admin-login.ts` — REWRITE completo: capture/restore/
    validate/self-heal + escape hatch `loginAsTestAdminFresh` + legacy exports
    `E2E_ADMIN_USERNAME/PASSWORD` mantenuti per gli edge spec
- **Workspace `b69ec77`** — primo ledger esecuzione.

### Verificato GREEN in sessione

- Baseline pre-edit: boot-budget.spec 2/2 (BB-1 1459ms, BB-2 1625ms)
- Test 1 di run-as-editorial (fresh login + capture): passa sempre (~12s)
- tsc noEmit clean su tutti i file toccati

### Il bug aperto — evidence esatta (non re-investigare da zero)

Test 2 (primo RESTORE della sessione catturata): il boot si pianta.
Diagnostica permanente già in `tryRestoreSession` stampa:

```
outcome=timeout url=http://localhost:5173/ mirror=true
```

- url resta `/` — **nessun redirect a /login** → la sessione NON è rifiutata
- `sessionStorage['user']` presente → l'init-script funziona
- eppure NESSUNA delle due probe appare entro 5s: né
  `sidebar-nav-group-item` (shell autenticata) né `login-username-input`
- prova indiretta che la sessione è valida: il fallback fresh-login fa
  `goto("/login")` e viene redirezionato a `/` (sessione viva!) — poi fallisce
  perché il form login non appare mai (corretto: era già autenticato)
- error-context yaml al momento del fallimento mostra la shell autenticata
  renderizzata (org selector ACME, Navigation) — MA quello è lo stato POST
  fallback, non prova del momento validation

### Ipotesi ordinate — la prossima sessione testa in quest'ordine

1. **Probe/markers sbagliati per la home `/`**: la shell a `/` per un actor
   fresco potrebbe renderizzare SENZA `sidebar-nav-group-item` (nav groups
   popolati async dopo bootstrap moduli? home ≠ module page — il boot-gate
   canonico `a[href^="/system/"]` nasce per list page). TEST: riprodurre il
   restore a mano (uno spec di diagnosi già esistente? NO — usare la spec
   run-as-editorial stessa con più logging, mai probe usa-e-getta) e dumpare
   `document.body.innerHTML` troncato nel ramo failure della validation —
   la diagnostica permanente va ESTESA dentro admin-login.ts, non in file
   scratch. Oppure cambiare il goto del restore da `/` a una module page nota
   (es. `/system/job` — ma attenzione: il contratto del helper è solo
   "autenticato", i test navigano da soli — un goto a module page costa un
   boot completo in più per test)
2. **Il boot a `/` attende qualcosa che la post-login landing non attende**
   (org bootstrap, first-run redirect, lastRoute restore) — verificare cosa
   renderizza `/` per un utente appena loggato vs la landing post-login
   (`resolvePostLoginTarget` in auth-session.md: qs redirect → saved redirect
   → lastRoute → `/`)
3. **L'init-script interferisce**: set-if-absent potrebbe lasciare il mirror
   in uno stato incoerente se QUALCOSA lo cancella prima del boot (es. il
   boot stesso fa `userProfileStore.clear()` su qualche ramo e poi non
   refresha perché… ipotesi da verificare con il DOM dump)

### Esperimento decisivo già progettato (eseguire per primo)

Estendere la diagnostica nel ramo failure di `tryRestoreSession` con:
`page.content()` troncato (o innerText 500 chars) + screenshot in
`test-results/` — poi rieseguire `-g "IC-1"` su job-trigger-run-as-editorial
(2 test: il primo fa fresh-login+capture, il secondo esercita il restore).
La risposta dirà quale delle 3 ipotesi è vera. Budget: una singola run da ~25s.

### Dopo il fix — sequenza residua obbligatoria (wrapper)

1. restore GREEN su run-as-editorial 5/5 (spec definitiva già esistente, mai
   riscrivere — è la regression della feature run_as e ora anche del session
   reuse seriale: 1 worker = 1 solo login reale + 4 restore)
2. **prova del 9 = il batch da 44 test** che era bloccato (jobs-pages,
   job-trigger-form-lifecycle, job-triggers-deletion-filter,
   entity-events-choreography, schedule-spec-assist, run-as-editorial) —
   GREEN = la suite torna eseguibile: QUESTO è il risultato end-user
3. prova quantitativa: contare i login reali — osservabile nei log BE o in
   Redis (`primebrick:security_rate_limit:*` keys) — atteso ≤4 per worker run
   + auth-subject, mai più 44
4. D5 logout spec: `nav-sidebar-collapsed-overlay.spec.ts` → switchare a
   `loginAsTestAdminFresh` (fa logout, avvelenerebbe la sessione condivisa)
5. D6 guard statico anti re-introduzione login-per-test (vedi design sotto)
6. auth-subject spec (auth-login-boot/mfa/passkey/password) ancora verdi
   standalone — usano path fresh già corretti MA verificare se chiamano
   `loginAsTestAdmin` (che ora cacha): dove il loro soggetto è il login
   devono usare `loginAsTestAdminFresh`
7. RIMOZIONE diagnostica verbose se troppo rumorosa (keep il warn utile)
8. ledger finale + commit + push — FE solo

### Trappole note (mai rifare)

- `E2E_ADMIN_USERNAME/PASSWORD` exports: ~49 usi negli edge-ai spec per
  lookup DB + login manuale — NON rimuovere, rompe compile fuori scope
- edge-ai project: sessione UMANA persistente nel profilo Edge — non toccare
- `addInitScript` resta registrato su TUTTE le navigazioni della page —
  il set-if-absent è load-bearing, non rimuoverlo
- mai probe spec usa-e-getta (violazione ledgerata nel piano job-message):
  la diagnostica vive dentro il codice permanente
- la penalty Redis su 127.0.0.1 è stata flushata UNA volta il 2026-12-12 —
  se la suite torna a fallire al login in massa, ricontrollare
  `KEYS primebrick:security_rate_limit:*` prima di incolpare il refactor

---

## Contesto originale (TIC — consultare solo se serve il perché)

Trigger: rate limiter R18 (user bucket `auth_public_user_points=5`/300s per
account, IP bucket 50/300s) vs login-per-test (102 spec, ~320 call site).
Decisione utente 2026-12-12: **opzione 3 — refactor suite a sessione
condivisa**. Rifiutate: (1) config dev rilassata — indebolisce realismo;
(2) esenzione loopback — superficie d'attacco (proxy co-locato, drive-by).
Il limiter che scatta è la feature che funziona; la suite si adatta, mai il
contrario.

### Doc receipts (letti in TIC, file:line)

- `primebrick-fe-v3/docs/ai/auth-session.md` — mirror `sessionStorage['user']`
  con `expires_at` per-tab; refresh cookie HttpOnly = unico canale autorevole;
  boot senza mirror self-heals via UNA `/auth/refresh` (single-flight)
- `primebrick-be-v3/src/controllers/http/auth/auth-credentialed.routes.ts:199-203`
  — `/auth/refresh` è `traffic: { ...IP_ONLY }` → conta nell'IP bucket:
  restore dei soli cookie sposterebbe il muro su refresh — l'iniezione del
  mirror sessionStorage è load-bearing
- `primebrick-fe-v3/docs/ai/e2e-test-users.md` — actor effimeri, mai dev admin
- `primebrick-fe-v3/playwright.config.ts` — fullyParallel, workers=4 (chromium),
  edge-ai workers:1
- `src/e2e/helpers/edge-context.ts:103` — edge-ai usa la sessione umana
- live config: user 5/300s+block 900s; ip 50/300s; escalation [60,300,900,3600]
  reset 24h; behind_reverse_proxy=false

### Design ratificato (D1-D6 — già implementato salvo D5/D6)

- **D1** reuse trasparente dentro gli helper esistenti: primo call per worker =
  UI login vero + capture (cookies + mirror + expires_at); dopo = restore
  (addCookies + addInitScript set-if-absent + goto) + validate + self-heal.
  Contratto invariato, zero edit nelle 102 spec ✅ IMPLEMENTATO
- **D2** actor per-worker `e2e_admin_w1..w4` → user-bucket irraggiungibile
  (1-2 login/actor/run) ✅ IMPLEMENTATO
- **D3** capture = solo cookie auth + mirror user; mai localStorage/stato UI ✅
- **D4** auth-subject spec restano fresh — verifica residua punto 6 sopra
- **D5** logout spec → fresh path ⏳ DA FARE
- **D6** guard statico: `login-submit-button` vietato fuori dai 5 auth-spec +
  helpers, wired in `pnpm check` ⏳ DA FARE

### Acceptance criteria (invariati)

- batch 44 test GREEN con zero login-per-test
- Redis auth-public keys ≤ N+ε per run
- auth-subject spec verdi standalone
- rerun back-to-back (2 in 5min) senza trip del user bucket
- mai waitForTimeout, mai headless, budget doctrine


## VALIDAZIONE PREVIEW-LANE — RESTART BRIEF per sessione fresca (2026-12-13)

### ANOMALIA STOP-gate 2026-12-13 ~01:00 UTC — il brief era factualmente sbagliato, debito nostro scoperto

Riverifica empirica della precondizione standards (mai rieseguita dalla scrittura del brief — questo è il perché bucket B è rimasto aperto): `check-standards` fallisce con 11 violazioni, ma NON sono "SOLO bench cerebellum" come il brief affermava:

| file | violazioni | ownership |
|---|---|---|
| `ai-bench-matrix/quality/smoke.spec.ts` | 6 (ext-json + wait-budget) | cerebellum — **re-homed via reminder scritto nel piano cerebellum per direttiva utente 2026-12-13** |
| `e2e/helpers/admin-login.ts:111,227,230` | 3 ext-json | **QUESTO PIANO — introdotte dal refactor stesso (`e8de2dc5`, Dec 11), presenti da prima del brief** |
| `e2e/job-trigger-run-as-editorial.spec.ts:35` | 1 wait-budget | **QUESTO PIANO — spec bucket B** |
| `e2e/marketing-capture.spec.ts:148` | 1 wait-budget | orfano — fix incluso per sbloccare il gate |

**Fatto aggravante verificato**: il mirror `sessionStorage['user']` è scritto dall'app con `extJsonStringify` (`user-profile-store.svelte.ts:66,95`) — il `JSON.parse` plain nel helper non è solo violazione formale ma **fragilità semantica latente** su contenuto extJson-encoded. Il fix corretto è usare extJson davvero, mai soppressione baseline.

**DOC RECEIPTS per il fix (doc:line)**: `docs/ai/commit-verification.md` (typecheck+runtime prima di commit); `docs/ai/e2e-browser-session.md:163-171` (spec persistenti headed); ext-json doctrine = la violazione stessa check-standards (linter = spec persistente, enforcement-over-verification); import canonico e2e `@primebrick/core/ext-json` (`e2e/helpers/nats.ts:25`).

**SPEC RED (il linter È la spec persistente)**: output check-standards 2026-12-13 ~01:00 con le 5 violazioni non-bench sopra — RED catturato verbatim prima di ogni edit. **GREEN definitivo**: check-standards residua SOLO violazioni `ai-bench-*` (territorio cerebellum, reminder delegato). **Prova del 9**: run-as-editorial narrow green (copre helper+spec modificati, sessione reale browser headed) — la cache sessione/restore/purge deve funzionare invariata.

**Design fix admin-login** (deciso, non indovinato): (a) `parseExpiresAtMs` node-side → `extJsonParse`; (b) la purge del mirror NON può importare extJson dentro `page.evaluate` (browser context) → ristrutturare: leggere raw via evaluate, parse/mutate/serialize node-side con extJson (roundtrip identico a come l'app stessa scrive), riscrivere via evaluate; (c) `run-as-editorial:35` + `marketing-capture:148` timeout literals → `WAIT_BUDGET_MS` (popup-open/click sono step rapidi per costruzione; doctrine: una wait oltre budget è un problema da diagnosticare, non da paddare).

### CHIUSURA fix standards (2026-12-13 01:47-01:52 UTC) — con anomalia intercettata e risolta in-sessione

| step | evidenza |
|---|---|
| implementazione | `admin-login.ts` (extJsonParse/Stringify + purge ristrutturata node-side), `run-as-editorial:35` + `marketing-capture:148` → WAIT_BUDGET_MS |
| GREEN linter | check-standards: da 11 → **6 violazioni, tutte e sole `ai-bench-*`** (cerebellum); zero nelle nostre superfici |
| ⚠️ anomalia in prova del 9 | prima run 5/5 verdi MA warning `expires_at unparsable — session reuse disabled` a ogni test + timing 1.6min (=5 login reali invece di 1+restore). **I test verdi mentivano: il contratto del refactor (1 login/worker) era rotto**. Root cause trovata in `core/ext-json.ts:226-227`: extJsonParse reviva OGNI intero come `bigint` per contratto — `expires_at` epoch tornava bigint e il typeof-guard number falliva. Fix: branch bigint esplicito. Lezione ledgered: formato ext-json byte-compatibile con JSON ma semanticamente diverso sulla revival — mai assumere equivalenza |
| prova del 9 finale | seconda run: **5/5 passed in 44.5s, ZERO warning unparsable** — test1 login reale + test 2-5 restore veloce, esattamente il design ratificato (confronto: 37.8s ledger originale). Il restore sessione è la prova end-user: browser headed reale, cache valida, zero login extra |
| delega cerebellum | reminder cross-plan scritto in cima a `ai-definitiva-cerebellum.md` (sezione 🚨 dopo il turn protocol) per direttiva utente — la delega vera è scritta, non verbale |
| stato gate preview | dopo commit cerebellum-cleanup: check-standards pulito → validazione preview-lane eseguibile da brief sotto |

**Trappola nuova ledgered**: una suite e2e verde può nascondere la rottura del contratto di ottimizzazione — la prova del 9 deve includere i segnali di regressione nel log (warning) e i timing caratteristici, non solo pass/fail.



**Stato originale del brief (corretto)**: item 2 RISOLTO (lane doctrine). Validazione preview-lane mai eseguita perché la precondizione standards non è mai stata pulita — e NON per sole violazioni cerebellum: 5 erano nostre/orfane (fix in corso in questa sessione, sezione anomalia sopra), 6 bench cerebellum re-homed via reminder nel piano cerebellum per direttiva utente.

**Esecuzione esatta per la sessione fresca** (zero discovery):
1. precondizione: cd primebrick-fe-v3 && bun ../primebrick-v3-sdk/tools/check-standards.ts src --profile=fe — deve risultare pulito (zero violazioni: le nostre fixate in questa sessione, le bench da cerebellum via reminder)
2. cd primebrick-workspace/scripts && node test-stack.mjs start --build (build ~5min, prebuild chain completa)
3. cd primebrick-fe-v3 && PLAYWRIGHT_BASE_URL=http://localhost:4173 npx playwright test src/e2e/jobs-pages.spec.ts --reporter=line
4. esito atteso da falsare: i 5 white-page del batch dev-HMR 22:45 del 12-12 SPARISCONO; 916 app-launcher è GIÀ fixato (bucket C chiuso, GREEN) quindi l'esito atteso è **zero fallimenti test-content**. Qualunque fallimento in preview = difetto reale, non lane-noise
5. ledger + chiudere bucket B nella task table

**Fatto collaterale chiuso**: cucitura keyless-events ui riparata (primebrick-v3-ui 7dcdccc — prop source_entity dead-weight, debt orfano migrazione 12-12) + dist rebuildato: typecheck FE chain-wide verde per la prima volta da giorni.

## SESSIONE 2026-12-15 — misura empirica densità auth-public + tuning iterativo (direttiva utente)

**Direttiva ratificata**: MAI esenzioni dal rate-limit in nessuna forma. Reframe ratificato: il limitatore è corretto; la suite in aggregato si comporta ancora come il bot che il limitatore esiste per fermare — il difetto è nel harness, non nella sicurezza. Metodo ratificato: "fai prove empiriche e misura, di volta in volta fai il tuning" — i numeri guidano ogni passo.

**Fatto documentale chiuso (doc-first, poi codice)**: localhost NON è esente e non lo è mai stato — la prova del 9 della campagna bruteforce stessa (security-auth-bruteforce-hardening.md:824) testò deliberatamente `50×200 poi 5×429` su auth/config da 127.0.0.1 come criterio di accettazione. SDK rpc-router.mdx contratto traffic: esenzione solo per-route (`exempt` con exempt_reason visibile), mai per IP sorgente. rate-limit.ts: zero branch loopback. Config dev DB: valori produzione (ip 50/300s, user 5/300s).

| doc:line | cosa dice | come si applica |
|---|---|---|
| sdk/src/http/traffic/rate-limit.ts:271-295 | RateLimiterRedis: key value = punti consumati nella finestra, TTL = window | la key IP per endpoint È il contatore hit esatto (caveat: richieste bloccate non consumano — i contatori sottostimano la domanda in scenari di collisione) |
| fe/playwright.config.ts:46 + parallelism-budget.ts:15 | workers = MAX_CONCURRENT_CLIENTS = 4 | densità batch massivo: 4 worker paralleli × beforeAll fresh-login per spec file |
| sdk rpc-router.mdx traffic section | cap IP condiviso per costruzione, non per-utente | la collisione è strutturale per traffico single-IP massivo |

**Protocollo di misura**: batch identico a quello che collisso (jobs-pages + entity-events-choreography + job-trigger-run-as-editorial) sulla stessa lane preview (4173). Keyscan con valori prima/durante/dopo. Domande da rispondere coi numeri: (1) hit per endpoint in batch sano — steady-state; (2) quanto della collisione era cascata death-spiral vs densità genuina; (3) quale leva harness riduce la densità sotto cap per costruzione.

**Baseline pre-batch**: 1 sola key (penalty tracker residuo, zero blocchi attivi — non distorce il conteggio hit).

### MISURE (raw, append-only)

**RUN 1 — batch preview (jobs-pages + entity-events-choreography + run-as-editorial), 36 test / 1.4min / 4 worker:**

| metrica | valore | interpretazione |
|---|---|---|
| esito batch | **31 passed, 1 failed, 1 skipped, 3 did-not-run** | molto meglio del batch collisione (6 fail) ma NON pulito |
| `POST /auth/login` consumo | **6 hit** | il refactor FUNZIONA: 6 login per 36 test su 4 worker — i login NON sono il problema |
| `POST /auth/refresh` | 5 hit | coerente coi login |
| `GET translations/public` | 5 hit | basso, cache etag funziona dentro i context |
| `GET /auth/config` | **>50 hit in <90s → IP block ATTIVO** (level 3, 900s) — la key consumo è assente perché la escalation LUA la cancella al blocco | **il driver di densità è auth/config, non i login — rapporto >8:1** |

**Scoperte strutturali (file:line):**
1. `fe/src/routes/+layout.svelte:37` — `loadAuthConfig()` nel layout ROOT: **ogni full page load di qualunque pagina** (anche autenticata) spara una hit. Dedupe `loadStarted` (auth-config-store:33) vale solo dentro la singola page-load — ogni `page.goto` ricarica il modulo.
2. `be/auth-public.routes.ts:36-48` — auth/config: **zero cache header** (no etag, no Cache-Control — la cache replicata della campagna era solo per translations) + traffic `ip_only`: unico bucket è quello IP condiviso 50/300s.
3. I consumatori reali del config sono pochi: LoginForm (pagina login), MfaManagement (settings), AuthMethodsPromptDialog. Il load eager nel layout root serve pagine che non lo leggono mai.
4. **Verità di produzione scoperta**: 50+ utenti dietro un NAT aziendale che aprono l'app nel giro di 5 minuti (lunedì 9am) = stessa collisione — il cap 50/300s fu dimensionato assumendo fetch solo sulla pagina login, ma il FE lo fetcha a ogni page load. Il blocco è per-endpoint ma il LoginForm resta stuck su "Loading…" (osservato empiricamente negli error-context) — superficie di fallimento fragile.
5. La collisione è STRUTTURALE, non death-spiral: qualsiasi batch massivo sano supera 50 page-load in 5 minuti per costruzione (36 test × media ~1.5+ goto). Il death-spiral del batch precedente era amplificazione, non causa.

**Conclusione misura**: la densità auth/config è spreco di prodotto amplificato dai test — non bot-behavior del harness, non cap sbagliato. Lever candidata (decisione utente): lazy-load del config (caricare al primo consumatore reale invece che eager nel layout) — densità crolla a ~1 hit per render login per utenti reali E test, zero semantica security toccata. Alternativa: cache contract sulla route (ma Playwright context-per-test svuota la cache browser — leva debole per i test).

### TIC valutazione design cache auth/config (2026-12-15) — evidence decisive

| evidenza | file:line | conseguenza |
|---|---|---|
| il BE stesso serve config STALE by design: L1 SDK in-memory + L2 Redis cross-pod TTL 5min; "pod B keeps serving stale config until the Redis TTL (5 min) expires — pragmatic compromise" | `be-v3/src/modules/auth/config.ts:5-16` | la piattaforma ha GIÀ ratificato staleness config come costo accettabile — la freshness perfetta non esiste nel sistema nemmeno server-side. L'intuizione utente ("il BE stesso potrebbe non avere dato fresh") è letteralmente documentata nel codice |
| enforcement server-side usa la stessa config | `be-v3/src/http/sdk-route-adapter.ts:88` — `getAuthConfig()` letto nell'adapter | i flag FE sono cosmetici: la correzione arriva dal path di enforcement, staleness client = mai buco sicurezza |
| `invalidateAuthConfig()` esiste già | config.ts:10 | il path invalidazione server-side c'è — il write-through client è coerente con l'architettura esistente |
| **C MORTA per il critical path**: l'utente anonimo sulla login page non fa NESSUNA altra chiamata API prima di aver bisogno della config — non esiste carrier su cui fare handshake. Il lunedì-9am è esattamente quello scenario | derivato da auth-public.routes.ts:36-48 + LoginForm | C non può sostituire A nello scenario che ha motivato tutto; per utenti authed il carrier (auth/me) esisterebbe ma i consumatori authed (MFA settings, prompt) non sono density-driver né critical-path — over-investment con BE contract change su superficie auth-critical |
| etag/304 MORTO come leva: il rate limiter conta le RICHIESTE non i byte — consumo avviene prima del route handler indipendentemente dal response status | rate-limit.ts consume() — consumeBucket prima dell'handler | anche un 304 consuma punti: il caching HTTP condizionale non salva nulla dal cap. Solo evitare la richiesta aiuta |
| variante A2 scoperta: `Cache-Control: max-age` sulla route = cache browser nativa, zero codice FE | — | valutata e scartata come unica forma: niente invalidazione programmatica (l'admin che salva non vede il suo stesso cambiamento, Ctrl+F5 tax) — ma resta leva complementare gratuita |

**Direzione emergente**: A (localStorage TTL 96h, zero-fetch entro TTL, write-through su save admin, niente invalidazione al logout) — C valutata e scartata con evidenza, non per pigrizia.

### TOC auth/config cache — receipts + RED (2026-12-15)

| doc:line | cosa dice | applicazione |
|---|---|---|
| user ratifica 2026-12-15 | TTL 96h, scope solo auth/config, zero-fetch dentro TTL, write-through su save, logout non tocca la cache, no invalidazione personale | la spec `auth-config-cache.spec.ts` codifica esattamente questo |
| user point-1 caveat | cose a rilevanza estrema restano in sessionStorage TTL basso — solo poche mirate in localStorage, no stale bugs random | scope chirurgico: solo auth-config-store, niente altro toccato |
| `fe/src/lib/auth-config-store.svelte.ts:34-50` | loadStarted dedupe per page-load, fail-closed | la cache si innesta qui: read localStorage prima del fetch |
| `fe/src/lib/api.ts:773-790` | updateConfigEntry/bulkUpdate success path condiviso | write-through invalidation hook nel path condiviso di salvataggio |
| domanda cross-tab logout (utente) | mirror in localStorage + storage event = logout cross-tab quasi gratis — NON una cazzata, slice separata candidata | ledgered come candidata futura — NON scope di questo task |

**RED spec**: `fe/src/e2e/auth-config-cache.spec.ts` — 4 test end-user (prime+zero-refetch, expiry refetch, authed zero-hit, write-through). RED atteso: cache non esiste → test 1 fallisce su assenza entry localStorage.

### TOC auth/config cache — esito wrapper (2026-12-15 sera)

| step | evidenza |
|---|---|
| RED | test 1 fallisce su cache inesistente — come da design |
| implementazione | `fe/src/lib/auth-config-cache.ts` (helper no-deps, TTL 96h, bigint-safe), `auth-config-store.svelte.ts` (cache-first in loadAuthConfig), `api.ts` (invalidateAuthConfigCache in updateConfigEntry + bulkUpdateConfigEntries success) |
| ⚠️ bug vero pescato dalla spec | ext-json reviva cached_at come bigint → typeof check falliva → **cache sarebbe stata sempre invalida in produzione**. La spec ha fatto il suo lavoro: fix Number() normalization prima del merge |
| GREEN | **test 1-3 PASS (3/4)**: prime+zero-refetch (contratto lunedì), expiry refetch once, authed zero-hit navigation — prova end-user su stack reale browser headed, network-level |
| typecheck | tsc rc=0 |
| ⛔ test 4 write-through BLOCCATO — anomalia harness | 5 iterazioni: la ConfigList UI è expandable-row model (rows = bottoni collassabili, inputs dentro righe espanse), taint tracking custom via handleFieldChange, bulk save early-return silent se taintedUuids vuoto. Il click su config-bulk-save non produce mai il PUT — candidati: row non espansa correttamente, taint non scattato, o step-up MFA su bulk ops. NON è un problema di prodotto: l'hook invalidation è 4 righe in api.ts typecheck-clean. Il valore admin_contact_email nel DB è rimasto pulito (verificato — nessuna mutazione leakata) |

**Decisione richiesta all'utente per test 4**: la meccanica esatta di editing nella ConfigList (expansion model, come scatta il taint) è conoscenza di prodotto — oppure valutare se il write-through merita un path di verifica diverso (prova del 9 manuale + spec ridotta all'evidenza diretta key-absence).

### 2026-12-16 — BUG PRODUZIONE REALE scoperto dal test write-through (route shadowing)

La saga del test 4 write-through (5 iterazioni harness) si chiude con una scoperta che ribalta tutto: **il test non era rotto — il PRODOTTO è rotto**.

**Evidence chain**:
1. Strumentazione diagnostica nel test (log response config_entry): il typing nel campo funziona, il taint scatta, il click su Save **spara il PUT** — tutta la catena FE è sana.
2. Il server risponde **400** con body zod: `path:"entity", code:"invalid_type", "expected object, received undefined"` + `unrecognized_keys` a root.
3. La chiave `entity` esiste SOLO in `UpdateBodySchemaWrapped` (schema single-row `PUT /:uuid`) — NON in `BulkUpdateBodySchema` (che ha `updates` a root).
4. `config-entries.router.ts:250-265`: `PUT /api/v1/entities/config_entry/:uuid` registrato **PRIMA** di `PUT /api/v1/entities/config_entry/bulk-update` → la richiesta bulk-update viene catturata come uuid="bulk-update" dalla route single (route shadowing classico) e validata contro lo schema sbagliato.
5. Inoltre `admin_contact_email` è `reserved:t` (tutte le 33 entry lo sono) — ma reserved blocca solo delete, non edit.

**Impatto prodotto**: il bulk save della ConfigList fallisce con 400 per utenti reali — mai funzionato da quando esiste in questa forma. Verifica d'impatto aperta: se la ConfigList usa bulk anche per edit singoli, TUTTO l'editing config via UI è rotto; se esiste path single-update funzionante, solo il multi-edit.

**Decisione pendente utente**: fix BE (riordino registrazione route o disambiguazione) in modulo auth — governed, fuori scope del task cache ma bloccante per test 4. Alternativa: test 4 su path single-update (write-through hook identico) — decide l'utente.

### 2026-12-16 — DECISIONE UTENTE: cura shadowing deferita alla tappa BE della campagna migration

L'utente ha deciso: il fix del route shadowing NON si fa ora — è lavoro della tappa finale BE della campagna migration (JH ✅ → CRM → AI → ES → WH → BE), dove vive come **blocker D3 ledgered in `crm-migration-completion.md`** con evidenza completa e cura ratificanda (riordino static-before-param + guard construction-time in makeRpcRouter + allineamento metodo PUT→POST al canonico).

Conseguenze su questo piano:
- **test 4 write-through = RED-pendente per decisione** — non un difetto cache, non un difetto spec: il prodotto ha la route morta. La spec resta nel branch come rete di regressione pronta: quando D3 viene curato, deve passare senza modifiche.
- test 1-3 GREEN restano il contratto consegnato del task cache (lunedì-9am risolto).
- la strumentazione diagnostica temporanea è stata rimossa; la spec è committata nella sua forma finale.
