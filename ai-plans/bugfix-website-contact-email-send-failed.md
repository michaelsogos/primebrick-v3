# Bugfix: primebrick.dev contact form — `email_send_failed` 502 in production

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-website/AGENTS.md:70` | push to `main` triggers Cloudflare auto-deployment | no deploy action possible/needed from a feature branch — and no code change was required at all |
| `primebrick-v3-website/AGENTS.md:76` | NEVER work directly on `main` | respected: zero commits in the website repo this task |
| `primebrick-v3-website/.devin/rules/workflow.md:56` | every governed task runs under an open plan file in `ai-plans/` — the plan is the ledger of record | this file is the ledger of record for the whole diagnostic + closure, written at task end because the root cause turned out operational, not code |
| `primebrick-v3-website/.devin/rules/workflow.md` (tests are deliverables) | behavioral verifications land as final persistent tests, never throwaway probes | no test deliverable applies: there is no code behavior to pin — the defect was a disabled secret value in an external SaaS account, not reproducible by any repo test |
| `ai-plans/PLAN-CONVENTIONS.md` §2-3 | never mark done on intention; COMPLETED only at 100% scope resolution | row 4 stays ⏳ open — plan stays OUT of `COMPLETED/` |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-08 ~12:00 UTC | `curl -X POST https://www.primebrick.dev/api/contact` bogus turnstile token | endpoint LIVE, Turnstile verification works | response `{"error":"turnstile_failed"}` HTTP 400 — proves `TURNSTILE_SECRET_KEY` present and verification executed | isolate failure to the Brevo stage |
| 2026-12-08 ~12:00 UTC | code read `primebrick-v3-website/src/pages/api/contact.ts:123-133` | `email_send_failed` can only originate from the Brevo fetch — both secrets must exist in env (else `server_misconfigured`) | file:line — error mapping table in chat | get the real Brevo error |
| 2026-12-08 ~12:05 UTC | `nslookup -type=TXT` primebrick.dev / `_dmarc` / `<sel>._domainkey` | brevo-code TXT ✅ present, DMARC (brevo rua) ✅ present, `mail._domainkey` ❌ NXDOMAIN under all common selectors (mail/s1/s2/brevo/mx, 8.8.8.8+1.1.1.1) | nslookup output — hypothesis "domain not authenticated" formed | check Brevo dashboard ground truth |
| 2026-12-08 ~12:05 UTC | cloudflare-api MCP `GET workers/scripts` | 🔴 dead end — 403, OAuth grant lacks any workers scope ("reconnect and grant one of: workers-scripts.*") | MCP error payload | fall back to user-assisted evidence |
| 2026-12-08 ~12:10 UTC | user evidence: Brevo dashboard screenshot Domini tab | **ANOMALY — hypothesis dropped**: domain primebrick.dev = "Autenticato" ✅ in Brevo despite missing DKIM record | screenshot in chat | re-rank hypotheses: API key now prime suspect |
| 2026-12-08 ~12:15 UTC | user evidence: Cloudflare Worker observability log | **ROOT CAUSE CONFIRMED**: `Brevo send failed 401 unauthorized API Key is not enabled` — the key value in `BREVO_API_KEY` corresponds to a real but DISABLED key in the Brevo account | log JSON pasted in chat (request rayId a66b877bb907ed1e) | user re-enables the key in Brevo |
| 2026-12-08 ~12:20 UTC | user action in Brevo dashboard | key re-enabled ("riabilitata") | user message | prova del 9 end-user |
| 2026-12-08 12:20 UTC | playwright real browser → `https://www.primebrick.dev/en/contact/`, fill form, real Turnstile token (len 794), click Send | ✅ **GREEN end-user**: success panel "Thank you! Your message has been sent. We'll get back to you soon." — no error banner; renders only on `res.ok` → Brevo accepted the send | browser_evaluate DOM extraction `{successVisible:true, errorVisible:false}` | last mile: mailbox delivery |
| 2026-12-08 ~12:25 UTC | user sign-off "perfetto, chiudi tutto" | end-to-end accepted by user (test message sent to `about@primebrick.dev` with explicit diagnostic text) | user message | close task, ledger, commit |
| 2026-12-08 ~12:25 UTC | `git status` primebrick-v3-website | repo CLEAN — zero code changes, correct: fix was operational (Brevo account state), nothing to commit in any project repo | git output | — |

## Status: 🟡 PARTIALLY DONE — Plan date: 2026-12-08 / CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Diagnose why `POST /api/contact` returns `{"error":"email_send_failed"}` 502 in production | ✅ done | 2026-12-08 | root cause: Brevo API key present in Worker secret but DISABLED in the Brevo account → `401 "API Key is not enabled"`; full evidence chain in ledger |
| 2 | Restore email sending | ✅ done | 2026-12-08 | operational fix, zero code change: user re-enabled the key in Brevo dashboard (SMTP & API → API Keys) |
| 3 | Prova del 9 end-user on production stack | ✅ done | 2026-12-08 | real-browser form submission on `www.primebrick.dev/en/contact/` with genuine Turnstile token → user-visible success panel; user-signed-off delivery to `about@primebrick.dev` |
| 4 | Deliverability hardening: add missing DKIM TXT `mail._domainkey.primebrick.dev` to Cloudflare DNS | ⏳ not done | — | optional but recommended: record value lives in Brevo dashboard (Domini → primebrick.dev); without it Microsoft 365 recipients may junk/reject sender-domain mail. Needs either user DNS action or re-authorized cloudflare-api MCP with DNS scope |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Diagnosis summary (for future reference)

Symptom: `POST https://www.primebrick.dev/api/contact` → HTTP 502 `{"error":"email_send_failed"}`
with a valid Turnstile token.

The endpoint (`primebrick-v3-website/src/pages/api/contact.ts`) is a 4-stage pipeline:
validation → secrets present → Turnstile siteverify → Brevo `POST /v3/smtp/email`.
The error string is emitted only at stage 4, which by elimination proved:
both secrets exist in the Worker env, Turnstile passes, and the failure is Brevo's
API rejecting the call. The exact rejection (`401 unauthorized — API Key is not enabled`)
was visible only in the Worker observability logs, surfaced by the user.

Key learnings:
- Brevo distinguishes key states: "API Key is not enabled" = the key EXISTS in the
  account but is disabled — rules out paste/truncation errors in the Worker secret.
- Brevo dashboard domain "Autenticato" does NOT require the DKIM record to exist in
  DNS (brevo-code TXT suffices for the green state) — but DKIM still governs
  signing/deliverability, hence row 4.
- cloudflare-api MCP in this environment has no Workers scopes — worker log reading
  requires either dashboard access or re-authorization with `workers-scripts`/`workers-tail` scopes.
- No repo test could have pinned this defect: it was external account state, not code behavior.
