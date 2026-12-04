# bugfix-session-ledger-noise — il gate valuta su dati degradati: 57%+ degli eventi sono text-mention

## DOC RECEIPTS
| doc:line | what it says | how it applies |
|---|---|---|
| hooks/session-ledger.mjs:44-46 | classifyPath per regex su path | meccanismo edit — non in questione |
| hooks/session-ledger.mjs:66-74 | test_runs/commit matchano regex ANYWHERE nel command string | il punto del difetto |
| devin lifecycle-hooks.mdx:95 | tool_response = { success, output, error } — l'OUTPUT del tool è nel payload | abilita la classification evidence-based (opzione B) |
| temp/hookstate/productive-painter.json | ledger reale della sessione corrente | censimento empirico sotto |

## Root cause — PROVATA, non ipotesi

Le regex `/playwright\s+test|vitest(\s+run)?/` e `/git\s+(-C\s+\S+\s+)?commit\b/`
matchano ovunque nella stringa comando — inclusi heredoc payload, grep pattern,
script node inline. Campioni reali dal ledger di sessione:

1. `cat >> ai-plans/arch-reason-field-binding.md << 'PLANEOF'` il cui TESTO di piano
   menziona "git commit" → registrato come COMMIT (mai eseguito)
2. `cat > dal/test/write-once-freeze.test.ts` — la SCRITTURA di una spec il cui
   contenuto cita vitest → registrata come TEST RUN (mai eseguita). Ironia:
   scrivere una spec conta come averla eseguita.

## Censimento empirico (productive-painter.json, span 2026-11-30 → 2026-12-03)

| metrica | valore |
|---|---|
| commit entries | 216 totali — **124 (57%) con firma heredoc/node-inline** |
| commit con "git commit" come comando effettivo in chain | 70 |
| test_runs entries | 405 — 115+ con grep/cat/echo/node-inline nel comando |
| edits | 260 (plausibili per il thread multi-giorno) |

## Il danno vero — non i conteggi, la scarica spuria

Il gate NON guarda i conteggi: confronta ORDINAMENTI (edits dopo ultimo commit,
test run dopo ultimo edit spec). Quindi l'accumulo multi-giorno è quasi innocuo.
Il danno è altrove: **un heredoc di piano scritto DOPO gli edit impl che menziona
"git commit" si registra come commit → l'obbligo di commit risulta scaricato senza
nessun commit reale**. Fail-open per costruzione — esattamente nella direzione
che il gate esiste per impedire. Stesso per test_runs: scrivere il piano con
l'esempio del comando playwright scarica l'obbligo di esecuzione spec.

## Opzioni di fix — DECISIONE UTENTE

**A — anchoring command-shape**: match solo a posizione di comando (inizio o dopo
&&/;/||) + rigetto comandi con firma testo (cat>>, heredoc, node -e).
Pro: semplice. Contro: strutturalmente fragile — un heredoc può contenere
"&& git commit" a inizio riga; shell-text è indecidibile in generale. Rumore
ridotto, non eliminato.

**B — output-signature verification** (raccomandata): il payload PostToolUse porta
tool_response.output (verificato in doc). Un git commit VERO emette
`[branch hash] msg` + `N files changed`; un playwright/vitest vero emette righe
passed/failed; un cat-heredoc non emette niente di tutto questo. Classification
per evidenza di esecuzione, immune alla forma del comando.
Contro: output nel payload potrebbe essere troncato — da verificare con una probe
empirica come primo passo del TOC. Rischio basso, impatto alto.

**C — ibrida A+B**: anchoring come pre-filtro cheap, output come prova.

## Nota secondaria
Il file ledger accumula l'intero thread multi-giorno (Nov 30 → Dec 3) — innocuo
per gli ordinamenti ma cresce; eventuale rotation per data è igiene, non bug.

## Tasks
| # | task | status | evidence |
|---|---|---|---|
| 1 | TIC: root cause + censimento + danno | ✅ | questo documento, campioni reali citati |
| 2 | decisione utente opzione | ✅ | evidence-based pura, niente legacy defense — direttiva utente |
| 3 | TOC: probe payload output + implementazione + RED/GREEN harness | ✅ | probe empirica: output presente non troncato, firme reali confermate, trappola heredoc-nei-commit-veri scoperta (il rigetto-per-heredoc avrebbe ucciso i commit legittimi — conferma che la prova deve essere output, non forma comando). Implementazione riscritta. Harness 8/8 PASS |

## Harness GREEN — casi decisivi (2026-12-03)
| caso | esito |
|---|---|
| commit reale (mention + firma output) | registrato ✓ |
| noise heredoc piano menziona git commit | NON registrato ✓ |
| vitest reale | registrato ✓ |
| scrittura spec citante vitest | NON registrata ✓ |
| playwright reale piped a grep (pattern d'uso reale) | registrato ✓ |
| commit fallito (success false) | NON registrato ✓ |
| playwright --list (collection, non esecuzione) | NON registrato ✓ |

## Edge residuo DICHIARATO (non fixato — valutato trascurabile)
grep/tail con il nome-literal del runner nel pattern E firme di risultato in output
può registrare un falso run (es. grep -E "playwright test" results.log). Non è il
pattern d'uso osservato (si greppa "passed|failed", non il nome del runner) —
documentato, non eliminato. Direzione fail-open residua MA molto più stretta:
richiede coincidenza mention+firma, non basta più il testo.

## PROVA DEL 9 LIVE — CHIUSO (2026-12-03)
Sul ledger reale della sessione corrente, dopo l'attivazione del fix:
- commit entries: ESATTAMENTE 1 — il commit reale del fix stesso (chain mista
  heredoc+commit, firma [branch hash]+files-changed in output) ✓
- test_run entries: 0 — nessun test eseguito, nessuno registrato ✓
- noise ADVERSARIAL appositamente costruito (file di testo contenente firme false:
  "Test Files 3 passed", "[develop a1b2c3d4]", "5 files changed" nel testo):
  ZERO entries — la classification legge l'output dell'esecuzione, mai il
  contenuto scritto. Immune anche a testo avversario ✓
Nota metodologica: la prima verifica automatica della prova ha dato falso negativo
per un bug della VERIFICA stessa (grep sul comando troncato a 120 chars) —
rianalisi corretta ha confermato la classification giusta. Empirical honesty:
anche le probe vanno verificate.
