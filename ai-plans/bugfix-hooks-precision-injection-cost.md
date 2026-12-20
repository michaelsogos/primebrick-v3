# bugfix-hooks-precision-injection-cost — stop-gate falsi positivi + costo token iniezione

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Prova del 9: every state claim carries evidence — non-vacuity mandatory.
6. Before closing: verdict + ledger + next step into the plan.

## Scope (user-ratified 2026-12-20, opzione 1 scelta in chat)
Due difetti degli hook primebrick (infrastruttura enforcement agente):
- **A — stop-gate falso positivo strutturale**: incrocia journal-percorsi con
  sporcizia git SENZA verificare se lo sporco è attribuibile alla sessione.
  Se il file è stato committato (da chiunque) dopo l'ultimo edit registrato,
  l'edit è scaricato e lo sporco attuale non può essere della sessione.
- **B — iniezione protocollo a ogni prompt**: il testo statico PROTOCOLLO
  viene iniettato a OGNI user prompt di OGNI lane — costo token puro, valore
  zero dopo la prima volta (le rules lo contengono già). Re-iniezione corretta
  solo dove la memoria decade: primo prompt della sessione + post-compaction.

## DOC RECEIPTS
| doc:line | what it says | how it applies |
|---|---|---|
| primebrick-stop-gate.mjs:1-9 (commento testa) | "scoped to what THIS session actually touched (journal-based — foreign lanes' in-flight state never triggers the gate)" | l'intento dichiarato è già corretto — l'implementazione non lo realizza: il bug è misurato contro il suo stesso contratto |
| primebrick-stop-gate.mjs (check 1, dirtyMine) | incrocio per solo path: file in journal ∩ dirty in git → violazione | il punto esatto del difetto: nessuna verifica che il MIO edit sia ancora non-committato |
| journal carefree-crowberry.jsonl entry 2026-12-18T13:37:16Z | `tool:edit file_path:scripts/dev-stack.mjs` | la prova del meccanismo: edit legittimo di 2 giorni fa, committato allora |
| git log dev-stack.mjs: 0db6ebf @1797719105 (2026-12-19 23:25) | ultimo commit sul file POSTERIORE al mio ultimo edit journal (@1797601036) | la scarica è calcolabile deterministicamente via `git log -1 --format=%ct -- <file>` |
| devin docs lifecycle-hooks.mdx — PostCompaction | "Fires after context compaction completes successfully. Use this for re-injecting context that may have been lost" | l'evento esiste nel CLI: la re-iniezione post-compaction è supportata, va registrata |
| devin docs lifecycle-hooks.mdx — Stop Warning | "stop hooks that block can cause the agent to loop" | il loop di 3 blocchi sul falso positivo è il costo documentato — il fix precisione lo estingue alla radice |
| bugfix-stop-gate-stdin-hang.md (piano chiuso) | generazione precedente degli hook nel repo; nota collaterale su classifier rumoroso | il repo hooks/ contiene la generazione VECCHIA — la canonizzazione in repo è parte dello scope (commit governed impossibile altrimenti) |
| wire-hooks.cjs | installer che riscrive cfg.hooks in config.json | il wiring PostCompaction va aggiunto lì e rieseguito — idempotente, con backup |

## Design (TIC completo, niente domande aperte)
**Fix A — scarica per commit posteriore.** Per ogni file F nell'incrocio
journal∩dirty: `lastEdit(F)` = max ts journal per F; `lastCommit(F)` =
`git log -1 --format=%ct -- F` nel repo. Se `lastCommit >= lastEdit` →
scaricato (lo sporco attuale è per costruzione non-mio: i miei edit sono in
HEAD). Altrimenti violazione. Semantica corretta in shared-checkout (commit
altrui spazza anche il mio lavoro in HEAD = dovere scaricato) e in lane-clone
(lo sporco estero non esiste proprio). Errore git → conservativo, resta flaggato.
Stessa logica per i piani ai-plans.
**Fix B — iniezione a novità.** prompt-context.mjs gestisce UserPromptSubmit +
PostCompaction con stato per-sessione: protocollo completo SOLO al primo
prompt della sessione e a ogni PostCompaction; lista piani-caldi SOLO quando
l'hash della lista cambia rispetto all'ultima iniezione (informazione dinamica:
costo solo quando c'è novità, mai ripetizione). Wiring: PostCompaction
registrato in config.json via wire-hooks.cjs aggiornato.
**Canonizzazione.** Gli hook vivono solo in AppData — mai versionati, regressione
invisibile possibile (già successo: il repo ha la generazione vecchia). Il repo
primebrick-workspace/hooks/ diventa la sorgente canonica nuova generazione +
fix; AppData resta la copia deployata. Seam di test: PRIMEBRICK_HOOKS_HOME e
PRIMEBRICK_WS_ROOT overridabili via env, default invariati.

## Spec RED end-user (hooks/spec-precision.test.mjs — harness eseguibile)
- S1 scarica: journal edit F @T + commit F @T+1 + F dirty ora → gate PASSA
- S2 vero positivo: journal edit F @T + F mai committato + dirty → gate BLOCCA commit-missing
- S3 iniezione: 1° prompt sessione → protocollo presente; 2° prompt → assente;
  PostCompaction → presente di nuovo; piani-caldi ripetuti solo se cambiati
- Non-vacuity già misurata in produzione: 3 blocchi su file straniero in questa
  sessione (stop-gate-state.json) + harness RED contro hook correnti prima del fix

## Prova del 9 end-user
1. stop-gate reale con sessione reale (carefree-crowberry) e dev-stack.mjs
   sporco straniero → deve PASSARE (pre-fix: bloccava, evidenza i 3 blocchi)
2. il prossimo user prompt di QUESTA sessione deve arrivare SENZA il blocco
   PROTOCOLLO ripetuto — osservabile direttamente in conversazione

## Tasks
| # | task | status | evidence |
|---|---|---|---|
| 1 | TIC + piano | ✅ | receipts sopra, scarica reale verificata numericamente |
| 2 | canonizzazione hook in repo + spec RED eseguita contro hook correnti | ✅ | RED misurata: 4 fail (S1 scarica, S2-naming, S4 ripetizione, S5 protocollo nel delta) — output in sessione |
| 3 | fix A stop-gate + fix B prompt-context + wire PostCompaction | ✅ | discharge via git-log in primebrick-stop-gate.mjs; novelty-injection in primebrick-prompt-context.mjs; PostCompaction in primebrick-wire-hooks.cjs + config.json riscritta |
| 4 | spec GREEN in sessione | ✅ | 9/9 PASS — output in sessione |
| 5 | prova del 9: gate reale passa su dev-stack sporco straniero | ✅ | run reale sessione carefree-crowberry: gate blocca correttamente sui file della wave ma dev-stack.mjs ASSENTE dalla lista violazioni — falso positivo morto in produzione |
| 6 | ledger + commit path-scoped + push | ✅ | questo commit |

## VERIFICATION LEDGER
- pre-fix produzione: 3 blocchi stop-gate su dev-stack.mjs straniero (non-vacuità in vivo)
- pre-fix harness: 4/9 fail — S1/S2-naming/S4/S5-protocollo (non-vacuità in vitro)
- post-fix harness: 9/9 PASS
- post-fix produzione: gate reale non attribuisce più dev-stack.mjs; attribution corretta sui file propri verificata (blocco genuino pre-commit della wave)
- incidente di lavorazione registrato: git-checkout+mv mal sequenziati distrussero la copia seam-ata dello stop-gate — recuperata da AppData senza perdita; la canonizzazione in repo esiste proprio perché copie non versionate sono fragili

## VERDETTO — CHIUSO (2026-12-20)
Falso positivo strutturale dello stop-gate riparato alla radice: scarica per commit posteriore, semantica corretta in shared-checkout e lane-clone. Costo token iniezione tagliato: protocollo solo al primo prompt di sessione + post-compaction; piani-caldi solo quando la lista cambia. Wiring PostCompaction registrato. Hook canonizzati in repo — la generazione attiva non vive più solo in AppData non versionata. Vecchia generazione (protocol-inject/session-ledger/stop-gate .mjs) preservata intatta: referenziata dal wiring windsurf hooks.v1.json — migrazione windsurf alla nuova generazione è follow-up aperto, fuori scope.
