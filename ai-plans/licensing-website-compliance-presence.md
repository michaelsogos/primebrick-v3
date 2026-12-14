# Website public compliance presence — landing/section on primebrick.dev (IMPORTANT, FUTURE)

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
| <fill in at activation> | | |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-09 | user directive | ✅ recorded | "esiste un repo per ASTRO … questo dettaglio sulle certificazioni molto importante per il progetto, da menzionare seriamente, è un future project in cui tracciamo tutto" | activation when engine artifacts exist |

## Status: ⚪ TODO — IMPORTANT but FUTURE — Plan date: 2026-12-09 / stub, deliberately not started

> **Activation precondition:** the licensing compliance engine
> (`licensing-compliance-engine.md`) must have produced real artifacts
> (THIRD-PARTY-NOTICES, SPDX SBOM, attestation data, OpenChain program state).
> This project PRESENTS verified facts — it must never run ahead of the
> substance it displays. Starting it before the engine lands is a violation
> of the honesty constraint in `licensing-compliance-engine.md` Part H.3.

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC at activation: where the compliance/certification story lives on primebrick.dev — landing-page section vs dedicated page vs footer presence; multilingual (6 langs, website i18n conventions) | ⏳ not done | — | user decides placement after seeing options |
| 2 | Design + implement the public compliance surface: truthful attestation, SPDX/OpenChain references, links into license artifacts/notices | ⏳ not done | — | content MUST be generated-from or verified-against engine artifacts, never freehand marketing claims |
| 3 | Spec RED→GREEN + prova del 9 on real deployed/prerendered pages | ⏳ not done | — | website conventions: prerendered static Astro, Cloudflare deploy |
| 4 | Ledger + commits + push | ⏳ not done | — | — |

Related plans: `licensing-compliance-engine.md` (parent substance — H.4),
`licensing-buffers-evidence-remediation.md` (the unknown-license closure affects
what may be truthfully claimed).

---

## Scope notes captured at creation (2026-12-09)

- **Why it matters (user verbatim sense):** the certifications/compliance detail
  is very important for the project and must be mentioned seriously on the public
  site — it is a trust signal for adopters evaluating PrimeBrick.
- **Repo:** `primebrick-v3-website` (Astro, prerendered static, Cloudflare
  Workers deploy, 6-language i18n — `src/i18n/` conventions apply).
- **Content constraints inherited from the engine plan (Part H.3, D9):**
  no logos/certification-mark imagery (trademark exposure); factual process-based
  language only; never warranty-shaped claims. The public page can reference:
  SPDX ISO/IEC 5962 metadata publication, OpenChain ISO/IEC 5230 conformance
  (once self-certification is actually completed — not before), MIT-native
  licensing, full third-party notices availability.
- **Honesty gate:** every claim on the public page must trace to an engine
  artifact or a completed program deliverable. If OpenChain self-certification
  is not yet done, the page says "aligned to" — never "conforms to".
- **Possible shapes (to be designed at activation, user decides):** dedicated
  `/compliance` or `/open-source` page + small landing-page trust block linking
  to it; footer legal line; downloadable SPDX SBOM link.
- **Out of scope here:** the in-app FE shell licenses surface — that belongs to
  the engine plan (Part G), not to the public website.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.


---

## 2026-12-16 ledger-hygiene — TIC reconciliation (feature-website-product-story)

**Cross-link**: il piano e referenziato da `feature-website-product-story.md` item E. Activation precondition INVARIATA (engine artifacts prima di qualsiasi superficie pubblica) — nessuna attivazione implicita, resta FUTURE.
