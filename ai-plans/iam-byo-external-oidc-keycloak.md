# IAM — BYO external OIDC (Keycloak first): path mapping, test matrix, installer windows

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

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| <fill in> | | |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-30 21:35 CET | plan ordered by Michael, mapping discussion in chat | ⚪ TODO | chat 2026-12-30 21:33–21:35 CET | TIC mapping with Michael, then Keycloak test bench |
| 2026-12-30 21:42 CET | Keycloak bench on Debian k3s ns iam-test, realm primebrick-test, client primebrick, user mario | ✅ probe green | discovery 200, JWKS 2 keys, client-credentials 200, user token 200 (iss/aud/sub/email claims), wrong secret 401; scaled replicas=0 after | Oathkeeper validation probe (task 5) |
| 2026-12-30 22:01 CET | Oathkeeper throwaway Debian validates Keycloak token, header mutator to echo backend | ✅ probe green | no-token 401, user token 200 with X-User/X-Email headers, tampered token 401; bench scaled replicas=0 | OIDC pure probe (task 6) / census (task 7) |
| 2026-12-30 22:25 CET | Michael renames paths: A best practice (our stack), B enterprise SAML SSO (our stack + their SAML via Polis), C BYO OIDC (their issuer, Oathkeeper only); Okta free account created by Michael | ✅ decision | chat 22:22–22:33 CET | test all paths, providers repeated, then Okta real |
| 2026-12-30 22:44 CET | Path A bench Debian: Kratos identity+login, Hydra JWT token, Oathkeeper validates | ✅ probe green | identity 201, login 200 session, wrong password 400, Hydra discovery/token 200, Oathkeeper 401 no-token / 200 with Hydra JWT; user auth-code browser journey still open | Path B enterprise SAML (Keycloak IdP + Polis) |
| 2026-12-30 23:08 CET | Path B enterprise SAML: Keycloak SAML IdP -> Polis -> OIDC code/token/userinfo | ✅ probe green | SAML client+mappers in KC, Polis connection from KC metadata, authorize redirect to KC, login mario, SAMLResponse to Polis ACS, code, token+id_token 200, userinfo email/name claims | Path C providers: Entra Floci-az, Cognito Floci AWS, Okta real |
| 2026-12-30 23:16 CET | Path C Entra emulated (Floci-az) + Cognito emulated (Floci AWS) -> Oathkeeper | ✅ probe green | Entra discovery/JWKS, client_credentials+password tokens, tenant issuer, Oathkeeper 200; Cognito pool/client/user, InitiateAuth id+access token, discovery/JWKS, Oathkeeper 200; Floci scaled back to 0 | Okta real (needs Michael org URL + app config) |
| 2026-12-31 00:00 CET | Michael stops Okta leg, orders all A/B/C + Okta results written into plan | ⏸ Okta parked | Any-two-factors app policy found and set to 1FA password-only, Everyone group assigned, still not completed in browser; do not retry without Michael | next: installer Identity windows from proven paths |
| 2026-12-31 00:01 CET | Michael approves Identity module choice order A best practice, B enterprise SAML/SSO, C BYO OIDC | ✅ decision | chat sì | wording of the three choices |
| 2026-12-31 00:03 CET | Michael approves labels: module Identity; A Ory Identity (best practice default); B Ory Identity with single sign-on and SAML (enterprise best practice); C Your own identity provider (OIDC) | ✅ decision | pattern verified in installer/src/index.ts PIECES | path A subordinate questions |
| 2026-12-31 00:03 CET | Path A subordinate: database selection for Kratos and Hydra from real list | ✅ confirmed | chat | path B subordinate steps |
| 2026-12-31 00:04 CET | Path B subordinate order: databases Kratos/Hydra/Polis, company email domain, SAML metadata XML or URL, real metadata parse+certificate check, SCIM yes/no | ✅ confirmed | chat | path C subordinate steps |
| 2026-12-31 00:04 CET | Path C subordinate order: issuer URL, client ID, masked client secret, real discovery/JWKS/exact-issuer check, audience only if provider requires | ✅ confirmed | chat | Checks lines wording |
| 2026-12-31 00:05 CET | Checks lines confirmed: A Identity ory components=kratos+hydra; B ory-saml domain=; C byo-oidc issuer= client= | ✅ confirmed | chat | implement Identity survey module, live tmux |
| 2026-12-30 23:51 CET | Okta real org integrator-7219834: discovery/JWKS live, OIDC apps+test user created via API, authn SUCCESS; browser auth-code blocked by MFA enrollment/policy, Michael stops this leg | ⏸ partial | org 200, apps created, user assigned, ROPC denied by sign-on policy, cc SKU not enabled; token vs Oathkeeper NOT proven | resume Okta later or skip; bench scaled to 0 |

Related plans: `iam-ory-replaces-casdoor.md`, `infra-installer-guided.md`,
`redis-tls-password-best-practice.md`.

## Status: 🟠 WIP — Plan date: 2026-12-30 20:35 UTC / 21:35 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC: ratify path map below with Michael (all-together / all-gone rule) | ⏳ not done | — | explain in full in chat, he does not read plans |
| 2 | Census: what Lancelot + Oathkeeper need today to validate a foreign JWT (issuer, JWKS, audience, claims → gateway headers) | ⏳ not done | — | file:line, from real code/config |
| 3 | Test bench: Keycloak real container on Debian k3s lab (throwaway, like storage matrices), realm + client + user seeded | ✅ done | 2026-12-30 | ns iam-test, hostNetwork 8080, kept scaled to 0; Floci IAM is AWS permissions, NOT OIDC login — not a substitute |
| 4 | Probe: OIDC discovery + JWKS + token issue (auth code + client credentials) against Keycloak, real authenticated operations | ⏳ partial | 2026-12-30 | discovery/JWKS/client-credentials/user-token/wrong-secret verified live; auth-code browser journey remains |
| 5 | Probe: Oathkeeper validates external-issuer JWT (JWKS), header mutator to a brick/echo backend | ✅ done | 2026-12-30 | throwaway Oathkeeper on Debian, not Michael's; 401/200+headers/401 tampered |
| 6 | Claims mapping: sub/email/name/groups → PrimeBrick user/org/RBAC, JIT sync on first login, logout semantics | ⏳ not done | — | government stays PrimeBrick (doctrine) |
| 7 | Pure OIDC path: same journey with a minimal OIDC provider (no Keycloak extras) to prove the contract is OIDC, not Keycloak | ⏳ not done | — | candidate in TIC (e.g. Dex / mock-oauth2-server) |
| 8 | Census other OIDC/IAM to test: Entra ID, Okta, Auth0, Google, Zitadel, Authentik — which are realistically testable in lab vs documented-only | ⏳ not done | — | Michael asked explicitly; AGPL exclusions from iam-ory plan still bind product, test-only is a TIC call |
| 9 | Cloud IAM mapping: AWS Cognito / Azure Entra / GCP Identity — what Floci can and cannot simulate for login OIDC | ⏳ not done | — | stop-and-think step ordered by Michael before installer work |
| 10 | Installer module redesign: Casdoor module becomes Identity module with path choice (supplied Ory / BYO OIDC), subordinate questions per path | ⏳ not done | — | one question at a time, subordinate immediate |
| 11 | Installer check: real OIDC discovery + JWKS fetch + client credentials token where applicable; verdicts + dedicated error windows + Back per verdict (map below) | ⏳ not done | — | pattern spinner → connected 3s → next module |
| 12 | Checks line wording for each path, shown live to Michael for yes/no | ⏳ not done | — | real choice shown, never generic label |
| 13 | E2E: full login journey on real stack for supplied Ory path and BYO Keycloak path | ⏳ not done | — | definitive test, both paths |

---

## Path map (discussed with Michael 2026-12-30, to ratify in TIC)

Doctrine: components mount and unmount **together**. A customer either
takes our IAM whole, or brings theirs whole. No half stacks.

| Component | A. Best practice (our stack) | C. BYO OIDC (their issuer, e.g. Keycloak) | B. Enterprise SAML/SSO (their SAML IdP, our stack) |
|---|---|---|---|
| Kratos (identity + login) | ✅ runs | ❌ gone — identities live with them | ✅ runs |
| Hydra (OIDC token issuer) | ✅ runs | ❌ gone — they issue tokens | ✅ runs |
| Polis (SAML/SCIM bridge) | optional, enterprise SSO | ❌ gone — their IAM federates SAML itself | ✅ the bridge to their SAML IdP |
| Oathkeeper (token validation, headers to bricks) | ✅ runs | ✅ **stays** — validates any issuer via JWKS | ✅ runs |
| Lancelot (app gateway, rate limiting) | ✅ runs | ✅ stays, in front of Oathkeeper | ✅ runs |
| PrimeBrick government (orgs, RBAC, grants) | ✅ ours | ✅ ours, JIT sync on first login | ✅ ours |

Chain in every path: Traefik (TLS only) → Lancelot → Oathkeeper →
bricks. Bricks never see a foreign token; they see gateway-resolved
headers, whoever issued the token.

Declared exception (choice, not obligation): if PrimeBrick must issue
its own tokens for machine/API clients while login comes from the
customer IAM, Hydra stays and the customer IAM becomes upstream login
source only. TIC decides if this is a fourth path or descoped.

## What BYO OIDC must give us (the contract to test)

1. OIDC discovery document reachable over HTTPS from the cluster.
2. JWKS endpoint; key rotation must not break validation.
3. Authorization code flow for humans; client credentials if machine
   access is in scope.
4. Claims we map: `sub` (stable), `email`, `name`, groups/roles claim
   if org mapping uses it.
5. Audience we can pin; issuer string exact-match.
6. Logout: RP-initiated if available, local session kill regardless.

## Installer windows — verdict and error map (to refine in TIC)

Module today: Casdoor 5 of 6, not aligned with Ory direction. Target:
Identity module, first question = path A/B(/C), subordinate questions
immediate under the chosen path. BYO OIDC questions: issuer URL,
client ID, client secret (masked, never reshown), audience if needed.

| Verdict | Real check that produces it | Error window says | Back goes to |
|---|---|---|---|
| `ok` | discovery + JWKS fetched, token obtained/validated | Connected (3s) → next module | — |
| `unreachable` | discovery fetch fails at network level | could not reach the issuer | Issuer URL |
| `tls` | HTTPS handshake fails | TLS handshake failed, server reachable but not speaking TLS | Issuer URL |
| `notoidc` | discovery returns non-OIDC payload / 404 | answered over HTTPS, but not an OIDC issuer | Issuer URL |
| `badclient` | token endpoint rejects client credentials | rejected the client credentials | Client ID |
| `badissuer` | discovery `issuer` ≠ entered URL | issuer mismatch, check the URL | Issuer URL |
| `nojwks` | JWKS fetch fails or empty | cannot fetch signing keys | Issuer URL |

Checks line candidates (Michael approves live):
- supplied: `Identity: supplied, components=kratos+hydra, namespace=…`
- BYO: `Identity: byo-oidc, issuer=…, client=…`

## Test order (Michael, 2026-12-30)

1. Keycloak first — the famous one a customer would actually bring.
2. Pure OIDC second — prove the contract is the protocol, not the
   product.
3. Then census the other OIDC/IAM providers worth testing.
4. Then stop and think about cloud IAM (Cognito/Entra/Google) and
   what Floci really simulates there, before touching installer
   windows.

## Results — all paths tested 2026-12-30 evening (Michael order 2026-12-31 00:00 CET)

Bench: Debian k3s namespace `iam-test`, throwaway, hostNetwork.
Keycloak 8080, Kratos 4433/4434, Hydra 4444/4445, Oathkeeper
4455/4456, Polis 5225, echo backend 8081, PostgreSQL 5433 with
separate databases kratos/hydra/polis (shared database breaks
migrations). Bench scaled to replicas=0 at the end. Lancelot and
Traefik/TLS were NOT in this bench; chain position is doctrine,
not yet E2E-proven here.

### Path A — best practice, our stack (Kratos + Hydra + Oathkeeper)

- Kratos identity create: 201. Login flow: 200. Login correct
  password: 200 with session token. Wrong password: 400.
- Hydra discovery: 200, issuer local bench. Client create: 201.
  Client-credentials token: 200. Access token strategy must be
  `jwt` (default opaque token is rejected by Oathkeeper JWT
  authenticator, proven 401 before the fix).
- Oathkeeper: no token 401; Hydra JWT 200, echo backend received
  identity headers.
- Open: full browser authorization-code journey with login/consent
  screens and user id_token; Polis in path A when enterprise SSO
  is requested.

### Path B — enterprise SAML/SSO (their SAML IdP via Polis, our stack)

- Keycloak as SAML IdP: SAML client, email/firstName/lastName
  mappers, IdP metadata fetched 200.
- Polis connection created from Keycloak metadata (tenant/product),
  OIDC authorize redirects to Keycloak SAML, user login, signed
  SAMLResponse to Polis ACS, code issued, token + id_token 200,
  userinfo 200 with email/name claims.
- Polis needs id_token signing keys configured
  (`OPENID_PRIVATE_KEY`/`OPENID_PUBLIC_KEY`, base64) or authorize
  fails; proven by failure then fix.
- Open: Polis -> Hydra/Kratos complete chain with final Hydra token
  validated by Oathkeeper; SCIM provisioning; negative cases
  (expired/tampered assertion, unknown domain, disabled user);
  HTTPS real.

### Path C — BYO OIDC, their issuer (Lancelot + Oathkeeper only)

Providers proven against Oathkeeper (401 no-token, 200 valid token
with identity headers, 401 tampered where tested):

| Provider | Discovery/JWKS | Token | Oathkeeper |
|---|---|---|---|
| Keycloak real (Debian) | 200 / 2 keys | user token 200, wrong secret 401 | 200 + X-User/X-Email |
| Entra emulated (Floci-az) | 200 / 1 key | client-credentials + password 200 | 200 (tenant issuer must be trusted, not `common`) |
| Cognito emulated (Floci AWS) | 200 / 1 key | InitiateAuth id+access token 200 | 200 |

- Oathkeeper lessons: `jwks_urls` explicit besides
  `trusted_issuers`; header mutator needs global `config.headers`;
  rule match `<.*>` not `<**>`; config reload can take ~45-85s,
  early 401s may be stale config.
- Emulator limits: Floci Entra/Cognito accept credentials
  permissively; negative auth verdicts are NOT proven by emulators.
- Open: authorization-code browser journey per provider, key
  rotation, logout, HTTPS real, audience pinning per provider.

### Okta real — parked by Michael 2026-12-31 00:00 CET

- Org `integrator-7219834.okta.com` created by Michael, discovery
  and JWKS live 200. OIDC apps and test users (Mario, Luigi, Paolo)
  created via API and assigned; API login (authn) SUCCESS.
- Blocked legs, all proven: ROPC denied by sign-on policy;
  client-credentials SKU not enabled on default authorization
  server; interaction_code grant not available in org; SAML app
  creation via API not found in org; browser authorization-code
  stopped at MFA enrollment because the app access policy was
  "Any two factors" — found and changed to 1FA password-only,
  Everyone group assigned to the app, journey still not completed
  in browser. Token vs Oathkeeper NOT proven for Okta.
- Michael decision: stop Okta here, move on. API token revocation
  together with Michael still owed. Do not retry Okta without his
  word.

### Next step

Installer Identity module windows from the proven paths A/B/C:
path question first, subordinate questions immediate, real checks,
verdict/error/Back map above, Checks wording approved live by
Michael. Casdoor module 5 of 6 is replaced by Identity.


---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

### Installer Identity module — implemented and verified live 2026-12-31

- Casdoor replaced by Identity, module 5 of 6. Labels approved live:
  `Ory Identity (PrimeBrick default best practice)`,
  `Ory Identity with SSO + SAML (enterprise best practice)`,
  `Your own identity provider (OIDC)`.
- Database questions explain each component in parentheses
  (Kratos/Hydra/Polis, max ~15 words), Michael's rule: users do not
  know Ory component names.
- Checks key=value convention everywhere, key white value green:
  supplied modules now `version=vX (PrimeBrick default), namespace=…,
  storage=…`; Identity A `idp=ory (PrimeBrick default),
  components=kratos+hydra`; B `idp=ory-saml (enterprise best
  practice), domain=…`; C `idp=byo-oidc, issuer=…, client=…`
  (secret never shown, masked while typing).
- Path A verified live in tmux Debian to ClamAV.
- Path B verified live: invalid SAML metadata rejected with dedicated
  error, Try again returns to metadata field, valid metadata accepted,
  SCIM question, Checks line as above.
- Path C verified live: non-OIDC issuer rejected with dedicated
  error naming the host, Back returns to Issuer URL prefilled, real
  Okta org discovery+JWKS+issuer exact-match accepted, Checks line
  as above. This does not reopen the parked Okta browser journey.
- Still open: database selection from real PostgreSQL list when BYO
  (currently name fields with defaults), audience question for C,
  all-in-one mapping, run phase still inert.
