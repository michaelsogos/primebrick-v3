# `folder-box` semantics + docs rollout across repos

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
| `primebrick-v3-ui/docs/ai/workflow.md:35-64` | Docs deep-dive mandatory before TIC/TOC; docs first, code second. | Census starts from the governing icon/semantic docs, then verifies code empirically. |
| `primebrick-v3-ui/docs/ai/workflow.md:95-125` | TIC does not modify source; every census/probe belongs to TIC. | This turn is census + user questions only; zero source edits. |
| `primebrick-v3-ui/docs/ai/commit-verification.md:8-33` | Modification turns end in commits; plan updated before commit. | Only the plan file itself is committed in the TIC turn. |
| `primebrick-v3-ui/docs/dev-guide/special-icons.mdx:833-835` | `CUSTOM_ICONS` tuples are the upstream payload; names never collide. | folder-box already registered; semantic rollout must reuse the one name, never aliases. |
| `primebrick-fe-v3/docs/dev-guide/components/dynamic-icon.mdx:25-39` | `DynamicIcon` resolution order and missing-marker behavior. | Every semantic surface resolves through DynamicIcon — the same registry entry serves all repos. |
| `primebrick-workspace/lucide-contrib/CONTRIBUTIONS.md:53-66` | Upstream lifecycle: local fallback until upstream ships. | Semantics can roll out now; fallback removal happens only after upstream ships. |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-07 17:15 UTC | task opened by user | 🟠 TIC census | user: "devi aggiornare anche la doc icons e la semantica in più punti in più repo, trovali tutti e fammi tutte le domande del caso, ad esempio le semantiche" | census all semantic/doc integration points, then ask user |
| 2026-12-07 17:20 UTC | census: kind defaults | ✅ done | `core/src/page-route.ts:24-31`: DEFAULT_PAGE_ICON=`file-box` max fallback; DEFAULT_ROUTE_ICONS list→table-2, detail→text-cursor-input, create→file-plus, page→file-box, dict→table-dictionary | user decides folder-box role vs file-box |
| 2026-12-07 17:21 UTC | census: nav group default | ✅ done | `be module-discovery.service.ts:182`: depth-0 hrefless nav groups default `icon:"box"` | folder-box is literally folder+box — candidate or not, user decides |
| 2026-12-07 17:22 UTC | census: canonical semantic docs | ✅ done | `fe/docs/ai/icon-conventions.md` numbered canonical map (16 rules); deep dive `fe/docs/dev-guide/icon-conventions.mdx`; core `docs/dev-guide/api-reference.mdx` documents DEFAULT_ROUTE_ICONS; ui special-icons.mdx catalog entry ALREADY DONE | docs scope depends on semantic decision |
| 2026-12-07 17:23 UTC | census: other surfaces | ✅ done | tests pinning defaults: `be module-discovery.service.test.ts`, `fe e2e/nav-derive-crm.spec.ts`; RECORD_ICON_VARIANTS plural→singular pair table in EntityRecordSheet; icon-qualifiers `:filled` N/A (open-shape glyph); no user-guide icon docs exist; SEMANTIC_ICONS exec-* unrelated | questions ready |

## Status: 🟠 WIP — TIC census complete, waiting for user semantic decisions

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC census: every icons doc + semantic integration point across all repos (core DEFAULT_ROUTE_ICONS, kind/meta icons, nav, entity metadata, seeds/migrations, user-guide, dev-guide, icon pickers, translations) | ✅ done | 2026-12-07 | ledger rows 17:20-17:23; file-box collision risk surfaced |
| 2 | USER DECISIONS: semantics questions (which surfaces/kinds/entities get folder-box, whether it becomes a kind default, doc scope per repo) | ⏳ not done | — | never guess — user decides |
| 3 | RED specs for approved semantics | ⏳ not done | — | after row 2 |
| 4 | Implementation + GREEN + prova del 9 + commits | ⏳ not done | — | after row 3 |
