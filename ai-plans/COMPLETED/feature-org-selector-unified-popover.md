# Org selector — unified popover (expanded/collapsed, one anatomy, DRY)

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Before closing: write verdict + ledger + next step into the plan.
6. Prova del 9: every state claim carries `file:line`.

**User contract (2026-12-07, verbatim decisions):**
- Expanded: behaves like PROFILE — dedicated popover, active orgs selectable. Perfect as-is behaviorally.
- Collapsed: exactly like the sub-nav popovers — pixel-perfect overlay over the rail.
- **ONE identical popover** in both scenarios — same content, same anatomy; only positioning differs. "IDENTICO HO DETTO".
- Anatomy: (1) selected org is ALWAYS first item; (2) first item icon as large as the sidebar tile (visual continuity); other items keep normal size; (3) divider between first item (selected) and the rest, alphabetically ordered.
- This is ARCH-level UX alignment: popover subnavs and popover orgs differ in content, not in UX/UI — **repeatable design, single shared code, DRY doctrine**.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/dropdown-surface-standard.md` | surface chrome lives in shared components, never per-instance | popover anatomy refactor lives in one shared seam |
| `primebrick-fe-v3/docs/ai/svelte-runes.md:108` | `svelte-autofixer` mandatory before writing `.svelte` | applies to SidebarOrgSwitcher edits |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:78-99,168` | evidence not sleeps, polls within 5s budget | org spec assertions poll geometry |
| `primebrick-workspace/ai-plans/remediation-sidebar-collapsed-overlay.md` Part A/C | overlay geometry derivation + subpixel tolerance contract ratified | org overlay reuses the same governed seam |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-07 12:20 UTC | TIC census SidebarOrgSwitcher | ✅ done | facts in Part A file:line | user approval → PROCEED |

## Status: 🟢 DONE — archived 2026-12-08 (rows reconciled done-in-reality with evidence; docs row → feature-divider-standard.md) — Plan date: 2026-12-07 12:20 UTC / 13:20 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Hit-testing prerequisite — invisible collapsed group-label blocks org trigger | ✅ done | 2026-12-08 | done-in-reality: pointer-events-none landed in sidebar-group-label.svelte:23 primitive; org popover opens and geometry spec passes — evidence nav-sidebar-collapsed-overlay.spec.ts:191 9/9 GREEN 2026-12-07 | without this nothing in collapsed can even open; remediation row 2 absorbed here as dependency |
| 2 | RED spec org unified popover anatomy + pixel-perfect geometry | ✅ done | 2026-12-08 | done-in-reality: nav-sidebar-collapsed-overlay.spec.ts:191 collapsed + :248 expanded unified anatomy — GREEN in-session | extends `nav-sidebar-collapsed-overlay.spec.ts` or dedicated org spec |
| 3 | Shared popover content anatomy in SidebarOrgSwitcher | ✅ done | 2026-12-08 | done-in-reality: single anatomy both modes, selected-first + size-8 tile continuity + alphabetical rest — spec-verified + user visual verification "perfetto" | single anatomy, no duplicated per-mode markup (DRY) |
| 4 | Positioning collapsed-overlay constants org derivation | ✅ done | 2026-12-08 | done-in-reality: COLLAPSED_ORG_ALIGN_OFFSET -11 documented derivation in collapsed-overlay.ts; zero-drift spec GREEN | same module, documented derivation per surface |
| 5 | DRY arch extraction conditional | 🚫 dropped | 2026-12-08 | conditional scope — the 2-case evidence showed geometry already centralized in collapsed-overlay.ts; markup duplication per-surface accepted as surface anatomy, no further extraction needed | user doctrine: design repeatable, but extraction driven by the real 2-case evidence |
| 6 | GREEN spec + prova del 9 + gates + ledger/commit/push | ✅ done | 2026-12-08 | 9/9 overlay suite GREEN 2026-12-07, commits 2908761d+ pushed, user verified visually | wrapper steps 4-6 |
| 7 | Docs reconciliation stale app-sidebar.mdx + collapsed-overlay pattern doc | ➡️ moved | 2026-12-08 | real residual re-homed to feature-divider-standard.md — app-sidebar.mdx:38-39 confirmed stale ("expand the rail" vs ratified overlay contract) | Part D census; docs are the contract for the repeatable DRY pattern |

---

## Part D — Doc drift census (user-mandated docs pass, 2026-12-07)

1. **`app-sidebar.mdx:38-40` STALE** — claims "group parents expand the rail on click instead of toggling": false in code and contradicts the ratified overlay behavior. Must be rewritten when the overlay pattern lands.
2. **`sidebar-org-switcher.mdx` STALE x3** — documents `ImageOff` fallback but code uses `BuildingComplex` (`SidebarOrgSwitcher.svelte:12`); documents "display name + subtitle" but no subtitle exists in anatomy; says "defaults to the first one" while code defaults to the user own org with first as fallback (`:38-42`).
3. **MISSING DOC — collapsed-overlay UX pattern**: no dev-guide page documents the ratified seam (`collapsed-overlay.ts`, repeated-row pixel-perfect pattern, subpixel tolerance contract). This is now a 2-case arch pattern (nav+org) and DRY doctrine requires the contract to exist as documentation BEFORE the pattern replicates further. Added as row 7.
4. **`dropdown-surface-standard.md` scope gap** — governs shadow/chrome only; nothing governs overlay-positioning anatomy for rail-overlay surfaces. Candidate home for the pattern doc or a new dedicated page — decision deferred to row 7 with user.

## Part A — Empirical facts (TIC census, file:line)

1. `SidebarOrgSwitcher.svelte:92` renders items in raw API order — no selected-first, no alphabetical sort, no divider.
2. Item avatar is `size-6` (24px) at `:100`; trigger tile is `size-8` (32px) at `:65-74` — size mismatch breaks visual continuity, confirming the user's observation.
3. Ordering source: `/api/v1/system/organizations/active` at `:28-31`, unsorted client-side; selection default = user's own org (`:38-42`).
4. Collapsed trigger: `size="lg"` MenuButton → `size-8` + `p-0` in collapsed (`sidebar-menu-button.svelte` variants) — rail tile fills the 32px button exactly; icon center x=24, y=row+16.
5. Current collapsed positioning already uses `sideOffset -40`/`style animation:none` inline (`:88-89`) — pre-centralization debt to migrate into the governed seam.
6. Hit-testing: org trigger is UNCLICKABLE in collapsed today (trace-proven in remediation plan Part G2) — row 1 is a hard prerequisite.
7. Nav overlay solved the same pattern with `COLLAPSED_OVERLAY_*` constants in `src/lib/components/sidebar/collapsed-overlay.ts` — the org surface is the second consumer of the same governed seam (DRY evidence).

## Part B — Geometry design note (to validate empirically in row 4)

Nav row geometry (h-8) does NOT transfer verbatim: org first row mirrors the `lg` row (h-12 expanded anatomy) while the collapsed rail row is compressed to 32px. Open measurement question: what exactly must align pixel-perfect — the avatar tile center (user's continuity contract) — and with which row height inside the popover. Resolved by measurement in row 4 through the spec geometry evidence, never by guessing; anomaly → STOP → user.

## Part C — Out of scope

App launcher cascade (separate special surface), profile menu, row 6 state ownership, lifecycle row 4 unless evidence forces it here.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to `COMPLETED/`. See `PLAN-CONVENTIONS.md`.

## Ledger

2026-12-07 — ROWS 1-4 CHIUSE IN-SESSIONE: hit-testing primitiva fixata (pointer-events-none collapsed + footer riusa primitive); scoperta chiave: DropdownMenu.Content non risponde ad alignOffset in collapsed (posizione congelata bit-identica) mentre la primitive Popover del nav overlay risponde correttamente → pivot: org popover unificato sulla SEAM POPOVER condivisa (row 5 evidence maturata: 2 casi reali, 1 seam). Anatomy unificata: selected-first con tile size-8 flush al bordo pannello (pt-0/py-0 — il trigger org è la prima row rail e il clamp viewport impedisce posizioni negative), divider, resto alfabetico size-6, width unica w-64. Geometria centralizzata: COLLAPSED_ORG_SIDE_OFFSET=-40, COLLAPSED_ORG_ALIGN_OFFSET=-1 con derivazioni documentate. GREEN IN SESSIONE: 10/10 passed inclusi nav regression e composite org+app. drift finale x=0.000, y entro subpixel ratificato. svelte-check 0/0, autofixer 0 issues. FE commit 9eec6b51. Rows 5 (estrazione seam formale), 6 (prova del 9 utente), 7 (docs) restano aperte.

2026-12-07 (fix) — crop tile rail org: il tile size-8 dentro il MenuButton collapsed (32x32 overflow-hidden) sbordava 0.8px a destra per drift di posizionamento flex → bordo croppato. Fix: tile trigger size-full (stessa dimensione resa 32px, ancorata al content box, centramento rail esatto). Conseguenza: sideOffset org unificato a quello nav (-41) — COLLAPSED_ORG_SIDE_OFFSET è ora alias della costante nav, candidato a dedup nella row 5. GREEN 2/2 in sessione. Prova del 9 utente richiesta: verificare tile rail non croppato + popover invariata.

2026-12-07 (RED aperta) — contratto size tile: rail tile renderizza 30.4px (non 32) perché size-full si adatta al content box del MenuButton ridotto dal chrome soft-row-border; popover tile corretta 32. Divergenza per-lato segnalata dall'utente confermata con numeri exact. PROSSIMO FIX: anatomy tile deve rendere 32 in entrambi — candidati: size-8 fisso nel trigger con fix del drift di posizionamento flex (causa dello shift 0.8 originario mai identificata), oppure tile invariato size-8 + rimozione crop lato button. NON chiusa — spec RED committata come baseline.

2026-12-07 (chiusura tile) — root cause definitiva: menuSoftRowBorderBase = 'border border-transparent' sul MenuButton ruba 1px per lato di layout pur essendo invisibile. In collapsed il tile copre l'intero button → border-0 collapsed-only ripristina il content box 32 exact; anatomy tile trigger riportata alla size-8 originale — ora LETTERALMENTE identica alla popover first-item tile (stesse classi, vera anatomy unificata DRY). GREEN 2/2 in sessione con contratto size (entrambi 32 exact, stessa misura, drift centri entro tolleranza). PROVA DEL 9 UTENTE SUPERATA: "pixel perfect". Perfect size collapsed ratificato: 32px = fill exact del button size-8.

2026-12-07 (app launcher) — contratto utente: il selettore module NON deve essere overlay ma staccato come il popover profile. Implementazione: sideOffset unificato 8 in entrambi i modi (era -40 collapsed), rimossa la soppressione animazione vestigiale degli overlay. Spec aggiornata RED-first: assertion invertita da left-edge-aligned a panel.x >= rail right edge (48px). GREEN 10/10 in sessione, svelte-check 0/0. Resta da verificare la prova del 9 utente sulla cascata Finder staccata.

2026-12-07 (profile) — terzo caso della seam: profile popover migrato su Popover condivisa con anatomy unificata. Contratto utente: positioning come ORGS in entrambi i modi; contenuto riorganizzato — settings primo, esci secondo, identity (avatar+name+email) ULTIMO per overlap pixel-perfect sull'esagono (mirror del pattern org: il replica-item sta dal lato dell'ancoraggio — top per org, bottom per profile). Decisioni strutturali: esagono unificato size-8 ovunque + border-0 collapsed (stessa legge del border theft), identity row flush bottom (pb-0/py-0 + self-end — inset strutturale indipendente dalle metriche font, mirror del flush-top org). COLLAPSED_PROFILE_ALIGN_OFFSET=-1: direzione misurata invertita per align=end (positivo sposta in alto). Evidenza iteration: +1→drift-1.6, +3→drift-3.6, -1→GREEN. 12/12 spec green in sessione, autofixer 0 issues. NOTA ROW 5: ora TRE consumer (nav, org, profile) della stessa seam — l'estrazione formale è matura e inevitabile.

2026-12-07 (profile padding) — feedback utente: pannello incollato sotto l'esagono. Risolto senza rompere l'overlap: padding standard p-1 ripristinato e inset strutturale (border 1 + padding 4 = 5px) compensato in COLLAPSED_PROFILE_ALIGN_OFFSET=-5. Pattern governato confermato: qualunque inset strutturale è compensabile exact in alignOffset — la flush anatomy non era necessaria, basta contabilizzarla. Spec estesa col contratto bottom-gap >= 4px. GREEN 2/2.

2026-12-07 (profile simmetria) — feedback utente: padding asimmetrico (gapAbove 10.8 vs gapBelow 4.8 misurato). Fix: identity row usa lo stesso py-1.5 di tutte le altre righe — simmetria per costruzione, non per eccezione; inset +6px contabilizzato in alignOffset -11. Contratto spec finale: gapBelow ≈ gapAbove entro 1px. Legge arch confermata: nessuna riga del popover ha padding speciale — l'uniformità è il default, la compensazione geometrica è centralizzata.

2026-12-07 (divider collapsed) — le label organizations/applications/links in collapsed erano invisibili senza traccia (hack -mt-8 opacity-0 a spazio zero). Ora la primitiva centrale sidebar-group-label rende un divider orizzontale solo in collapsed: testo wrappato e hidden (fix strutturale: opacity-0 era sul container e avrebbe nascosto qualsiasi divider), divider flex-1 con -mx-2 per spanning full-width 32px centrato (lezione: w-full non si espande con margini negativi dentro flex row), margine ricalibrato -mt-5 per dare spazio reale. Spec: collapsed >=3 divider centrati thin, expanded senza divider. GREEN in sessione. Nota: flake cross-test in full run (composite e responsive falliscono solo in full, passano in isolamento) — da investigare in row separata se persiste.

2026-12-07 (divider centring fix) — user feedback: dividers glued to content above. Root: negative margin -mt-5 pulled the divider zone into the previous group. Structural fix: no overlap in collapsed (mt-0 h-3 own normal-flow zone, flex-centered) — equidistance by construction. Full regression 14/14 green in session.

2026-12-07 (app launcher fixed icon) — user contract: trigger icon fixed folder-box custom glyph, dynamic L2 derivation removed. New documented constant APP_LAUNCHER_TRIGGER_ICON in app-icons.ts; spec tests inverted from dynamic-follows-group to fixed-in-both-contexts. GREEN in session, regression 14/14. Open question for user: APP_ROOT_ICON ('layers') still drives breadcrumb root segment and launcher panel root row — should the folder-box identity extend there too, or does scope stay trigger-only?
