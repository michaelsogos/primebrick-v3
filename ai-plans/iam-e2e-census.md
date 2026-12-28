# E2E Casdoor-Impact Census — task 6 iam-ory-replaces-casdoor

> **censimento completo: sì** — perimetro: tutti i file di test/helper che
> citano casdoor in fe-v3 (src/e2e integrale), us-v3 (tutti i brick src +
> scripts), sdk, dal-v3, v3-core, v3-ui. Verificato meccanicamente da
> `scripts/e2e-census-completeness.spec.mjs` — la spec fallisce se un file
> non cataloguato appare o una riga diventa phantom.
>
> Dottrina governante: direttiva utente 2026-12-28 (idempotenza /
> non-distruttività — mai reset admin, mai reset passkey MCP, mai
> manipolazione OTP, mai mutazione di stato altrui) + R1/R4 self-rules.

## 1. Scala misurata

- totale spec playwright: **150** file in fe-v3 `src/e2e` (149 top-level + bench/)
- spec playwright con contatto diretto casdoor: **3** (2% del totale)
- helper e2e con contatto diretto: **3** (db.ts, test-users.ts, webauthn.ts)
- test lancelot con contatto: **12** (tutta la superficie us-v3 è in lancelot)
- test librerie (sdk) con contatto: **6** — solo stringhe fixture, zero contatto vivo
- dal-v3, v3-core, v3-ui, us-v3/scripts/*.e2e.test.mjs: **zero** contatti (misurato)

**Fatto strutturale del censimento**: 147 spec su 150 non nominano mai casdoor —
il loro intero impatto-migrazione si concentra in **3 file di machinery**
(admin-login.ts, test-users.ts, db.ts) perché si autenticano tutte attraverso
di essi. L'impatto è concentrato, non diffuso: è una buona notizia per il
costo della migrazione, e una cattiva per il rischio — quei 3 file sono il
collo di bottiglia di tutta la suite.

## 2. Vocabolario chiuso delle classi (distruttività × impatto migrazione)

| classe | significato | verdetto migrazione |
|---|---|---|
| **D-IDP-DB** | accesso diretto al database dell'IdP (pool dedicato) | MUORE — vietato per sempre: l'IdP nuovo non è nostro da leggere, e la dottrina non-distruttiva vieta il bypass del prodotto |
| **D-IDP-API** | scritture sull'IdP via sua API (create/delete utenti, ruoli, credenziali, catene OAuth vive) | MUORE come meccanica — il bisogno (fixture effimere) rinasce sulla superficie di PRODOTTO (Lancelot), mai sull'IdP |
| **M-FIXTURE** | lifecycle di fixture auto-possedute attraverso la superficie di prodotto | il pattern TARGET della dottrina non-distruttiva |
| **RO-INTERCEPT** | intercettazione read-only di artefatti di sistema (log mail) | SOPRAVVIVE quasi intatto — allineato a R-IAM-8 |
| **CRYPTO** | helper crittografico puro, zero contatto di stato | SOPRAVVIVE intatto |
| **N-PASS** | zero contatto vivo — casdoor appare solo in stringhe fixture o dietro mock | migrazione trivial (rinominare fixture) o morte-per-design se il soggetto è l'integrazione stessa |

## 3. Inventario — 24 file cataloguati

### fe-v3 — spec playwright (3)

| path | classe | note |
|---|---|---|
| primebrick-fe-v3/src/e2e/auth-passkey.spec.ts | D-IDP-API | soggetto = autenticazione passkey stessa: crea utenti via machinery, enrollment passkey su flow vivo, cleanup casdoor in teardown. Evidenza misurata embedded (linea 305): "Casdoor's discoverable credential lookup is broken on Postgres" — la passkey casdoor è già zoppa oggi. Rinasce sulla catena ory (il laboratorio ha già i pattern misurati in login-chain.spec) |
| primebrick-fe-v3/src/e2e/auth-password.spec.ts | D-IDP-API | stessa forma: lifecycle utenti fixture + cleanup IdP in teardown; soggetto = login password |
| primebrick-fe-v3/src/e2e/entity-crud-lifecycle.spec.ts | N-PASS | FATTO INVERSO: la spec è già READ-ONLY by design (linea 259) perché le scritture org sincronizzano casdoor — il coupling IdP ha *degradato* la copertura CRUD oggi. Con l'IdP nuovo embedded la clausola muore e la spec può tornare full-CRUD: la migrazione qui è un guadagno, non un costo |

### fe-v3 — helpers machinery (3 hit + catena di dipendenza)

| path | classe | note |
|---|---|---|
| primebrick-fe-v3/src/e2e/helpers/db.ts | D-IDP-DB | proprietaria del pool casdoor (`getCasdoorPool`, linee 34-61): connessione diretta al database `casdoor` nella stessa postgres. Include anche scritture fixture herald (sender_log/providers) — quelle sono M-FIXTURE sul DB di prodotto e migrano invariate; il pool IdP muore |
| primebrick-fe-v3/src/e2e/helpers/test-users.ts | D-IDP-DB | la fixture-madre di tutta la suite: crea/distrugge attori effimeri per-worker via API casdoor (create/delete-user, link/unlink ruoli) E legge il client_secret dal DB casdoor (linea 111). Già beneducata verso l'admin reale (mai toccato — dottrina embedded nel file) ma interamente fondata su scritture IdP dirette: rinasce sulla superficie Lancelot |
| primebrick-fe-v3/src/e2e/helpers/webauthn.ts | M-FIXTURE | guida la cerimonia webauthn attraverso il proxy di PRODOTTO (non scrive l'IdP direttamente) con authenticator virtuale; ma la coreografia è casdoor-specifica (hostOverride per la validazione origin di casdoor, rpId derivato casdoor). Pattern corretto, meccanica da riscrivere su kratos webauthn |

**Catena di dipendenza (non-hit ma critici — l'impatto delle 147 spec vive qui):**

- `helpers/admin-login.ts` — UNA login UI per worker poi session-reuse (cookie + mirror sessionStorage). Zero contatti casdoor diretti: parla con Lancelot attraverso il browser. **Sopravvive quasi intatto** se il contratto FE↔Lancelot sopravvive (product-shaped, ratificato) — la login UI resta identica per il browser.
- `helpers/otp.ts` — RO-INTERCEPT: estrae il codice OTP dal sender_log herald (read-only). Allineato a R-IAM-8 (herald possiede la mail transazionale): **sopravvive**.
- `helpers/totp.ts` — CRYPTO: generatore RFC 6238 puro. **Sopravvive intatto**.
- `helpers/fake-brevo.ts` + `global.setup/teardown` — fixture mail esterna self-owned, zero casdoor: **sopravvive**.
- `helpers/shield-identity.ts`, `edge-context.ts` — machinery di contesto browser/edge: nessun contatto casdoor (misurato), impatto indiretto via admin-login.

### us-v3 — test lancelot (12, unico brick toccato)

| path | classe | note |
|---|---|---|
| primebrick-us-v3/lancelot/src/controllers/http/__tests__/auth-uniform-responses.spec.ts | D-IDP-API | live-stack auto-guardata (skip pulito se stack irraggiungibile): chiama casdoorApi reale per verificare le risposte uniformi. Soggetto = comportamento integrazione: muore-per-design, rinasce contro ory |
| primebrick-us-v3/lancelot/src/controllers/http/__tests__/oauth-authorization-security.spec.ts | D-IDP-API | esegue "the exact XHR the Casdoor SPA performs after login" — coreografia viva casdoor. Soggetto = sicurezza del confine autorizzazione: proprietà da preservare, meccanica da riscrivere su hydra |
| primebrick-us-v3/lancelot/src/controllers/http/__tests__/oauth-migration.spec.ts | D-IDP-API | il nome lo dice: testa il contratto di redirect authorize→casdoor. È la spec-ponte della migrazione: il suo gemello ory va scritto PRIMA di toccare il prodotto |
| primebrick-us-v3/lancelot/src/controllers/http/__tests__/oauth-success-path.spec.ts | D-IDP-API | catena viva completa: authorization_code REALE da casdoor REALE per utente reale, scambio token, JWT decodificato. La spec di riferimento del contratto che la login-chain del laboratorio ha già misurato su ory — il mapping va scritto nel design TOC |
| primebrick-us-v3/lancelot/src/controllers/http/__tests__/role-mappings.router.test.ts | N-PASS | mockato (vi.mock role.service): la forma casdoor vive dietro il confine mockato |
| primebrick-us-v3/lancelot/src/modules/auth/services/__tests__/mfa-service.test.ts | N-PASS | mockato (hoisted mocks). Ma attenzione: codifica il contratto MFA casdoor-shaped — rinasce col disegno MFA kratos misurato in login-chain |
| primebrick-us-v3/lancelot/src/modules/auth/services/__tests__/user-locked-events.test.ts | N-PASS | mockato (spy nats) |
| primebrick-us-v3/lancelot/src/modules/auth/__tests__/boundary-integration.test.ts | D-IDP-API | crea attori REALI via machine client contro casdoor vivo (casdoorFetch/deleteCasdoorUser embedded) — la seconda fixture-madre dopo test-users.ts |
| primebrick-us-v3/lancelot/src/modules/auth/__tests__/casdoor-api-client.test.ts | N-PASS | mockato, ma il soggetto È il client casdoor: muore-per-design integralmente, nessuna riga sopravvive |
| primebrick-us-v3/lancelot/src/modules/auth/__tests__/mfa-step-up-middleware.test.ts | N-PASS | mockato (mockCasdoor hoisted) — il middleware step-up è però cuore del disegno nuovo: la sua logica di policy sopravvive, il motore sotto cambia |
| primebrick-us-v3/lancelot/src/modules/auth/__tests__/user-service-change-password.test.ts | N-PASS | mockato |
| primebrick-us-v3/lancelot/src/modules/mcp/__tests__/dispatch.test.ts | N-PASS | mockato — pertinente alla dottrina utente: i passkey MCP oggi sono coperti solo da mock, zero rischio distruzione in suite |

### librerie — sdk (6), dal/core/ui zero

| path | classe | note |
|---|---|---|
| primebrick-v3-sdk/src/http/__tests__/entity-field-validator.test.ts | N-PASS | solo stringhe fixture `idp_code: "casdoor/..."` — migrazione trivial |
| primebrick-v3-sdk/src/http/__tests__/entity-relation-meta.test.ts | N-PASS | idem |
| primebrick-v3-sdk/src/http/__tests__/rpc-router-edge-auth.test.ts | N-PASS | fixture JWT edge-auth con shape casdoor — attenzione: è la superficie che il frontier-JWT contract (iam-edge-lancelot-contract.md) ridefinisce; le fixture si aggiornano ai claim misurati |
| primebrick-v3-sdk/src/http/__tests__/rpc-router.test.ts | N-PASS | stringhe fixture |
| primebrick-v3-sdk/src/microservice/__tests__/vault-boot.test.ts | N-PASS | stringhe fixture |
| primebrick-v3-sdk/src/nats/__tests__/nats-routes.test.ts | N-PASS | stringhe fixture |

## 4. Audit dottrina non-distruttività sullo stato attuale (perimetro: fe-v3/src/e2e integrale)

Misurato il 2026-12-28, negazioni con perimetro dichiarato:

- **reset dell'admin reale: ZERO occorrenze** in tutta la superficie e2e — la dottrina ephemeral-actor è già embedded in test-users.ts/admin-login.ts ("NEVER use the dev bootstrap admin user"). La paura dell'utente è forward-looking: oggi la suite è già compliant su questo punto.
- **manipolazione passkey/OTP di stato condiviso: ZERO occorrenze** — passkey e OTP vengono operati solo su attori fixture auto-posseduti; otp.ts è read-only per costruzione.
- **scritture DB dirette**: esistono ma scoped su fixture herald auto-possedute (sender_log, providers con entity_uuid fixture) + UNA query di lettura sul DB casdoor (client_secret discovery, test-users.ts:111).
- **il vettore proibito strutturale**: il pool casdoor diretto (db.ts) — non è distruttivo oggi (una sola SELECT) ma è un bypass di confine che nella architettura nuova non deve esistere per nessun motivo: kratos/hydra non si leggono da SQL, punto.

## 5. Sintesi d'impatto per il design TOC

1. **Concentrazione**: riscrivere 3 file di machinery (test-users, db-pool, webauthn) copre il 98% della suite playwright. Le 147 spec consumer non si toccano se il contratto browser sopravvive.
2. **Le fixture utente rinascano sul prodotto**: la creazione attori effimeri deve passare da Lancelot (superficie admin di prodotto da disegnare nel TOC — il pattern esiste già: invitation/user-creation endpoints), mai da scritture dirette kratos/hydra. Questo è PIU' conforme alla dottrina non-distruttiva di quanto non lo sia oggi il meccanismo casdoor: oggi il test bypassa il prodotto, domani lo attraversa — e quindi testa anche la user-creation vera.
3. **Muoiono-per-design**: casdoor-api-client.test.ts, le coreografie oauth-* vive nella forma attuale — le PROPRIETA' (uniform-responses, authorization-security, success-path) rinascono come spec contro la catena ory, e il laboratorio probe ha già misurato ogni pezzo della catena target (login-chain 12/12, frontier 12/12).
4. **Sopravvivono intatti**: otp.ts, totp.ts, fake-brevo, la grain delle spec consumer.
5. **Guadagno collaterale misurato**: entity-crud-lifecycle torna full-CRUD — oggi è read-only per colpa del coupling casdoor.
6. **Gap da chiudere nel TOC**: la shape `idp_code: "casdoor/<user>"` è embedded in fixture sdk e probabilmente in dati di dominio — il formato del riferimento identità nel mondo ory (subject hydra? login_id composito?) è una decisione di design da ratificare prima della migrazione dati (task 7).

## 6. Chiusura

censimento completo: **sì** — 24/24 file cataloguati, vocabolario chiuso
applicato, negazioni con perimetro dichiarato, verifica meccanica permanente
in `scripts/e2e-census-completeness.spec.mjs`.
