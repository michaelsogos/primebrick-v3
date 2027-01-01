# IAM: Ory replaces Casdoor (Kratos, Hydra, Polis, Oathkeeper)

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis — an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.
11. Michael turn rules (2026-12-26): evidence first, then decide. Commit +
    push on the feature branch every turn, no approval needed for
    commit/push. Finish/merge/release ONLY on Michael's explicit command.
    No summaries, no backstory. Nothing on Michael's machines or real
    services without his prior approval.


12. PARALLEL MODE (Michael, 2026-12-26): prepare everything with zero
    impact on running sessions. No code changes to Lancelot/bricks/SDK
    until the critical point of no return, and STOP before that point:
    Michael reviews how the change will be made before it is made.
    Standalone auth logic will be removed forever — always GATEWAY mode,
    something is always in front. That removal is a critical-point change.
13. QUALITY: superior development quality. Doctrine, docs, patterns and
    conventions govern every line — naming, where, when, how. Before
    anything in TIC, read the documentation. No code written "as you like".
14. SYSTEM SHAPE: complex, multi-microservice, multi-repository. An impact
    anywhere is an impact everywhere. Census cross-repo before touching.
15. ISOLATION: clone, pull, feature/hotfix branch, work isolated in Docker
    dev. Never work on the host machine. Never disturb other sessions.
16. PINNING: these rules live in this plan, re-read every turn, because
    chat memory is labile. The plan is the pin.

# ⭐ RATIFIED DOCTRINE — the current truth, fossilized (2026-12-26 evening)

Ratified in user confrontation, first round. These are BINDING constraints
for every design and implementation decision in this lane.

> ⚠️ **FOSSILIZATION RULE (user directive 2026-12-26 evening):** this plan
> carries ONLY the latest truth. Anything superseded is rewritten in place
> or explicitly marked ❌ SUPERSEDED with pointer to current truth — never
> left as confusing parallel versions.

## R-IAM-1 — Lancelot NEVER validates user tokens, in NO deployment configuration

User verbatim: "lancerot non fa più quello che fa adesso, fa meno" — agreed.
The only token Lancelot ever verifies is the **frontier token** (the edge
attestation proving the request came through the approved edge). On top of
that verification Lancelot does its real work: extract claims, resolve
(IdP sub → internal UUID, roles → permissions via `role_mappings`), produce
the sealed+signed AuthUser package for the mesh. Authentication and
resolution are TWO DIFFERENT THINGS, separated forever: if Lancelot ever
validates user tokens again we have two partial authenticators ("un piede
in due scarpe") and the edge component becomes pointless.

**❌ SUPERSEDED — the "passthrough family" is DEAD:** the agent had proposed
a fallback where an edge unable to sign tokens passes the user token through
and Lancelot validates it via the IdP JWKS (what happens today with Casdoor).
The user killed this: the answer for an incapable edge is NEVER "Lancelot
validates the user token" — it is "the supplied Oathkeeper stays installed".
No passthrough mode exists in the design. Ever.

## R-IAM-2 — No valid deployment without an authentication terminator

> ⚠️ SUPERSEDED nella forma supplied 2026-12-29 sera — vedi sezione
> INCIDENTE TOPOLOGIA E3 in coda al piano: la forma vincolante e'
> oathkeeper DECISION-API DIETRO Lancelot, mai proxy davanti. Resta valido
> il principio per il caso ENTERPRISE BYO-edge (il gateway del cliente
> inietta l'attestazione). Storia mai riscritta — marker per puntatore.

Every valid deployment has exactly ONE authentication terminator in the
request path in front of Lancelot:

| Customer situation | What installs | Who terminates authentication |
|---|---|---|
| Brings a capable edge (Kong, Traefik, Tyk, Gravitee, APIM, Apigee, AWS/GCP/Azure gateways) | Oathkeeper NOT installed (BYO gateway) | Their edge — emits the frontier token |
| Brings nothing, or only a WAF/Front Door (not an auth terminator) | Oathkeeper ALWAYS installed (supplied module) | Our Oathkeeper |

A WAF / Azure Front Door alone is a network appliance, NOT an authentication
terminator — it can coexist in front of everything without changing anything.
This is rule 12 of the turn protocol made stricter and explicit.

## R-IAM-3 — The frontier contract is a STANDARD, never Oathkeeper-specific

The edge→Lancelot contract MUST be expressible as pure configuration
(issuer, JWKS URL, claims mapping) — never a mechanism only Oathkeeper can
produce. Verified facts:

- Oathkeeper's `id_token` mutator transforms any authenticated credential
  into a signed **RS256 JWT**, public key exposed at
  `/.well-known/jwks.json` — pure OIDC standard, nothing proprietary
  (Ory docs, verified 2026-12-26).
- Lancelot ALREADY owns the exact verification machine: `verifyAccessToken`
  does JWKS discovery from the configured issuer, verifies
  signature/expiry/issuer/audience (`primebrick-v3-sdk/src/auth/oidc-verifier.ts:85-93`),
  issuer is pure configuration — the same code that today validates Casdoor
  tokens tomorrow validates the frontier token, whoever mints it.
- Proof test of the constraint: swapping Oathkeeper for APIM/Kong/any
  capable edge MUST be a configuration change, never a code change. If a
  need ever appears that only Oathkeeper can satisfy, the design has failed
  and gets redone.

## R-IAM-4 — Oathkeeper is a replaceable module like everything else

Oathkeeper is the SUPPLIED/reference implementation of the edge role, never
an architectural invariant. Keycloak replaces Kratos+Hydra+Polis functionally,
and the customer edge replaces Oathkeeper when capable — otherwise the
supplied Oathkeeper stays. Verified structural fact: even the Keycloak
ecosystem treats edge and IdP as separate roles — Keycloak's own edge proxy
(Gatekeeper/Louketo) was EOL'd in November 2020, they redirect to
oauth2-proxy. Keycloak does NOT provide a frontier component. Polis plays on
the LOGIN plane (how enterprise users sign in — SAML/OIDC normalization +
SCIM provisioning), NOT the traffic plane — it does not help with the edge
attestation question at all.

## R-IAM-5 — Bricks are zero-impact BY CONSTRUCTION

Verified on code: bricks never receive any user JWT — the internal
Lancelot→brick transport carries per-service HMAC-signed provenance headers
+ AES-256-GCM sealed identity blob, verified in five gates before routing
(presence, ±30s freshness, anti-replay nonce, per-service vault-derived
HMAC, GCM integrity — plus cleartext `x-user-*` injection stripping).
This chain is IdP-agnostic by construction: the migration changes NOTHING
brick-side. Receipts: `primebrick-v3-sdk/src/auth/http-signing.ts:256-303`,
`src/auth/edge-verification.ts:37-46`, `src/http/http-server.ts:164-172`,
`src/microservice/create-microservice.ts:1102` (default enforce).

## R-IAM-6 — Container topology: separate containers, one process each

Answer to the user question (2026-12-26 evening): the Ory components run as
SEPARATE Docker containers, one process per container — never crammed into
a single container. Rationale: (a) one-process-per-container is the Docker
best practice; (b) modular lifecycle IS the product doctrine — every
component is independently present/absent per deployment (BYO replacements),
and independent containers are exactly that modularity made physical;
(c) they share the `primebrick-infra-net` network and the supplied
PostgreSQL server (logical databases per component), matching the platform
infra shape — redis/nats/seaweedfs/postgres already run as separate
containers on that network (measured live 2026-12-26: `primebrick-redis`
redis:8.8.0-trixie, `primebrick-nats` nats:2.14.3, `primebrick-seaweedfs`
chrislusf/seaweedfs:4.56, `primebrick-postgres-18` prime-infra-postgres,
`primebrick-casdoor` casbin/casdoor:3.118.0).

## R-IAM-8 — TUTTA la comunicazione transazionale la invia PrimeBrick, in OGNI modo di deploy (ratificato 2026-12-27)

Verbatim utente: "SE ANCHE FOSSE OKTA LE MAIL LE INVIO IO E TRANSACTIONAL
COMM!!!". Binding, senza eccezioni e senza distinzioni di deployment:

1. NESSUN IdP — supplied Ory, Keycloak on-prem, Okta/Entra cloud — invia
   MAI una mail agli utenti per conto del prodotto. L'IdP non è un mailer,
   mai. Al massimo (modo supplied) segnala un evento a noi; nei modi BYO
   non segnala nemmeno — gli eventi di prodotto nascono nel prodotto.
2. TUTTA la posta transazionale esce da herald con template/i18n/branding/
   audit PrimeBrick: inviti, onboarding, magic link, OTP di invito, alert,
   notifiche, codici di verifica/recupero del piano credenziali supplied.
3. Conseguenza architetturale vincolante: il prodotto NON entra mai in
   flussi dove l'IdP spedirebbe mail ai nostri utenti — provisioning negli
   IdP esterni è silenzioso (API/SCIM), la superficie di onboarding è
   sempre nostra. Le mail di sicurezza del piano credenziali esistono solo
   nel modo supplied, e lì il courier HTTP di kratos le consegna a noi.
4. ERRORE CORRETTO (ledgered, R8): l'analisi precedente aveva concesso
   che in modo cloud "le mail di famiglia B sono dell'IdP e va bene così" —
   FALSO come frame: non esiste mail di prodotto che appartenga all'IdP
   in nessun modo. Ciò che avviene dentro l'IdP aziendale del cliente
   (reset password dei dipendenti interni presso il LORO IdP) non è
   comunicazione transazionale del prodotto — è interna al cliente e fuori
   dal perimetro PrimeBrick per costruzione.

## R-IAM-7 — MCP audience: facade injection + Lancelot intrinsic enforcement (ratified 2026-12-26 night)

User directive: "non si lascia indietro niente e nessuno… c'è solo il perfetto,
sempre e comunque" — one quality level everywhere, decisions NOW not in a
mythical future. And: "se Oathkeeper non riesce a fare la validazione AUD…
facciamola noi, in lancelot SEMPRE… se poi domani lo fa authkeeper lo
disattiveremo con bool in config o lo teniamo come doppio controllo — pur
mantenendo lancelot GATEWAY ONLY".

**The ratified design, fossilized:**

1. **The OAuth facade stays in Lancelot** (as today): MCP clients hit
   Lancelot's OAuth endpoints, never Hydra directly. The facade SEES the
   `resource` parameter before anyone can ignore it, stores it in the
   transaction (mechanism already existing: `lancelot/src/modules/mcp/oauth/oauth-transaction.service.ts`),
   and at consent-accept injects `grant_access_token_audience` with the
   correct per-resource audience, rejecting unknown resources.
   **Multi-resource is fully correct TODAY** — no Hydra upgrade, no license,
   no future dependency. (This corrects the agent's earlier lazy claim
   "multi-resource requires upgrade" — wrong: nothing is traded away.)

2. **Audience-resource enforcement in Lancelot is INTRINSIC and always-on** —
   classified correctly as AUTHORIZATION ("was this token meant for this
   surface?"), not authentication. The MCP spec itself puts the MUST on the
   resource server, which is us. It lives in Lancelot because the edge is
   replaceable (R-IAM-3/R-IAM-4): enforcement in the edge could silently
   vanish when a customer swaps gateways — in Lancelot it is invariant
   across edge, Hydra version, license. If the edge also covers it one day:
   config boolean or double-check (user verbatim). Quality enterprise for
   everyone, always — no tiering.

3. **The boundary that never moves**: cryptographic validation of user
   tokens (signature, expiry, issuer) = authentication = edge only, NEVER
   Lancelot (R-IAM-1 intact). Semantic authorization on edge-attested
   claims (audience-resource match, scopes, RBAC) = Lancelot, forever.
   The frontier token MUST carry the original token's audience claim —
   Oathkeeper's mutator copies claims natively; the frontier contract
   includes it (R-IAM-3 covers the mechanism).

**MCP research ledger (verified 2026-12-26 night, sources):**

- Empirical third-party spike on the EXACT version we install (Hydra
  v26.2.0, Aug 2026, `kljensen/yelukerest` issue #271): RFC 8707 `resource`
  param silently ignored in OSS v26.2.0 ("no adapter can make it bind"),
  but Hydra's native audience mechanism works end-to-end — verdict GO —
  provided the client audience allowlist contains the MCP resource URL
  (or refresh breaks). Real-world note: claude.ai observed NOT sending
  `resource` at all — client behavior is inconsistent by measurement.
- fosite (Hydra's engine) merged RFC 8707 support 2026-05-25 (commit
  54bfd0b, external contribution motivated by the MCP spec) — AFTER the
  OSS v26.2.0 cut (March 2026). OEL ships it since 26.4.7 (Oct 2026).
  OSS will get it eventually — timing unknown, decisions are made on
  today's facts.
- `oidc.dynamic_client_registration.default_audience` config NOT present
  in v26.2.0 nor master config schema (verified spec/config.json both
  tags) — OEL-only convenience. Irrelevant: the facade injects audience
  at registration proxying, mechanism already ours.
- MCP spec (2026-07-28) verified: clients MUST send `resource`, servers
  MUST validate tokens were issued for them, token passthrough forbidden.
- Our current custom implementation already ships consent+PKCE-S256+DCR+
  RFC 9728/8414 metadata but has NO resource/audience binding anywhere
  (grep-verified) — migration to Hydra loses NOTHING on this front; the
  audience design above is a net gain over both today's state and stock
  OSS Hydra.
- Access token strategy consequence: tokens MUST be JWT (`strategies.access_token=jwt`)
  for audience to be inspectable — probe config decision, fossilized here.

## PROBE 3.5 LEDGER — dockerization Ory suite (2026-12-26, spec 15/15 GREEN)

Status: DONE in one session. Compose + configs: `scripts/ory-iam-probe/`.
Spec: `probe.spec.mjs` 15/15 GREEN. Project name `prime-ory` (NOT prime-infra:
compose-down lifecycle collision with be-v3 infra compose would be a shared-infra
kill switch — topology membership via shared external network primebrick-infra-net).

**Probe findings — measured, all valuable for the installer/task-4:**

1. **hydra serve.tls needs `enabled: true`** — undocumented in the reference
   config yaml (`internal/config/config.yaml`) but required by code
   (`cmd/server/handler.go`: `if cfg.TLS.Enabled`). Without it hydra silently
   serves plain HTTP even with valid key/cert configured.
2. **hydra SILENTLY degrades to HTTP when the TLS key is unreadable** — no
   fatal, only a generic "HTTPS is disabled" warning. Installer must verify
   the handshake, never trust config presence.
3. **Ory images run as uid 65532 (nonroot)** — mounted secrets/keys MUST be
   world-readable or owned accordingly (tls.key 0600 root = invisible to hydra;
   volume writes fail for keygen unless run as root + chmod).
4. **hydra non-dev REFUSES http issuer** (fatal at boot); **kratos does NOT
   enforce https** on base_url — asymmetric posture, measured.
5. **Production TLS shape confirmed in-repo**: `serve.tls.allow_termination_from`
   (CIDR whitelist) — "Hydra serves http instead of https when this option is
   set" — the documented edge-terminates-TLS deployment. Non-dev everywhere,
   zero --dev. Probe currently self-terminates TLS (no edge yet).
6. **kratos v26 config renames**: `default_browser_url` → `default_browser_return_url`
   (required key); `log.sensitive_redaction` removed. Strict config validation
   at boot (fails fast — good).
7. **oathkeeper config**: `authorizers` plural (not authorizer). Readiness =
   `rules_loaded` checker — empty rules file = permanent 503. First real rule
   `probe-frontier-echo` in place (anonymous → id_token mutator, upstream
   placeholder :4499) — the frontier-spike seed.
8. **hydra health endpoints live under /admin prefix internally** but answer on
   both paths; admin+public BOTH become TLS when serve.tls.enabled — spec must
   speak https to admin too.
9. **polis = zero-friction**: boots with env-only config (DB_URL/EXTERNAL_URL/
   NEXTAUTH_*), self-migrates postgres store, health answers version. Embeds
   Next.js 16.2.0. API_KEYS admin auth, NEXTAUTH_ADMIN_CREDENTIALS for UI.
10. Migration scale: hydra 224 migrations, kratos 338 — first-boot time cost
    seconds, no failure on supplied PG 18.
11. MSYS path trap hit again despite being ledgered (docker exec absolute
    paths) — MSYS_NO_PATHCONV=1 on EVERY docker invocation, no exceptions.

**Prova del 9 (end-user surface)**: discovery doc with real endpoints, JWKS
with live RSA keys, kratos admin API answering, polis health version payload,
oathkeeper actively denying unmatched requests — all verified over the wire.

**Startup/config inventory for the installer** (user question — measured):
- hydra: config file strongly preferable to env (tls nested keys); needs
  secrets.system+cookie, issuer https, strategies.access_token=jwt (R-IAM-7),
  serve.tls or allow_termination_from depending on edge presence.
- kratos: config file mandatory-shaped (identity schema file mount, courier
  smtp, selfservice ui URLs — the future login/consent app URLs are config
  obligations even before the app exists).
- oathkeeper: keygen one-shot pattern (credentials generate RS256) + shared
  volume; access rules as mounted json repos; id_token mutator jwks file.
- polis: env-only, self-migrating, needs NEXTAUTH_SECRET + API_KEYS;
  OPENID_RSA keys optional for boot (embedded OIDC provider keys — needed
  when SAML→OIDC bridge used, evaluate in the polis slice).

## FRONTIER SPIKE LEDGER (2026-12-26 evening, spec 12/12 GREEN)

The R-IAM chain measured end-to-end on our own stack, spec `frontier.spec.mjs`
12/12 GREEN: machine client → hydra token (audience-bound) → oathkeeper
validates via JWKS offline → substitutes frontier JWT → echo upstream receives
ONLY the frontier attestation carrying aud+scp+sub. Denial without token and
with forged token verified; passthrough mathematically excluded.

**Measured truths that close open design questions:**

1. **audience NOT auto-bound for client_credentials** even with client
   allowlist configured (`aud=[]` measured). BUT explicit `audience` param at
   /oauth2/token binds correctly, and non-allowlisted audience is REJECTED
   with invalid_request — the invalid_target semantics exist natively in OSS
   v26.2.0. The facade injection design (R-IAM-7) is fully viable with native
   mechanisms, zero workarounds.
2. **frontier token claim propagation works via template**: jwt authenticator
   copies ALL user-token claims into session.Extra
   (`pipeline/authn/authenticator_jwt.go` — `session.Extra = claims`); the
   id_token mutator `claims` template re-emits them. Frontier token now
   carries aud+scp+sub — R-IAM-7 point 3 contract proven.
3. **hydra TLS reverted to plain-http internal** — production truth: hydra
   never terminates TLS in real deployments (edge does); the slice-1 self-TLS
   experiment closed as detour (findings stay valid: enabled flag, silent
   degradation, nonroot uid). probe.spec.mjs checks back to http, still 15/15.
4. **jwt authenticator config**: jwks_urls + trusted_issuers; offline JWKS
   validation (no per-request introspection — the production-efficient shape).
5. **echo upstream**: bun 1.5.0-alpine fleet pin, 25-line echo.ts — the
   terminal consumer pattern for all future chain probes.

## PRIME-INFRA MIGRATION + RELIABILITY LEDGER (2026-12-26 night)

User ratification (verbatim anger, correct): the Ory suite belongs in project
prime-infra — casdoor IS service casdoor of project prime-infra (label-verified
on postgres/redis/nats/casdoor), Ory replaces it THERE. The agent's prime-ory
project choice was an override of the user's explicit instruction — corrected.
Lifecycle discipline fossilized in the compose header: NEVER bare compose down
in any prime-infra file; per-service stop/rm/up only (same discipline the
existing infra files already live by).

Migration executed: daemons renamed to infra-citizen names (primebrick-hydra,
primebrick-kratos, primebrick-oathkeeper, primebrick-polis — casdoor naming
convention), one-shot scaffolding keeps primebrick-ory-* prefix, echo stays
scaffolding. LESSON measured: renaming containers breaks INTERNAL references
— oathkeeper jwks_url pointed at the old hydra name, frontier spec dropped to
7/12 with 401s. Any rename must grep for internal consumers, not just labels.

**Reliability measured (user question — do restarts break keys?)**:
- hydra JWKS kids IDENTICAL across full container recreation AND restart
  (81dba788…/87647ed0… before = after): hydra stores signing keys in its
  postgres database — containers are disposable, keys are not. Tokens issued
  before a restart remain valid after. NO surprise rotations.
- oathkeeper frontier key persists in the named volume across restarts
  (keygen test -f guard never regenerates) — BUT volumes are project-scoped:
  the project rename created fresh volumes (one-time migration artifact,
  no consumers existed — noted for the installer: project naming is
  forever, choose once).
- Both specs re-GREEN post-migration in this session: probe 15/15, frontier 12/12.

## TLS DOCTRINE LEDGER (2026-12-26 night — user verbatim, ratified)

**Mesh TLS posture — user doctrine, ratified verbatim**: encrypted channel
everywhere (TLS 1.3+), NO certificate-authority verification, NO mTLS — like
"connect with sslmode=require": the channel is encrypted, the server cert is
self-signed and accepted, identity protection is handled by other means
(passwords, secrets, network posture). PrimeBrick is the enterprise product
in every deployment size — no TLS-less tier. The postgres-native-TLS campaign
exists in the user's roadmap (not yet written as a plan — his words).

**pg-proxy is PERMANENT infrastructure, never to be eliminated** — corrected
the agent's earlier reading ("lab device to be removed"). Its role is
TOPOLOGICAL, not just TLS termination: it is the DMZ publication point of
the dev-machine-as-production simulation. Topology ratified verbatim: this
Windows machine is dev/UAT; `devian` is the production-test server where the
installer is installed/tested; Tailscale is the VNet connecting them; devian
may cross machine-to-machine ONLY via TLS. The proxy (project prime-infra,
service pg-proxy, bound on the Tailscale IP 100.119.98.96) IS the public
exposure of postgres (5433 TLS-terminating sniffing relay), redis (6380 plain
rebait), NATS (4223 plain rebait) — installer BYO tests connect through it
exactly as production would connect to remote TLS infra. When postgres goes
TLS-native, the proxy becomes plain rebait for postgres too (same shape as
NATS/Redis today — TLS terminated at the service itself) and STAYS as the
publication point.

**Measured for the Ory TLS slice**: 100.119.98.96:5433 REACHABLE from inside
primebrick-hydra (nc probe 2026-12-26) — the production-shape measurement
(Ory → TLS → proxy → postgres) is executable today with zero new infra.
Current Ory DSNs are sslmode=disable (probe initial state).

**redis-tls plan cross-read receipts** (ai-plans/redis-tls-password-best-
practice.md, same workspace): redis TLS+password doctrine ratified
2026-12-26, no mTLS, tls-auth-clients no measured requirement, casdoor
CANNOT talk TLS redis (measured — irrelevant post-migration since Ory
replaces casdoor), secret placement doctrine: only env var is DATABASE_URL,
everything else lives in config_entries.

## TLS POSTURE SLICE LEDGER (2026-12-26 late night — tls-posture.spec 10/10 + regressions green)

**Result**: PostgreSQL terminates TLS natively (cert self-signed in PGDATA
volume, ssl=on persisted via ALTER SYSTEM in the volume — survives recreation
by construction). Dual-accept migration posture measured: pg_hba `host all
all all scram-sha-256` already covers plain+TLS — zero consumer breakage.
Ory suite migrated: hydra/kratos sslmode=require, polis sslmode=no-verify.
Database testimony (pg_stat_ssl): hydra/kratos/polis sessions TLSv1.3
TLS_AES_256_GCM_SHA384. Full recreation re-verified: probe 15/15,
frontier 12/12, tls-posture 10/10 in this session.

**MEASURED — the node-postgres CA trap (user predicted it verbatim)**:
node-postgres diverges from libpq sslmode semantics — `require`/`prefer`/
`verify-ca` are ALIASES FOR verify-full (security warning printed by
pg-connection-string itself, measured in-container). Doctrine posture
(encrypted channel, no CA verification) = `sslmode=no-verify` producing
ssl:{rejectUnauthorized:false}. Go components (hydra/kratos, pgx) follow
libpq semantics — require is correct there. This split is PERMANENT
installer knowledge: the sslmode value depends on the CLIENT DRIVER, not
on the doctrine — same posture, different spelling per driver.

**Polis lazy pooling**: connections exist only during activity, idle-close
in seconds — pg_stat_ssl capture needs the boot-migration window (spec
choreography: restart + poll), ledgered in the spec itself.

**INCIDENTS — agent failures, ledgered with equal prominence (R8)**:
1. RESTART OF SHARED INFRA DURING OTHER LANES' WORK — the postgres restart
   for ssl enablement (a) was unnecessary in form: ssl is reloadable since
   PG10, SELECT pg_reload_conf() would have sufficed — not verified
   beforehand; (b) coincided with a Docker Desktop control-plane hang that
   stopped ALL lanes for ~30 minutes. User ratification verbatim: work on
   Ory only, NEVER restart machines in use. RULE: shared-infra mutations
   require zero-restart methods or explicit scheduling — never during
   active multi-lane work.
2. `docker compose rm -f --stop` in a mixed daemon/one-shot compose file
   removes the DAEMONS TOO, not just the exited workers — the Ory suite
   was fully recreated as consequence. Data safe by construction (volumes+
   db) but the lesson stands: one-shot cleanup is per-service `compose rm
   <service>` never blanket rm. RULE fossilized here.
3. Docker Desktop recovery happened without agent diagnosis (user-side or
   self-heal) — the CLI hang root cause remains UNCERTAIN, not censited.

## R-IAM-9 — The merged browser-plane architecture (RATIFIED user directive 2026-12-27)

User verbatim: "la UX e' nostra non si discute, ma sfruttiamo lo standard
oidc che prevede perfettamente che la page non debba necessariamente
essere hosted da idp — la regola e' che tutto il sistema deve essere
protetto server side perche' in qualsiasi caso il FE e' la superficie
attaccabile e quindi fonte insicura, questo per design (CSRF e' provato
che e' una tecnica che non funziona) — noi dobbiamo usare il nostro FE
interfacciato con lancelot che esegue per noi i processi OIDC standard
in modo che tramite config la superficie IDP possa cambiare".

**The ratified shape:**

1. FE talks ONLY to Lancelot, product contract, ONE shape in every mode.
   The browser never speaks any IdP protocol — not kratos flows, not
   OIDC redirects as a client.
2. Lancelot is the confidential server-side executor of the identity
   processes. The FE is the attackable surface by design — everything
   security-bearing executes server-side (BFF doctrine).
3. SUPPLIED mode driver: Lancelot drives kratos SERVER-SIDE through the
   API flows (no cookies, no CSRF — MEASURED 2026-12-27 probe:
   GET /self-service/login/api 200, password login 200 returns
   session_token `ory_st_…` len 39, NO cookie set, whoami with Bearer
   session_token 200 — the full server-driven path exists and works).
   The session material never reaches the browser as JS-visible data;
   the browser carries an httpOnly cookie whose exact content shape is
   probe-design work (candidate: the kratos session token itself, so the
   edge whoami validates it directly and revocation stays instant).
4. BYO mode driver: Lancelot is the OIDC confidential client — authorize
   URL built from CONFIG issuer, code exchange server-side with vault
   client secret, tokens never touch the browser. Same FE contract.
   The one redirect to the customer IdP page is inherent to federation
   and correct there (the user authenticates AT their IdP by design).
5. IdP surface swappable BY CONFIG: the per-mode driver is the adapter
   boundary — each driver fully exploits its own IdP natively (kratos
   API flows / OIDC standard), no fake common wire protocol. The product
   contract above the drivers is uniform; below them each mode is native.
6. Kratos/hydra public APIs are NEVER edge-exposed: browser traffic
   reaches identity components only through Lancelot (rate-limited,
   keyed — the bruteforce campaign plane stays in front).
   Server-to-server paths (oathkeeper whoami validation, admin API for
   invitations/provisioning) stay inside the network.

**SUPERSEDED before ratification**: the rebate analysis (browser speaks
kratos-native through transparent Lancelot proxy, ledgered earlier same
day) — viable but architecturally inferior: it would couple the FE to
the kratos flow protocol and depend on browser-side CSRF. The merged
design replaces it entirely. Honest ledger: the rebate was never built,
no code dies.

**Open implementation measures for probe (task-4 design inputs)**:
MFA/aal2 upgrade through API flows; WebAuthn ceremony pass-through
(server-issued challenge, browser navigator.credentials, assertion
return — the pattern already proven today in webauthn.service.ts
against Casdoor); exact browser-cookie content shape; edge validation
shape in BYO mode (who validates the Lancelot-issued session — the
frontier contract R-IAM-3 must stay satisfied); hydra's exact role in
the browser plane in supplied mode (possibly none — kratos session
direct, hydra stays machine-plane R-IAM-7 — TO MEASURE, not assume).

## R-IAM-9 REFINEMENT — ONE OIDC machinery everywhere, not two drivers (user directive 2026-12-27, MEASURED)

User verbatim: "se per connettermi a keycloak o entra devo usare client
OIDC riservato, per quale cazzo di motivo non lo posso fare anche con
KRATOS/HYDRA". Answer measured: NO REASON — you can. The earlier
two-driver framing (kratos API flows for supplied vs OIDC for BYO) was
wrong: hydra IS a certified OIDC issuer, and the full authorization-code
dance is executable ENTIRELY server-to-server.

MEASURED 2026-12-27 on the probe (measure-server-side-oidc.mjs), zero
browser participation:
1. create web client (authorization_code + refresh_token): 201
2. GET /oauth2/auth server-side: 302 to login URL, login_challenge
   present; hydra carries state in ONE cookie — held in server memory
   for the duration of the single login operation, never in a browser
3. PUT admin/oauth2/auth/requests/login/accept (subject, amr, acr): 200
4. follow redirect: consent_challenge present
5. PUT consent/accept with session claims (id_token/access_token extra):
   200, authorization code obtained
6. POST /oauth2/token: 200 — access_token + refresh_token + id_token
   (1281 chars), expires_in 3599

The correct division of labour this makes visible:
- HYDRA issues tokens and knows NOTHING about users — by design. The
  proof of authentication enters through the login challenge, accepted
  via ADMIN api server-side. No browser redirect is required in supplied
  mode: Lancelot executes the whole dance.
- KRATOS remains the credential store and the authentication proof: in
  supplied mode Lancelot verifies the user credentials against kratos
  FIRST (API flow / mechanisms still being measured for MFA+WebAuthn),
  THEN tells hydra "subject X authenticated with amr/aal" via the
  challenge accept. This is hydra's reference architecture, minus the
  browser redirects.
- BYO mode: identical OIDC client machinery, issuer = customer IdP;
  the only difference is WHERE credentials are typed — their pages,
  inherent to federation, not a UX cost.

Consequences:
- ONE token model in every mode: hydra-issued (or issuer-config) access
  token + refresh; edge validation uniform via JWKS per-issuer config
  (R-IAM-3 frontier contract untouched).
- The adapter count answer stands but shrinks further: not even two
  drivers — ONE protocol machinery + the irreducible per-mode
  authentication-step glue (kratos-verify in supplied, external-IdP
  pages in BYO).
- Probe artifact noted: issuer configured https://localhost:4444 while
  the probe speaks plain http internally — redirect follows needed a
  scheme rewrite. Production config is consistent; installer must pin
  issuer correctly.

OPEN measures (unchanged + sharpened): revocation semantics of the
browser session (offline-JWKS access tokens outlive logout — candidates:
short expiry + refresh rotation, or edge introspection stateful); exact
cookie content shape; ordering/claims of the kratos-verify → challenge
accept glue incl. AAL2/MFA placement; WebAuthn ceremony pass-through.

## MEASUREMENT — MFA through API flows + hydra revocation cascade (2026-12-27, probe live, commit 8dc515c)

Ledgered late — measurement executed before commit 8dc515c, ledger gap
closed in the WebAuthn session. All byte-per-byte on kratos v26.2.0.

MFA/TOTP:
- Enrollment via settings API flow: secret extractable as base32 (len 32)
  from the node of type `text` with id `totp_secret_key` at
  `attributes.text.text`; QR available as base64 img node. Our pages can
  render both with own design — full UX ownership preserved.
- Password login on an MFA-enrolled identity COMPLETES AT AAL1 — kratos
  does NOT force the second factor. The MFA mandate is product policy
  (same shape as the email-verification flag today): Lancelot glue
  orchestrates the step-up before telling hydra "authenticated".
- aal2 flow creation WITHOUT a session -> 401 session_aal1_required by
  design; creating one with a session already aal2 -> 400 already logged
  in. Both logical, both measured.
- STEP-UP GREEN: aal2 flow + existing session + TOTP submit -> the SAME
  session upgraded to aal2, amr [password, totp] — not a new session.
- The enrollment session itself becomes aal2 (enrollment verifies a TOTP
  code) — UX design must remember this.
- Consequence: today's hand-rolled MFA machinery (challenge tokens,
  redis parking, mirrored secrets) has a measured native replacement.

Hydra revocation cascade:
- Revoking the refresh token CASCADES: the access token of the same
  grant becomes inactive at introspection. Instant logout is achievable.
- Introspection cost ~5-10ms/call — cacheable in redis with short TTL,
  matching the product's existing stateful-cached paradigm (profiles,
  role mapping, API keys already work this way).
- Offline JWKS validation cannot see logout until natural expiry — the
  core trade-off for the pending edge-validation-mode decision. Numbers
  now on the table.

Measure bugs honestly ledgered (mine, not design): hydra requires a
`state` param of minimum length (short -> invalid_state); the step-up
submit must present the existing session; the admin API has no TOTP
credential import field — enrollment via settings flow is the production
path anyway. Probe config gained totp/lookup_secret/webauthn methods
(were absent — reason the first TOTP inspection showed no nodes).

## MEASUREMENT — WebAuthn ceremony pass-through, end-to-end GREEN (2026-12-27, probe live)

The last big open measure — closure proof for R-IAM-9's riskiest surface.
Measured with a SOFTWARE AUTHENTICATOR standing in for the browser's
navigator.credentials (CBOR-encoded attestation, ES256 keys, correct
clientDataJSON), all flows driven ENTIRELY server-side by a cookie-jar
HTTP client. Script: measure-webauthn-passthrough.mjs.

HARD FACT 1 — API-variant flows carry NO webauthn nodes. The settings
API flow groups are [default, profile, password, lookup_secret, totp];
the BROWSER-variant settings flow additionally carries the `webauthn`
group. Same for login. WebAuthn is browser-flow-only in kratos v26 —
architecturally significant: the webauthn slice of the FE<->Lancelot
contract will be server-driven BROWSER-flow relays (cookie jar + CSRF
echo held in server memory, never in the browser — the same machinery
as the hydra dance). NOT a violation of R-IAM-9: the user's CSRF critique
targeted tokens-in-browser as defense; here nothing security-bearing
ever reaches the browser — the CSRF token is an internal server-side
mechanic of the relay.

HARD FACT 2 — the challenge is self-contained standard JSON. The
`webauthn_register_trigger` node's value IS the full
PublicKeyCredentialCreationOptions (rp, user, challenge b64url,
pubKeyCredParams, timeout, authenticatorSelection). Perfectly
transferable: Lancelot extracts -> FE feeds navigator.credentials ->
assertion JSON returns -> Lancelot submits. The relay payload is pure
JSON both ways.

Measured enrollment green:
1. settings browser flow server-driven: 200, csrf + trigger present
2. software-authenticator attestation submitted (webauthn_register field
   = {id, rawId, type, response{attestationObject, clientDataJSON}} all
   base64url): state success — passkey enrolled

Measured passwordless sign-in green (passwordless: true config required):
3. submit identifier+method=webauthn WITHOUT webauthn_login -> 422 by
   design (BrowserLocationChangeRequired — kratos has now persisted the
   challenge inside the flow internal context)
4. re-fetch MUST use /self-service/login/flows?id=<id> — the /browser
   endpoint CREATES A NEW FLOW (measure bug of mine, honestly ledgered);
   the re-fetched flow carries webauthn_login_trigger WITH the challenge
   (and a hidden identifier node)
5. assertion submitted ({id, rawId, type, response{authenticatorData,
   clientDataJSON, signature}} + identifier field — required, omitting
   it -> 400 "Property identifier is missing"): 200, ory_kratos_session
   cookie set
6. whoami with the passkey session: 200, correct identity, amr
   [webauthn]

The challenge dance is a two-step state machine inside one flow —
identifier first, then ceremony. For Lancelot this is a single endpoint
pair in the product contract; the FE sees only: "here is a challenge
JSON, give me an assertion JSON". Pattern continuity proven: exactly the
shape the product already runs today against Casdoor.

## MEASUREMENT — refresh rotation + reuse detection (2026-12-27, probe live, D4 evidence)

measure-refresh-rotation.mjs + measure-reuse-detection.mjs on hydra v26.2.0:
- rotation returns a NEW RT; the old RT is dead on first reuse attempt (400
  invalid_grant); the predecessor AT dies at rotation; normal rotation never
  harms the fresh AT
- REUSE DETECTION: presenting a used RT revokes the ENTIRE grant chain at
  introspection instantly (separation measured clean: AT2 live before the
  reuse attempt, dead after) — stolen-token detonation, inherited free
- fosite source cross-check (flow_refresh.go:109-111): RT expiry resets to
  now+lifespan at every refresh — the TTL is SLIDING by construction. User
  policy D4 implementable exactly as ratified: AT 1h, RT 24h sliding.

## R-IAM-10 — Edge validation = introspection stateful SYNCED, never offline-only (RATIFIED user directive 2026-12-27)

User verbatim: "se sono 10ms o 30ms, accetto l'overhead, preferisco
sicurezza massima, subito synced". The validation-mode fork is CLOSED:
browser-plane access tokens are validated at the edge by hydra
introspection, live, per-request — no offline-JWKS-only validation where
revocation stays invisible until natural expiry. The offline trade-off
is rejected by the user, not by measurement.

MEASURED numbers behind the ratification (measure-introspection-cost.mjs,
hydra v26.2.0 probe):
- sequential per-request pattern, 200 warm calls: min 4.2ms, p50 5.3ms,
  p95 8.2ms, p99 14.6ms, max 17.8ms, mean 5.7ms — inside the user's
  accepted envelope
- burst 20 parallel: wall 171ms, effective 8.6ms/call — hydra holds
- REVOCATION PROPAGATION: 34ms from revoke call to introspection
  inactive (the first poll already saw it dead) — "subito synced" is not
  approximate, it is measured-instant. Combined with the cascade fact
  (revoking the refresh token kills the access token of the same grant),
  logout is architecturally instant end-to-end.
- redis caching of introspection is NOT part of this ratification —
  synced means live per-request. Any future cache proposal must come
  with honest staleness numbers and is a separate decision.

Oathkeeper alignment note: oathkeeper ships an oauth2_introspection
authenticator — the supplied edge implements R-IAM-10 natively; the
frontier contract (R-IAM-3) is untouched since validation happens once
at the edge, never per-brick.

## MEASUREMENT — courier HTTP payload byte-exact + infra fixes (2026-12-27, probe live)

Courier (measure-courier-payload.mjs, user-initiated recovery — case (b)
of the census, the pipe where courier is the ONLY extraction channel):
- kratos v26 config shape is courier.http.request_config {url, method,
  headers, body} — the naive courier.http.{uri,auth} shape is REJECTED
  at boot with a schema error (measure bug of mine, honestly ledgered;
  exact shape read from embedx/config.schema.json)
- the POST arrives with our custom auth header intact; payload (default
  jsonnet template) carries: recipient, to, subject, body (kratos-rendered
  plaintext, ignorable), template_type ("recovery_code_valid" — the
  discriminator herald switches on), and the RAW MATERIAL IN THE CLEAR:
  recovery_code "139025", recovery_url, verification_code, verification_url.
  Herald can render the entire envelope with own templates/i18n/branding
  and never use kratos's rendered body — the design assumption of the
  courier receipts section is now byte-proven.
- the default template extracts a FIXED field subset; widening (identity
  traits, per-template extras) is a jsonnet template decision at config
  time (file/base64 URI) — flagged for the task-4 design, not blocking.

INFRASTRUCTURE DISCOVERIES (R9 — the M2 anomaly forced the stop):
- kratos serve requires --watch-courier or messages queue in the DB and
  are NEVER dispatched — no error, silent black hole. Installer-critical
  knowledge, now in the probe compose and fossilized here.
- sslmode drift CLOSED: the two migrate one-shots (hydra/kratos) were
  sslmode=disable while daemons run sslmode=require — aligned, verified
  green (kratos-migrate rerun: "Migrations already up to date" +
  SUCCESS over the encrypted channel; pg server ssl=on measured live).
  No plaintext postgres channel exists anywhere in the probe anymore.

## TASK 4 DESIGN OPENED — FE↔Lancelot contract (2026-12-27, TIC, design-only)

Design artifact: `ai-plans/iam-fe-lancelot-contract.md` — endpoint-by-endpoint
mapping of today's surface (census receipts) onto the measured machinery.
Keystone finding: today's contract is ALREADY product-shaped (no endpoint
leaks IdP protocol shapes) — the migration is an ENGINE SWAP behind a
surviving contract, not a rewrite. Dies: both PG mirrors (passkeys,
mfa factors), mfa_challenge_token substrate, ceremony-cookie replay,
sync machinery. Open decision points D1-D4 listed at the bottom of the
design doc, pending user ratification. User directive active: TIC only —
STOP and warn before any product-code phase (TOC).

## DESIGN ANALYSIS — anti-lock-in: why the wire facade is the wrong tool + the SPA-runtime fork (2026-12-27, ⛔ SUPERSEDED SAME-DAY by R-IAM-9 REFINEMENT — ONE OIDC machinery everywhere. Questa sezione e' STORIA dell'analisi, non stato aperto: la decisione e' ratificata in R-IAM-9+refinement. user question, PENDING DECISION)

User: "il facade/adapter serve per non cadere nel lock-in — se domani
kratos non c'e', se ci danno keycloak o entra cloud?"

Census-based answer, three layers:

1. THE WIRE FACADE DOES NOT PROTECT — IdPs differ in WHAT CAN BE DRIVEN,
   not just in wire format. Kratos headless flow-JSON has no equivalent in
   Keycloak (browser login there = OIDC redirect to its pages, themes) nor
   in cloud (Entra/Okta = OIDC redirect, always). A facade hiding kratos
   flows behind generic endpoints cannot be re-implemented on top of an
   IdP that has no drivable flow API — the adapter would be a lie. What
   is portable across IdPs is PROTOCOL: OIDC is the one thing every IdP
   on earth speaks (keycloak, entra, okta, hydra itself).
2. WHERE THE ADAPTER LEGITIMATELY LIVES — the admin/management plane:
   createUser/setPassword/suspend/provisioning — already the architecture
   today (casdoor-api-client.ts IS that adapter; doctrine "PrimeBrick
   governs the IAM, sync before local write"). Kratos admin API, keycloak
   admin REST, entra graph = three implementations of one port. That port
   is ours, small, and honest. NOT the login wire protocol.
3. PRODUCT-OWNED SURFACES are already lock-in-free: invitations,
   onboarding, RBAC, orgs, api keys, audit — never depend on any IdP
   (R-IAM-8 family).

THE FORK THIS OPENS (browser-plane runtime, machine plane is ratified
R-IAM-7 and unaffected):

- OPTION A — dual runtime: supplied mode = SPA speaks kratos flows
  through the rebate, cookie session, edge whoami (stateful, instant
  revocation); BYO mode = SPA gains a second runtime, OIDC redirect,
  which must be built anyway because BYO is ratified. Cost: two browser
  runtimes. Gain: today's UX continuity (form login, no redirect dance),
  instant logout.
- OPTION B — uniform OIDC everywhere, BFF-shaped: SPA speaks ONLY OIDC
  authorization-code+PKCE in every mode. Supplied: hydra is the issuer,
  login/consent pages are ours playing kratos flows inside the challenge;
  Lancelot does code exchange server-side and sets tokens in httpOnly
  cookie (BFF pattern — JS never sees tokens, today's doctrine intact).
  BYO keycloak/entra: SAME SPA contract, different issuer — hydra may
  still normalize in front (polis federates SAML/OIDC upstream), or the
  customer IdP directly when the whole Ory stack is replaced. Edge
  validates hydra JWT offline JWKS (already measured frontier spec) —
  stateless. Cost: redirect dance UX, logout = revoke refresh + short
  access expiry (not instant); more moving parts (hydra login/consent
  challenges). Gain: SPA never speaks any IdP-specific protocol — the
  strongest anti-lock-in posture possible; the swap becomes issuer
  config, not code.
- IN BOTH options the kratos-flow login/settings PAGES exist only in
  supplied mode (in BYO mode credentials are managed at the customer
  IdP — those pages simply do not exist there) — that part of kratos
  coupling is irreducible AND harmless, because it is per-mode by
  definition.

Receipts: hydra OSS certified code+PKCE+refresh+DCR (plan module table);
login/consent challenge machinery inherent to hydra since v1; frontier
spec measured hydra JWT offline JWKS validation; kratos session whoami
measured probe; doctrine "JS never sees tokens" auth-session census.

## DESIGN ANALYSIS — kratos rebate through Lancelot vs direct edge exposure (2026-12-27, ⛔ SUPERSEDED BEFORE RATIFICATION by R-IAM-9 merged browser-plane — il browser non parla MAI alcun protocollo IdP, nemmeno via rebate trasparente. Storia dell'analisi, non stato aperto. user question, PENDING RATIFICATION)

User question: "serve che browser chiami kratos? non possiamo far fare al
lancelot il rebate proxy? non si espone kratos anche se e' previsto perche'
non e' sotto lancelot rate limiter!!!"

Verdict analysis with receipts — the rebate is viable AND required:

1. VIABILITY — nothing in kratos browser flows requires direct exposure:
   flows are pure cookie+JSON HTTP (measured probe: login/registration/
   whoami/logout all AJAX-JSON with cookie jar, zero server-side redirects
   needed — IDENTITY FLOWS TIC LEDGER). Cookies are host-only HttpOnly
   (measured: no Domain attribute) — they rebind transparently to whatever
   host the browser sees, a transparent proxy adds nothing but forwarding.
   Action URLs inside flow JSON are generated from serve.public.base_url
   config (probe kratos.yml:7-9) — pointing base_url at the external
   rebate path makes emitted URLs browser-correct by configuration.
   OPEN MEASURE for probe: base_url path-prefix support + return_to
   validation through the rebate (small, measurable).
2. NECESSITY — the user catch is architecturally decisive: login is THE
   brute-force surface and the keyed rate-limiting machinery lives in
   Lancelot (auth-credentialed.routes.ts:1-30 — traffic keying table
   ratified 2026-12-09 in the bruteforce campaign: per-username keys,
   ip_only for identity-less endpoints). Edge-exposed kratos would bypass
   ALL of it — unacceptable under one-quality-level doctrine.
3. REBATE vs FACADE — the distinction that keeps exploitation clean:
   rebate = byte-transparent forwarding of the kratos flow protocol
   (browser speaks native kratos JSON, zero payload reshaping) with our
   security plane in front; facade = recreating /api/v1/auth/login-shaped
   endpoints re-servering the flows = trap 1 of the exploitation census.
   The rebate is the GOOD pattern.
4. CONSISTENCY — same shape as R-IAM-7 hydra facade (MCP clients never
   hit hydra directly). Generalized doctrine candidate: NO Ory public API
   is ever edge-exposed; browser/machine traffic reaches Ory ONLY through
   Lancelot; oathkeeper<->kratos whoami validation and all admin API
   usage stay server-to-server inside the network, never browser-path.
5. WebAuthn RP-id unaffected: ceremonies bind to the domain the BROWSER
   sees (Lancelot's), configured in kratos webauthn rp settings — proxy
   topology irrelevant to the ceremony.

## TIC CENSUS — full auth-surface mapping Casdoor→Ory (2026-12-27, user-commissioned)

### Topology measure (R9 anomaly resolved)

- `primebrick-lancelot-dev` serves port 3001 LIVE (docker ps measured) —
  lancelot (us-v3 brick) IS the gateway today; be-v3 is the extraction
  origin. auth-session.service.ts byte-near-identical in both (599 lines,
  1 import-line diff). Census target = lancelot paths, valid for both.
- us-v3 arch doc confirms shape: FE -> gateway only, bricks behind /svc
  proxy, GATEWAY-RESOLVED headers (primebrick-us-v3/docs/dev-guide/architecture.mdx).

### A. Today's surface — the complete inventory (receipts: lancelot/src)

1. BROWSER SESSION (cookie-only end-to-end, census already ledgered):
   POST /auth/login (password grant proxied to Casdoor, MFA branch,
   email-verification enforcement auth-session.service.ts:168-172, sets
   httpOnly cookies), POST /auth/refresh (refresh grant proxied :281-283),
   POST /auth/logout, GET/PATCH /auth/me, preferences CRUD,
   change-password, mcp-oauth-consent, dismiss-auth-method-enforcer.
2. MFA — HYBRID hand-rolled+Casdoor: enroll begin/finish proxy Casdoor
   /api/mfa/setup/* (casdoor-api-client.ts:790-952); factor MIRROR in our
   PG user_mfa_factor with encrypted TOTP secret copy (mfa.service.ts:286-296);
   mfa_challenge_token = OUR signed JWT with vault secret
   (mfa-challenge-token.ts, vault key mfa_challenge_signing_secret);
   Casdoor tokens stashed in redis keyed by jti TTL 5min pending verify;
   step-up initiate/verify for sensitive ops (mfa-step-up.middleware.ts).
3. WEBAUTHN — fully proxied to Casdoor: signup/signin begin/finish replay
   Casdoor ceremony cookies (webauthn.service.ts:410-504); after signin
   finish OAuth authorization-code exchange; user_passkeys PG MIRROR table
   exists because Casdoor bytea lookup is broken on PG (documented);
   sync-passkeys endpoint = reconciliation machinery for that mirror.
4. INVITATIONS — 100% ours (already censused): token SHA-256 our DB,
   OTP ours, magic link fragment, complete-onboarding writes password
   to Casdoor as final step.
5. USERS/ORGS/ROLES — dual-write: users CRUD/suspend/reactivate/
   change-password sync to Casdoor /api/add-user|update-user|set-password|
   delete-user; organizations sync /api/*-organization; roles /api/*-role
   with role.users membership driving the JWT roles claim.
6. MCP OAUTH — hand-rolled server delegating to Casdoor: our endpoints
   /.well-known/oauth-authorization-server + oauth-protected-resource,
   /mcp/oauth/authorize|token|register|callback; token endpoint proxies
   Casdoor /api/login/oauth/access_token with our oidc client credentials
   (oauth-public.routes.ts:261-337); consent ours; DCR ours
   (mcp_oauth_client_entity PG); transaction state in redis.
7. VALIDATION/RESOLUTION per request (already censused): JWT offline JWKS
   then STATEFUL user resolution redis/PG/JIT; role_mappings redis 5min;
   api keys = OUR PG entity (api_key_entity) + redis cache — never Casdoor.
8. SECURITY PLANE ours: auth_events, login-alert, traffic keying/rate
   limiting (security-auth-bruteforce-hardening campaign), check-email/
   check-username public endpoints, password-policy.

### B. Ory capability receipts (docs, 2026-12-27)

- MFA native: TOTP/WebAuthn/lookup secrets/SMS/email-code; AAL1/AAL2 in
  session with authentication_methods array; STEP-UP native doc
  (ory.com/docs/kratos/mfa/overview — network/kratos/mfa/step-up-authentication)
  + probe config already carries privileged_session_max_age: 15m.
- Import: PATCH /admin/identities batch up to 1000 pre-hashed; credentials
  import covers passwords (cleartext or hashed BCrypt $2a$ PHC), TOTP,
  WebAuthn, passkeys, lookup secrets, social sign-in
  (ory.com/docs/kratos/manage-identities/import-user-accounts-identities).
- Password migration hook exists (UsePasswordMigrationHook field,
  kratos identity/handler.go) + documented transition-period pattern;
  sessions NOT importable (docs migrate-to-ory/migrate-identities).
- MEASURED in dev casdoor DB: password_type per-user, bcrypt format
  $2a$10$... byte-standard (189 plaintext rows = E2E users, dev-only).

### C. Mapping + exploitation verdict (the user question)

Rows: see chat report 2026-12-27. Verdict summary ledgered:
- WELL-EXPLOITED rows: MFA (kratos deletes our hand-rolled challenge/
  step-up machinery), WebAuthn (ceremony proxy + PG mirror both die),
  MCP OAuth (hydra certified replaces hand-rolled, R-IAM-7 facade),
  password migration (native bcrypt import, zero resets),
  invitations (stay ours + admin extraction measured).
- FORCING-RISKS catalogued (how NOT to use Ory): replicating password-
  grant credential-proxying through Lancelot; recreating /auth/refresh
  for browser sessions (kratos sessions have lifespan, no refresh grant);
  keeping a passkey mirror table; wrapping every kratos flow behind
  adaptation layers recreating today's API verbatim.
- STAYS-OURS rows (correct division): orgs/RBAC/permissions/api keys/
  invitations machine/security plane/preferences — never IdP concerns.

### small drift note (parked, not today's scope)

compose migrate one-shots still carry sslmode=disable + hydra env DSN
duplicate (daemons use config-file sslmode=require, tls-posture spec
10/10 attests runtime posture) — align in the installer task.

## MEASUREMENT — admin-driven secret extraction (2026-12-27, probe live)

Kratos v26.2.0 measured (measure-admin-driven.mjs):
- POST /admin/identities -> 201 active, verifiable address status PENDING
  — compare self-service registration where status was SENT: admin-driven
  creation is SILENT, zero mail fired, kratos knows nothing about delivery
- POST /admin/recovery/code -> 201 with FULL EXTRACTION in response body:
  recovery_code (6-digit OTP), recovery_link (URL carrying the flow id,
  host part = OUR ui_url from config), expires_at. PrimeBrick logic calls,
  receives the material, renders in herald, sends. Kratos generates and
  later verifies — never sends, never knows the mail existed.
- POST /admin/recovery/link -> 404 "disabled by system administrator" —
  the link-only variant is config-gated in v26; exact key non censited,
  irrelevant for the architecture: the code variant is the measured path
  and matches the OTP-shaped onboarding PrimeBrick already runs today.
- TWO extraction pipes therefore exist, one per initiator: (a) product-
  initiated (invitation, onboarding, admin reset) = admin API response,
  courier never involved; (b) user-initiated (self-service forgot-password
  click inside a kratos flow) = generation happens inside the flow state
  machine and the ONLY extraction pipe is the courier — hence the HTTP
  courier channel is not optional but is precisely the extraction pipe
  for case (b). Both pipes terminate in herald; envelope always ours.

## TIC CENSUS — the three questions DISSOLVED (2026-12-27, user-corrected)

User: questions were ignorant, answers already in the code. Census with
receipts — all three questions dissolved, no user decision needed:

**Q1 stateful validation — already the design, always was**:
- lancelot auth-session flow: JWT signature verified offline JWKS
  (sdk oidc-verifier.ts:1-15 STANDALONE-only) BUT every request then
  resolves the user STATEFULLY: user.service.ts:496-545 resolveInternalUuid
  = redis cache first (getCachePort, idpCodeCacheKey, TTL) -> DB SELECT
  user_profiles -> JIT provisioning insert. Role mappings redis-cached
  5min (sdk-auth-ports.ts:38-39, ROLE_MAPPINGS_TTL_MS). ApiKey cache
  shared sdk api-key-cache.ts:10 (5min TTL). User verbatim confirmation:
  "se non validi whoami non si va avanti, attenzione a redis cache,
  tutto gia' cosi'". Kratos whoami-statefulness = SAME SHAPE, zero
  paradigm change. The edge-whoami becomes one more cached resolution
  in an architecture already built of cached stateful resolutions.

**Q2 no public registration — invitation-only, always was**:
- auth-invitation.router.ts:1-20 + invitation.service.ts:1-15 — full
  onboarding machinery: admin-created invitation, SHA-256 hashed token
  (never raw), email via NATS/herald magic link, welcome page uses URL
  fragment #token (never leaks via Referer/logs), OTP 6-digit 5min
  10-attempts proves email ownership, complete-onboarding sets password
  in Casdoor, status machine COMPLETED/revoke/resend. Public endpoints
  return booleans only, never PII. Kratos public-registration flow is
  NOT the product shape — mapping question for tasks 5/7: admin-created
  identity + onboarding, kratos recovery/code flows are the candidate
  machinery, exact mapping is design work not probe measurement.

**Q3 email-verification enforcement — already a config flag, enforced**:
- sdk-auth-ports.ts:80 loads enable_email_verification_check from
  config_entries; auth-session.service.ts:168-172 enforces AT LOGIN:
  flag on + claims.emailVerified===false -> 401 email_not_verified.
  Our-policy-already; kratos mapping = same semantics, policy stays ours.

**METHOD FAILURE ledgered (R2/R6, second in 24h)**: questions posed to
the user whose answers were in the censitable code. Rule reinforced in
practice: before ANY question about current-system behavior, census the
current system. The probe measures ORY; behavior questions about
PrimeBrick are answered in PrimeBrick code, never asked.

## IDENTITY FLOWS TIC LEDGER — measurement batch 1 (2026-12-27)

**Measured live against kratos v26.2.0** (scripts measure-identity.mjs +
measure-identity2.mjs — exploratory assets, NOT specs):
- registration AJAX browser flow: 200, identity created state=active,
  NO session issued (response = identity + continue_with redirect only)
- login correct: 200 + ory_kratos_session cookie (HttpOnly|Secure|
  SameSite=Lax, Max-Age 86399 = 24h); session_token ABSENT (API-flow
  only); session aal1; whoami with cookie 200 carrying identity traits +
  authentication_methods + expires_at; logout 204 then whoami 401
- anti-enumeration measured: wrong-password vs nonexistent-user login
  responses byte-identical (400, error id 4000006). CONTRAST: duplicate
  registration leaks existence (400 id 4000007 "account exists already")
- verification: email sent at registration (courier blackhole), identity
  verified:false, but login WORKS unverified — kratos does not enforce
  verification before login by default
- probe-own bug found+fixed during measurement: naive cookie jar split
  on every '=' truncated base64 cookie values -> false CSRF violations;
  fixed to first-'=' split. Lesson: cookie values may contain '='.

**TIC FAILURE ledgered (R2 violation, user-caught)**: the first analysis
claimed "the browser SPA today uses bearer tokens (Casdoor JWT)" —
FALSE, never censited. Corrected census with receipts:
- lancelot/src/controllers/http/auth/auth-session.router.ts:4 — login =
  "Casdoor OAuth password grant, sets cookies"
- lancelot/src/modules/auth/services/auth-session.service.ts:543-548 —
  setAuthCookies writes access_token/refresh as httpOnly sameSite=lax
  cookies; JS never sees tokens
- lancelot/src/modules/auth/auth.middleware.ts:106-108 — cookie token
  injected as Bearer header internally when Authorization absent
- VERDICT: the browser contract today is COOKIE-ONLY end to end; the
  JWT exists inside the cookie value, invisible to the browser. User
  verbatim: "non abbiamo mai usato jwt bearer! solo cookie!"
- CONSEQUENCE: ARCH point 1 as originally posed was malformed — the
  kratos cookie-session model is the NATURAL continuation of today's
  contract, not a regression. Hydra/OAuth plane is for MCP + machine
  clients, not for the browser SPA.

## DOC RECEIPTS — cross-IdP portability of the email-signal pattern (2026-12-27)

- github.com/keycloak/keycloak/pull/56479 (open 2026-12-21, target KC
  27.0.0) — the EmailSender SPI is INTERNAL today ("implementing the
  internal SPI emailSender ... may change without notice"); a PR opened
  THIS WEEK proposes making it a supported extension point. Verdict:
  delegating email delivery out of Keycloak = custom Java plugin inside
  the customer's server on an officially-unsupported SPI today.
- github.com/p2-inc/keycloak-transactional-email — community extension
  exists: routes email sends to external providers passing RAW variable
  data, per-email-type per-realm routing, fallback to SMTP. Proof the
  pattern is implementable — as a plugin, not native.
- medium/visarsoft — industry practice confirms: companies implement
  custom EmailTemplateProvider in Java to make Keycloak "just notify
  the event" and delegate the send to their backend.
- CONSEQUENCE for the plan (design input, not yet ratified): emails
  split in two families — (A) product-domain (invitations, onboarding,
  alerts, notifications): born in PrimeBrick product logic, herald-owned
  in EVERY mode, never touch the IdP; (B) security-protocol (verify/
  recovery/login codes): born inside whoever holds credentials. Kratos
  HTTP courier = native implementation of family B delegation in
  supplied mode ONLY. BYO Keycloak: family B delegation possible but
  plugin-priced. Cloud IdP: family B does not exist for us at all —
  the surface is the IdP's own, and no customer expects otherwise.

## DOC RECEIPTS — courier/headless boundary (2026-12-27)

- ory.com/docs/kratos/emails-sms/sending-emails-smtp — courier has TWO
  delivery strategies: smtp (any relay URI) and `delivery_strategy: http`
  — kratos POSTs every email to ANY configurable URL; body built by a
  Jsonnet template (self-hosted loads from file://); auth header
  configurable (api_key type). Integrations documented for
  SendGrid/Brevo/SparkPost HTTP APIs — but the URL is arbitrary.
- same page #payload — the ctx object (kratos courier/http_channel.go
  httpDataModel): recipient, subject, body (rendered plaintext),
  html_body, template_type (recovery_valid/verification_code_valid/
  login_code_valid/registration_code_valid/verifiable_address_changed/
  authenticator_key_added...), template_data (RAW per-template variables
  — code/link/identity), message_type, request_headers.
- ory.com/docs/kratos/concepts/email-sms — built-in templates exist for
  all security messages; overridable per-template in config
  (base64:// or file:// in self-hosted); template rendering is Go
  text/template + html/template. The template_type table documents
  exactly which event fires which email and what gates it
  (notify_unknown_recipients flags = the anti-enumeration controls).
- CONSEQUENCE (design input, not yet ratified): herald can own the
  envelope entirely — kratos HTTP courier -> our ingress -> herald
  renders from template_type + template_data with OUR templates/i18n/
  branding/audit. Kratos keeps ONLY the security-intrinsic decisions
  (when a code/token must go out, its secrecy, expiry, single-use).

## DOC RECEIPTS — identity flows slice (2026-12-27)

- ory.com/docs/kratos/self-service/flows/user-registration — "There are two
  Registration Flow types: browser (server-side AND client-side/AJAX) and API";
  DANGER verbatim: "Never use API flows to implement Browser applications!
  ... opens up several potential attack vectors, including Login and other
  CSRF attacks"; AJAX init = GET /self-service/registration/browser with
  Accept: application/json -> 200 + flow JSON + csrf_token Set-Cookie;
  REQUIREMENT verbatim: "Ory and your UI must be hosted on the same top
  level domain" (ory.bar.com + app.bar.com works; not-bar.com does not).
- ory.com/docs/kratos/self-service/flows/user-login — same dual structure;
  methods supported password/oidc/passkey/code/webauthn(legacy); AJAX login
  init returns flow nodes with hidden csrf_token input; login form POSTs to
  ui.action ?flow=<id>.
- scripts/ory-iam-probe/kratos/kratos.yml — password method enabled,
  haveibeenpwned off, courier smtp blackhole, CORS origin localhost:4499,
  ui URLs all :4499 placeholders, identity schema file mount.
- scripts/ory-iam-probe/kratos/identity.schema.json — email identifier +
  recovery/verification via email; name.first/last traits; additionalProps
  false.
- scripts/ory-iam-probe/docker-compose.yml — kratos public 4433, admin 4434
  published on host.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| ai-plans/_template.md | turn protocol, ledger, task table | this plan follows it |
| ai-plans/PLAN-CONVENTIONS.md | status vocabulary, COMPLETED rule, drift re-homing | header/table honesty |
| primebrick-v3-sdk/docs/dev-guide/authentication.mdx:3 | STANDALONE and GATEWAY-RESOLVED modes | Oathkeeper gateway doctrine |
| primebrick-v3-sdk/src/auth/permissions.ts:1-30 | RBAC registry, role_mappings, sentinels | Keto rejected |
| lancelot/docs/dev-guide/rbac.mdx | permission grammar, fieldsecurity family | Keto rejected |
| primebrick-v3-sdk/src/auth/http-signing.ts:256-303 | five-gate internal provenance verification | R-IAM-5 bricks zero-impact |
| primebrick-v3-sdk/src/auth/oidc-verifier.ts:85-93 | JWKS discovery, sig/exp/iss/aud verification, issuer = config | R-IAM-3 frontier contract standard |
| primebrick-v3-sdk/src/auth/edge-verification.ts:37-46 | cleartext x-user-* stripping anti-injection | R-IAM-5 |
| arch-edge-gateway-trust.md:51-61 | backend MUST verify frontline cryptographically; APIM yes, Kong yes, bare Front Door no | R-IAM-2 terminator matrix |
| ai-plans/PLAN-CONVENTIONS.md (docs/dev-guide/docker-images.mdx in us-v3) | exact pins + digest doctrine, enforced by docker-image-doctrine.test.mjs | Ory probe images pinned exact |
| ws scripts/object-storage-probe/compose.seaweedfs.yml | precedent: probe composes live in workspace scripts/<probe>/ | ory probe home |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-26 | Casdoor+Redis TLS disposable test | Casdoor no Redis TLS | connection reset, session panic | Casdoor out |
| 2026-12-26 | census Lancelot auth endpoints | parity Hydra/Kratos full | endpoint list in body | design |
| 2026-12-26 | census RBAC SDK+docs | Keto not needed | 14 perms/entity + fieldsecurity | Keto out |
| 2026-12-26 | census SAML/SCIM | none exists | grep empty | Polis in |
| 2026-12-26 eve | user confrontation round 1 | doctrine ratified R-IAM-1..5 | chat verbatim in sections | fossilized in plan |
| 2026-12-26 eve | version research (github releases + docker hub + ory docs) | versions pinned, OSS/OEL split discovered | table below | probe pins |
| 2026-12-26 eve | live infra measurement `docker ps` | primebrick-infra-net + pg18/redis/nats/seaweedfs/casdoor running separate containers | docker ps output | R-IAM-6 topology |
| 2026-12-27 | MFA through API flows + step-up + revocation cascade (commit 8dc515c) | all green — native replacement for hand-rolled MFA; instant logout achievable | measurement sections in plan | validation-mode decision inputs |
| 2026-12-27 | WebAuthn pass-through end-to-end (measure-webauthn-passthrough.mjs) | GREEN — enrollment + passwordless sign-in server-driven, browser-flow relay shape proven | measurement section in plan | cookie/validation-mode decision |
| 2026-12-27 | introspection latency + revocation propagation (measure-introspection-cost.mjs) | p50 5.3ms p95 8.2ms p99 14.6ms; revocation visible in 34ms | measurement in R-IAM-10 section | R-IAM-10 ratified — decision closed |
| 2026-12-27 | courier HTTP payload capture (measure-courier-payload.mjs) | byte-exact payload, raw code in the clear, template_type discriminator — herald owns envelope | measurement section in plan | task-4 design input |
| 2026-12-27 | sslmode drift cleanup + --watch-courier fix | migrate one-shots sslmode=require verified green; courier dispatches | measurement section in plan | installer knowledge fossilized |

## Status: 🔵 TIC — Plan date: 2026-12-26 11:04 CET — updated 2026-12-26 evening: doctrine ratified + docker probe task active

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Candidate census + license matrix gate | ✅ done | 2026-12-26 | body table |
| 2 | Doctrine: PrimeBrick governs IAM, lazy reverse sync, tenancy | ✅ done | 2026-12-26 | Michael decisions |
| 3 | Module verdicts Kratos/Hydra/Polis/Oathkeeper in, Keto/Talos out | ✅ done | 2026-12-26 | body |
| 3.5 | **Docker probe: mount the Ory suite containers (kratos/hydra/oathkeeper/polis), pinned exact, on primebrick-infra-net with logical DBs on supplied PG** — parallel, zero interference, before ANY design task (user directive 2026-12-26 eve: "non inizierei dal task 4, perché comprende modifiche di codice — incomincerei a montare veramente direttamente solamente i Docker") | ✅ done | 2026-12-26/27 | probe.spec 15/15 + frontier 12/12 + tls-posture 10/10, migrazione prime-infra eseguita, restart-reliability misurata |
| 4 | Header contract edge→Lancelot/bricks per R-IAM-1/2/3, TLS termination, rate limiting, public routes | ✅ done (TIC) | 2026-12-28 | contratto authored: iam-edge-lancelot-contract.md su fatti misurati; edge-pipe assurance 12/12 |
| 5 | Kratos identity schema: same email two orgs = two identities, per-org MFA/config | ✅ done (TIC) | 2026-12-28 | identity-tenancy.spec 9/9 + prova del 9; schema redesignato misurato |
| 6 | E2E spec impact census: every spec touching Casdoor, all bricks | ✅ done (TIC) | 2026-12-28 | iam-e2e-census.md + completeness spec 9/9 |
| 7 | Migration Casdoor→Kratos (users, credentials, WebAuthn, roles) | ✅ TIC done — misure trapianto 12/12 | 2026-12-28 | transplant spec + decisione SQL-vs-API per TOC |
| 8 | Installer modules Ory supplied/BYO, BYO gateway | ❌ OUT OF SCOPE (user 2026-12-28) | — | installer owned by another assistant; inventory material lives in plan §startup-config + probe configs |
| 9 | Logto caveats official verification (fallback candidate) | ❌ KILLED (user 2026-12-28) | — | 'chi se ne frega, faremo quello che dovremo fare' |

---

## TOC EXECUTION — task breakdown (authorized by user verbatim 2026-12-28:
"tu devi occuparti di integrare oggi nell'architettura e sostituire casdoor.
Il resto e' fuori dal tuo scope" — installer/logto esclusi per decisione utente)

Execution doctrine, binding on every brick: (a) TIC artifacts are the spec
sources — edge contract, FE contract, migration choreography, e2e census;
(b) non-destructive always (user directive): casdoor never mutated, admin
never reset, MFA/passkey state never touched, every step additive or
reversible until the final cutover; (c) lane isolation: execution in
`_lanes/iam/us-v3-wt` worktree, dedicated instance-pinned Lancelot for
validation (user offer), shared fleet untouched unless pre-announced;
(d) every brick: spec RED before implementation, GREEN in session, prova
del 9 end-user, ledger+commit — the wrapper, no exceptions.

| # | Brick | Depends on | Spec source (measured artifact) |
|---|-------|-----------|----------------------------------|
| E1 | Dev-architecture integration: ory suite containers join the dev topology in the iam lane (parallel to casdoor, additive), configs derived from lab-measured shapes; dedicated instance-pinned lane Lancelot | nothing | probe configs measured; R-IAM-6 container topology |
| E2 | Lancelot login orchestration rewire: the measured login chain becomes product code behind the surviving browser contract (same /api/v1/auth/login shape, MFA step-up challenge response) | E1 | login-chain.spec.mjs 12/12 + iam-fe-lancelot-contract.md |
| E3 | Edge attestation enforcement: Lancelot validates ONLY the frontier token (issuer repoint), oathkeeper access-rules per contract table, public routes | E1, E2 | iam-edge-lancelot-contract.md + frontier.spec.mjs 12/12 |
| E4 | E2E machinery rewrite: the 3 files (otp.ts/totp.ts/test-users.ts) per census — fixtures through Lancelot product API, non-destructive doctrine enforced in the machinery itself | E2 | iam-e2e-census.md |
| E5 | FE surfaces: MFA step-up UX in the login page, passkey enrollment/login, MFA management rewire | E2 | iam-fe-lancelot-contract.md |
| E6 | Migration execution: rehearsal on dev-copy per runbook, verification sampling, then production window (user-scheduled) | E2-E5 green | iam-migration-choreography.md |
| E7 | Casdoor decommission after soak period — separate explicit act, never implicit | E6 + soak | choreography §5.7 |

E1 details (receipts): probe configs in scripts/ory-iam-probe/{kratos,hydra,
oathkeeper,polis}/ are the measured reference shapes — the dev deployment
derives from them, mutating only what topology requires (URLs, secrets,
TLS posture per tls-posture.spec.mjs doctrine). Brick E1 is additive by
construction: new containers, zero mutation of existing fleet/casdoor.


## Why Casdoor goes

- Redis TLS unsupported, tested empirically 2026-12-26 (Casdoor 3.118.0 +
  Redis 8.8.0 TLS-only): connection reset, session store panic. Casdoor's
  `redisEndpoint` format has no TLS option (official docs, current).
- Instability: many bugs, GUI not fully working, v3→v4 frontend engine
  rewrite, frequent releases without stability assurance (Michael).
- WebAuthn discoverable/usernameless broken on PostgreSQL (bytea LIKE
  lookup never matches; documented in lancelot casdoor-integration.md).
- Michael: "possiamo anche buttarlo fuori… per sempre."

## Candidates evaluated (license matrix is the first gate)

PrimeBrick licensing matrix (SDK tools/licensing/compatibility-matrix.ts):
strong copyleft (GPL/AGPL/SSPL) forbidden in both columns; unknown
fail-closed.

| Candidate | License | Verdict |
|---|---|---|
| Keycloak | Apache-2.0 | Valid. Complete, stable, heavy (Java). Realms + Organizations. |
| Logto | MPL-2.0 | Valid. TypeScript + PostgreSQL, Organizations, WebAuthn/MFA. Michael likes it a lot. Caveats to verify officially (self-hosted caps). |
| Ory Kratos+Hydra | Apache-2.0 | Valid, chosen direction (below). Headless. |
| ZITADEL | AGPL-3.0 | Out: strong copyleft forbidden. |
| authentik | MIT core | Out: no organizations/multi-tenancy (shared directory; tenancy preview removed 2026.11). |
| Rauthy | Apache-2.0 | Out: not B2B multi-tenant product. |
| Casdoor | Apache-2.0 | Out: instability, no Redis TLS, WebAuthn bug. |

## Doctrine agreed before choosing (Michael, 2026-12-26)

1. **PrimeBrick governs the IAM.** Frontend already does user/org/role
   management; Lancelot syncs to the IdP before local write (fail = no
   write). Census 2026-12-26: users CRUD/suspend/restore/change-password,
   organizations CRUD/restore, role mappings, invitations, MFA, WebAuthn.
2. **Headless is not excluded, it is coherent.** A quiet, protected IAM
   governed by PrimeBrick is arguably better/safer than another console.
   Direct IAM access stays possible where a console exists (Keycloak).
3. **Cloud IAM via API adapter.** Entra ID / AWS IAM / GCP: same PrimeBrick
   frontend, adapter underneath replicating on-premise behavior.
4. **Reverse sync is lazy, by design.** Census: today NO webhook/polling
   from Casdoor; only JIT at login (claims → resolve/create internal
   profile, mirror idp_org/idp_username/email/display name). Michael
   explicitly prefers this: an admin editing the IAM directly warns the
   user, logout/login realigns. No absurd adapter mechanisms.
5. **Multi-tenancy is product default, non-negotiable.** True tenancy =
   credential segregation: same email in two organizations = two distinct
   users, per-org config (MFA mandatory in one, optional in another).
   Kratos OSS has NO B2B organizations/multi-tenancy (Enterprise only) —
   so organizations stay PrimeBrick's, as today. This is accepted.

## Ory suite, module by module (all Apache-2.0 — Go except Polis)

> ❌ CORRECTION fossilized 2026-12-26 eve: the original header said "all Go"
> — inaccurate: **Ory Polis (formerly BoxyHQ Jackson) is TypeScript/Node.js**
> (verified: github.com/ory/polis README + boxyhq/jackson docker image).
> Kratos/Hydra/Oathkeeper are Go. License Apache-2.0 everywhere — the gate
> result is unchanged.

### Versions pinned for the probe (researched 2026-12-26 eve)

| Component | OSS version | Released | Docker image | Notes |
|---|---|---|---|---|
| Kratos | **v26.2.0** | 2026-03-20 | `oryd/kratos:v26.2.0` | latest OSS on GitHub/Docker Hub |
| Hydra | **v26.2.0** | 2026-03-20 | `oryd/hydra:v26.2.0` | latest OSS |
| Oathkeeper | **v26.2.0** | 2026-03-20 | `oryd/oathkeeper:v26.2.0` | latest OSS (distroless variant exists) |
| Polis | **26.2.0** | 2026-03-20 | `boxyhq/jackson:26.2.0` | OSS image still published under boxyhq — `oryd/polis` does NOT exist on Docker Hub (verified) |

**⚠️ OSS/OEL SPLIT — strategic discovery (2026-12-26 eve, verified on
ory.com docs + changelog):** Ory now ships two lines. OSS (GitHub/Docker
Hub `oryd/*`, `boxyhq/jackson`) is at **v26.2.0 (March 2026)**; the Ory
Enterprise License line (private registry, frequent releases) is at
**26.4.33 (2026-12-18)**. New features land in OEL/Ory Network first or
exclusively. What this means for us, verified against changelogs:

- Everything we need for the CORE scope IS in OSS v26.2.0: Kratos identity/
  MFA/passkeys/sessions, Hydra full certified OAuth2+OIDC server (code+PKCE,
  refresh, client_credentials, DCR, introspection, revocation — present
  since v2.x), Oathkeeper full authenticator/authorizer/mutator pipeline
  incl. `id_token` mutator, Polis core SAML SSO + SCIM directory sync.
- OEL-only, NOT blocking now: post-quantum signing, DPoP, Hydra MCP
  resource indicators RFC 8707 (v26.4.7 — relevant later for MCP but the
  plan already keeps Lancelot's own MCP metadata endpoints), Polis identity
  federation/branding/YugabyteDB/FIPS.
- Open question parked for user decision when relevant: stay pure-OSS,
  or evaluate OEL for production. NOT needed for the probe.

DB support (needed for the probe): Kratos/Hydra support PostgreSQL —
logical databases on the supplied pg18 server. Polis supports Postgres
`DB_URL` natively (its own compose uses `postgres:18.4` — same major as
ours, verified in repo ory/polis docker-compose.yml). Oathkeeper is
stateless, no DB.

### Kratos — WANTED
Identity, credentials, sessions, login, recovery, email/phone verification,
MFA, passkeys, social/OIDC sign-in, SCIM. Replaces Casdoor as identity.
No organizations (Enterprise) — orgs remain PrimeBrick.

### Hydra — WANTED
OAuth2/OIDC certified server: authorization_code + PKCE, refresh_token,
client_credentials, dynamic client registration, well-known, revocation,
introspection. Parity check vs today (census 2026-12-26):
- Today login = Casdoor password grant proxied by Lancelot. Password
  grant (ROPC) is Ory Enterprise — not needed: login becomes Kratos flow.
- Today MCP OAuth = own endpoints (/.well-known/oauth-authorization-server,
  /mcp/oauth/authorize|token|register|callback, consent), PKCE mandatory,
  delegating to Casdoor. Hydra exposes these itself; Lancelot proxies
  (rebase) so rate limiting stays ours. Protected-resource well-known
  stays ours (MCP metadata).
- client_credentials: not found in Lancelot/SDK code today.
Endpoint census classification: OAuth protocol → Hydra; identity
(login/logout/refresh/MFA/WebAuthn/change-password) → Kratos; product
(users/orgs/invitations/welcome OTP/preferences/password-policy/config)
→ stays PrimeBrick. Full parity.

### Keto — OUT (for deployoni)
Zanzibar relationship authorization. Rejected after census of PrimeBrick
RBAC (SDK auth/permissions.ts + lancelot docs/dev-guide/rbac.mdx):
14 canonical permissions per entity ({scope}.{action}.{cardinality},
read single/all/audit, export separate, create/update/delete/restore/
duplicate single+bulk), role_mappings table, OR default / AND via
rbacHandler.all, wildcards, sentinels, admin/system bypass, dynamic
fieldsecurity.{entity}.{column}.{read|export} per secured column, custom
RPC permissions, plus ACLs on S3/disks in tandem. Keto would add only the
single-instance axis, already covered by ACLs on files/disks. A second
permission engine to govern, plus frontend to build. Not needed.

### Polis — WANTED, strongly
Enterprise SSO: SAML + OIDC to Okta/Entra ID/Google Workspace, SCIM
directory sync (provisioning/deprovisioning), SAML IdP mode. Census:
PrimeBrick today has NO SAML, NO SCIM, no external IdP connector; OIDC is
internal only. Polis is entirely new, zero overlap — the B2B adapter
already built, no hand-written SAML.

### Oathkeeper — WANTED (the gateway)
Zero-trust identity/access proxy, stateless, no database. Four-stage
pipeline per request: access-rule match (URL/method/host) → authenticator
(Kratos cookie session, bearer, Hydra introspection, JWT, API key) →
authorizer (allow/deny, Keto check) → mutator (identity headers, signed
JWT) → forward. Reverse proxy mode or Access Control Decision API for an
existing gateway. BeyondCorp model.
NOT a Lancelot duplicate: Lancelot is the logical/business center,
orchestrator, special brick (self-registration, shield). Oathkeeper is a
dumb fast network filter.
Architecture doctrine (already in project docs since day one): bricks are
always behind gateway; SDK auth has STANDALONE (verify JWT via OIDC/JWKS)
and GATEWAY-RESOLVED (read gateway headers, client-shield secret) modes.
- Standard/small-business: Oathkeeper is the product gateway in front of
  Lancelot too — the API-gateway/Front-Door simulator. Lancelot stops
  being frontman; rate limiting can move to the edge.
- Enterprise with own gateway/Front Door: Oathkeeper not installed
  (installer module, BYO like the others); Lancelot behind their gateway,
  everything keeps working in GATEWAY mode.
- Open question (Michael, 2026-12-26): with Oathkeeper + Kratos + Hydra,
  they do authn/authz/JWT verification; PrimeBrick manages only the
  behind-gateway proxy/reverse-proxy toward bricks, Oathkeeper alone in
  front of Lancelot. To verify in design: header contract (identity,
  roles, org, client-shield secret), who terminates TLS, rate limiting
  placement, public routes (login, well-known, webhooks via Kay).

### Talos — OUT (Michael, 2026-12-26)
API keys machine-to-machine / AI agents: issue, verify, revoke, derive
short-lived macaroon tokens (permissions only narrow, never widen), IP
allowlist, TTL. OSS form is single-instance SQLite (prototyping/low
volume); multi-tenancy, PostgreSQL, Redis cache, rate limiting are
Enterprise. PrimeBrick already has API keys (hash, cache, NATS verify,
is_system bypass) and client credentials. Out.

## Shape of the target

> ⚠️ SUPERSEDED 2026-12-29 sera — questa shape (client → Oathkeeper davanti)
> e' la forma sbagliata implementata in E3.1 e rottamata: vedi sezione
> INCIDENTE TOPOLOGIA E3 in coda al piano per la topologia vincolante
> (browser → Lancelot sempre; oathkeeper decision-api dietro).

```
client → Oathkeeper (gateway, authn via Kratos/Hydra, mutates headers)
       → Lancelot (logical shield, government, reverse proxy to bricks)
       → bricks (GATEWAY-RESOLVED mode, RBAC + field security + ACL)
Kratos = identity · Hydra = OAuth2/OIDC · Polis = enterprise SSO/SCIM
Organizations, roles, permissions = PrimeBrick (unchanged)
```

Installer impact: module "Casdoor" becomes Ory modules (Kratos, Hydra,
Polis, Oathkeeper), each supplied/BYO like the others; BYO gateway =
customer's own Front Door/API gateway. Redis TLS+password doctrine
unblocked once Casdoor leaves (see redis-tls-password-best-practice.md).

## Open points

- [ ] Header contract Oathkeeper → Lancelot/bricks; TLS termination;
      rate limiting placement; public-route rules.
- [ ] Kratos identity schema: same email in two orgs = two identities;
      per-org MFA/config enforcement in PrimeBrick.
- [ ] Migration Casdoor → Kratos (users, credentials, WebAuthn, roles).
- [ ] Logto officially verified caveats, kept as fallback candidate.
- [ ] Installer module screens for Ory components (after Redis).

## If the customer brings Keycloak instead (Michael, 2026-12-26)

Ory modules speak standard protocols, they are not intrinsically bound
to each other. Swap matrix:

| Piece | With customer Keycloak |
|---|---|
| Kratos | Replaced by Keycloak (identity, MFA, WebAuthn, organizations). |
| Hydra | Replaced by Keycloak (OAuth2/OIDC server). |
| Polis | Stays or goes: Keycloak federates SAML/OIDC/SCIM itself; Polis only if we want one B2B surface regardless of IdP. |
| Oathkeeper | ❌ SUPERSEDED 2026-12-26 eve — replaced by R-IAM-2/R-IAM-4: if the customer brings a CAPABLE edge (signs the frontier token per R-IAM-3), Oathkeeper is NOT installed; otherwise the supplied Oathkeeper stays and validates Keycloak tokens via standard JWKS. Keycloak itself never provides the edge (its own Gatekeeper/Louketo EOL'd Nov 2020 — verified). |
| PrimeBrick | Unchanged: government, RBAC, field security, ACL, orgs. Adapter swaps underneath. |

Same logic for Entra ID / AWS IAM / GCP via Polis + a capable edge.

## SIDE-TASK — censimento disco pre-TOC (2026-12-27, TIC, solo misura)

Lezione di disciplina ledgered onestamente (R8): una domanda su una colonna
della UI drive (territorio drivex-lane) è stata indagata da questa sessione
invece di essere fermata a vista come fuori-lane — errore riconosciuto,
la risposta corretta era il rinvio alla lane proprietaria. Regola: territorio
di lane terze si legge solo se il compito della propria lane lo richiede.

Censimento misurato (nessuna cancellazione eseguita — tutto in attesa di
ratifica utente):

C: — docker_data.vhdx 62.64GB (docker stesso dichiara ~40GB reclaimable al
suo interno: images 12.1 + volumes 11.8 + build-cache 15.8); devin\cli\
sessions.db 32.57GB live + sessions-backup-20261026.db 8GB; devin\Partitions\
vscode-browser 20GB; Temp\wsl-crashes 16.85GB; probe relics in Temp
(tjs-probe 1.67, vitest-env-probe 0.52, csv-lib-audit 0.3).

D: — rust targets ~12GB (fabric-spec-rs 5.3, sdk-rs 4.97, dal-rs 1.09,
decimal-rs 0.31, core-rs 0.26 — ricompilabili ma ore di rebuild, rs-lane
ATTIVA); .pnpm-store 7.77GB; workspace\primebrick-fe-v3 nested 7.34GB
(checkout debris su branch feature/nav-virtual-groups-red-specs, ultimo
commit 17-dic, node_modules on-host contro dottrina docker); workspace\temp
5.57GB; workspace\node_modules 2.53GB; temp root 2.65GB; ws-share-wt 2.12GB
(non identificato).

Docker containers relic candidati: probe-wake-chancellor (exited 4gg),
herald-jobpin/pin-lane (exited), docs-dev (exited 1), galahad machine-fleet
(exited), decimal-pg (exited), one-shot ory migrate/certgen/pg-init/keygen
(exited, minuscoli). Immagini superseded: bun 1.1/1.3.4/1.4.2, postgres
16.10/18-bookworm, casdoor 3.75, redis 7-alpine, rust 1.89-slim, mistral.rs
x2, us-ai-contract-proof 1GB, bun15-probe 859MB, probe-chancellor.

## PULIZIA GRUPPO A — eseguita e verificata (2026-12-27)

Cancellazioni ratificate dall'utente ("partiamo dal gruppo A, procedi"),
eseguite con misura prima/dopo:

- wsl-crashes eliminato (16.85GB di dump WSL), probe relics Temp eliminati
  (tjs-probe 1.67, vitest-env-probe 0.52, csv-lib-audit 0.3) → C: da 123GB
  liberi a 143GB liberi (+20GB misurato su host)
- docker builder prune: 15.95GB liberati DENTRO il vhdx (build cache
  23.16→7.2GB) — non visibile su host finche' il vhdx non viene compattato
  (già segnalato all'utente: serve Optimize-VHD a docker fermo)
- 11 container reliquia rimossi: probe-wake-chancellor, herald-jobpin/pin-lane,
  docs-dev, galahad machine-fleet, decimal-pg, 5 one-shot ory (migrate/certgen/
  pg-init/keygen) — containers 44→33, running intatti 32/32
- 9 immagini superate rimosse: bun 1.1.0/1.3.4/1.4.2 x2, postgres 16.10/18-bookworm,
  casdoor 3.75, redis 7-alpine, rust 1.89-slim — images 82→73
- prova del 9 sanita': probe iam (kratos/hydra/polis/oathkeeper) Up, infra
  (postgres/redis/casdoor/seaweedfs) Up healthy — zero impatto sul vivo

Restano in attesa di decisione: classe B (nested fe-v3, rust targets, temp
workspace, volumi orfani), classe C (sessions.db devin, vscode-browser) e la
compattazione vhdx finale.


## LEDGER 2026-12-28 (notte) — INCIDENTE: skim spacciato per lettura, decisioni gia' ratificate riproposte come aperte

R8/R9 — il fallimento va nel piano con la stessa prominenza dei successi.

L'agente ha presentato all'utente come "bivi aperti in attesa di decisione"
due questioni GIA' CHIUSE il 2026-12-27:
1. anti-lock-in/wire facade — chiusa in R-IAM-9 REFINEMENT (ONE OIDC machinery
   everywhere, misurato server-to-server) — esattamente come l'utente ricordava
   ("non puo' kratos lavorare anche lui in OIDC" — risposta: si', misurato)
2. kratos rebate vs esposizione — chiusa in R-IAM-9 stessa, che la dichiara
   SUPERSEDED prima della ratifica: il browser non parla MAI alcun protocollo
   IdP, nemmeno attraverso proxy trasparente; il FE parla solo con Lancelot.

Anatomia dell'errore: grep sugli header di sezione + lettura delle due sezioni
fossili senza leggere le sezioni R-IAM-9/9-refinement/10 dove la ratifica vive.
La forma "PENDING DECISION" negli header era il residuo della cronologia di
analisi, non lo stato — e le sezioni stesse lo dicevano, ma non le ho lette.
Verdetto utente corretto: "stai facendo finta di aver letto il piano".

Peggiore ancora: anche i decision points D1-D4 del design doc
(iam-fe-lancelot-contract.md sezione 4) erano GIA' ratificati il 2026-12-27 —
due cookie, pending-login TTL 5min configurabile, passkey identifier-first
forzato dalla machinery, session policy AT 1h/RT 24h sliding. Tutto chiuso.

Riparazione eseguita in questo commit: le due sezioni fossili sono marcate
⛔ SUPERSEDED in testa — nessun lettore futuro le scambiera' per stato aperto.

STATO VERO del piano a oggi (verificato a lettura integrale delle sezioni
ratificate): dottrina R-IAM-1..10 tutta ratificata; design FE<->Lancelot
completo endpoint-per-endpoint con D1-D4 ratificati; misure probe verdi
(MFA, WebAuthn, introspection p50 5.3ms, courier byte-exact, refresh rotation
+ reuse detection, admin extraction). Direttiva utente attiva scritta nel
piano: TIC only — STOP and warn before any product-code phase (TOC).


## TIC CLOSURE AUDIT — task 4 (2026-12-28, commissionato dall'utente dopo lo skim-incident)

Metodo: rilettura integrale delle sezioni ratificate (R-IAM-1..10, design doc
iam-fe-lancelot-contract.md, tutti i ledger di misura). Ogni riga porta la
ricevuta interna al piano (sezione) o file:line. Zero memoria.

### A. CHIUSO — design ratificato + misura verde, niente da riaprire

1. Dottrina R-IAM-1..10 — tutta ratificata, nessuna sotto-questione aperta
   nei testi. In particolare: niente passthrough family mai (R-IAM-1);
   terminator unico davanti a Lancelot (R-IAM-2); frontier contract = pura
   configurazione issuer/JWKS/claims (R-IAM-3); oathkeeper modulo sostituibile
   (R-IAM-4); brick zero-impact per costruzione (R-IAM-5); browser parla SOLO
   con Lancelot, mai alcun protocollo IdP, rebate mai nato (R-IAM-9);
   UNA machinery OIDC in ogni modo, danza server-to-server misurata
   (R-IAM-9 refinement); edge validation = introspection live synced, mai
   offline-only (R-IAM-10, p50 5.3ms, revoca 34ms misurati).
2. Contratto FE<->Lancelot — completo endpoint-per-endpoint nel design doc,
   D1-D4 ratificati (due cookie come oggi; pending-login 5min configurabile
   via config_entries; passkey identifier-first FORZATO dalla machinery kratos;
   AT 1h / RT 24h sliding con reuse detection a detonazione misurata).
3. Piano mail — R-IAM-8 chiude tutto: punto 3 nomina esplicitamente il
   courier HTTP kratos come pipe di consegna a noi; punto 4 corregge il frame
   famiglia-B-in-cloud (cio' che avviene dentro l'IdP del cliente e' interno
   al cliente, mai mail di prodotto). I due marker "design input not yet
   ratified" (sezioni doc-receipts email 2026-12-27) sono residui stantii:
   la sostanza era gia' ratificata la notte prima in R-IAM-8. NESSUNA
   decisione mail aperta.
4. Misure probe tutte verdi: frontier chain machine-plane 12/12 (token hydra
   -> oathkeeper JWKS -> frontier JWT aud+scp+sub -> echo); danza OIDC
   server-side completa; MFA enroll+step-up aal2 nativo; WebAuthn pass-through
   end-to-end; refresh rotation + reuse-detection detonation; courier payload
   byte-exact; admin extraction a due pipe; TLS posture 10/10; persistenza
   chiavi hydra/oathkeeper attraverso restart misurata.
5. TLS termination: postgres TLS nativo misurato; hydra non termina mai TLS
   in produzione (lo fa il bordo) — verita' di produzione acquisita. Design
   chiuso, resta esecuzione.
6. Rate limiting placement: il piano brute-force resta in Lancelot davanti
   a tutto (R-IAM-9.6), ed e' nostro gia' oggi (census A.8) — non si muove
   nulla. Chiuso in sostanza dottrinale.

### B. RESIDUI VERI — tre, tutti LAVORO da TIC, ZERO decisioni utente

1. **L'artefatto del frontier contract non e' ancora scritto** — il task 4
   si chiama "header contract": il meccanismo e' misurato ma il contratto
   come documento vincolante non esiste: (a) claim set esatto del frontier
   token oltre il minimo aud+scp+sub (la iniezione claims al consent-accept
   e' misurata — QUALI claims vanno iniettati e' da fissare per iscritto);
   (b) la tabella access-rule di oathkeeper: quali rotte passano il bordo
   senza autenticazione (login/recovery/check-email/check-username/well-known,
   webhook Kay) e quali classi di traffico machine (API key = validate da
   Lancelot/mesh, quindi passthrough anonimo al bordo). I dati stanno tutti
   nel census A e nel design doc — e' derivazione meccanica, authoring,
   non decisione.
2. **Browser-at-edge mai misurato**: il browser porta la credenziale nel
   cookie httpOnly (D1), non in un header Authorization. Oathkeeper deve
   estrarla dal cookie e validarla con introspection live (R-IAM-10).
   L'authenticator oauth2_introspection esiste in oathkeeper (nota ledger)
   e il costo introspection e' misurato hydra-side — ma la catena edge-side
   (estrazione da cookie + introspection per-request attraverso oathkeeper)
   non e' mai stata misurata. TIC vieta "verify in TOC": va misurato ora.
3. **La catena di login orchestrata mai misurata come sequenza unica**:
   i pezzi sono tutti verdi separatamente (password API flow, step-up aal2,
   consent-accept con claims, emissione token) ma la colla dichiarata nel
   design doc 1.1 — verify password -> ispeziona fattori -> step-up -> solo
   allora "authenticated" a hydra -> token — non e' mai stata eseguita come
   una transazione continua server-side. La composizione e' verificabile in
   TIC con una sonda: va misurata prima del TOC.

### C. VERDETTO

TIC del task 4 NON chiuso: tre residui, tutti eseguibili in TIC senza
alcuna decisione utente (sonde + authoring, zero codice prodotto — dentro
la direttiva attiva "TIC only"). Chiusi questi tre, il piano e' pronto
per la richiesta PROCEED al TOC.

Igiene ledger eseguita nello stesso commit: task 3.5 in tabella era marcato
"in progress" ma e' chiuso de facto (spec 15/15, migrazione prime-infra
eseguita, affidabilita' restart misurata — evidenze nelle sezioni ledger);
riga allineata a done.


## LEDGER 2026-12-28 — INTEGRATE DEVELOP pre-ripresa residui TIC (direttiva utente)

Direttiva verbatim: "fai integrate develop, che forse e' meglio" — eseguita
con la semantica ratificata (merge di develop nella feature, mai nella base;
il comando governato gitflow.ts integrate e' ancora in attesa di close su
altro branch, quindi semantica manuale git fetch + merge origin/develop).

Misurato pre-merge: workspace lane 5 ahead / 18 behind; us-v3-wt lane
0 ahead / 14 behind. Entrambi i merge puliti, ZERO conflitti:
- primebrick-workspace: merge commit 019b6fc, lane ora 6 ahead / 0 behind,
  pushato. Develop portava il dev-stack finale della campagna rename
  (scripts/dev-stack.mjs, dev-stack-uat.mjs, devstack-uat.spec.mjs) + lavoro
  py-lane (decisions driftguard, jetstream spec-env, seq-merge coordination).
- us-v3-wt: fast-forward a develop (0 commit propri in attesa), pushato.

Prossimo passo autorizzato (procedi utente): esecuzione dei tre residui TIC
del task 4 — ordine pianificato: misura browser-at-edge (residuo 2) e catena
login orchestrata (residuo 3) prima dell'authoring del contratto (residuo 1),
cosi' il contratto si scrive su fatti misurati e non su ipotesi.


## RESIDUO 2 — misura browser-at-edge (2026-12-28, TIC, PROCEED utente)

### DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| questo piano R-IAM-10 (:667-695) | edge validation = introspection stateful SYNCED live per-request, mai offline-only; nessuna cache senza decisione separata | la config del browser-plane edge DEVE essere introspection live senza cache — e' la dottrina sotto misura |
| questo piano R-IAM-9 (:442-500) punto 6 | browser traffic reaches identity components only through Lancelot, rate-limited | il browser passa il bordo verso Lancelot — la rotta /browser misura esattamente quel transito |
| questo piano R-IAM-3 (:91-110) | frontier contract = pure configuration (issuer, JWKS, claims), RS256 standard | il mutator id_token e' gia' quello della frontier spike, riusato nella rotta browser |
| ory.com/docs/oathkeeper/pipeline/authn (verificato live 2026-12-28) | oauth2_introspection authenticator: introspection_url required; token_from supporta header/query/cookie — "The cookie (case sensitive) that must contain a Bearer token"; target_audience esiste; cache opzionale | token_from.cookie e' supportato NATIVAMENTE — la domanda del residuo 2 ha risposta documentale positiva, la misura prova la catena reale |
| scripts/ory-iam-probe/measure-introspection-cost.mjs:22-25 | introspection = POST /admin/oauth2/introspect form-encoded, admin port 4445, zero auth dentro la rete | endpoint esatto per la config oathkeeper: http://primebrick-hydra:4445/admin/oauth2/introspect |
| scripts/ory-iam-probe/frontier.spec.mjs:1-80 | pattern spec: positive evidence, token una sola volta, check concatenati | la nuova spec segue lo stesso pattern |
| ai-plans/iam-fe-lancelot-contract.md D1 | cookie access_token+refresh_token httpOnly come oggi (auth-session.service.ts:539-562) | il nome cookie della misura e' quello di produzione: access_token |
| questo piano TLS POSTURE incidents (:400-441) | mai restart blanket, per-service only; lavoro su ory permesso | il reload config di oathkeeper e' per-service docker restart oathkeeper, mai altro |

### SPEC DESIGN — browser-edge.spec.mjs (RED prima dell'implementazione)

Risultato end-user codificato: un chiamante browser-like che porta SOLO il
cookie access_token (mai header Authorization) attraversa il bordo come il
client macchina — validazione live, sostituzione frontier JWT, revoca
immediata. Check: (1) config dichiara introspection+cookie no-cache;
(2) access rule browser-plane esiste; (3) cookie valido -> 200 attraverso
il bordo; (4) upstream riceve il frontier JWT firmato; (5) il token originale
MAI in upstream Authorization; (6) senza cookie -> denied; (7) cookie
spazzatura -> denied; (8) revoca hydra -> richiesta successiva denied
immediata (proprieta' R-IAM-10 edge-side); (9) latenza catena sotto soglia
sanity 150ms p50 con numeri veri stampati; (10) FATTO misurato non-gate:
il cookie originale raggiunge l'upstream o no + forma claims del frontier
token via introspection (input per il contratto, residuo 1).

RED per costruzione pre-implementazione: oauth2_introspection non configurato,
nessuna regola browser — ogni check fallisce.


## RESIDUO 2 CHIUSO — browser-at-edge misurato, R-IAM-10 edge-side CONFERMATO (2026-12-28, spec 10/10 GREEN)

Spec browser-edge.spec.mjs 10/10 GREEN eseguita in sessione, stabile al
doppio giro. Risultati:

1. **token_from.cookie funziona nativamente**: il chiamante che porta SOLO
   il cookie access_token attraversa il bordo — 200, upstream riceve il
   frontier JWT firmato (iss=http://localhost:4455/), mai il token utente
   (passthrough escluso per misura). La domanda del residuo e' RISPOSTA:
   il browser-plane al bordo fornito esiste e regge.
2. **Revoca istantanea al bordo — la proprieta' R-IAM-10 edge-side**:
   revocato il token, la richiesta immediatamente successiva con lo stesso
   cookie muore 401. Nessuna cache configurata, live per-request.
3. **Latenza catena misurata**: p50 10-12ms, max 24ms su 30 richieste
   sequenziali attraverso il bordo — contro i 5.7ms nativi hydra: il bordo
   aggiunge ~5ms (proxy+introspection+firma frontier). Dentro la busta
   accettata dall'utente.
4. **Negativi verdi**: senza cookie 401/403, cookie spazzatura 401/403.

### FATTI MISURATI — input vincolanti per il contratto (residuo 1)

- **il cookie originale PASSA il bordo e raggiunge l'upstream** (oathkeeper
  inoltra gli header cosi' come arrivano; la mutazione sostituisce solo
  Authorization). Non e' un fallimento di sicurezza — Lancelot non valida
  mai token utente (R-IAM-1) quindi il cookie a valle e' inerte — ma e'
  sporco: la credenziale viaggia oltre il necessario. Il contratto deve
  decidere se il bordo la spoglia (design input aperto, authoring residuo 1).
- **la catena introspection alimenta il template claims identico al jwt
  offline**: il frontier token porta aud+scp+sub+exp+iat+iss+jti+nbf —
  la propagazione audience R-IAM-7.3 funziona ANCHE via introspection,
  stessa configurazione del mutatore, zero adattamenti.

### Bug della sonda, ledgered onestamente (R8, miei non del design)

- la revoca in hydra v26 e' operazione dell'endpoint PUBBLICO
  (/oauth2/revoke) con autenticazione del client proprietario (RFC 7009);
  il path admin /admin/oauth2/revoke risponde 404. La prima stesura del
  check 8 usava il path admin — falso fallimento, corretto, poi verde.

### DRIFT scoperto e riparato nella stessa sessione (R9 — anomalia fermata)

La regressione frontier e' scesa a 10/12 e probe.spec a 5/15 DURANTE la
verifica finale — STOP e diagnosi: NON la mia modifica. La campagna rename
di prime-infra ha rinominato i container in forma nuda (echo, hydra,
kratos, oathkeeper, polis, postgres) e le spec di sonda referenziavano
ancora i nomi prefissati nei comandi docker CLI (inspect/exec/restart) —
nessuno le aveva rilanciate dalla campagna. Il comportamento del bordo era
intatto (i 10 check comportamentali frontier erano verdi anche prima).
Riparato: nomi docker CLI allineati alla verita' nuda in frontier.spec,
probe.spec, tls-posture.spec — batteria intera di nuovo verde:
frontier 12/12, probe 15/15, tls-posture 10/10, browser-edge 10/10.
I riferimenti di RETE via alias transitori primebrick-* NON sono stati
toccati: funzionano per costruzione e la loro migrazione e' il mattone
alias-death gia' ledgered in arch-prime-infra — fuori scope qui.

Residuo 2 CHIUSO. Prossimo: residuo 3 — la catena di login orchestrata
misurata come sequenza unica (verify password -> ispeziona fattori ->
step-up -> consent accept -> token).


## DOC RECEIPTS — residuo 3: catena login orchestrata (2026-12-28, pre-implementazione)

- **design orchestrazione** (cosa deve essere misurato):
  ai-plans/iam-fe-lancelot-contract.md:40-44 — "verify -> inspect factors ->
  demand step-up -> only then tell hydra authenticated"; pending state keyed
  by kratos flow id + hydra login_challenge.
- **semantica endpoint** (il contratto che la catena alimenta):
  iam-fe-lancelot-contract.md:31 (login = kratos API flow server-side,
  factor inspection, poi hydra accept), :34 (mfa/verify = aal2 step-up con
  la sessione pendente, poi completion hydra).
- **definizione residuo**: iam-ory-replaces-casdoor.md:1509.
- **hydra login accept — semantica acr/amr e TTL challenge**
  (ory.com/docs/network/hydra/reference/api/accept-o-auth-2-login-request):
  acr/amr valorizzano la authentication session; login_challenge valido per
  ttl.login_consent_request (default 30 minuti); challenge scaduta -> 401
  request_unauthorized, sconosciuta -> 404; con skip=true i valori
  acr/amr/context vanno reinviati (hydra non riusa quelli precedenti).
  Il TTL hydra di 30min e' il tetto naturale entro cui il nostro pending-
  login TTL ratificato di 5 minuti (piu' stretto) vive comodamente.
- **hydra HandledLoginRequest campi** (github.com/ory/hydra
  flow/consent_types.go): subject required, acr, amr, remember, remember_for,
  identity_provider_session_id (propagazione logout).
- **kratos step-up** — receipt doc gia' in piano (§B: ory.com/docs/kratos/
  mfa step-up-authentication) + meccanica misurata live in
  measure-mfa-login-final.mjs: password login fresco -> aal1; flow step-up
  aal2 con X-Session-Token -> totp -> STESSA sessione promossa,
  amr [password,totp]; TOTP errato -> errore di flow, nessuna promozione.
- **danza OIDC server-to-server misurata**:
  scripts/ory-iam-probe/measure-server-side-oidc.mjs — cookie jar in
  memoria server, login_challenge accept via admin API, consent accept,
  code, token 200 con access+refresh+id_token.
- **lacuna dichiarata**: la propagazione di acr/amr dentro id_token e
  introspection NON e' confermata dalle doc lette — la sonda la MISURA
  e ledgere' il fatto qualunque esso sia; se serve iniezione manuale via
  consent session claims, quello diventa input di design del contratto.
- **continuita' di soggetto**: la proprieta' critica da misurare e' che
  il sub del token hydra sia l'identity id kratos verificata — il token
  deve appartenere allo stesso principale autenticato, mai a un surrogate.


## RESIDUO 3 CHIUSO — catena di login orchestrata misurata come sequenza unica (2026-12-28, spec 11/11 GREEN)

Spec login-chain.spec.mjs 11/11 GREEN eseguita in sessione. La frase di
design (verify -> inspect -> step-up -> only then hydra) e' eseguibile come
operazione continua end-to-end. Fatti misurati:

1. **La catena completa funziona**: hydra dance start -> kratos verify ->
   flow-driven inspection -> step-up TOTP -> hydra accept -> consent ->
   token. Totale misurato 315ms per il percorso MFA completo; la gamba
   dominante e' kratos verify ~225ms (costo bcrypt — e' la spesa di
   sicurezza della password, per costruzione); tutte le altre gambe sono
   singole-decine di ms. Login interattivo comodo.
2. **Continuita' di soggetto — la proprieta' critica**: il sub del token
   hydra (introspection) E' l'identity id kratos verificata, su entrambi
   i percorsi (password-only e MFA). Mai un surrogate.
3. **acr/amr propagano automaticamente nell'id_token** — misurato:
   id_token porta acr urn:primebrick:aal2 e amr [password,totp] senza
   nessuna iniezione manuale. NON propagano in introspection (ABSENT).
   INPUT DI DESIGN per il contratto (residuo 1): chi consuma assurance
   legge l'id_token; se serve assurance in introspection (edge/downstream),
   Lancelot la inietta nei session claims del consent accept — decidere
   nell'authoring del contratto.
4. **Postura di sicurezza kratos misurata — la machinery e' d'accordo col
   design**: su identita' MFA-enrolled, la risposta di login aal1 NON
   espone l'identita' (session.identity null) e whoami risponde 403.
   Kratos stesso tratta aal1-su-MFA come non-ancora-autenticato.
5. **L'ispezione dei fattori corretta e' FLOW-DRIVEN, mai admin-lookup**:
   la creazione del flow aal2 col session token rivela nei node groups
   quali secondi fattori la sessione puo' usare ([] per password-only,
   [totp] per MFA) — zero lookup admin nel percorso caldo, verita' per
   costruzione, e lo STESSO flow e' poi il flow di step-up (una chiamata
   risparmiata). L'identity id per il subject hydra arriva embedded nella
   risposta di completamento aal2 (per MFA) o nel login response (per
   password-only).
6. **Reject-on-abort funziona** (200): password errata, step-up abbandonato
   o TOTP errato muoiono senza token E con la transazione OIDC chiusa
   pulitamente — nessun challenge penzolante.
7. webauthn esiste come chiave-contenitore schema in qualunque identita'
   (identifiers=[email] anche con zero passkey): la key-presence non puo'
   ispezionare passkey — irrilevante perche' l'ispezione flow-driven le
   copre comunque. Ledgered come fatto di forma.

### Incident ledger onesto (R8) — i bug erano miei, mai del design

La prima stesura assumeva: ispezione via admin GET credentials (rotta per
il container webauthn sempre-presente), identity embedded sempre disponibile
(falso su MFA), enrollment TOTP fidato senza verifica (window-flake). Tre
diagnosi misurate dopo, la machinery emersa (flow-driven inspection) e'
MIGLIORE dell'assunta — piu' semplice, zero admin nel hot path, e validata
dalla postura di kratos stessa. Il design del contratto si scrivera' su
questi fatti, non sulle assunzioni iniziali.

Tutti e tre i residui dell'audit TIC sono ora chiusi a misura. Resta il
residuo 1 — l'authoring del contratto di frontiera — che e' scrittura su
fatti misurati, non misura: prossimo mattone.


## MISURA EDGE-PIPE — assurance acr/amr nel frontier JWT (2026-12-28, pre-authoring residuo 1)

Misura eseguita dentro l'authoring del residuo 1 perche' il contratto deve
prescrivere QUALI claims il frontier token porta: la propagazione assurance
attraverso il bordo era l'ultimo anello mai misurato end-to-end. Ora e'
misurato e verde — spec login-chain 12/12 con check permanente
"EDGE PIPE: frontier JWT minted at the boundary carries truthful assurance".

### Fatti misurati (tutti input vincolanti del contratto)

1. **Iniezione assurance — meccanismo misurato**: i claims custom passati da
   Lancelot nel consent accept (`session.access_token`) compaiono nel
   contenitore `ext` sia nel payload dell'access-token JWT sia nella
   risposta di introspection — misurato ext esatto:
   {"acr":"urn:primebrick:aal2","amr":["password","totp"]}.
   Il tubo esiste: Lancelot inietta al consent, hydra trasporta in ext.
2. **Forma di session.Extra in oathkeeper — fatto strutturale da ricevuta
   di sorgente** (github.com/ory/oathkeeper pipeline/authn/
   authenticator_oauth2_introspection.go): il campo `ext` della risposta di
   introspection e' il target di unmarshal della Extra map STESSA
   (`Extra map[string]interface{} json:"ext"`) — i claims custom sono
   APPIATTITI in .Extra come chiavi top-level (.Extra.acr, .Extra.amr),
   insieme a username/client_id/scope/aud copiati dall'authenticator.
   Misura debug live conferma la forma: map[aud client_id scope username]
   per token senza assurance.
3. **Template mutatore finale — propagazione condizionale**: il template
   claims del mutator id_token ora emette acr/amr nel frontier JWT
   (top-level, flattened — nomi claim OIDC standard) con guardia
   `{{ if index .Extra "acr" }}`: token machine senza assurance producono
   output valido senza le chiavi, token browser-chain con assurance le
   portano. Verificato: frontier JWT della catena MFA porta
   acr=urn:primebrick:aal2, amr=[password,totp] — Lancelot a valle puo'
   conoscere il livello di autenticazione senza introspezione.
4. **Regressioni verdi dopo il tocco di config condivisa**: frontier 12/12,
   browser-edge 10/10, probe 15/15, tls-posture 10/10, login-chain 12/12.

### Incident ledger onesto (R8) — il bug era mio, non del design ne' di oathkeeper

Tre iterazioni di riscrittura del template fallivano con 500
"unexpected end of JSON input" e ho diagnosticato per misura: la causa era
la graffa di chiusura finale del JSON del template persa in OGNI riscrittura
(il render produceva un oggetto JSON mai chiuso — da qui il messaggio di
unmarshal). La falsa pista intermedia (accesso nested .Extra.ext) ha
comunque prodotto la ricevuta di sorgente del fatto 2, che e' il fatto
strutturale che serve al contratto. Lezione ledgered: il template claims
e' JSON dentro YAML dentro go-template — tre layer di quoting; ogni edit
futuro deve validare la forma renderizzata staticamente prima del restart
(esattamente la prova del 9 che ha poi chiuso la misura).


## RESIDUO 1 CHIUSO — contratto di frontiera authored (2026-12-28)

Artefatto: ai-plans/iam-edge-lancelot-contract.md — il contratto edge<->
Lancelot completo, scritto interamente su fatti misurati:

1. **claims esatti del frontier token** — tabella per-claim con ricevute:
   iss/sub/aud/scp/exp/iat/nbf/jti sempre presenti; acr/amr condizionali
   (presenti se e solo se l'autenticazione utente ha prodotto assurance),
   iniettati da Lancelot al consent accept — l'unico punto di iniezione
   della catena, occupato esattamente dall'orchestratore che conosce la
   verita' dell'autenticazione. Pipe end-to-end misurata verde (EDGE PIPE).
2. **tabella delle classi di traffico** — quattro classi con trattamento
   edge esatto: browser-user (cookie -> introspection live R-IAM-10),
   machine-bearer (JWT offline JWKS), api-key (passthrough anonimo by
   design — validazione in-service via auth.apikey.byHash NATS, PG+redis,
   mai Casdoor mai hydra — la domanda aperta del residuo risolta dal
   censimento: kay dichiara auth:"api_key" sulla rotta webhook), public
   (tabella esatta dal censimento).
3. **tabella delle rotte pubbliche** — le 25 rotte esplicite auth:"public"
   censite, con due correzioni oneste ledgered: check-email/check-username
   NON pubbliche (rbacHandler USER_PROFILE_READ_ALL — il censimento
   precedente era errato), webhook kay NON anonimi (classe api-key).
   Le 44 rotte senza campo auth: NON pubbliche — autenticate, classe
   browser/machine a seconda del chiamante.
4. **decisione cookie-passthrough** — il confine di sicurezza e' R-IAM-1
   (inerte a valle, ratificato); lo strip e' igiene deploy-time del
   terminatore, prescritto come SHOULD con la deviazione di sonda ledgered
   onestamente (oathkeeper non lo spoglia, nessun meccanismo nativo).
5. **meta' a valle del contratto** — cosa Lancelot valida: solo
   l'attestazione frontier, mai token utente; acr/amr letti dal token
   senza introspection per operazioni step-up-sensitive.

Zero punti aperti bloccanti. I tre residui dell'audit TIC sono tutti
chiusi: il TIC del task 4 e' COMPLETO — la prossima mossa e' la richiesta
formale di PROCEED all'utente per entrare in fase di esecuzione (TOC),
che e' una decisione utente esplicita per la direttiva attiva.


## TASK 5 APERTO — kratos identity schema per tenancy (2026-12-28, PROCEED utente)

### DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| iam-ory-replaces-casdoor.md doctrine punto 5 (:1170 circa) | multi-tenancy default non negoziabile: tenancy vera = segregazione credenziali — stessa email in due org = due utenti distinti, config per-org (MFA obbligatorio in una, opzionale nell'altra); orgs restano PrimeBrick perche' kratos OSS non ha B2B orgs | e' il requisito target dello schema: due identita' distinte per (email, org), MFA per-identita' = per-org per costruzione |
| us-v3-wt auth-session.service.ts:105 | login oggi: password grant con organization = cfg.idp_organization — UNA org configurata per tutti i login | la disambiguazione org NON e' risolta dal login di oggi — il design task 5 deve risolverla davvero, non copiarla |
| us-v3-wt user.service.ts:595-620 | creazione utente: owner = idp_org || cfg.idp_organization, name = username — identita' casdoor org-scoped (org/username) | il modello a segregazione credenziali esiste nel data layer; il login non lo onora — conferma che il problema e' il login-time resolution |
| us-v3-wt user.service.ts:284 getByLoginIdentity | risoluzione profilo per (identity, idpOrg) — la coppia e' la chiave | la risoluzione PG a valle e' gia' per coppia org+identita' — coerente col target |
| ory.com/docs/kratos/manage-identities/identity-schema (live 2026-12-28) | lo schema controlla quale field e' l'identificatore di login: username, email, phone, o combinazione | il meccanismo di scelta identificatore esiste ed e' schema-driven — configurazione, non codice |
| ory.com/docs/kratos/manage-identities/customize-identity-schema (live 2026-12-28) | email "usually unique" ma aziende usano email condivise — "multiple real identities" contemplate; nessuna specifica del comportamento login con identificatore duplicato | le doc NON rispondono alla domanda critica — va misurata in sonda: unicità enforcement a write-time e comportamento login con duplicati |
| probe kratos/identity.schema.json (stato attuale) | email e' identificatore password+webauthn, recovery/verification via email | lo schema probe attuale assume email unica — incompatibile col requisito tenancy: il redesign parte da qui |

### Le domande di misura che la sonda deve rispondere (RED-first)

- M1: due identita' con la STESSA email possono coesistere in kratos? (write-time)
- M2: login password con l'email condivisa — cosa succede? (errore, prima-match, undefined)
- M3: schema con identificatore composito separato (login_id trait) ed email
  declassata a non-identificatore ma ancora recovery/verification — kratos
  accetta la forma? login per login_id funziona?
- M4: unicità identificatore enforce a write-time? (duplicato login_id rifiutato —
  prova che il confine di unicita' esiste e dove sta)
- M5: il verdetto di design che ne segue, scritto come contratto di schema.

Censimento chiuso per le fonti del giro: si'.


### TASK 5 CHIUSO — schema identita' tenancy misurato e redesignato (2026-12-28, spec 9/9 GREEN + prova del 9)

Spec permanente scripts/ory-iam-probe/identity-tenancy.spec.mjs 9/9 GREEN.
Schema redesignato in scripts/ory-iam-probe/kratos/identity.schema.json —
reference implementation del contratto.

#### Fatti di piattaforma misurati (mai assunti — permanenti, da riverificare a ogni upgrade kratos)

1. **Unicita' identificatore enforced a write-time**: duplicato login_id ->
   409 Conflict. Il confine di unicita' esiste ed e' per-identifier globale
   in kratos — ergo l'identificatore DEVE essere globalmente unico, quindi
   org-scoped-composito per costruzione.
2. **Unicita' verifiable/recovery addresses enforced**: email configurata
   come recovery/verification via rende IMPOSSIBILE la coesistenza di due
   identita' con la stessa email (409 misurato alla seconda creazione).
   La machinery mail di kratos e' strutturalmente incompatibile con la
   tenancy credenziale.
3. **Fatto architetturale piu' profondo della constraint**: i flussi
   self-service email-keyed (recovery forgot-password, verification)
   sarebbero org-ambigui PER COSTRUZIONE sotto tenancy credenziale —
   quale delle due org stai recuperando, se digiti solo l'email? La
   demotion dell'email non e' un workaround della 409: e' l'architettura
   corretta. Recovery/verification sono orchestrati da Lancelot per
   identita' precisa (pipe admin-driven gia' misurata 2026-12-27:
   extraction recovery_code/link per identity_id — verificata ancora
   viva sotto il nuovo schema nel check RECOVERY-ORCHESTRABLE), e la
   risoluzione org e' lo STESSO machinery del login (vedi sotto).
4. **Email declassata a tratto informativo**: nessuna direttiva kratos —
   resta il canale dove Lancelot/herald spedisce, letto dai traits.
5. **MFA per-org gratis per costruzione**: ogni (org, persona) e' una
   identita' separata — enrollment TOTP sulla identita' org-A misurato
   non cambiare la postura di login della identita' org-B. La policy
   "MFA obbligatorio in org X" e' enforcement di Lancelot a orchestrazione
   (conosce la org policy da PG, esige lo step-up — gusto' la machinery
   del residuo 3), mai configurazione kratos.

#### Il contratto di schema misurato

- `login_id` (string, required) — UNICO identificatore credenziale
  (password+webauthn). Forma probe: `<org_code>:<email>`. Mai digitato
  dall'utente: lo costruisce Lancelot dalla risoluzione org (sotto).
- `email` (string, required, formato email) — informativo, canale di
  spedizione orchestrata. NON un identificatore: login con email nuda
  misurato 400/morto.
- `org_code` (string) — traccia della org di appartenenza, ridondanza
  coerente con PG user_profiles (la verita' resta PG; il trait serve a
  verifica incrociata e operabilita').
- input per il task 7 (migrazione): gli utenti casdoor migrano con
  login_id costruito da (org, username/email) — la casdoor identity
  org-scoped (owner/name) mappa naturalmente sul composito.

#### La domanda residua di design sciolta: la risoluzione org al login

Il problema: l'utente digita email+password, mai il login_id composito.
Come risolve Lancelot quale/i identita' verificare? Design derivato dai
vincoli misurati (analisi completa, nessuna decisione utente richiesta —
i vincoli la determinano quasi interamente):

1. Lancelot cerca in PG user_profiles per email — la risoluzione e'
   case-insensitive-normalized come oggi (usernameKey doctrine).
2. **Un solo match** (il caso comune B2B): compone il login_id, verifica —
   zero frizione aggiunta rispetto a oggi.
3. **Match multipli**: verifica la password contro ciascuna identita'
   candidata in sequenza — la password stessa disambigua (costo: N verify
   bcrypt ~225ms cadauno nel caso peggiore, solo per utenti multi-org).
   La password errata fallisce ovunque — stesso oracolo di oggi, nessuna
   fuga nuova di membership: la risposta negativa e' uniforme.
4. **Edge case stessa password in due org** (l'utente la riuso'): entrambe
   le verify passano — solo ALLORA, ad autenticazione gia' avvenuta quindi
   senza leak, il FE presenta lo chooser di organizzazione. Caso raro,
   UX corretta per costruzione.
5. Lockout/rate-limit si applicano per-identita' candidata — il piano
   security-detection gia' governa la keying (census A.8).

Questo design resta nel contratto FE-Lancelot come evoluzione della shape
login quando si entrera' in esecuzione — il FE non cambia forma nel caso
comune; lo chooser org e' una variante di risposta tipizzata nuova solo
per il caso raro.

#### Regressioni — la schema change e' stata pagata onestamente

login-chain.spec.mjs usava email come identificatore nelle fixture: rotta
dalla redesign, riallineata al design (fixture con login_id composito —
esattamente cio' che Lancelot orchestrera') e tornata 12/12 GREEN. Batteria
intera finale: identity-tenancy 9/9, login-chain 12/12, frontier 12/12,
browser-edge 10/10, probe 15/15, tls-posture 10/10.

#### Incident ledger onesto (R8)

- La prima ipotesi di design (email recovery/verification via mantenuta)
  e' morta alla misura 409 — il frame e' morto, il fatto resta: ledgered
  come da R9. La morte ha prodotto il fatto architetturale piu' profondo
  (punto 3) che migliora il design.
- Bug mio nella prima stesura del check MFA (secret node lookup shape
  errata, X-Session-Token invece di Bearer) — corretto sul pattern provato
  di measure-mfa-login-final.mjs.
- Un call-site positional (fx.mfaEmail riga 386) sfuggito alla sostituzione
  nel riallineamento login-chain — intercettato dal rosso, corretto.

#### Prova del 9 end-user (2026-12-28, stack reale, output verbatim)

    utente digita login org A (password A)  -> sessione: true | sub = identita A: true
    utente digita login org B (password B)  -> sessione: true | sub = identita B: true
    password di A sulla identita di B       -> sessione: false (segregazione)
    email nuda come chiave di login         -> sessione: false (ambigua per costruzione)
    due sessioni indipendenti attive contemporaneamente: true | soggetti distinti: true
    VERDETTO: LA TENANCY CREDENZIALE FUNZIONA COME L'UTENTE LA VIVE

Prossimo mattone in ordine piano: task 6 — censimento impatto E2E delle
spec che toccano Casdoor in tutti i brick (prima del TOC).


## DIRETTIVA UTENTE RATIFICATA — le spec E2E devono essere idempotenti e non distruttive (2026-12-28, verbatim)

Verbatim utente: "attenzione che i test che sdurf furono fatti in situazioni
totalmente diverse da quelle che abbiamo oggi. Oggi siamo molto piu'
architetturalmente complessi e possono essere soprattutto distruttivi,
quindi devono essere idempotenti e/o non distruttivi del tutto. Non devono
resettare l'admin, non devono resettare gli MCP passkey, certificare gli
OTP, non devono cambiare niente."

Lettura vincolante per il task 6 e per tutta la migrazione:

1. Le spec E2E esistenti nacquero in un'architettura semplice (reset
   globale accettabile). Oggi il sistema e' una mesh complessa con stato
   condiviso — le operazioni distruttive delle spec possono distruggere
   stato che non gli appartiene (admin, passkey MCP, OTP, dati seed).
2. PROPRIETA' TARGET RATIFICATA: ogni spec deve essere **idempotente**
   (rieseguibile N volte con lo stesso esito) e **non distruttiva**
   (zero mutazione di stato altrui/di sistema: niente reset admin,
   niente reset passkey, niente manipolazione OTP, niente seed wipe).
3. Il censimento del task 6 DEVE quindi catturare per ogni spec NON solo
   "tocca Casdoor?" ma anche **la classe di distruttivita'**: quali
   operazioni di reset/mutazione compie oggi — perche' e' esattamente
   quello il comportamento che dovra' morire nella migrazione.


### DOC RECEIPTS — task 6: censimento impatto E2E (2026-12-28, pre-azione)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| iam-ory-replaces-casdoor.md task 6 riga tabella | "E2E spec impact census: every spec touching Casdoor, all bricks — before TOC" | il perimetro: TUTTE le spec che toccano casdoor, tutti i brick |
| direttiva utente 2026-12-28 (sopra) | idempotenza/non-distruttivita' ratificata; vietati reset admin/passkey MCP/manipolazione OTP | la seconda dimensione del censimento: classe di distruttivita' per spec |
| fe-v3/playwright.config.ts:22-35 | 150 spec in src/e2e, fullyParallel, global.setup/teardown condivisi, workers per parallelism-budget | l'infrastruttura madre: il contatto casdoor si concentra nella machinery condivisa |
| fe-v3/src/e2e/helpers/test-users.ts:1-30 | attori effimeri per-worker e2e_admin_w{N} creati/distrutti a ogni run; MAI il vero admin; MA: creazione via machine client IN CASDOOR + insert user_profiles + delete in teardown | la fixture utente e' gia' beneducata verso l'admin reale ma dipende da scritture dirette nell'IdP — muore e rinasce nella migrazione |
| fe-v3/src/e2e/helpers/admin-login.ts:1-30 | una UI-login per worker poi session reuse; mai admin reale; spec auth-subject usano login fresh | la machinery di autenticazione delle 150 spec e' concentrata qui — l'impatto migrazione si misura qui dentro, non spec-per-spec |
| fe-v3/src/e2e/helpers/db.ts getCasdoorPool | pool DIRETTO al database casdoor — usato in 10 punti degli helpers | il vettore distruttivo maggiore: accesso DB diretto all'IdP, morte certa nella migrazione |
| fe-v3/src/e2e/helpers/otp.ts:1-20 | OTP estratto da herald sender_log (intercettazione mail renderizzata, read-only) | allineato alla architettura futura (herald possiede la mail transazionale R-IAM-8) — probabilmente SOPRAVVIVE quasi intatto |
| fe-v3/src/e2e/helpers/totp.ts | generatore RFC 6238 puro crypto | non distruttivo, sopravvive |

Scala misurata: 150 spec playwright in fe-v3/src/e2e (6 contatto diretto),
12 test file us-v3 contatto diretto, machinery condivisa in helpers/ (21 file).


### LEDGER — task 6 CHIUSO (2026-12-28, wrapper completo)

**Artefatti**: `ai-plans/iam-e2e-census.md` (censimento integrale 24/24 file,
vocabolario chiuso distruttivita', audit dottrina non-distruttivita', sintesi
impatto TOC) + `scripts/e2e-census-completeness.spec.mjs` (verifica meccanica
permanente 9/9 GREEN — fallisce se un file casdoor-touching nasce non
cataloguato o una riga diventa phantom).

**Fatti del censimento (tutti con ricevute nell'artefatto):**

1. IMPATTO CONCENTRATO NON DIFFUSO: 147/150 spec playwright non nominano mai
   casdoor — si autenticano via 3 file di machinery (admin-login/test-users/db).
   Riscrivere 3 file copre il 98% della suite.
2. AUDIT DOTTRINA NON-DISTRUTTIVITA' sullo stato attuale: ZERO reset admin
   reale, ZERO manipolazioni passkey/OTP condivise (perimetro: fe-v3/src/e2e
   integrale, grep avversaria indipendente in prova del 9). La suite di oggi
   e' GIA' compliant sui divieti dell'utente — la dottrina ephemeral-actor
   era embedded. Il rischio vero e' il bypass di confine (pool DB casdoor
   diretto + scritture API IdP): nella architettura nuova le fixture rinascono
   sulla superficie di PRODOTTO (Lancelot), che e' piu' conforme di oggi:
   il test attraversa il prodotto invece di bypassarlo.
3. GUADAGNO COLLATERALE scoperto: entity-crud-lifecycle.spec e' read-only
   OGGI per colpa del coupling casdoor (linea 259 della spec) — la migrazione
   le restituisce il full-CRUD. La migrazione qui non costa: ripaga.
4. SOPRAVVIVONO INTATTI: otp.ts (intercettazione mail herald read-only,
   allineata R-IAM-8), totp.ts (crypto puro), fake-brevo, admin-login
   (parla al browser, non all'IdP — se il contratto browser sopravvive,
   sopravvive lui).
5. MUOIONO-PER-DESIGN: casdoor-api-client.test.ts e le coreografie oauth-*
   vive — le PROPRIETA' rinascono contro ory, e il laboratorio ha gia'
   misurato ogni pezzo della catena target.
6. GAP aperto per il TOC (annotato, non risolto): la shape idp_code
   "casdoor/<user>" embedded in fixture sdk — il formato del riferimento
   identita' nel mondo ory e' decisione di design da ratificare prima
   della migrazione dati (task 7).

**Errori miei registrati (R8)**: due bug di stesura nella prima esecuzione
della completeness spec — indice di gruppo regex sbagliato (m[2] catturava
l'estensione invece della classe) e riga totali con un "3" di "fe-v3" prima
del conteggio reale. Entrambi diagnosticati per misura e corretti in sessione;
nessun problema di design. Il censimento stesso ha corretto una mia
affermazione pre-censimento: avevo scritto "6 contatto diretto" includendo
gli helper — la verita' misurata e' 3 spec + 3 helper.

**Prova del 9**: verifica avversaria indipendente delle affermazioni chiave —
conteggio 147/150 riverificato con script separato (True), grep allargata
reset-admin zero hit, dal/core/ui zero contatti riverificato, campione
mock-vs-live (casdoor-api-client 2 primitive mock vs boundary-integration 10
riferimenti live) conforme alla classificazione assegnata.

**Prossimo mattone in ordine piano**: task 7 — migrazione Casdoor→Kratos
(utenti, credenziali, WebAuthn, ruoli): il primo mattone che tocca dati veri,
e quindi il primo che richiede la decisione di esecuzione dell'utente —
in TIC si puo' pero' progettare/misurare tutta la coreografia di migrazione
sul laboratorio prima di qualunque PROCEED.


### DOC RECEIPTS — task 7: migrazione Casdoor→Kratos (2026-12-28, pre-azione)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| iam-ory-replaces-casdoor.md task 7 riga tabella | "Migration Casdoor→Kratos (users, credentials, WebAuthn, roles)" | il perimetro: 4 classi di dati |
| piano sezione B (ricevute ory 2026-12-27) | import batch PATCH /admin/identities fino a 1000, copre password cleartext+hashed BCrypt $2a$ PHC, TOTP, WebAuthn, passkeys; sessions NON importabili | la spina dorsale della coreografia esiste nativamente — la migrazione e' un batch import, non un'invenzione |
| piano sezione B misura dev DB | password_type per-user, bcrypt $2a$10$ byte-standard; 189 righe plaintext = utenti E2E dev-only | il parco reale e' MISTO: bcrypt standard + plaintext — la coreografia deve gestire entrambe le classi (plaintext importa come cleartext, kratos hasha) |
| ory.com/docs/kratos/manage-identities/import-user-accounts-identities (letto oggi) | hashed: credentials.password.config.hashed_password "$2a$10$..."; cleartext: .config.password; webauthn: user_handle + credentials[] {id, public_key, attestation_type, display_name, is_passwordless, authenticator{aaguid,sign_count,clone_warning}}; WARNING verbatim: "Passkeys are bound to a relying party (RP) ID — if the RP ID changes during migration, existing passkeys will not work" | formato import esatto acquisito; VINCOLO CRITICO rpId fossilizzato: le passkey trapiantano SOLO se il rpId kratos == rpId casdoor originario — vincolo di configurazione, non opzione |
| direttiva non-distruttivita' 2026-12-28 | mai reset admin/passkey/OTP | la migrazione stessa e' la piu' grande operazione sullo stato credenziale: il design deve essere a zero reset di massa — il trapianto trasparente e' obbligatorio, non nice-to-have |
| task 5 schema (identity.schema.json) | login_id composito {org}:{email} unico identificatore | la migrazione deve COSTRUIRE login_id compositi — mapping casdoor user → org + email |

### LEDGER — task 7 TIC: trapianto credenziali misurato (2026-12-28, spec migration-transplant 12/12 GREEN)

Spec permanente `scripts/ory-iam-probe/migration-transplant.spec.mjs` — batteria
regressioni intera verde post-misura: probe 15/15, frontier 12/12, browser-edge
10/10, tenancy 9/9, login-chain 12/12.

**FATTI MISURATI — la migrazione puo' essere invisibile per gli utenti:**

1. **PASSWORD: trapianto trasparente CONFERMATO.** Hash bcrypt generato in
   formato casdoor-esatto ($2a$10$, docker one-shot python+bcrypt, zero install
   host) → importato via admin API → l'utente entra con la password ORIGINALE
   (sessione 200, soggetto corretto). Password sbagliata rifiutata. Kratos in
   lab genera esso stesso $2a$12$ — stessa famiglia, verifica cost-agnostic.
   Anche la classe plaintext (189 righe E2E nel dev DB) migra: import cleartext
   accettato, kratos hasha all'import.
2. **TOTP: trapianto possibile ma NON via API nella versione pinnata.** Fatto
   di piattaforma misurato dal sorgente: kratos OSS v26.2.0 importa solo
   password/oidc/saml — le struct TOTP/WebAuthn/passkey/lookup-secret sono
   MERGCIATE in master OSS (nessun gate enterprise OEL — verificato) ma in
   NESSUNA release taggata (v26.2.0 2026-03-20 e' l'ultima). Ogni strada API
   misurata e chiusa: POST singolo, batch create, JSON-patch (tutte strict-
   decoder reject).
3. **LA STRADA SQL FUNZIONA — misurata end-to-end**: inserimento diretto della
   credenziale TOTP nel DB kratos (copia byte-esatta della forma nativa:
   riga identity_credentials con config {"totp_url":...} + riga identifier
   valorizzata con l'uuid dell'identita' — entrambe necessarie, misurato che
   senza identifier kratos risponde "no TOTP device set up") → la catena
   aal1+aal2 completa verifica con codice RFC6238 calcolato indipendentemente
   (implementazione validata contro il vettore ufficiale RFC byte-esatto).
   L'autenticatore dell'utente continua a funzionare: ZERO re-enrollment.
4. **Batch shape misurata**: PATCH /admin/identities con wrapper create[]
   accetta identita' multiple in una chiamata (fino a 1000 da doc) — la forma
   della migrazione di massa esiste.
5. **login_id composito integrato**: identita' trapiantate con identificatore
   org-scoped loginano attraverso la catena misurata — il disegno task 5 e'
   compatibile col trapianto.
6. **Sessions NON importabili** (ricevuta doc precedente): gli utenti faranno
   UNA re-login post-migrazione — unico costo visibile, strutturale.
7. **Vincolo passkey rpId** (ricevuta doc): le passkey trapiantano solo se il
   rpId kratos == rpId casdoor originario — vincolo di configurazione da
   fossilizzare nel design TOC. WebAuthn storage-transplant non misurato in
   questa wave (la cerimonia richiede l'autenticatore fisico; la forma storage
   e' la stessa tabella misurata per TOTP).

**Guardie di verita' di piattaforma nella spec (designed-flip)**: due check
asseriscono che la v26.2.0 pinnata RIGETTA ancora l'import API di TOTP/WebAuthn.
Quando una release futura lo aggiungera', i check diventeranno rossi — il
segnale permanente che la strada SQL puo' essere ritirata a favore dell'API.

**Errori miei registrati (R8)**: quoting cmd.exe nella fixture docker (fix:
spawnSync args-array); bug python b'...'.encode() illegale; require() in
modulo ESM; test successo insert rotto dalla riga INSERT 0 1 nell'output;
identifier row omessa perche' lo schema \d era troncato prima della colonna
identity_id NOT NULL. Tutti diagnosticati per misura, nessun problema di design.

**DECISIONE APERTA PER IL TOC (ricevute qui sopra)**: per TOTP/WebAuthn la
coreografia di migrazione sceglie tra (a) strada SQL migration-window —
misurata funzionante, e' ingegneria dati una-tantum nella finestra controllata
sul NOSTRO database, mai pattern runtime; (b) attendere la release kratos che
porta l'import API — timeline ignota, master gia' mergiato; (c) re-enrollment
utenti MFA — viola la dottrina invisibilita', sconsigliata dai fatti.
La raccomandazione tecnica e' (a) con guardia (b): SQL ora, ritiro quando
l'API arriva — ma la decisione e' dell'utente al TOC.

**Prossimo mattone in ordine piano**: task 8 (installer modules) oppure
completamento design TOC task 7 — ma il TIC della migrazione e' chiuso:
ogni classe credenziale ha una strada misurata.

### DOC RECEIPTS — task 7 residui: webauthn storage + ruoli (2026-12-28 sera, pre-azione)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| piano sezione C STAYS-OURS | orgs/RBAC/permissions/api keys/invitations/security plane — never IdP concerns | i ruoli NON migrano nel motore nuovo: restano in primebrick; la migrazione e' solo estrazione della sincronizzazione casdoor |
| lancelot/src/modules/auth/services/role.service.ts:2-4 | RoleService coordina la tabella locale role_mappings CON Casdoor role management | la sincronizzazione dual-write muore — role_mappings resta verita' nostra, il braccio casdoor viene amputato |
| misura lab DB webauthn nativa | config={"credentials":[{id b64, flags{backup_state,user_present,user_verified,backup_eligible}, added_at, public_key b64, display_name, authenticator{aaguid,sign_count,clone_warning}, is_passwordless, attestation_type}], "user_handle": b64}; identifier = LOGIN identifier dell'utente (NON uuid identita' come TOTP) | la forma byte-esatta del trapianto webauthn — e la differenza critica di linkage rispetto a TOTP |
| ricevuta doc rpId (ieri) | passkey trapiantano solo se rpId invariato | il vincolo resta la guardia strutturale del trapianto webauthn |
| task 8 dependency note | "after Redis module" | MISURATO ORA: infra-installer-guided.md e' ancora in TIC (task 1-4/9 non chiusi), il modulo Redis non esiste — il design installer completo e' prematuro; i residui task 7 vengono prima per ordine di valore |

Note sul perimetro task 8: il TIC-core indipendente dal modulo Redis esiste
(inventory domande/segreti/default per componente, derivabile dalle misure
probe) ma il module-descriptor shape dipende dal pattern installer che la
infra-lane sta ancora definendo — il design completo aspetta il pattern.

### LEDGER — task 7 residui CHIUSI (2026-12-28 sera, spec 13/13 GREEN)

1. **WebAuthn storage-transplant misurato GREEN**: credenziale byte-copia
   della forma nativa (campi completi flags/added_at/authenticator +
   user_handle) inserita via SQL nella finestra-migrazione simulata —
   storage-compatible, admin-visible, linkage identifier con login_id
   composito. Differenza critica misurata vs TOTP: gli identifier webauthn
   portano l'identificatore di LOGIN (passkey = metodo passwordless,
   scoperta per-credenziale), non l'uuid identita'.
2. **Censimento ruoli chiuso**: definizioni casdoor = gusci sottili
   (owner/name/displayName), la sostanza permissions e' GIA' nostra in
   role_mappings. Le assegnazioni vivono INVERTITE in casdoor: Role.Users[]
   (sorgente verificato) — estrazione = iterare i ruoli leggendo gli array.
   Sorgente utente casdoor censita: User struct con Password/PasswordType/
   PasswordSalt/Email (object/user.go).
3. **Artefatto capstone scritto**: `ai-plans/iam-migration-choreography.md` —
   end-user truth, 4 classi dati con strade misurate, regola login_id
   composito, pre-flight obligations (schema reale casdoor, rpId check,
   class census, ghost detection), runbook 8-passi con rehearsal-su-copia,
   rollback zero-data-loss by construction (casdoor mai mutata, mai
   cancellata — worst case = migrazione mai avvenuta), decisioni parcheggiate
   con ricevute.
4. **Perimetro task 8 misurato e parcheggiato**: infra-installer-guided.md e'
   in TIC (task 1-4/9 aperti, modulo Redis inesistente) — il design
   installer-modules completo dipende dal pattern in definizione. Il
   TIC-core indipendente (inventory domande/segreti/default) resta possibile
   ma di valore inferiore ai residui ora chiusi.

Errori miei: nessuno nuovo in questa wave — la misura webauthn e' entrata
verde al primo giro sulla forma nativa misurata ieri (metodo: copia byte-esatta
mai invenzione).

Prova del 9: la spec 13/13 eseguita in sessione e' la catena end-user (login
API come la guidera' Lancelot) — password originale, autenticatore verificato,
passkey storage-visible. Nessuna regressione: la batteria completa era verde
nella stessa sessione prima dell'aggiunta, il nuovo check e' additivo data-only.

**STATO TASK 7: TIC COMPLETO** — ogni classe credenziale ha strada misurata,
la coreografia e' scritta, le decisioni aperte sono parcheggiate con ricevute.
Prossimo mattone: task 9 (verifica Logto fallback — piccolo, chiude il
candidate) oppure TIC-core task 8 (inventory indipendente dal pattern).

### SCOPE DECISION — user verbatim 2026-12-28 (binding)

"la verifica del piano B e' una cosa stupida, chi se ne frega — faremo quello
che dovremo fare. L'installer e' una cosa che gestiremo con un altro
assistente — tu devi occuparti di integrare oggi nell'architettura e
sostituire casdoor. Il resto e' fuori dal tuo scope."

Consequences fossilized: tasks 8/9 CLOSED as out-of-scope (rows flipped);
the user AUTHORIZED TOC execution (product code) — the TIC-only directive
is superseded; execution bricks E1-E7 authored above with spec sources;
no hidden reason existed for keeping 8/9 in-lane (user question answered
in chat: installer inventory already lives in the measured artifacts).

### DOC RECEIPTS — E1 dev-architecture integration (2026-12-28 sera, pre-azione)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| _lanes/iam/primebrick-workspace/scripts/dev-stack.mjs:60-200 | SERVICES array dichiara i brick come container su primebrick-infra-net con image primebrick-<brick>:dev, hot-reload dev-watch.mjs | la forma dichiarativa della lane — ory e' infra non brick, ma il pattern container-on-infra-net e' lo stesso |
| us-v3-wt/lancelot/src/modules/auth/services/config-entries.service.ts:89-130 | la config idp vive nella tabella config_entries: idp_endpoint/idp_organization/idp_client_*, OIDC generici oidc_issuer_url/oidc_client_*/oidc_audience gia' esistenti, idp_type, mfa_challenge_token_ttl_seconds + mfa_challenge_signing_secret, auth_mode con modo GATEWAY (service_client_shield_secret + gateway_header_*) | scoperta architetturale maggiore: Lancelot ANTICIPA gia' la pluralita' IdP e ha un modo GATEWAY header-based — E2/E3 disegnano su questa superficie reale, mai inventata. E1 non tocca config rows: consegna solo lo stack |
| census containers live | kratos/hydra/oathkeeper/polis probe containers RUNNING su primebrick-infra-net, logical DBs sul postgres condiviso | la base materiale di E1 esiste — il lavoro e' promozione da probe-shape a dev-architecture-shape, mai ricreazione |
| piano startup/config inventory (probe ledger) | hydra: config file con secrets.system+cookie, issuer https, strategies.access_token=jwt; kratos: schema file mount + courier; oathkeeper: keygen one-shot + access rules mounted | le forme config misurate — la derivazione dev copia queste, mutando solo segreti/URL |
| DECISIONS vault-prodotto | il vault serve i brick via mesh — i container ory NON possono consumarlo | i segreti ory dev vivono come file/env generati una tantum persistiti gitignored — stessa forma che l'installer produrra' in produzione |
| R7 protocollo misure | mai container dello stack condiviso come surrogati | la suite ory dev e' infrastruttura NUOVA dedicata: nessun brick/casdoor esistente viene mutato — additivita' per costruzione |

Census-closure E1: fonti lette — dev-stack.mjs (struttura completa SERVICES),
config-entries.service.ts (superficie auth completa), stato live containers,
probe configs (gia' censite nelle wave precedenti). **Censimento completo: si**
per lo scope E1 — il disegno E2/E3 consumera' ulteriori letture su auth-mode
GATEWAY e mfa-challenge machinery (registrato come debito di lettura per E2).

**Disegno E1 (derivato dai fatti, mai inventato):**
1. Assets dichiartivi in `_lanes/iam/primebrick-workspace/scripts/ory-dev/`:
   compose file della suite (4 container + volumi persistenti + keygen
   one-shot), config files derivati dalle forme probe misurate, script di
   secrets-generation una-tantum (output gitignored).
2. I container probe attuali vengono SOSTITUITI dai container dev-governed
   (stessi logical DB — i dati probe sopravvivono; stessi nomi DNS sulla
   rete = le spec probe continuano a passare senza riconfigurazione).
3. La spec ory-dev/deployment.spec.mjs codifica il risultato end-user:
   superfici contrattuali vive (discovery/jwks/admin/denial), persistenza
   attraverso restart (identita' e sessioni sopravvivono), segreti non-
   throwaway (stabili attraverso restart), catene misurate ancora verdi.

**REFRAME onesto post-censimento (R9 — il frame cede ai fatti)**: il compose
probe recita in testata "Project prime-infra — RATIFIED by the user 2026-12-26:
casdoor lives here and Ory replaces it HERE. The Ory suite is infrastructure,
not lane scaffolding" — il deployment e' GIA' l'infrastruttura ratificata:
restart unless-stopped, digest-pin, volumi persistenti, migration one-shots,
alias primebrick-* sulla rete. I segreti dev-throwaway sono ratificati come
classe dev accettabile nella stessa testata. Quindi E1 NON e' promozione di
un probe ma COMPLETAMENTE dell'integrazione architetturale:
(a) seed dichiarativo idempotente dei client OAuth di PRODOTTO (oggi solo
fixture ad-hoc create dalle spec — mai un bene dichiarato);
(b) prova di persistenza attraverso restart mai misurata prima;
(c) la directory si chiama ory-iam-probe per eredita' — il nome e' legacy,
la sostanza e' infrastruttura ratificata: registrato, nessun churn di path.
Spec permanente: scripts/ory-iam-probe/deployment.spec.mjs.

### LEDGER — E1 CHIUSO (2026-12-28 notte, deployment.spec 18/18 GREEN in sessione)

Spec permanente `scripts/ory-iam-probe/deployment.spec.mjs` 18/18 verde;
implementazione `seed-product-clients.mjs` (seed dichiarativo idempotente).
Batteria regressioni post-restart (la spec riavvia kratos+hydra per la prova
di persistenza): probe 15/15, login-chain 12/12, frontier 12/12, tenancy 9/9,
migration-transplant 13/13 — tutto verde.

**Fatti consegnati:**
1. I client OAuth di PRODOTTO sono ora asset dichiarativi, mai piu' fixture
   ad-hoc: `primebrick-login` (authorization_code+refresh, openid
   offline_access) e `primebrick-machine-facade` (client_credentials +
   audience allowlist https://mcp.primebrick.local). Seed idempotente:
   create-if-absent, drift-repair, zero duplicati — misurato con doppio run.
2. Segreti dev generati UNA volta e persistiti in `.ory-dev-secrets.json`
   (gitignored — verificato con git check-ignore; la riga mancante e' stata
   aggiunta in questa wave, mai committare segreti).
3. Persistenza attraverso restart misurata per la prima volta: identita'
   sopravvive, login post-restart funziona, chiavi JWKS byte-identiche
   (system secret stabile) — il deployment e' infrastruttura vera.
4. Sentinella non-distruzione verde: casdoor running mai riavviato.
5. Prova del 9 end-user sulla danza reale: machine-facade emette JWT con
   aud=["https://mcp.primebrick.local"] e issuer corretto; primebrick-login
   apre la danza authorization-code vera (302 → login_challenge reale).
   Errore mio nel probe della prova (state 6 chars < minimo 8 di hydra) —
   diagnosticato dalla descrizione errore parlante, corretto, registrato R8.

**Debito di lettura per E2 registrato**: auth-mode GATEWAY esistente in
config-entries (service_client_shield_secret + gateway_header_*) e la
machinery mfa_challenge_token (ttl+signing secret gia' in config) — E2/E3
disegnano su questa superficie reale, va letta prima del design.

### E2.1 DOC RECEIPTS + censimento implementazione (2026-12-29, wrapper step 1)

**Canonical docs riletti questo turno (file:linea nel repo):**
- primebrick-us-v3/docs/ai/workflow.md intero — wrapper meccanico, TIC
  empirico, zero discovery in TOC, anomalia=STOP
- primebrick-us-v3/docs/ai/dev-server.md — lifecycle dev-stack detenuto
  dall'agente, mai duplicare porte, stack sopravvive al turno
- primebrick-us-v3/docs/ai/env-policy.md — VINCOLO BRUTALE: la SOLA env
  var lecita e' DATABASE_URL; feature flag via env proibiti. Ogni flag e'
  una config entry nel DB.
- primebrick-us-v3/docs/ai/always-check-rules-first.md, commit-verification,
  pre-implementation-anatomy (gate 1-6 per superfici FE — qui non applica,
  E2 e' backend)

**Censimento implementazione corrente (ricevute file:linea nel worktree lane):**
- auth-credentialed.routes.ts:175-196 — POST /auth/login: pubblico,
  brute-force hardened (traffic class auth-public, user_key=username
  trimmato, lowercase solo se email-shaped — il sistema oggi accetta SIA
  username CHE email nel campo username, coerente con casdoor). Response
  successo: {success:true, user:buildUserFromClaims(claims)} + cookie.
  Response MFA: {success:false, mfa_required:true, mfa_challenge_token,
  available_factors}.
- auth-credentialed.routes.ts:197-231 — refresh legge cookie refresh_token
  (path-scoped), puro scambio OAuth, stessa response; logout = solo clear
  cookie, nessuna chiamata all'IdP.
- auth-session.service.ts:543-562 — cookie oggi: access_token path=/,
  refresh_token path=/api/v1/auth/refresh, httpOnly lax secure-in-prod.
  Il contratto D1 ratifica pb_at/pb_rt — il rename e' in scope E2.
- auth-session.service.ts:100-230 — coreografia casdoor: password grant,
  email-verified guard (config-gated), roles 403 guard, MFA branch con
  stash token per jti + challenge JWT, USER_LOCKED emission onset-gated
  redis, auth events login/login_failed. TUTTO il piano sicurezza e'
  nostro e sopravvive per contratto.
- login-chain.spec.mjs:194-330 — la coreografia misurata in 7 leg: hydra
  authorize server-side (challenge pending) → kratos verifica password →
  ispezione fattori → step-up se mandato → SOLO ORA hydra accept con
  subject=identity kratos + acr/amr veritieri → redirect+consent+code →
  token exchange. Negativi: reject challenge a ogni abort.
- sdk/src/auth/types.ts — AuthConfig esistente: auth_mode STANDALONE/
  GATEWAY, OidcConfig issuer/client/secret/audience, GatewayConfig headers.
  Machinery esistente da leggere, mai reinventare.

**FATTI TOPOLOGICI misurati (decisivi per il design della selezione motore):**
1. postgres e primebrick-postgres-18 sono lo STESSO container (alias di
   rete) — TUTTI i lancelot di TUTTE le lane + la flotta UAT condividono
   lo stesso database primebrick.
2. La coreografia ratificata (iam-migration-choreography.md:130) prescrive
   cutover = flip di configurazione, rollback = flip indietro. La doppia
   via nel codice durante il periodo di migrazione NON e' drift — e' il
   design di rollback ratificato.
3. env-policy proibisce flag via env → la selezione motore DEVE essere
   una config entry nel DB (condiviso).
4. DISSOLUZIONE DEL PROBLEMA COESISTENZA: la chiave di config e' NUOVA —
   il codice vecchio non la legge e continua su casdoor indisturbato.
   Durante lo sviluppo solo il lancelot della lane (codice nuovo) la
   onora. Il flip dev e' quindi SICURO per costruzione finche' il codice
   nuovo non si propaga al mainline — e a quel punto la migrazione dev
   delle identita' deve essere gia' avvenuta (vincolo di ordinamento:
   migrazione-dev PRIMA del merge al mainline, gate di uscita lane).

**Questioni derivate (NESSUNA domanda bloccante per l'utente):**
- Login duplice username/email: l'input email-shaped risolve via
  user_profiles (email→org+username), poi composito org:username — stessa
  disambiguazione misurata, input-normalizzazione in piu'.
- Per E2.1 la verifica usa identita' seeded in kratos (fixture dev) — il
  flip dev non richiede migrazione immediata perche' solo la lane onora
  il flag. La fruibilita' interattiva del dev per l'utente post-flip e'
  questione di ordinamento da riaffrontare al momento del flip (dipende
  da se l'utente usa il dev interattivamente — da chiedere allora, non ora).

### E2.1 STOP DISCIPLINATO — scoperta R-IAM-1 e reversal errore issuer (2026-12-29)

**SEQUENZA ONESTA degli eventi (errori inclusi, stessa prominenza):**
1. Ho applicato la correzione issuer http://hydra:4444/ basandomi sul frame
   "lancelot valida via JWT-discovery come oggi" — sbagliato.
2. MISURA: hydra NON boota con issuer http in non-dev — fatto di piattaforma
   ("issuer URL scheme must be HTTPS unless development mode is enabled").
   La mia correzione era fisicamente impossibile.
3. RILETTURA del contratto edge (iam-edge-lancelot-contract.md) — il frame
   vero era ratificato da sempre e io l'avevo trascurato:
   - R-IAM-1 keystone (:25-27): Lancelot NON valida MAI token utente —
     valida solo l'ATTESTAZIONE DI FRONTIERA (JWT mintato dall'edge).
   - BROWSER-USER class (:100, :107-113): il cookie e' estratto dall'edge e
     validato via INTROSPEZIONE LIVE (R-IAM-10: la revoca utente deve
     mordere istantaneamente) — MAI discovery-at-issuer. La questione
     risoluzione issuer che mi bloccava NON ESISTE nell'architettura vera:
     nessuno risolve mai l'issuer internamente.
   - MACHINE-BEARER: validazione offline JWKS — territorio E3.
4. REVERT COMPLETO della correzione issuer + probeFix (git checkout, mai
   committata) — hydra tornato Up, well-known 200 host-side. L'issuer
   https://localhost:4444/ originale era corretto per il mondo introspezione:
   e' una claim-string, mai risolta internamente.

**FORK ARCHITETTURALE EMERSO E RISOLTO PER DERIVAZIONE (censimento chiuso):**
la validazione di sessione in E2.1 — spec check 4 (/auth/me col cookie):
in dev non esiste edge nel browser-path oggi, quindi la validazione deve
avvenire in lancelot perche' la verifica end-to-end sia possibile.
Risoluzione derivata, NON domanda: introspezione engine-aware in lancelot —
(a) costo piccolo, (b) usa la STESSA primitiva ratificata per l'edge
(introspezione, mai un meccanismo estraneo), (c) non viola l'intento di
sicurezza R-IAM-1 (il token e' verificato davvero), (d) ritirabile senza
costo quando E3 portera' la frontiera — la questione topologia-dev
finale si riapre a E3 con evidenza. Alternative scartate: anticipare la
frontiera ora (scope explosion fuori E2.1), descoping check 4 (login non
verificabile end-to-end = spec castrata). TRASPARENZA: l'end-state e' che
lancelot valida SOLO attestazioni di frontiera — il path introspezione
e' marcato dev-topology nel codice.

**STATO AVANZAMENTO**: implementazione non ancora iniziata — il turno si
chiude qui per disciplina turno-per-turno: la scoperta architetturale
meritava il suo report dedicato. Prossimo turno: implementazione pura.

### E2.1 IMPLEMENTATION RECEIPTS + anomalia issuer (2026-12-29, wrapper step 3 gate)

**Fonti implementazione lette questo turno (ricevute):**
- login-chain.spec.mjs:60-330 — coreografia misurata completa: cookie jar
  server-side, rawFetch redirect:manual, kratosPasswordLogin (POST
  /self-service/login/api poi ?flow= con method/identifier/password),
  inspectFactors (admin API, totp-key discriminator), 7 leg con reject a
  ogni abort, consent accept con grant_scope openid+offline_access.
- seed-product-clients.mjs:9-56 — segreti client generati UNA volta in
  .ory-dev-secrets.json gitignored, stabili tra rerun. primebrick-login:
  authorization_code, client_secret_post.
- auth.middleware.ts:100-112 — il middleware inietta il cookie come Bearer
  per l'SDK: oggi solo req.cookies.access_token. Punto esatto del rename.
- sdk/auth/verify-http.ts:22 — SESSION_COOKIE="access_token" hardcoded in
  SDK. Perimetro: serve browser-originated edge requests. In lancelot il
  middleware copre tutte le route — il rename SDK-level e' territorio E3
  (ledgered boundary, non bloccante: /auth/me passa dal middleware).
- sdk/auth/oidc-verifier.ts:43-48 — validazione via discovery at-issuer:
  {issuer}/.well-known/openid-configuration. Nessun override jwks —
  l'issuer DEVE essere network-coerente per il validatore.
- sdk-auth-ports.ts:46-76 — DomainAuthConfigPort mappa rows DB → AuthConfig:
  oidc.issuer_url/client_id/audience da system.config_entries, vault-first
  con db-fallback per i segreti legacy. DESIGN: engine=ory ⇒ la stessa
  mappa alimenta oidc.* dalla famiglia auth.ory_* — verifyAuth IGNARO.
- cookie-serialize.ts:60-83 — authCookies() scrive i TRE header con nomi
  hardcoded; i nomi diventano parametro (trasporto puro, engine risolto
  dal chiamante).
- hydra.yml:17-18 — ANOMALIA: issuer https://localhost:4444/ — falso in
  scheme (TLS assente per costruzione, commento del file stesso) e in
  host (localhost irrisolvibile dalla rete interna). Innoxia per sonde
  host-side grazie a probeFix, BLOCCANTE per la validazione in-network.

**RISOLUZIONE ANOMALIA (R9 — meccanicamente forzata, zero dimensioni di
preferenza):** issuer dev = http://hydra:4444/ — la verita' di rete. La
danza server-side e' interamente interna per costruzione (il browser non
tocca MAI hydra nell'architettura target — contract ratificato); le sonde
host-side riscrivono hydra→localhost nel probeFix condiviso (una funzione,
stessa classe di rewriting che gia' esiste). Produzione: issuer = URL
pubblico edge, territorio installer (fuori scope). Alternativa scartata:
override jwks in SDK — piu' superficie, zero beneficio in dev.

**Segreti dev:** config rows in system.config_entries valutate da script
environment-setup della lane che legge .ory-dev-secrets.json (dev-class,
DB dev usa-e-getta — stessa classe dei segreti casdoor dev committati nei
seed). Custodia vault produzione: territorio installer/E6 — ledgered.

CENSIMENTO IMPLEMENTAZIONE COMPLETO: si.

### E2.1 LEDGER — spec RED scritta e verificata (2026-12-29, turno wrapper step 2)

**Design di fetta chiuso in questo turno (ricevute inline):**
- Sourcing risposta login: la response user nel mondo nuovo si costruisce
  dal profilo LOCALE user_profiles (risolto via idp_code = uuid identita'
  kratos), mai dai claims del token — il token hydra porta solo subject +
  acr/amr. Piu' pulito architetturalmente e coerente con la dottrina
  user_profiles-registro (resolveInternalUuid gia' opera cosi' per ogni
  request autenticata, user.service.ts:496-525).
- Sourcing ruoli: user_profiles.roles (colonna jsonb ESISTENTE e vuota in
  dev — shape oggetti {name,display_name,owner} identica alla response,
  zero trasformazioni). La migrazione la popola dal linkage casdoor; lo
  schema finale del linkage e' design E6 ma questa colonna e' compatibile
  in entrambi gli scenari. Gate 403 no-permission preservato su questa
  fonte. FE non consuma user.roles client-side (grep su fe-v3 src/lib —
  consumati solo idp_code/username/expires_at: session-check.ts:38,59,
  user-profile-store.svelte.ts:90) — la shape resta per contratto.
- Doppia modalita' input: email-shaped risolve via user_profiles email,
  altrimenti username — poi composito org:username. Org resolution via
  lookup user_profiles (mai config-org hardcoded): il profilo porta
  idp_org, la migrazione usera' la stessa fonte — auto-consistente.
- Config keys nuove (mai mutate quelle casdoor esistenti — la coesistenza
  dipende da questo): auth.engine + famiglia auth.ory_* in
  system.config_entries (li' vivono le chiavi auth oggi: idp_type,
  idp_endpoint, oidc_issuer_url misurate).
- Cookie rename pb_at/pb_rt e' contratto-interno: scrittore e lettore
  sono entrambi lancelot (FE mai legge cookie httpOnly), downstream usa
  gateway headers — zero impatto esterno.
- MFA-mandate branch in E2.1: la catena lo rileva, respinge la challenge
  hydra (igiene transazionale) e risponde errore interno esplicito
  mfa_stepup_pending — scaffolding deliberato ritirato in E2.2, ledgered
  qui. Nessun utente reale puo' colpirlo (zero identita' MFA in kratos
  finche' migrazione/enrollment non avvengono).

**RED verificato in-sessione** (container usa-e-getta oven/bun sulla rete
infra, vitest+pg installati in /tmp — dottrina temp-dentro-docker):
- happy path FAIL: 401 contro il lancelot UAT in esecuzione (casdoor,
  codice vecchio) — il mondo attuale non soddisfa il contratto. RED
  genuino, ragione corretta.
- I due negativi (wrong-password/unknown-user) passano GIA' sul mondo
  vecchio: sono regression-pinning del comportamento errore, la
  non-vacuita' della spec e' portata da happy path + token truth —
  dichiarato onestamente qui.
- Fixture lifecycle verificato: identita' kratos creata (201) e cancellata
  in teardown, riga profilo idem — zero residui, dottrina non-distruttiva.

**Esecuzione spec**: self-contained per costruzione (zero import dal repo)
— gira in container monouso sulla rete infra con SPEC_BASE_URL/
SPEC_KRATOS_ADMIN env di harness. Dopo l'implementazione la stessa spec
gira contro la lane e diventa regression permanente del contratto login.

**File**: us-v3-wt/lancelot/src/controllers/http/__tests__/login-ory-chain.spec.ts
(commit lane a seguire). Prossimo step wrapper: implementazione (step 3).

### RIANALISI DI PRONTEZZA E2 (2026-12-29, direttiva utente: zona delicata — lettura doc/piano, domande in TIC, stop su dubbi/drift/workaround/fuori-arc)

**Censimento eseguito (ricevute):**
- iam-fe-lancelot-contract.md intero: D1-D4 TUTTE ratificate 2026-12-27
  (due cookie; pending-login 5min configurabile; passkey identifier-first
  FORZATO dalla machinery — kratos non implementa usernameless, census
  source-level; session policy AT 1h / RT 24h sliding con reuse-detection
  misurata). La decisione cookie NON era aperta — lettura superficiale mia
  in corsa precedente, corretta.
- LoginForm.svelte:146-155 — il campo login e' USERNAME (label "Username",
  type text, payload input.username). MAI email.
- user_profiles dev: username reali NON email-shaped (admin, demo) — email
  attributo separato (colonne idp_username + email distinte).
- auth-session.service.ts:100-230 — coreografia di oggi: password grant →
  permission check 403 → MFA branch con stash token per jti + challenge
  token firmato → cookie. Il piano sicurezza (USER_LOCKED, auth events)
  e' nostro e sopravvive per contratto.

**CORREZIONE DI DESIGN EMERSA (R9 — il frame cede ai fatti, non e' una
domanda perche' i fatti rispondono):** il composito login_id del task 5 era
org:email — costruito sull'assunto errato "l'utente digita email+password
come oggi". FATTO: l'utente digita USERNAME. La chiave composita corretta
e' org:username — casdoor stesso chiava per (owner=org, name=username),
unicita' per-org identica, la machinery kratos e' identifier-agnostic (le
spec tenancy passano con qualunque stringa). Conseguenze applicate:
migration-choreography §3 va letto come {org}:{username}; l'email resta
attributo per il piano mail/recovery (R-IAM-8). La recovery-by-email in
multi-org resta questione di design della slice recovery (Lancelot risolve
l'ambiguita', orchestra lui — mai kratos), non bloccante per E2.

**VERDETTO: E2 PUO' PARTIRE.** Nessuna domanda bloccante per l'utente:
- contratto browser: ratificado integralmente
- coreografia misurata: login-chain 12/12 green, tutti i negativi corretti
- infrastruttura: integrata (E1), client prodotto seedati
- migrazione: coreografia scritta, trapianti misurati
- convivenza dev: derivabile dalla dottrina (path config-selezionato,
  lane-isolato, mai distruzione) — non e' una domanda
- reading debt GATEWAY-mode: territorio E3, non bloccante per E2

**Ordine di esecuzione E2 a fette verificabili (ognuna wrapper completa):**
E2.1 slice password-only: POST /auth/login senza MFA end-to-end contro
kratos+hydra nella lane, contratto response identico, piano sicurezza
(USER_LOCKED/auth events) preservato. Poi E2.2 MFA step-up, E2.3 refresh/
logout. Ogni fetta: spec RED prima, mai codice senza.

**Prossimo mattone: E2 — Lancelot login orchestration rewire** (il cuore
della sostituzione: la catena misurata diventa codice di prodotto dietro il
contratto browser che sopravvive).


### E2.1 LEDGER — fetta password-only GREEN end-to-end (2026-12-29 notte, wrapper steps 3-5)

**Implementazione scritta nel worktree lane** (`primebrick-us-v3`, branch
`feature/iam-lane`), typecheck pulito in-container:

- `lancelot/src/modules/auth/services/ory/ory-config.ts` — loader delle 8
  chiavi config ory da `system.config_entries` (dottrina config-in-DB).
- `lancelot/src/modules/auth/services/ory/ory-login.orchestrator.ts` — la
  catena a 7 gambe misurata in laboratorio trapiantata in forma di
  produzione: danza hydra server-side (cookie jar in memoria
  dell'orchestratore, redirect intercettato mai seguito), verifica
  credenziali su kratos, ispezione fattori, accept hydra con acr/amr
  veritieri, scambio code→token.
- `auth-session.service.ts` — dispatch per engine + metodo `loginOry`:
  risposta costruita dal profilo locale (ruoli da `user_profiles.roles`),
  gate "nessun ruolo → 403" replicato byte-per-byte dal ramo casdoor,
  eventi login preservati, branch MFA esplicito (step-up → errore
  dichiarato, confine di fetta ledgered).
- `cookie-serialize.ts` — coppia engine-aware: ory minta `pb_at`/`pb_rt`
  (D1), casdoor mantiene i nomi legacy; la tripletta clear+reale+refresh è
  byte-esatta in entrambi i mondi (comportamento legacy replicato
  deliberatamente — verificato in prova del 9).
- `auth-credentialed.routes.ts` — dispatch login per engine; logout pulisce
  ENTRAMBE le coppie (convivenza migrazione).
- `auth.middleware.ts` — path ory: introspezione hydra admin sul cookie
  `pb_at` (la stessa primitiva che la frontiera userà — marcata dev-path,
  ritirata senza costo a E3), costruzione AuthUser dalla risposta.

**Ambiente lane costruito da zero**: worktree reposizionato al cammino
canonico `_lanes/iam/primebrick-us-v3` (husk vuoto rimosso con rmdir dopo
verifica zero-file); 4 worktree sibling detached@develop (sdk/dal/core/
decimal — read-only per la lane); install in-container via buildbox pnpm
(dottrina docker-dev — misura empirica: bun non risolve `workspace:*`,
pnpm sì; workspace lane-locale fuori dai repo); container `lancelot-iam`
via comando governato `dev-stack lane lancelot iam` — lane su rete
infra, nessuna porta host pubblicata (ratificato: test in-network o via
gateway con pin di istanza). Boot verificato: registrazione fabric,
discovery entità, zero errori.

**Config rows additive** in `system.config_entries` (INSERT 0 8):
`auth_engine=ory` + endpoint/client ory. Coesistenza per costruzione
verificata: il codice vecchio ignora le chiavi per costruzione — la sonda
UAT risponde ancora nel mondo casdoor (prova del 9, passo 6).

**Spec GREEN genuino in sessione** — `login-ory-chain.spec.ts` 3/3 in
esecuzione in-network dentro il container lane (vitest, env
SPEC_BASE_URL/SPEC_KRATOS_ADMIN/SPEC_HYDRA_PUBLIC): happy path 502ms
reale, contratto risposta, cookie rinominati, token-truth, sessione
utilizzabile, negativi uniformi. Due passate vacue intercettate e
corrette durante il cammino (skip-cleanly durante restart dev-watch —
la passata finale è non-vacua per evidenza di timing e assenza della
riga di skip).

**Emendamento spec ledgered**: l'asserzione issuer originale
(`iss` contains "hydra") era scritta sotto il frame sbagliato pre-reversal.
Sostituita con pin PIÙ FORTE: `iss` byte-esatto contro l'issuer che hydra
dichiara al proprio well-known (fetched live nel test) + ancora negativa
non-casdoor. La verità non-vacua è preservata rafforzata.

**Prova del 9 (evidenza end-user raw HTTP, fuori dal test harness)**:
identità creata nel motore nuovo → login raw POST → `200 success=true
user=prova9_* org=acme idp_code=<uuid identità kratos>` con cookies
`pb_at/pb_rt` → `/auth/me` col cookie mintato → `200` (sessione utilizzabile
via introspezione) → password errata → `401` zero cookie (anti-enumerazione
preservata) → sonda UAT casdoor-engine → `401` uniforme (vecchio mondo
intatto, convivenza live) → cleanup completo incluse 2 identità leaked
di un tentativo harness fallito. Evidenza collaterale misurata: il gate
403 nessun-ruolo è identico nei due engine (fixture a ruoli vuoti → 403
in ory come in casdoor — parità byte-comportamentale).

**Confini di fetta onesti**: utenti con MFA attivo ricevono errore
esplicito (ritirato in E2.2); refresh/logout sulla catena ory sono E2.3;
la validazione browser è dev-introspection fino a E3 (frontiera).

### E2.2 DOC RECEIPTS — MFA step-up sulla catena ory (2026-12-29, wrapper step 1)

Censimento chiuso. Fonti lette questa sessione:

**Design misurato (piano, mai memoria):**
- `iam-ory-replaces-casdoor.md:571-573` — password login su identità
  MFA-enrolled COMPLETA ad aal1: kratos non forza il secondo fattore, il
  mandato è policy di prodotto, la colla Lancelot orchestra lo step-up
  PRIMA di dire a hydra "authenticated".
- `iam-ory-replaces-casdoor.md:575-577` — STEP-UP GREEN misurato: flow aal2
  + sessione esistente + submit TOTP → la STESSA sessione promossa aal2,
  amr [password, totp], mai una sessione nuova.
- `iam-ory-replaces-casdoor.md:591-593` — la machinery MFA hand-rolled
  (challenge token, parking redis) ha un rimpiazzo nativo misurato.
- `iam-ory-replaces-casdoor.md:886-892` — step-up native doc ory
  (kratos/mfa/step-up-authentication).

**Contratto browser che sopravvive (codice lane):**
- `auth-session.service.ts:87-97` — LoginMfaRequiredResult:
  `{mfa_required: true, mfa_challenge_token}` — la risposta che il FE
  conosce, nessun cookie emesso al login con fattori attivi.
- `auth-session.service.ts:216-254` — la branch attuale: challenge token
  mintato, casdoor tokens parcheggiati server-side, rilasciati solo dopo
  verify.
- `auth-mfa.router.ts:86-90` — POST /api/v1/auth/mfa/verify è PUBLIC
  (challenge-token gated, mai session-gated); al successo emette i cookie.
- `mfa.service.ts:802` — mintLoginChallenge: la machinery di parking
  esistente.

**Disegno di fetta che ne deriva (da verificare contro la spec RED):**
1. Password verificata su kratos + ispezione fattori: TOTP enrolato →
   hydra login challenge NON accettata — resta parcheggiata server-side.
2. L'orchestratore crea il flow aal2 su kratos con la sessione aal1
   (cookie jar server-side, mai nel browser) e minta il challenge token
   che trasporta: riferimento alla login challenge hydra parcheggiata +
   flow id aal2 + stato di sessione — stesso paradigma redis di oggi.
3. Risposta `mfa_required` byte-identica al contratto attuale.
4. `/auth/mfa/verify` col codice TOTP → submit al flow aal2 kratos →
   sessione promossa → hydra accept con acr/amr veritieri
   [password, totp] → completamento danza → cookie pb_at/pb_rt.
5. Utenti senza fattori: il cammino E2.1 invariato. Utenti senza MFA
   policy: invariato. Il confine di fetta E2.1 (errore esplicito) viene
   ritirato da questa fetta stessa.

**Censimento completo: sì** — per la superficie step-up password+TOTP.
WebAuthn/passkey resta fetta successiva (E5) — la triage del fallimento
passkey casdoor-world di stamattina è tracciata a parte in chat e
informa il design E5 (il bug discoverable-lookup bytea è casdoor-specifico,
mai ereditato: kratos ha storage proprio misurato green a
`iam-ory-replaces-casdoor.md:615-640`).

### E2.2 LEDGER — MFA step-up GREEN end-to-end (2026-12-29, wrapper steps 2-5)

**Spec RED verificata** (`login-ory-mfa-stepup.spec.ts`): il mondo attuale
rispondeva 501 (boundary E2.1) invece del contratto `mfa_required` — RED
genuino alla gamba 1. Due pinning corretti in corsa, entrambi ledgered:
(1) la risposta mfa_required reale porta `success:false` — la spec
pinningava undefined per errore di scrittura, corretto sulla verità del
contratto esistente (`auth-credentialed.routes.ts:189`); (2) la verità di
assurance atterra nel container `ext` del JWT access-token — locazione
misurata 2026-12-28 nella sonda (`login-chain.spec.mjs:433-440`), la spec
guardava al top-level. Nessuna delle due è un indebolimento: i pin sono
spostati sulla verità misurata, mai rimossi.

**Implementazione** (typecheck pulito):
- orchestratore ristrutturato: catena pausabile — alla detection del
  mandato step-up la login challenge hydra NON viene rigettata, resta
  pending sul ttl di hydra; lo stato (challenge, session token aal1,
  cookie jar della danza, metodi) viene restituito al chiamante. Coda
  della danza (gambe 5-7) estratta in `completeHydraDance` condivisa.
- `oryTotpStepUpChain`: il flow aal2 è ricreato FRESCO ad ogni tentativo
  — design che elude per costruzione sia la scadenza flow kratos sia
  eventuali semantiche di consumo-flow su submit fallito: ogni tentativo
  è indipendente, gli errori di digitazione dell'utente non costano nulla.
  Misurato vero nella spec: wrong-code poi right-code sulla stessa sfida
  completa.
- parking in cache-port (`mfa-ory-pending:{jti}`, fallback memoria —
  stesso paradigma dello stash casdoor); consumo SOLO a successo.
- challenge token: stessa machinery JWT di firma del mondo casdoor
  (mfa-challenge-token.ts, segreto vault, ttl config) — contratto
  byte-compatibile; sub/idp_code trasportano il loginId composito perché
  l'identità kratos è WITHHELD ad aal1 (postura misurata kratos) e emerge
  solo al completamento aal2.
- `verifyOryLoginMfa` in auth-session.service con success-tail condiviso
  `buildOryLoginSuccess` (estratto da loginOry — stessa risoluzione
  profilo, stesso gate ruoli, stessi eventi audit).
- route verify engine-aware: ory → cookie pb_at/pb_rt + user_override;
  casdoor byte-invariato.
- boundary onesto preservato: identità con SOLO webauthn ricevono ancora
  il 501 esplicito — lo step-up passkey è territorio E5 (relay browser-flow,
  macchina diversa).

**Spec GREEN genuino in sessione**: 2/2 (happy path 762ms reale — sfida,
wrong-code 401 sfida-viva, right-code 200+cookie+user shape, assurance
veritiera ext.amr=totp, /auth/me 200, replay 401 single-use) + regressione
E2.1 password-only 3/3 verde sulla catena ristrutturata.

**Prova del 9 (raw HTTP fuori harness)**: enrollment TOTP → login 200
`mfa_required=true` challenge presente factors=[totp] **zero cookie** →
codice errato 401 zero cookie → codice giusto 200 success con pb_at/pb_rt
→ /auth/me 200 → replay 401 → cleanup. Ogni gamba come la vive l'utente.

**Confini onesti**: webauthn-only step-up resta 501 esplicito (E5);
challenge/refresh endpoint (`mfa/challenge/refresh`) non coperto in questa
fetta — la sfida ory vive 5 minuti, il refresh-token endpoint casdoor non
la rigenera (da valutare in E5 con le superfici).

### E2.3 DOC RECEIPTS — refresh + logout sulla catena ory (2026-12-29, wrapper step 1)

Censimento chiuso. Fonti lette questa sessione:

**Design misurato (piano + sonde, mai memoria):**
- `iam-ory-replaces-casdoor.md:654-665` — ROTAZIONE misurata: ogni refresh
  restituisce una RT NUOVA; la vecchia muore al primo tentativo di riuso
  (400 invalid_grant); la AT predecessore muore alla rotazione; la rotazione
  normale non danneggia mai la AT fresca. REUSE DETECTION: presentare una RT
  usata revoca l'INTERA catena del grant istantaneamente (detonazione
  stolen-token, ereditata gratis). fosite flow_refresh.go:109-111: la scadenza
  RT si resetta a now+lifespan ad ogni refresh — TTL SLIDING per costruzione.
  Policy utente D4 implementabile esattamente: AT 1h, RT 24h sliding.
- `iam-ory-replaces-casdoor.md:582-588` — CASCATA di revoca misurata: revocare
  la refresh token uccide la access token dello stesso grant all'introspezione
  — logout istantaneo architetturale.
- `iam-ory-replaces-casdoor.md:682-686` — propagazione revoca 34ms misurata
  (revoke → introspection inactive) — "subito synced" è misurato-istantaneo.
- `iam-ory-replaces-casdoor.md:667-696` — R-IAM-10: validazione edge =
  introspezione live per-request; nella lane dev il middleware usa la stessa
  primitiva — la morte del token è osservabile immediatamente nel test.
- `scripts/ory-iam-probe/measure-refresh-rotation.mjs:45-52` — la chiamata
  misurata: POST /oauth2/token grant_type=refresh_token + client_id/secret.
- `scripts/ory-iam-probe/measure-introspection-cost.mjs:57-60` — la revoca
  misurata: POST /oauth2/revoke form {token, client_id, client_secret}.

**Contratto browser che sopravvive (codice lane):**
- `auth-credentialed.routes.ts:207-225` — refresh oggi: legge cookie
  `refresh_token`, set-cookie legacy, risposta {success,user}, fallimento →
  clear SOLO il refresh cookie (comportamento esatto legacy preservato).
- `auth-credentialed.routes.ts:226-244` — logout oggi: clear entrambe le
  coppie di cookie (già engine-agnostico da E2.1), MAI revoca server-side.
- `auth-session.service.ts:690-696` — refresh è puro scambio token: NESSUN
  sync profilo, NESSUN audit event (razionale
  bugfix-refresh-sync-requires-actor.md) — la parità ory rispetta entrambi.
- `user.service.ts:221` — getByIdpCode: lookup profilo diretto — al refresh
  il sub del token è la kratos identity id = idp_code della riga.

**Ambiente:**
- `scripts/ory-iam-probe/hydra/hydra.yml` — NESSUN ttl esplicito: default
  hydra (AT 1h conforme a D4; RT 720h DEVIA dalla policy ratificata 24h) —
  allineamento additivo lane-only `ttl.refresh_token: 24h`, chiave nello
  stesso namespace misurato `ttl.login_consent_request` (piano :1689).

**Decisione derivata dai fatti (mai domanda — la risposta è nel contratto
fisico): il dispatch refresh avviene PER-COOKIE, non per-config.** Il cookie
presente è la prova del motore che ha mintato la sessione: `pb_rt` → ory,
`refresh_token` → legacy casdoor. Una sessione casdoor aperta prima del flip
continua a refresharsi su casdoor anche dopo — la finestra di migrazione è
corretta per costruzione, nessuna sessione utente muore al flip. Parità
legacy: il percorso casdoor resta byte-invariato.

Censimento completo: sì.

**MEASUREMENT — revoke semantics direction (2026-12-29, probe in-lane,
revoke-semantics-probe.mjs):** revoking the ACCESS token at /oauth2/revoke
kills the ENTIRE grant — the refresh token of the same grant answers 400
invalid_grant immediately after. Direction is symmetric with the measured
RT→AT cascade: whatever token is presented, the grant dies whole. DESIGN
CONSEQUENCE (solves the cookie-path constraint): pb_rt is path-scoped to
/api/v1/auth/refresh and NEVER reaches the logout endpoint — but pb_at
(path /) always does. Revoking the access token at logout is therefore
COMPLETE: no RT resurrection residue, instant logout end-to-end with the
cookie the browser actually sends.

### E2.3 LEDGER — refresh rotation + logout revocation GREEN end-to-end (2026-12-29, wrapper steps 2-5)

**Spec RED verificata** (`login-ory-refresh-logout.spec.ts`): il mondo attuale
falliva tutte e tre le scene — refresh 401 (la route leggeva solo il cookie
legacy), logout cosmetico (sessione viva dopo logout, 200). RED genuino,
nessuna vacuità.

**Misura nuova prodotta e ledgered prima del design** (mai indovinare):
revocare la ACCESS token a /oauth2/revoke uccide l'INTERO grant — la refresh
token dello stesso grant risponde 400 subito dopo (probe in-lane). Cascata
simmetrica: qualunque token si presenti, il grant muore intero. Questo
risolve il vincolo del cookie path-scoped: pb_rt non raggiunge mai il logout
(path /api/v1/auth/refresh), ma non serve — basta pb_at.

**Implementazione** (typecheck pulito):
- `oryRefreshGrant` + `oryRevokeToken` nell'orchestratore — primitive
  hydra della forma misurata (measure-refresh-rotation.mjs /
  measure-introspection-cost.mjs).
- `refreshOry` in auth-session: grant hydra, refusal uniforme (invalid_grant
  non rivela mai il PERCHÉ — la detonazione reuse è silenziosa per design),
  lookup profilo per sub=idp_code (nessun JIT, nessun audit, nessun sync —
  parità refresh casdoor), roles gate identico al login applicato ad OGNI
  emissione token.
- estrazione `oryUserResultFromProfile` — costruzione pura condivisa da
  login/stepup/refresh; audit resta solo nel login.
- route refresh: dispatch PER-COOKIE mai per-config — pb_rt→ory,
  refresh_token→casdoor byte-invariato. Sessione pre-flip continua a
  refresharsi sul motore che l'ha mintata: la migrazione non uccide
  nessuna sessione utente al flip.
- route logout: revoca best-effort della pb_at PRIMA del clear — l'utente
  deve sempre poter uscire, un singhiozzo hydra è loggato mai bloccante.
- hydra.yml: `ttl.refresh_token: 24h` (policy D4 ratificata — AT 1h era già
  default; sliding per costruzione fosite). Chiave verificata contro lo
  schema ufficiale ory/hydra. Restart pulito, lane-only.

**Spec GREEN genuino in sessione**: 3/3 — rotazione (nuova RT diversa,
predecessore morto istantaneamente, continuità sul nuovo token), reuse
detonation (RT ruotata riusata → rifiuto + l'intera catena del grant morta:
anche la RT successora legittima muore — stolen-token semantics misurata
end-user), logout revocation (/auth/me 200→401 istantaneo, refresh morto).
Regressioni E2.1+E2.2: 5/5 verdi sulla costruzione ristrutturata.

**Prova del 9 (raw HTTP fuori harness)**: login → refresh 200 user veritiero
RT ruotata → vecchia AT 401/nuova AT 200 → logout 200 → /auth/me 401
istantaneo + refresh 401 (nessuna resurrezione) → legacy-path invariato →
cleanup. Il miglioramento è visibile: oggi su casdoor il logout è cosmetico,
sulla catena nuova la sessione muore davvero.

**E2 CHIUSO per intero**: login password-only (E2.1) + step-up MFA (E2.2) +
refresh/logout (E2.3) — il cuore della sostituzione è verde end-to-end
nella lane. Restano i confini onesti ledgered: webauthn-only step-up 501
esplicito (E5), validazione dev-introspection fino a E3 (frontiera).

### E3 TIC — census closure + slicing (2026-12-29, wrapper step 1 del mattone frontiera)

Censimento chiuso. Fonti lette questa sessione:

**Contratto ratificato (mai riaprire):**
- `iam-edge-lancelot-contract.md:25-27` — R-IAM-1 keystone: Lancelot valida
  SOLO l'attestazione di frontiera, MAI token utente.
- `iam-edge-lancelot-contract.md:40-45` — attestation: RS256 JWT, iss = edge
  issuer, keys distribuzione deploy-specific, ttl 1h allineato D4.
- `iam-edge-lancelot-contract.md:53-68` — claims misurati: sub (kratos id
  per utenti, client id per macchine), aud/scp propagati, acr/amr condizionali
  (solo autenticazione utente, mai machine).
- `iam-edge-lancelot-contract.md:98-124` — traffic-class table: BROWSER-USER
  cookie→introspezione live; MACHINE-BEARER offline JWKS; API-KEY passthrough
  anonimo (valida il servizio); PUBLIC passthrough.
- `iam-edge-lancelot-contract.md:134-172` — public route table ESATTA (12
  pre-login auth, 8 discovery/health, 5 MCP oauth). Corrections ledgered:
  check-email/check-username NON public, kay webhooks api-key class.
- `iam-edge-lancelot-contract.md:200-217` — il cookie originale passa
  l'edge ma è INERTE a valle per costruzione (R-IAM-1 è il confine, mai lo
  strip) — fondamentale per la spec: il pb_at che trapela non autentica nulla.
- `iam-edge-lancelot-contract.md:219-234` — la metà downstream: validazione
  standard OIDC, principal da sub/aud/scp, acr/amr letti dal token per
  operazioni step-up-sensitive, mai introspezione downstream.

**Superficie reale su cui si innesta (codice lane, mai inventata):**
- `lancelot auth.middleware.ts:87-140` — verifyOryIntrospection (dev-interim
  E2): la composizione downstream è GIÀ quella finale — resolveInternalUuid
  per sub, ruoli dal profilo locale (mai dal token), expandPermissions,
  buildAuthUser. E3 cambia SOLO la gamba di validazione: attestation JWT
  offline invece di introspezione del token utente.
- `sdk verify.ts:84-113` — verifyStandalone: verifyAccessToken offline JWKS
  via discovery + normalizeIdpToken + resolve + expand — la macchina di
  validazione attestation ESISTE, è la stessa forma. La differenza E3:
  issuer=edge (non IdP), claims minimali (sub/aud/scp/acr/amr — niente
  email/org/username nel token: risoluzione per sub come già nel path
  introspezione), niente cookie-bridge (l'edge possiede il contratto
  credenziale).
- `sdk verify-http.ts:27` — SESSION_COOKIE="access_token" hardcoded:
  il bridging cookie→bearer è STANDALONE-only per costruzione (GATEWAY
  mode mai) — il punto esatto dove il cookie cessa di autenticare.
- `config-entries.service.ts:112-126` — auth_mode GATEWAY esistente con
  gateway_header_*: è un modo DIVERSO (trust di header da reverse proxy
  con shield secret) dalla frontiera R-IAM-1 (validazione JWT standard).
  Lettura del debito chiusa: i due modi non collidono — il frontier path
  è una terza forma di validazione, selezionata da config propria.

**Sonda misurata (riusare, mai reinventare):**
- `oathkeeper.yml` probe — authenticator oauth2_introspection con
  `token_from.cookie: access_token` (NOME VECCHIO: la produzione estrae
  `pb_at` — derivazione obbligata); mutator id_token RS256 con template
  claims aud/scp/acr/amr condizionali (guard misurata); jwt authenticator
  offline per machine-bearer.
- `access-rules.json` probe — 2 regole echo-shaped: la tabella produzione
  deriva meccanicamente dal contratto §3 (public exact-match prima del
  catch-all autenticato, api-key anonymous).
- Container live: oathkeeper Up 19h su primebrick-infra-net, alias doppi
  (primebrick-oathkeeper + oathkeeper) — la sonda echo funziona ancora;
  la riscrittura produzione usa i nomi canonici lane (hydra, non
  primebrick-hydra — entrambi risolvono oggi).

**Questione topologia-dev RISPOSTA per derivazione (mai domanda — la
risposta è nella dottrina lane ratificata):** la verifica E3 avviene
in-network come ogni verifica della lane (DECISIONS 2026-12-28: le lane
non pubblicano porte host, test in-network o gateway-pin). Il browser-path
interattivo (vite→edge) è questione di installazione dev della migrazione
(E4+), non della lane: la lane prova il contratto, l'installazione lo
adotta.

**Slicing E3 (ogni fetta wrapper completa):**
- **E3.1 — il path di validazione attestation in Lancelot**: config-driven
  (edge issuer + jwks), il middleware valida SOLO attestazioni quando il
  modo è attivo; composizione downstream invariata. Verificabile in
  isolamento: attestation mintata con le chiavi edge di sonda presentata
  come Bearer → sessione risolta; token utente diretto → 401 (R-IAM-1
  enforcement misurabile); cookie-only → inerte. Census aperto da chiudere
  nella fetta: forma esatta della distribuzione chiavi (discovery
  openid-configuration vs jwks diretto — oathkeeper espone solo
  /.well-known/jwks.json, il verifier SDK fa discovery issuer: serve la
  verità misurata, mai assunta).
- **E3.2 — l'edge produzione-shaped davanti al lancelot lane**: riscrittura
  access-rules dalla tabella contratto (public exact + api-key passthrough
  + catch-all autenticato), estrazione cookie pb_at, upstream=lancelot-iam.
  Spec end-to-end in-network: login→cookie→via edge→200; revocato→401 al
  giro dopo; public passa anon; senza credenziale→401 json.
- **E3.3 — ritiro dev-introspection + questioni di convivenza**: il path
  interim E2 si smonta dove la frontiera è provata; la coesistenza dei
  modi durante la migrazione (UAT casdoor-world senza edge vs lane
  attestation-only) si fissa per iscritto.

Censimento completo: sì per il perimetro slicing — le letture implementative
di dettaglio (oidc-verifier discovery-shape, keygen machinery, MCP surface)
sono receipted come debito delle singole fette.

### E3 slicing AMENDED (2026-12-29, misura di coerenza green) — E3.1+E3.2 fusi in una fetta verticale

**Motivazione dell'emendamento (onesta, mai narrativa):** lo slicing originale
separava "validazione attestation in Lancelot" (E3.1) da "edge davanti al
lane" (E3.2). Misura di coerenza: attivare la frontier mode rende i token
utente INERTI a Lancelot per costruzione (R-IAM-1) — le spec E2.1/E2.2/E2.3
esercitano `/auth/me` con cookie diretto e cadrebbero rosse al close di E3.1,
violando la disciplina regressione-sempre-verde. La sequenza corretta e'
quella della migrazione reale: edge davanti + frontier mode + ripuntamento
spec attraverso l'edge nella STESSA mozione. E3.1 diventa la fetta verticale
completa (validazione + edge + vertical browser-user), E3.2 diventa la
completezza contrattuale (tabella public esatta, api-key passthrough,
machine-bearer, negative-path), E3.3 invariato (ritiro dev-introspection).

**Decisioni derivate con receipts (mai domande — evidenza sufficiente):**

1. **Distribuzione chiavi = mesh-distributed inline public JWKS in config
   rows** (`edge_issuer_url`, `edge_jwks`). Receipts: contratto
   `iam-edge-lancelot-contract.md:44` ("production: well-known or
   mesh-distributed" — scelta lecita); misura live 2026-12-29: oathkeeper
   NON ospita alcun endpoint jwks/discovery (404 su `/:4456/keys` e
   `/:4455/.well-known/jwks.json`) — well-known impossibile senza hosting
   terzo, quindi mesh-distributed e' la forma onesta; dottrina config-in-DB
   (mai env var); la chiave PRIVATA resta nel volume dell'edge
   (`prime-infra_oathkeeper-keys` — ispezionato: volume docker, non bind),
   la config porta SOLO la parte pubblica. Rotazione = riscrittura row.
2. **La spec non minta attestazioni** — esercita l'edge reale in-network:
   nessuna chiave privata esce dal volume edge, nessuna fixture crittografica
   nei test. L'inertness si verifica presentando credenziali utente DIRETTE.
3. **Estrazione cookie `pb_at`** (derivazione obbligata dalla sonda che
   usava `access_token` — il cookie rinominato E2 e' il contratto reale).
4. **Aud non enforced** in validazione E3: il contratto richiede propagazione
   per consumer downstream, la validazione e' sig+iss+exp — claims table
   `:53-68`.

**Macchinari letti questa sessione (receipts implementativi E3.1):**
- `sdk oidc-verifier.ts:52-102` — verifyAccessToken: discovery strict +
  createRemoteJWKSet + jwtVerify(iss,aud?) — la FORMA di validazione; per
  l'attestation serve la variante local-JWKS (createLocalJWKSet, jose gia'
  dependency) perche' la distribuzione e' inline, mai discovery.
- `oathkeeper.yml` sonda — template claims con guard condizionali acr/amr,
  issuer `http://localhost:4455/`, ttl 1h, mutator id_token file-keys.
- `access-rules.json` sonda — shape delle regole; le regole produzione
  matchano host-agnostic (la lane colpisce `http://oathkeeper:4455`, la
  produzione il pubblico — la tabella deriva dal contratto §3 per path).
- Contratto §3 (`:134-172`) — tabella public esatta 12+8+5, corrections
  check-email/check-username NON public, kay api-key class.

### E3.1 COMPLETATO — la verticale della frontiera vive end-to-end (2026-12-29)

Wrapper completo: spec RED 7/7 genuino (edge 404 pre-regole) → implementazione
→ GREEN 7/7 in sessione → prova del 9 raw-HTTP tutte le gambe verdi.

**Cosa è stato costruito:**
- `edge-config.ts` — loader config frontier: rows `edge_issuer_url` +
  `edge_jwks` (JWKS PUBBLICO inline, mesh-distributed); fail-loud su
  mezza-configurazione. Chiave privata mai uscita dal volume edge.
- `auth.middleware.ts` — `verifyEdgeAttestation`: validazione RS256 offline
  (createLocalJWKSet cached, jwtVerify iss byte-exact) del SOLO bearer;
  cookie mai letti su questo path (inerti per costruzione, contratto §4).
  Composizione downstream ESTRATTA in `composeOryAuthUser` condivisa con il
  path introspezione — la pipeline è identica, cambia solo la gamba di
  validazione. Selezione: edge rows presenti ⇒ attestation-only (R-IAM-1
  enforcement); assenti ⇒ path interim E2 invariati (coesistenza migrazione).
- `scripts/edge-lane-setup.mjs` — setup ambiente lane idempotente governato:
  estrazione jwks pubblico dal volume, rows, riscrittura rules produzione,
  patch cookie pb_at + issuer, restart. Rieseguibile (rotazione = rerun).
- Edge riscritto produzione-shaped: 4 regole pubbliche esatte dalla tabella
  contratto §3 + catch-all autenticato. Cookie estratto `pb_at`, upstream
  lancelot-iam:3001, issuer `http://oathkeeper:4455/`.

**Fatti di piattaforma MISURATI questa sessione (nuovi, critici):**
1. **exactly-one-rule è legge oathkeeper**: regole sovrapposte = 500 runtime,
   mai ordering/priorità (ory/oathkeeper#934). Il catch-all DEVE escludere
   le pubbliche — e il negative lookahead **funziona** (misurato live:
   "Access request granted" su regola con `(?!...)`). Postura corretta
   ottenuta: AUTHENTICATED-BY-DEFAULT — qualunque rotta nuova è autenticata
   automaticamente, rendere pubblica una rotta richiede un atto esplicito
   sulla tabella edge. Esattamente l'intento del contratto §3.5.
2. Il matching avviene su `scheme://host/path` — SENZA query string,
   auto-ancorato: niente tolleranze query nei pattern.
3. Il `lancelot` condiviso UAT è sulla stessa rete: hostname bare `lancelot`
   risolve al CONDIVISO — la lane usa sempre `lancelot-iam` esplicito.
4. Attestation validation latency misurata nella catena reale: /auth/me
   attraverso edge (introspezione live + minting + validazione + comporre)
   ~94ms end-to-end nella lane.

**Correzioni oneste ledgered:**
- Spec leg-2: pin inventato sulla shape di /auth/me (`user.username`) —
  la shape reale è `{success, profile, is_admin, ...}` (auth-session.router.ts:125).
  Corretto sul contratto reale: `profile.idp_username` + `profile.uuid`.
- Prima stesura access-rules: catch-all sovrapposto = 500 misurato — il
  design ordering-assumptions è morto alla prima misura, rifatto sul fatto
  di piattaforma.
- Health-check dello setup script era troppo lasco (dichiarava healthy su
  evidenza inconcludente) — la spec ha colto la vacuità, non il contrario.

**Evidenza green (questa sessione):**
- edge-frontier.spec 7/7 — timing reali: login-through-edge 567ms, me 94ms,
  revoca 543ms; legs inertness 3/4 misurano R-IAM-1 (cookie+bearer diretti
  401), leg 5 revoca visibile alla richiesta successiva (R-IAM-10).
- Regressioni ripuntate attraverso l'edge (env-only, zero modifiche codice):
  E2.1 3/3, E2.2 2/2 (richiede SPEC_KRATOS_PUBLIC harness-env, censito),
  E2.3 3/3. Il contratto end-user delle fette E2 sopravvive identico nella
  topologia di frontiera reale.
- Prova del 9 raw-HTTP: login→sessione→inertezza diretta→refresh ruotato→
  sessione ruotata→logout-kills-next-request→password errata uniforme —
  tutte le gambe verdi.

**Nota di ciclo-vita onesta:** le regole probe-shaped (echo, /probe
/browser) sono state SOSTITUITE — la campagna sonda è chiusa e ledgerata,
lo stesso container è diventato l'edge della lane. Le spec sonda
frontier/browser-edge sono artefatti storici non più eseguibili sulle
regole correnti.

**Resta per E3.2 (completezza contrattuale):** machine-bearer jwt
authenticator nel catch-all (classe machine + superficie MCP), verifica
copertura integrale della tabella pubblica route-per-route, negative-path
completa (token scaduto, aud macchina, firma attestazione aliena),
api-key passthrough se presente sulla superficie lancelot. E3.3: ritiro
dev-introspection + fissare per iscritto la coesistenza modi in migrazione.

## INCIDENTE TOPOLOGIA E3 — ricostruzione forense, misura decisiva, correzione dottrinale (2026-12-29, sera)

> Sezione vincolante. Scritta dopo lo STOP utente sull'implementazione E3.1.
> Ogni affermazione porta ricevuta o la dicitura "non censito". Le sezioni
> storiche contraddittorie NON vengono riscritte (regola fossilizzazione) —
> portano il marker SUPERSEDED che punta qui.

### 1. Anatomia dell'errore (R8 — stessa prominenza dei successi)

1. E3.1 ha dispiegato oathkeeper come REVERSE PROXY DAVANTI a Lancelot:
   browser/spec → `oathkeeper:4455` → `lancelot-iam:3001`. Le spec si
   collegano all'edge per il login e per ogni richiesta. Commit interessati:
   us-v3 `c2f3d64`, workspace `9afa7c4` (pushati).
2. Il dispiegamento ha anche RIPROPRIATO il container `oathkeeper` della
   sonda: le regole echo/probe sono state sostituite dalle regole
   "produzione-shaped" — le spec sonda frontier/browser-edge non sono più
   eseguibili (ledgered nel close E3.1 come nota, mai come problema).
3. L'errore di metodo a monte: il record scritto era contraddittorio e io
   ho implementato la lettura proxy-davanti SENZA fermarmi sulla
   contraddizione (violazione R9 — anomalia doc-vs-doc non fermata):
   - `iam-edge-lancelot-contract.md` header: "DRAFT on measured facts —
     authoring per residuo 1" — mai ratificato nella forma topologica.
   - `:1516` del piano: "il piano brute-force resta in Lancelot davanti a
     tutto — non si muove nulla" — incompatibile con un componente
     estraneo davanti a Lancelot nel browser-path.
   - R-IAM-9.1: "FE talks ONLY to Lancelot" — io l'ho letto come "contratto
     logico", l'utente lo intende fisico: il frontend resta COLLEGATO a
     Lancelot.
4. Errore collaterale grave: ho dichiarato in chat che "edge-writer non
   esiste" dopo una grep sui soli materiali iam-lane — il container
   `edge-writer` (prime-infra, compose-managed, volume condiviso
   `prime-infra_edge-routes` con il Traefik `edge`) era acceso sotto i
   miei occhi. Violazione R4 — negazione su perimetro parziale non
   dichiarato. La verifica corretta (`docker ps`/`inspect`) costava dieci
   secondi.
5. Causa radice dichiarata dall'utente e confermata dal record: le
   discussioni di design in chat non sono mai state ledgered nel piano
   turno-per-turno (violazione workflow). Il piano è rimasto fermo alle
   scritture dell'era open-question (26-27/12) e l'implementazione ha
   seguito quelle.

### 2. Verdetto forense — cosa il record scritto diceva davvero

Onestà integrale, senza aggiustamenti narrativi:

- Il record scritto descrive CONSISTENTEMENTE la forma proxy-davanti:
  "Shape of the target" (:1349: `client → Oathkeeper → Lancelot → bricks`),
  R-IAM-2 (:77-89: "exactly ONE authentication terminator in the request
  path IN FRONT OF Lancelot"), TIC-closure audit (:1488: "terminator unico
  davanti a Lancelot"), residuo-2 browser-at-edge misurato attraverso il
  proxy (:1615), il contratto edge intero.
- Il record scritto NON contiene alcuna traccia della forma
  oathkeeper-dietro-Lancelot: grep integrale "dietro/behind" sul piano —
  zero occorrenze applicabili (perimetro dichiarato: iam-ory-replaces-casdoor.md
  + iam-edge-lancelot-contract.md, tutte le 3352 righe).
- CONSEGUENZA ONESTA: se la forma corretta fu discussa e decisa in chat,
  la prova è andata perduta per il mancato ledgering — e questa è la
  violazione workflow che l'utente imputa, confermata dal record stesso.
  Irrilevante ai fini operativi: **la posizione dell'utente di oggi è la
  decisione vincolante, punto.** Il resto è storia.

### 3. La dottrina vincolante — posizione utente 2026-12-29 (verbatim dalla sessione)

1. "il front-end non deve parlare con Oathkeeper. Abbiamo definito che il
   front-end deve rimanere collegato a Lancelot."
2. "Oathkeeper deve stare dietro a Lancelot, non solo per il rate limiting."
3. "Lancelot non ha più una proprietà di verifica, non ha più logiche di
   verifica di nessun tipo e rimanda tutto quanto all'Oathkeeper, che di
   suo sa che deve chiamare Kratos o Hydra o Polis e fare quello che deve
   fare."
4. Il rate limiting resta in Lancelot, davanti a tutto (:1516 — mai
   contraddetto, sempre ratificato).

### 4. MISURA DECISIVA — la forma esiste, è nativa, è viva adesso (2026-12-29, probe live in-network)

Oathkeeper v26.2.0 espone NATIVAMENTE due modalità nello stesso processo
(research inventory :1319: "Reverse proxy mode or Access Control Decision
API"). Il container lane gira `serve` con ENTRAMBE: proxy :4455 e api :4456
già configurate e pubbliche (oathkeeper.yml `serve.api.port: 4456`).

Misure eseguite in-network questa sessione, fixture effimera creata e
distrutta (kratos identity + user_profiles row, cleanup completo):

| misura | risultato |
|---|---|
| `GET /decisions/api/v1/health` (rotta pubblica) senza credenziali | **200** — la tabella pubblica vale anche in decision mode |
| `GET /decisions/api/v1/auth/me` senza cookie | **401** |
| stessa con `pb_at=garbage` | **401** |
| stessa con cookie `pb_at` valido (login reale orchestrato da lancelot-iam) | **200 + header `authorization: Bearer <RS256 JWT>`** — l'attestazione firmata arriva NELLA RISPOSTA, claims completi: `sub` = kratos identity id, `iss`, `acr`/`amr` (`aal1`/`[password]`), exp/iat/nbf/jti |

Fatto di piattaforma nuovo: in decision mode il mutator `id_token` NON
inietta nella request inoltrata (non c'è inoltro — niente proxy) ma
MATERIALIZZA l'attestazione negli header della risposta di decisione.
Il chiamante riceve verdict + attestazione in una sola chiamata.
La pipeline di autenticazione in decision mode è introspezione hydra LIVE
per chiamata — la stessa catena misurata nel proxy: nessuna cache, revoca
istantanea per costruzione.

### 5. La topologia corretta — fissata per iscritto

```
SUPPLIED deployment (nessun edge capace del cliente):

browser/FE ──solo e sempre──> edge dumb (Traefik: TLS + instradamento, zero identita')
                             └─> LANCELOT — unico endpoint applicativo
                                  1. rate limiting keyed — PRIMO, davanti a tutto
                                  2. per le rotte autenticate: chiama internamente
                                     oathkeeper:4456/decisions<path> inoltrando
                                     la credenziale grezza (cookie/header)
                                  3. oathkeeper: introspezione live hydra →
                                     verdict + attestazione RS256 nella risposta
                                  4. Lancelot valida l'attestazione OFFLINE
                                     (RS256, chiave pubblica in config rows) —
                                     MAI token utente, MAI introspezione propria
                                  5. composizione downstream invariata
                                     (resolveInternalUuid, ruoli locali, permessi)
                             └─> bricks — GATEWAY-RESOLVED invariato

kratos/hydra/polis: MAI esposti al browser-path — server-to-server in-network
(chiamati da Lancelot per l'orchestrazione login E2, da oathkeeper per la
verifica). Traefik: instradamento/TLS, zero logica identita'.
```

- **Lancelot non valida mai credenziali utente**: la verifica e' delegata a
  oathkeeper-as-a-service. La sola crittografia che Lancelot esegue e' la
  validazione offline dell'attestazione RS256 — prova che il verdict viene
  dal terminatore genuino, cheap, zero network (R-IAM-1 preservato in forma
  uniforme: in OGNI deployment Lancelot valida solo attestazioni).
- **ENTERPRISE BYO-edge**: il gateway del cliente sta davanti per scelta
  della sua infrastruttura e INIETTA l'attestazione nella request (forma
  in-front). Lancelot esegue la STESSA validazione offline — una sola
  machinery, due transport: iniettata (BYO) o da chiamata interna (supplied).
  La selezione e' config, mai codice.
- **La revoca resta istantanea**: ogni richiesta autenticata costa una
  introspezione hydra live dentro la chiamata decision — identica postura
  R-IAM-10, misurata p50 5.3ms hydra-side.
- **Il rate limiting e' davanti a tutto per costruzione**: il costo della
  verifica si paga DOPO il rate limiter, mai prima.

### 6. Conseguenze sul lavoro esistente — inventario onesto

SOPRAVVIVE INTATTO:
- E2 intero (login/MFA/refresh/logout orchestrati server-side in Lancelot)
  — e' esattamente il lavoro che la topologia vera richiede: Lancelot e'
  l'entry point e la sessione e' sua. Zero righe da cambiare.
- `edge-config.ts` + `verifyEdgeAttestation` (la validazione offline RS256
  dell'attestazione) — la machinery resta identica, cambia solo il punto
  di innesto: non piu' bearer-iniettato nella request ma risposta della
  chiamata decision interna.
- La composizione downstream E2/E3 (`composeOryAuthUser`) — invariata.
- Le misure di piattaforma (introspection cost, revocation propagation,
  exactly-one-rule, decision-api behavior) — conoscenza permanente.
- Il contratto edge per la parte VALIDATION (claims, RS256, standard OIDC)
  — resta; la parte TRANSPORT (proxy davanti, mutator che inietta) muore.

MUORE / DA RIFARE:
- Il deployment proxy-davanti della lane: upstream rules, spec ripuntate
  sull'edge :4455, la postura authenticated-by-default-del-proxy — il
  browser-path torna diretto a lancelot-iam.
- La spec edge-frontier nella forma corrente — va riscritta sulla topologia
  decision: browser→lancelot diretto, enforcement R-IAM-1 verificato sul
  nuovo innesto.
- Le sezioni contraddittorie del record (R-IAM-2 tabella supplied-case,
  Shape-of-the-target, contratto edge parte trasporto) — marker SUPERSEDED
  con puntatore qui, storia mai riscritta.

### 7. Domanda tecnica dell'utente — risposta verificata

"Lancelot puo' parlare direttamente con kratos come faceva con Casdoor e
gestirsi la verifica JWT/JWKS?" — **tecnicamente si'** (il path interim E2
lo dimostra funzionante: introspezione in lancelot, catena verde), **ma
non si fa cosi'**: metterebbe logica di verifica delle credenziali utente
DENTRO Lancelot — esattamente cio' che la dottrina vieta (punto 3 della
posizione utente). La forma corretta e' la decision-api misurata in sezione 4:
la verifica vive in oathkeeper, Lancelot non la possiede. Il path
introspezione-in-lancelot resta dev-interim marcato e muore quando la
forma decision e' costruita.

### 8. Prossimo passo (slicing remediation — ogni fetta wrapper completa)

- **R1 — remediation lane**: smontare il proxy-path (spec ripuntate su
  connessione diretta a lancelot-iam), implementare la chiamata decision
  nel middleware (dopo rate limiting, prima della composizione),
  attestazione validata offline dalla risposta. Spec RED→GREEN end-to-end:
  login→sessione→revoca-istantanea→negativi, inerzia credenziali dirette.
- **R2 — ledgering contratto**: riscrivere iam-edge-lancelot-contract.md
  nella forma decision+BYO (o nuovo documento con marker sul vecchio).
- **R3 — macchina/MCP plane**: la classe machine-bearer attraversa la
  stessa porta (Lancelot), verifica jwt offline in oathkeeper via decision —
  uniformita' di forma, nessuna eccezione.
- Fuori scope lane: come il Traefik `edge` di prime-infra si compone con
  questa topologia (TLS/instradamento verso lancelot) — coordinamento
  scritto con la lane proprietaria, mai interferenza.

## R1 — REMEDIATION TOPOLOGIA ESEGUITA: la frontiera dietro Lancelot è viva e misurata (2026-12-29, sera tarda)

> Wrapper governato completo: receipts → misure → spec RED → implementazione
> → spec GREEN in sessione → prova del 9 → questo ledger. La topologia
> vincolante della sezione incidente §5 è ora DEPLOYED nella lane, non solo
> scritta.

### Misure di piattaforma nuove (in-network, questa sessione)

- il matching decision è method-sensitive: POST /api/v1/auth/login → 200
  pubblico, GET stessa rotta → 404 nessuna-regola (la tabella pubblica è
  method-specific e il lookahead esclude il path per OGNI metodo —
  fail-closed by construction, mai un pass accidentale)
- root `/` → 401 catch-all: authenticated-by-default confermato in decision
- latenza decision warm 3-14ms sul fast-path 401
- **token_from ammette UNA sola locazione** (doc ory verbatim: "One and only
  one location (header, query, or cookie) must be specified") — la catena
  cookie+bearer richiede due authenticator per-regola
- **per-rule config fa MERGE con la config globale** — misurato nel modo
  peggiore: un token_from globale cookie avvelena la entry header della
  catena in una oneOf schema violation → 500 di piattaforma su ogni
  richiesta non-cookie. Riparato rimuovendo token_from dal globale: le
  locazioni vivono SOLO nella catena per-regola. Il setup script ora
  impone l'assenza del token_from globale per costruzione (refuse-to-deploy)
- chain semantics doc-verified: il primo authenticator che sa GESTIRE le
  credenziali presenti vince e ferma la catena — garbage cookie fallisce
  chiuso, mai fall-through al bearer

### Implementazione (config-gated, selezione mai codice)

- `edge-config.ts`: nuova row `edge_decision_url` — presente = topologia
  SUPPLIED (verifica delegata dietro Lancelot); assente con edge rows =
  ENTERPRISE BYO-edge (attestazione iniettata); half-config throw invariato
- `auth.middleware.ts`: `verifyOryDecision` — inoltra metodo+path+credenziali
  grezze a `/decisions<path>`, riceve verdict+attestazione nell'header
  authorization della risposta, valida offline via `validateAttestationToken`
  (machinery condivisa con la forma injected — una validazione, due transport).
  Fail-closed: decision irraggiungibile/5xx = 503 onesto; verdict 200 senza
  attestazione = misconfiguration loud; 401/403 = unauthorized pulito
- `edge-lane-setup.mjs`: row edge_decision_url + catena a due authenticator
  + invariante token_from-globale-assente + restart lancelot-iam (la cache
  config 5min non si invalida via psql — restart è la primitiva onesta)
- la spec `edge-frontier.spec.ts` riscritta integralmente: connessione SOLO
  a lancelot-iam — la porta proxy di oathkeeper mai toccata per costruzione

### RED genuino misurato (pre-attivazione, modo injected ancora attivo)

3/7 falliti esattamente sulle gambe che codificano il comportamento mancante
(leg 2 sessione diretta, leg 3 bearer, leg 6 revoca-end-to-end) — login reale
1458ms, timing genuini. Le gambe negative passavano già (corrette in ogni
topologia).

### GREEN in sessione — spec 7/7, timing reali

login diretto 522ms — sessione via decision 52ms — bearer machine 45ms —
garbage 18ms — revoca end-to-end 492ms. Regressioni E2 ripuntate dirette
(SPEC_BASE_URL=http://lancelot-iam:3001, mai l'edge): login-ory-chain 3/3,
login-ory-mfa-stepup 2/2, login-ory-refresh-logout 3/3.

### PROVA DEL 9 — 9/9 in HTTP crudo fuori dal harness

login diretto 853ms → sessione 176ms → bearer machine → refresh ruotato →
sessione post-refresh viva → logout con revoca istantanea (after: 401) →
password errata uniforme 401 → no-credential 401 → discovery pubblica 200.

### Stato finale della topologia lane — misurato, non narrato

```
browser/test ──solo──> lancelot-iam:3001
                          rate limiting primo (invariato, mai toccato)
                          └─> oathkeeper:4456/decisions<path> (server-to-server)
                               └─> hydra introspection LIVE per request
                          validazione offline attestazione RS256
                          composizione downstream invariata
```

La porta proxy 4455 di oathkeeper esiste ancora nel container ma NULLA nel
browser-path la usa — il piano-sonda echo/browser resta morto come ledgered.
E2 intatto per costruzione: zero righe cambiate nell'orchestrazione.

## INTEGRATE DEVELOP — eseguito su direttiva utente (2026-12-29, notte)

Direttiva verbatim: "integrat develop - gitflow - dottrina - workflow — subito".
Esecuzione col comando governato `bun tools/gitflow.ts integrate feature/iam-lane`
(semantica letta da tools/gitflow.ts:295-370 prima di operare — fetch, refuse
dirty, merge --no-ff di origin/develop nella feature, push).

### Risultato misurato

- **primebrick-us-v3**: merge `f0defce` — 218 file, +65315/−750 da develop
  (include security-lane 523bd02, p11-ratelimit-i18n, py-boilerplate wave).
  Merge pulito, zero conflitti. Pushato.
- **primebrick-workspace**: merge pulito, zero conflitti. Pushato.
- **sibling repos (sdk/dal/core/decimal)**: detached HEAD al consumo librerie,
  nessun branch di lane — nulla da integrare per costruzione. Il typecheck
  post-merge verde prova la costellazione coerente.

### Verifica post-merge (dottrina: mai dichiarare verde a scatola chiusa)

- typecheck lancelot in-container: exit 0 reale
- spec edge-frontier 7/7 GREEN sul codice unificato — la verticale R1 regge
  il merge
- dev-watch restartato autonomamente sul merge, servizio su

### Anomalia misurata e NON riparata (territorio altrui — lane isolation)

- `check:standards` lancelot: 60 violazioni — breakdown misurato:
  58 [ext-json] (debito piattaforma preesistente in lancelot, campagna
  ledgered in audit-extjson-external-boundaries.md — NON causato dal merge)
  + 2 [raw-query/raw-sql] in modules/auth/config-version.ts:35-36 — il file
  security-lane già ledgered in DECISIONS come territorio security-lane
  (merge 523bd02). Il prebuild lancelot morirebbe su queste — ininfluente
  per il dev-loop lane (dev-watch non gate-a su standards) ma bloccante per
  la chiusura futura: la riparazione resta security-lane, mai mia.

## R2 CHIUSO — contratto edge riscritto nella forma decision+BYO (2026-12-29 notte)

`iam-edge-lancelot-contract.md` riscritto integralmente in place (la forma
proxy-in-front vive nella git history — mai riscritta): due trasporti (decision
supplied / injected enterprise-BYO) una sola machina di validazione offline;
tutti i fatti di piattaforma misurati il 29/12 incorporati (decision-api nativa,
mutator materializza in response, token_from one-location, merge globale veleno,
catch-all fail-closed). Le parti validation probe-era (claims table, assurance
pipe, public route table) sono state portate nel documento vivo con le correzioni
di censimento intatte. La tabella traffico-classi corregge onestamente la forma
machine-bearer: oggi introspezione uniforme (corretta ma più costosa), upgrade
offline-jwt-authenticator è R3 per config. La classe api-key è chiarita come
proprietà di wiring lancelot (mai attraversa il decision pipeline — kay valida
in-service, ricevuta router.ts:68). Aperto: R3 — machine-plane completion,
inclusa la questione design composizione identità machine (nessuna user_profile)
che R3 DEVE sciogliere dal censimento MCP, mai inventare.

## R3 CENSIMENTO + MISURA LIVE — il piano macchina ha un fork di design irrisolto (2026-12-29 notte)

Censimento chiuso con ricevute prima della misura:
- `oauth-public.routes.ts:254-337` — il facade MCP /mcp/oauth/token e'
  ANCORA cablato su Casdoor (`/api/login/oauth/access_token`), supporta
  solo authorization_code+refresh_token: superficie di migrazione aperta
  che eccede R3 (piano migrazione E-successivi, non remediation topologia)
- `user.service.ts:496-570` resolveInternalUuid — JIT provisioning:
  subject sconosciuto = INSERT user_profiles self-attributed
- probe-era misure (piano :313-330): jwt authenticator offline provato
  12/12; audience NON auto-bound per client_credentials (aud=[] misurato)
- audience enforcement: ZERO occorrenze in auth.middleware/mcp-server/
  token-verifier — R-IAM-7 ratificato ma MAI implementato

MISURA LIVE decisiva (fixture hydra probe-machine-*, creata e distrutta,
riga garbage ripulita — DELETE 1 verificato):
- token client_credentials vero (sub=client_id, aud=[], iss hydra) presentato
  a GET /api/v1/auth/me → **200 OK** — la pipeline decision+attestazione lo
  valida correttamente (e' un token hydra attivo)
- MA: la composizione a valle ha JIT-provisionato un user_profile spazzatura
  (email null, display_name null, created_by self) — la macchina e' diventata
  una "persona" nella tabella utenti. Misurato, non supposto.

IL FORK (domanda all'utente con ricevute, irrisolvibile dai doc):
cosa deve succedere quando un client_credentials puro (nessun umano dietro)
chiama la superficie API? Il piano MCP reale e' user-delegated (authorization
code flow — il subject e' sempre una persona, la composizione funziona gia').
Il client_credentials puro non esiste nel codebase (census :1295) e non ha
consumatori oggi. Opzioni: (a) reject — macchine pure fuori finche' non
esiste il modello; (b) principal macchina di prima classe (entita dedicata);
(c) scope-based access senza composizione utente. La risposta e' prodotto,
mai indovinabile — R3 resta IN PIEDI in attesa della ratifica, la negative
path (expired/alien-signature/alien-audience) resta implementabile a
prescindere perche' muore al decision layer prima della composizione.

## INSEGNAMENTO UTENTE — la tabella credenziali ESISTE GIA' ed e' la gemella di user_profiles per le macchine (2026-12-29 notte, direzione in discussione — mai trattare come ratifica finale)

Verbatim concettuale utente: le credenziali machine-to-machine esistono gia'
(tabella api_keys con tutta la machinery); lo scopo originale era consentire a
qualunque client esterno di connettersi alle API PrimeBrick, e la stessa cosa
vale per MCP perche' il machine-to-machine e' esattamente questo. Il created_by
dell'audit NON e' necessariamente un utente vero: talvolta pseudonimo, talvolta
utente morto di test, talvolta uuidv7, talvolta UNA MACCHINA — i brick si
autofirmano nelle catene spontanee (job) salvo giro as-system. Direzione: prima
capire cosa farne delle credenziali odierne (macchina vecchia, forse da
riportare in hydra, forse da tenere per scopi non coperti da hydra — NON
DECISO); la parte segreta (hash/secret) magari esce perche' la detiene hydra;
la TABELLA RESTA (eventualmente rinominata) perche' diventa LA TABELLA DEGLI
UTENTI PER LE MACCHINE — gemella di user_profiles, 1:1 con la machine, una
sola credential per machine (rigeneri se serve, mai due), il display name
della machine interlaccia in UI/audit al posto di quello utente.

CENSIMENTO verifica-delle-affermazioni (ricevute):
- `lancelot/src/modules/auth/api_key_entity.ts:1-58` — public.api_keys: uuid,
  key_hash (SHA-256 solo selettore, MAI la chiave), key_prefix, name,
  description, permissions jsonb RBAC, is_system, is_active, expires_at;
  auditable, no soft-delete (revoca = is_active=false o hard delete)
- `primebrick-v3-sdk/src/auth/verify-api-key.ts:1-70` — verifyApiKey:
  header `ApiKey <key>` o `Bearer pbk_…`, hash lookup via port, AuthUser con
  i permissions della chiave; is_system → id "system" bypass RBAC
- `lancelot/src/controllers/nats-sub/internal-request-routes.ts:21` —
  subject `auth.apikey.byHash` mesh-wide + CachingApiKeyPort (redis be:api_keys)
- entity registrata in registry.ts (superficie CRUD admin esistente)
- consumatore misurato oggi: kay webhooks (auth: api_key, prima parete)
- DB lane: ZERO righe in api_keys (misurato)

## CENSIMENTO genesi api_keys — la risposta alla domanda utente "perche' esiste la forma 1" (2026-12-29 notte)

Domanda utente verbatim: credevo fosse tutto forma 2 OAuth, perche' esiste la
forma 1 statica? C'e' qualcosa che la rende necessaria? Altrimenti e' solo piu'
grezza e va buttata. (E nota utente: esiste gia' l'OAuth consent screen per
MCP user-delegation.)

Ricevute censite:
- nascita: pre-usv3 (copia verbatim 2026-12-20 in 97aedef — genesi in be-v3,
  archiviato, non indagata oltre perche' i consumatori vivi bastano)
- consumatori verifyApiKey in TUTTO us-v3 (perimetro dichiarato): DUE soli —
  kay/src/controllers/http/router.ts (parete ingress) e
  herald/src/controllers/nats-sub/webhook-subscriber.ts (rivalidazione +
  enforcement RBAC HERALD_LOG_CREATE_SINGLE sul consumer NATS)
- la catena completa e' UNA sola: provider esterno → POST kay
  /webhook/{service}/{intent} con chiave statica → precheck → JetStream
  (auth material forwardato negli header NATS) → il brick target rivalida
  la stessa chiave E enforcea il permesso RBAC della chiave
- provider realmente integrato oggi: UNO — Brevo (eventi mail: delivered/
  bounced ecc., herald/src/services/webhook-service.ts:41)
- righe api_keys nel DB condiviso (postgres container, serve lane+UAT):
  ZERO misurato — la superficie e' costruita ma mai popolata
- zero documentazione dev-guide sulle api keys (perimetro: us-v3/docs)

VERDETTO analitico ledgered: la forma 1 NON e' mai nata come sistema
credenziali machine-to-machine per le API (il commento entity aspirazionale
"machine-to-machine" non ha consumatori reali in quel piano). E' nata per il
piano INBOUND WEBHOOK — emettitori SaaS terzi configuration-only che non
possono mai fare la danza OAuth. Le due questioni "buttare la forma 1" sono
DIVERSE: (a) per client API machine-to-machine programmabili → forma 2 copre
tutto, forma 1 duplicato grezzo — il giudizio utente e' corretto; (b) per il
piano webhook SaaS → una forma statica e' inevitabile per natura del chiamante,
ma e' un problema DIVERSO (autenticazione eventi in ingresso; industry
standard HMAC-signature per-provider) che non appartiene alla tabella
identita' macchine. Se Brevo possa emettere Authorization custom: non
censito — da verificare prima di qualunque riprogettazione del piano webhook.

## VERIFICA provider webhook + DOMANDA DESIGN utente: una tabella macchine o due mondi separati? (2026-12-29 notte)

Verifiche doc ufficiali sulle affermazioni utente:
- Stripe (docs.stripe.com/webhooks): NESSUN custom header possibile — il
  meccanismo e' FIRMA HMAC per-payload: header Stripe-Signature, segreto
  endpoint `whsec_…` GENERATO DA STRIPE alla creazione endpoint, verifica =
  raw body + signature + secret. Rolling secret con finestra di overlap
  fino a 7gg (piu' segreti attivi insieme — raffinamento onesto: anche
  l'industry ammette overlap in rotazione, la mia affermazione precedente
  "finestra di discontinuita' sempre" era troppo assoluta). IP allowlist
  come secondo layer raccomandato.
- Brevo (developers.brevo.com/docs/secured-webhooks — VERIFICATO il claim
  utente): supporta basic (user:pass in URL), BEARER token definito da noi
  (`auth:{type:"bearer",token}`), e CUSTOM HEADERS ARBITRARI — noi dettiamo
  la credenziale, loro la presentano. Bonus misurato: la stessa API Brevo
  accetta ora OAuth client_credentials — anche i provider adottano forma 2.

QUADRO INDUSTRY verificato: due sapori di verifica, stessa radice —
(a) sender configurabile → chiave statica che NOI emettiamo e loro
presentano (compare-hash); (b) sender piattaforma-fissa (Stripe) → firma
HMAC per-payload con segreto condiviso (compute-HMAC — richiede il segreto
in chiaro a rest, encrypted: hash-only NON basta perche' la verifica e'
computazione non confronto — il KMS esiste per questo).

DOMANDA utente: cumulare webhook-machine e api-machine in UNA tabella o
tenere separati? Analisi ledgered:
- il principale e' LO STESSO concetto: sistema esterno registrato, named,
  permissioned, auditable, 1:1 con la machine — la direzione non differisce
  (entrambi chiamano DENTRO), differisce solo la superficie di accesso
- forma unificata proposta: UNA tabella machine (gemella user_profiles),
  credential-type come attributo — oauth_client (segreto in hydra) /
  static_key (hash nostro) — una attiva per tipo per machine; la stessa
  integrazione (es. Odoo che chiama API E manda eventi) e' UNA macchina
- REGOLA DI SICUREZZA cardine: la chiave statica e' credenziale DEBOLE
  (viaggia verbatim, mai scade) → onorata SOLO all'ingresso webhook (kay),
  MAI al frontier middleware — surface-binding nel verification layer,
  non nella tabella. Il token hydra e' la credenziale forte del frontier.
- permessi unificati sulla riga (stessa grammatica RBAC degli utenti):
  e' gia' il modello misurato oggi (HERALD_LOG_CREATE_SINGLE sulla chiave)
- HMAC Stripe-class: adapter futuro quando la prima integrazione
  piattaforma-fissa arriva — oggi zero consumatori, non si costruisce
- MCP user-delegated: il principal e' l'UTENTE (sub=user) — la tabella
  macchine non c'entra; MCP machine-pure = lo stesso client_credentials

---

# TIC — R3 PIANO MACCHINA: identita' machine unificata (2026-12-29 notte)

Fase TIC richiesta dall'utente: approfondimento, scope dentro/fuori, domande.
Fatti empirici soltanto; web limitato agli ultimi 6 mesi.

## CENSUS-CLOSURE — fonti lette integralmente

Codice (perimetro: lane iam, us-v3 + sdk):
- lancelot/src/modules/auth/auth.middleware.ts:1-399 — lettura integrale
- lancelot/src/modules/auth/services/user.service.ts:470-560 — JIT provisioning
- primebrick-v3-sdk/src/auth/verify-api-key.ts:1-107 — lettura integrale
- primebrick-v3-sdk/src/auth/api-key-hash.ts:1-45 — lettura integrale
- lancelot/src/modules/auth/api_key_entity.ts:1-65 — lettura integrale
- kay/src/controllers/http/router.ts:40-110 — webhook ingress
- herald/src/controllers/nats-sub/webhook-subscriber.ts:1-110 — lettura integrale
- lancelot/src/controllers/http/mcp/oauth-public.routes.ts:255-306 — casdoor coupling
- lancelot/src/domain/entities/registry.ts:20,37 — registrazione entity
- primebrick-v3-sdk/src/http/rpc-router.ts:58,499,602,763 — dispatch auth api_key

Misure live (container):
- information_schema: created_by/updated_by = TEXT in public/blaise/herald
  (15+ tabelle misurate) — attore polimorfo e' fisico, non convenzione
- hydra client model live: metadata {} libero, audience[] per-client,
  client_secret_expires_at, scope, owner, grant_types per-client
- hydra ttl: access_token 1h, refresh 24h (hydra.yml)
- private_key_jwt SUPPORTATO misurato: create client senza jwks ->
  invalid_client_metadata esplicito (jwks/jwks_uri obbligatori)
- generateApiKey() LANCIA "not implemented yet" per costruzione
  (api-key-hash.ts:40-43) — la generazione chiavi non e' mai esistita

Web (vincolo ultimi 6 mesi rispettato):
- SEP-1046 FINAL (2025-07-23): OAuth client credentials flow entrato nella
  spec MCP per machine-to-machine; RFC 7523 JWT assertions RACCOMANDATO,
  client secrets ammessi — modelcontextprotocol.io/seps/1046
- MCP spec 2025-11-25 (corrente): RFC 8707 resource indicators MUST per
  client; audience validation MUST per server; estensione client-credentials:
  client PRE-REGISTRATI out-of-band, Dynamic Client Registration NON usata
  in quel flusso — modelcontextprotocol.io/specification/2025-11-25
- industry workload-identity (2026): SPIFFE/SPIRE dentro il mesh, OAuth
  client credentials ai confini di trust; tabella leak: chiave statica
  rubata = valida ovunque finche' non ruotata, audit dice solo "una chiave
  e' stata usata"; client_credentials dice QUALE client ha chiamato

censimento completo: si

## FATTI CHE IL DESIGN DEVE ASSORBERE

1. La composizione middleware (composeOryAuthUser auth.middleware.ts:132) e'
   UNICA per tutti i percorsi ory e NON distingue classi di subject: qualunque
   sub sconosciuto viene JIT-provisionato in user_profiles
   (user.service.ts:~540 "4. Not found → just-in-time provisioning") — il
   fantasma macchina misurato e' questo meccanismo, non un bug isolato.
2. Il frontier NON accetta chiavi statiche oggi: nessun percorso del
   middleware legge ApiKey/pbk_ (lettura integrale); l'UNICA rotta
   auth:"api_key" di tutto us-v3 e' il webhook ingress di kay
   (router.ts:68) — surface-binding de facto, mai scritto come legge.
3. L'attore macchina oggi e' la STRINGA `apikey:<uuid>`
   (verify-api-key.ts:79); system-class: id "system" + permessi `*`.
   Le colonne audit created_by/updated_by sono TEXT ovunque — il
   polimorfismo attore (utente/macchina/system/pseudonimo) e' gia' fisico.
4. La tabella api_keys e' uno scheletro ereditato: zero righe, generazione
   mai implementata (throw), nessuna UI dedicata; entity registrata in
   registry.ts:37 → la superficie CRUD generica esiste per costruzione.
5. Hydra e' gia' attrezzata: metadata libero (binding riga↔client),
   audience per-client, secret-expiry per-client, private_key_jwt —
   niente da costruire lato idp per la classe macchina.
6. La direzione MCP industry e' esattamente il modello utente: client
   pre-registrati da un admin (MAI auto-registrazione dinamica per M2M),
   client_credentials con preferenza per credenziali asimmetriche.
7. Il facade MCP token endpoint e' ancora cablato su casdoor
   (oauth-public.routes.ts:261,294-306) — superficie di migrazione separata.

## SCOPE — dentro / fuori

DENTRO R3:
- D1. Modello identita' macchina unificato: UNA tabella (evoluzione/rinomina
  di api_keys) gemella di user_profiles; riga = la macchina; credenziale =
  attributo tipato (oauth_client hydra | static_key); permessi RBAC sulla
  riga; is_system mantenuto; auditata.
- D2. Discriminazione classi di subject nella composizione: sub utente →
  user_profiles come oggi; sub macchina (client_id hydra) → lookup tabella
  macchine MAI JIT — macchina non registrata = rigetto fail-closed; il
  fantasma diventa impossibile per costruzione.
- D3. Binding registrazione macchina ↔ client hydra (client_id sulla riga,
  metadata hydra di rimando); creazione macchina = AZIONE orchestrata
  (riga + client hydra + materiale segreto) mai semplice INSERT CRUD.
- D4. Audience enforcement R-IAM-7 (ratificato 2026-12-26, mai
  implementato): il token deve essere emesso per la risorsa che lo consuma —
  anche la spec MCP 2025-11-25 lo esige. Dentro perche' il piano macchina
  senza audience e' scorretto per costruzione.
- D5. Legge di surface-binding scritta e enforced: la chiave statica e'
  credenziale debole onorata SOLO al webhook ingress; mai al frontier.
- D6. Negative-path frontier macchina: token scaduto, firma forgiata,
  audience aliena, macchina revocata — spec dedicata.
- D7. Generazione segreti: implementare il mint (oggi throw) sia per
  static_key sia per il flusso di provisioning client hydra.

FUORI R3 (registrato, non perso):
- F1. Migrazione facade MCP off casdoor (F superficie grande: include i
  flussi user-delegated, consent, DCR — piano a parte dopo R3).
- F2. Adapter HMAC piattaforma-fissa (Stripe-class): zero consumatori oggi;
  la tabella non lo preclude (credential_type estendibile).
- F3. SPIFFE/workload-identity in-mesh: futuro, mai un consumatore oggi.
- F4. UI admin dedicata alle macchine: la CRUD generica basta in R3;
  una UX dedicata (wizard, mostra-segreto-una-volta) e' superficie FE
  successiva.
- F5. Riparazione debito security-lane config-version raw-sql: territorio
  altrui, gia' segnalato cross-lane.

## DOMANDE APERTE → utente (ricevute inline nel testo chat)

Q1 forma attore audit · Q2 rinomina tabella e nome · Q3 scope facade MCP

---

# DESIGN R3 DEFINITIVO — machine_profiles (post-ratifiche utente 2026-12-29)

Ratifiche incorporate: attore namespaced `machine:<uuid>` (Q1-B), tabella
`machine_profiles` (Q2), facade MCP nel suo piano seedato (Q3 — vedi
ai-plans/iam-mcp-facade-migration.md). Indice DECISIONS.md aggiornato.

## 1. La tabella machine_profiles (rinomina+evoluzione di api_keys)

`public.machine_profiles` — la gemella di user_profiles: la riga E' la
macchina. Colonne:
- uuid (key, uuidv7) · name (display per interlaccio audit) · description
- **credenziali come attributi tipati, 1:1 per tipo per macchina**:
  - `hydra_client_id` text unique nullable — binding 1:1 col client hydra
    (credenziale forte: secret in hydra, mai da noi)
  - `static_key_hash` text unique nullable + `static_key_prefix` — la
    credenziale debole webhook (SHA-256 selector, mai la chiave)
  - estendibile per costruzione: futura colonna per segreto HMAC cifrato
    (Stripe-class) senza redesign
- `permissions` jsonb array — RBAC sulla riga (stessa grammatica utenti)
- `is_system` boolean — macchine piattaforma-interne (attore system-class)
- `is_active` boolean · `expires_at` nullable
- Auditable (version + stamps), NON soft-deletable (postura api_keys
  ereditata: revoca = is_active=false; hard delete ammesso — l'audit tollera
  riferimenti morti per dottrina attore-polimorfo)
- migrazione: rinomina api_keys → machine_profiles + add colonne; zero righe
  esistenti — costo nullo (misurato 2026-12-29)
- binding inverso: il client hydra porta metadata
  `primebrick_machine_uuid` → la riga (doppio puntatore, la riga e' master)

## 2. Attore e audit

- Attore macchina: stringa `machine:<uuid>` — ovunque: created_by, session
  actor, NATS propagation. L'omonimia col piano utenti e' impossibile per
  costruzione (mai per caso: colonne TEXT non vincolano, il prefisso si').
- Risoluzione display-name: prefisso `machine:` → machine_profiles.name;
  `system` → system; altrimenti uuid → user_profiles (regola scritta).
- verifyApiKey evolve: attore da `apikey:<uuid>` a `machine:<uuid>` —
  zero continuita' da preservare (zero righe, zero chiavi mai generate).

## 3. Discriminazione subject-class nella composizione (il cuore)

Problema: sub macchina (client_credentials) e sub utente nuovo sono entrambi
"sconosciuti" al primo incontro — il JIT deve valere SOLO per gli utenti.
Discriminante (semantica OAuth): in un token client_credentials il subject
E' il client — `sub == client_id`; nei flussi user-delegated sub e' la
persona, client_id il client OAuth — mai uguali per costruzione.
Conseguenza architetturale MISURATA come gap: l'attestazione oathkeeper oggi
porta solo sub — DEVE portare anche client_id (o la classe subject)
perche' lancelot valida solo quella, mai re-introspetta (dottrina
delegazione). L'arricchimento del mutator id_token e' parte
dell'implementazione (misura: cosa il mutator puo' templatare dalla
sessione di introspection — da verificare su ory docs/config live).
Composizione:
- sub == client_id → MACCHINA: lookup machine_profiles by hydra_client_id —
  mai JIT; non trovata/inactive/scaduta → 401 fail-closed (il fantasma
  muore qui); trovata → actor `machine:<uuid>`, permessi dalla riga,
  is_system → semantica system-class ereditata
- altrimenti → PERSONA: percorso user_profiles invariato, JIT come oggi

## 4. Surface-binding come legge scritta

La chiave statica e' credenziale DEBOLE (viaggia verbatim, mai scade):
onorata SOLO dove una rotta dichiara auth:"api_key" — oggi esclusivamente
il webhook ingress di kay (misura integrale us-v3). Il frontier middleware
non la legge mai (gia' vero per costruzione). La legge si scrive nel
contratto edge + doc modulo auth: chi collega verifyApiKey altrove viola.
Una macchina con ENTRAMBE le credenziali usa la statica solo per webhook,
la oauth per le API — la riga permessi e' unica, la superficie decide il
verificatore.

## 5. Audience enforcement (R-IAM-7, ratificato mai implementato)

Il token deve essere emesso PER la risorsa che lo consuma:
- hydra: audience per-client esiste (misurato) — la registrazione macchina
  restringe audience alla risorsa PrimeBrick
- l'attestazione deve portare aud (stesso arricchimento mutator del §3)
- lancelot valida aud contiene la propria risorsa canonica (config-driven)
  — fail-closed su mancata/aliena, uniforme per macchine E persone
  (spec MCP 2025-11-25: obbligatorio per MCP server; qui generalizzato)
Misure di implementazione: formato aud nell'attestazione oggi, resource-id
canonico da fissare per iscritto.

## 6. Provisioning come azione orchestrata (mai INSERT CRUD)

Creare una macchina = azione: crea client hydra (grant client_credentials,
audience ristretta, metadata binding) + riga machine_profiles + segreto
mostrato UNA volta. Rotazione = ri-emit sullo stesso client (hydra: un
segreto alla volta per client — la rotazione e' sostituzione, overlap
tecnico possibile ma fuori scope R3). Mint static key = azione separata
(genera pbk_ — implementare il generatore oggi throw api-key-hash.ts:40 —
mostra una volta, conserva solo hash+prefix). Revoca = is_active false:
statica muore al lookup prossimo (cache 5min bounded), oauth muore
all'introspection hydra immediata + compose-check bounded.
Permesso RBAC dedicato (gramma chiusa: aggiunta nuova voce permessa).

## 7. Cosa la spec RED codifica (end-user truths)

1. una macchina registrata con client_credentials ottiene token hydra e
   chiama /api/v1/auth/me → 200 con identita' macchina (nome dalla riga)
2. una macchina NON registrata (client hydra creato a mano, nessuna riga)
   → 401, e NESSUNA riga fantasma in user_profiles (query DB di prova)
3. macchina revocata (is_active=false) → 401 alla richiesta successiva
4. token con audience aliena → 401/403
5. token scaduto/firma forgiata → 401 (negative frontier)
6. chiave statica mintata chiama il webhook kay → catena herald verde con
   attore machine:<uuid>; la stessa chiave sul frontier API → mai accettata
7. il provisioning orchestrato produce riga+client+segreto una-volta
8. regressione: spec frontier 7/7 persone invariata (il piano utenti non
   cambia di una virgola)

## 8. Fette esecutive proposte

R3.1 migrazione tabella+entity+registry (rename+colonne) · R3.2 arricchimento
mutator attestazione (client_id+aud) — misura preliminare · R3.3
discriminazione composizione + machine lookup port (NATS/cache come
apikey oggi) · R3.4 audience enforcement · R3.5 provisioning actions +
mint generatori · R3.6 verifyApiKey evolve su machine_profiles + legge
surface · R3.7 spec RED→GREEN completa + prova del 9 · ledger finale

## CENSUS WIRING @ref — la risoluzione attori esiste gia', e' statica nel DAL (2026-12-29 notte, input utente: "guardati gli use di @ref, Chancellor ne fa' grande uso")

Ricevute integrali:
- primebrick-dal-v3/src/audit/auditable-joins.ts:1-230 — lettura integrale
- primebrick-dal-v3/src/entities/user-profile-ref-entity.ts:1-40
- primebrick-dal-v3/src/entities/service-registry-ref-entity.ts:1-45
- primebrick-dal-v3/src/meta/schema-domain.ts:64 — PLATFORM_SHARED_TABLES =
  {"user_profiles","translations","service_registry"}
- chancellor: run-recorder.ts:132,182,235,262 · schedule-service.ts:301-305,
  446,455,569 · triggers-engine.ts:342,433,444

FATTI che riscrivono il design della risoluzione attori:

1. IL WIRING ESISTE ed e' UNICO: la risoluzione display-name degli attori e'
   STATICA dentro il DAL (auditable-joins.ts) — ogni lettura di entita'
   auditabile (e gli audit trail) porta gia' una catena COALESCE:
   user_profiles.display_name → service_registry.name → testo grezzo.
   Non si inventa niente: si estende un punto solo.
2. LA GRAMMATICA namespaced e' GIA' piattaforma: `system:<code>` e' la
   convenzione attore dei brick spontanei — chancellor ne fa uso massiccio
   MISURATO: system:chancellor, system:trigger:<name>, system:reconcile,
   system:<svc> per own-lane self-recording (run-recorder.ts:132). La
   risoluzione system usa split_part(col,':',2) + scalar subquery MAI join
   (miniera fanout ×4 documentata: registry multiplicity per code legale).
   `machine:<uuid>` entra nella stessa famiglia di grammatica — stessa
   meccanica di risoluzione, stessa guardia LIKE lazy.
3. I VERDETTI lazy-ref esistono: proiezioni <col>_ref_entity
   ('user_profile'|'service_registry'|NULL) + <col>_ref_key — la risoluzione
   e' RESOLUTION-MATCH driven ("whichever source found a row owns the ref"),
   mai string-shaped. Il vocabolario si estende con 'machine_profile'.
4. I consumatori in us-v3 (perimetro grep): lancelot audit-query-helper.ts
   e config-entries.service.ts — piu' ogni entity read auditabile mesh-wide
   per costruzione DAL.
5. ESENZIONE dominio: machine_profiles in public va aggiunta a
   PLATFORM_SHARED_TABLES (schema-domain.ts:64) — altrimenti il join e'
   illegale per il domain check.
6. PRECEDENTE REF-ENTITY compliant: la nuova MachineProfileRefEntity segue
   il pattern UserProfileRefEntity/ServiceRegistryRefEntity (proiezione
   read-only owned dal DAL) — MA il ref user ha il bug ledgered della
   colonna fantasma id bigint (DECISIONS 2026-12-23): la ref macchina
   nasce SENZA replicarlo — uuid Key e basta.
7. CHIAREZZA CLASSI: gli attori system:<svc> sono i brick INTERNI spontanei
   (fabric vault-signed) — machine_profiles e' per macchine ESTERNE
   registrate. Due classi distinte, due rung distinti della catena. Il flag
   is_system sulla riga macchina resta per integrazioni esterne god-mode.

DESIGN UPDATE — risoluzione attori con la rung macchina:
- catena COALESCE: user display_name → machine name (scalar subquery
  guarded LIKE 'machine:%', split_part 2 cast uuid — specchio esatto del
  service rung) → service name → raw text
- punti di estensione misurati: buildAuditableJoinsSelective +
  buildAuditTrailJoins (auditable-joins.ts), PLATFORM_SHARED_TABLES,
  MachineProfileRefEntity nuova in dal-pg entities
- NOTA TERRITORIO: auditable-joins.ts e schema-domain.ts vivono in
  primebrick-dal-v3 — il DAL e' repo condiviso non di lane: il lavoro va
  fatto su branch del DAL secondo gitflow (mai nel checkout read-only di
  consumo) — coordinamento: la modifica e' ADDITIVA pura (nuovo rung
  opzionale), nessun consumer esistente cambia comportamento

## MISURA R3.0 — attestazione frontiera live, tre anelli misurati (2026-12-29 notte, esecuzione)

Misure empiriche sullo stack lane vivo (hydra localhost:4444/4445, oathkeeper
decisions API localhost:4456, client probe-machine):

ANELLO 1 — user-token client_credentials JWT claims:
  sub == client_id == "probe-machine" — LA SEMANTICA DISCRIMINANTE E' REALE
  (sub E' il client per macchine). aud array legato, scp array, iss hydra.

ANELLO 2 — introspection response (cio' che finisce in session.Extra di
  oathkeeper): client_id PRESENTE, sub, aud array, scope STRINGA
  space-delimited (NON scp array!), token_type, exp/iat/nbf/iss.
  → il mutator id_token PUO' emettere client_id da .Extra.client_id con
  sola configurazione template — zero upgrade, zero codice oathkeeper.

ANELLO 3 — attestazione frontiera OGGI (decisions API, claims reali):
  { aud: ["https://probe.primebrick.local/mcp"], scp: [], sub:
  "probe-machine", iss/iat/exp/nbf/jti } — FATTI:
  a) aud propagate: il template funziona per aud (introspection aud=array)
  b) scp SEMPRE VUOTO — il template legge .Extra.scp ma introspection
     emette scope STRINGA: propagazione scope silenziosamente rotta oggi
     (drift misurato, mai notato perche' nessun consumer la usa ancora)
  c) client_id ASSENTE — il gap predetto dal design §3 confermato: senza
     arricchimento lancelot NON PUO' discriminare macchina/persona
  d) sub presente — per macchine e' il client_id stesso

CONSEGUENZA DESIGN confermata attuabile: l'arricchimento e' configurazione
pura del template claims in oathkeeper.yml (client_id + fix scp dalla
stringa scope). Lancelot leggera' client_id dall'attestazione verificata.

## R3.SPEC — spec RED certificata genuina (2026-12-29 notte, wrapper step 2)

Spec scritta: lancelot/src/controllers/http/__tests__/machine-identity.spec.ts
— vitest, forma canonica lane (fixture RUN-unique kratos+user_profiles,
teardown, skip-cleanly), 8 gambe end-user: provisioning orchestrato, segreto
mai-recuperabile, macchina riconosciuta per nome + anti-fantasma DB-level,
non-registrata respinta, revoca immediata, audience aliena (doppio strato:
issuance hydra + enforcement lancelot), forgiati/statiche mai accettate
alla frontiera.

RED eseguito in sessione (container monouso oven/bun su primebrick-infra-net,
vitest@4.1.10 pin di repo + pg in /tmp — dottrina temp-dentro-docker):
- leg 1 FAIL 404: machine_provision non esiste — rosso corretto
- leg 3 FAIL 200-invece-401: IL FANTASMA RIPRODOTTO DALLA SPEC — macchina
  non registrata con token hydra valido ottiene 200 e il JIT crea la riga
  user_profiles null ovunque (misurata nel DB: uuid 01a2c328-…, idp_code =
  client_id, auto-firmata created_by=se-stessa). Residuo pulito in sessione
  + teardown spec rinforzato anti-residuo per i run futuri dell'era RED.
- leg 6 passa gia' (forgiati muoiono) — regression-pinning onesto
- gambe 1b/2/4/5/7 vacue in RED per dipendenza da leg1 — la non-vacuita'
  e' portata da leg1+leg3, dichiarato onestamente.

TRAPPOLA INTERCETTATA in cammino: vitest 5.1.2 (latest non pinnato) su bun
fallisce il fetch in-worker → skip-cleanly vacuo su TUTTE le gambe con
report verde — la passata finale usa il pin di repo 4.1.10, non-vacua per
evidenza di timing (4.31s, 8 test eseguiti, assenza righe skip).

INCIDENTE ANNOTATO: la sonda health risponde idp Casdoor — verificato che e'
la lane reale (coesistenza per costruzione: la config idp_type resta casdoor
nel mondo ibrido), non il container sbagliato.

## R3.1 — migrazione machine_profiles applicata e drift-zero (2026-12-29 notte, esecuzione)

Patch db-meta/patches/20261229191621_machine_profiles_rename.sql scritta e
applicata sul lane DB (primebrick-postgres-18 → database primebrick):

FATTI MISURATI post-apply:
- rinomina onesta eseguita: public.api_keys NON esiste piu', esiste
  public.machine_profiles — zero righe migrate (tabella era vuota per
  costruzione: generateApiKey mai implementata)
- shape fisica: uuid PK (MONDO POST-uuid_pk_swap! la PK e' uuid stesso,
  nessuna colonna id bigint — il baseline init SQL letto era pre-swap),
  uuidv7() default, static_key_hash/prefix NULLABLE (macchina puo' non
  avere la credenziale debole), hydra_client_id unique nullable,
  permissions jsonb, is_system/is_active/expires_at, audit completo
- indici: machine_profiles_static_key_hash_uq + hydra_client_id_uq;
  residuo cosmetico annotato: la pkey si chiama ancora api_keys_pkey
  (nome ereditato dalla rinomina, zero impatto funzionale — da sistemare
  in una patch cosmetica futura se si vuole)
- patch registrata applied in system.primebrick_database_patches
- primebrick-db compare: "no drift — no patch written" — entity registry
  e DB fisico coincidono

TRAPPOLA TRUST INTERCETTATA: il container lancelot-iam gira con
NODE_ENV=production → allowedTrust ["release"] rifiuta la chiave dev-micha.
Il flusso ordinario di lane usa l'override dev-trust esplicito
(PRIMEBRICK_DB_TRUSTED_KEYS/allow dev) — annotato per le prossime apply.

Codice: api_key_entity.ts eliminata, machine_profile_entity.ts creata
(uuid Key, nessun id fantasma — lezione dal bug UserProfileRefEntity),
registry aggiornato, DomainApiKeyPort evoluto su static_key_hash,
integration test small-services-governed aggiornato alla nuova shape.
Typecheck tsc --noEmit pulito.

## R3.3 — attestazione arricchita MISURATA LIVE + regressione 8/8 (2026-12-29 notte)

Template claims del mutator id_token in ory-iam-probe/oathkeeper/oathkeeper.yml
evoluto (config pura, zero codice — come predetto dal design):
- `client_id` emesso quando presente in introspection: la primitiva di
  discriminazione macchina/persona per R3.2
- `scp` FIX del drift misurato in R3.0: il mondo introspection emette scope
  STRINGA space-delimited, non scp array — il template ora copre entrambi
  i mondi (scp array del mondo jwt-authenticator vince; altrimenti
  splitList sprig della stringa scope, guardia anti-empty-string)

MISURA LIVE post-restart (decisions API, token probe-machine):
  claims = { aud: ["https://probe.primebrick.local/mcp"], client_id:
  "probe-machine", scp: ["probe:echo"], sub: "probe-machine", iss/iat/exp/
  nbf/jti } — client_id PRESENTE, scp POPOLATO (era sempre vuoto prima).

REGRESSIONE piano utenti: 3 spec ory (chain + mfa-stepup + refresh-logout)
in container monouso in-network — 8/8 PASSED, zero skip. Gli claim
aggiuntivi sono additivi: la validazione offline non si rompe.

STABILITA': edge-lane-setup.mjs patcha oathkeeper.yml chirurgicamente
(issuer + token_from strip), NON lo rigenera — la modifica sopravvive ai
re-run dello script di setup.

INCIDENTE + SCOPERTA INTEGRITA' MISURE (importante per il futuro):
- lancelot-iam era MORTO durante la sessione (dev-watch kill-chain: le
  modifiche multi-file di R3.1 hanno riavviato il child a meta' boot,
  query pg cancellata 57014, exit 1, "waiting for changes"). Rivivo dopo
  touch. Il 502 misurato sulla catena edge era QUESTO, non il template.
- HOST localhost:3001 = MAIN LANE `lancelot` (develop, casdoor, avviato
  12:54 UTC) — MAI la lane iam! lancelot-iam non pubblica alcuna porta
  host: e' raggiungibile solo in-network (lancelot-iam:3001) o via edge
  :4455. Le spec DEVONO girare in container in-network con
  SPEC_BASE_URL=http://lancelot-iam:3001 — il fallback di default
  localhost:3001 nelle spec e' una trappola se lanciato dall'host.
  La RED-run di machine-identity era corretta perche' in-network.
- frontier.spec.mjs (spike ory-iam-probe) gambe echo rosse: archeologia
  dello spike — la regola probe/echo fu rimossa deliberatamente dalle
  access-rules lane (upstream echo non esiste piu'), NON una regressione.


## LEDGER R3.2 GREEN + PROVA DEL 9 (2026-12-29 sera, sessione iam-lane)

### R3.2 composizione macchina — IMPLEMENTATA e misurata GREEN

Superfici implementate (tutte typecheck-verdi):
- `lancelot/src/modules/auth/services/machine-profile.service.ts` — il cuore: composizione identità macchina (lookup per hydra_client_id, fail-closed MACHINE_NOT_REGISTERED), provisioning orchestrato (client hydra audience-ristretto + riga registry + segreto mostrato una volta), mint chiave statica hash-only.
- `lancelot/src/modules/auth/auth.middleware.ts` — discriminazione `sub === client_id` nella composizione ory (linee 196-215): macchina → composeMachineAuthUser, MAI JIT user. Il fantasma è strutturalmente impossibile.
- `lancelot/src/modules/auth/services/auth-session.service.ts` — branch macchina in getMe: attore `machine:<uuid>` → profilo macchina dalla riga registry (master record), passkey/mfa onestamente false.
- `lancelot/src/controllers/http/auth/machine-profiles.router.ts` — superficie entity governata (meta/list/get/update/audit) + actions `/api/v1/actions/machine_provision` e `machine_mint_static_key`. CREATE entity ASSENTE per costruzione — la nascita è solo orchestrata.
- sdk: permessi `MACHINE_PROFILE_*`, `generateApiKey()` WebCrypto implementata (era throw-non-implementata), verify-api-key attore `machine:<uuid>`.

### Misura GREEN eseguita in sessione (non-vacua, timings reali)
- machine-identity.spec.ts **8/8 PASS** in 5.7s reali: provisioning orchestrato, secret mai rileggibile, macchina riconosciuta per nome, non-registrata respinta SENZA fantasma, revoca immediata, audience aliena morta, credenziali forgiata morte, chiave statica mai alla frontiera API.
- Regressione piano persone **8/8 PASS** (login-ory-chain + mfa-stepup + refresh-logout): la composizione utenti è byte-intatta.

### Lezione di dottrina piattaforma scoperta dalla leg-4 (RED intermedio)
PUT full-entity read-modify-write risponde 400 PER CONTRATTO: chiavi immutable nel payload d'update = violazione a presenza (misurato in role-mappings.router.test.ts:122 — la dottrina è enforcement deliberato, mai bug). La semantica piattaforma è partial-update: solo i campi scritti + version guard. Spec corretta alla semantica canonica.

### Prova del 9 — topologia misurata, non assunta
- **DIRECT-to-lancelot (la topologia SUPPLIED della lane — lancelot primo hop, verifica delegata alla decisions API in-network): macchina registrata → 200 con identità macchina completa** (`display_name` dalla riga registry, `machine:true`, uuid match). Token non-registrato → 401. Zero righe fantasma in user_profiles nel DB intero.
- La porta proxy 4455 NON è il percorso di produzione in questa topologia: inoltra l'attestazione come credenziale che la decisions API non può introspectare (doppia verifica dell'oggetto sbagliato) — è il wiring della topologia ENTERPRISE BYO-edge (edgeCfg senza decision_url), deployment shape diversa non configurata in lane. Trappola ledgered: mai misurare la lane attraverso 4455 come se fosse il frontier — il frontier della lane è lancelot stesso con delega decisions.

### Verifica NTFS virtiofs (richiesta utente — modello rust RS-W62 applicato alla lane bun/ts)
Misurate le tre classi di costo:
1. **Artifact-write amplification: INESISTENTE nella lane TS/bun** — bun esegue TS direct-from-source, zero output di compilazione nel dev loop. Il problema rust (migliaia di artifact per compile chain) non esiste strutturalmente. Le build tsc di sdk/lancelot le ho eseguite su HOST nativo (typecheck), mai in-container.
2. **Install pnpm: scrive nel tree NTFS attraverso virtiofs** (node_modules in-tree, 45K junction farm + contenuto .pnpm) — MA è evento raro di lane-setup, non loop continuo. La brick website ha gli shadow volume (primebrick-website-nm ecc.), lancelot no — asimmetria misurata, candidata a livellamento SE gli install diventano frequenti.
3. **Costo continuo reale: il polling dev-watch** — misurato: scan completo di lancelot/src (237 file) costa 0.70s attraverso virtiofs; gli alberi watched totali ~750 file → il watcher è in polling permanente sul bridge. MA è metadata-only (stat), non contenuto: costo CPU trascurabile (sys 0.02s), il dev loop riavvia in secondi come misurato tutta la sessione. NON è la classe write-wall 90x di rust.
VERDETTO: la lane TS/bun non richiede la migrazione artifact su volumi nativi — il modello rust si applica dove esistono artifact di compilazione; qui non esistono. L'unico livellamento candidato (shadow volume node_modules per install più veloci) è decisione utente, non urgente.

## R3.6a — ledger anomalia AUDIT PLATFORM-WIDE + ratifica opzione A (2026-12-30)

### L'anomalia misurata (R9 — stop, report, utente ha deciso)

Durante la certificazione RED di leg 8 la spec ha scoperto che l'endpoint audit
delle macchine risponde 500 `relation "system.machine_profiles_audit" does not exist`.
Il censimento della causa ha prodotto un fatto molto piu' grande del task:

- `public.user_profiles_audit` — ultima riga 2026-11-20 (misura psql live)
- `public.role_mappings_audit` — ultima riga 2026-10-24
- `public.teams_audit` — zero righe dopo il 2026-11-20
- `system.config_entries_audit` — 226 righe, viva (schema primario funziona)

Causa radice misurata con ricevute:
- `primebrick-dal-v3/src/meta/entity-decorators.ts` getEntityPersistenceMeta:
  `effectiveSchema = resolveEntitySchema(classMeta, tableSchema ?? "public")` —
  per AuditLogEntity schema-less il cascade risolve `domain.primary` = system
- write path `primebrick-dal-v3/src/repository/repository.ts` (~2449): writeAudit
  riceve `tableName: meta.tableName` non qualificato; repo.add con override risolve
  lo schema da AuditLogEntity (system) — la scrittura su entita' public muore nel
  catch fire-and-forget (`.catch((err) => logger.error("[DAL Audit Error]", err))`)
- read path `primebrick-dal-v3/src/entity/audit-query.ts:71`:
  `baseRef = quoteIdent(auditMeta.tableSchema).quoteIdent(opts.tableName)` — stessa
  risoluzione system, ma la read non e' swallowed: 500
- data del guasto: closed schema model commit dal `74d62ef` (2026-11-24) —
  user_profiles_audit si ferma il 2026-11-20, la finestra combacia

Esperimento decisivo eseguito: creata manualmente `public.machine_profiles_audit`,
scrittura macchina ripetuta — ZERO righe atterrate (la scrittura cerca comunque in
system). Conferma: la risoluzione ignora lo schema dell'entita' auditata in entrambi
i percorsi.

### Verdetto utente: OPZIONE A (2026-12-30)

La tabella audit si risolve nello schema DELL'ENTITA' AUDITATA (meta.tableSchema
del target, gia' risolto dal cascade), mai nel primary del servizio. Razionale
misurato: le entita' condivise (public) sono scritte da piu' servizi — il loro
storico deve vivere in un posto solo accanto alla tabella; le tabelle audit in
public esistono gia' con la forma canonica, zero migrazione dati. Il buco storico
24/11→30/12 e' irrecuperabile in ogni caso. Ledgered in DECISIONS.md (workspace
develop commit add2bc8).

### Doc receipts per la riparazione (doc-first gate)

- `primebrick-dal-v3/src/meta/entity-decorators.ts` getEntityPersistenceMeta —
  cascade risoluzione schema (meta.tableSchema del target e' GIA' risolto)
- `primebrick-dal-v3/src/meta/schema-domain.ts` resolveEntitySchema — regola dominio
- `primebrick-dal-v3/src/repository/repository.ts` — 4 call-site writeAudit
  (insert/update/delete paths), override tableName resolution linee ~1008/2164
- `primebrick-dal-v3/src/entity/entity-service.ts` — writeAudit port (linea ~650),
  audit() read entry (linea ~2027), auditTable = `${meta.tableName}_audit` (~896)
- `primebrick-dal-v3/src/entity/audit-query.ts:66-100` — findAuditPage + baseRef
- forma canonica audit table misurata live: `\d public.user_profiles_audit` —
  entity_uuid/action/changed_at/changed_by/version/delta/uuid uuidv7/changed_by_name,
  PK (uuid, changed_at), idx action + entity_uuid

### Scope della riparazione

DENTRO: fix risoluzione schema audit write+read nel dal (feature/iam-lane) ·
migrazione public.machine_profiles_audit in us-v3 · leg 9 spec: resurrezione audit
utente (end-user truth della riparazione) · regressione
FUORI: recupero storico perso (impossibile — mai esistito) · audit delle lane
non-ts · la valutazione se altri servizi hanno audit endpoint rotti da segnalare
cross-lane (nota: la riparazione e' additiva-correttiva, il comportamento
"giusto" ritorna — le lane non devono fare nulla)

### R3.6a-repair — scoperta a strati: il guasto audit e' DOPPIO, non singolo (2026-12-30 notte)

L'implementazione della risoluzione schema (write+read, dal feature/iam-lane) ha
rivelato per evidenza empirica che il freeze audit ha DUE cause stratificate:

1. **shape mismatch (la causa PRIMA, ~2026-11-16/20)**: la migrazione
   uuid_pk_swap (patch 20261116100000) ha eliminato `entity_id` dalle tabelle
   audit e il contratto ha aggiunto `changed_by_name` (frozen write-time
   attribution) — MA solo user_profiles_audit lo porta fisicamente. Misura
   diretta col DAL reale in container:
   - insert in teams_audit → FAIL `column "changed_by_name" does not exist`
   - insert in user_profiles_audit/machine_profiles_audit → OK
   - insert con RETURNING completo → FAIL `column "entity_id" does not exist`
     su TUTTE le tabelle post-swap (il writeAudit evita questo con returning
     esplicito uuid+changed_at — la mia prima sonda non fedele ha prodotto un
     falso sentiero, corretto misurando la forma esatta del port)
2. **schema resolution (la causa SECONDA, 2026-11-24)**: gia' ledgered sopra —
   qualificazione primary invece che schema-dell'entita'.

Riparazione eseguita (tre cantieri):
- dal feature/iam-lane: `qualifiedTableRef` — l'override tableName accetta la
  forma dotted `schema.table` emessa verbatim; writeAudit porta tableSchema
  (schema dell'entita' auditata, meta.tableSchema gia' risolto); findAuditPage
  idem read-side; i 5 call-site writeAudit in repository.ts passano meta.tableSchema
- migrazione machine_profiles_audit (patch 20261230100000, applicata — plain
  table specchio user_profiles_audit per dottrina misurata: mai partizionata,
  retention sweep row-level)
- migrazione changed_by_name-everywhere (patch 20261230101000 — IF NOT EXISTS
  su tutte le audit table public+system)
- machine_profile_entity: `@AuditTrail()` AGGIUNTO — omissione R3.1 trovata
  dalla spec (senza il decoratore il gate resolveAuditPort non lega mai il port)

APERTO — verifica spec finale bloccata da congestione docker-desktop (daemon
unresponsive misurato 23:30-23:45, stesso degradamento gia' visto in sessione);
a docker ripreso: spec 10/10 attesa, regression, prova del 9, commit.

CROSS-LANE (da scrivere in DECISIONS a verifica avvenuta): ogni servizio con
tabelle audit nel proprio schema (crm, avalon, herald…) ha lo STESSO debito
fisico — changed_by_name mancante — la stessa patch va replicata per schema
dal proprietario; il fix DAL e' condiviso e vale per tutti una volta integrato.

### 2026-12-30 — R3.6a + riparazione audit CHIUSI IN VERDE — verifica completa e tre cause radice misurate

VERIFICA FINALE (tutta non-vacua, zero skip-cleanly):
- machine-identity.spec.ts **10/10 verde** — leg 8 (risoluzione nome macchina
  entity+audit surface) e leg 9 (resurrezione audit utente: righe fisiche
  INSERT+UPDATE in public.teams_audit + endpoint 200) verdi con evidenza
  fisica; zero MissingVersionError e zero errori audit nei log runtime durante
  la run verde (misura negativa pulita)
- regressione piano persone **15/15 verde su 4 file** (login-ory-chain,
  login-ory-mfa-stepup, login-ory-refresh-logout, edge-frontier)
- typecheck verdi: dal `tsc` 0 errori, lancelot `tsc --noEmit` 0 errori

LE TRE CAUSE RADICE COMPLETE (la riparazione misurata finale):
1. **risoluzione schema** (ledgered sopra, commit dal feature/iam-lane)
2. **changed_by_name fisico mancante** (patch 20261230101000, applicata)
3. **EntityAuditPort di lancelot — il port DI PRODUZIONE, non quello DAL**:
   `src/db/entity-audit-port.ts` e' l'adapter marker-publishing iniettato in
   TUTTI i domain service (`domain-service.ts:127` factory per-write). La
   riparazione DAL non bastava: l'adapter reimplementa la scrittura riga con
   risoluzione NUDA (`{table}_audit` senza schema → qualificata primary
   system → il bug identico, sopravvissuto al fix DAL) E non scriveva
   changed_by_name. Riparato: override schema-qualified da params.tableSchema
   + changed_by_name via `resolveActorName` canonico (ora esportato dal
   dal — la risoluzione write-time macchina/persona/servizio vive in UN
   punto solo). LEZIONE: la duplicazione del port e' come il bug nacque —
   la sonda decisiva (PORT-PROBE mai eseguito mentre il catch sparava) ha
   rivelato che il runtime invocava un'ALTRA implementazione.

ANOMALIE RISOLTE IN VERIFICA (ledgered perche' istruiscono):
- **leg-4 spec bug latente**: la restore PUT era fire-and-forget SENZA
  asserzione e con shape-mismatch sul reread (`.entity ?? {}` senza fallback
  top-level) — version undefined → MissingVersionError 500 silenzioso ad
  ogni run da sempre, la macchina restava morta e le leg successive passavano
  per fortuna strutturale. Misleading green. Riparato: fallback shape +
  expect(restore.status).toBe(200) — la prova: zero errori runtime nella run
  finale.
- **spec key-shape**: l'endpoint audit emette `{data, pagination}` (wire
  contract misurato nel service.audit) — la spec leggeva items/rows — falso
  rosso sulla lettura riparata; aggiunto `data` alla catena.
- **casdoor crashato ambientale**: il container casdoor (legacy dual-path
  migration-era, ancora health-probed come `idp`) era exited da stamattina —
  health 503 → gate spec irraggiungibile → la trappola skip-cleanly ha
  prodotto DUE false corse "10 passed" vacue misurate prima della diagnosi.
  Lezione gia' nota ribadita: duration NON discrimina — i fixture beforeAll
  corrono comunque; solo il grep esplicito di skip-cleanly certifica.
  Riparato con docker start casdoor — la rimozione del legacy idp-check e'
  territorio della migrazione facade MCP (piano suo, mai in R3).

DEBITO RESIDUO APERTO (cross-lane, da DECISIONS): ogni brick con adapter
audit-port proprio va censito per la stessa doppia omissione (risoluzione
nuda + changed_by_name mancante); le tabelle audit negli schemi di servizio
(crm/avalon/herald/blaise/bedivere) hanno il debito fisico changed_by_name —
patch speculare per-schema ai proprietari.

---

# R3.4 — rotation action machine_rotate_secret (2026-12-30, esecuzione)

## DOC RECEIPTS (doc-first, mai da memoria)

- `ai-plans/iam-ory-replaces-casdoor.md:3786-3792` — DESIGN R3 §6 provisioning
  orchestrato: "Rotazione = ri-emit sullo stesso client (hydra: un segreto
  alla volta per client — la rotazione e' sostituzione, overlap tecnico
  possibile ma fuori scope R3). Mint static key = azione separata".
- `ai-plans/iam-ory-replaces-casdoor.md:3715-3717` — la riga machine_profiles
  e' master della credenziale: hydra_client_id binding 1:1, segreto MAI da
  noi — la rotazione non tocca la riga (uuid/client_id immutati), solo hydra.
- `lancelot/src/modules/auth/services/machine-profile.service.ts:100-199` —
  il pattern actions esistente: provision (hydra client POST + riga +
  compensation) e mintStaticKey (version-threaded svc.update) — la rotation
  segue la stessa forma, mai INSERT CRUD.
- `lancelot/src/controllers/http/auth/machine-profiles.router.ts:56-76` —
  il wiring actions: makeProtectedRouter + registerRoutes + validateBody.
- DECISIONS 2026-12-29 machine identity — attore namespaced, tabella gemella,
  pre-registrata mai JIT: la rotazione preserva identita' (stessa macchina),
  sostituisce solo il segreto forte.

## SEMANTICA END-USER (spec target)

L'operatore ruota il segreto di una macchina compromessa:
1. la risposta mostra il segreto nuovo UNA volta (mai recuperabile dopo)
2. il segreto vecchio MUORE immediatamente — il mint successivo fallisce
3. il segreto nuovo minta e compone l'identita' macchina per nome
4. la macchina resta la stessa: uuid immutato, hydra_client_id immutato,
   permessi/audit/attore immutati — la rotazione non e' rinascita
5. macchina inesistente/revocata: errore governato, mai segreto emesso

## R3.4 LEDGER — rotation action GREEN 11/11 (2026-12-30, wrapper steps 2-5 completi)

**Spec RED→GREEN**: leg 10 certificata RED genuina (404 azione inesistente,
zero skip-cleanly, 10/11 al RED); dopo implementazione 11/11 GREEN non-vacuo
(457ms di esecuzione reale, zero skip). Sei verita' end-user assertite:
segreto nuovo mostrato una volta e diverso dal vecchio; segreto vecchio morto
IMMEDIATAMENTE al mint successivo; segreto nuovo minta e compone la macchina
PER NOME con uuid invariato; hydra_client_id immutato sulla riga (rotazione
non e' rinascita); nessuna traccia del segreto nella superficie entity;
rotazione di macchina inesistente = errore governato 4xx mai segreto emesso.

**Misura preliminare hydra** (probe live, client sacrificale): PATCH
/clients/{id} con json-patch replace /client_secret → 200; mint vecchio
segreto → 401 immediato; mint nuovo → 200. La semantica design §6
("rotazione = ri-emit sullo stesso client, sostituzione") e' confermata
byte-per-byte sul motore reale.

**Implementazione**: machine-profile.service.ts rotateSecret(uuid) — guardie
fail-closed in sequenza: macchina inesistente 404 / revocata 409 (mai
segreto per macchina morta — la riattivazione precede sempre la rotazione) /
senza binding hydra 409 / motore non-ory 503 / hydra rifiuta 502. Nessuna
scrittura sulla riga: il segreto non e' materiale nostro per costruzione
(la custodia e' di hydra — la riga non porta nulla da aggiornare, nessun
finto touch per audit). Router: POST /api/v1/actions/machine_rotate_secret
con permesso machine_profile.update.single, body schema condiviso col mint
(uuid-only). Entropia segreto: 24 byte random hex (48 char) — stessa forma
del provisioning.

**Correzione spec in-wave ledgered (R8)**: la prima run GREEN falliva
sull'asserzione identita' per shape sbagliata nella spec (name/user?.name
invece di profile.display_name — il contratto reale di /auth/me leg 1) —
l'implementazione era gia' corretta, era la spec a leggere male. Fissato
e ri-verde.

**Anomalia minore ledgered, non in scope**: mintStaticKey non verifica
is_active — una chiave statica puo' essere mintata su macchina revocata
(inerte per costruzione: la composizione la rigetta comunque; ma la forma
non e' coerente con la guardia rotation). Allineamento candidato futuro,
valutazione separata.

Typecheck lancelot verde. Regressione piano persone non rieseguita: il diff
e' additivo puro sulle superfici machine-profiles (service+router+spec) —
il percorso composizione auth e' intoccato.

## R3.5 MISURA EMISSIONE aud — la matrice completa (2026-12-30, probe live)

Misure empiriche sullo stack lane (hydra v26, catena login reale):

| token | aud | evidenza |
|---|---|---|
| macchina, mint SENZA audience richiesta | `[]` vuota | anche con client audience-ristretto |
| macchina, mint CON audience ammessa | `["https://api.primebrick.local"]` | hydra la popola correttamente |
| macchina, mint con audience ALIENA | rifiutata al mint `invalid_request` | hydra enforcea la allowlist in emissione |
| PERSONA (login browser reale, client primebrick-login) | `[]` vuota | sub != client_id, attivo |

CONSEGUENZA MISURATA sul design ratificato §5 ("fail-closed su mancata/
aliena, uniforme per macchine E persone", piano :3778-3782): l'enforcement
stretta uniforme e' fisicamente incompatibile con l'emissione corrente —
ucciderebbe TUTTE le persone e tutte le macchine integratrici semplici.
L'iniezione audience lato emissione esiste come meccanica ratificata solo
per il facade MCP (R-IAM-7 consent-accept grant_access_token_audience,
piano :198-199) — la catena login browser NON la porta.

Dettaglio probe tecnico ledgered: il cookie pb_at viene prima cancellato
poi settato nella risposta login (Set-Cookie multipli) — il valore reale
e' l'ultimo non-vuoto; il token persona e' hydra-opaco introspectabile.

Resource-id canonico GIA' fissato in codice durante R3: PRIMEBRICK_API_AUDIENCE
= "https://api.primebrick.local" (machine-profile.service.ts:41, URL-shaped
come i probe/facade audience esistenti).

---

# R3.5-B — audience enforcement stretta completa (2026-12-30, ratifica utente B)

## DOC RECEIPTS (doc-first, mai da memoria)

- `ai-plans/iam-ory-replaces-casdoor.md:183-215` — R-IAM-7 ratificato: enforcement
  audience-resource INTRINSICO in lancelot sempre-on, authorization mai
  authentication; il confine crypto=edge/semantica=lancelot non si muove mai;
  iniezione consent-accept `grant_access_token_audience` meccanica nostra gia'
  ratificata per il facade MCP.
- `ai-plans/iam-ory-replaces-casdoor.md:2311-2328` — i client OAuth di prodotto
  sono asset dichiarativi: `seed-product-clients.mjs` idempotente create-if-absent
  + drift-repair — aggiungere audience alla shape desiderata + rerun = il client
  live viene riparato, questa e' la verita' install-time per la dev topology.
- `scripts/ory-iam-probe/seed-product-clients.mjs:46-62` — shape desiderata
  corrente: primebrick-login SENZA audience allowlist (authorization_code +
  refresh_token); primebrick-machine-facade CON audience mcp.
- `lancelot/src/modules/auth/services/ory/ory-login.orchestrator.ts:292-303` —
  il punto di iniezione: consent accept body, oggi grant_scope openid +
  offline_access, nessuna audience — qui entra grant_access_token_audience.
- `lancelot/src/modules/auth/auth.middleware.ts:127-147` — enforceAudienceBinding
  corrente = semantica opzione-A (aliena muore, vuota tollerata), invocata a :213
  in composeOryAuthUser uniforme per entrambe le classi subject. Da evolvere a
  stretta: vuota/mancante muore come l'aliena.
- `lancelot/src/modules/auth/services/machine-profile.service.ts:34-41` —
  PRIMEBRICK_API_AUDIENCE = "https://api.primebrick.local" canonico gia' fissato.
- Misura matrice emissione (ledger R3.5 sopra): persona aud=[], macchina senza
  richiesta aud=[], macchina con richiesta aud corretta, aliena rifiutata al mint.

## SEMANTICA END-USER B (spec target)

1. persona: login browser produce token CON audience canonica — /auth/me e
   l'intero piano persone continuano a funzionare (iniezione trasparente)
2. macchina che minta SENZA audience: morta alla composizione 401 — il
   contratto integratore ora esige il parametro audience
3. macchina che minta CON audience canonica: vive, compone per nome
4. token refresh della persona: l'audience sopravvive alla rotazione
   (misura — la allowlist allowlisted la preserva per costruzione hydra)
5. enforcement uniforme: stessa legge per entrambe le classi subject,
   intrinseca in lancelot (R-IAM-7), mai delegata all'edge

## R3.5-B LEDGER — enforcement stretta GREEN 13/13 + regressione 15/15 (2026-12-30, wrapper steps 2-5 completi)

**Spec RED→GREEN**: legs 11+12 certificato RED genuino (zero skip-cleanly —
leg 11: `expected 200 to be 401` il token unbound era ancora accettato;
leg 12: `expected [] to include` aud persona vuota) — le altre 11 gambe
verdi al RED a prova che il plumbing audience era gia' sano. GREEN finale
**13/13 non-vacuo** + regressione piano persone **15/15 su 4 spec**
(chain, refresh-logout, mfa-stepup, edge-frontier) — il refresh preserva
l'audience per costruzione hydra misurata attraverso la spec refresh che
compone con token ruotati.

**Implementazione, tre superfici coordinate:**
1. emissione persone — `ory-login.orchestrator.ts` consent accept:
   `grant_access_token_audience: [PRIMEBRICK_API_AUDIENCE]` (meccanica
   R-IAM-7 gia' ratificata per il facade, qui generalizzata) — import
   della costante canonica da machine-profile.service.ts, zero circolarita'
   verificata.
2. verita' install-time — `seed-product-clients.mjs` (workspace):
   primebrick-login allowlist `audience: ["https://api.primebrick.local"]` —
   drift-repair applicato live misurato (`drift-repaired (field: audience)`,
   live client ora allowlisted). Riparato anche drift preesistente scope
   su machine-facade (seed idempotente al lavoro).
3. enforcement — `auth.middleware.ts` enforceAudienceBinding stretta:
   missing/empty muore come l'aliena, uniforme sulle tre entrate di
   composizione (introspect diretto, frontier-decision, BYO-edge) — tutte
   passano gia' aud a composeOryAuthUser; il template mutator oathkeeper
   R3.3 copiava aud fin dall'arricchimento: catena attestazione completa
   senza modifiche edge.

**Misure di contorno ledgered**: client hydra senza allowlist NON puo'
mintare con audience richiesta (invalid_request) — la fixture leg-3 ora
dichiara l'allowlist canonica perche' il token raggiunga davvero il gate
registry che la gamba esiste per provare.

**Rollout note produzione (da ledgerare in doc operativa al momento del
merge)**: token emessi prima della legge stretta portano aud=[] e muoiono
alla prima validazione — effetto visibile: un re-login forzato per
sessione, mai perdita dati. Integratori macchina: il parametro audience al
mint e' ora contratto obbligatorio — documentare nel modulo auth alla
chiusura del piano.

**Verifica non eseguita, onesta' R8**: auth-uniform-responses.spec.ts non
raccolta nell'harness effimero (richiede web-crypto-testkit + live-stack-lock
siblings + @primebrick/sdk — il runner copia file singoli). Copre shape di
errore RFC7807 su login/welcome/webauthn — superficie ortogonale alla
semantica audience, rischio impatto minimo; da includere nella regressione
completa pre-merge con harness corretto.

Typecheck lancelot verde.

---

# CLOSURE WAVE — frontier.spec.mjs resolution + chiusura piano R3 (2026-12-30, direttiva utente "1+2")

## DOC RECEIPTS (doc-first, mai da memoria)

- `ai-plans/iam-ory-replaces-casdoor.md:4011-4014` — ledger archeologia: le gambe
  echo di frontier.spec.mjs sono rosse perche' la regola probe/echo fu rimossa
  DELIBERATAMENTE dalle access-rules lane (upstream echo non esiste piu') —
  NON una regressione: e' una spec-spike che misura infrastruttura morta.
- `ai-plans/iam-ory-replaces-casdoor.md:4037-4041` — la porta 4455 NON e' il
  frontier della lane (topologia SUPPLIED: lancelot primo hop, delega decisions);
  4455 e' il wiring ENTERPRISE BYO-edge non configurato in lane. Trappola
  ledgered: mai misurare la lane attraverso 4455 come frontier.
- `ai-plans/iam-ory-replaces-casdoor.md:252` — scripts/ory-iam-probe e' lo spike
  della migrazione ory: asset di misura, non superficie di prodotto — le sue
  spec muoiono o si ritirano consapevolmente, mai si mantengono zombie.
- DECISIONS 2026-12-30 audience enforcement stretta — contratto integratori:
  parametro audience obbligatorio al mint — la doc modulo auth deve portarlo
  agli integratori (deliverable di chiusura).
- R3.5-B ledger: debito onesto — auth-uniform-responses.spec.ts mai eseguita
  per limiti del runner effimero (helpers sibling mancanti). La chiusura
  esige regressione completa con harness corretto.

## SEMANTICA END-USER TARGET

1. frontier.spec.mjs: zero gambe zombie — le gambe che misurano verita' vive
   restano e passano; le gambe su infrastruttura deliberatamente morta si
   ritirano con nota ledgered (mai delete silenzioso)
2. regressione completa lane: TUTTE le spec auth-surface eseguite con harness
   corretto — verdetti veri su ogni file
3. doc integratori: il contratto macchina (provision, audience obbligatoria,
   rotazione, revoca) scritto dove gli integratori lo leggono

## CLOSURE 1 — frontier.spec.mjs RITIRATA consapevolmente (2026-12-30, matrice verdict misurata)

**Misura finale prima del ritiro** (run reale in-host): 6/12 GREEN. La matrice:

- GREEN — gambe di verita' viva ma GIA' ASSORBITE altrove: probe client con
  allowlist, client_credentials emette JWT, audience binding nel token, hydra
  rifiuta audience aliena. Tutte coperte superiormente da machine-identity
  spec.ts sulla superficie governata (leg 1/2/5/11 — contratto reale, non spike).
- RED — le 6 gambe echo: misurato che NON testano piu' la catena edge-affine:
  la richiesta a 4455/probe/echo oggi cade nella catch-all lane-authenticated-
  default e viene inoltrata a LANCELOT — il "Cannot GET /probe/echo" nelle
  risposte e' la 404 page di lancelot, mai dell'upstream echo (il container
  echo e' vivo ma nessuna regola lo raggiunge — zombie infrastrutturale).
  Le gambe erano zombie che misuravano una pagina di errore irrilevante.

**Perche' ritiro e non riparazione**: le verita' di sostituzione edge
("l'upstream non vede mai il token utente") appartengono alla topologia
ENTERPRISE BYO-edge — deployment shape non configurata in lane (ledgered
:4037). Nella topologia SUPPLIED della lane lancelot E' l'upstream finale:
non esiste downstream a cui leak-are token — la proprieta' e' vera per
costruzione. Riparare avrebbe significato rianimare infrastruttura spike
morta per misurare una topologia che la lane non usa — violazione della
trappola ledgered. Se/quando la shape BYO-edge verra' configurata, la sua
misura sara' una spec di deployment-shape dedicata, non archeologia spike.

**Censimento riferimenti**: zero runner/CI coinvolti (grep su scripts/,
.github, workflows) — la spec era manuale-only. Il file resta in storia git.

Companionship note: le altre spec in ory-iam-probe/ (browser-edge, deployment,
identity-tenancy, login-chain, migration-transplant, probe, tls-posture) sono
archeologia dello stesso spike — NON censite oggi, candidata una wave
archiviale unica quando il piano MCP-facade riaprira' la superficie edge.

## CLOSURE 2 — prima regressione full-harness della storia lancelot (2026-12-30)

Harness corretto TROVATO: vitest vive dentro il container lancelot-iam stesso
(node_modules/.bin/vitest + directory __tests__ completa + spec-helper) —
l'invocazione ephemeral copia-singola e' RITIRATA. In-container localhost:3001
E' lancelot: nessun env SPEC_BASE_URL alieno necessario, service-name DNS per
hydra/kratos/postgres. Run: 130 test, 102 green, 18 red, 10 skip, 17 file.

**GREEN — tutte le suite contratto-vivo della lane**: machine-identity 13/13,
edge-frontier 7/7, login-ory-chain, login-ory-mfa-stepup, login-ory-refresh-
logout, e — debito chiuso — auth-uniform-responses 9/9 (la spec che il runner
ephemeral non raccoglieva: ora raccolta e verde, oracle-oracoli byte-identici).

**RED — tre classi, TUTTE debito preesistente misurato, zero regressioni R3**:

1. GOLDEN MIGRATION OBSOLETI (credentialed 7, public 6, welcome 4,
   oauth-migration 1 — i soli test rossi sono i byte-compare; i contratti
   brute-force/passkey/malformed delle stesse spec sono VERDI). I golden
   casdoor-era sono stati copiati verbatim alla nascita BE-copy (97aedef) e
   MAI rieseguiti perche' l'harness non esisteva — il wire e' driftato in
   silenzio: type ora canonico https://primebrick.io/errors/<CODE> (evoluzione
   deliberata SDK), MA title ora vale "ApiError" invece del titolo umano.
   **DIFETTO REALE MISURATO**: la catch-all di primebrick-v3-sdk
   src/http/http-server.ts sendRfcError usa `err.name` come title invece di
   `err.title` per le ApiError — titoli umani degradati su ogni errore che
   raggiunge la catch-all, piattaforma-wide. Decisione contrattuale all'utente
   (fix title + regenerare golden vs accettare shape corrente).
2. SPEC MCP-FACADE (oauth-success-path, oauth-authorization-security):
   muoiono su `missing config_entries key idp_client_secret` — la config del
   facade MCP non e' seeded in lane; il workstream MCP-facade non e' attivo.
   Prerequisito, non regressione.
3. UNIT TEST .test.ts (collaboration, mcp-call, role-mappings,
   translations-find, entity-router-bulk-extjson): TypeError `z.object`
   undefined dentro le factory vi.mock — RIPRODOTTO IN ISOLAMENTO: non e'
   avvelenamento incrociato, e' un mismatch di risoluzione zod nell'ambiente
   vitest (v4.6.7 monorepo + condizioni export). File ereditati BE-copy mai
   eseguiti in lane. Debito harness-test da wave dedicata, non bloccante.

**Scoperta stale-doc**: lancelot/docs/dev-guide/authentication.mdx documenta
ancora Casdoor (password grant, cookie access_token/refresh_token) — l'era Ory
non e' mai stata scritta. Debito doc da merge-prep, segnalato all'utente.

Contratto integratori macchina scritto: lancelot/docs/dev-guide/machine-
identity.mdx (nuova pagina, audience obbligatorio, rotation, revocation,
static-key confinata) + _order.json.

## WAVE ERR-ENVELOPE — RFC props mapping nella catch-all SDK (2026-12-30, direttiva utente in chat)

**Direttiva**: utente — "non dovresti mappare gli errori che ricevi oltre che
con il code corretto anche con le props a disposizione per RFC errors?" —
verdetto: SI, l'analisi conferma integralmente. Ratifica implicita esecutiva.

**Ricevute doc/code controllate (census-closure di questa wave):**
- primebrick-us-v3 `lancelot/src/http/error-handler.ts:24-29` — l'handler
  EXPRESS mappa CORRETTAMENTE: isApiError → err.toResponse() integrale
  (type/title/status/detail/internal_code/severity/extra). NON e' lui il colpevole.
- primebrick-us-v3 `lancelot/src/controllers/http/auth/auth-invitation.router.ts:8`
  — "The PUBLIC welcome/otp + login-alert endpoints migrated onto the SDK route":
  gli endpoint welcome NON passano da express ma dal router SDK.
- primebrick-v3-sdk `src/http/rpc-router.ts:972-976` — il catch del router
  gestisce OAuth/Validation/Auth/Rbac e RILANCIA tutto il resto (`throw err`):
  ApiError (classe lancelot, ignota al SDK per direzione dipendenze) esce.
- primebrick-v3-sdk `src/http/http-server.ts:246-263` — la catch-all del
  server: title = `err.name` ("ApiError"), detail = `err.message` (coincide
  per costruzione ma per caso), type rigenerato canonico da internal_code,
  severity computato da status, extra PERSO. L'errore trasportava TUTTE le
  props RFC (api-errors.ts:33-80 — type/title/status/detail/internal_code/
  severity/extra) e la catch-all le scarta: difetto misurato su wire live.
- primebrick-us-v3 `lancelot/src/http/api-errors.ts:33-80` — la shape
  integrale di ApiError (toResponse): le props esistono gia' sull'errore.

**Design della riparazione** (minimo drift di wire): la catch-all legge le
props RFC duck-typed — title/err.title, detail/err.detail, severity/err.severity,
extra/err.extra. Il TYPE resta rigenerato canonico da internal_code (forma
wire di oggi, deliberata in provenance/proxy — zero drift d'identita'); i type
legacy relativi nei throw-site ("/errors/verification-failed") restano inerti
morte-weight, cleanup opzionale futuro. Errori plain (non-RFC): comportamento
invariato — nessuna superficie nuova di leak (err.message gia' oggi in detail).
censimento completo: si.

## WAVE ERR-ENVELOPE — CHIUSA VERDE (2026-12-30)

- SPEC RED certificata genuina non-vacua: error-envelope.spec.ts 2/2 rossa,
  `expected 'ApiError' to be 'Verification failed'` — timings reali 27ms/9ms.
  Indurimento anti-vacuita': assert serverReachable esplicito (il pattern
  ereditato `if (!serverReachable) return` passa VACUO — misurato sulla
  prima run quando il dev-watch riavvio' per la scrittura della spec stessa).
- IMPLEMENTAZIONE: primebrick-v3-sdk src/http/http-server.ts — catch-all ora
  mappa le props RFC 7807 duck-typed dell'errore (title/detail/severity/extra);
  sendRfcError esteso con extra. Type canonico invariato (zero drift
  d'identita'). typecheck sdk exit 0.
- SPEC GREEN in sessione: 2/2 — e in-suite nella regressione completa.
- PROVA DEL 9 sullo stack reale: POST verify-otp garbage →
  {"type":"https://primebrick.io/errors/WELCOME_OTP_VERIFICATION_FAILED",
  "title":"Verification failed","status":422,"detail":"The verification code
  could not be verified",...,"severity":"MEDIUM"} — titolo umano sul wire.
- GOLDEN migration rigenerati con la capture governata CAPTURE_BASELINE=1
  (operazione progettata nelle spec stesse): credentialed 9, welcome 5,
  public 7, oauth 19 probe — freeze della verita' corrente corretta; il drift
  residuo era SOLO il type canonico (deliberato) dopo che il fix ha
  ripristinato i titoli umani attesi dai golden originali casdoor-era.
- REGRESSIONE FINALE full-harness: da 102verde/18rossi a **121verde/1rosso**.
  Suite contratto-vivo lane TUTTE verdi: machine-identity 13/13, edge-frontier,
  login-ory x3, auth-uniform-responses, migration x4, error-envelope.
  Residui rossi TUTTI debito preesistente ledgered (CLOSURE 2), zero regressioni:
  (a) 5 unit-test .test.ts — zod resolution in vi.mock, riprodotto in
  isolamento, eredita' BE-copy mai eseguita in lane;
  (b) oauth-success-path + oauth-authorization-security — config MCP-facade
  non seeded (idp_client_secret), workstream non attivo;
  (c) oauth-migration contract 6 — register DCR 500, gia' rosso IDENTICO
  prima del fix (matrice CLOSURE 2), cluster MCP-facade.
- Nota onesta: sdk http-server.test.ts in-container ha 1 fail ambientale
  PREESISTENTE (bind host 0.0.0.0 vs 127.0.0.1 — NODE_ENV=production nel
  container, zero connessione col fix: il test non tocca la superficie errori).
- Incidente wave: il primo commit DECISIONS (bc5e602) perse due segmenti
  inline-code per interpolazione backtick della shell — riparato subito con
  commit correttivo 15f52b6. Lezione: mai backtick in stringhe python dentro
  comandi bash; usare heredoc quotato.

## WAVE DOC-AUTH-ORY — riscrittura authentication.mdx era Ory (2026-12-30, direttiva "si")

**Direttiva**: risposta "si" alla proposta di riscrivere la dev-guide auth
come ultimo atto pre-merge. La riscrittura INTEGRALE e' giustificata dalla
clausola della stessa dottrina anti-rewrite: "unless the source code has
fundamentally changed" — l'intero IDP e' stato sostituito (Casdoor→Ory).

**Ricevute doc/code controllate (census-closure di questa wave):**
- `lancelot/docs/dev-guide/authentication.mdx` integrale (457 righe) — stato
  stale misurato: Casdoor password grant, cookie access_token/refresh_token,
  config idp_* casdoor, GATEWAY-mode contratto era-casdoor.
- `lancelot/src/http/cookie-serialize.ts:98` — ORY_COOKIE_NAMES pb_at/pb_rt.
- `lancelot/src/controllers/http/auth/auth-credentialed.routes.ts:177-411` —
  superficie endpoint reale: login/refresh/logout, webauthn signin begin/finish,
  mfa verify + challenge/refresh, welcome verify/send-otp/verify-otp/complete,
  login-alert.
- `lancelot/src/controllers/http/auth/auth-public.routes.ts:38-96` — config,
  password-policy, translations, health pubblici.
- `lancelot/src/modules/auth/services/ory/ory-login.orchestrator.ts:2-22` —
  catena orchestrata: danza hydra avviata all'initiation, kratos verifica la
  password, fattori ispezionati, hydra "authenticated" solo ad auth completa.
- `lancelot/src/modules/auth/auth.middleware.ts:208-238` — composeOryAuthUser:
  enforceAudienceBinding prima di tutto, discriminazione macchina
  (sub===client_id → composeMachineAuthUser), risoluzione uuid interna,
  profilo master locale entity-cached, expandPermissions.
- `lancelot/src/modules/auth/services/ory/ory-config.ts:22-34` — chiavi
  ory_hydra_public/admin_url + ory_kratos_public/admin_url, fail-loud.
- DECISIONS 2026-12-30 audience-enforcement + audit-resolution entries —
  verita' ratificate da riflettere nella doc.
- `lancelot/docs/dev-guide/machine-identity.mdx` — gia' scritta in lane:
  cross-link, mai duplicazione.
censimento completo: si.

### Chiusura wave DOC-AUTH-ORY (2026-12-30)

- authentication.mdx riscritta integralmente per l'era Ory (298 righe):
  catena login orchestrata con Mermaid, superficie endpoint censita dai
  router reali, enforcement audience stretta (R3.5-B), discriminazione
  macchina/persona, esempio errore allineato al wire misurato byte-exact.
- PROVA DEL 9: probe live sulla matrice container. lancelot-iam (lane):
  401 login porta title:"Authentication failed" + type canonico + severity
  HIGH — esattamente come documentato. lancelot (istanza flotta era-develop):
  title:"ApiError" — COMPORTAMENTO ATTESO non anomalia: il fix catch-all SDK
  (dcfed0d) vive solo su feature/iam-lane, il container develop-era mostra
  il mondo pre-merge. Convergenza automatica al merge+rebuild.
- Verifiche: tutti i 5 link interni esistono (machine-identity/rbac/oauth-dcr/
  security-detection/environment-configuration), _order.json gia' completo.
- Commit us-v3 5b40142 pushato. INCIDENTE: primo tentativo heredoc troncato
  a meta' file (delimitatore EOF in collisione col contenuto) — riparato
  riscrivendo con strumento dedicato, zero contenuto perso.
- MERGE-READY: l'ultimo debito stale-doc della lane e' chiuso.

## WAVE MERGE-CLOSE — integrazione e chiusura feature/iam-lane → develop (2026-12-30, direttiva "procedi")

**Ricevute doc controllate prima di agire:**
- `primebrick-us-v3/docs/gitflow.md` (prime righe): chiusura SOLO via
  `bun ../primebrick-v3-sdk/tools/gitflow.ts finish [name]` — merge --no-ff
  nella base, push base, delete branch locale+origin, audit finale.
  STALE BASE si risolve mergiando la base nel branch di lavoro.
- DECISIONS 2026-12-25 INTEGRATE DEVELOP: `git fetch origin && git merge
  origin/develop` nella propria feature, conflitti risolti NELLA feature,
  mai nella base — operazione ordinaria, mai proibita.

**Misura pre-merge (fetchato):**
- primebrick-dal-v3: ahead 2 / behind 0 — integrazione no-op.
- primebrick-v3-sdk: ahead 2 / behind 10 — integrazione piccola.
- primebrick-us-v3: ahead 17 / behind 42 — integrazione grande
  (security-lane ha mergiato rate-limit/config-version in territorio
  lancelot-auth — conflitti probabili; db-meta MANIFEST union + re-sign).
- Branch estranei presenti nel checkout (drivex-lane con + worktree,
  p8-export-document-channel-w3, t7-generation-log-surface): NON miei,
  mai toccati — la chiusura riguarda solo feature/iam-lane.

**Sequenza**: dal → sdk → us-v3 (dipendenze). Per ciascuno: integrate →
verifica → finish governato.

### MERGE-CLOSE avanzamento (2026-12-30 ore 13)

**CHIUSI:**
- primebrick-dal-v3: integrate no-op (0 behind), typecheck verde, finish
  governato completato — merged in develop, pushato, branch cancellato
  local+remote. Audit pulito.
- primebrick-v3-sdk: integrate pulita zero conflitti (10 commit develop),
  typecheck verde, prova del 9 live sullo stato integrato (wire errori
  con titoli umani, servizio sano), finish governato completato — merged,
  pushato, cancellato. NOTA ONESTA verifica: la suite bun test host-side
  e' ineseguibile per lo stato rotto delle junction pnpm host (EACCES,
  fenomeno ledgered in DECISIONS 2026-12-29 incidente py-lane) — 76 fail
  tutti della classe EACCES junction/ENOENT sibling-repo, zero legati al
  merge; verifica alternativa: typecheck + wire live in-container (il
  container consuma la lane checkout montata, dev-resolution).

**MECCANICA finish in topologia worktree (scoperta operativa, da doc):**
il finish governato esige checkout di develop impossibile nella lane
worktree (develop e' checkout del machine checkout condiviso). Sequenza
corretta misurata: (1) lane worktree `git checkout --detach`, (2) finish
eseguito DAL MACHINE CHECKOUT (gia' su develop, pulito) — merge/push/
delete completano senza intoppi.

**us-v3 in corso:** integrate completata — UN solo conflitto
(lancelot/db-meta/MANIFEST.json, come previsto: union patch gia' presente
per costruzione, conflitti solo issued_at+signature). Risolto con re-sign
in-container (primebrick-db sign, chiave dev-micha-3 dal workspace temp,
mai committata — passata via stdin, shred dopo uso): 139 patch firmate.
Compare: drift zero. Riparazione integrazione: error-envelope.spec.ts
allineata al contratto live-stack-lock redis-backed arrivato da develop
(acquire/release ora esigono il client redis) + budget hook 120s canonico.
Typecheck verde. Regressione canarina 27/27 verde su 4 file perimetro-merge
(error-envelope/machine-identity/login-ory-chain/auth-uniform-responses).
TRAPPOLA REINCISA: vitest senza SPEC_BASE_URL=http://127.0.0.1:3001 fallisce
per IPv6 localhost — invocazione canonica: export SPEC_BASE_URL esplicito.
Regressione completa in corso come gate finale pre-finish.

### MERGE-CLOSE COMPLETATO (2026-12-30 ore 14)

**feature/iam-lane chiusa in tutti e tre i repo prodotto:**
- primebrick-dal-v3: merged in develop, pushato, cancellato (finish governato)
- primebrick-v3-sdk: merged in develop, pushato, cancellato (integrate 10 commit + finish)
- primebrick-us-v3: merged in develop `177d3d5`, pushato, cancellato
  (integrate 42 commit, UN conflitto MANIFEST risolto con re-sign dev-micha-3,
  139 patch; snapshot db-meta rigenerati post-merge e committati 2261b7b)

**Gate di verifica finale pre-finish: REGRESSIONE COMPLETA 121verde/1rosso/10skip
— matrice IDENTICA al baseline pre-merge, classi di fallimento identiche**
(1 rosso = oauth-migration DCR debito MCP-facade; file failures = artifact zod
vitest + idp_client_secret MCP — tutto debito preesistente ledgered).

**ANOMALIA INVESTIGATA E RISOLTA in wave (R9):** le lane-spec fallivano nella
run completa con ECONNREFUSED pur passando in focused. Root cause misurata:
le spec leggono SPEC_KRATOS_ADMIN/SPEC_HYDRA_*/SPEC_BASE_URL con default
localhost:* — dentro il container localhost NON e' la flotta (bridge network):
i default funzionano solo su host. INVOCAZIONE CANONICA in-container:
export SPEC_BASE_URL=http://127.0.0.1:3001 SPEC_KRATOS_ADMIN=http://kratos:4434
SPEC_KRATOS_PUBLIC=http://kratos:4433 SPEC_HYDRA_PUBLIC=http://hydra:4444
SPEC_HYDRA_ADMIN=http://hydra:4445. Nota onesta irrisolta: la canary 27/27
delle 13:43 passo' senza la dotazione — meccanismo non spiegato (forse
risoluzione localhost temporaneamente diversa); non impedisce la chiusura
perche' la matrice finale con env corrette e' byte-identica al baseline.

**Meccanica finish worktree ledgered** (vedi entry precedente): detach lane +
finish dal machine checkout. Ulteriore nota: machine checkout us-v3 era dietro
origin con rumore rigenerabile nimue — restore artifact + ff-pull prima del
finish; il pre-commit hook rifiuta commit in detached HEAD ('illegal branch'),
committare PRIMA di detachare.

## W3.5-A closeout — integrazione develop + UAT (2026-12-31 sera)

### Mergiato in develop e pushato
- us-v3: finish governato `76ab622` (integrazione develop→lane `b0fe3e6`,
  conflitti ory-login.orchestrator + oauth-public risolti mantenendo
  shape-dispatch IAM e wire canonico extJsonStringify)
- fe-v3: finish governato, merge `d429f0ff`
- spec custodia 8/8 GREEN post-integrazione, passkey 7/7, batteria login 8/8

### Riparazioni piattaforma emerse dalla pipeline UAT (tutte in develop)
1. lockfile drift `@opentelemetry/api` — `24310a7` (workspace)
2. 87 violazioni ext-json nei file ory/webauthn della lane — cura `7fc1492`
3. snapshot db-meta non rigenerato dopo la nullability patch — cura chirurgica
4. CRLF `.npmrc` — causa radice binding linux mancanti — `.gitattributes`
   eol=lf + conversione — `be28d53` (workspace)
5. gap i18n W3.5-A: 21 chiavi cerimonia mai seed-ate nel motore — patch
   `20261231203000_w35a_mfa_ceremony_translations.sql` 147 righe — merge
   `7f097e9`; standards cure e2e + fallback refresh `73d286d4`; cura untrack
   explorer-page (bloccante production build) `83dba690`.

### Prova del 9 browser sulla flotta UAT — SUPERATA

Composizione: flotta UAT production-shape (pipeline verde end-to-end, 10 brick
bare-name healthy, immagini uat-df334fdbcc1c) + fe-preview production-identical
(test-stack, porta 4173, proxy /api e /svc sull'edge UAT localhost:3001).
Utente acme:uatprobe provisionato via scripts/provision-user.ts.

Leg provate nel browser reale:
1. cerimonia enrollment end-to-end: password step (copy tradotta dal motore),
   QR in-perimetro data-uri, codice manuale, 12 codici backup con Copia/Scarica,
   passo unico verifica TOTP+eco. Fattore attivo (mirror + kratos).
2. re-enrollment rifiutato 409 mfa-already-enrolled.
3. login con codice authenticator — sfida renderizzata, auto-submit, dentro.
4. login con recovery code — toggle shape-dispatch tradotto, dentro.
5. rimozione con doppia prova (password + recovery): totp+lookup_secret morti
   in kratos (0 residue), mirror pulito — codici muoiono col fattore.
6. login post-rimozione torna ad aal1 puro.

Note emerse (non bloccanti, da valutare):
- la lista fattori non si auto-ricarica dopo enrollment via dialog enforcer
  (serve refresh) — il percorso management invece aggiorna.
- il 409 mostra detail server in inglese non localizzato — copy-tone minor.
- lo username login va digitato nudo — la forma composta org:username fallisce
  (l'org la compone lancelot) — da dire agli operatori.
- dottrina pipeline: il dev-loop di lane non enforcea la prebuild chain — tre
  debiti emersi solo al gate UAT. Candidato enforcement pre-finish.

## WAVE PERFETTO — censimento debiti/drift + cura integrale (2026-12-31 notte)

Ordine utente verbatim: "curiamo tutto e capiamo i drift e le strenesse, non si
va avanti se nn siamo PERFETTI — debiti lasciati in giro mai più".

### Doc receipts (doc-first gate)
- MACHINERY.md §5 — dottrina due lane e2e, preview production-identical
- protocol-inject.mjs:139-170 — semantica escalation: aperta se <48h e nessuna
  resolution stessa classe+sessione con ts posteriore; risoluzione = evento
  append-only, mai cancellazione
- escalations.jsonl (D:/git/primebrick/temp/hookstate) — entry aperta:
  spec-run sessione different-lyric 2026-12-31T16:36:56 — le altre
  (docker-guard spec-session, hook-integrity vivacious-fish) già risolte
  con evidenza alle 16:38
- AuthMethodsPromptDialog.svelte:75-78 — handleEnrollmentComplete fa SOLO
  hideEnforcer+reset: nessuna invalidazione verso la pagina sottostante
- MfaManagement.svelte:262-276 — loadFactors solo onMount + $effect una-tantum
- PasskeyEnrollment.svelte:200-208 — loadCredentials solo onMount: STESSA
  classe di staleness delle passkey (censimento chiuso: la cura copre la
  classe, mai il caso singolo)
- mfa.service.ts:643-646 — internal_code stabile `mfa-already-enrolled`,
  detail inglese authored server-side
- MfaEnrollmentSection.svelte:68 — pattern err.detail raw in UI (inglese in
  UI italiana): la cura mappa il code stabile su chiave i18n, fallback invariato
- docker inspect kratos — la flotta dev monta la config dalla LANE worktree
  (scripts/ory-iam-probe/kratos → /etc/config/kratos): il drift +5173 e'
  infrastruttura viva, mai rumore; il debito probe-grade→canonico e' GIA'
  ledgered in DECISIONS (entry py-lane censimento installer E4-W5) — fuori
  scope qui, ma il drift va committato per riproducibilita'
- console-2026-12-31T19-40-34-348Z.log — errori classificati: 409 enroll/begin
  (rifiuto corretto re-enrollment), 401 refresh x2 + 401 challenge/refresh
  (auth state machine: probing durante transizioni — da verificare se benigni)
- branch census: feature/mfa-i18n-seed-cure, e2e-standards-cure,
  i18n-fallback-refresh, explorer-state-capture-cure — tutti ahead-by 0 su
  origin/develop: morti, cancellabili dopo riallineamento worktree
- lane workspace pnpm-lock.yaml +3 righe opentelemetry — da riconciliare con
  la verita' develop (24310a7 ha gia' la riparazione)
- stash census: fe-v3 stash@{0..4}, workspace stash@{0..1} — verificare
  ridondanza byte-level prima di qualunque giudizio; mai distruggere altrui

### Task table
| # | task | stato |
|---|------|-------|
| P1 | spec RED e2e: enrollment via enforcer → lista fattori aggiornata senza reload manuale | TODO |
| P2 | cura FE invalidazione condivisa (mfa+passkey) — spec GREEN | TODO |
| P3 | copy localizzata mfa-already-enrolled via seed BE + fallback regen | TODO |
| P4 | classifica definitiva 401 refresh (benigno/bug) | TODO |
| P5 | geometria: delete branch morti + allineamento worktree lane | TODO |
| P6 | kratos.yml +5173 commit lane con ledger onesto | TODO |
| P7 | lockfile lane workspace riconciliato | TODO |
| P8 | stash census byte-level + report (mai distruzione altrui) | TODO |
| P9 | risoluzione escalation spec-run con evidenza | TODO |
| P10 | prova del 9 browser sullo stack reale | TODO |

### Anatomia debito scoperto durante PERFETTO — harness e2e nel piano morto

Il debito piu' grosso emerso: l'harness di provisioning attori e2e in develop
e' casdoor-era integrale (test-users.ts 77 occorrenze, db.ts 15). Misura:
casdoor container ancora vivo (up 35h) + config_entries idp_type=casdoor —
l'add-user casdoor RIUSCISCE ancora, ma il login passa per la catena ory
(kratos) dove l'identita' non esiste: 401 sistematico. Zero spec e2e possono
girare in develop dal merge ory — debito della iam-lane stessa (il merge non
ha migrato l'harness). La wave PERFETTO lo migra: creazione/cancellazione via
kratos admin API (canonico scripts/provision-user.ts:50-147), ruoli come dato
composite object sulla riga user_profiles (mai piu' cerimonia casdoor role),
scoped actors con role_mappings row invariata. Debris misurato: 58 righe
user_profiles e2e* residue accumulate. Ricevute: test-users.ts:273-350
(casdoor add-user), db.ts:40-67 (casdoor pool), provision-user.ts (canonico).

| # | task | stato |
|---|------|-------|
| P0 | migrazione harness e2e al piano ory (test-users + db + rinomina cleanup) | IN-CORSO |
| P0b | janitorial sweep 58 righe fixture residue + identita' kratos orfane | TODO |

### Esiti wave PERFETTO (chiusura 2026-12-31 notte)

**Cure prodotto — merged develop:**
- live invalidation auth-methods: store version condiviso
  (`auth-methods-invalidation-store.svelte.ts`); bump su ogni enrollment/
  rimozione (MfaManagement, PasskeyEnrollmentSection, PasskeyEnrollment);
  listener in entrambe le superfici management. L'enforcer che completa sopra
  la pagina credenziali ora aggiorna la lista sottostante senza reload.
- copy localizzato rifiuto re-enrollment: `authErrorKeyFor` mappa
  MFA_ALREADY_ENROLLED su `app.auth.mfa.already_enrolled` — seed 7 lingue
  (us-v3 ec9c020 → merge b28cb85, patch 20261231250000, manifest ri-firmato
  146 patch). Il detail inglese del wire non trapela più.
- migrazione harness e2e al piano ory: attori efimeri provisionati via kratos
  admin (composite login_id org:name) + mirror user_profiles era-ory (idp_code
  = kratos uuid, roles oggetti compositi); pool casdoor e casdoorFetch rimossi;
  cookie pb_at. cleanupCasdoorUser → cleanupKratosUser in suite A/B.
- fe-v3 merge df1e4abc (branch feature/mfa-enforcer-invalidation-cure,
  chiuso dopo verifica ancestor).

**Meccanica spec curata (entrambe le suite):**
- bits-ui PinInput processa solo keystroke reali: `.fill()` inietta value
  senza che il widget veda le cifre — pressSequentially ovunque.
- i recovery code sono `<code>` separati: textContent del container li
  concatena senza separatori — estrazione dal primo elemento `code`,
  altrimenti VALIDATION_ERROR su recovery_echo (misurato sul wire).
- spec nuova auth-mfa-enforcer-refresh.spec.ts 4/4 GREEN; spec canonica
  auth-mfa.spec.ts 6/6 GREEN (era rossa silenziosamente dalla wave W3.5-A —
  mai eseguita post-redesign: debito di verifica della wave originale).

**Drift/strenesse capiti e chiusi:**
- kratos.yml +5173: committato (570970d) — infrastruttura viva della flotta
  dev (bind-mount nel container), drift mai committato da nessuno.
- stash fe-v3: @{1} FOREIGN-WIP export keys = zero chiavi uniche, zero valori
  divergenti vs develop (superseduto, ridondante); @{0}/@{2}/@{4} solo
  fallback json rigenerabili; @{3} drive-explorer = contenuto divergente
  reale, territorio altrui — resta preservato, giudizio al owner della lane.
- stash workspace: @{0} decisions-rs = remote strict descendant (ridondante);
  @{1} security-lane ledger — territorio security-lane, preservato.
- branch morti us-v3 eliminati (extjson-cure-iam, dbmeta-snapshot-mfa-null
  già cancellati dal finish; mfa-i18n-seed-cure cancellato post-verifica).
- escalation ereditate (docker-guard spec-session, hook-integrity
  vivacious-fish): già risolte con evidenza alle 16:38 — superficie pulita.
  Unica aperta: spec-run different-lyric = sessione go-lane ATTIVA in
  parallelo — territorio altrui, non risolvibile da questa lane.
- 401 auth/refresh nella console prova: benigni — la macchina di stato auth
  sonda la validità sessione alle transizioni; il browser logga ogni non-2xx;
  comportamento corretto misurato, nessuna azione.

**Verifica post-merge — ESITO FINALE:**
- collisione d'attore scoperta e curata: le due spec condividevano e2e_mfa_user
  e in un'invocazione parallela la deletion di una correva l'enrollment
  dell'altra (deadlock 30s misurato). Attore dedicato e2e_mfa_enforcer_user —
  covenant una-suite-un-attore ora vale anche per l'enforcer. Merge 401cb928.
- entrambe le spec in UNA invocazione: 10/10 GREEN in 23s contro il preview
  production del develop merged.
- prova del 9 browser (playwright, locale it-IT, utente uatprobe sul preview
  production): INVALIDAZIONE misurata — lista aggiornata senza reload
  (1 fattore visibile subito dopo la cerimonia dentro l'enforcer, notifica
  "Fattore 2FA aggiunto" in italiano); COPY misurato — rifiuto re-enrollment
  reso in italiano seeded verbatim ("Hai già un metodo di verifica attivo.
  Per usarne uno diverso, rimuovi prima quello attuale."). 4 screenshot
  evidenza in D:/tmp/prova9/.
- patch registry: boot migration della patch copy fallita due volte per
  duplicato (l'INSERT di validazione manuale aveva preceduto il boot) —
  risolta resolved_manual con evidenza byte-identica, zero data change.
- lane workspace integrata su develop (0 behind, merge f67be59 — la migrazione
  ory parallela in test-auth-actor.mjs risolta per la forma canonica develop).
- machine workspace install ripristinata (staleness dipendenze drivex curata).


### Pulizia eseguita (ratifica utente "pulisci ciò che è safe pulire — procedi", 2026-12-31 notte)

Verdetto byte-level applicato — distrutto SOLO il ridondante provato:
- fe-v3 machine stash: 4 drop (regen-noise @{0}, FOREIGN-WIP export @{1} —
  zero chiavi uniche/zero valori divergenti verificato, fallback rigenerabile
  @{2}, generated-noise @{4}). PRESERVATO drive-explorer debris: contenuto
  sorgente divergente reale, territorio drivex-lane — giudizio al owner.
- workspace machine stash: 2 drop — decisions-rs residuo (remote strict
  descendant) + security-lane staged ledger (163/165 sezioni nel remote;
  le 2 mancanti: header status superseded + sezione BANCO GlitchTip GIA'
  recuperata cross-lane in compliance-lane
  `cross-lane-recovered/security-lane-glitchtip-wazuh-20261229.patch` —
  stringa unica "NetworkPolicies zero-trust" presente byte-level).
- temp/preserved-foreign-wip eliminato: avscan-selfheal byte-IDENTICO al
  committato security-lane (7ebb691297ab); tracing-e2e superseded dal
  discendente maturato (spec permanente wave TRACING-E2E committata).
- scratch analisi /tmp della sessione rimossi; screenshot prova del 9
  preservati in D:/tmp/prova9 (evidenza referenziata sopra).
- nessuna distruzione di contenuto non provato ridondante: il criterio
  applicato ovunque e' stato byte-identity o strict-descendant, mai data.
