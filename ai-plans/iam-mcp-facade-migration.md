# IAM — MCP OAuth facade migration OFF casdoor (seed plan)

> Seed creato 2026-12-29 per direttiva utente testuale: "lo facciamo dopo ma
> aggiungi le evidenze nel suo piano per non perderle" (risposta Q3 TIC R3).
> Questo piano NON e' in esecuzione — e' il contenitore delle evidenze per la
> wave dedicata che verra'. Non iniziare lavoro da qui senza TIC proprio.

## Perche' questo piano esiste

Il facade OAuth che serve i client MCP (claude.ai e simili) vive in Lancelot
ma il suo token endpoint e' ancora cablato su **casdoor** — la migrazione a
ory non l'ha mai toccato. Funziona oggi solo perche' casdoor e' ancora vivo
in coesistenza nel dev estate. Quando casdoor morira', questo facade morira'
con lui se non migrato. E' superficie di migrazione reale, non debito
teorico.

## Evidenze censite (perimetro: lane iam, 2026-12-29)

### Il coupling misurato

- `lancelot/src/controllers/http/mcp/oauth-public.routes.ts` (556 righe):
  - :261 — il token endpoint fa proxy del grant a
    `${cfg.idp_endpoint}/api/login/oauth/access_token` (casdoor)
  - :294-306 — le credenziali usate sono `cfg.oidc.client_id/client_secret`
    casdoor, sia per authorization_code che per refresh_token grant
  - :281 — la transazione di autorizzazione e' legata al client MCP
  - :220-221 — traffic keying per client_id da body/query
- Il facade implementa oggi: dynamic client registration (DCR), authorize,
  token proxy, consent flow con schermata propria (esiste gia' il consent
  screen per user-delegation MCP — verificato in sessione census).

### Vincoli di spec che la migrazione deve assorbire (web, ultimi 6 mesi)

- **MCP spec 2025-11-25** (corrente): i client MCP DEVONO implementare RFC
  8707 Resource Indicators; i server DEVONO validare che il token sia emesso
  per loro come audience — la validazione audience non e' opzionale.
- **SEP-1046 Final (2025-07-23)**: client credentials flow per
  machine-to-machine MCP — JWT assertions RFC 7523 raccomandate, client
  secrets ammessi; i client M2M sono PRE-REGISTRATI out-of-band, il DCR NON
  si usa in quel flusso (contrasto col flusso user-delegated dove DCR resta).
- **R-IAM-7** (ratificato 2026-12-26 nel piano iam-ory-replaces-casdoor):
  audience injection al consent-accept + enforcement audience-resource
  intrinseco in Lancelot — MAI implementato (misurato: nessuna traccia in
  middleware/superficie MCP). R3 implementa l'enforcement per il piano
  generale; la parte injection-al-consent e' di QUESTO piano.

### Fatti di piattaforma rilevanti

- hydra supporta sia client_secret che private_key_jwt con jwks/jwks_uri
  (misurato live 2026-12-29) — nessun limite idp per la migrazione.
- hydra client model: metadata libero, audience per-client,
  token_endpoint_auth_method per-client.
- Il piano macchina R3 (gemello, in esecuzione): identita' machine in
  `machine_profiles`, credenziali client_credentials hydra — i client MCP
  machine-pure ricadono li'; QUESTO piano copre il facade utente-delegato
  piu' la superficie OAuth pubblica.

## Scope previsionale (da raffinare in TIC proprio)

DENTRO: token endpoint su hydra · authorize/consent contro hydra · audience
injection al consent-accept (R-IAM-7) · DCR verso hydra per client
user-delegated · migration path dei client registrati esistenti · retirement
del proxy casdoor.
FUORI: il piano macchina (e' R3) · il piano webhook static-key (resta kay).

## Stato: SEED — nessun task attivo

---

## TIC CLOSURE — censimento empirico completo (2026-12-30, sessione corrente)

> Censimento completo: si. Ogni gap chiuso per sonda/lettura/live, mai assunzione.
> Ricevute doc:line + evidenze di misura. R-IAM-7 (design ratificato 2026-12-26)
> NON si riapre — questo piano e' la sua esecuzione (R5).

### Ricevute doc governing

- workflow tic-toc: `primebrick-us-v3/docs/ai/workflow.md` (riletto integrale questa sessione)
- R-IAM-7 design ratificato: `ai-plans/iam-ory-replaces-casdoor.md:183-240`
  (facade RESTA in lancelot; resource param catturato in transazione; audience
  injection al consent-accept; enforcement intrinseco — gia' implementato in R3.5)
- seed evidence: questo piano righe 1-66 (coupling casdoor misurato 2026-12-29)
- machine-plane sibling: `lancelot/src/modules/auth/services/machine-profile.service.ts`
  (hydra admin client creation gia' in produzione per il piano macchina)
- gitflow: `primebrick-v3-sdk/tools/gitflow.ts` (integrate/finish governati)

### Censimento superficie (perimetro dichiarato: lane iam, repo us-v3+fe-v3)

**Il facade oggi** — `lancelot/src/controllers/http/mcp/oauth-public.routes.ts` (556 righe, lettura integrale):
- 5 endpoint flow + 4 endpoint discovery/openapi. Proxy trasparente verso casdoor:
  PKCE passthrough (la code_challenge del client MCP viene inoltrata verbatim a
  casdoor — casdoor stesso valida il verifier, riga ~300), UN solo client upstream
  (cfg.oidc.client_id/secret) per TUTTI i client MCP, callback indiretto
  /mcp/oauth/callback che lega il code alla transazione.
- `error_format: "oauth"` — errori RFC 6749 shape, mai problem+json (contratto client MCP).
- Traffic keying ratificato: token→body.client_id, authorize→query.client_id, resto ip_only.

**Transaction store** — `lancelot/src/modules/mcp/oauth/oauth-transaction.service.ts:1-60`:
redis fail-closed, TTL 10min, consumo atomico single-use. Schema v1: casdoor_state,
mcp_client_id, client_redirect_uri, client_state, scope, code_challenge,
consent_status, consent_user_uuid, consent_idp_code/username. Store di sicurezza
ben costruito — il MODELLO transazionale sopravvive alla migrazione, lo schema evolve.

**Consent endpoint** — `lancelot/src/controllers/http/auth/auth-session.router.ts:291`:
POST /api/v1/auth/mcp-oauth-consent autenticato (rbacHandler AUTHENTICATED_USER),
approve/deny sulla transazione. L'utente al consenso e' autenticato via pb_at —
il subject kratos e' disponibile in sessione.

**FE consent page** — `primebrick-fe-v3/src/routes/mcp/consent/+page.svelte` (esiste,
macchina develop): legge transaction_id/mcp_client_name/scope dalla query, posta al
consent endpoint, continua con buildAuthorizeContinuationUrl verso
/mcp/oauth/authorize?transaction_id=... — il contratto sopravvive: attesa zero-touch
o quasi (verifica in wave).

**Token verifier MCP** — `lancelot/src/modules/mcp/token-verifier.ts:1-50`:
riusa verifyAuth del SDK — il CONSUMO dei token e' gia' era-Ory post-merge
(introspection hydra). Il facade e' l'ultimo emettitore casdoor rimasto: i token
che minta oggi NON passano la verifica della piattaforma stessa.

**Stato live misurato**:
- casdoor container ANCORA VIVO nello stack dev (docker ps).
- config_entries: idp_client_id/endpoint/organization/type, oidc_client_id/issuer_url
  presenti; idp_client_secret ASSENTE (vault custody da arch-vault-kms V2,
  config-entries.service.ts:416) — le 4 spec-file rosse in regressione muoiono qui.
- public.mcp_oauth_clients: 21 righe TUTTE artefatti di spec/probe (nomi Test/probe/
  OAuth Spec Client, ultima creata durante regressioni) — zero client reali in dev.
  Perimetro produzione: non censito, ma i client DCR sono per costruzione effimere
  registrazioni dinamiche — si ri-registrano.
- hydra login/consent urls configurate a https://localhost:4499/* — NULLA ascolta
  su 4499: il browser-facing login app non serve perche' il ballo e' server-side
  (stessa forma dell'orchestrator persone).

### KEYSTONE PROBE — la meccanica portante misurata end-to-end (2026-12-30)

Sonda live su hydra reale in-network (script in-container, mai artifact permanente):
client hydra con client_id esplicito + redirect_uri ESTERNO forma claude.ai +
audience allowlist + scope custom mcp:tools. Ballo server-side completo con cookie jar:
1. POST /admin/clients con client_id esplicito → 201 — hydra ONORA l'id fornito (DCR mapping viabile byte-per-byte)
2. GET /oauth2/auth?...&resource=... → 302 login_challenge (resource RFC 8707 accettato nella query senza errore)
3. login/accept subject ARBITRARIO (forma consenso: subject = identita' del consentente) → 200
4. consent_challenge emesso → consent/accept con grant_scope + grant_access_token_audience [canonical, mcp-resource] → 200
5. redirect finale → **host claude.ai, code presente, state echo corretto**
6. exchange code+verifier al token endpoint hydra → **200, access_token+refresh_token**
7. introspect → **active:true, aud ENTRAMBE le audience iniettate, sub = subject arbitrario**
Cleanup client eseguito. Lezione di percorso: il ballo hydra e' stateful
via cookie — il jar e' obbligatorio (prima sonda senza jar fallita a leg3).

**Verdetto: zero incognite architetturali aperte. TOC e' trascrizione.**

### Design di migrazione (esecuzione di R-IAM-7, misurato sopra)

**Forma: il facade resta in lancelot, diventa un adapter MCP-shaped sopra hydra.**

1. **DCR** (register/delete): ogni client MCP user-delegated diventa un client
   hydra reale via admin API — client_id mcp_* esplicito onorato, redirect_uris
   propri, audience allowlist [canonical-api, mcp-resource-url] (senza allowlist
   il refresh si rompe E il token non puo' portare l'audience — ricerca R-IAM-7),
   scope dal campo DCR, metadata RFC 7591 nativi hydra (client_name/logo_uri/
   client_uri/policy_uri/tos_uri esistono nativamente — misurato nella risposta
   di creazione). Risposta facade byte-compatibile RFC 7591 (client_id_issued_at
   da created_at, client_secret_expires_at 0=never).
2. **Authorize**: invariato il front-end della transazione (validazione client,
   redirect registrato, PKCE obbligatorio, transaction redis, consent redirect
   alla FE page). NUOVO: cattura del parametro `resource` (RFC 8707) nella
   transazione — validazione: assente→default MCP resource URL nostro (claude.ai
   non lo manda, misurato R-IAM-7); sconosciuto→reject; nostro→ok.
   Dopo consenso approvato: il facade esegue il BALL server-side hydra (stessa
   macchina dell'orchestrator persone — cookie jar, login/accept con subject =
   kratos identity del consentente, consent/accept con grant_scope = scope della
   transazione + audience injection [canonical, resource]), harvest del redirect
   finale = redirect_uri del client con code+state → 302 al browser.
   **/mcp/oauth/callback MUORE** — il ballo non atterra mai sul facade.
3. **Token**: proxy validante quasi-puro verso hydra /oauth2/token — passthrough
   verbatim del form + risposta. Hydra possiede: client auth (secret), validazione
   PKCE, binding redirect_uri, single-use del code, expiry. La validazione
   duplicata nel facade MUORE (era il doppio-controllo casdoor-era). Il codice
   implica consenso per costruzione (il ballo parte solo post-approvazione).
   Traffic keying invariato.
4. **Consent endpoint**: il subject registrato diventa la kratos identity id
   del consentente (oggi: consent_idp_code casdoor). Transaction schema v2:
   -casdoor_state -consent_idp_* +resource +consent_subject. Redis effimero:
   nessuna migrazione dati (TTL 10min).
5. **Metadata documents** (oauth-metadata.router.ts): issuer/endpoints invariati
   (il facade resta la faccia pubblica); valutare supporto resource metadata.
6. **Enforcement**: gia' in produzione da R3.5 — i token MCP passeranno perche'
   aud include canonical-api. Il consumo MCP (/mcp call) e' gia' era-Ory.

**Decisione strutturale proposta — la tabella locale mcp_oauth_clients MUORE**:
hydra copre nativamente TUTTO il metadata surface RFC 7591 (misurato); la tabella
diventerebbe uno shadow senza ruolo (due fonti di verita' = drift). Gli eventi di
registrazione restano auditati come eventi piattaforma. Le 21 righe dev sono
artefatti di spec rigenerabili; i client reali si ri-registrano (DCR e' dinamico
per costruzione). Alternativa se l'utente preferisce: tabella specchio write-through
— costo sincronizzazione, beneficio visibility admin. → domanda aperta Q1.

**Retirement casdoor**: il facade era l'ULTIMO consumatore casdoor della
piattaforma (persone+macchine gia' ory). A migrazione verde: census finale dei
riferimenti idp_*/casdoor e retirement del container dev + config keys —
wave finale condizionata al censimento.

### Task table

| # | task | stato | commit |
|---|------|-------|--------|
| M0 | lane setup: branch feature/iam-lane fresco off develop in us-v3 — fe-v3 zero-touch atteso (consent page contract invariato) | ✅ | branch creazione |
| M1 | spec RED riscritte: oauth-success-path + oauth-authorization-security + oauth-migration era-hydra (end-user contract: register→authorize→consent→token→refresh→mcp-call) | ✅ | us-v3 bddeb7b |
| M2 | DCR plane hydra (register/delete/read via admin API, risposta RFC7591 byte-shape) | ✅ | client-service.ts riscritto hydra-backed |
| M3 | authorize dance server-side + transaction v2 + resource capture + audience injection | ✅ | hydra-dance.ts + transaction store v2 |
| M4 | token endpoint proxy hydra + morte della validazione duplicata + callback death | ✅ | token proxy + callback mai esistito in era nuova |
| M5 | consent endpoint subject binding kratos | ✅ | binding corretto per costruzione (idp_code = kratos uuid) |
| M6 | spec GREEN end-to-end + prova del 9 utente (flusso claude.ai-shape completo) | ✅ | canarina 17/17 verde 2026-12-30; prova del 9 wire: discovery+register+delete RFC-shape |
| M7 | cleanup: tabella mcp_oauth_clients morte fisica (decisione Q1) + servizio/entity morti + metadata revocation casdoor-era | ✅ | us-v3 d8baedb — patch 20261230170122 applicata al boot, spec 3/3 verde |
| M8 | regressione full-harness + merge in develop | ✅ COMPLETO | merge commit us-v3 9bfa36d in origin/develop — branch cancellati |

### Domande aperte per l'utente (ricevute inline sopra)

- Q1: la tabella locale mcp_oauth_clients — morte (raccomandazione: hydra e'
  system-of-record nativo RFC 7591) o specchio write-through?

### Q1 CENSUS — chi usa davvero mcp_oauth_clients (2026-12-30, domanda utente)

Perimetro: lancelot intero + tutti i brick us-v3 + fe-v3 machine checkout.

1. **Consumatori della tabella/entity**: SOLO il facade stesso
   (oauth-public.routes.ts) + il proprio service/entity + registry.ts:38.
   Zero altri servizi us-v3 la toccano (grep avalon/bedivere/crm/herald/kay/
   nimue/blaise/galahad/chancellor: zero hit).
2. **ENTITY_REGISTRY** (registry.ts:38) serve solo drift-check migrazioni e
   partition maintenance (index.ts:444, run-module-migrations.ts:61) — la
   entity NON e' esposta in alcuna meta-surface consumata dal FE.
3. **FE**: un solo file la riguarda — src/lib/mcp-oauth.ts, helper della
   pagina consenso (parseConsentParams/buildAuthorizeContinuationUrl).
   ZERO pagine admin, zero voci nav, zero entity-list sui client MCP.
   La tabella non e' mai apparsa a FE e niente la richiede oggi.
4. **La genesi della tabella NON era "evitare di interrogare casdoor"**:
   nell'architettura casdoor i singoli client MCP non sono MAI esistiti in
   casdoor — il facade usava UN solo client upstream condiviso
   (cfg.oidc.client_id) per tutti; la tabella era l'UNICA system-of-record
   delle registrazioni MCP perche' casdoor non aveva alcun concetto dei
   client individuali. In hydra e' l'inverso: hydra e' un authorization
   server col client model completo nativo — il ruolo di system-of-record
   si trasferisce per natura, non per duplicazione.
5. **Costo delle letture in hydra-shape**: GET /admin/clients/:id in-network
   alla authorize — stesso costo di rete del lookup casdoor-era, trascurabile.
6. **Anche l'ipotesi futura (pagina admin "client registrati") non richiede
   la tabella**: hydra admin API lista/filtra i client nativamente — una
   futura pagina FE leggerebbe hydra come oggi il facade.

Verdetto census: nessun uso funzionale sopravvive alla migrazione; la
tabella in forma specchio sarebbe shadow pura. Resta all'utente la parola
sulla DESTRUCTION fisica (drop patch) vs dormienza — i dati sono artefatti
di test in dev e registrazioni dinamiche rigenerabili in produzione.


### Scoperte implementazione M2-M6 (2026-12-30, sessione vivacious-fish cont.)

1. **Redirect hydra riscritti in-network**: hydra emette redirect assoluti sul
   suo issuer pubblico (https://localhost:4444 — irraggiungibile in-container
   E schema https mentre dev serve http). Il dance server-side riscrive
   protocollo+host sull endpoint in-network prima di seguire — stessa
   semantica canonica dell orchestrator persone (ory-login.orchestrator).
2. **RFC 6819 replay revocation**: hydra revoca la catena token emessa da un
   authorization code rigiocato — proprieta di sicurezza che casdoor non
   aveva. Conseguenza contrattuale spec: il probe replay va ULTIMO nel
   flusso, qualunque cosa dopo misurerebbe la catena revocata.
3. **Refresh rotation uccide l access token predecessore** (semantica hydra
   gia misurata nel flusso login): la spec consuma il token a /mcp PRIMA
   del refresh, mai dopo.
4. **ext-json bigint coercion uccide JSON-RPC** — la scoperta piu costosa
   della wave: il parser ext-json della piattaforma converte OGNI intero in
   bigint nativo; un id JSON-RPC numerico bigint non e ne string ne number
   per lo schema zod del MCP SDK, e zod riporta l errore mascherante della
   variante notification (unrecognized key id) invece del fallimento reale
   della variante request. RIPARAZIONE ARCHITETTURALE — wire sovereignty:
   mountMcp spostato PRIMA del body parser in index.ts, il transport possiede
   lo stream grezzo con semantica JSON standard. La superficie MCP e un
   protocollo esterno: non entra mai nel codec interno della piattaforma.
   (diagnosi per esclusione empirica: probe con server http reale in-process,
   estromessi fake-req artifacts — TypeError rawHeaders — che producevano
   falsi positivi nelle prime iterazioni)
5. **token-verifier rewirato sulla composizione canonica**: la verifica JWT
   standalone del SDK e strutturalmente morta in-container (jwks_uri del
   discovery = issuer pubblico irraggiungibile) e sbagliata in ogni topologia
   frontier per token di client ESTERNI. Esportata verifyForeignBearerToken
   da auth.middleware (introspezione live + audience law + discriminazione
   classe) — il verifier MCP la consuma. Aggiunta osservabilita: i fallimenti
   di verifica bearer su superficie protocollo sono ora loggati (mai il token).
6. **Anti-flood cross-test pollution**: i bucket primebrick:security_rate_limit:*
   si accumulano tra spec in parallelo/sequenza — 429 al register misurato
   avvelenare gambe a valle. Igiene canonica (pattern auth-uniform-responses):
   KEYS+DEL delle chiavi security_rate_limit in beforeEach/prima del flusso.
   L enforcement non e mai indebolito — il bucket ricomincia da zero per ogni
   sonda, e le gambe di rate-limit lo verificano ancora.
7. **meccanica audience per-request**: il facade deriva il resource audience
   dal Host della richiesta (mcpResourceAudience) come da sempre — il
   canonical PRIMEBRICK_API_AUDIENCE e iniettato al consenso e enforceato
   alla validazione (R-IAM-7 rispettato per costruzione).

### Q1 RATIFICATA (2026-12-30): opzione A — morte completa della tabella

Utente: "a" — la tabella mcp_oauth_clients MUORE: hydra e' l'unica
system-of-record dei client MCP user-delegated, zero shadow. La morte
fisica avviene con patch di drop nella wave M7 (dopo la migrazione verde,
mai prima). Gli eventi register/delete restano auditati come eventi
piattaforma. La entity esce da ENTITY_REGISTRY nella stessa wave —
attenzione al drift-check: la patch drop e l'uscita registry devono
atterrare insieme o il drift-check la cerca invano.

### M7 LEDGER — morte fisica mcp_oauth_clients (2026-12-30)

Esecuzione completa, verde, pushata (us-v3 d8baedb).

**Sequenza**: spec RED certificata (mcp-cleanup.spec.ts — gamba 1 rossa perche'
la tabella esisteva) → rimozione codice (entity, oauth-client.service.ts,
registry entry, pulizia integration test small-services-governed) → patch di
morte scritta a mano → firma → applicazione al boot → GREEN 3/3 → prova del 9.

**Scoperte fossilizzate**:

1. **Il compare e' entity-driven per costruzione** — `buildDatabaseSnapshot`
   introspetta SOLO le tabelle dichiarate dalle entity del registry; una
   tabella orfana (db senza entity) e' strutturalmente invisibile al diff
   (`onlyInDatabaseTables` e' sempre vuoto in questo flusso). Conseguenza:
   la morte di una tabella NON e' mai auto-generata — va scritta a mano
   come patch nuova, precedente `20261124184500_phase5_approved_drops.sql`.
   Questo e' design deliberato e corretto: operazioni distruttive richiedono
   autorialita' umana.
2. **La chiave dev di firma locale e' `dev-micha`** (file
   `~/.primebrick/keys/dev-micha.ed25519.pkcs8.b64`) — NON `dev-micha-3`.
   Verifica empirica: derivazione spki dalla pkcs8 e confronto con le pubkey
   del keyring (keys.json conserva spki-der base64, non raw32). Firmare col
   key-id sbagliato produce `manifest_bad_signature` al boot — il motore
   abortisce degrado fail-closed, esattamente come progettato.
   `dev-micha-3` era la chiave del merge: il ledger di iam-ory-replaces-casdoor
   registra che fu passata via stdin dal workspace temp e DISTRUTTA dopo l'uso
   (shred) — il keyfile non esiste piu' da nessuna parte, per design.
   La chiave dev operativa corrente su questa macchina e' dev-micha.
3. **mcp_oauth_clients non aveva audit twin materializzato**
   (mcp_oauth_clients_audit assente dal catalogo) ne' FK inbound (zero righe
   pg_constraint): drop pulito, trigger e indici muoiono colla tabella.
4. **Il metadata router advertisement `revocation_endpoint` era casdoor-era
   morto** — nessuna route revocation e' mai esistita nel facade; rimosso,
   e colla lui il plumbing `cfg` ormai inutile in buildAuthorizationServerMetadata.
5. **dotazione env canonica regressioni in-container** (ri-misurata):
   SPEC_BASE_URL=http://127.0.0.1:3001 (lancelot lane ascolta su 3001, NON
   3003!), SPEC_HYDRA_ADMIN=http://hydra:4445, SPEC_HYDRA_PUBLIC=http://hydra:4444,
   SPEC_KRATOS_ADMIN=http://kratos:4434, SPEC_KRATOS_PUBLIC=http://kratos:4433.
   I default localhost delle spec dentro il container puntano al container
   stesso — fallimenti 28P01/ECONNREFUSED intermittenti nascono da li'.
   DATABASE_URL e REDIS_URL sono gia' corretti nell'env del container:
   NON sovrascriverli (la sovrascrittura manuale con password errata produce
   auth_failed 28P01 — misurato).
6. **Anomalia perimetro delimitata, NON risolta in M7**: il wiring casdoor
   dormiente largo (user.service/role.service/webauthn.service/casdoor.service/
   sdk-auth-ports) resta nel codice fuori dal perimetro facade MCP. E' debito
   di retirement separato — la pensione del container casdoor richiede quel
   censimento dedicato, non va misto silenziosamente in questa migrazione.
   Le chiavi config idp_* usate dal facade sono gia' morte per ritiro del
   secret nella migrazione Ory; la rimozione formale delle chiavi residue
   appartiene allo stesso scope del wiring dormiente.

**Prova del 9 wire**: register 201 → hydra admin 200 (unica system-of-record);
delete 204 → hydra 404; catalogo senza la tabella (count 0). Igiene: client
sonda rimossi da hydra a fine misura.

### M8 LEDGER — regressione full-harness era-hydra (2026-12-30)

**Gate finale: 112 verdi / 0 rossi / 3 skip, scoped controllers/http/__tests__
— harness canonico vitest in-container** (`bun node_modules/vitest/vitest.mjs
run src/controllers/http/__tests__` — il bin script .bin/vitest esige node,
assente nel container bun; il entrypoint mjs va lanciato via bun).

Tutte le suite del perimetro lane verdi: machine-identity, edge-frontier,
error-envelope, login-ory-chain/mfa-stepup/refresh-logout, auth-uniform-
responses, le tre spec oauth MCP riscritte (17/17), mcp-cleanup (3/3),
le golden migration (credentialed/public/welcome).

**File-level failures (5): IDENTICO debito preesistente ledgered** — artifact
risoluzione zod nell'ambiente vitest (z.object undefined in raccolta) su
collaboration/mcp-call/role-mappings/translations-find/entity-router-bulk-
extjson. Mai eseguiti in lane dalla BE-copy, wave dedicata, non bloccanti —
invariati rispetto al baseline pre-merge.

**Nota aritmetica onesta**: il totale test raccolti (115) differisce dal
baseline pre-merge (132) perche' le spec oauth erano state riscritte in M1
con gambe diverse dalle versioni casdoor-era e perche' nel baseline quelle
spec fallivano in raccolta (i loro test non erano nemmeno conteggiati). Il
confronto che conta: zero rossi contro uno, stesse classi di debito file-level.

**Golden amendment governata**: l'unico rosso emerso nella prima run M8 era
il byte-compare di /.well-known/oauth-authorization-server — la golden
casdoor-era portava revocation_endpoint, rimosso deliberatamente in M7.
Emendamento chirurgico del fixture (mai ricattura wholesale — la baseline
continua a pinnare ogni altro byte), documentato nel fixture stesso
(chiave amendments) e committato: us-v3 01a5cc9. Focused re-run verde
22/23 (1 skip preesistente), poi confermato nella matrice finale.

**Scoperta harness fossilizzata**: `bun test` NON e' l'harness canonico —
raccoglie un sottoinsieme diverso e maschera la matrice vera. Canonico:
vitest via `bun node_modules/vitest/vitest.mjs run`, scope esplicito
src/controllers/http/__tests__ (bare run raccoglie anche i test unitari
modules/ — debito vault-mock/zod noto, fuori perimetro lane).

**Merge prep — stato branch**: feature/iam-lane us-v3 punta 01a5cc9, pushato.
Commits della migrazione sul branch: bddeb7b (M1 spec RED), 6ab3073 (M2-M6
implementazione), d8baedb (M7 morte tabella), 01a5cc9 (golden amendment).
Workspace ledger lane: questo file. Merge in develop NON ancora eseguito —
lane attive su develop in questo momento (compliance/cs/drivex/ops): il merge
e' il gate utente finale.

### MERGE-CLOSE M8 — feature/iam-lane in develop (2026-12-30 sera)

**La migrazione MCP facade e' la verita' di piattaforma.** Sequenza eseguita
secondo la meccanica ledgered (iam-ory-replaces-casdoor.md:4681-4686):

1. integrate develop nella feature: 19 commit entrati (lavoro security/rs/py
   lane), ZERO conflitti — stavolta nemmeno il MANIFEST (le patch altrui
   erano di altri servizi, non lancelot);
2. verifica sullo stato integrato: typecheck pulito + canarina 23/23 verde
   su 5/5 file perimetro (oauth x3 + mcp-cleanup + login-ory-chain);
3. push integrate, detach lane worktree, finish governato dal machine
   checkout: `9bfa36d Merge branch 'feature/iam-lane'` in origin/develop,
   branch cancellati local+remote.

Audit gitflow post-finish: un ORPHAN straniero segnalato (feature/security-lane
risulta fully merged ma mai chiusa col finish governato) — territorio
security-lane, NON chiuso da questa lane per isolamento; visibile alla
proprietaria nel suo prossimo audit.

Contenuto portato in develop (4 commit): spec riscritte era-hydra (bddeb7b),
implementazione facade hydra-backed completa (6ab3073), morte fisica
mcp_oauth_clients + revocations metadata cleanup (d8baedb), golden amendment
(01a5cc9). Effetto rollout: il machine checkout era-develop applichera' la
patch di morte al primo restart/rebuild — zero consumatori residui misurati,
operazione sicura; gli MCP client esterni si ri-registrano dinamicamente
per protocollo RFC 7591.

**La lane e' CHIUSA. Debito consapevolmente lasciato fuori perimetro**:
il wiring casdoor dormiente largo (user/role/webauthn services +
sdk-auth-ports) resta nel codice — pensione completa del container casdoor
subordinata a quel censimento dedicato, seedato come workstream futuro.
