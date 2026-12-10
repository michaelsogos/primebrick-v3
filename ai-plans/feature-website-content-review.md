# R4 — Deep Content Review: audit qualità contenuti sito primebrick.dev

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this plan — this block IS the operative workflow.
2. Fill DOC RECEIPTS before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never memory.
4. Execute only declared scope. Anomaly → STOP → report, max 2 retries.
5. Before closing: verdict + ledger + next step into the plan.
6. Every content claim carries `file:line` evidence.

**Branch**: `feature/investors-rewrite-sources` in `primebrick-v3-website`
(user directive: everything stays on this branch, nothing merged/released).
Ledger commits in this file go to `primebrick-workspace` branch
`feature/nav-virtual-groups-red-specs`.

## DOC RECEIPTS (fill before acting — first turn pre-filled)
| doc:line | what it says | how it applies |
|---|---|---|
| website .devin/rules/workflow.md (full) | plan-first, spec RED before impl, tests-are-deliverables, prova del 9 | every fix wave gets its own RED spec before copy edits |
| fe-v3 copy-tone-of-voice | audience-appropriate copy, no wire jargon | the audit lens itself |
| user msg 2026-12-09 | "per R4 ci vuole un piano apposta, è un argomento importante e grande" | this dedicated plan file |
| investors-page plan R3 ledger | 6-language machinery complete: translations.ts + use-cases modules | content changes propagate ×6 through existing machinery — audit outcomes are cheap to apply |
| empirical census 2026-12-09 | pages: home, investors, contact, thank-you, demo/, use-cases hub + 6 personas; copy: translations.ts (2705 lines) + 8 use-cases modules + common | audit surface inventory in §2 |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-09 | plan created (TIC) | ✅ done | this file; census executed in-session | user ratifies scope/priorities → PROCEED wave 0 |

## Status: 🔵 TIC complete — awaiting user ratification of scope + priorities, then PROCEED wave 0

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 0 | Census completo inventario contenuti (estrazione meccanica tutte le stringhe per pagina × EN canonical) | ⏳ | wave 0 | produces content-inventory.json — audit working set |
| 1 | Audit pass per persona-lens (founder scettico / CTO tecnico / developer implementatore) su home | ⏳ | wave 1 | findings classificati P0/P1/P2 |
| 2 | Audit use-cases hub + 6 persona pages | ⏳ | wave 2 | stessa griglia |
| 3 | Audit investors + contact + thank-you + demo | ⏳ | wave 3 | stessa griglia |
| 4 | Cross-page coherence audit (stesso concetto raccontato diverso) | ⏳ | wave 4 | positioning/facts/numbers consistency matrix |
| 5 | Fix waves per finding ratificato (spec RED → copy ×6 → GREEN → browser → commit) | ⏳ | waves 5+ | one per user-ratified batch |

---

## 1. Charter — cosa è R4

Audit sistematico del **contenuto** del sito (non del codice) con tre lenti,
in ordine di peso per il business:

1. **Founder/CEO scettico** — decide in 90 secondi. Cerca: perché mi conviene,
   quanto costa davvero, cosa rischio, chi ci sta dietro, perché fidarmi.
2. **CTO/architetto tecnico** — valida la credibilità. Cerca: prove tecniche,
   numeri verificabili, cosa succede nei casi limite, exit strategy.
3. **Developer implementatore** — valuta la DX prima di provare. Cerca: quanto
   tempo al primo successo, cosa devo imparare, posso uscire quando voglio.

Quattro classi di finding:

- **MISSING** — domanda che la persona si fa e a cui il sito non risponde
- **WEAK** — risposta presente ma confusa/troppo tecnica/troppo vaga per chi decide
- **EMPHASIS** — contenuto importante sepolto vs secondario in evidenza
- **INCOHERENT** — stesso concetto/fatto/numero raccontato in modo diverso tra pagine

Ogni finding: `file:line` del contenuto oggi + pagina/e dove si manifesta +
severità (P0 conversion-blocking, P1 credibility, P2 polish) + proposta di fix.

## 2. Superficie di audit (censimento empirico 2026-12-09)

| superficie | copy source | note |
|---|---|---|
| home `/[lang]/` | translations.ts hero/stats/multicloud/frontend/postgres/… ~2700 righe ×6 lingue | la pagina di conversione principale |
| investors `/[lang]/investors/` | translations.ts + accordion R2 | audience investors — lens diversa, inclusa per coerenza |
| use-cases hub + 6 personas | src/i18n/use-cases/* (8 moduli + common) | appena completata ×6 — audit qualitativo non ancora fatto |
| contact + thank-you | translations.ts | form conversion endpoint |
| demo/ (virtual tour) | translations.ts demo cards + pagine demo | gap noto: quanto è coperto? |

Lingue: l'audit si fa su **EN canonical** (la sorgente di verità); ogni fix
propaga ×6 con la macchina R3 (spine mandate + subagent) già collaudata.

## 3. Metodo (ogni wave segue questo ciclo)

1. **Estrazione meccanica** — inventory delle stringhe per pagina (script in temp/,
   mai a mano) → working set condiviso nel piano
2. **Audit pass** — lettura con le tre lenti, findings nel piano con evidenza file:line
3. **Presentazione findings all'utente** — classificati P0/P1/P2 con proposta fix;
   l'utente ratifica/corregge/scarta OGNI batch prima dell'esecuzione
   (il copy è voice-of-founder: mai fix non ratificati)
4. **Esecuzione fix ratificati** — wrapper completo: receipts → spec RED byte-exact
   del nuovo copy mandato → implementazione ×6 (subagent per lingue se grosso) →
   GREEN + suite + build → prova del 9 browser → ledger + commit + push

## 4. Domande per l'utente (da rispondere prima del PROCEED)

1. **Scope**: tutte le superfici di §2 o priorità solo home+use-cases (conversion path)?
2. **Lens weight**: l'ordine founder > CTO > developer riflette il target reale, o gli
   investors sono audience primaria anche per il sito pubblico?
3. **Latenza fix**: preferisci vedere i findings TUTTI prima di qualsiasi fix (audit
   completo → batch unico) oppure fix incrementali per wave appena ratificati?
   Raccomandazione: incrementale — valore prima, batch piccoli ratificabili.

## 5. Non-goals

- NON è un redesign visuale/UX (quello è altro piano se serve)
- NON tocca translations.ts structure/i18n machinery (già completa)
- NON riscrive copy senza ratifica utente batch-per-batch
- NON tocca docs.primebrick.dev (superficie separata, altro audit se mai)

## 6. Restart brief

Se una nuova sessione riprende questo piano: leggere Status row + ledger ultima riga,
verificare `git log` website per ultimo hash ledgerato, e riprendere dalla wave
indicata. Ogni wave è self-contained: census → findings → ratifica → fix wrapper.

## Decisioni utente (2026-12-09) — scope RATIFICATO

1. **Scope**: TUTTE le superfici di §2 — trattate tic-toc a turni (una wave per turno, mai big-bang).
2. **Lens weight**: investors ha il suo spazio dedicato (lens investors SOLO sulla pagina investors); tutto il resto del sito è consumer — lens founder/CTO/developer.
3. **Latenza fix**: incrementale e organizzato a turni — findings della wave → ratifica batch → fix nella wave successiva o stessa se banale.

→ Status: PROCEED wave 0 autorizzabile al prossimo turno: census estrazione meccanica inventario contenuti → poi wave 1 audit home.
