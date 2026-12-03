# feat-test-host-preview-stack — e2e massivi contro vite preview (build prod-identica)

## Regola utente ratificata (2025-12-03, vincolante)
- test HMR: MANDATORI solo in fase TOC RED→GREEN — singola spec workers=1 o subset max 10 test, 1 alla volta
- test massivi post-TOC: MAI in dev-HMR — contro `vite preview` (build identica a prod, con TUTTI i check)
- nuovo script `test-host`/`test-servers` che avvia PREVIEW solo per FE, governato come dev-stack
  (state file, pid tree-kill, no orfani, finestra headed, log)

## Doc/code receipts
- dev-stack.mjs:44-53 — SERVICES array name/dir/port; state file per servizio; comandi start|stop|restart|status|reap
- dev-stack.mjs:5-12 — dottrina anti-zombie: state file pid+port+cmdline, mai duplicati, tree-kill
- fe package.json predev — chain check:types+check:standards+check:stringify+lint (dev)
- fe package.json prebuild — chain i18n+version-sync+check:standards+check:stringify+extract-docs
  **GAP: prebuild NON include lint né check:types** — la build "con tutti i check" richiede allineamento
- fe vite.config.ts:161-171 — server.proxy /api→apiOrigin + /svc microservice proxy, SSE timeout:0
  **CRITICO: server.proxy NON si applica a vite preview — serve preview.proxy o l'app non raggiunge il BE**
- fe playwright.config.ts:53 — baseURL = PLAYWRIGHT_BASE_URL ?? localhost:5173 — già predisposto per override env
- regola dominio utente: TRIGGER vista SENT — "No results found" e' NORMALE (righe assenti o transitorie)

## Design decision points (utente decide dove aperto)
1. PORTA preview: 4173 default con PLAYWRIGHT_BASE_URL override, oppure 5173 esigendo fe-dev fermo?
   proposta: 4173 + env override — zero conflitti col dev stack che resta vivo per sviluppo
2. script: primebrick-workspace/scripts/test-stack.mjs — mirror strutturale di dev-stack.mjs
   servizio singolo 'fe-preview' (dir fe, port 4173) — gli altri servizi restano dev-stack
3. build governance: test-stack build = prebuild chain + AGGIUNTA lint+check:types (allineamento "tutti i check")
   decidere se fixare prebuild stesso (prodotto build prod ne beneficia) o solo nel flusso test
4. preview.proxy: replicare il blocco proxy server→preview in vite.config (stesso apiOrigin env-driven)
5. playwright: script/npm-run che setta PLAYWRIGHT_BASE_URL e avvia la suite massiva
6. globalSetup attuale asserisce FE+BE reachable su porte dev — va generalizzato via env baseURL

## Tasks
| # | Task | Status |
|---|------|--------|
| 1 | decisioni utente su punti 1-3 | in_progress |
| 2 | RED spec/prova: preview irraggiungibile o test falliscono in dev-mode contro preview | pending |
| 3 | vite.config preview.proxy + allineamento check build | pending |
| 4 | test-stack.mjs governato (state/pid/tree-kill/log headed) | pending |
| 5 | wiring playwright env + globalSetup generalizzato | pending |
| 6 | GREEN: subset massivo (es. 30 test) verde contro preview + confronto timing vs HMR | pending |
| 7 | prova del 9 end-user: stack completo vivo, nessun orfano dopo stop | pending |
| 8 | ledger + commit + push | pending |

## CHIUSURA (2025-12-03) — VERIFICATO IN SESSIONE
- PoC premessa PROVATA prima dell'investimento (user requirement): coesistenza dev+preview (200/200),
  proxy API preview funzionante, parallel-4 batch 18/18 green in 1.2min vs 10-11 fallimenti in dev-HMR
- test-stack.mjs: start governed (state file, pid tree-kill verificato, no orfani — status DOWN dopo stop),
  --build per rebuild, mai duplicati. GREEN: batch 18/18 contro preview TRACKED
- vite.config: apiProxy condiviso server+preview
- prebuild allineato: check:types + lint nella chain (user-ratified)
- dottrina canonica: fe docs/ai/e2e-environments.md + indice README
- residui noti NON-bloccanti: dict-lifecycle extras flake (race troppo-veloce in preview, spec artifact),
  callable census emailsender.send (env data) — entrambi ortogonali all'infrastruttura
