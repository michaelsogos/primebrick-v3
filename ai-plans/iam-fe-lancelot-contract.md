# TASK 4 DESIGN — the FE↔Lancelot contract on measured facts

> Design artifact of the iam-lane. TIC phase: this document is DESIGN ONLY —
> no product code is touched. Every claim carries receipts: either the census
> of today's surface (file:line in lancelot) or a probe measurement ledgered
> in `iam-ory-replaces-casdoor.md`. Status: DRAFT pending user ratification
> of the decision points at the bottom.

## 0. The keystone observation — the contract mostly SURVIVES

Today's FE↔Lancelot contract is already product-shaped, never Casdoor-shaped:
`/api/v1/auth/login`, `/auth/mfa/enroll/begin`, `/auth/webauthn/signin/begin` —
no endpoint leaks an IdP protocol shape to the browser. Casdoor hides behind
Lancelot services. The migration is therefore NOT a contract rewrite: it is
an engine swap behind a contract that already exists, with surgical shape
evolutions where the new machinery is honestly different. This is the
anti-lock-in doctrine validated in practice — the contract was ours all along.

Mode-independence per R-IAM-9: the FE sees ONE shape in every deployment mode.
The execution behind Lancelot differs per mode (supplied: kratos+hydra dance;
BYO: OIDC client to customer IdP). Where BYO physically cannot execute a shape
(credential management lives at the customer's IdP), the endpoint answers a
typed `mode_not_available` — same contract, honest semantics.

## 1. Endpoint mapping — capability by capability

### 1.1 Login core (today: auth-credentialed.routes.ts — receipts in census A.1)

| endpoint today | keeps shape? | execution in the new world |
|---|---|---|
| POST /auth/login (:175) | YES — same payload {identifier, password} | supplied: kratos API flow server-side (measured: session_token len 39) → factor inspection → if aal1 suffices: hydra challenge accept → tokens; BYO: answer carries `redirect_url` to customer IdP (the one mode-visible branch, inherent to federation) |
| POST /auth/refresh (:199) | YES | hydra refresh grant server-side (measured in the OIDC dance: refresh_token present, rotation configurable) — same in BYO since one machinery |
| POST /auth/logout (:220) | YES | hydra refresh revoke — measured cascade: access token dies at introspection within 34ms. Instant logout end-to-end |
| POST /auth/mfa/verify (:268) | YES shape, NEW meaning | becomes the step-up completion: Lancelot plays kratos aal2 flow with the pending session (measured green: same session upgraded, amr [password,totp]), then completes the hydra accept |
| POST /auth/mfa/challenge/refresh (:287) | **DIES** | the mfa_challenge_token machinery (our signed JWT, vault secret, redis jti parking — census A.2) has no replacement because it is not needed: kratos flows carry their own state, Lancelot parks the pending-login in redis keyed by flow id |
| POST /auth/login-alert (:348) | YES — unchanged | security plane is ours, IdP-independent (census A.8) |

The pending-login state (measured design input): after password verification
on an MFA identity, kratos does not force the second factor — the mandate is
OURS. Lancelot orchestrates: verify → inspect factors → demand step-up → only
then tell hydra "authenticated". The pending state lives in redis keyed by the
kratos flow id + hydra login_challenge — never a signed token in the browser.

### 1.2 WebAuthn / passkeys (today: census A.3 + auth-credentialed :234/:247)

| endpoint today | keeps shape? | execution in the new world |
|---|---|---|
| POST /auth/webauthn/signin/begin (:234) | YES | Lancelot drives the kratos browser-variant login flow server-side (measured: identifier submit → 422 by design → re-fetch /self-service/login/flows?id= → webauthn_login_trigger carries the full standard challenge JSON) → hands the FE pure PublicKeyCredentialRequestOptions |
| POST /auth/webauthn/signin/finish (:247) | YES | FE returns the navigator.credentials assertion JSON → Lancelot submits webauthn_login+identifier (measured: 200, session cookie) → hydra dance → our cookies |
| POST /auth/webauthn/signup/begin+finish (auth-webauthn.router :164/:170) | YES | same relay inside the settings flow (measured green: attestation accepted, state success) — enrollment requires an authenticated session, same as today |
| GET /auth/webauthn/credentials (:177) | YES | passkey list — sourced from kratos identity credentials (admin API), shape ours |
| POST /auth/webauthn/sync-passkeys (:183) | **DIES** | exists only because Casdoor's bytea lookup is broken on PG (census A.3 documented). Kratos stores credentials in its own schema correctly — no mirror, no reconciliation machinery. The user_passkeys PG mirror table dies with it |

Key measured fact shaping the contract: webauthn nodes exist ONLY in
browser-variant flows, so this slice is a server-driven browser-flow relay —
cookie jar + CSRF echo in server memory, never in the browser. The FE sees
only "challenge JSON out, assertion JSON in" — the exact shape it already
uses today. navigator.credentials is the only browser-resident step, and it
is physically unavoidable (the authenticator is there).

### 1.3 MFA management (today: auth-mfa.router.ts — census A.2)

| endpoint today | keeps shape? | execution in the new world |
|---|---|---|
| POST /auth/mfa/enroll/begin (:137) | YES | settings API flow (measured): totp_secret_key node carries the base32 secret at attributes.text.text + QR as base64 img — our page renders both with own design |
| POST /auth/mfa/enroll/finish (:143) | YES | TOTP code submit to the settings flow — measured: enrollment session itself becomes aal2 (design note for UX) |
| GET /auth/mfa/factors (:150) | YES | factor list from kratos identity credentials |
| DELETE /auth/mfa/factors/:uuid (:156) | YES | settings flow removal |
| POST /auth/mfa/step-up/initiate+verify (:162/:169) | YES | aal2 flow + existing session — measured green. Used for sensitive ops, same middleware contract |

**DIES**: the entire hand-rolled substrate — user_mfa_factor PG mirror with
encrypted TOTP secret copy (mfa.service.ts:286-296), mfa_challenge_token
vault-signed JWT, redis jti parking. Kratos is the single credential store.

### 1.4 Session plane (today: auth-session.router.ts — census A.1/A.7)

| endpoint | keeps shape? | execution |
|---|---|---|
| GET/PATCH /auth/me (:289/:296) | YES — unchanged | edge introspection (R-IAM-10 measured p50 5.3ms) → user resolution redis/PG/JIT exactly as today — this plane was never Casdoor-coupled per census A.7 |
| /auth/me/preferences CRUD | YES — unchanged | pure product surface |
| /auth/me/change-password (:314) | YES | settings API flow password method server-side |
| /auth/me/meta, dismiss-auth-method-enforcer | YES — unchanged | product surfaces |
| /auth/mcp-oauth-consent (:282) | YES | R-IAM-7 already ratified the MCP shape — hydra-backed, unchanged here |

### 1.5 Onboarding / invitations / welcome (today: census A.4 + credentialed :300-:336)

100% ours already — the shape survives intact. The execution tail changes
in exactly one place: complete-onboarding's final step writes the password
to kratos via admin API instead of Casdoor (measured: POST /admin/identities
with credentials.password.config — the admin-driven extraction round).
The welcome/* endpoints (verify, send-otp, verify-otp, complete) keep shape —
the OTP machinery is ours end-to-end and stays ours.

### 1.6 Recovery / forgot-password (the courier slice — measured M2)

User-initiated recovery: FE posts the email to a Lancelot endpoint (shape as
today). Lancelot drives the kratos recovery flow server-side; kratos fires
the courier HTTP POST to OUR ingress (measured byte-exact: recovery_code in
the clear + template_type recovery_code_valid + recipient); herald renders
the envelope with own templates/i18n/branding and sends. Kratos decides WHEN
a code must go out and its secrecy/expiry/single-use; the envelope is ours —
R-IAM-8 untouched (ALL transactional mail is sent by PrimeBrick in every mode).

### 1.7 Support surfaces — unchanged

check-email/check-username, password-policy, config, translations, invitations
revoke/resend, users/orgs/roles admin CRUD: all ours per census A.5/A.8. The
admin-plane dual-write becomes SINGLE-write to the admin adapter (kratos admin
API in supplied) — the anti-lock-in adapter living in exactly one honest place.

## 2. The cookie shape — the one physical decision left

Measured inputs: hydra access token len ~1281 chars expires_in 3599; refresh
present; introspection p50 5.3ms; revocation propagation 34ms; cascade kills
access with refresh.

Candidate shape (design proposal, needs ratification): TWO httpOnly cookies —
`pb_at` carrying the hydra access token, `pb_rt` carrying the refresh token —
SameSite=Lax, Secure, host-only (measured in the early probe rounds: host-only
cookies rebind automatically). The edge extracts pb_at as the bearer for
introspection; /auth/refresh consumes pb_rt server-side and rewrites both.
JavaScript never sees a token — the FE-is-attackable-surface doctrine intact.
Alternative rejected: opaque session id → redis token lookup — adds a lookup
layer that buys nothing over introspection, since introspection is already
the per-request cost we pay (R-IAM-10) and the tokens must exist anyway for
the machine plane.

## 3. What the migration deletes (the exploitation payoff, census C)

- user_passkeys PG mirror + sync-passkeys endpoint + reconciliation machinery
- user_mfa_factor PG mirror + encrypted secret copies
- mfa_challenge_token vault-signed JWT + redis jti parking
- every Casdoor ceremony-cookie replay (webauthn.service.ts:410-504)
- Casdoor token stash in redis
- the dual-write substrate → single admin adapter

## 4. Open decision points for user ratification (receipts inline)

D1 — cookie shape as proposed in §2 (two-cookie bearer vs alternatives).
D2 — the pending-login TTL: how long the password-verified/MFA-pending state
     lives in redis before the login attempt dies (today the mfa_challenge_token
     is 5min per census A.2 — keep 5min?).
D3 — passkey signin identifier-first UX: today signin/begin takes the email;
     kratos passwordless supports the same two-step (measured) — keep
     email-first, or evaluate username-less passkey (discoverable credentials)
     as a later enhancement? Design assumption: keep email-first, no regression.
D4 — session lifetime policy: hydra measured expires_in 3599 (1h access);
     refresh rotation on/off and refresh TTL — to pin in implementation config,
     but the POLICY is product design.
