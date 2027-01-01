# The edge↔Lancelot frontier contract — decision topology (rewritten 2026-12-29, R2 remediation)

> Living contract of the iam-lane, rewritten in the corrected topology after
> the E3.1 topology incident (full forensic anatomy: `iam-ory-replaces-casdoor.md`
> section "INCIDENTE TOPOLOGIA E3" — the retired proxy-in-front form lives in
> git history, never rewritten). Every claim carries measured receipts:
> probe measurements ledgered in the main plan, platform facts measured live
> in the lane on 2026-12-29, or source receipts of the Ory components.
> Companion document: `iam-fe-lancelot-contract.md` (the browser-facing
> contract — this one is the boundary-facing one).

## 0. What this contract is

The frontier contract is the exact agreement about HOW a request's
authentication is verified before Lancelot composes identity downstream.
The keystone is unchanged and non-negotiable (R-IAM-1): **Lancelot NEVER
validates user credentials** — no introspection of its own, no JWT validation
of user tokens, no credential logic. The verification is owned by the
terminator (oathkeeper today, any standards-compliant replacement tomorrow
— R-IAM-3). What Lancelot validates is ONLY the terminator's attestation:
a plain RS256 JWT verifiable offline with standard OIDC machinery.

The ratified topology invariants (user doctrine 2026-12-29, plan incident §3):

1. **The frontend connects ONLY to Lancelot** — in every deployment, in no
   deployment does the browser speak to oathkeeper or even know it exists.
2. **Lancelot is the first application hop** — rate limiting in front of
   everything; verification cost is paid AFTER the rate limiter, never before.
3. **Lancelot owns no verification logic** — it delegates to oathkeeper,
   which knows how to call hydra/kratos/polis as needed.
4. **Revocation bites instantly** (R-IAM-10) — user-token verification is
   LIVE introspection per request, never cached, never offline-only.

## 1. The two transports — one validation machinery

The attestation is produced by the terminator in one of two shapes,
selected by configuration, never by code (lane implementation receipt:
`edge-config.ts` rows `edge_issuer_url`/`edge_jwks`/`edge_decision_url`).

### 1.1 SUPPLIED topology — the decision transport (the default product shape)

```
browser/FE ──only ever──> Lancelot
                             1. rate limiting — first, always
                             2. authenticated route → call internally
                                oathkeeper /decisions<original-path>
                                forwarding method + the raw credential
                                exactly as received (cookie / bearer)
                             3. oathkeeper: rule match → authenticate
                                (live introspection for the cookie class)
                                → verdict + fresh RS256 attestation in the
                                response authorization header
                             4. Lancelot validates the attestation OFFLINE
                                (JWKS + iss, never a network call) and
                                composes the session downstream
```

Measured platform facts the transport relies on (all live-measured
2026-12-29, ledgered in the main plan R1 section):

- the decision API is native to oathkeeper — same binary, same rules file
  as the proxy mode, both ports served by `serve` (lane: proxy :4455 inert,
  api :4456 authoritative);
- in decision mode the `id_token` mutator materializes the attestation in
  the RESPONSE headers (there is no upstream forwarding to mutate);
- public-table routes answer 200 WITHOUT attestation material — Lancelot
  treats a 200-without-attestation on a route it protects as a loud
  misconfiguration (route-table disagreement), never as a pass;
- the verdict is method-aware: the public table is method-specific and a
  wrong-method public path matches NO rule (fail-closed), never an
  accidental pass;
- `token_from` admits exactly ONE credential location per authenticator
  (ory docs verbatim) — the cookie class and the bearer class ride a
  per-rule authenticator CHAIN: cookie first (browser plane), Authorization
  header second (machine plane); chain semantics doc-verified: the first
  authenticator able to HANDLE the present credentials wins and stops the
  chain — a garbage cookie fails closed, never falls through;
- per-rule authenticator config MERGES with the global config — a global
  `token_from` poisons the other chain entries into a schema violation
  (measured: platform 500 on every non-cookie request). The credential
  locations live ONLY in the per-rule chain; the lane setup refuses to
  deploy a poisoned configuration by construction.

### 1.2 ENTERPRISE BYO-edge — the injected transport

A customer whose infrastructure mandates its own gateway (their IdP, their
termination) puts it in front BY THEIR OWN CHOICE: the gateway authenticates
the request and INJECTS the attestation as the request's Authorization
header. Lancelot executes the SAME offline validation — one machinery, two
transports. In this shape the attestation arrives IN the request; user
credentials are inert downstream exactly as in the supplied shape. The
selection is purely the presence/absence of the `edge_decision_url` config
row: present = decision, absent+edge rows = injected, neither = no frontier
(dev-interim only).

### 1.3 What is invariant across both transports

- the attestation format, claims, validation (§2);
- R-IAM-1: Lancelot never validates user credentials in either shape;
- semantic authorization (audience, scope, RBAC, step-up) stays intrinsic
  in Lancelot downstream (R-IAM-7) — cryptographic authentication is the
  terminator's, semantic judgment is the application's.

## 2. The frontier attestation — exact claims contract

Unchanged from the measured probe-era contract — revalidated in the lane:
the decision-minted attestation measured live on 2026-12-29 carries exactly
these claims.

### 2.1 Validation configuration (standard OIDC — R-IAM-3)

| parameter | value | receipt |
|---|---|---|
| alg | RS256 | probe mutator config, measured tokens decode |
| iss | the edge issuer URL (lane: `http://oathkeeper:4455/`) | oathkeeper.yml issuer_url |
| keys | edge JWKS — mesh-distributed: the PUBLIC half rides a config row (`edge_jwks`), the private key never leaves the edge volume. Measured 2026-12-29: oathkeeper hosts no jwks endpoint, so inline distribution is the honest shape; rotation = row rewrite | edge-lane-setup.mjs |
| ttl | 1h — aligned with the ratified session policy AT lifetime | oathkeeper.yml ttl; D4 ratification |

Offline validation is correct for the attestation itself: it is short-lived
and the LIVE revocation check already happened inside the verification leg
(live introspection of the user token, R-IAM-10) — the liveliness is a
property of the chain, not of the offline leg. In the decision transport the
attestation is additionally FRESH-PER-REQUEST — minted inside the decision
that just introspected — so it can never be replayed meaningfully: stealing
one buys nothing the decision wouldn't re-verify anyway.

### 2.2 Claims table — measured, not designed

| claim | presence | source | semantics downstream |
|---|---|---|---|
| iss | always | edge issuer | terminator identity — validated |
| sub | always | authenticated subject | the principal — user tokens: the kratos identity id (continuity measured end-to-end); machine tokens: the client id |
| aud | always | original token audience, propagated | R-IAM-7.3: semantic audience enforcement survives the boundary |
| scp | always | original token scopes | scope enforcement input |
| exp/iat/nbf | always | edge minting | standard temporal validation |
| jti | always | edge minting | attestation uniqueness |
| acr | **conditional** — present iff user authentication produced assurance | Lancelot injection at hydra consent → ext container → introspection flattening → mutator re-emission | the authentication level (measured: `urn:primebrick:aal2`) — step-up-sensitive operations read it WITHOUT introspection |
| amr | **conditional** — same condition as acr | same pipe | the methods used (measured: `["password","totp"]`) |

The conditional-presence contract is exact: machine tokens
(client_credentials) never carry acr/amr — no user authentication happened,
and there is no injection point in the client_credentials flow. The mutator
template emits the keys only when present (guard measured: output valid in
both cases — revalidated in the lane decision attestation: `acr`/`amr`
present for password-authenticated users).

### 2.3 The assurance pipe — the measured end-to-end path

```
Lancelot consent accept          hydra token           introspection           edge mutator        attestation JWT
session.access_token:      →     access_token ext:  →  ext flattens into  →   template re-emit →  acr/amr top-level
{acr, amr}                       {acr, amr}            session.Extra                              (standard names)
```

Receipts: injection→ext measured (§MISURA EDGE-PIPE fact 1 in the main
plan); ext-flattening is a source receipt (oathkeeper
authenticator_oauth2_introspection.go: `Extra map[string]interface{}
json:"ext"`); mutator re-emission measured in probe and lane tokens.

Design consequence ratified by measurement: Lancelot MUST inject acr/amr in
the consent accept session claims — it is the only injection point in the
chain, and it is exactly the orchestrator that knows the truth about the
authentication it just verified.

## 3. The traffic-class table

| class | how the credential travels | verification | downstream validation | measured receipt |
|---|---|---|---|---|
| **BROWSER-USER** | httpOnly cookie `pb_at` (D1 rename ratified) | extract from cookie → **live introspection per request** (R-IAM-10) inside the decision call → fresh attestation | Lancelot validates the attestation only | R1 spec: revocation visible next request; session leg 52ms end-to-end |
| **MACHINE-BEARER** | `Authorization: Bearer` JWT (hydra client_credentials / service tokens, MCP audience tokens) | the chain's second authenticator — see the design note below | same | R1 spec leg 3: user-token-as-bearer validates through the same pipeline |
| **API-KEY** | integration key material (transport owned by the service contract) | **never crosses the authentication pipeline at all** — the service validates: PG entities + redis cache via `auth.apikey.byHash` NATS subject — never hydra | the service itself, as the first wall | kay router.ts:68 — `auth: "api_key"` declared in-service |
| **PUBLIC** | none | none needed — pre-login surface by definition | nothing | census table in §4 |

Design notes on the classes:

- **The api-key class never touches the decision pipeline**: api-key routes
  (kay webhooks) do not run Lancelot's user-authentication middleware — the
  service validates the key as its first wall. The decision layer is
  consulted only on routes Lancelot protects as user/machine surface, so no
  api-key can ever die a spurious 401 there. This is a wiring property of
  Lancelot, not a rule-table exception.
- **The machine-bearer verification shape today**: the lane chain currently
  introspects the bearer class too (same hydra primitive, uniform code path).
  The original contract prescribed offline JWKS validation for machine
  tokens (client_credentials are short-lived; revocation is a rare
  operational event; offline keeps the machine hot path free of a per-request
  hydra dependency). The introspection shape is CORRECT but costlier than
  prescribed — the upgrade to the offline `jwt` authenticator for the bearer
  chain entry is R3 work, a configuration change, never a contract change.
- **The two authenticated classes are disjoint by extraction source**:
  cookie first, then header — first handler able to handle wins (chain
  semantics in §1.1).

## 4. The public route table — the exact exception list

These routes are public. Census receipt: explicit `auth: "public"` fields in
the lancelot route registrations (http surface + MCP oauth surface).
Everything NOT in this table is authenticated traffic or downstream-validated
(api-key class) — missing auth field is NOT public.

The table's role in the decision topology: it is the verdict table the
decision API evaluates. Lancelot's wiring already knows which routes need
authentication (the middleware runs there); the oathkeeper table is the
independent second voice — agreement is mandatory, disagreement is the loud
misconfiguration of §1.1.

### 4.1 Pre-login auth flows (browser needs them before having tokens)

```
POST /api/v1/auth/login
POST /api/v1/auth/login-alert
POST /api/v1/auth/logout
POST /api/v1/auth/mfa/challenge/refresh
POST /api/v1/auth/mfa/verify
POST /api/v1/auth/refresh
POST /api/v1/auth/webauthn/signin/begin
POST /api/v1/auth/webauthn/signin/finish
POST /api/v1/auth/welcome/complete
POST /api/v1/auth/welcome/send-otp
POST /api/v1/auth/welcome/verify
POST /api/v1/auth/welcome/verify-otp
```

### 4.2 Discovery, health, static public data

```
GET  /api/v1/auth/config
GET  /api/v1/health
GET  /api/v1/openapi.json
GET  /api/v1/openapi/aggregated.json
GET  /api/v1/system/password-policy
GET  /api/v1/system/translations/public/:language
GET  /.well-known/oauth-authorization-server
GET  /.well-known/oauth-protected-resource/mcp
```

### 4.3 MCP oauth machinery (protocol endpoints — the MCP server is the audience)

```
GET    /mcp/oauth/authorize
GET    /mcp/oauth/callback
POST   /mcp/oauth/register
DELETE /mcp/oauth/register/:clientId
POST   /mcp/oauth/token
```

### 4.4 Census corrections ledgered honestly (carried over, still true)

- `GET /api/v1/auth/users/check-email` and `check-username` are **NOT
  public**: registered with `rbacHandler([Permission.USER_PROFILE_READ_ALL])`
  in auth-check.router.ts — authenticated user-management surface.
- Kay webhooks are NOT anonymous-public: declared `auth: "api_key"` — the
  api-key class, validated in-service as the first wall.

### 4.5 The authenticated remainder

Everything else on the `/api/v1/**` surface — entity CRUD and action routes
registered through rbacHandler plus the `auth: "user"` collaboration
presence routes — is authenticated traffic: browser-user class when the
browser calls, machine-bearer class when a machine calls. The decision
needs no per-route rules for them: the catch-all authenticated rule applies
(measured platform facts: exactly-one-rule is law — overlapping rules are a
runtime 500, never priority; negative lookahead IS supported, enabling the
correct posture AUTHENTICATED-BY-DEFAULT with public-by-exact-exception —
any new route is born protected) and semantic authorization (RBAC) stays
downstream where it lives today.

## 5. The credential-minimization question — both transports honest

SUPPLIED (decision) topology: the original credential travels exactly one
leg — browser → Lancelot — plus the server-to-server forward into the
decision call. It never crosses any additional boundary: there is nothing
to strip because there is no proxy leg. Credential minimization is satisfied
by construction.

ENTERPRISE (injected) topology: the original credential MAY pass the
customer gateway and reach Lancelot alongside the injected attestation
(measured probe-era fact: oathkeeper forwards headers as they arrive).
The prescription stands unchanged: the security boundary is R-IAM-1, not
the strip — downstream treats any user credential as inert, so a
leaked-through cookie authenticates nothing; the strip itself is a
deploy-time hygiene property of the terminator, documented per deployment.

## 6. What Lancelot does on an authenticated request — the downstream half

1. runs rate limiting first — always, in front of everything;
2. SUPPLIED shape: calls the decision API forwarding method+path+the raw
   credential; receives verdict+attestation. ENTERPRISE shape: reads the
   injected attestation from the request;
3. validates the attestation OFFLINE — RS256 signature against the
   mesh-distributed public JWKS, iss byte-exact, exp/nbf — the ONLY token
   validation Lancelot ever performs (R-IAM-1). Fail-closed: decision
   unreachable/erroring = honest 503, verdict-without-attestation = loud
   misconfiguration, never a half-authenticated request;
4. extracts sub/aud/scp as the request principal context — never
   re-deriving identity from any other source;
5. composes the session downstream EXACTLY as before the migration: resolve
   the idp subject to the internal uuid, load identity facts from the LOCAL
   user_profiles master record (never token claims), expand roles to
   permissions — the pipeline downstream stays validation-ignorant;
6. applies semantic enforcement: audience per R-IAM-7, scope and RBAC as
   today; reads acr/amr when present for step-up-sensitive operations (§2.3);
7. treats any other credential material arriving at the boundary as inert
   input — never as evidence.

## 7. Reference implementation

The lane implementation IS the reference — measured green 2026-12-29:
`edge-lane-setup.mjs` (idempotent environment: key distribution, config
rows, rule chain, deploy invariants), `auth.middleware.ts verifyOryDecision`
(the decision leg), `validateAttestationToken` (the shared offline half),
the R1 spec 7/7 (end-user contract) and the 9/9 raw-HTTP journey. The
retired proxy-era probe rules are dead deployment material, ledgered.

## 8. Open points

- **R3 — machine-plane completion**: client_credentials verification through
  the pipeline with its own spec (the negative paths: expired token, alien
  audience, alien signature) and the offline-jwt-authenticator upgrade of
  the bearer chain entry (§3 design note). Machine identity composition
  downstream (no user_profiles row exists for machines) is the design
  question R3 must answer from the MCP census, never by guessing.
- Traefik edge composition (prime-infra territory): TLS/routing in front of
  Lancelot is orthogonal to this contract — the edge carries no identity
  logic in either shape.
