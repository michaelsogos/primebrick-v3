# Bugfix — E2E persistent profile: zombie session cookie hangs auto-login

## Status: 🔴 OPEN — evidence collected, not urgent (user decision 2026-11-28), workaround known

## Symptom (end-user observable)

Playwright E2E runs fail at login: the `/login` page renders the
"Auto Logging — Valid session found, signing you in…" state and NEVER
progresses — neither redirecting into the app nor falling back to the
credential form. `login-username-input` never appears; every spec using
`loginAsTestAdmin` times out in 5s. Screenshot evidence:
`primebrick-fe-v3/test-results/job-trigger-remote-check-j-775e0-ks-submit-fresh-name-clears-chromium/test-failed-1.png`
(runs of 2026-11-28 ~19:1x).

## Reproduced mechanism (evidence, not hypothesis)

1. The E2E Edge profile (`D:\git\primebrick\temp\pw-edge-profile`) persists
   cookies across runs BY DESIGN (AI model Cache API survives).
2. A successful run logs in as the ephemeral `e2e_test_admin`; teardown
   DESTROYS the user row — but the session/refresh cookie remains valid
   server-side (or at least valid enough that `POST /api/v1/auth/refresh`
   succeeds → "Valid session found").
3. Next run: auto-login refreshes as a GHOST identity, then the post-refresh
   flow (user data / shell boot) hangs or limps forever — the login page
   never falls back to the form.
4. Proof of the mechanism: clearing the profile cookies
   (`launchPersistentContext` + `ctx.clearCookies()`) makes the very next
   run pass login in seconds — verified 2026-11-28. A fresh browser instance
   (no cookies) also works: `refresh` → 401 → form visible immediately.
5. Amplifier: an INTERRUPTED run (user interrupt mid-suite) can skip/abrade
   teardown, worsening the zombie state.

## Why it matters

The persistent-profile reuse model (`e2e-browser-session.md`) means EVERY
spec run inherits this poisoned state once it occurs — suites go red for
infrastructure reasons, masking product signal. It cost ~1h of diagnosis
in the remote-check session because the first failures were misread as
IPv6/vite issues.

## Secondary related evidence (same session)

- After `node_modules/.vite` purge, the first run overlaps vite dep
  re-optimization ("optimized dependencies changed. reloading" in fe.log):
  pages render blank mid-run. First run after a purge is noise — re-run.
- FE dev binds `::1` only BY DESIGN (doc) — probe `localhost`, never
  `127.0.0.1`; the inverse diagnosis is a red herring.

## Workaround (validated)

```js
// one-shot, in primebrick-fe-v3 (has @playwright/test):
const ctx = await chromium.launchPersistentContext("D:/git/primebrick/temp/pw-edge-profile", { channel: "msedge", headless: false });
await ctx.clearCookies(); await ctx.close();
```

## Candidate fix directions (to be decided when picked up)

1. **BE-side**: user deletion must invalidate that user's sessions/refresh
   tokens — verify whether it already does and the leak is elsewhere
   (Casdoor-side session?). This is the ROOT fix and possibly product-relevant
   beyond tests (deleted/disabled users keeping live sessions!).
2. **Login page resilience**: auto-logging must time out / error-fallback to
   the credential form when the post-refresh boot fails or hangs — a real
   product hardening independent of tests.
3. **Test-infra hygiene**: `global.setup.ts` could proactively clear the
   profile cookies (cheap, deterministic) or validate the session before
   reuse. Least valuable if 1/2 land, but zero-risk.

## STOP-gate note

Do not start here — when picked up: write the failing E2E-first reproduction
(a spec asserting auto-login falls back to the form within budget when the
refreshed identity is invalid), then fix at the chosen layer.
