# B2 — Retention matrix machinery (blocco compliance program)

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. TIC verifies everything verifiable BEFORE execution — probes, tests,
   live-stack queries are MANDATORY in TIC. TOC transcribes the plan:
   zero analysis — an open question in TOC means the plan is defective.
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.
8. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
9. Stop-gate mechanical: implementation edit without pre-existing RED
   spec / spec never executed GREEN in-session / missing commit / plan
   not updated — each BLOCKS the turn's closure.

> Blocco B2 del programma compliance — padre: `analysis-privacy-compliance-us-regulations.md` Parte K.
> Metodo ratificato: TIC-1 empirica → TIC-2 spec esaustive → TOC → mai due blocchi in volo.
> Missione (Parte J rescope): primitive abilitanti, no-produzione, docs=contratto.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-dal-v3/src/meta/entity-decorators.ts:1146-1166` | `@Retention(duration)` — expiry policy ortogonale a `@Partition`; su entity partizionata DEVE stare sulla partition column; su non-partizionata drivea row-level sweep nello stesso maintenance run; audit tables hanno retention propria via `@AuditTrail` | la primitiva dichiarativa ESISTE — B2 la applica, non la inventa |
| `primebrick-dal-v3/src/dal/partition-maintenance.ts:1-27` | executor generico guidato interamente da entity metadata: children purge → default-strays → `partman.run_maintenance(parent)` per parent; sweeps row-level per `@Retention` non-partizionate; audit non-registrate cadono sullo stesso sweep — "retention never depends on physical shape" | l'enforcement è universale e già costruito — nessun machinery nuovo da scrivere nel dal |
| `primebrick-dal-v3/src/dal/partition-maintenance.ts:99-102` | `needsPartitionMaintenance` gate: registry con `@AuditTrail`/`@Partition`/`@Retention` → il system job si arma per costruzione | aggiungere `@Retention` a un'entity arma automaticamente il servizio — zero wiring manuale |
| `primebrick-v3-sdk/src/microservice/partition-maintenance-job.ts:1-39` | system job per-costruzione: trigger materializzato via jobs control plane, user owns schedule, code owns contract; `needed=false` → niente mount, niente trigger ("a trigger for a job that can't run is a lie") | herald senza trigger oggi è COERENTE: zero superfici retentioned nel suo registry — si arma da solo alla prima dichiarazione |
| `primebrick-dal-v3/docs/dev-guide/audit-trail.mdx:70-78` | audit retention 12 mesi default, override via `@AuditTrail({retention})` — "a governed schema change, never a hidden database edit" | le retention sono diritto schema-governed — i periodi B2 sono dichiarazioni in entity meta, mai SQL manuali |
| `primebrick-workspace/ai-plans/analysis-glba-readiness.md:78` | GLBA §314.4(c)(6): disposal sicuro entro **2 anni dall'ultimo uso** salvo business need | upper bound framework per i log operativi |
| `primebrick-workspace/ai-plans/analysis-ccpa-readiness.md:203` | CCPA regs §7101: request registry retention 24 mesi | riferimento per superfici registry (D5+, non B2) |
| `primebrick-workspace/ai-plans/analysis-cpra-readiness.md:74` | CPRA §1798.100(c): retention limitata a quanto necessario/proporzionato — **disclosure per categoria obbligatoria** | la matrice deve essere queryable/visibile, non solo enforced |
| `primebrick-workspace/ai-plans/analysis-gdpr-readiness.md:135` | GDPR Art.5 storage limitation: "auth_events/telemetry/sender_log senza retention vs audit 12 mesi" — gap registrato | la contraddizione che B2 chiude |
| `primebrick-workspace/ai-plans/analysis-hipaa-readiness.md:93` | HIPAA §164.316: documentazione safeguard conservata **6 anni** | documentation class — fuori scope tabelle operazionali ma vincola eventuali security-evidence exports |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 00:05 UTC | `SELECT parent_table, retention FROM partman.part_config` live | ✅ censito | 44 parent registrati: TUTTI `*_audit` a `12 months` + `ai.ai_conversations` a `6 months` — zero tabelle domain operative | il gap è confermato strutturalmente |
| 2026-12-18 00:06 UTC | grep `@Retention` across us-v3/be-v3 entities | ✅ censito | **UNA sola occorrenza in tutto il corpus**: `ai_conversation_entity.ts:48` `@Retention("6 months")` | la primitiva è quasi mai stata applicata |
| 2026-12-18 00:10 UTC | probe tabelle candidate in partman | ✅ verificato | `public.auth_events`, `ai.ai_telemetry`, `ai.ai_messages`, `herald.sender_log`, `storage.objects`, `storage.object_versions` — ZERO in part_config, zero partizionate | nessuna delle 6 è governata fisicamente |
| 2026-12-18 00:15 UTC | volumi/età live | ✅ misurato | `auth_events` **13130 righe da 2026-07-28** (~5 mesi, IP/UA/username plaintext); `ai_telemetry` 114 da 07-27; `ai_messages` 146 da 10-12; `sender_log` 34 righe tutte di oggi (herald neonato) | auth_events è il backlog più grande — 5 mesi di security log non governati |
| 2026-12-18 00:18 UTC | entity shapes | ✅ verificato | `auth_event_entity.ts:26` `@PublicEntity` immutable, expiry col `event_at`; `ai_telemetry_entity.ts:12` expiry col `created_at`; `sender_log_entity.ts` NON auditable, `sent_at`/`status_changed_at` entrambe nullable con default clock_timestamp; `ai_message_entity.ts:23` `@PartitionChildOf(conversations)` — **già governata a cascata dal parent** | ai_messages NON è un gap — esce dal perimetro; sender_log ha un nodo nullable-column |
| 2026-12-18 00:20 UTC | triggers maintenance armati live | ✅ verificato | `ai/api/crm/job.partition_maintenance` ×17 run ciascuno (ultimo oggi), `storage` ×3 — **herald ASSENTE** (coerente col gate: zero superfici retentioned nel registry) | l'enforcement corre già in produzione-dev; herald si arma alla prima dichiarazione |
| 2026-12-18 00:25 UTC | grep test partition/retention in dal-v3 | 🔴 gap critico | ZERO file test matching partition/retention/maintenance in `primebrick-dal-v3/src` — e soprattutto: **lo sweep row-level non è MAI corso su un'entity reale** (unico `@Retention` esistente è su parent partizionata) | il path sweep è machinery mai esercitata — la spec B2 è la sua prima prova empirica, non-vacuity obbligatoria |
| 2026-12-18 00:28 UTC | storage.objects shape | ✅ verificato | `object_entity.ts:10` `Deletable(Auditable(EntityBase))` — soft-delete | object metadata lifecycle = purge-after-delete, semanticamente DIVERSO da age-expiry — questione di scope (Q2) |

## TIC-1 — il quadro empirico completo

### Il "c'è tutto" — machinery esistente e provata
1. `@Retention(duration)` decorator — dichiarativo in entity meta, schema-governed
2. Executor universale nel dal: partman drop per partizionate, row-sweep per non-partizionate, children cascade, default-strays cleanup — tutto metadata-driven
3. System job per-costruzione in ogni microservizio sdk: armato live, 17 run per servizio, zero wiring manuale
4. Audit retention 12 mesi: 43 tabelle governate live — il pattern funziona in anger

### Il "non è come dovrebbe" — i debiti esatti
1. **auth_events**: 13k righe/5 mesi di IP+UA+username senza expiry — security log GDPR/GLBA-critical, cresce per sempre
2. **ai_telemetry**: usage data pseudonimo senza expiry
3. **herald.sender_log**: PII pesante (recipients + `interpolated_sent_message` plaintext) — appena nato e già senza retention dalla nascita
4. **lo sweep row-level non è mai stato esercitato** — machinery untested-by-reality; l'unico path provato è partition-drop
5. **la matrice non è visibile**: partman.part_config mostra solo i parent partizionati — gli sweep non-partizionati non compaiono in NESSUN catalogo queryable. CPRA impone disclosure per categoria: oggi nessuno può rispondere "cosa vive quanto" da una sola fonte

### NON-gap verificati (mai lavorarci)
- `ai_messages`: `@PartitionChildOf` — purge a cascata dal parent, design corretto e già attivo
- tutte le `*_audit`: 12 mesi live, enforcement provato da 17 run × 5 servizi
- `ai_conversations`: 6 mesi live — l'unica applicazione `@Retention` esistente

## DECISIONI UTENTE RATIFICARE (2026-12-18 — binding, mai riaprire senza contro-decisione)

- **Q1**: periodi ratificati come proposti (auth_events 12mo, ai_telemetry 12mo, sender_log 3mo) — E **l'override deployer è un REQUISITO, non un debito: si fa tutto subito in B2**. La piattaforma dichiara default compliance-informed; il deployer overridà per la propria policy. In più: **JSDoc nel codice che spiega il PERCHÉ dei default** + documentazione dev-guide + documentazione USER (repo da determinare in TOC — verifica quale repo ospita la user docs di queste superfici).
- **Q2**: object lifecycle fuori da B2 — **piano dedicato da preparare subito** (`arch-object-lifecycle.md`), affrontato DOPO B2.
- **Q3**: la conformity surface È PRODOTTO, non thin slice — va fatta bene: dashboard KPI/chart, data table con drill-down a detail page che listano i log, security posture, download reports/allegati, workflow eventi con stati PRESO IN CARICO/NON APPLICABILE/RISOLTO, massimo comun denominatore delle compliance. Framing binding: **non siamo noi a certificare — abilitiamo la certificazione che altrimenti sarebbe difficile/impossibile**. Include: DR status, stato chiavi/rotazioni (countdown), integrità dati, privacy posture, RTO/RPO, procedure+reminder test DR, antivirus/quarantena. Asset esistenti da censire nella sua TIC: compliance scanner (docs repo), VPAT download, licensing-compliance-engine (J5 pending). **Piano dedicato** (`arch-conformity-center.md`) — la sua TIC si apre dopo B2 per la regola un-blocco-alla-volta.
- **Q4**: analisi approfondita eseguita — verdict nella sezione dedicata sotto. Decisione: **sweep ora; la risposta di scala è la CONVENZIONE partition-at-birth per tabelle high-volume nuove, non conversioni reattive**; l'archive-tier (detach→object storage) è il futuro blocco evidence-class.

## Q4 — ANALISI APPROFONDITA (ratificata 2026-12-18)

### Cosa possiamo fare OGGI con arch+retention — inventario verificato
1. **Sweep row-level**: una riga di decorator — enforcement immediato, zero surgery (mai esercitato finora — la spec B2 è la prima prova)
2. **Partition-drop**: audit/conversations live — costo zero, provato in anger (17 run × 5 servizi)
3. **DETACH-ARCHIVE — la scoperta**: `keepTable?: boolean` esiste GIÀ nel meta (`entities.mdx:601` — `retention_keep_table`: false=DROP default, true=detach). Una partizione scaduta con keepTable=true **non viene droppata: viene staccata e diventa una tabella standalone ordinaria** — il primitive di archiviazione è già costruito, mai usato
4. **part_config wins**: per partizionate la retention effettiva vive in partman e l'operatore DB può già cambiarla — override fisico esistente ma non governato né visibile

### Cosa fanno gli altri — industry research (fonti: Percona, AWS Database Blog, Crunchy Data, ACM paper compliance-databases)
1. **Il pattern dominante**: hot data partizionato → partizioni obsolete **detached** → esportate su object storage cold tier (AWS mostra pg_partman+S3: `query_export_to_s3`, poi drop) → il ciclo archivio vive fuori dal DB transazionale. Crunchy: auto-archiving con pg_partman stessa forma
2. **Perché mai bulk-DELETE a scala**: ogni riga cancellata scrive WAL + lascia dead tuples per vacuum + bloat indici — il drop/detach di partizione è una catalog-change istantanea (Postgres docs verbatim via Percona)
3. **La distinzione di classe che tutti fanno**: **privacy-class data → disposal** (cancellare è il punto — archiviare PII scaduta contraddice GDPR storage limitation); **evidence-class data → retention-preserving** (audit/documentation: la compliance chiede di CONSERVARE — HIPAA 6yr — eventualmente in cold tier)
4. ACM paper: naive compliance implementations costano prohibitively su backup/restore — la retention va progettata nel core, non bolted-on (la nostra risposta: decorator-at-birth, enforcement-by-construction — già la forma giusta)

### Cosa è giusto fare per noi — il modello a due classi
| classe | esempi | destino a scadenza | meccanismo |
|---|---|---|---|
| **privacy/operational-class** | auth_events, telemetry, sender_log, chat content | **disposal** — cancellare è il compliance goal | sweep ora; partition-at-birth per le nate grandi |
| **evidence-class** | audit trails, security documentation, disclosure logs | **preserve** per il periodo framework — poi disposal | audit 12mo live oggi; archive-tier (detach→object storage) come blocco futuro — il primitive `keepTable` attende solo il consumer |

**Conseguenze per B2**: le tre tabelle sono tutte privacy/operational-class → disposal via sweep è la risposta giusta oggi. La conversione a partizioni NON si fa: la risposta di scala è **convenzione partition-at-birth per le tabelle high-volume NUOVE** (da scrivere nelle docs), non surgery reattiva. L'archive-tier evidence-class è candidato blocco futuro — peraltro coerente con l'object storage che la piattaforma già possiede (seaweedfs): l'archivio cold potrebbe vivere nel nostro stesso byte-store.

---

## DOMANDE APERTE — decisione utente richiesta (domande chiare) [STORICO — ratificate sopra]

### Q1 — i periodi di retention per tabella

**Da dove arrivano le proposte** — non sono numeri inventati, ognuno ha una fonte:
- **12 mesi per auth_events/ai_telemetry** = lo standard che la piattaforma SI È GIÀ DATA: tutte le 43 tabelle audit vivono a 12 mesi da sempre (partman live). È il precedente interno, non un numero nuovo. In più GLBA §314.4(c)(6) impone disposal entro 2 anni dall'ultimo uso: 12 mesi sta dentro quel bound con margine. auth_events serve per intrusion-lookback: indagini security realistiche guardano mesi indietro, non anni.
- **3 mesi per sender_log** = GDPR minimization applicata alla categoria più pesante: corpi email interpolati con dati personali dei destinatari, in plaintext. La retention operativa legittima è la reconciliation webhook (giorni, al più settimane) — oltre non serve a niente e resta solo rischio. 3 mesi è già generoso.

**La domanda dell'utente — override deployer**: "possono essere impostate in override dal dev, mentre noi definiamo gli standard di compliance e prodotto?"
VERIFICA EMPIRICA (2026-12-18): **oggi NO** — il periodo è hardcoded nel decorator nell'entity source, nessun meccanismo di override esiste. Unica eccezione parziale: per le tabelle PARTIZIONATE, `partman.part_config` vince a runtime (`partition-maintenance.ts:38` — "effective retention actually applied (part_config wins)") — quindi un operatore DB può cambiarla lì, ma è un override fisico non governato, invisibile al codice e alla matrice.
L'architettura che l'utente descrive — la piattaforma dichiara **default compliance-informed**, il deployer può **overridare** per la propria policy — è coerente con la missione "primitive abilitanti": GDPR impone al controller di dichiarare i PROPRI periodi. Se la piattaforma hardcoda senza override, il deployer non può essere compliant sulla propria policy.
**Q1b — sub-domanda aperta**: il meccanismo di override entra in scope B2 o no?
- **(a) thin slice in B2**: l'executor legge un override governato (config_entries per tabella) prima del meta default — piccolo, chiude il cerchio compliance-policy ← **raccomandazione agente se il costo resta thin — verifica in TOC**
- (b) solo default platform in B2; override machinery come blocco separato col catalogo (Q3)
- (c) mai override — i periodi sono standard di prodotto, il deployer non li tocca (posizione forte: li dichiara la piattaforma e basta)

Proposta periodi (invariata):
| tabella | proposta | razionale |
|---|---|---|
| `public.auth_events` | **12 mesi** | precedente interno audit-trail; dentro GLBA 2yr; intrusion-lookback realistico |
| `ai.ai_telemetry` | **12 mesi** | metriche pseudonime; allineamento matrice; volume irrisorio |
| `herald.sender_log` | **3 mesi** | la categoria più pesante: corpi email interpolati plaintext — GDPR minimization spinge corto; webhook reconciliation vive in giorni, non mesi |

### Q2 — object metadata (storage.objects/object_versions): dentro o fuori B2?

**Spiegazione semplice** — i file nello storage hanno due lifecycle diversi da quelli dei log:
1. I **log operativi** (auth_events, telemetry, sender_log) sono righe che nascono, invecchiano e devono sparire **per età**: "tutto ciò che ha più di X mesi non deve più esistere". Questo è age-expiry — quello che `@Retention` fa.
2. I **file** invece vivono finché l'utente non li cancella. Quando li cancelli, la riga non sparisce: viene **marcata come cancellata** (soft-delete — serve per restore/undelete). La domanda di retention qui è diversa: "**dopo quanto tempo il cestino si svuota davvero?**" — cioè dopo quanto una riga marcata-cancellata viene eliminata fisicamente. È purge-after-delete, non age-expiry.
In più c'è un intreccio fisico: il file vero (i bytes) vive in seaweedfs, la riga nel DB è solo il suo metadata. Cancellare la riga senza cancellare i bytes lascia spazzatura fisica; cancellare i bytes è irreversibile. Il design di questo ciclo di vita è un progetto a sé.

Opzioni:
- **(a) fuori da B2** — la lane la affronta col design del ciclo di vita object-store (B7-adjacente); B2 resta chirurgico sui log operativi ← **raccomandazione agente**
- (b) dentro con scope limitato al solo metadata (purge righe deleted dopo X), bytes lifecycle rimandato

### Q3 — la matrice visibile: catalogo queryable in B2?

**Spiegazione semplice** — oggi, se un auditor o un cliente chiede "in questa piattaforma, ogni tipo di dato quanto vive?", **nessuno può rispondere da un posto solo**. La verità è spezzata in due posti diversi:
- per le tabelle partizionate (audit, conversations) il periodo sta scritto dentro Postgres, nella tabella di controllo di partman — devi sapere SQL e sapere che esiste;
- per le tabelle sweep (quelle che B2 aggiunge) il periodo sta scritto **solo nel codice sorgente**, nel decorator dell'entity — devi leggere TypeScript.
Un operatore, un DPO, un auditor non possono interrogare il sistema e avere la matrice. E CPRA §1798.100(c) impone per legge la **retention disclosure per categoria** — il deployer deve poter dichiarare quanto vive ogni categoria di dati, e per dichiararla deve prima poterla vedere.
Il catalogo è una vista/entity queryable (`retention_matrix`) che risponde in una sola query: tabella → periodo → fonte (default piattaforma o override deployer). È la base di ogni disclosure futura.

Opzioni:
- **(a) thin slice in B2**: una vista/entity `retention_matrix` derivata che unifica le due fonti — queryable, base della disclosure ← **raccomandazione agente**
- (b) rimandata a B3 data inventory (il catalogo nasce lì)
- (c) niente machinery — la matrice è le entity meta stesse, documentate

### Q4 — sweep row-level vs conversione a partizioni

**Spiegazione semplice** — ci sono due modi fisici di cancellare i dati scaduti:
1. **Row-sweep**: ogni notte il maintenance gira una `DELETE FROM tabella WHERE data < now() - retention` — cancella le righe vecchie una batch alla volta. Semplice, funziona sulle tabelle esistenti così come sono, **zero modifiche fisiche**. Il costo: su tabelle enormi il DELETE consuma risorse — ma fino a milioni di righe è una non-questione (auth_events fa 13k righe in 5 mesi).
2. **Partizione**: la tabella viene fisicamente divisa in fette mensili (gennaio, febbraio…) — quando una fetta scade, si butta via **la fetta intera** in un istante, costo quasi zero a qualsiasi scala. È il meccanismo che già usano audit e conversations. Il problema: **Postgres non può convertire una tabella esistente in partizionata** — bisogna costruire la tabella nuova partizionata, copiarci i dati dentro a caldo, scambiare i nomi — chirurgia live su una tabella in uso, con una migration patch complessa e rischiosa.
La raccomandazione: sweep ora (zero chirurgia, enforcement immediato), partizione solo se in futuro la scala la rendesse necessaria — e a quel punto sarebbe un blocco dedicato.
- **(a) row-level sweep everywhere** — zero chirurgia, enforcement immediato, volumi dev irrisori; a scala produzione il DELETE batch gira nightly senza dolore fino a milioni di righe ← **raccomandazione agente**
- (b) conversione partizioni per auth_events (il più voluminoso) — retention cheap a scala, ma surgery live + migration patch complessa
- (c) ibrido: sweep ora, conversione come blocco futuro opt-in se la scala lo chiede

## DESIGN (post-ratifica — TIC-2 finale)

### Perimetro implementativo
1. **dal-pg — override machinery** (il requisito Q1): in `runPartitionMaintenance`, per ogni sweep target la durata effettiva si risolve così:
   - lettura `<schema>.config_entries` chiave `retention_override_{table}` (snake_case flat, coerente con la convenzione config platform — es. `retention_override_auth_events`);
   - **precedenza: config override VINCE sul meta default**; assente → meta `@Retention`;
   - override presente ma interval non parsabile da Postgres → **fail-loud**: sweep di quella tabella skippato, errore esplicito nel run report, mai enforcement silenzioso né cancellazione errata — una policy malformata non deve né perdere dati né fingere compliance;
   - scope B2: override copre il path SWEEP; per le partizionate il path fisico esistente (part_config wins) resta — uniformazione documentata come raffinamento futuro.
2. **be-v3** `auth_event_entity.ts` — `@Retention("12 months")` su `event_at` + **JSDoc che spiega il PERCHÉ del default** (precedente audit-trail interno, GLBA 2yr bound, intrusion-lookback — ratifica utente: il perché vive nel codice).
3. **us-v3/ai** `ai_telemetry_entity.ts` — `@Retention("12 months")` su `created_at` + JSDoc why.
4. **us-v3/herald** `sender_log_entity.ts` — `@Retention("3 months")` su `status_changed_at` + JSDoc why — **nodo nullable**: verifica empirica in TOC (righe NULL esistenti?) prima della scelta finale della colonna; se la shape non copre, si corregge la shape non la policy.
5. **docs** — dev-guide: `primebrick-dal-v3/docs/dev-guide/partitioning.mdx` (o nuova pagina retention — verifica struttura esistente in TOC) documenta il contratto completo: `@Retention` default + override + precedenza + fail-loud + convenzione partition-at-birth per high-volume nuove (Q4). User docs: verifica in TOC quale repo ospita la documentazione operatore di queste superfici (candidato `primebrick-v3-docs` — mai indovinare).
6. herald si auto-arma: `needed` diventa true → trigger materializzato al boot — zero wiring (verifica G4).

### Nascita/morte — boot-sweep coerente
Nessuna migration patch necessaria per gli sweep: la dichiarazione vive in entity meta, l'enforcement è runtime. La nascita della retention è il deploy stesso — primo maintenance run post-boot applica. **Nessun dato viene toccato prima del primo sweep legittimo** — e il primo sweep cancella: la spec DEVE provare la cancellazione su righe sintetiche invecchiate, mai su dati reali pre-esistenti senza backup di evidenza.

### Nascita/morte — boot-sweep coerente
Nessuna migration patch necessaria per gli sweep: la dichiarazione vive in entity meta, l'enforcement è runtime. La nascita della retention è il deploy stesso — primo maintenance run post-boot applica. **Nessun dato viene toccato prima del primo sweep legittimo** — e il primo sweep cancella: la spec DEVE provare la cancellazione su righe sintetiche invecchiate, mai su dati reali pre-esistenti senza backup di evidenza.

## SPEC END-USER (TIC-2 — transcribed to `primebrick-workspace/scripts/retention-matrix.test.mjs` al PROCEED)

Persistent spec — eseguita RED pre-implementazione (prove: retention assente), GREEN post.

### Gate di superficie (end-user truths)
- **G1 auth_events expiry**: seminata una riga con `event_at` vecchia di (retention + 1 giorno) + una fresca → eseguito il maintenance callable → la vecchia NON ESISTE PIÙ, la fresca sopravvive. End-user truth: i security event più vecchi della policy non esistono nel sistema
- **G2 ai_telemetry expiry**: stessa forma su `created_at`
- **G3 sender_log expiry**: stessa forma su `status_changed_at` — inclusa prova che il corpo interpolato scompare con la riga (mai retention dei contenuti oltre policy)
- **G4 herald self-arming**: dopo boot herald con registry retentioned, il trigger `herald.partition_maintenance` ESISTE in job.job_triggers — enforcement per costruzione, mai wiring manuale
- **G5 sweep-path non-vacuity**: il report del maintenance run mostra `sweeps` non vuoti con `rows_deleted` coerenti — la prima esecuzione reale documentata del path mai esercitato
- **G6 [se Q3(a)] matrice queryable**: la vista/entity catalogo risponde alla query "cosa vive quanto" includendo SIA le partizionate partman SIA gli sweep — una fonte sola

### Regression net (mai rompere il provato)
- **G7**: `ai_conversations` retention 6 mesi intatta (part_config unchanged), children cascade invariato
- **G8**: audit tables 12 mesi intatte — part_config count invariato post-boot
- **G9**: maintenance run completa senza errori su tutti i servizi armati — nessuna regressione dei 17-run services

### Override gates (il requisito Q1 — end-user truth: il deployer governa la propria policy)
- **G10 override wins**: dichiarato un override `retention_override_auth_events` più corto del meta → maintenance → la riga coperta solo dall'override è sparita. End-user truth: la policy del deployer comanda, il default platform cede
- **G11 fail-loud malformed**: override malformata (`retention_override_auth_events` = "pippo") → maintenance → la riga scaduta resta INTATTA (mai cancellazione errata) e il report porta l'errore esplicito della policy malformata — mai enforcement silenzioso
- **G12 default fallback**: rimosso l'override → il meta default torna effettivo — il sistema non resta mai senza policy

### Forma della spec
- Harness: `node --test` come `vault-m10-config-secrets.test.mjs` — self-cleaning, righe sintetiche con uuid marcati, cleanup in finally
- Il maintenance run viene invocato direttamente sul callable del servizio (NATS request o run interno) — mai attesa dello schedule reale
- Non-vacuity: pre-implementazione i gate G1-G4 falliscono perché lo sweep non cancella nulla (retention assente) — il RED è il comportamento vero del mondo pre-fix, non un mock

## ACCEPTANCE CRITERIA del blocco
1. Spec 9/9 (o il numero finale post-Q) GREEN eseguita in sessione sullo stack reale
2. Prova del 9 end-user: query DB — righe invecchiate sintetiche scomparse, righe fresche intatte, trigger herald presente
3. Parte K del master aggiornata (B2 ✅), reference framework allineati
4. Ledger + commit + push per repo toccati

## Status: ✅ COMPLETATO — BLOCK B2 CLOSED 2026-12-18: spec GREEN 8/8 in sessione + prova del 9 browser (header stale corretto nel censimento 2027-01-01 — la chiusura è ledgered in fondo al piano) — archiviato

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC-1 empirica: censimento partman/entity/volumi/trigger/test-coverage/framework | ✅ done | 2026-12-18 | ledger sopra — machinery completa, gap applicativo, sweep mai esercitato |
| 2 | Domande chiare Q1-Q4 all'utente | ✅ done | 2026-12-18 | ratifiche binding in cima al piano; Q2/Q3 spun out in piani dedicati (`arch-object-lifecycle.md`, `arch-conformity-center.md`); Q4 analisi approfondita con industry research |
| 3 | TIC-2 finale: design completato post-ratifica (override machinery, JSDoc why, docs) + spec G1-G12 disegnata | ✅ done | 2026-12-18 | design + spec verbatim sopra |
| 4 | spec file `retention-matrix.test.mjs` scritta ed eseguita RED in sessione | ✅ done | 2026-12-17/18 | RED eseguito + forensic anomaly risolta — ledger TOC sotto |
| 5 | TOC: implementazione + GREEN in sessione + prova del 9 | ✅ done | 2026-12-18 | GREEN 8/8 + prova del 9 browser — BLOCK B2 CLOSED ledgered in fondo |
| 6 | Closeout: master K-table, framework reference, ledger+commit+push | ✅ done | 2026-12-18 | B2 ✅ nel padre — righe stale corrette nel censimento 2027-01-01 |


## TOC ledger — 2026-12-17 late evening — spec written, RED executed, FORENSIC ANOMALY surfaced

### Spec harness — `primebrick-workspace/scripts/retention-matrix.test.mjs` (NEW, persistent deliverable)

Gates G1-G12 implemented verbatim from this plan. Harness bring-up fixes (mechanical, semantics unchanged): loginActor object-signature (matches the shared helper's real contract), config_entries `type` NN column in the override fixture, G5 rewritten as the universal comprehensive-oracle (zero rows beyond cutoff anywhere, contrasted with the seeded pre-state).

### RED execution in session — the verdicts

| gate | verdict | reading |
|---|---|---|
| G1/G2/G3/G9 | ✖ | expired rows survive — no `@Retention` declarations exist, nothing sweeps — the RED the block exists to close |
| G4 | ✖ | `herald.partition_maintenance` absent from triggers AND census — correct RED: herald has no retention surface today |
| G5 | ✖ | rows beyond cutoff exist — same RED root |
| G7/G8 | ✔ | regression net green even pre-fix — the partition world is intact, exactly as designed |
| G10/G11/G12 | ✖ | override machinery nonexistent — correct RED |

### FORENSIC ANOMALY — the operator chain is broken for `api.*` callables (PRE-EXISTING, platform-level)

Surfaced by the spec's honest-path probe, verified empirically end to end:

1. Writing a one-shot trigger targeting `ai.partition_maintenance` through the governed chancellor entity API: **201 ACCEPTED** — the census knows it.
2. Same write targeting `api.partition_maintenance`: **400 rejected** — "not a declared callable".
3. Census truth (`public.service_registry`): `api` row carries **zero callables**; every microservice registers its own (ai: partition_maintenance+sequence_revive; herald: send.email+notify+sequence_revive — herald correctly LACKS partition_maintenance, having no surface — the self-arming design works for microservices).
4. Root cause (structural, by design comment): **"the BE never sends `service.register` — it owns the registry"** (be-v3/src/index.ts:391) — be-v3 boots manually and never populates `endpoints.callables` in its own registry row. The daily `api.partition_maintenance` system trigger EXISTS only because materialization exempts caller-namespace subjects from census validation.
5. Consequence: **no operator can EVER write or edit a trigger targeting ANY api callable through the governed API** — the operator scheduling surface is broken for the platform's own core service. This blocks B2's honest end-user chain for auth_events (be-v3-owned) — and it is exactly the fixer mandate: c'è tutto (the machinery, the daily trigger, the executor) ma non è come dovrebbe (the governed surface rejects the target).

### Decision point carried to the user — options

- **(A)** Fix be-v3 callable self-registration inside B2 — be-v3 populates its own registry row's callables at boot (it owns the registry DB; no wire registration needed). Scope expansion but philosophically core: the retention operator chain cannot exist without it.
- **(B)** Ledger as separate debt block; B2's spec verifies api-side maintenance through the reschedule-existing-system-trigger operator path (update only `schedule_spec` — validation re-proves the target only when the write carries it) — honest but workaround-shaped.
- **(C)** Other direction the user sees.


## TOC ledger — 2026-12-18 — DEEPENED forensics on user demand: the gap is TWO-layered, my first framing was wrong

### ERRATA on the first forensic report

First report claimed "BE never registers — it owns the registry" as deliberate design philosophy. **Wrong.** Deepened verification (user: "verifica meglio e approfonditamente") proves be-v3 DOES self-enroll every boot — `enrollServiceRegistryIdentity()` (be-v3/src/index.ts:409) is idempotent, self-correcting, and the api row's `endpoints.events` census IS populated by it (derived live from ENTITY_REGISTRY via `api-event-emissions.ts`). The gap is not philosophical — it is an incomplete census implementation with TWO distinct layers.

### The two layers — evidence-verified

**Layer 1 — the enrollment never carries callables.** `enrollApiGatewayRow` payload = `{events, entities}` only (service-registry.service.ts:172-194). Meanwhile the sdk machinery already collects be-v3's real callables: `recordCallable` (sdk/src/nats/callable-registry.ts) captures every `makeNatsRoutes`/`makeNatsRequestRoute` route declared with payload_schema — and `mountPartitionMaintenanceJob`/`mountSequenceReviveJob` run IN-PROCESS in be-v3 through exactly that machinery. `snapshotCallables()` would capture `api.partition_maintenance` + `api.sequence_revive` today with zero new wiring. BUT — boot ordering blocks it: enrollment runs at index.ts:361, the mounts at :374 — the snapshot would be empty. The fix must re-enroll AFTER mounts (or reorder).

**Layer 2 — the status filter would exclude api anyway.** The census read path (`service.registry.get` handler, internal-request-routes.ts:69-75) filters `r.status === "online"`. Live probe: api row status is **active** — never "online", because "online" is heartbeat-driven and be-v3 never heartbeats (it owns the registry). `settings` shares the same `active` platform-row status. Even with callables enrolled, the filter would still hide them. The status semantics for host-owned platform rows are a genuine DESIGN decision (active vs online vs filter widening) — health-check machinery interactions must be understood before touching.

### What is NOT broken — verified

- The callable itself is ALIVE and SERVED: old-world job.job_runs shows `api.partition_maintenance` **succeeded ×13** through 2026-12-17 (plus 3 failed/1 lost in November — pre-existing operational history, not analyzed here). The executor, dispatch, and materialized system trigger all work — only the census/validation surface is blind.
- Microservice self-arming is healthy: ai/chancellor/storage carry partition_maintenance+sequence_revive in census; herald correctly lacks partition_maintenance (no retention surface) while carrying its real callables — G4's design will green by construction when herald gains the surface.
- NO causal interaction with the JH→chancellor rename: the enrollment mechanics are be-v3-internal and predate the rename; the rename stream owns its own fossil cleanup (`job` zombie rows) — foreign territory.

### Operator-path facts verified for the decision

- `run_as` vocabulary: `originator | author | system` — the spec's `author` is valid; lane-coherence validation permits system-lane for zero-permission custom-verify callables like partition_maintenance.
- A PATCH carrying only `schedule_spec` skips the callable re-proof (`assertCallableTarget` fires only when the write carries target_subject) — the reschedule-existing-system-trigger path (option B) is validation-viable in principle; not yet exercised live.

### Cross-stream linkage (user directive 2026-12-18)

The astro compliance-pages stream (`feature-website-compliance-pages.md`) is the product surface that DESCRIBES conformities. **At B2 closeout, this plan contributes its evidence package there** (the retention matrix as shipped truth: tables × periods × override machinery × spec verdicts) so the website lane can narrate it — "aggiorneremo quel piano ogni volta che introduci una nuova conformità con le evidenze". Ledgered here so the handoff is never lost.

### Decision point — unchanged, facts now sharper

- **(A)** Fix the census chain inside B2: enrollment payload + boot ordering + status-semantics decision. Now proven small-but-platform-critical: uses existing machinery (snapshotCallables), mirrors createMicroservice exactly, but touches be-v3 boot and the online/active status semantics — a design call.
- **(B)** Spec verifies api-side via the reschedule-existing-trigger operator path; census gap ledgered as its own debt block.
- **(C)** Other direction.


### Addendum — option-B viability VERIFIED by design (2026-12-18, pre-decision)

User asked for the decision explained well — final verification round on the write path:

- `SYSTEM_TRIGGER_FROZEN_FIELDS = [event_subject, target_subject, run_as, payload_map, filter]` (jobs.service.ts:244) — **`schedule_spec` is deliberately NOT frozen**. The design comment is verbatim: *"the user governs cadence and display, the code owns the inter-service contract"*. Editing a system trigger's schedule is a SANCTIONED product feature, not a workaround — the reconcile preserves user cadence by the same compare.
- `beforeUpdate` runs `assertCallableTarget(body)` on the RAW patch body — a schedule-only patch carries no `target_subject`, so the census validation is skipped by construction (jobs.service.ts:360, 45-47).
- Consequence: the operator chain "edit cadence → fire → restore cadence" is viable TODAY for `api.partition_maintenance` with zero fixes. Option B is not a hack — it is the platform's own intended cadence-governance surface.


### Census empirico completo delle superfici NATS be-v3 (2026-12-18 — risposta alla domanda utente "quali sono i JOB previsti in BE?")

User hypothesis tested: "BE non ha job di nessun tipo, nemmeno retention". **Verdict: empirically FALSE** — census below.

**Schedulable system jobs (sdk-mounted, payload_schema declared → belong in census):**

| subject | trigger materialized | run history (old world, job.job_runs) | verdict |
|---|---|---|---|
| `api.partition_maintenance` | ✅ `0 3 * * *` present in chancellor.job_triggers TODAY (mount → needed=true proven by construction) | **succeeded ×13** through 2026-12-17, failed ×3, lost ×1 | ALIVE, working — THIS IS THE RETENTION EXECUTOR B2 needs |
| `api.sequence_revive` | ✅ materialized | **failed ×7, lost ×1, ZERO succeeded** — `HANDLER_ERROR: could not determine data type of parameter $1` | EXISTS but NEVER worked — SQL param-typing bug in the executor — SEPARATE DEBT, foreign perimeter, ledgered here |

**Service-lane req/reply utilities (NO payload_schema — correctly invisible to the scheduling census by construction):**
`auth.apikey.byHash`, `auth.ctl.resolve_user`, `service.registry.get`, `system.dict.get`, `system.translations.find`, `config.get` — these are mesh utilities, not jobs; they must NEVER appear in the scheduling catalog.

**Subscribe-only / publish-only (never callables by construction):**
ServiceLifecycleSubscriber, wireEntityEventEmission, service.gateway_online publishing.

**The true core of the user's intuition**: the enrollment (`enrollApiGatewayRow`) is events-era code — born when the census question was about EVENTS emissions — and was never extended when the sdk job machinery later mounted real callables inside be-v3. Historical accretion, not design exclusion.

**Consequence-sharpening for the decision**: both api jobs are SYSTEM jobs — self-materialized, self-owned. The operator never NEEDS to create triggers for them in production; cadence governance is already sanctioned (schedule_spec unfrozen). The census gap's practical blast radius TODAY is therefore thin: it blocks ad-hoc operator firing (compliance-demo "run the purge NOW") and any FUTURE operator-schedulable api callable — not any existing production capability. This reweighs the options honestly: the gap is real debt, but not urgent breakage.


## Cross-lane discovery — NATS architecture bolt census (2026-12-18, user: "ci sono dei bulloni aperti — verifica empirica approfondita")

User challenge: REQREP deprecated to HTTP-only, direct pub/sub deprecated for coupling, only JetStream legal. **Deep empirical verification executed — docs first, then live mesh truth.**

### The doctrine truth — what the ratified texts ACTUALLY say (user memory is partially correct)

1. `docs/ai/controller-boundary.md` (canonical): sync req/reply over NATS **measured and rejected** as facade-operation transport — benchmark 2026-11-26: 1.23ms vs 0.091ms HTTP, ~13× structural cost. "NATS keeps events/jobs/durability, where its strengths are real."
2. `arch-nats-durability-campaign.md` (the ratified refinement — FASE 1 census + FASE 2 design): NOT a wholesale ban. Four classes: **state-carrying work items → JetStream durable ALWAYS**; invalidation hints → core legit ONLY with TTL+repull; ephemeral presence → core legit; **REQREP → core legit IF timeout-governed** (audit confirmed all callNats pass explicit timeouts). The coupling deprecation the user remembers is real but scoped: it's the FASE 2 design items (Redis read-through census, TTL+repull) — never executed.
3. Therefore the mesh reqrep utilities (`service.registry.get`, `config.get`, `auth.ctl.resolve_user`, …) are NOT per-se illegal — but `service.registry.get` IS acknowledged transitional coupling (6 fleet consumers verified: ai, chancellor ×2, job-handler fossil ×2, webhook) with its replacement (Redis read-through) designed but never born.

### THE BOLTS — empirically verified in the live mesh (2026-12-18)

| # | bolt | evidence | severity for compliance |
|---|---|---|---|
| 1 | **The job-fire last mile is STILL fire-and-forget for non-durable callables** — `due-forwarder.ts:282` republishes to the callable target with `publishEphemeralLossy`. The partition_maintenance mount (sdk) has NO `durable` flag → the retention executor's nightly fire rides lossy core delivery for EVERY service including api. If the service is down at fire time, the maintenance fire is silently LOST — a retention breach nobody ever sees. Campaign WP2 never executed. | code + zero `AI`/`API`/`CHANCELLOR` workqueue streams in mesh (only HERALD/EMAILSENDER exist — herald born-compliant) | **HIGH — retention enforcement silently losable — directly adjacent to B2's compliance claim** |
| 2 | `service.registry.get` reqrep coupling — 6 consumers fleet-wide; Redis read-through design never born | grep census consumers | medium — coupling, boot-order fragility |
| 3 | `TIC5PROBE` stream — **62,490 debris messages** | mesh probe | hygiene |
| 4 | 4 ephemeral no-filter consumers on JOBS — random hex names, capture the ENTIRE stream, 14 pending each — leaked/orphaned | mesh probe | unknown — needs identification |
| 5 | `exec-ai-partition-maintenance` consumer — created 2026-11-12, zero waiting — fossil of the superseded pre-trampoline design | mesh probe | debris |
| 6 | emailsender stream 6 pending undelivered — dead service, doctrine working as designed but work stranded | mesh probe | foreign lane (notification) |
| 7 | `jh-events-*` consumers on ENTITY_EVENTS — job-handler fossils | mesh probe | rename lane territory |
| 8 | `api.sequence_revive` never succeeded (7/7 failed, SQL param typing) | job.job_runs | separate debt |

### What IS conforme — the migration partially happened

- Herald/email fire paths: service-owned workqueue streams + durable consumers — the doctrine's end-state working (capture is per-subject, so even the forwarder's core publish is stream-captured for THOSE subjects)
- ENTITY_EVENTS durable; JOBS lanes durable; VAULT stream (B1.5 fix); AVSCAN workqueue exists (antivirus — relevant for the future conformity center)
- The trampoline architecture (chancellor forward lanes) is sound design — the hole is only the final hop for non-durable-declared callables

### Perimeter note for B2

Bolt #1 is directly adjacent to B2's compliance claim (retention enforcement must not be silently losable) but belongs to the durability campaign's scope (WP2 + durable-flag adoption on system-job mounts — a one-line-per-mount fix plus stream topology). The campaign plan is dormant at FASE-2-design — revival candidate as its own program block. User decision pending on: B2 path (A/B/C) AND now the bolt disposition.


---

## USER DECISIONS RATIFIED 2026-12-18 (post STOP-report) — binding

**1C — B2 proceeds NOW on the cadence-edit path; the be-v3 census gap becomes the NEXT program block immediately after B2** (never dispersed in generic backlog). The cadence-edit path is a sanctioned product feature (design comment verbatim: "the user governs cadence, code owns the contract" — jobs.service.ts:244 frozen fields do NOT include schedule_spec, verified empirically).

**2D3 — surgical micro-fix of the fire last-mile bolt inside B2**: `durable: true` on the system-job mounts (partition_maintenance + sequence_revive — one line each, machinery already exists and is proven by herald). Debris/orphans/coupling bolts stay with the durability campaign as a future program block.

## Doc receipts (doc:line) — verified 2026-12-18 before implementation

| fact | receipt |
|---|---|
| cadence-edit is sanctioned: frozen fields exclude schedule_spec | `primebrick-us-v3/chancellor/src/modules/jobs/jobs.service.ts:244` |
| trigger update re-validates target on raw write body | `primebrick-us-v3/chancellor/src/modules/jobs/jobs.service.ts:360` |
| durable route contract: "instead of lossy core pub/sub", THE default for state-carrying work items | `primebrick-v3-sdk/src/nats/nats-routes.ts:149-157` |
| durable branch REPLACES core subscription (`continue`, no core sub) → post-fix execution implies durable transport by construction; census recordCallable preserved in both branches | `primebrick-v3-sdk/src/nats/nats-routes.ts:332-346` |
| stream self-bootstraps at mount: `<SERVICECODE>` workqueue, union-merge subjects across batches | `primebrick-v3-sdk/src/nats/nats-routes.ts:276-290` |
| partition mount shape: `subject = svc.partition_maintenance`, mount callable `mountPartitionMaintenanceCallable` | `primebrick-v3-sdk/src/microservice/partition-maintenance-job.ts:104-125` |
| sequence-revive mount: same shape (`svc.sequence_revive`, makeNatsRoutes :104) | `primebrick-v3-sdk/src/microservice/sequence-revive-job.ts:95-124` |
| entity update wire shape: `PUT /svc/<svc>/api/v1/entities/<entity>/<uuid>` body `{entity:{uuid, version, ...fields}}` | `primebrick-workspace/scripts/chancellor-s1.test.mjs:276-287` |
| fire last mile pre-fix: `publishEphemeralLossy` | `primebrick-us-v3/chancellor/src/services/due-forwarder.ts:282` |

## Spec v2 redesign (harness refinement — end-user truths unchanged, firing mechanism honest)

`fireMaintenance(service)` rewritten: find the materialized system trigger for `<svc>.partition_maintenance` in `job_trigger` (via governed list API), PUT `schedule_spec` to `@at <ISO now+10s>` riding the governed chancellor entity API (the exact operator action), poll terminal run evidence, **restore `0 3 * * *` in a finally** (world-clean). No new trigger creation — no census dependency — the census validation path never sees the write because raw-body validation of PATCH/PUT only re-validates when the write transports the target subject (it doesn't — cadence-only edit).

**New gate G13 — durable fire transport (D3)**: for api/ai/herald: the per-service workqueue stream exists in the mesh capturing subject `<svc>.partition_maintenance` AND a durable consumer `<svc>-<svc>_partition_maintenance` exists. PLUS by-construction truth: since the durable branch REPLACES the core subscription, any successful maintenance run post-fix IS proof of durable delivery — no core path exists. RED pre-fix: no AI/API/HERALD-capturing subjects exist today (verified mesh probe 2026-12-18).

## Implementation order (TOC)

1. sdk: `durable: true` on both system-job mounts (partition-maintenance-job.ts, sequence-revive-job.ts)
2. dal-pg: retention override machinery — config-driven override `retention_override_<table>` (system.config_entries, service home schema) wins over entity declaration; malformed override → fail-loud in report, NEVER silent wrong enforcement; override removal → meta default re-applies
3. entities: `@Retention` declarations with JSDoc-why — be-v3 auth_events (event_at, 12mo), ai ai_telemetry (created_at, 12mo), herald sender_log (status_changed_at, 3mo)
4. docs dev+user (enforcement + override contract + why-the-defaults)

## Program queue update (ratified structure)

1. **B2 retention-matrix** — in flight (this plan)
2. **NEXT: be-v3 census gap block** — callable enrollment + boot ordering + status-semantics design (needs own TIC — the active/online question is genuinely open)
3. THEN: durability campaign revival (debris/orphans/coupling bolts — TIC5PROBE 62k, ephemeral leaks, exec fossil, census Redis read-through)
4. B2a arch-object-lifecycle, B2b arch-conformity-center (seeds exist)


## SPEC v2 RED — EXECUTED IN-SESSION 2026-12-18, verified correct

Harness bring-up discovery: PUT full-row transported `target_subject` → census re-validation fired (400). Fix: the entity update validator is `partial: true` by design (entity-router.ts:1032) — the write carries ONLY `{uuid, version, schedule_spec}`, merge semantics preserve the rest, target never enters the body. This IS the operator cadence edit.

RED verdicts (all correct): G1-wave ✖ (herald trigger absent — api/ai fire fine, sweeps don't delete); G4 ✖; G5 ✖; G10/G11/G12 ✖ (override machinery absent); G13 ✖ (no stream captures the subjects); **G7/G8 ✔ regression net**.

Empirical proofs captured: 4 real `succeeded` runs (api ×3 + ai ×1, 11:16 UTC) through the cadence-edit path; cadences restored to `0 3 * * *` post-run; run report shape confirmed `{"sweeps": [{table, column, retention, rows_deleted}], "parents": [...]}` — the override loudness lands in this report.


## BLOCK B2 CLOSED — GREEN 8/8 + prova del 9 (2026-12-18)

**Spec GREEN in-session**: G1/G2/G3/G9 (wave, 39.3s), G4 enforcement-by-construction (herald trigger materialized at boot — sender_log @Retention armed the mount), G5 universal oracle, G7/G8 regression, G10 override-wins, G11 fail-loud malformed, G12 default-fallback, G13 mesh durability (AI/API/HERALD streams capture both subjects, durable consumers alive — the fire can no longer be lost silently).

**Implementation shipped**: sdk durable:true on both system-job mounts (durable REPLACES core sub — execution implies durable transport by construction); dal override machinery (retention_override_<table> in home-schema config_entries, malformed → loud error in report, row survives); @Retention on be-v3 auth_events.event_at (12mo), ai ai_telemetry.created_at (12mo), herald sender_log.status_changed_at (3mo); dal regression net extended 6/6 green; docs partitioning.mdx + gdpr-data-protection.mdx (the "retained indefinitely" claim corrected).

**Prova del 9 (real browser, ephemeral admin)**: operator surface /system/chancellor/job_triggers renders all 7 partition-maintenance triggers — cadence "Alle 03:00", execution counts real (api 8, ai 2, herald 1 — first herald maintenance run EVER succeeded 12:49:01), next run tomorrow. Screenshot b2-prova9-triggers.png.

**i18n label debt found+fixed in-flight**: trigger list rendered raw key `herald.callable.partition_maintenance.label` — herald had 0 keys (the mount armed itself via B2's @Retention — presentation debt created by the enforcement). Fixed: herald patch 20261218130000 + storage patch 20261218131000 (7 languages × label+desc, ai-pattern shape), MANIFESTs re-signed dev-micha-3. HERALD verified rendering "Manutenzione partizioni" in browser post-restart. STORAGE: patch written+signed, migration applies at next natural service boot (dev-env restart collided with parallel-lane process churn — NOT a product defect; production deploys apply automatically). api/job raw subjects are be-v3 translations-architecture + JH-rename-fossil territory → owned by the census-gap block / rename lane respectively.

**Handoff per ratified compliance-pages linkage**: evidence package for the astro compliance-pages stream — retention matrix truth shipped: auth_events 12mo, ai_telemetry 12mo, sender_log 3mo (overridable per-tenant via config); executor partition-maintenance durable-fired nightly 03:00; spec verdicts + prova del 9 screenshot. → `feature-website-compliance-pages.md`

## Next block (ratified 1C): be-v3 census gap

api registers ZERO callables in service_registry: enrollment payload carries {events, entities} only, enrollment runs BEFORE mounts (boot ordering inversion), and the census online-filter would hide api anyway (host-owned rows are status=active, heartbeat never runs on be-v3). Callable itself is ALIVE (13 succeeded runs pre-cutover). sequence_revive SQL typing bug (7/7 failed, never once succeeded) is inside that block's perimeter.
