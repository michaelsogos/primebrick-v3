# IAM: Ory replaces Casdoor (Kratos, Hydra, Polis, Oathkeeper)

## Status: 🔵 TIC

Decision path (Michael + Muse, 2026-12-26, voice session). Nothing here is
implemented yet. Execution only on Michael's explicit word, step by step.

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

## Ory suite, module by module (all Apache-2.0, Go)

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
| Oathkeeper | STAYS. Authenticates via generic bearer/JWT/introspection against Keycloak, mutates the same identity headers. It does not care who issued the token. |
| PrimeBrick | Unchanged: government, RBAC, field security, ACL, orgs. Adapter swaps underneath. |

Same logic for Entra ID / AWS IAM / GCP via Polis + Oathkeeper.
