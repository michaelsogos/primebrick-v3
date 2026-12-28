# Migration Choreography — Casdoor → Ory (task 7 TIC capstone)

> Every mechanism in this document is **measured**, never hypothesized.
> Receipts: `scripts/ory-iam-probe/migration-transplant.spec.mjs` 13/13 GREEN,
> plan ledger task 7, doc receipts in iam-ory-replaces-casdoor.md.
> Doctrine: invisible migration (zero mass resets, zero re-enrollment),
> non-destructive (user directive 2026-12-28), R-IAM-8 (mail is ours).

## 1. The end-user truth of the migration

A migrated user: opens the login page, types the same email and password as
always, enters the same authenticator code if enrolled — and never knows
anything happened. The single visible cost is structural: **sessions do not
transplant** (platform fact, ory docs) — every user re-logins once after
cutover. No mass password resets, no passkey re-enrollment, no admin resets.

## 2. The four data classes — measured transplant paths

### 2.1 Passwords — API batch import (the mass path)

- casdoor stores `password` + `password_type` per user (`object/user.go`:
  User struct fields Owner/Name/Password/PasswordSalt/PasswordType/Email…);
  measured in dev DB: bcrypt `$2a$10$` byte-standard, plus a plaintext class
  (E2E-created users).
- Transplant: `PATCH /admin/identities` batch (up to 1000/call, doc-measured),
  `credentials.password.config.hashed_password` for bcrypt rows,
  `.config.password` for plaintext rows (kratos hashes on import).
- **Measured GREEN**: casdoor-shape `$2a$10$` hash imported → user logs in
  with the original password, wrong password refused, identity state=active
  indistinguishable from native.

### 2.2 TOTP secrets — SQL transplant in the migration window

- Platform truth: pinned kratos OSS v26.2.0 **cannot API-import TOTP**
  (structs merged in master, unreleased, no OEL gate — source-verified).
- Measured working avenue: direct insertion in the kratos database during
  the controlled migration window, byte-copying the native shape:
  1. `identity_credentials` row: `config = {"totp_url": "otpauth://…"}`
  2. `identity_credential_identifiers` row — **mandatory**, valued with the
     identity uuid, with both `identity_credential_type_id` and `identity_id`
     (measured: without it kratos answers "no TOTP device set up").
- **Measured GREEN**: transplanted secret verifies in the full aal1+aal2
  chain with an independently computed RFC6238 code — the user's
  authenticator app keeps working, zero re-enrollment.
- Extraction: casdoor stores TOTP secrets per user (extraction columns
  verified at pre-flight against the real casdoor schema — see §4).
- Guard: spec checks flip red when a release adds API import — retire SQL then.

### 2.3 WebAuthn/passkeys — SQL structural transplant + rpId configuration constraint

- Same platform limitation, same measured avenue. Byte-shape of the native
  config measured in the lab DB:
  `{"credentials": [{id, flags{…}, added_at, public_key, display_name,
  authenticator{aaguid,sign_count,clone_warning}, is_passwordless,
  attestation_type}], "user_handle"}`.
- **Critical linkage difference from TOTP** (measured): webauthn identifiers
  carry the user's **login identifier** (the composite `login_id` in our
  schema world), because passkeys are a passwordless login method and kratos
  discovers identities BY credential.
- **Measured GREEN**: byte-copied credential is storage-compatible and fully
  admin-visible. Ceremony proof requires the physical authenticator —
  documented limit, bounded by the rpId doctrine below.
- **rpId constraint (doc receipt, verbatim)**: passkeys are bound to the
  relying-party ID; if it changes during migration, passkeys die. Pre-flight
  obligation: the kratos webauthn rpId MUST equal the casdoor-era effective
  rpId (same product domain — configuration, verified in pre-flight §4).
- Extraction: casdoor `user_webauthn.go` credentials — field mapping designed
  at TOC against the real schema; transformation reshapes casdoor's row into
  kratos's native config shape above.

### 2.4 Roles and assignments — extraction, not transplantation

- Measured shape today (`role.service.ts` header): role **definitions** in
  casdoor are thin shells (owner=idp_org, name=idp_role, displayName) — the
  substance (`permissions[]`) is already PrimeBrick-local in `role_mappings`
  and never leaves us.
- Role **assignments** live in casdoor inverted: the Role object carries
  `Users []string` (source-verified `object/role.go`) — extraction iterates
  role objects and reads their users arrays.
- Migration target: the assignment store is PrimeBrick-side (design TOC —
  user_profiles/assignment entity; the JWT roles claim becomes Lancelot's own
  emission, already its job in the measured login orchestration).
- Nothing of roles enters kratos: RBAC is ours by doctrine (STAYS-OURS).

## 3. login_id construction (the composite-key rule — CORRECTED 2026-12-29)

Each casdoor user maps to a composite `login_id = {org}:{username}` where org
comes from `user_profiles.idp_org` (the org resolution the login already
performs today — census task 5). CORRECTION RECEIPT (2026-12-29, R9): the original design used {org}:{email}
built on the wrong assumption that users type email at login. Fact measured
in FE source (LoginForm.svelte:146-155): the login field is USERNAME — real
usernames are not email-shaped (admin, demo). Kratos identifiers are free
strings — the machinery is identical, the key corrects to the typed reality.
Email stays an attribute for the mail/recovery plane (R-IAM-8).
Collision class measured and handled: same
email in two orgs yields two independent identities (task 5 spec 9/9).
The bare email never authenticates (400 by construction).

## 4. Pre-flight census obligations (before any migration window)

1. **Real schema verification**: casdoor version-specific — extract exact
   columns of `user` (password, password_type, password_salt), webauthn
   credentials table, role users arrays, TOTP secret storage. Read-only,
   in the migration rehearsal against a copy, never the live system first.
2. **rpId verification**: compare casdoor-era effective webauthn rpId with
   the kratos-configured one; mismatch = passkeys die = migration STOP.
3. **Class census**: count users per password_type (bcrypt vs plaintext vs
   other), per MFA enrollment, per org — the migration report's denominator.
4. **Orphan/ghost detection**: casdoor users without user_profiles rows and
   vice versa — reconciliation list authored before the window, never during.

## 5. The migration runbook (sequence design)

1. **Rehearsal on a copy** — full extraction+load against a pg_dump copy of
   the casdoor DB and a throwaway kratos, in the lab. Counts reconciliation
   must close before scheduling the real window.
2. **Freeze window opens** — write-freeze on user/role/credential mutations
   (maintenance mode on auth-admin surfaces; logins keep working — casdoor
   stays live read-write for authentication during the window).
3. **Extract** — users (password hash/type, email, org mapping, display),
   TOTP secrets, webauthn credentials, role users arrays.
4. **Transform** — composite login_id construction; plaintext vs bcrypt
   branch; reshaping webauthn rows into kratos-native config; org mapping
   reconciliation against user_profiles.
5. **Load** — batch PATCH import (identities + passwords), then SQL credential
   transplant for TOTP/WebAuthn in the same window.
6. **Verify** — per-class sampling: scripted logins with known test
   credentials per password class, one TOTP verification per enrolled class,
   counts reconciliation report. Failure = rollback design (§6).
7. **Cutover** — Lancelot configuration flips to the ory chain; casdoor stays
   running read-only as fallback evidence for N days, then decommission
   decision (separate act, never implicit).
8. **Post-truth** — users re-login once at first access. No communication
   needed beyond the ordinary release note: nothing else changes for them.

## 6. Rollback design

The migration never mutates casdoor (read-only extraction) and never deletes
anything — rollback = configuration flip back to casdoor + discard of the
kratos loaded data. Zero-data-loss by construction: the worst case is a
migration that never happened, never a damaged source.

## 7. Open decisions for TOC (parked with receipts, user decides)

- **SQL vs API for TOTP/WebAuthn** — recommendation: SQL now (measured),
  retire when the API lands (guard checks flip red). Receipts in plan ledger.
- **Assignment store shape** — user↔role link target entity design (TOC,
  Lancelot territory).
- **WebAuthn ceremony end-to-end proof** — needs a real passkey migration
  rehearsal with a physical/virtual authenticator in the lab before the
  production window (playwright virtual authenticator exists in the e2e
  machinery — the rehearsal uses it).
