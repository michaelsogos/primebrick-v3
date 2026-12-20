# Repair plan — cross-lane findings from the polyglot lane measurements (BE proxy + translations + gateway_online robustness)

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
| primebrick-workspace/ai-plans/arch-polyglot-python-microservices.md:4693 | TranslationsService discovery defect — memoized singleton, never re-populates | Finding 1 evidence — verbatim ledger |
| primebrick-workspace/ai-plans/arch-polyglot-python-microservices.md:4867-4869 | cache-control dropped by BE proxy FORWARDED_RESPONSE_HEADERS | Finding 2 evidence — verbatim ledger |
| primebrick-workspace/ai-plans/arch-polyglot-python-microservices.md:4905-4907 | gateway_online frame rejected gen-334, re-registration lost | Finding 3 evidence — verbatim ledger |
| primebrick-workspace/ai-plans/arch-polyglot-python-microservices.md:5086-5138 | race fix ledger — atomic swap in TS message-key-provider (a4548e2) | Finding 3 root-cause partial closure |
| primebrick-be-v3/src/modules/system/translations.service.ts:250,299 | serviceEntities memoized; `(this.serviceEntities ?? discover()).get(probe)` never refreshes on miss | Finding 1 root-cause citation — verified 2026-12-20 |
| primebrick-be-v3/src/modules/proxy/proxy-service.ts:81,398 | FORWARDED_RESPONSE_HEADERS allowlist drops cache-control | Finding 2 root-cause citation — verified 2026-12-20 |
| primebrick-v3-sdk-py/src/primebrick_sdk/message_key_provider.py:44-58 | python refresh() clears keys BEFORE refill, early return on null material | Finding 4 root-cause citation — verified 2026-12-20 |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-20 | grep+read be-v3 translations.service.ts / proxy-service.ts | defects confirmed present in working tree | file:line citations in DOC RECEIPTS | lane BE picks up findings 1-2 when scheduled |
| 2026-12-20 | git show cf87b46 (sdk) | DIFFERENT defect — poisoned-cache fix, NOT the discovery defect | commit message: "legacy entries wrap with cached_at 0" | finding 1 remains OPEN — no overlap |
| 2026-12-20 | read sdk-py message_key_provider.py | python port carries the pre-fix refresh logic (null-material wipeout) | lines 44-58 | finding 4 — polyglot lane territory |

## Status: 🟠 WIP — Plan date: 2026-12-20 14:10 UTC / 15:10 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Finding 1 — TranslationsService discovery never re-populates (BE lane) | ⏳ not done | — | evidence + repair direction below |
| 2 | Finding 2 — cache-control dropped by BE proxy for all bricks (BE lane) | ⏳ not done | — | evidence + decision framing below |
| 3 | Finding 3 — gateway_online frame lost on unknown keygen (fabric/vault lane — root partially closed) | ⏳ partial | — | TS race fixed a4548e2; residual design question below |
| 4 | Finding 4 — python message_key_provider null-material wipeout (POLYGLOT lane — own territory) | ⏳ not done | — | NOT cross-lane: conformance debt vs the corrected TS reference |

---

## Part A — What this plan is

Consolidated handoff of every robustness/correctness defect discovered by the
polyglot lane's end-user measurements (the python brick citizenship waves
exercised the real stack: browser → gateway → BE → brick). Each finding
carries: what it is in practice, evidence with citations, replication steps,
root cause, recommended repair direction, severity. None of these blocks the
platform today — all are robustness/correctness defects, documented for the
owning lanes to schedule. The one finding that WAS urgent (the TS key-refresh
race — production authentication blackout potential) was already escalated
and fixed in session (sdk `a4548e2`) and is NOT here.

---

## Finding 1 — TranslationsService: module discovery runs once per process, never again (BE lane)

**In practice**: a brick deployed independently (or registering its
translation schema after the BE first booted) stays untranslatable — every
translation request for its modules answers `404 Unknown translation module` —
**until the BE restarts**. In production: every independent brick deployment
requires a BE restart to become translatable.

**Root cause** (verified 2026-12-20, `primebrick-be-v3/src/modules/system/translations.service.ts`):
- line 250: `private serviceEntities: Map<...> | null = null` — memoized per instance
- line 299: `(this.serviceEntities ?? (await this.discoverServiceEntities())).get(probe)` —
  once populated, the map is NEVER refreshed; a miss looks up stale data and 404s
- the instance is a process singleton (`new TranslationsService()` inside
  `translationsRouter()`, called once)
- the code comment promises "a service that registers after the first discovery
  is picked up on the next unknown-module resolve" — the implementation does not honor it

**Evidence — the measurement that surfaced it** (ledger W3.2, polyglot plan):
RED genuino misurato: `404 Unknown translation module: 'boilerplate'` while in
the SAME BE process crm answered 200 (362 keys) and herald 200 (217 keys).
The dev measurement required a governed BE restart (`dev-stack.mjs restart be`)
— an operational act, not a repair.

**Replication on the live stack**:
1. pick any running brick with a translations schema (or deploy a fresh one)
2. restart ONLY that brick (or re-register it) — never the BE
3. query `GET /api/v1/system/translations/<brick-code>/<lang>` with an authenticated actor → 404
4. restart the BE → same query → 200 — the restart is the only cure, proving the memoization defect

**Recommended repair direction** (decision belongs to the BE lane): on a miss
in `resolveEntity` (after the parent-strip loop exhausts), re-run
`discoverServiceEntities()` once before surrendering to 404 — debounced or
single-flighted to avoid a thundering herd on genuinely-unknown modules.
Alternative: subscribe to `service_registry` changes over NATS and invalidate.
The single-flight-on-miss variant is the smaller behavioral delta.

**Severity**: correctness/operations — no data loss, no security. Every
independent brick deploy currently implies a BE restart for translatability.

**NOTE — no overlap with sdk `cf87b46`**: that commit fixed a DIFFERENT
translations defect (poisoned Redis cache entries serving raw keys forever —
legacy entries wrapped with a fresh `cached_at`). Both defects live in the
translations subsystem but are independent; this finding remains OPEN.

---

## Finding 2 — cache-control stripped by the BE proxy for every brick response (BE lane)

**In practice**: the immutable-caching contract of vite-hashed static assets
(`cache-control: public, max-age=31536000, immutable`) never reaches the
browser through the gateway path — **for TS bricks exactly as for python** —
so browsers revalidate assets that are designed to be cached forever, and any
future cache policy a brick deliberately emits is equally dropped.

**Root cause** (verified 2026-12-20, `primebrick-be-v3/src/modules/proxy/proxy-service.ts`):
- line 81: `FORWARDED_RESPONSE_HEADERS = ["content-type", "etag", "content-disposition", "content-length", "x-conversation-uuid"]` — closed allowlist
- line 398: the forwarding loop copies ONLY allowlisted headers from the brick response to the client
- `cache-control` is not in the list → silently dropped for every non-SSE proxied response

**Evidence**: found during the W3.3 citizenship re-anchoring (polyglot plan ledger):
the citizenship spec originally probed cache-control on the asset path; the
probe was REMOVED from citizenship because it would condemn every brick for
what no brick controls — the drop happens in the platform proxy, uniformly.

**Replication on the live stack**:
1. request any brick static asset DIRECTLY (bypassing the BE proxy, e.g. the brick's own port) → observe `cache-control` present
2. request the SAME asset through the gateway path `/svc/<code>/...` → `cache-control` absent, all other allowlisted headers present
3. comparison is uniform across TS bricks and the python brick — platform behavior, not brick behavior

**Decision framing** (belongs to the BE lane — NOT a mechanical fix):
forwarding cache-control is correct for static assets but dangerous as a
blanket rule for API responses — a brick emitting an over-eager cache policy
on dynamic data would poison shared caches. Candidate shapes:
(a) forward cache-control only for responses the brick already marked with
immutable/etag semantics; (b) forward it verbatim and make bricks responsible
for their own caching doctrine; (c) gateway-owned policy table per path class.
This is a platform caching-doctrine decision, not a bugfix-and-forget.

**Severity**: performance/correctness — the platform works; browsers do extra
revalidation round-trips on every asset load through the gateway.

---

## Finding 3 — gateway_online frame lost on unknown key generation (fabric/vault lane — partially closed at the root)

**In practice** (observed 2026-12-20 01:02, python brick log):
`service.gateway_online frame rejected: MESSAGE_KEY_GENERATION_UNKNOWN: no key for generation 334` —
the gateway restart announcement arrived sealed with a key generation the
brick did not have yet (rotation just happened); the frame was dropped and
**the re-registration for that restart was lost** — the brick only
re-registered at the NEXT gateway announcement. Worst case shape: gateway
restarts exactly once right after a key rotation → the brick stays
unregistered until the following event.

**What is ALREADY fixed**: the TS-side root weakness — `refresh()` wiping
valid keys during reactive re-reads — is closed (sdk `a4548e2`, atomic swap,
spec 8/8, conformance 25/25 x3). The dev-stack evidence pre-fix:
exactly 1 frame lost per rotation on the python brick (27 rotations, 27
distinct boundary generations); post-fix rotation crossed with zero errors.

**What remains OPEN — the design question**: even with perfect key refresh,
a frame that arrives BEFORE the brick learns the new generation cannot be
decrypted at all — reactive refresh is necessarily after-the-fact, and the
dropped frame is never retried. The re-registration semantics depend on the
gateway re-announcing. Candidate directions (decision belongs to the fabric
lane): (a) on unknown-generation, queue the undecryptable frame and retry
after the reactive refresh completes (bounded queue, drop oldest); (b)
gateway re-broadcasts gateway_online on a cadence while registry drift is
observed (self-healing heartbeat of announcements); (c) accept as-is — the
blast radius is bounded by the next scheduled heartbeat/announcement cycle.
The python sdk-py mirrors the same drop semantics today (reactive refresh
exists — `message_key_provider.py:21-40` — but the in-flight frame is still
dropped), so whatever the TS reference decides, python follows by conformance.

**Replication on the live stack** (delicate — involves a real rotation):
1. force or wait for a key rotation; restart the gateway within seconds of the rotation completing
2. watch any brick's log for `MESSAGE_KEY_GENERATION_UNKNOWN` on the gateway_online subject
3. query the service registry: the brick's row keeps the OLD boot generation until the next announcement

**Severity**: robustness — bounded self-healing today; the window is the time
to the next gateway announcement. No data loss.

---

## Finding 4 — python message_key_provider: null-material wipeout (POLYGLOT lane — own territory, conformance debt)

**In practice**: if the vault reader answers null/fails transiently during a
refresh, the python brick's key map is LEFT EMPTY — `refresh()` clears the
keys BEFORE reading the outcome (`message_key_provider.py:46-49`:
`self._keys.clear()` then `if not material: return`). All inbound
verification fails until a later refresh succeeds (self-healing via reactive
re-trigger, debounced 30s). This is the EXACT defect class fixed in TS as
`a4548e2` — the python port was written mirroring the pre-fix reference.

**Key difference from TS**: the interleaving race window does NOT exist in
python — the refill loop after `clear()` is fully synchronous, and asyncio
never interleaves inside it. Only the deterministic null-material wipeout
applies — but that one is fully deterministic and needs no timing at all.

**Why it is in this plan despite being polyglot territory**: consolidated
here for completeness of the key-robustness picture; the repair itself is a
conformance port of the already-ratified TS fix (temp map + atomic swap,
early return before any mutation) — small, governed, belongs to a polyglot
micro-wave, NOT to the cross-lane handoff. Candidate: ledger it in
arch-polyglot-python-microservices.md as the next micro-wave and close it
with the standard RED-GREEN-prova-del-9 cycle.

**Replication**: unit-level — install a provider with a reader that answers
valid material, then flips to null; assert keys survive the null read. The TS
vitest spec written for `a4548e2` is the ready-made oracle to port.

---

## Part B — what the polyglot lane verified before handoff

- findings 1-2 citations re-verified in the be-v3 working tree 2026-12-20 (file:line above)
- cf87b46 inspected — independent defect, finding 1 untouched
- python key provider read end-to-end — finding 4 confirmed present
- NO be-v3/fe-v3/vault files were modified by the polyglot lane — evidence-gathering reads only

## Finding 5 — sdk logger meta-rendering: Bun.inspect non può produrre il contratto byte-exact ratificato (lancelot/sdk migration lane)

**Scoperto:** 2026-12-20, oracle-repair wave della lane poliglotta-python (§13.95 del piano arch-polyglot-python-microservices).

**Fatti misurati, non opinioni:**
1. Il commit sdk `e755b44` (2026-12-20 14:51, "purge node:fs/path/url/module/crypto") ha convertito il meta-rendering del logger da `util.inspect` a `Bun.inspect` — conversione coperta da ratifica R.26f (purga node:x).
2. `Bun.inspect` con output colorato produce byte patologicamente diversi dal contratto ratificato — sonda eseguita in sessione (identica con opts node-shaped e plain `{colors:true}`, quindi nessuna configurazione la corregge):
   - reset ridondanti annidati `\x1b[0m\x1b[32m\x1b[0m\x1b[32m` prima di ogni stringa
   - punteggiatura dimmed `\x1b[2m:\x1b[0m` su ogni chiave
   - virgolette doppie invece di singole (anche con colori spenti — differenza intrinseca, non solo ANSI)
   - array compattati single-line `[ 1, 2 ]` invece del multiline del contratto
3. Il contratto golden logger-format (spec/logger-format-contract.spec.ts, 10/10 verde) codifica il formato node-era: multiline indent-2, virgolette singole, colori 39-reset puliti. **Python lo implementa byte-exact — 15/15 verde. Il TS ora lo viola — 12/15, esattamente i 3 casi meta.**
4. La matrice di compliance mostra l'inversione pubblica: `logger-format | - | +` — il tribunale condanna l'implementazione di riferimento. Oracle suite rossa su esattamente 2 test (ts column + ts census) — vero positivo, NON rumore: enforcement corretto in piedi finché non si ripara.

**Perché non è ri-consacrabile il golden al formato bun:** il formato bun è rumore intrinseco del runtime (non progettato, non stabile semanticamente, non implementabile sanamente in python/C#). Un contratto polyglot byte-exact dev'essere un formato PROGETTATO — la dottrina del tribunale è "misurato contro vettori language-neutral, mai contro il runtime".

**Riparazione proposta (chi la esegue decide l'utente):** piccolo formatter deterministico nel logger sdk (30-50 righe) che produce il formato del contratto corrente per oggetti plain JSON-shaped — il contratto node-era È già di fatto un formato progettato: deterministico, leggibile, implementabile in ogni linguaggio (python lo dimostra). Zero evoluzione di contratto necessaria, zero impatto python, TS torna verde. Alternativa scartata: vendorizzare node:util.inspect (enorme, contraddice la purga ratificata).

**Stato:** APERTO — decisione utente pendente su chi esegue (lane migration vs lane poliglotta vs altra).
