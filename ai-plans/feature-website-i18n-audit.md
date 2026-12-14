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
