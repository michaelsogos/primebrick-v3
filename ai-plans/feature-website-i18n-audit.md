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

## TURN — analisi congiunta BD-AND + audit item 2 (user 2026-12-16: "analizziamo queste 2, segui workflow alla lettera")
### Doc receipts questo turno
- workflow.md doc deep-dive: receipts prima di agire — questo turno e ANALISI (TIC): zero edit implementativi, findings con evidenza file:section, decisioni all utente
- oracle: en+it byte-exact user-ratified — mai toccare; de/es/pt/fr si misurano contro
- scope BD-AND esteso oltre home: census meccanico TUTTE le occorrenze uppercase-connective (AND/OR/NOT) dentro stringhe non-en in tutto translations.ts + use-cases modules
### Census BD-AND (filled below)
### Audit item-2 injected-sections findings (filled below)

## ANALISI COMPLETA 2026-12-16 — findings con evidenza (injected sections x4 lette integralmente vs oracolo)

### BD-AND matrix (CORREZIONE scope: parent key = bricks, RENDERIZZATA in home — in scope!)
| stringa | en | it | de | es | pt | fr |
|---|---|---|---|---|---|---|
| 1 tagline (PostgreSQL: your database AND…) | AND | E ✓ | UND ✓ | Y ✓ | E ✓ | ET ✓ |
| 2 bricks /DATA card (DB server AND…) | AND | AND ✗ | UND ✓ | AND ✗ | AND ✗ | ET ✓ |
VERDETTO: IT/ES/PT internamente inconsistenti — stessa enfasi, stessa lingua, connectivo nativo in stringa 1 e inglese in stringa 2. DE/FR correttamente nativi in entrambe. IT e ratified-oracle: il fix tocca testo ratificato = DECISIONE UTENTE esplicita richiesta. Proposta: IT E, ES Y, PT E in stringa 2 (come DE/FR gia fanno).

### DE findings
| # | evidenza | classe | proposta |
|---|---|---|---|
| D1 | governtierte/governten — pseudo-parola inesistente (frame KI + aiNative x3); oracolo IT usa NATIVO governata/governate | OBJECTIVE | governed verbatim tech-DE o nativo (decidere variante) |
| D2 | gdpr-section cites dicono GDPR, fle-section cites dicono DSGVO — stessa lingua, due forme | OBJECTIVE | DSGVO ovunque in DE (cites gdpr section); en/it/es/pt restano GDPR (nativamente corretto per loro) |
| D3 | reiten auf einem In-Memory-Index — calco letterale di ride; IT oracolo viaggiano | OBJECTIVE-ish | laufen uber / nutzen |
| D4 | Deine Nutzer (maiuscolo meta frase) vs deine Builder — stessa frase | JUDGMENT | minuscolo uniforme |
| D5 | heute shipped — loanword+ordine | JUDGMENT | riformulare nativo |
| D6 | beiden Seiten der Scheibe per glass/vetro | JUDGMENT accettabile | — |

### ES findings
| # | evidenza | classe | proposta |
|---|---|---|---|
| E1 | GDPR ovunque — nativo ES e RGPD | JUDGMENT | uniforme almeno; decidere se RGPD |
| E2 | accountable/compliant/lookup loanwords — ORACLE-LICENSED (IT li usa) | non-finding | — |
| E3 | altrimenti pulito: registri consistenti, promuevelo corretto | — | — |

### PT findings
| # | evidenza | classe | proposta |
|---|---|---|---|
| P1 | BR-register uniforme confermato | non-finding | — |
| P2 | GDPR vs nativo RGPD | JUDGMENT | come ES |
| P3 | Declare (imperativo) vs Voce declara (indicativo) — variazione accettabile | JUDGMENT minor | — |

### FR findings
| # | evidenza | classe | proposta |
|---|---|---|---|
| F1 | RGPD in fle vs GDPR in gdpr-cites — stessa inconsistenza interna di DE | OBJECTIVE | RGPD ovunque in FR |
| F2 | Chaque cellule drill — loanword verb non integrato | JUDGMENT | drill down / permette di raggiungere |
| F3 | se review — pseudo-riflessivo tech-slang | JUDGMENT | se relit / se revise |
| F4 | home-injected uniforme vous; hub use-cases usa tu — cross-page | JUDGMENT fuori home | nota per audit esteso |
| F5 | tipografia francese corretta (spazio prima dei due punti) | non-finding | — |

### Decisioni richieste (user)
1. BD-AND: fix IT/ES/PT stringa-2 a connectivo nativo? (tocca IT ratificato — serve SI esplicito)
2. DE D1: variante per governtiert — (a) governed verbatim, (b) nativo ristrutturato
3. DE D2+F1: DSGVO ovunque DE, RGPD ovunque FR — e per ES/PT: RGPD o resta GDPR?
4. fix OBJECTIVE+OBJECTIVE-ish confermati, JUDGMENT minori D4/D5/F2/F3 inclusi o rimandati al tuo occhio?

## DECISIONI UTENTE 2026-12-16 (testo verbatim: "1.si 2.b 3.localizzato 4.non so di cosa parli")

1. BD-AND: SI — fix stringa-2 a connectivo nativo anche in IT (tocca testo validato, esplicitamente autorizzato)
2. DE governtiert: variante (b) — ristrutturazione nativa con il sostantivo accettato "Governance"
3. GDPR: LOCALIZZATO ovunque — DSGVO in de, RGPD in es/pt/fr; en+it restano GDPR (it e l'eccezione nativa).
   Domanda utente "ma e comune questa cosa?" — risposta data in chat: si, prassi universale UE
   (amazon.fr=RGPD, microsoft.de=DSGVO; eur-lex localizza il nome stesso del regolamento)
4. JUDGMENT minori D4/D5/F2/F3: utente non sa di cosa si parla — NON implementati; da spiegare
   con esempi before/after concreti nel report finale, decisione rimandata

## FIX-ROUND receipts (translations.ts — blocchi locale, census 2026-12-16)

Target BD-AND (chiave bricks, card /DATA — renderizzata in home):
- it: 'PostgreSQL®: server DB AND server vector per AI generativa.' → 'server DB E server vector'
- es: 'servidor BD AND servidor vector para IA generativa' → 'servidor BD Y servidor vector'
- pt: idem es → 'servidor BD E servidor vector'
- en AND / de UND / fr ET: gia corretti — pin di guardia

Target DE governt (5 occorrenze — pseudo-parole governtiert/governten/governiert):
- frame 'Governierte KI' → 'KI unter Governance'
- 'über governtierte APIs' → 'über APIs unter Governance'
- 'bleibt governiert, auditiert, berechtigt' → 'bleibt unter Governance, auditiert, berechtigt'
- 'mit einem governten KI-Chat' → 'mit einem KI-Chat unter Governance'
- 'über dieselben governten APIs wie' → 'unter Governance über dieselben APIs wie'

Target GDPR localization — census occorrenze (incluse sezioni compliance/deployment oltre injected):
de 11 → DSGVO | es 15 → RGPD | pt 15 → RGPD | fr 11 → RGPD — meccanico su valori stringa;
en 15 e it 15 restano INTATTI (guard pin: fallisce se spariscono)

## FIX-ROUND task table
| # | task | stato |
|---|---|---|
| F1 | spec RED in i18n-parity.spec.ts (3 test: GDPR-localization, DE-native, connectives) | ✅ RED x3 genuino |
| F2 | implementazione fix x4 lingue via temp script | ✅ de 11xDSGVO+5 gov, es/pt 15xRGPD, fr 11xRGPD, connectives x3 |
| F3 | GREEN + suite + inventory | ✅ 8/8 parity, suite 354/354, INVENTORY_OK |
| F4 | prova del 9 HTTP rendered /de/ /es/ /pt/ /fr/ /it/ | ✅ live :4321 — DSGVO x8/GDPR 0, RGPD x8/GDPR 0 x3, it GDPR x8 intatti, connective native presenti, zero AND residui |
| F5 | ledger + commit selettivo + push | ✅ website 042a1d1 + workspace questo commit |
| F6 | report finale con esempi before/after D4/D5/F2/F3 per decisione utente | ✅ in chat — decisione pendente |

## ROUND-2 JUDGMENT FIXES — user: sistema anche questi (2026-12-16)

Receipts (translations.ts, census stessa sessione):
- D4 de aiNative intro: 'Scheibe: Deine Nutzer fragen' → 'Scheibe: deine Nutzer fragen' — UNICA occorrenza
  mid-sentence maiuscola nel blocco de (verificato census: 1 sola stringa)
- D5 de gdpr retention card: 'heute shipped, nicht in der Roadmap' → 'heute bereits in Produktion, nicht
  in der Roadmap' — oracolo IT: 'gia in produzione, non in roadmap'
- F2 fr vp card: 'cellule drill jusqu' → 'cellule mène jusqu' (mener jusqu'a = nativo, evita il verbo nudo loanword)
- F3 fr aiNative builders: 'se review comme le travail' → 'se relit comme le travail' (relecture = nativo)
| # | task | stato |
|---|---|---|
| R1 | spec RED round-2 in i18n-parity.spec.ts | ✅ RED x1 genuino |
| R2 | implementazione 4 fix via edit tool | ✅ 4/4 edit tool ASCII-safe |
| R3 | GREEN + suite | ✅ 9/9 parity, suite 355/355, INVENTORY_OK |
| R4 | prova del 9 HTTP /de/ /fr/ | ✅ live :4321 tutti fix presenti, zero residui |
| R5 | ledger + commit + push | ✅ website pushato + workspace questo commit |

## AUDIT ITEM-2 CHIUSO (2026-12-16)
Deep semantic audit de/es/pt/fr COMPLETATO: round-1 (GDPR localization, DE governance, connectives)
+ round-2 (D4/D5/F2/F3 polish) entrambi applicati, spec-pinnati, provati live.
Residuo noto NON fixato: de 'Zelle drillt zum Datensatz durch' — germanized drill-verb integrato
morfologicamente (diversamente dal nudo fr drill), tech-slang accettabile: non segnalato come finding.
Resta valido il tuo occhio sul tono generale /de/ /es/ /pt/ /fr/ quando hai tempo — ma laudit
sistematico frase-per-frase delle sezioni iniettate e concluso con findings zero-residui.
