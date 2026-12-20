# Feature: CTO deep-treatment — la pagina use-cases/cto al livello dev/soc/visionary

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC.
   Writing "verify in TOC" is a protocol violation.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.

## Lane parente e direttiva binding

Lane figlia di `feature-website-usecases-deep-program.md` (U2). Direttiva binding
programma: tutte e 4 le pagine persona ricevono il trattamento profondo, una alla
volta, metodo soc-team: census → anatomy → preview iterata → ratifica → merge
senza perdere l'esistente → spec byte-exact. Visionary-entrepreneur canonizzata
2026-12-20 (commit d998add) — il metodo è rodato, mai reinventarlo.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `feature-website-usecases-deep-program.md` Part D | pipeline per-pagina + lezioni permanenti | questo piano trascrive, non reinventa |
| `feature-website-visionary-deep-treatment.md` (lane completata) | merge binding "senza perdere niente" + correzioni verità = cura | stesso trattamento atteso per cto |
| `primebrick-v3-website/src/i18n/use-cases/pages/cto.ts:34-222` | copy en attuale — input census | ogni claim va sul banco, tabella verdicti sotto |
| `primebrick-v3-docs/scripts/compliance-scan.mjs:1-40` | scanner reale: scansiona 5 repo clonati, ISO/NIS2/GDPR/CCPA, evidence file:line, output JSON | il claim auditor-flow è sostanzialmente VERO |
| `primebrick-v3-docs/scripts/generate-compliance-pdf.mjs` + `generate-vpat-pdf.mjs` | PDF generation esiste in CI | "PDF reproducible" VERO |
| `primebrick-v3-sdk/docs/dev-guide/telemetry-logging.mdx:1-50` + `primebrick-v3-sdk/package.json` (deps `@opentelemetry/*` 1.9.1/2.12.0) | OTel OTLP compatibility layer + async logger con trace correlation REALI | chip OpenTelemetry VERO — e materiale per proof observability |
| `primebrick-us-v3/herald/terraform/main.tf` | terraform provider **docker**, non cloud | "multi-cloud deploy" chip NON supportato come scritto |
| `primebrick-v3-website/src/components/compliance/` (art32-fle, audit-stream, axe-scan, vpat-pipeline proofs) | la compliance lane ha già proof-grade evidence di FLE/audit/scansioni | materiale riusabile per l'anatomy CTO |
| `primebrick-v3-sdk/docs/dev-guide/api-reference.mdx` (citazione ADR-51) | gli ADR esistono come serie numerata ma nessuna collezione pubblica ispezionabile trovata | chip 'ADRs' DUBBIO — verdict debole |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-20 | T0.5 census evidence completo | ✅ done | tabella verdicti Part A sotto — ogni claim con file:line | T1 anatomy → utente |
| 2026-12-20 | iter4 geometria — spec RED 15 fallimenti genuini → implementazione → GREEN 31/31 → prova del 9 browser | ✅ done | commit 8ff328f pushato; misure end-user 1600x900: pagina 8587→7342px, sezioni 1075-1912→850-1189px, factsInGrid false ×7 | ratifica utente finale → T3 |
| 2026-12-20 | iter5c tre-mondi compliance riscritti in lingua professionale (direttiva utente "mai i miei esempi verbatim — descrivilo bene, lo spazio verticale non manca") — spec RED 1 genuino → riscrittura facts+celle ×2 lingue + polish visivo celle → GREEN 31/31 → prova del 9 screenshot | ✅ done | morte frasi chat-verbatim ("certificazioni che loro stesse hanno contratto — mai tutte, HIPAA no"); nuova descrizione completa: home-made controllo-totale-a-costo-totale, piattaforme chiuse certificazione-del-fornitore-mai-i-tuoi-processi, Primebrick evidenza empirica rigenerata | ratifica utente → T3 |
| 2026-12-20 | iter5b compressione testo iniziale tenant-roadmap (direttiva utente "decisamente troppo") — spec RED 1 genuino → compressione en+it → GREEN 31/31 → prova del 9 browser | ✅ done | copy col 1233→944px, sezione 1493→1204px, pagina 9121→8832px; zero perdita di verità: ogni dettaglio rimosso vive già verbatim nei facts ×6 (acceptance test, road-short 2-di-3, enforcement fisico) | ratifica utente → T3 |
| 2026-12-20 | iter5 RESTAURO CANONICO — spec RED 15 genuini → restauro + conversione cqi ×7 → GREEN 31/31 → prova del 9: geometria cto IDENTICA a soc misurata | ✅ done | direttiva utente binding "rimetti come 2 versioni fa — guarda dev e soc — sx e dx si sviluppano in verticale fino a contenuto non a fit". Scoperta root-cause: le recreation dev/soc sono fluide in unità cqi (67 occorrenze in soc audit-trail vs 0 in cto) e le card sono alte-quanto-il-contenuto, mai stirate. Misura comparativa finale: card cto 238-564px vs soc 228-565px — range identici; copy cto 851-1233 vs soc 719-881 | ratifica utente → T3 |
| 2026-12-20 | T3 MERGE CANONICO COMPLETO — 7 proofs canonizzate (copy-shape type-enforced ×6) + inserite in cto.astro dopo hero; cure verità ×6 in cto.ts; morte preview; ritiro invarianza con contabilità; CONFLITTO CROSS-LANE P28 cadenza risolto a favore della verità empirica | ✅ done | (1) proofs: license/audit/encryption/ai/observability/tenant/cost canonicate con iniezione it/de/es/pt/fr nel copy-shape typed — cost-structure ristrutturata (WORLDS/ROWS binary → TABLE ×6); typecheck 0 errori. (2) cure cto.ts ×6: tabella ROI inventata morta (sostituita dalla matematica onesta cost-structure), multi-tenancy present-tense per direttiva utente (capability in produzione), industry-avg curato; chips: 'Multi-cloud deploy'+'ADRs' morti (non verificabili), 'Multi-tenancy' TENUTO per direttiva utente. (3) CONFLITTO P28 — compliance-ia.spec.ts pinna 'a ogni build'/'bei jedem Build'/etc come falsi letterali sulla pagina cto (direttiva vera-verità utente); prova empirica decisiva: artefatto pubblicato scanDate 2026-10-28 (53 giorni stale). I miei titoli 'regenerates at every build' erano fabbricazione → curati ×6: titoli famiglia 'build artifact, not spreadsheet'; facts riscritti a verità-del-meccanismo (machine-written, scan date printed, l'artefatto ammette la propria età); cost worlds+fact4 curati. FLAG OUT-OF-SCOPE: pagina visionary canonica porta la stessa cadenza per gli artefatti diligence — base evidence diversa, fuori scope lane, segnalato a utente. (4) morte preview: pagina+7 componenti+spec preview+baseline invarianza cancellati; esclusione invarianza con contabilità frammento-per-frammento (36 rimossi = fabbricazioni ratificate, 248 aggiunti = 7 sezioni). (5) inventory rigenerato ×2 (post-merge + post-cura-cadenza), drift contabilizzato frammento-per-frammento zero collaterale. Suite: 1102+4 passed 0 failed in sessione | T4 release train |

## Status: 🟢 T3 MERGE CANONICO COMPLETATO — pagina /use-cases/cto/ merged live ×6, preview morta, suite green — Plan date: 2026-12-20

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| T0.5 | Census evidence claim-per-claim | ✅ | 2026-12-20 | Part A — verdicti con file:line |
| T1 | Anatomy candidati proof sections + presentazione utente | ⏳ | ora | Part B — decisione utente binding |
| T2 | Preview iterata `/[lang]/preview/cto-deep/` — ratifica per-sezione | ⏳ | iterazione 3 (tre correzioni utente) implementata, attesa ratifica | iter1+2: vedi ledger precedente. iter3 — tre direttive binding utente: (1) AI-perimeter riframed: non "non esce mai dal perimetro" (suonava gabbia) ma "AI nella tua infrastruttura — cloud quando lo scegli tu" — ownership + opzionalità, mai restrizione; (2) MULTI-TENANT: direttiva utente "il multi-tenant c'è" — riverifica evidence: organizzazioni first-class auditate + org_uuid verbatim "the platform tenant key" nel contratto SDK (sdk/auth/types.ts:56-60) risolto auth-time e propagato a ogni servizio — la CAPABILITY multi-tenant esiste in produzione; ciò che è pianificato è SOLO l'enforcement automatico nel data layer (upgrade che rende l'isolamento proprietà fisica, non disciplina). Sezione riscritta: titolo "Multi-tenant: c'è — e l'isolamento diventa fisico", facts Vero-oggi ×2 + Pianificato-enforcement. TENSIONE DOTTRINALE LEDGERED: arch-multi-tenancy.md (lane separata) dichiara "mai present-tense finché non shipped" — direttiva utente 2026-12-20 la supera per la FORMA tenant-ready; segnalata in chat, il piano arch resta della sua lane; (3) cost-structure: riga "never zero" confusa SOSTITUITA dalla distinzione tre-mondi — home-made (tutto da implementare, costo altissimo, quasi mai fatto come dovrebbe) / piattaforme chiuse (certificazioni proprie contratte, mai tutte, HIPAA no, certificano il fornitore non i tuoi processi, chiuse non estendibili) / Primebrick (nessuna certificazione in prestito, tutti gli standard supportati EMPIRICAMENTE, evidenza rigenerata a ogni build). Ciclo governed: spec RED 4 fallimenti genuini → implementazione ×3 componenti en+it → GREEN 31/31 in sessione → prova del 9 browser screenshot ×3 sezioni verificate. Vite-stale curato di nuovo con doppio risalvataggio (lezione già ledgered, ora confermata sistematica). ITERAZIONE 4 — width destruction repair (direttiva utente furiosa "hai totalmente distrutto le width di sezione", e precisazione che NESSUN altra lane lavora su astro: responsabilità esclusivamente nostra): diagnosi — iter2 aveva allargato a max-w-7xl rompendo la width canonica max-w-5xl (visionary proofs ×6, home ×18, use-cases ×40 tutte a 5xl). Ma il revert width da solo NON curava: copy-column-driven dead space perché i facts gonfiavano la colonna copy mentre i pannelli non stretchano più (items-start di iter2). GEOMETRIA FINALE VERIFICATA IN BROWSER PRIMA DELL IMPLEMENTAZIONE (prototipo DOM): facts escono dalla grid e scorrono full-width sotto di essa in 2 colonne larghe — zero aria morta in entrambe le forme. Canone visionary misurato per confronto: max-w-5xl, py-24 96px, facts single-column DENTRO copy con pannelli stretchati (copyH==panelH) — la famiglia cto ora diverge consapevolmente: facts full-width sotto invece che dentro+stretch. Misure finali live: pagina 7342px, sezioni 850-1189px, hook col 255-464px vs pannelli 237-560px bilanciati. Ciclo: spec RED 15 fallimenti genuini → GREEN 31/31 → prova del 9 screenshot. Commit 8ff328f pushato |
| T3 | Merge canonico senza perdere l'esistente — copy ×6, morte preview, spec byte-exact | ✅ | completato 2026-12-20 — vedi ledger | conflitto P28 cadenza risolto empiricamente; flag visionary cadence out-of-scope |
| T4 | Release train governed | ⏳ | post T3 | con le altre pagine |

---

## Part A — CENSUS VERDICTS claim-per-claim (verificato 2026-12-20)

Legenda: ✅ vero file:line · 🟡 vero-ma-da-riformulare · 🔴 inventato-KO · ⚠️ dubbio/non-verificabile

### Hero + executive metrics
| claim | verdict | evidence |
|---|---|---|
| "MIT-licensed, inspectable, deployable anywhere" | ✅ | LICENSE file MIT verbatim nei repo |
| "security and compliance features your auditors will ask for" | ✅ | scanner reale (docs repo), FLE/audit reali (compliance lane proofs) |
| "Time to first deploy: 2 days, vs industry avg 6 weeks" | 🔴 | precisione inventata, benchmark "industry avg" senza fonte — nessuna evidenza |
| "License cost $0 MIT" | ✅ | LICENSE |
| "Compliance coverage ISO + NIS2 auto-scanned" | 🟡 | scanner reale ma copre ISO/NIS2/GDPR/CCPA — e il piano compliance avverte: regex scanner non prova misure organizzative; va detto onestamente |
| "Vendor lock-in: Zero, self-hostable" | ✅ | docker-compose + terraform docker reali |

### Change cards
| claim | verdict | evidence |
|---|---|---|
| C1 "Auth, RBAC, **multi-tenancy**, observability and compliance scanning are already built" | 🔴 | multi-tenancy NON built — org_uuid resolution sì, enforcement data layer è roadmap (arch-multi-tenancy.md) — stessa fabbricazione uccisa in visionary |
| C2 "De-risk vendor choices" MIT | ✅ | LICENSE |
| C3 "reports generated from scan data… ISO 27001, NIS2, OWASP, VPAT — never written by hand" | ✅ | compliance-scan.mjs + generate-compliance-pdf.mjs + generate-vpat-pdf.mjs reali (già corretto dalla compliance lane) |
| C4 "multi-instance, multi-region, on-prem without changing application code" | ⚠️ | terraform è docker-provider (herald/main.tf) — nessun tooling multi-region; possibile-in-principio ma non dimostrato |
| C5 "Own your data, own your IP" | ✅ | self-hosting reale |
| C6 "Onboarding in hours, not weeks" | 🔴 | claim empirico non verificato — non esistono team che hanno onboarded; stessa classe di "teams actually experience" uccisa in visionary |
| C7 "Budget predictability" | ✅ | conseguenza diretta MIT |
| C8 "community fixes things… every team that uses Primebrick before you" | 🔴 | social proof fabbricato — nessuna evidenza di team esterni/community |

### ROI table — la matematica inventata (KO secco da programma)
| claim | verdict | evidence |
|---|---|---|
| "Platform team 2 FTE $200k–$400k/yr US €100k–200k EU" | 🟡 | plausibile ma SENZA fonte — la tabella visionary ha le fonti (Glassdoor), questa no: o si sourca o muore |
| "License fees $10–100/user/mo" | 🟡 | range industriale plausibile, senza fonte |
| "Auth+RBAC build 2–4 sprints vs 0" | 🟡 | stima non dichiarata come tale |
| "Compliance prep 4–8 weeks consultant vs **0 — auto-generated**" | 🔴 | overclaim: lo scanner copre l'evidenza della PIATTAFORMA — il confine onesto (visionary): il tuo codice resta tuo da documentare |
| "Time to market 8–16 weeks vs 2–5 days" | 🔴 | stima asimmetrica senza etichette — la malattia già curata in visionary |
| "**Year-1 savings ~$212k–$520k** + 3 months delay" | 🔴 | precisione fabbricata — somma inventata, zero fonti. KO secco |

### Risk matrix
| claim | verdict | evidence |
|---|---|---|
| "Compliance risk: auto-scanned ISO/NIS2/OWASP file:line" | ✅ | scanner reale |
| "Scaling risk: same code laptop→K8s→multi-region" | ⚠️ | come C4 |
| "Talent risk: onboarding in hours" | 🔴 | come C6 |
| altri (lock-in/data sovereignty/roadmap) | ✅ | retorica onesta — conseguenze MIT/self-host |

### Auditor flow
| claim | verdict | evidence |
|---|---|---|
| "CI runs lint, types, tests, and the compliance scanner" | ✅ | docs CI workflow (piano compliance:309-314) |
| "scanner maps ISO/NIS2/OWASP controls to file:line evidence" | ✅ | compliance-scan.mjs |
| "PDF generated… reproducible" | ✅ | generate-compliance-pdf.mjs in CI |
| limite non detto: misure organizzative non dimostrabili da regex | 🟡 | piano compliance I1:320 — la sezione deve dirlo |

### Capabilities chips
| chip | verdict | evidence |
|---|---|---|
| MIT License / Compliance scanner / VPAT / Passkeys-MFA / Self-hostable / Docker-K8s / pgvector / OpenTelemetry | ✅ | tutti verificati reali (OTel: sdk deps + telemetry-logging.mdx) |
| **Multi-tenancy** | 🔴 | present-tense, fabbricazione — roadmap-honest come visionary |
| **Multi-cloud deploy** | ⚠️ | terraform = docker provider, nessun provider cloud — da riformulare onesto ("runs anywhere docker runs") o morte |
| **ADRs** | ⚠️ | ADR-51 citato internamente ma nessuna collezione pubblica ispezionabile — morte o verifica ulteriore |

### FAQ + bottomCta
| claim | verdict | evidence |
|---|---|---|
| F1 IP / F2 disappearance | ✅ | corrette — micro-distorsione "the code it generated" in F2 (non è un code generator) da limare |
| F3 accessibility self-scan | ✅ | copy compliance lane, verificato |
| F4 "commercial support available — contact us" | 🟡 | offerta non claim — mite, decisione utente se tenere |
| F5 proprietary comparison | ✅ | onesta ("takes a day instead of an hour") |
| bottomCta "Let's talk…" | ✅ | invito contatto mite, onesto |

### Sintassi massa fabbricazione
KO secchi: metrica executive "2 days vs 6 weeks", ROI table intera come scritta
(soprattutto year-1 savings $212k–520k e "compliance prep 0"), C1 multi-tenancy,
C6/C8 onboarding-hours + community, chip multi-tenancy.
Da riformulare onesti: scaling multi-region, multi-cloud chip, ADR chip, ROI se salvabile con fonti.

---

## Part B — T1 ANATOMY candidati proof sections (presentazione utente)

Vincolo persona CTO (mai dimenticare): non il codice (developer), non le operazioni
di evidenza (soc) — il CTO possiede **velocità, costo, rischio**. Le proofs parlano
di rischio ritirato, costo strutturale, postura tecnologica — voce strategica, mai tutorialesca.

La piattaforma oggi (verificata nel census di questa lane + compliance lane) offre
evidenza che la pagina marketing-era non racconta affatto: FLE+KMS, audit append-only,
supply-chain licensing, OTel, AI privata, e la storia onesta multi-tenant.

### Candidati (7) — la decisione è dell'utente

1. **"L'audit evidence si rigenera a ogni build"** — la pipeline scanner→PDF reale,
   con confine onesto (copre la piattaforma, il tuo codice è tuo). Angolo CTO: il
   progetto-audit da settimane diventa un artefatto di CI. Rimpiazza auditorFlow shallow.
2. **"La crittografia è la struttura, non una feature"** — FLE + KMS ceremonies
   Shamir 2-of-3 + rotation machine — postura data-protection che il CTO deve
   rispondere al board. Evidenza compliance lane (art32-fle).
3. **"Il rischio licenze si misura, non si spera"** — licensing manifest + SPDX SBOM
   + MIT: supply-chain risk ritirato per costruzione.
4. **"L'AI non esce mai dal perimetro"** — mistral.rs/Qwen3 container + pgvector +
   PII redaction: la risposta strategica alla domanda "e i dati dei clienti?".
5. **"L'osservabilità attraversa i servizi"** — OTel OTLP + trace correlation
   BE→NATS→microservices + async structured logging: operabilità enterprise reale.
6. **"Multi-tenant: cosa gira oggi, cosa è pianificato"** — la sezione dell'onestà,
   obbligatoria perché la pagina oggi mente (chip + card C1). Stessa verità visionary,
   voce CTO.
7. **"Il costo è la struttura, non la promessa"** — la matematica onesta con fonti
   (metodo visionary runway): infrastruttura-only, licenza $0 — che uccide la ROI
   table inventata sostituendola con numeri difendibili.

### Destino sezioni esistenti (si decide al merge — anticipazione)
RESTA quasi tutto con chirurgia verità (metodo visionary, direttiva "senza perdere
niente" applicata anche qui salvo diversa decisione): hero, cards corrette, risk
matrix, auditorFlow (assorbito/arricchito dalla proof 1), FAQ, bottomCta.
MUORE come scritta: la ROI table inventata — i numeri veri sourcati vivono nella proof 7.
Decisione utente attesa anche qui come per visionary.

## Lezioni permanenti trascritte (dal programma, mai riscoprire)
- apostrofo tipografico U+2019 nel copy — probe spec sui byte reali
- script python in `D:\git\primebrick\temp\` col write tool, MAI heredoc inline in bash
- Astro collassa whitespace-only text node: righe element-driven
- dev server :4321 dell'utente — mai killare
- staging path-scoped file-per-file esplicito
- mai condannare un claim su grep singolo — controprova obbligatoria (OTel sembrava
  falso guardando us/be package.json, è vero nell'SDK: la controprova ha salvato un vero)
- GEOMETRIA sezioni proof: width canonica sito = max-w-5xl — MAI allargare (iter2 errore
  ledgered); facts full-width sotto la grid batte facts-in-copy-column: elimina il dead
  space copy-driven senza reintrodurre lo stretch-forzato dei pannelli
- verificare la geometria in browser PRIMA di implementare quando il fix è strutturale:
  il prototipo DOM (moveNode + measure) costa 5 minuti e ha evitato un implementa-misura-
  scopri-sbagliato sul revert width puro
- vite-stale dopo riscritture python: la cura doppio-risalvataggio funziona — ma il
  check di freschezza (curl del modulo css + ordine markup) è obbligatorio prima di
  qualsiasi misura o screenshot end-user
- IL CANONE dev/soc geometrico (misurato end-user 2026-12-20, mai riscoprire): grid
  items-stretch + facts single-column dentro copy + card recreation alte-quanto-contenuto
  MAI stirate + contenuto recreation fluido in cqi (font-size 2.95cqi base ≈ 13px a 440px,
  fattore conversione px→cqi ×100/440) + max-w-5xl + py-24 + ratio 11fr/9fr. Le colonne
  NON si pareggiano visivamente: la copy è più alta, la card finisce dove finisce —
  l'aria morta esisteva solo quando la CARD veniva stirata (catena height:100%), non
  quando la colonna si allunga (invisibile). L'altezza delle sezioni è altezza-del-copy:
  soc 979-1213px per sezione, accettata e ratificata dall'utente come canone
- spec accumulano pin contraddittori tra iterazioni: quando una geometria viene
  soppressa, i pin vecchi vanno RITIRATI nella stessa spec con nota di provenienza —
  una spec internamente contraddittoria (py-14 vs py-24) è un difetto di governo, il
  fallimento "rosso" che produce non è un segnale genuino
