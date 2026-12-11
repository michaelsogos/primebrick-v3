# Refactor E2E auth — shared worker session (anti rate-limiter)

> Status: **TIC complete — awaiting PROCEED** · Date: 2026-12-12
> Trigger: suite un-runnable — rate limiter R18 (user bucket 5/300s per account,
> IP bucket 50/300s) vs login-per-test pattern (102 spec files, ~320 login call
> sites). User decision 2026-12-12: **opzione 3 — refactor suite a sessione
> condivisa** ("si terza scelta"). Rejected: (1) dev-config relaxation —
> weakens realism; (2) loopback exemption — attack surface, proxy co-located
> hole. The limiter WORKING is the feature; the suite adapts, never the reverse.

## Doc receipts (read this session, file:line)

- `primebrick-fe-v3/docs/ai/workflow.md` — re-read this turn (re-read obligation
  every turn; TIC empirical, censuses in plan, TOC = transcription).
- `primebrick-fe-v3/docs/ai/auth-session.md` — session model:
  `sessionStorage['user']` mirror with `expires_at` is per-tab; **HttpOnly
  refresh cookie is the only authoritative cross-tab channel**; absent local
  state self-heals via ONE `POST /auth/refresh` (`triggerRefresh` single-flight).
  Login-page boot state machine: local valid → redirect; else refresh once;
  else form.
- `primebrick-fe-v3/docs/ai/e2e-test-users.md` — ephemeral actors minted in
  global.setup, random passwords, deleted in teardown; NEVER the dev `admin`;
  `helpers/admin-login.ts` throws on reserved usernames/empty env.
- `primebrick-be-v3/src/controllers/http/auth/auth-credentialed.routes.ts:199-203`
  — `POST /api/v1/auth/refresh` is `auth: "public"` + `traffic: { ...IP_ONLY }`:
  **refresh counts against the IP bucket (50/300s)**. ⇒ Restoring cookies alone
  moves the wall from login to refresh: every fresh context without the
  sessionStorage mirror pays one refresh. **The sessionStorage injection is
  load-bearing, not optional.**
- `primebrick-fe-v3/src/e2e/helpers/admin-login.ts` — current mechanism: full UI
  login per call (`/login` goto → fill → submit → waitForURL away from /login →
  dismiss enforcer). Contract: "page ends authenticated". Actors via env:
  ADMIN/USER/MFA/COLLAB (dedicated twins already exist for mutation-prone suites).
- `primebrick-fe-v3/playwright.config.ts` — `fullyParallel: true`,
  `workers: MAX_CONCURRENT_CLIENTS` (chromium), edge-ai project `workers: 1`
  with shared persistent Edge session.
- `primebrick-fe-v3/src/e2e/helpers/edge-context.ts:103` — edge-ai relies on
  the **human-authenticated session** in the persistent profile (per-origin
  Session Storage deliberately NOT wiped). Edge auth model is separate and NOT
  in scope — it already reuses, it is not the rate-limit offender.
- Live DB `system.config_entries` (queried 2026-12-12): user bucket
  `auth_public_user_points=5`/`user_duration_sec=300`/`user_block_sec=900`;
  IP bucket `auth_public_ip_points=50`/`ip_duration_sec=300`; escalation ladder
  `[60,300,900,3600]` reset 86400; `behind_reverse_proxy=false`. NO authed_*
  rows live.
- Redis live evidence: `ip_penalty:auth-public:...127.0.0.1` PTTL ~24h —
  escalation state currently active on localhost (must be flushed once before
  verification runs — operational step, not a mechanism change).

## Census (TIC, verbatim counts)

- **102 spec files** import `loginAsTestAdmin`; **~320** login-helper call sites
  total across `src/e2e/*.spec.ts`.
- Auth-SUBJECT specs (login is what they test — must keep fresh-login paths):
  `auth-login-boot.spec.ts` (4 login actions, also logout), `auth-mfa.spec.ts`
  (4, dedicated MFA actor), `auth-passkey.spec.ts` (3), `auth-password.spec.ts`
  (3, per-run makeTestUser subjects), `login-module-budget.spec.ts` (0 direct).
  OAuth suites live BE-side + FE oauth-* specs — review per-file in TOC.
- Logout usage: `auth-login-boot`, `auth-mfa`, `auth-passkey`,
  `nav-sidebar-collapsed-overlay` — logout kills the server-side session ⇒ any
  cached cookie for that actor dies with it (see D5).

## Design (ratify or amend)

### D1 — transparent reuse INSIDE the existing helpers (zero-touch migration)
`loginAsTestAdmin(page)` keeps its exact contract ("page ends up authenticated,
enforcer dismissed"). Internally, per worker process:
1. first call → real UI login (end-user honest path, unchanged), then CAPTURE:
   `context.cookies()` + `sessionStorage['user']` mirror + `expires_at`;
2. later calls → RESTORE: `context.addCookies(captured)` +
   `page.addInitScript` that writes `sessionStorage['user']` BEFORE app scripts
   run, then `page.goto(target)` — boot sees a valid local session: zero login,
   zero refresh, zero auth-public traffic;
3. VALIDATE: after restore-navigation, if the app lands on `/login` (session
   rejected — expiry, logout-by-other-test, rotation), fall back to ONE real UI
   login and re-capture (self-healing, bounded rare).
No spec edits in the 102 files — migration cost ≈ zero, behavior change is
purely internal. `loginAs` stays the public primitive for forced-fresh logins.

### D2 — per-worker admin actors
global.setup mints `e2e_admin_w1..e2e_admin_wN` (N = MAX_CONCURRENT_CLIENTS),
publishes `E2E_ADMIN_USERNAME_W{n}`; each worker process uses
`E2E_ADMIN_USERNAME_W${workerIndex+1}` (env `TEST_WORKER_INDEX`). Math: 1-2
logins per actor per run — user bucket 5/300s never tripped even on rapid
reruns; IP bucket: N worker logins + auth-subject ≈ 20-25 < 50 per 5min window.
Teardown deletes all worker actors (same pattern as today).
Dedicated actors (MFA/COLLAB/USER) unchanged — mutation isolation preserved.

### D3 — what is captured/restored (exact)
- cookies: `access_token` + `refresh_token` (both HttpOnly — `context.addCookies`
  supports the flag; this is browser-state mechanics, not app behavior)
- sessionStorage mirror: key `user` verbatim JSON (contains `expires_at`)
- nothing else — no localStorage, no app state (tests must not inherit UI state).

### D4 — auth-subject specs unchanged
The 5 auth-subject specs keep using `loginAs`/`loginAsTestUser` fresh paths —
their subject IS the login. They already use dedicated/per-run actors. Their
volume (~14 logins) fits the IP budget alongside D2.

### D5 — logout specs
`nav-sidebar-collapsed-overlay` (logout user, not auth-subject) switches to a
dedicated fresh-login path so it never poisons the worker-shared session.
The 3 auth specs already use dedicated actors. If a shared-session test ever
logs out, D1-step-3 self-heals the NEXT test — but the fix is discipline:
logout → fresh actor path, documented in the helper header.

### D6 — enforcement
Extend the static-guard family with a new check: forbid NEW direct login-form
interactions in non-auth specs (`login-submit-button` allowed only in the
5 auth-subject files + helpers). Wired in `pnpm check` next to the wait-budget gate.

## Non-goals

- edge-ai project (human-session model, workers:1, already reusing)
- security brute-force suites (they test the limiter itself — own actors/config)
- token TTL discovery — design is TTL-agnostic via D1-step-3 self-healing
- BE/SDK changes: ZERO — the limiter is correct and untouched

## TOC sequence

1. global.setup/teardown: mint/delete N worker actors + env publication
2. rewrite `helpers/admin-login.ts` internals (capture/restore/validate/self-heal)
3. `nav-sidebar-collapsed-overlay` → fresh-login path
4. static guard + wiring
5. RED-first proof: run the suite batch that failed (44 tests) — before the
   refactor it cannot even pass login; after, GREEN = both spec verification
   AND prova del 9 (the end-user-visible outcome: the suite runs)
6. Redis penalty flush on localhost ONCE before verification (operational)
7. verify auth-subject specs still green (they must be unaffected)
8. ledger + commits (FE only) + push

## Acceptance criteria

- the 44-test jobs/entity/schedule batch GREEN with zero login-per-test
  (observable: Redis auth-public keys show ≤ N+ε new buckets per run)
- auth-subject specs unaffected (green standalone)
- no `waitForTimeout`, no headless, budget doctrine respected in any new wait
- repeated back-to-back runs (2 within 5min) do not trip the user bucket

## Execution ledger

### 2026-12-12 — TOC turno 1: implementazione core committata, restore boot HANG — debugging aperto

- Implementato e typecheck-clean: per-worker actors `e2e_admin_w1..w4` in
  global.setup/teardown; `createE2eWorkerAdminActor`/`destroyE2eWorkerAdminActor`
  in test-users.ts; rewrite completo admin-login.ts (capture/restore/validate/
  self-heal, `loginAsTestAdminFresh` escape hatch); legacy `e2e_test_admin`
  preservato per edge-ai (nessuna regressione fuori scope).
- Redis penalty localhost flushata una volta (operational, sanctioned).
- Baseline no-regression pre-edit: boot-budget 2/2 GREEN — BB-1 1459ms,
  BB-2 1625s dentro budget.
- VERIFICA live run-as-editorial: test1 (fresh login+capture) GREEN 12-13s;
  test2 restore: **boot HANG a `/` — evidence decisiva**:
  `outcome=timeout url=http://localhost:5173/ mirror=true` — sessione valida
  (mirror presente, nessun redirect a /login), ma la shell non finisce mai di
  renderizzare entro 5s. NESSUNA delle due probe (sidebar-nav-group-item /
  login input) appare.
- Ipotesi aperte per il prossimo turno (in ordine): (1) la home `/` per l'actor
  fresco renderizza una shell senza nav-group-items (probe sbagliato per `/` —
  il boot-gate `a[href^="/system/"]` nasce per le module/list page, non per
  home); (2) il boot a `/` attende qualcosa che la navigazione post-login non
  attende (org bootstrap? first-run redirect?); (3) l'init-script interferisce
  con qualche lettura early del sessionStorage. PROSSIMO ESPERIMENTO:
  screenshot/DOM-dump nel ramo failure della validation (ora logga solo
  url+mirror) oppure restore con goto verso una module page nota invece di `/`.
- NOTA BONUS emersa: il per-test cost era 10-13s anche pre-refactor — il probe
  enforcer a budget pieno (5s no-op per actor con dismissed=true) è debt di
  velocità latente nel vecchio path, ora confinato al solo first-login-per-worker.
- STATO: RED onesto, lavoro mid-flight — committato per non perderlo, NON è
  verificato: proibito dichiararlo done. Prossimo turno: fix validation/boot,
  poi 44-test batch come prova del 9, poi guard + ledger finale.
