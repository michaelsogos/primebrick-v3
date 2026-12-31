# Explorer readonly preview per file type supportati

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
| — | seed pianificato, nessuna azione ancora | |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-13 | seed creato per direttiva utente in lane arch-object-storage P2 | ⚪ seed | direttiva verbatim: "i file documento (PDF, DOC, PPT, XLX; etc.) mi piacerebbe poterli aprire in preview, altro piano" — ledgered anche in `arch-object-storage.md` sezione P2 binding | aprire la lane quando l'explorer esiste (dipendenza arch-object-storage S4.x) |

## Status: 🟡 TIC CHIUSA — in attesa decisioni utente Q1/Q2/Q3 — Plan date: 2026-12-13, TIC 2026-12-31

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC: census tecnologie preview read-only per tipo file (PDF nativo browser/viewer, DOC/PPT/XLSX conversione o viewer embed, immagini, testo, video/audio) | ⏳ not done | — | dipendenza: explorer arch-object-storage |
| 2 | Decisione utente: quali file type supportiamo in v1 | ⏳ not done | — | |
| 3 | Design: preview surface nel explorer (data sheet lazy vs full overlay) + pipeline di conversione dove serve (office→pdf? libreoffice headless? servizio dedicato?) | ⏳ not done | — | valutare servizio dedicato di conversione — non appartiene a storage |
| 4 | Spec RED end-user + implementazione + prova del 9 | ⏳ not done | — | wrapper standard |

---

## Scope seed (direttiva utente 2026-12-13)

**Domanda guida verbatim**: HOW TO CREATE READONLY PREVIEW FROM EXPLORER FOR SPECIFIC FILE TYPE WE WILL SUPPORT.

Contesto: l'explorer di arch-object-storage (tree + ELT a filtri, vedi binding P2 in quel piano) deve poter aprire in preview read-only i documenti: PDF, DOC, PPT, XLSX e altri tipi che decideremo. Questo piano è FUTURE WORK — nasce come seed per non perdere il requisito; la lane si apre quando l'explorer esiste.

Note di confine iniziali (da verificare in TIC, mai assumere):
- preview = read-only per definizione; nessun editing in scope
- i bytes passano solo via ticket short-lived (contratto storage) — la preview non è un bypass del serving gate scan_state=clean
- la conversione office→renderable è probabilmente pipeline/servizio dedicato — NON dentro lo storage service; valutare dipendenze (libreoffice headless, servizi commerciali, viewer js-only)
- thumbnails immagini nella card grid dell'explorer sono affini ma NON questo piano (sono parte dell'explorer stesso)
