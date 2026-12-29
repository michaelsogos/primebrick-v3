# TASK 4 DESIGN — the edge↔Lancelot frontier contract on measured facts

> ⚠️ SUPERSEDED nella parte TRANSPORT 2026-12-29 sera — la forma
> proxy-davanti-a-Lancelot (edge che inietta l'attestazione nella request
> del browser) e' rottamata: vedi iam-ory-replaces-casdoor.md sezione
> INCIDENTE TOPOLOGIA E3. RESTANO VALIDI: claims table, RS256 standard
> OIDC validation, traffic classes, public route table — la topologia
> vincolante (oathkeeper decision-api dietro Lancelot) riusa tutta la
> parte validation. Il documento va riscritto nella forma decision+BYO
> (task R2 della remediation).

> Design artifact of the iam-lane. TIC phase: this document is DESIGN ONLY —
> no product code is touched. Every claim carries receipts: probe measurements
> ledgered in `iam-ory-replaces-casdoor.md` (§RESIDUO 2, §RESIDUO 3,
> §MISURA EDGE-PIPE), the census of today's surface (file:line in us-v3-wt),
> or source receipts of the Ory components. Companion document:
> `iam-fe-lancelot-contract.md` (the browser-facing contract — this one is
> the boundary-facing one). Status: DRAFT on measured facts — authoring per
> residuo 1 of the TIC audit.

## 0. What this contract is

The frontier contract is the exact agreement between the authentication
terminator at the edge (oathkeeper today, any standards-compliant gateway
tomorrow — R-IAM-2/R-IAM-3) and Lancelot downstream. It has three parts:

1. **the frontier attestation** — the JWT the edge mints after authenticating
   a request, what claims it carries, how Lancelot validates it;
2. **the traffic-class table** — how each class of inbound traffic crosses
   the edge (authenticated, passthrough, rejected);
3. **the public route table** — the exact exception list of routes that pass
   the edge without authentication, because they serve pre-login flows.

R-IAM-1 is the keystone: Lancelot NEVER validates user tokens — it validates
only the frontier attestation. Everything below derives from that plus the
measured facts.

## 1. The frontier attestation — exact claims contract

### 1.1 Validation configuration (standard OIDC — R-IAM-3)

The frontier token is a plain RS256 JWT. Lancelot validates it with standard
OIDC machinery — the same `oidc-verifier.ts` shape already inventoried
(census: primebrick-v3-sdk/src/auth/oidc-verifier.ts:85-93 — JWKS discovery,
sig/exp/iss/aud verification). Nothing Oathkeeper-specific exists in the
contract: any terminator that can mint a signed JWT with these claims
satisfies it.

| parameter | value | receipt |
|---|---|---|
| alg | RS256 | probe mutator config, measured tokens decode |
| iss | the edge issuer URL (probe: `http://localhost:4455/` — production: the edge public issuer) | oathkeeper.yml issuer_url |
| keys | edge JWKS — distribution is deploy-specific (probe: shared file; production: well-known or mesh-distributed) | oathkeeper.yml jwks_url |
| ttl | 1h — aligned with the ratified session policy AT lifetime | oathkeeper.yml ttl; D4 ratification |

### 1.2 Claims table — measured, not designed

Every claim listed here is measured in the probe frontier tokens
(frontier.spec.mjs, browser-edge.spec.mjs, login-chain.spec.mjs EDGE PIPE
check — all green):

| claim | presence | source | semantics downstream |
|---|---|---|---|
| iss | always | edge issuer | terminator identity — validated |
| sub | always | authenticated subject | the principal — for user tokens: the kratos identity id, continuity measured end-to-end; for machine tokens: the client id |
| aud | always | original token audience, propagated | R-IAM-7.3: semantic audience enforcement survives the boundary — measured propagating on both planes |
| scp | always | original token scopes | scope enforcement input |
| exp/iat/nbf | always | edge minting | standard temporal validation |
| jti | always | edge minting | attestation uniqueness |
| acr | **conditional** — present iff user authentication produced assurance | Lancelot injection at hydra consent → ext container → introspection flattening → mutator re-emission | the authentication level (measured: `urn:primebrick:aal2`) — downstream step-up-sensitive operations read it WITHOUT introspection |
| amr | **conditional** — same condition as acr | same pipe | the methods used (measured: `["password","totp"]`) |

The conditional-presence contract is exact: machine tokens
(client_credentials) never carry acr/amr — no user authentication happened,
and there is no injection point in the client_credentials flow. The mutator
template emits the keys only when present (guard measured: output valid in
both cases).

### 1.3 The assurance pipe — the measured end-to-end path

This is the pipe the EDGE PIPE check proved green (login-chain spec 12/12):

```
Lancelot consent accept          hydra token           introspection           edge mutator        frontier JWT
session.access_token:      →     access_token ext:  →  ext flattens into  →   template re-emit →  acr/amr top-level
{acr, amr}                       {acr, amr}            session.Extra                              (standard names)
```

Receipts: injection→ext measured (§MISURA EDGE-PIPE fact 1); ext-flattening
is a source receipt (oathkeeper authenticator_oauth2_introspection.go:
`Extra map[string]interface{} json:"ext"` — the ext object IS the Extra map,
merged top-level alongside username/client_id/scope/aud); mutator re-emission
measured in the probe frontier token.

Design consequence ratified by measurement: Lancelot MUST inject acr/amr in
the consent accept session claims — it is the only injection point in the
chain, and it is exactly the orchestrator that knows the truth about the
authentication it just verified.

## 2. The traffic-class table

Four classes of traffic cross the edge. The class of a route determines its
edge treatment. Census receipts: us-v3-wt lancelot+kay auth-field census
(26 explicit public, 3 user, 1 api_key in the scanned surface, plus the
rbac-registered entity/action surface) and the MCP surface census.

| class | how the credential travels | edge treatment | downstream validation | measured receipt |
|---|---|---|---|---|
| **BROWSER-USER** | httpOnly cookie `access_token` (D1 ratified) | extract from cookie → **live introspection per request** (R-IAM-10) → mint frontier attestation | Lancelot validates the attestation only | browser-edge spec 10/10: extraction native, revocation instant (next request 401), p50 10-12ms edge cost |
| **MACHINE-BEARER** | `Authorization: Bearer` JWT (hydra client_credentials / service tokens, MCP audience tokens) | offline JWKS validation → mint frontier attestation | same | frontier spec 12/12: machine chain green; audience propagation measured |
| **API-KEY** | integration key material (transport owned by the service contract) | **anonymous passthrough** — the edge does not authenticate it | the SERVICE validates: PG entities + redis cache via `auth.apikey.byHash` NATS subject — never Casdoor, never hydra | kay router: `POST /webhook/:service_code/:intent*` declared `auth: "api_key"` — the api_key wall is the first verification inside the service |
| **PUBLIC** | none | anonymous passthrough | nothing — pre-login surface by definition | census table in §3 |

Design notes on the classes:

- **Why introspection for browser and offline for machine**: R-IAM-10 is
  ratified for the browser plane — user revocation must bite instantly
  (measured: it does). Machine tokens are short-lived client_credentials
  whose revocation is a rare operational event; offline validation keeps the
  machine hot path free of a hydra dependency per request. Deploy-time
  upgrade path exists (add introspection to the bearer class) without
  contract change — noted, not prescribed.
- **The two authenticated classes are disjoint by extraction source**: the
  browser authenticator reads only the cookie, the machine authenticator
  reads only the Authorization header. One access rule can carry both
  authenticators — first success wins, no ambiguity in practice (the probe
  keeps them on separate routes only because the echo upstream is a test
  harness).
- **API-key traffic is unauthenticated-at-edge BY DESIGN**: the key is a
  PrimeBrick entity the mesh validates with redis-cached lookups. The edge
  cannot validate it and must not try — its job is routing, not key
  knowledge. This class was the residual's open question and the census
  answered it from source.

## 3. The public route table — the exact exception list

These routes pass the edge unauthenticated. Census receipt: explicit
`auth: "public"` fields in the us-v3-wt route registrations (lancelot http
surface + MCP oauth surface), scanned on the iam-lane worktree. Everything
NOT in this table is authenticated at the edge or downstream-validated
(api-key class) — missing auth field is NOT public.

### 3.1 Pre-login auth flows (browser needs them before having tokens)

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

### 3.2 Discovery, health, static public data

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

### 3.3 MCP oauth machinery (protocol endpoints — the MCP server is the audience)

```
GET    /mcp/oauth/authorize
GET    /mcp/oauth/callback
POST   /mcp/oauth/register
DELETE /mcp/oauth/register/:clientId
POST   /mcp/oauth/token
```

### 3.4 Census corrections ledgered honestly

Two corrections to earlier census wording, verified in source during this
authoring:

- `GET /api/v1/auth/users/check-email` and `check-username` are **NOT
  public**: registered with `rbacHandler([Permission.USER_PROFILE_READ_ALL])`
  in auth-check.router.ts — they are authenticated user-management surface
  and cross the edge in the browser-user class. Earlier census notes that
  listed them as public were wrong.
- Kay webhooks are NOT anonymous-public: the single route is declared
  `auth: "api_key"` — they belong to the api-key class (validated in-service
  as the first wall), not to the public table.

### 3.5 The authenticated remainder

Everything else on the `/api/v1/**` surface — the entity CRUD and action
routes registered through rbacHandler (44 routes without an explicit auth
field in the scanned surface) plus the `auth: "user"` collaboration presence
routes — is authenticated traffic: browser-user class when the browser
calls, machine-bearer class when a machine calls. The edge needs no
per-route rules for them: the default authenticated rule applies, and
semantic authorization (RBAC) stays downstream where it lives today.

## 4. The original-cookie question — measured fact and prescription

Measured fact (§RESIDUO 2): the original `access_token` cookie PASSES the
edge and reaches upstream — oathkeeper forwards headers as they arrive; the
mutation replaces only the Authorization header.

Contract prescription, derived from ratified doctrine:

1. **the security boundary is R-IAM-1, not the strip**: downstream MUST
   treat any user credential as inert — Lancelot never validates user
   tokens, so a leaked-through cookie cannot authenticate anything
   downstream. This is ratified and not negotiable.
2. **the edge SHOULD strip the original credential** after mutation
   (credential minimization — the token should not travel further than
   needed). Probe reality: oathkeeper does not strip it and offers no
   native strip mechanism — ledgered as an accepted probe deviation.
   Production prescription: the strip is a deploy-time property of the
   terminator (gateway config or a mesh-side filter), and any terminator
   replacement must document how it satisfies it. This is hygiene, never
   the security boundary — the contract states both halves honestly.

## 5. What Lancelot validates — the downstream half of the contract

On every authenticated request Lancelot receives the frontier attestation
in the Authorization header and:

1. validates it as a standard OIDC JWT — signature against edge JWKS, iss,
   exp/nbf — the ONLY token validation Lancelot ever performs (R-IAM-1);
2. extracts sub/aud/scp as the request principal context — never
   re-deriving identity from any other source;
3. applies semantic enforcement: audience per R-IAM-7 (MCP audience tokens
   for MCP surface), scope and RBAC as today;
4. reads acr/amr when present for step-up-sensitive operations — the
   assurance travels in the token, no introspection needed downstream
   (measured pipe §1.3);
5. treats any other credential material arriving at the boundary (the
   pass-through cookie, stray headers) as inert input — never as evidence.

## 6. Probe reference implementation

The probe access-rules.json is the minimal proof of shape, not the
production table: two rules (machine-bearer on /probe/*, browser-user on
/browser/*) against the echo upstream. The production rule set derives from
this contract mechanically: exact-match public rules (§3) before the
catch-all authenticated rule (§2), api-key routes anonymous with downstream
validation. Writing that file is an execution-phase task — the contract
here is what it must implement.

## 7. Open points

None blocking. One deploy-time note: machine-bearer introspection upgrade
(§2 note) is a configuration choice, not a contract change. The contract is
complete for authoring purposes: claims exact, classes exact, public table
exact, downstream validation exact — all on measured facts.
