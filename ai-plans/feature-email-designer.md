# EMAIL DESIGNER — visual editor in-house per template MJML sezionati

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

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| user mandate 2026-12-10 | "NUOVO TERZO PIANO, vogliamo il designer in-house, ovvero la gestione con preview a visual editor 3 TINY EDITOR (capiamo se abbiamo qualcosa e cosa usare) diviso già in sezioni (H,C,F) indipendenti e con relativi save o action (ad esempio per selezionarne uno già esistente o un assistente ai creativo), repl preview e try send per prove empiriche e sheet dei dati da interpolare dummy per il test" | scope definition — verbatim |
| feature-user-locked-event-transactional-email.md § TIC round 4 P5 | FE editor landscape greenfield totale — zero rich-text editor oggi | punto di partenza empirico |
| npm registry probe 2026-12-10 | grapesjs-mjml 1.0.8 BSD-3-Clause, maintained (modified 2026-10-29); grapesjs MIT 0.23.x | candidato primario visual editor MJML |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-10 | grep editor deps FE | greenfield — nessun editor esistente | TIC round 4 P5 piano user-locked | TIC editor options |
| 2026-12-10 | npm view grapesjs-mjml/grapesjs | candidato vivo e licenza-compatibile | BSD-3-Clause/MIT, modified recente | decisione utente |

## Status: ⚪ TODO — Plan date: 2026-12-10 / creation

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC — editor options census: grapesjs+grapesjs-mjml deep-eval (licenza dettagliata, plugin quality, output mjml fidelity, integrazione Svelte), alternative (editor custom minimale textarea+preview live, altri builder OSS) — probe reali in browser | ⏳ not done | — | la scelta editor è LA decisione architetturale del piano |
| 2 | TIC — designer UX design: 3 editor indipendenti H/C/F + section picker (select existing) + preview live + try-send + dummy variables sheet — mockup/flow proposto all'utente | ⏳ not done | — | requisito verbatim in receipts |
| 3 | TIC — dove vive il designer: nuova pagina FE `/system/emailsender/designer` + backend endpoints (preview render endpoint in emailsender, try-send lane, section CRUD entity-driven) | ⏳ not done | — | riuso entity CRUD esistente vs pagina custom |
| 4 | Ratifiche utente: scelta editor, UX flow, scope MVP vs full (AI assistant creativo fase 2?) | ⏳ not done | — | mai indovinare |
| 5 | S-A spec RED → implementazione → prova del 9: utente edita footer nel browser, vede preview reale renderizzata, try-send arriva in sender_log/inbox test | ⏳ not done | — | wrapper completo |

## Visione utente (verbatim distillato — mai perdere)

Editor visuale per le email transazionali diviso in **3 editor indipendenti** per le sezioni Header/Content/Footer. Ogni sezione: save proprio, action per selezionare una versione esistente dalla library di sezioni riusabili, eventualmente assistente AI creativo. **Preview live reale** (render MJML→HTML vero, non mock), **try-send** per prove empiriche (mail di test vera), **sheet dei dati dummy** per l'interpolazione delle variabili nei test. Risultato: il "designer di casa" che rende la cura delle mail un atto interno di prodotto, non un intervento sul DB.

## Dipendenze

- **Prerequisito architetturale**: la pipeline MJML sezionata di `feature-user-locked-event-transactional-email.md` — il designer edita le sezioni, che devono esistere come entity. Sequenza naturale: prima la pipeline (o almeno lo schema sezioni), poi il designer.
- L'AI assistant creativo si aggancia alla smart-component doctrine FE esistente (Smart components in FE AGENTS.md) — valutare in TIC.

## Note di confine

- NON scope: migration dei 6 template legacy e la catena lockout evento→mail (piano user-locked), il ticketing/kanban (piano futuro separato).
- Il designer lavora su `email_template_sections` + preview/try-send endpoints — la modifica del motore render non è qui.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
