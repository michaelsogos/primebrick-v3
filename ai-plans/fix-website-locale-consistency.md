# Fix: locale consistency — DE KI unification, PT BR register, DE gdpr fragment

## Status: ✅ COMPLETE — user mandate "sistema tutto" 2026-12-15

## User mandate + linguistic evidence
"sistema tutto, sul DE dimmi tu se capiscono AI o no di norma. in italia non diciamo IA, siamo piu inglesi diciamo AI"
ANSWER ledgered: Germany is the OPPOSITE of Italy — KI is the native everyday norm (press, government,
EU "KI-Verordnung"); AI is understood by techies only. DE unifies on KI.
Rules: "AI Chat" = cross-locale feature NAME (stays), OpenAI = company (stays), generic usage → KI.

## Findings (audit 2026-12-15)
1. DE gdpr title: "Löschbereit. Audit-sicher. By construction." — english fragment → "Per Konstruktion."
2. PT register mixing: carried sections PT-PT teu/tua (19x) vs BR seu/sua — normalize ALL to BR
3. DE generic AI anglicisms: AI-Assistent, AI-native, AI-Unterstützung → KI-*

## Tasks
| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | spec RED | ✅ | 2026-12-15 | RED genuino 3/5 fail; incidente escape regex heredoc x3 (chr(92) insufficiente — re.sub replacement mangia backslash: lezione ledgered, fix via edit tool) |
| 2 | implement ×3 fixes | ✅ | 2026-12-15 | DE gdpr Per Konstruktion; DE 8 bare-AI → KI (OpenAI + feature-name AI Chat preservati); PT 19 teu-forms → seu-forms |
| 3 | GREEN + inventory + vitest + build | ✅ | 2026-12-15 | parity 5/5; full 344 passed/8 skipped (inventory timeout flaky noto passa isolato 4/4); build green |
| 4 | prova del 9 HTTP rendered | ✅ | 2026-12-15 | /de/: Per Konstruktion presente, zero By construction, zero bare-AI; /pt/: 30 seu-forms, zero teu residue, register BR live |
| 5 | ledger + commit + push | ✅ | 2026-12-15 | hash nel commit |
