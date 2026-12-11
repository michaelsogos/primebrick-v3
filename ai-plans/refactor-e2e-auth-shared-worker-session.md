# Refactor E2E auth — shared worker session (anti rate-limiter)

> Status: **TOC in corso — implementazione committata WIP, restore boot-hang in debug**
> Per riprendere in sessione vergine: leggi SOLO la sezione "RIPARTI DA QUI"
> più i doc receipts puntuali quando serve il dettaglio. Zero rianalisi.

---

## ⏩ RIPARTI DA QUI (stato verificato 2026-12-12)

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
