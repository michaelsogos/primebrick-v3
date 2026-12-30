# iam-casdoor-retirement — ritiro completo di casdoor dalla piattaforma

> Lane: iam | Workstream nato 2026-12-30 sera su direttiva utente
> "procedi con il ritiro casdoor" — ultimo miglio dell'era Ory.
> Seed: iam-mcp-facade-migration.md M7 ledger scoperta 6 (wiring dormiente
> largo delimitato, mai censito). Predecessori: iam-ory-replaces-casdoor.md
> (identita' migrata e mergiata), iam-mcp-facade-migration.md (facade MCP
> migrato e mergiato — merge us-v3 9bfa36d).

## Ipotesi di perimetro (da verificare nel censimento)

Il ritiro completo significa, candidato:
1. rimozione del wiring casdoor dormiente dal codice (user/role/webauthn
   services, casdoor.service, sdk-auth-ports — forma e consumatori da censire);
2. morte delle chiavi config idp_* residue (quali, chi le legge);
3. ritiro del container casdoor dalla flotta dev-stack;
4. destino del database/schema casdoor;
5. verifica che TUTTO cio' che casdoor faceva sia coperto dall'era Ory —
   in particolare webauthn/passkey: vive o e' morto di fatto? (domanda
   centrale del censimento).

## census-closure (in corso — R1)

Fonti lette con ricevute: — nessuna ancora, censimento aperto.

### doc receipts
- (in raccolta)

### file census
- (in raccolta)

## census-closure R1 — CHIUSO 2026-12-30 sera (sessione vivacious-fish cont.)

Censimento integrale eseguito con misure empiriche sullo stack vivo.
VERDETTO CAPOVOLTO: non e' un cleanup — e' la meta' mancante della
migrazione identita' (il debito E4 ratificato e mai eseguito).

### A. Piano di autenticazione — GIA' pura Ory (nessun lavoro)
- login/logout/refresh/MFA step-up: catena Ory pura, zero casdoor nel
  percorso, spec-verde. auth_engine=ory in config condivisa = TUTTA la
  flotta dev gira Ory, nessun override per-container.
- token verification piattaforma: introspezione ory canonica.
- machine profiles: hydra-backed (MCP migration).

### B. Piano di AMMINISTRAZIONE identita' — casdoor-orchestrato, VIVO e
### portante (non dormiente!)
1. user.service.ts (1258 righe) — CRUD/delete/restore utenti coordina
   casdoor+locale; JIT provisioning resolveInternalUuid legge claims idp.
2. organizations.service.ts — org CRUD casdoor-first: fallimento casdoor
   = nessuna scrittura locale. Organizzazioni nascono in casdoor.
3. role.service.ts — role CRUD casdoor-first, stesso contratto.
4. invitation.service.ts — set password in casdoor: gli invitati diventano
   utenti casdoor-only che NON POSSONO loggare nell'era ory (kratos non li
   conosce). Inviti rotti end-to-end ADESSO.
5. webauthn.service.ts (1435 righe) — passkey FISICAMENTE in casdoor
   (user.webauthnCredentials del record casdoor); listCredentials hard-fail
   503 senza client. Passkey morte nell'era ory.
6. mfa.service.ts — enrollment TOTP via casdoor mfaSetupInitiate(:583).
   Step-up gia' kratos (spec verde) — il wiring enrollment va analizzato
   a implementation-time (doppia scrittura? percorso ory parallelo?).
7. auth-session.service.ts — sync write-through profilo in casdoor
   (:923, null-tolerant) + lettura lockout-duration dall'app casdoor (:224).
8. consumers strutturali: wiring.ts inietta CasdoorService in
   AuthSession/Invitation/Mfa/Webauthn; internal-request-routes.ts (NATS)
   e mfa-step-up.middleware.ts costruiscono propri client.

### C. Superficie config/infra
- config rows: idp_endpoint, idp_client_id, idp_organization, idp_type.
- idp_client_secret: la riga config e' MORTA ma il VAULT la porta —
  misurato: CasdoorService.getClient() si costruisce, la sync e'
  funzionalmente viva in dev (scrive in casdoor dati che nessuno legge
  piu' per autenticazione — vestigiale ma GATE le scritture admin).
- container casdoor: docker-compose.postgres.yml:78 (casbin/casdoor:3.118.0)
  + infra/casdoor-conf/ — workspace infra canonica.
- setup-casdoor.ts script in lancelot; installer/src/index.ts lo referenzia.
- INFRA ORY PROBE-GRADE: kratos/hydra in dev girano da
  workspace/scripts/ory-iam-probe/docker-compose.yml (probe della lane!)
  — NON sono infra canonica dev-stack/installer. Debito infrastrutturale
  della migrazione Ory mai chiuso.

### D. Tooling condiviso cross-lane — ROTTO ORA
- scripts/test-auth-actor.mjs (workspace, usato da compliance/security/cs):
  minta attori effimeri IN CASDOOR + loginActor su POST /auth/login.
  Su flotta ory-engine questi attori non possono loggare: OGNI test
  workspace che lo usa e' rosso dal merge 9bfa36d — breakage cross-lane
  live, probabilmente non ancora scoperto dalle altre lane.
- herald-s3/p9-export tests referenziano round-trip casdoor.
- scripts/vault-custody-read.mjs legge idp_client_secret dalla custody.

### E. Gap di verita' prodotto — la parte piu' grossa
1. ZERO utenti umani reali in kratos: misurato — tutte le 229 identita'
   sono fixture di test (orga:/orgb:/acme: run-unique). Conseguenza:
   NESSUN umano puo' loggare nell'ambiente dev adesso. Micha stesso non
   puo' entrare nel suo frontend dev dal merge. Non esiste bootstrap.
2. ZERO provisioning kratos product-level nel codebase: niente crea
   identita' fuori dai fixture di test (grep createIdentity = vuoto).
   La spec login-ory lo dichiara esplicitamente: "fixture creation uses
   kratos admin API directly because the product onboarding path still
   writes to casdoor — E4 migrates" (login-ory-chain.spec.ts:34-36).
3. Inviti rotti end-to-end (punto B4).
4. Passkey morte (punto B5).
5. Ruoli: il meccanismo casdoor role.users e' morto per auth; i ruoli
   runtime arrivano dal mirror user_profiles (da verificare a
   implementation-time).

### F. Cosa muore come puro cleanup una volta migrato B
casdoor.service.ts, casdoor-api-client.ts, setup-casdoor.ts, chiavi idp_*,
segreto vault, container+conf+db casdoor, import/branch residui
(cookie-serialize, middleware, sdk-auth-ports), docs casdoor-era.

### Forchetta decisionale aperta (da porre all'utente)
- password utenti esistenti: gli hash casdoor NON migrano in kratos —
  serve reset-forzato o dance di migrazione al primo login. In dev non
  conta (utenti ricreabili), in produzione e' LA decisione.
- passkey: kratos webauthn nativo (settings flow) o morte ammessa?
- organizzazioni/ruoli: kratos non ha questi concetti — diventano puri
  dati applicativi locali (user_profiles/role_mappings gia' li portano)?

## RATIFICHE UTENTE 2026-12-30 sera — esecuzione TOTALE immediata

Verbatim direttiva (tono urgenza massima — utente bloccato fuori dal dev):
1. **passkey: RESUSCITARE — sono gia' prodotto** — reimplementazione su
   kratos webauthn nativo obbligatoria, morte NON ammessa;
2. **password esistenti: opzione (b) reset forzato** — MA PRIMA verifica
   E2E del flow reimposta-password dalla mail alla pagina di reset
   (misurato end-to-end, mai assumto);
3. **TUTTO il debito E4 ORA** — nessuna dilazione, tutte le wave in
   sequenza continua.

Frame ratificato: il ritiro casdoor = migrazione E4 completa (provisioning
identita', piano admin, inviti, MFA enrollment, passkey, reset flow) +
morte fisica finale. Il perimetro include la riparazione urgente del
provisioning umani (W0) e del tooling cross-lane (W1).

## DESIGN E4 — wave plan esecutivo (2026-12-30 sera, post-ratifiche)

### doc receipts (file:linea)
- lancelot/docs/dev-guide/authentication.mdx:11 — "passwords, TOTP secrets,
  and passkeys live in the platform's own Kratos" — doc target-state, la
  realta' misurata e' enrollment/passkey casdoor: doc aspirazionale da
  convergere, la piattaforma la raggiunge in questa wave
- authentication.mdx:83-88 — superficie endpoint mfa/webauthn documentata
- login-ory-chain.spec.ts:34-36 — fixture creation direct kratos perche'
  product onboarding scrive casdoor (debito E4 ratificato)
- login-ory-chain.spec.ts:89-130 — meccanica PROVATA creazione identita':
  POST {kratos_admin}/identities {schema_id:"default", traits:{login_id:
  "{org}:{username}",email,org_code,name},credentials:{password:{config:
  {password}}}} → 201 + uuid; mirror user_profiles con idp_code=uuid
  kratos, roles jsonb nella riga, onboarding_completed
- users.router.ts:5-9 — superficie admin CRUD esistente (create/update/
  delete/restore/change-password) oggi casdoor-orchestrata
- user.service.ts:595+ — createUser: casdoor-first + mirror locale
- mfa.service.ts:583,621+ — enrollBegin/enrollFinish casdoor-orchestrati
- webauthn.service.ts:905+ — passkey fisicamente in casdoor
- casdoor.service.ts (integrale) — lazy client vault-first
- test-auth-actor.mjs:63-100 — harness condiviso casdoor machine API
- DECISIONS.md — auth_engine=ory flotta unificata, zero ponte

### wave esecutive (ordine = critical path sblocco)
- **W0 PROVISIONING**: servizio dominio kratos-backed; re-point
  POST /auth/users; bootstrap operator script; spec E2E crea→login→me.
  RISULTATO END-USER: gli umani rientrano nel dev.
- **W1 HARNESS**: test-auth-actor.mjs → kratos+locale. Sblocco cross-lane.
- **W2 ADMIN PLANE**: org/role CRUD locali puri; invitations end-to-end
  su kratos; update/delete/restore/change-password re-pointed.
- **W3 MFA+PASSKEY**: enrollment TOTP kratos settings-flow nativo;
  passkey webauthn kratos native (resurrezione ratificata).
- **W4 RESET FLOW**: recovery kratos attraverso facade lancelot +
  mail + pagina FE — verifica E2E mail→reset→login (ordine utente:
  verificare PRIMA di contare sul reset forzato).
- **W5 MORTE FISICA**: casdoor.service/api-client/setup-script/config
  idp_*/vault secret/container+conf/db/seeds/docs/installer.
- **W6 REGRESSIONE+MERGE**: gate canonico e finish governato.

### tracking
| wave | stato | spec | esito |
|------|-------|------|-------|
| W0 provisioning | in corso | — | — |

### W0 RED certificato (2026-12-30 sera)
Spec: user-provisioning-ory.spec.ts. Matrice genuina misurata:
- leg 1 VERDE — fixture admin (kratos diretto) logga: scaffolding sano;
- leg 2 VERDE — il prodotto risponde 201 success alla creazione;
- leg 3 ROSSA — l'utente creato NON ESISTE in kratos (scritto solo in casdoor);
- leg 4 ROSSA — login impossibile (401 invalid credentials);
- leg 5 ROSSA — cascata.
Il difetto E4 in fotografia: il prodotto dichiara successo creando utenti
che non potranno mai autenticarsi. Incidenti di percorso ledgered: (1) la
piattaforma vieta login a utenti senza ruoli (auth-session.service.ts:518,
fixture iniziale ruoli vuoti = 403); (2) cookie pb_at duplicati nel flusso
login — il join raw manda la copia spazzatura e il server prende la PRIMA
occorrenza: harness allineato al parseSetCookies last-wins delle spec sorelle;
(3) vacuita' skip-cleanly a servizio in reboot — attendere health nel comando.
