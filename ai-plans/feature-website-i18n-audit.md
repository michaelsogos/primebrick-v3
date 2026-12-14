# Feature: deep semantic audit de/es/pt/fr home translations (backlog item 2)

## Status: IN PROGRESS — user PROCEED 2026-12-15/16

## Doc receipts
- backlog item 2 `feature-website-home-backlog.md` — tone of agent translations never human-reviewed; structural parity already enforced by specs/i18n-parity.spec.ts
- round-1 precedent: audit found DE KI/AI mixing, PT-BR/PT-PT register mixing, DE gdpr English fragment — all fixed+enforced. Round 2 = frase-per-frase register/meaning/naturalness
- en+it are byte-exact user-ratified — they are the SEMANTIC ORACLE: audit compares de/es/pt/fr meaning against them, never rewrites en/it
- constraint: fixes only for OBJECTIVE errors (grammar, agreement, register mixing, calques, false friends, unnatural literals); taste/judgment goes to user report, never silently rewritten
- constraint: enforced rules stay green — DE KI (except OpenAI/AI Chat), PT-BR seu/sua, keyset parity

## Method
1. extract home-visible strings de/es/pt/fr section by section
2. classify each finding: OBJECTIVE-ERROR (fix) vs JUDGMENT (report to user)
3. spec RED pinning post-fix state for objective fixes
4. implement fixes x langs
5. GREEN + parity spec + inventory + prova del 9
6. ledger + commit + push + findings report

## Restart brief — extraction reproducible
python -c estrae blocchi lingua da src/i18n/translations.ts con regex ^  (lang): \{ in temp/audit-(lang).txt — gia fatto una volta, rigenerare se temp perso. en = oracolo semantico ratificato.

## Priorita audit (highest risk density first)
1. INJECTED copy agent-written mai rivisto: thesis, story, vp, aiNative, gdpr, fle — AUDIT QUESTI PRIMA
2. carried sections (hero/benefits/multicloud/bricks/modularity/realtime/security/posture/compliance/collaboration/openSource/finalCta/banner/nav) — round-1 gia parzialmente setacciate, seconda passata
3. per ogni finding: quote exact string file:section, class OBJECTIVE vs JUDGMENT, proposed fix
4. taste/judgment MAI fixato silently — va nel report utente finale

## Audit checklist per lingua
- agreement genere/numero, articoli, preposizioni
- false friends e calchi dall italiano/inglese
- register consistency (du-form DE gia verificata in vp; tutti-Sie o tutti-du per blocco)
- terminologia: stessa cosa = stessa parola dentro la stessa lingua (precedente: KI/AI)
- anglicismi voluti (builders/operations loanword ratificato) vs anglicismi pigri
- punctuation/typography: apostrofi tipografici, virgolette native, spaziatura francese

## Findings ledger (filled during audit)
| # | lang | section | finding | class | fix |
|---|------|---------|---------|-------|-----|
| session-1 probe meccanici eseguiti — troppi artefatti regex (double-space falsi positivi cross-stringa); metodo affinato: verifica contro oracolo prima di classificare | — | — | — | — | — |
| NEWTON-QUOTE | x6 | openSource quotes | Newton/generosity quotes in inglese IN TUTTE LE LINGUE incluso IT ratificato — se IT le tiene originali e il pattern e citazione-verbatim-con-attribuzione | VERIFY-INTENT user | se citazioni volutamente originali: nessun fix; se IT tradotta altrove: incoerenza |
| BD-AND | es+pt | tech/badge(?) — VERIFY SECTION | uppercase AND inglese dentro stringhe es/pt | VERIFY-CONTEXT | dipende da oracolo en/it |

## Session-1 close (context budget exhausted — resume fresh)
- NEWTON-QUOTE risolto: NON un errore — citazione verbatim×6 incluso IT ratificato, pattern intenzionale. Nessun fix.
- BD-AND (es/pt uppercase AND): FUORI SCOPE home — la stringa vive nella sezione stack/layers di un altra pagina (use-cases?), non nella home. Ledgered come osservazione per un audit esteso futuro delle altre pagine.
- METODO affinato: probe meccanici producono rumore (double-space falsi positivi cross-stringa). Prossima sessione: audit frase-per-frase sulle sole sezioni INIETTATE home (thesis/story/vp/aiNative/gdpr/fle) de/es/pt/fr vs oracolo en+it — estrazione chirurgica per section key, non blocco intero. Poi carried sections. Findings OBJECTIVE -> spec RED -> fix; JUDGMENT -> report utente.
- extraction files in temp rigenerabili col comando nel restart brief.
