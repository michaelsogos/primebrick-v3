# bugfix — jsonSchemaCheck rejects ext-json bigint integers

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
| core/src/field-validation.ts:622 | `checkFieldValue` precedent: "ext-json wire decodes integers as bigint — accept and compare" (`const num = typeof value === "bigint" ? Number(value) : value`) | the SAME codec-awareness is the correct semantic for `jsonSchemaCheck` — one predicate family, one contract |
| core/src/field-validation.ts:424-426 | `jsonTypeMatches`: `number` requires `typeof value === "number"`, `integer` requires number+isInteger — **bigint rejected** | the exact regression point — wire integers fail type checks |
| core/src/field-validation.ts:486-501 | numeric constraints gate on `typeof value === "number"` — **bigints skip minimum/maximum/exclusive/multipleOf silently** | false-pass hazard, same family — must be codec-aware too |
| ui payload-map-editor.svelte:143 | `map` re-derives via `extJsonParse(value)` — integer literals become bigints on every mutation round-trip | the end-user-visible failure chain: typed `100` → `100n` → invalid never clears |
| ai-plans/bugfix-extjson-bigint-regressions.md (Part B) | "Strict-bigint blast radius beyond webauthn … needs a dedicated audit plan — flagged, not scoped here" | this IS one such blast-radius instance, now confirmed end-user |

## Origin (user directive 2026-11-28)
Found as a pre-existing failure of `payload-map-widget.spec.ts:282`
("template variables") during the task-2 regression net of
`bugfix-customer-form-fields-and-bulk-rule` — PROVEN independent of that
task (stash experiment, identical failure). User directive: "trova il
piano ancora aperto e sposta lì evidenze e dettagli, se non ne trovi uno
va risolto" — no open plan covers the strict-codec numeric blast radius,
so the failure is resolved HERE.

## Status: 🟠 WIP — Plan date: 2026-11-28

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | RED established — `payload-map-widget.spec.ts:282` fails deterministically at line 394 (pre-existing, adopted as the RED specimen) | ✅ done | 2026-11-28 | failure chain verified end-to-end in TIC |
| 2 | root-cause TIC — ext-json round-trip → bigint → `jsonTypeMatches` rejection | ✅ done | 2026-11-28 | see receipts |
| 3 | implement codec-awareness in `jsonSchemaCheck`/`jsonTypeMatches` (type acceptance + numeric constraints + enum/const numeric equality) + core unit tests | ⏳ not done | — | |
| 4 | GREEN in-session — payload-map-widget full file | ⏳ not done | — | |
| 5 | prova del 9 end-user (the spec IS the end-user chain: browser → editor → conformance) | ⏳ not done | — | |
| 6 | ledger + commit + push (core, downstream rebuilds) | ⏳ not done | — | |

---

## Part A — the failure chain (verified)

1. User types `100` into a number-typed const input (payload-map editor).
2. `coerceConst` yields JS number `100` — correct.
3. The document re-serializes (`extJsonStringify`) and `map` re-derives
   through `extJsonParse` (ui payload-map-editor.svelte:143) — the strict
   codec decodes integer literals as **bigint** (`100n`).
4. `payloadMapConformance` → `jsonSchemaCheck(100n, {type:"number"})` →
   `jsonTypeMatches` — `typeof 100n === "bigint"` — **invalid_type forever**.
5. The row's `aria-invalid` never clears; the form stays gated.

## Part B — scope (codec-awareness of the shared predicate)

In scope — the coherent numeric-semantics unit of `jsonSchemaCheck`:
- `jsonTypeMatches`: `number`/`integer` accept bigint (wire integers ARE
  numbers; every bigint is an integer).
- numeric constraints (`minimum`/`maximum`/`exclusive*`/`multipleOf`):
  apply to bigint values (today silently SKIPPED — false-pass).
- `enum`/`const` numeric equality: a wire integer matches its numeric
  enum/const entries (`[100].includes(100n)` is false today — false-fail).
Conversion precedent: `checkFieldValue` line 622 (`Number(value)` —
bounds are JS numbers by construction, precision adequate for validation).

Out of scope (flagged, NOT this plan): the full strict-bigint blast-radius
audit (typeof/arithmetic comparisons across the codebase — the dedicated
audit the closed regressions plan flags as future work); `Decimal` money
semantics inside jsonSchemaCheck; `pathCompatible` (schema-level, no
values).

## VERIFICATION LEDGER
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-11-28 | playwright payload-map-widget -g "template variables" | RED deterministic | test fails at line 394 (`aria-invalid` count 1 after fill 100) — reproduces with task-2 changes stashed | implement |

## CLOSURE — 🟢 DONE (2026-11-28)

### Evidence chain
- **RED (unit)**: new codec-contract test fails pre-fix, 58 others pass.
- **Implementation** (core `field-validation.ts`): `jsonTypeMatches` —
  `number`/`integer` accept bigint; numeric constraints apply to bigints
  (converted once, `checkFieldValue:622` precedent — never silently
  skipped); `jsonValueEquals` numeric-aware `enum`/`const` equality.
- **GREEN (unit)**: `field-validation.test.ts` 59/59; full core suite
  256 passed / 1 skipped; tsc 0; check-standards clean.
- **GREEN (E2E in-session)**: `payload-map-widget.spec.ts` **5/5 passed
  (1.3m)** — the whole file, "template variables" included: filling `100`
  now clears `aria-invalid` exactly as the end-user contract expects.
- **Prova del 9**: the spec IS the end-user chain — real browser, real
  editor conformance, real services (stack fully restarted on the new
  core dist; submit path revalidated server-side by job-handler).

### Incident during verification (resolved, committed)
BE dev server failed to start after the restart: the predev
check-standards gate rejected `entity-router-check-exists.test.ts:68`
(fixture `x.*` keys outside the i18n namespace allowlist — committed in
the previous session's check-exists work). Fixture-only fix (`app.*`),
10/10 tests pass, committed+pushed on be — enforcement working as
designed; the stack survives the turn (all services verified up).

### Task table final
| 3 | codec-awareness in jsonSchemaCheck + unit tests | ✅ done |
| 4 | GREEN in-session — payload-map-widget full file | ✅ done | 5/5 (1.3m) |
| 5 | prova del 9 end-user | ✅ done | the spec IS the chain |
| 6 | ledger + commit + push | ✅ done | core + ws + be(unblock) |
