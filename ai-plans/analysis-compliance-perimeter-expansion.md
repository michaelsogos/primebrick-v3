# Analysis — Compliance perimeter expansion: CRA, DORA, EU Data Act, European Accessibility Act (+ watch-list)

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
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.

## ⚠️ DOTTRINA VERITÀ + FRAMING — BINDING, verbatim utente 2026-12-18

Verità: "SE C'È UN PIANO O UN CODICE ALLORA È IN ROADMAP E QUINDI ASSUNTO
PER VERO!!! NON È VERO QUANDO NON ESISTE PROPRIO O È BUCATO E NON C'È UN
PIANO O UNA REMEDIATION IN ATTO, QUELLO SOLO È KO!" — matrice completa in
`feature-website-soc-deep-treatment.md` e `feature-privacy-hyper-compliance.md`.

Framing: PrimeBrick è l'abilitatore — contiene i meccanismi senza i quali il
prodotto non sarebbe nemmeno certificabile; ciò che è fuori contesto viene
reso conforme-per-costruzione, mai promesso.

Scope binding (decisione utente 2026-12-18, lane compliance-pages):
**A — spettro completo prodotto**. "voglio tutto! tutto! approfondimento con
piano dedicato". Se altre normative rientrano nel perimetro durante il
lavoro, vengono citate opportunamente; se non rientrano oggi, amen — nessuna
espansione paese-per-paese forzata.

---

## 🧭 COLD START — sessione vergine: leggi QUESTO per primo

Draft seed scritto 2026-12-18. Questo è un piano **analysis-first**: produce
verdict di applicabilità + delta implementativi per framework che oggi hanno
ZERO coverage first-party. Il suo output alimenta:
- piani feature dedicati se emergono gap implementativi;
- la lane `feature-website-compliance-pages.md` per la rappresentazione pubblica.

### Reading order obbligatorio

1. Questo file, tutto.
2. `ai-plans/feature-website-compliance-pages.md` Part I8 + Part J — il
   censimento da cui questo piano nasce.
3. `ai-plans/licensing-compliance-engine.md` — SBOM/licensing engine:
   evidenza direttamente rilevante per CRA supply-chain/vulnerability handling.
4. Fonti ufficiali (la TIC le ri-legge fresche, mai fidarsi del seed):
   - EUR-Lex `32024R2847` — Cyber Resilience Act (in force, consolidato 20-11-2024)
   - EUR-Lex `32022R2554` — DORA
   - EUR-Lex `32023R2854` — Data Act
   - EUR-Lex `32019L0882` — European Accessibility Act

### Perimetro di QUESTO piano (cosa c'è e cosa no)

Dentro: **CRA, DORA, EU Data Act, European Accessibility Act** + watch-list.

Delegato altrove (non duplicare):
- **ISO/IEC 27555** (PII deletion) → `feature-privacy-hyper-compliance.md`
  (è il reference naturale di B4 erasure orchestration).
- **ISO/IEC 42005** (AI impact assessment) → `feature-ai-governance-compliance.md`.

Watch-list (consapevolmente fuori perimetro oggi — citare solo se rientrano):
UK GDPR/DPA 2018, Swiss FADP, PIPEDA/PIPA (Canada), LGPD (Brasile), APPI
(Giappone), ePrivacy/cookie, FedRAMP/StateRAMP, COPPA, FCRA. La TIC non li
analizza; se durante il lavoro uno di essi rientra naturalmente (es. ePrivacy
perché tocchiamo cookie/consent), si cita al livello opportuno e si chiede
all'utente se aprire un deepening.

---

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `feature-website-compliance-pages.md` Part I8 | perimetro espanso verificato su fonti ufficiali 2026-12-18 | seed inventory di questo piano |
| `feature-website-fle-section.md:32` | HIPAA/DORA precedentemente scartati come "verticali", PCI accettato perché trasversale | la decisione utente 2026-12-18 supera: verticali DENTRO, raggruppati per settore |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 11:15 UTC | draft seed scritto su richiesta utente | ✅ done | questo file | TIC-1: CRA applicabilità FOSS commerciale |
| 2026-12-23 | delta audit cross-reference | ✅ done | the post-publication truth measurement live in `feature-website-compliance-pages.md` Part Z classifies this plan's four verdicts (CRA/DORA/DataAct/EAA) as ROADMAP-seed and its non-execution as KO-3 — the TIC here is the legal groundwork the security/fintech pages already narrate architecturally | user decides ignition order; this seed is one of the three never-ignited |

## Status: 🟠 TIC SEED — draft pronto; analisi applicabilità da fare — Plan date: 2026-12-18 11:15 UTC / 12:15 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC-1 CRA: applicabilità a Primebrick (FOSS + eventuale commercial activity), obblighi produttore, gap vs piattaforma | ⏳ not done | — | il più strategico: potenziale legge DIRETTA sul prodotto |
| 2 | TIC-2 DORA: cosa chiedono le financial entities ai loro ICT third-party, quali meccanismi/evidence Primebrick deve produrre | ⏳ not done | — | vertical FinTech — alimenta settore FinTech hub |
| 3 | TIC-3 Data Act: applicabilità cloud-switching/portabilità/interoperabilità a piattaforma self-hosted/open | ⏳ not done | — | sinergia no-lock-in |
| 4 | TIC-4 EAA: applicabilità consumer-specifica; relazione con EN 301 549/WCAG | ⏳ not done | — | coordinate con `feature-accessibility-conformance.md` |
| 5 | Output: verdict matrix + eventuali piani feature figli + contenuto per lane website | ⏳ not done | — | mai implementation in questo piano |

---

## Parte A — Cyber Resilience Act (CRA) — Regolamento (UE) 2024/2847

### A.1 Perché è potenzialmente il più importante
A differenza di NIS2 (che obbliga gli operatori/entità), il CRA pone requisiti
orizzontali sui **prodotti con elementi digitali** — esplicitamente incluso il
software — immessi sul mercato UE. Se applicabile, Primebrick stesso (o i
brick distribuiti) è soggetto come PRODOTTO, non solo come abilitatore.

### A.2 La questione FOSS/commerciale (il cuore della TIC-1)
- Il regolamento si applica a prodotti resi disponibili "nel corso di
  un'attività commerciale". La guidance 2026 (C/2026/6013) chiarisce:
  commercial activity include prezzo diretto, ma anche supporto tecnico
  a pagamento oltre il recupero costi, intenzione di monetizzare, piattaforme
  che monetizzano altri servizi, condizioni d'uso su dati personali, donazioni
  oltre i costi (recital 15).
- Il FOSS ha disciplina specifica (recital 18): le mere circostanze di
  pubblicazione aperta non bastano da sole a determinare applicabilità.
- Primebrick è MIT-licensed MA: il sito investors/pricing esiste, il modello
  di business può includere supporto/servizi. La TIC-1 deve produrre un
  verdict onesto scenario-per-scenario con l'utente: (a) MIT puro senza
  monetizzazione; (b) supporto pagato; (c) cloud/hosting offerto.
- Date: regolamento in force da fine 2024 con applicazione scaglionata —
  la TIC legge la timeline esatta dal testo consolidato.

### A.3 Obblighi sostanziali da mappare (indice per la TIC, da verificare nel testo)
- Essential cybersecurity requirements di design/sviluppo/produzione.
- Vulnerability handling processes per il tempo di vita atteso del prodotto.
- Reporting di vulnerabilità attivamente sfruttate / incidenti.
- Documentazione tecnica + dichiarazione di conformità + CE marking.
- Due diligence su componenti di terze parti integrate.
- Categorie "important"/"critical" products con requisiti rafforzati —
  Implementing Regulation (EU) 2025/2392 esiste già: verificare se categorie
  software rilevanti (es. sistemi operativi, componenti security) ci includono.

### A.4 Evidenza piattaforma già rilevante (seed — verificare fresca)
- **Licensing/SBOM engine**: generazione SPDX/licens­ing manifest per repo
  (`ai-plans/licensing-compliance-engine.md`) — base supply-chain artefact.
- Pinned dependencies only, no ranges (regola package-versioning).
- Secure SDLC: TypeScript strict, lint enforcement, spec harness, CI gates.
- Vulnerability reporting/disclosure process: da verificare se esiste
  (security.txt? SECURITY.md? canale disclosure?) — probabile gap.
- Update/patch distribution machinery: db-patches firmati, versionamento —
  ma update del prodotto installato presso deployer è outside-context:
  il meccanismo deve supportare, non operare.

## Parte B — DORA — Regolamento (UE) 2022/2554

### B.1 Natura
Resilienza operativa digitale per il settore finanziario UE: credito,
pagamenti, assicurazioni, investimenti, crypto, e ICT third-party providers.
Non obbliga Primebrick direttamente (salvo designazione come critical ICT
third-party, improbabile oggi) — ma le financial entities clienti chiederanno
ai fornitori ICT evidenze contrattuali e tecniche specifiche.

### B.2 Cosa la TIC-2 deve mappare
- ICT risk management framework expectations verso fornitori.
- Incident reporting: classificazione, tempi, contenuti — il deployer
  finanziario deve riportare; quali meccanismi piattaforma producono
  l'evidenza operativa (audit, telemetry, health)?
- Digital operational resilience testing — il deployer testa; la piattaforma
  deve essere testabile/testata.
- ICT third-party contractual provisions: quali artefatti/informazioni i
  contratti richiederanno (descrizione servizi, sicurezza, audit rights,
  exit/portabilità — sinergia Data Act/no-lock-in).
- Register of information: il deployer deve documentare i suoi fornitori ICT —
  Primebrick può fornire il pacchetto evidence pronto.

### B.3 Collegamento settoriale
DORA + GLBA + PCI DSS formano il settore FinTech della tassonomia pubblica
(decisione utente 2026-12-18: raggruppamento per settore, non geografia).
La TIC produce il delta tecnico condiviso.

## Parte C — EU Data Act — Regolamento (UE) 2023/2854

### C.1 Natura
Regole su accesso e uso equo dei dati: connected products, data holders,
public sector access, **switching tra data-processing service providers**,
interoperabilità.

### C.2 Questioni per la TIC-3
- Primebrick self-hosted/open è strutturalmente anti-lock-in: export completo,
  schema inspectable, API OpenAPI, dati nel PG del deployer. Questo è già
  allineato più di qualsiasi SaaS chiuso — ma l'allineamento va verificato
  requisito per requisito, non assunto.
- Se Primebrick venisse offerto come servizio cloud gestito, gli obblighi
  switching (functional equivalence, withdrawal of switching charges dal
  12-01-2027, technical aspects) diventano diretti.
- Interoperability standards: quali formati/export servono perché un cliente
  possa migrare via senza perdere nulla (export completeness: entities,
  audit, objects, config, secrets posture?).

## Parte D — European Accessibility Act — Direttiva (UE) 2019/882

### D.1 Natura
Legge vera, applicabile a prodotti/servizi consumer specifici dopo il
28-06-2025: hardware/operating systems consumer, e-commerce, e-book,
servizi trasporto, ecc.

### D.2 Questioni per la TIC-4
- Un admin framework B2B quasi certamente NON è direttamente soggetto — ma
  un brick customer-facing costruito su Primebrick (e-commerce!) sì.
  Il meccanismo piattaforma (admin shell accessibile, primitivi ui accessibili)
  è ciò che rende il brick conformabile — framing abilitatore esatto.
- Relazione con EN 301 549/WCAG: la direttiva usa standard armonizzati —
  coordinare con `feature-accessibility-conformance.md`, mai duplicare.

## Parte E — Output atteso del piano

1. **Verdict matrix** per framework: applicabile direttamente / abilitazione
   deployer / non applicabile con trigger di rientro.
2. **Delta implementativi** confermati → spin-off in piani feature dedicati
   (es. vulnerability disclosure process, export completeness, evidence pack).
3. **Mappa contenuti** per la lane website-compliance-pages: cosa è VERO,
   cosa è roadmap, cosa è fuori scope — pronto per la scrittura.
4. **Watch-list mantenuta**: trigger espliciti per rientro di framework esclusi
   (es. "se apriamo cloud managed → FedRAMP/Data Act direct rientrano").

## Parte F — Vincoli

1. Mai implementation in questo piano: produce analisi + spawn.
2. Fonti legali: sempre testo ufficiale consolidato corrente, citato con
   URL EUR-Lex + data di consultazione.
3. Mai consulenza legale mascherata: i verdict sono analisi tecnica di
   applicabilità per decidere il lavoro di piattaforma — incertezza
   sostanziale va dichiarata come tale nel contenuto pubblico.
4. Coordinamento: niente edit a website/docs/fe/be da questo piano.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
