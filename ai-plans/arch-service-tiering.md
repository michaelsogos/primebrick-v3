# ARCH — Service Tiering: ALWAYS-ON vs ON-DEMAND (scale-to-zero)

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

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-sdk/docs/dev-guide/service-registration.mdx:8-11` | `ServiceRegistrar` registra via eventi NATS; il BE persiste in `service_registry`; il microservizio non tocca mai il DB | il problema "come fa il proxy a sapere che il servizio è pronto" è già risolto in piattaforma — evidenza cardine del tiering |
| `primebrick-v3-sdk/docs/dev-guide/service-registration.mdx:33-37` | subjects: `service.register`, `service.heartbeat` (30s), `service.unregister`, `service.stale` (watchdog), `service.gateway_online` (broadcast BE startup) | esiste già un vocabolario lifecycle completo, incluso il caso BE-restart |
| `primebrick-v3-sdk/docs/dev-guide/service-registration.mdx:41-49` | register è handshake request/reply con retry 5s fino ad ack; `gateway_online` è broadcast non-queued e ogni servizio live si re-registra | un servizio appena avviato a freddo si rende visibile al proxy per costruzione, senza polling inventato |
| `primebrick-v3-sdk/docs/dev-guide/nats-client.mdx:93-112` | `{ queue }` sui work subject: una replica processa; broadcast senza queue per eventi di stato locale | la semantica di consegna è già corretta per servizi che vanno e vengono |
| `primebrick-v3-sdk/docs/dev-guide/nats-client.mdx:112-113` | i consumer JetStream hanno durable identity — nessun queue group necessario | i messaggi per un consumer spento restano durevoli nel broker: il lavoro non si perde mentre il servizio dorme |
| `primebrick-v3-sdk/docs/dev-guide/nats-client.mdx:174-191` | `jetstreamSubscribe` è l'unica via sanzionata al consumo durable; crea/riconcilia il durable pull consumer | il consumer dormiente si riaggancia allo stesso durable al risveglio — riprende da dove la coda era |
| `primebrick-us-v3/docs/dev-guide/architecture.mdx:96-97` | graceful shutdown: SIGTERM → stop heartbeat → unregister → close NATS → close DB | lo spegnimento pulito esiste già in ogni servizio: il tiering orchestra qualcosa che è già governato |
| `primebrick-us-v3/docs/dev-guide/architecture.mdx:111-114` | ogni microservizio ha schema PG proprio, mai scrive schema altrui | i servizi sono stateless su disco locale: stato in PG/NATS — prerequisito assoluto dello scale-to-zero, già rispettato |
| `primebrick-us-v3/docs/dev-guide/architecture.mdx:80-86` | boot: schema identity da `OWNED_SCHEMAS` const, config runtime da `config_entries` PG | nessuna configurazione locale effimera impedisce kill/restart arbitrari |
| `primebrick-v3-sdk/docs/dev-guide/migrations.mdx:19-20` | `dbPatches` gira **prima di qualsiasi traffico di dominio** nel boot | il cold start include il costo del check migrazioni — da misurare, non assumere |
| `primebrick-v3-sdk/docs/dev-guide/migrations.mdx:45-52` | boot degraded su migration failure; recovery live senza restart | attenzione: nel mondo on-demand il boot avviene spesso — il check migrazioni deve essere cheap (manifest compare), altrimenti il cold start esplode |
| `primebrick-be-v3/docs/dev-guide/proxy.mdx:21-45` | il proxy fa registry lookup, auth resolution, forward verbatim | il BE è l'unico ingresso: è il punto naturale dove intercettare "servizio offline" e triggerare il wake |
| `primebrick-us-v3/AGENTS.md` regola 10 | webhook esterni: `POST /webhook/{service_code}` → JetStream `webhook.<code>.received` → consumer durable del target US | pattern già esistente di servizio queue-driven — il template del tier on-demand asincrono |
| `primebrick-us-v3/AGENTS.md` sezione docker image build | ogni servizio è immagine self-contained via `pnpm deploy` | stop/start di un servizio = stop/start di un container singolo, senza dipendenze di build |
| `primebrick-workspace/ai-plans/_template.md:21-29` | formato receipts/ledger vincolante | questo piano li segue |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-14 | doc re-read tiering (sdk service-registration, nats-client, migrations; us-v3 architecture/AGENTS; be proxy) | ✅ receipts complete | righe citate sopra lette in sessione | questo piano nasce come decision-record + TIC evidence; nessuna implementazione |
| 2026-12-14 | user direction in chat (lane object-storage) | ✅ direttiva binding registrata | "se definisco una MISSION CRITICABILITY E SLA posso eventualmente i servizi su 2 TIER LOGICI ALWAYS ON E ON DEMAND" — risposta analitica: sì, pattern scale-to-zero, e la piattaforma ha già metà del macchinario; utente: "la parte dei microservizi on-demand la affrontiamo in un nuovo future plan che devi fare. aggiungi tutti i dettagli e le evidenze" | TIC empirica: misurare boot time reali per servizio — mai misurati oggi |
| 2026-12-14 | lifecycle governance design (Parte G) — waker infra-transversale, adapter per deployment target | ✅ RATIFICATO utente: "perfetto" | confine prodotto/adattatore chiuso: semantica lifecycle sempre nostra, meccanismo per target (docker waker / terraform cloud native / KEDA / noop); avscan = primo consumatore | TIC T1 misura boot time quando la lane si apre esecutivamente |

## Status: ⚪ TODO (future plan — decision record + TIC da eseguire) — Plan date: 2026-12-14 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC — misura empirica boot time per servizio rappresentativo (cold start completo: container start → migrazioni check → register ack → prima richiesta servita) | ⏳ not done | — | senza questi numeri ogni classificazione è opinione |
| 2 | TIC — misura docker stop/start timing e comportamento JetStream lag con consumer spento (publish mentre dorme → wake → drain time) | ⏳ not done | — | |
| 3 | TIC — survey opzioni orchestrazione container (docker socket supervisionato vs alternative) con analisi sicurezza docker.sock | ⏳ not done | — | docker.sock = root-equivalent sul host: threat model obbligatorio |
| 4 | Design waker/supervisor + classificazione SLA per servizio → ratifica utente | ⏳ not done | — | matrice proposta in Part C come bozza, non decisione |
| 5 | Implementazione (slices con wrapper, piano a parte se grosso) | ⏳ not done | — | |

---

## 🔄 RESTART BRIEF — LEGGI SOLO QUESTO

### Missione (direttiva utente binding, 2026-12-14)
**"TENERE FEDE ALLA PROMESSA DI AVERE I COSTI BASSI — docker acceso a fare niente costa anche in cloud."**
L'utente chiede: definendo per ogni servizio una **mission-criticality** e uno **SLA**, si possono separare i servizi in **due tier logici — ALWAYS-ON e ON-DEMAND**? Risposta analitica ratificata in chat: **sì**, è il pattern scale-to-zero/wake-on-demand; la piattaforma Primebrick possiede già la metà difficile del macchinario (service registry event-fed, JetStream durable, statelessness, graceful shutdown). Questo piano è il contenitore di dettagli ed evidenze e la traccia per la TIC empirica. NON è un piano di implementazione: l'implementazione nasce solo dopo la TIC e la ratifica del design.

### Fatto architetturale chiave
I servizi che l'utente classifica come mission-critical (**BE, JH**) restano always-on insieme al substrato (**PG, NATS, SeaweedFS, webhook ingress**). I servizi "necessari solo quando servono" (citati dall'utente: **ES emailsender, AI**) sono i candidati on-demand. La classificazione finale non è un'opinione: è una funzione di **boot time misurato** vs **budget di latenza/lag dichiarato per servizio**.

### Vincolo di non-scopo
Questo piano NON copre: scaling orizzontale multi-replica (altro problema), billing cloud, kubernetes. Il target è il deployment docker-compose self-hosted single-host di Primebrick (SME) e installazioni cloud singole. Lo storage engine (SeaweedFS) è escluso per costruzione: è il disco, sempre acceso — vedi `arch-object-storage.md`.

---

## Parte A — Evidenza: cosa la piattaforma ha GIÀ (i mattoni dello scale-to-zero)

### A.1 Il problema della discovery è risolto
Lo scale-to-zero fallisce in genere su un punto: come fa il chiamante a sapere quando il servizio appena avviato è pronto a ricevere traffico. In Primebrick questo è già costruito:

- `service.register` è un handshake request/reply con retry ogni 5s fino ad ack positivo dal BE (`service-registration.mdx:41-46`): un servizio cold-started si annuncia da solo e il BE lo persiste in `service_registry` — il proxy lo vede senza polling inventato.
- Il caso "BE riparte mentre i servizi girano" è già governato da `service.gateway_online` broadcast (`service-registration.mdx:48-49`).
- Esiste già il concetto di `service.stale` (watchdog su heartbeat silence): la piattaforma sa già distinguere vivo/morto.

### A.2 Il lavoro non si perde mentre il servizio dorme
- JetStream durable consumers: i messaggi pubblicati verso un consumer spento restano nel broker (`nats-client.mdx:112-113`); al risveglio `jetstreamSubscribe` riconcilia lo stesso durable e il drain riparte (`nats-client.mdx:174-191`). **Un servizio queue-triggered spento non perde una singola unità di lavoro per costruzione** — il costo è solo lag, mai perdita.
- Il pattern è già in produzione logica nel webhook ingress: `POST /webhook/{code}` → JetStream → durable consumer del target US (us-v3 AGENTS.md regola 10). Emailsender è già strutturalmente un servizio di questo tipo.

### A.3 I servizi sono uccidibili per dottrina
- Stateless per costruzione: stato in PG/NATS, config runtime in `config_entries` PG, schema identity in codice (`architecture.mdx:80-86,111-114`). Nessuno stato locale che vieti kill/restart.
- Graceful shutdown già implementato ovunque: SIGTERM → unregister → close (`architecture.mdx:96-97`) — il tiering orchestra qualcosa di già pulito.
- Ogni servizio è immagine docker self-contained (pnpm deploy): stop/start unitario, niente dipendenze di build.

### A.4 Il punto di intercettazione esiste
Il BE proxy è l'unico ingresso HTTP e fa già registry lookup a ogni richiesta (`proxy.mdx:21-45`): è il punto naturale in cui la condizione "servizio offline" è osservabile e dove un wake trigger può essere inserito senza nuovi attori di rete.

## Parte B — Evidenza: cosa MANCA (il macchinario da costruire)

| # | componente mancante | perché serve | rischio/nota |
|---|---|---|---|
| 1 | **Waker/orchestrator**: chi esegue materialmente `docker start`/`stop` | oggi nessun attore in piattaforma può avviare container | richiede accesso al docker socket o equivalente — **docker.sock è root-equivalent sull'host**: threat model obbligatorio in TIC (T3) |
| 2 | **Idle detection + stop policy**: chi decide che un servizio è inutilizzato da N minuti | spegnere troppo presto = flapping; troppo tardi = risparmio perso | policy per servizio, non globale |
| 3 | **Wake-on-publish** per servizi NATS-triggered | il publisher non deve sapere chi è sveglio; qualcuno deve osservare "coda non vuota + consumer assente" e svegliare | due forme possibili: publisher-side hint, o micro-watcher always-on che osserva JetStream — decidere in design |
| 4 | **Anti-flapping backoff** | un servizio in crash-loop non deve essere riavviato all'infinito a spese della piattaforma | standard: exponential backoff + circuit breaker + alert |
| 5 | **Misura boot time reale** | TUTTA la classificazione dipende da questo numero e oggi non esiste | TIC T1 — mai scritto "lo misureremo dopo": è il primo task |
| 6 | **Idle window / warm window logic** | quanto resta acceso dopo l'ultimo uso | parametro per servizio nel modello SLA |

Nota critica onesta: **il waker stesso è sempre acceso** — chi sveglia lo svegliatore? Deve quindi essere minuscolo (un demone supervisione in BE stesso, o un micro-container dedicato: decisione di design). Il costo sempre-acceso residuo della piattaforma = substrato + waker.

## Parte C — Il modello di classificazione (bozza per ratifica, NON decisione)

### C.1 I due parametri SLA per servizio
1. **Max cold-hit latency**: quanti secondi extra può pagare il primo utente che colpisce il servizio freddo.
2. **Max queue lag**: per servizi queue-driven, quanto ritardo massimo è accettabile tra publish ed esecuzione.

La classe del servizio diventa meccanica: `boot_time_misurato + margine ≤ SLA` → on-demand eleggibile; altrimenti always-on. **Senza la misura T1 questa tabella è vuota per definizione.**

### C.2 Matrice preliminare (ipotesi da validare con la misura — non ratificata)
| servizio | tier proposto | razionale |
|---|---|---|
| BE (proxy/ingresso) | always-on | è l'ingresso: nessuno può svegliarlo |
| PostgreSQL, NATS | always-on | substrato di stato di tutto |
| SeaweedFS | always-on | è il disco dei bytes — piano storage |
| JH (job handler/scheduler) | always-on | se deve svegliare altri a orario, deve essere sveglio |
| webhook ingress | always-on | traffico esterno imprevedibile, non può pagare cold start |
| emailsender | on-demand con **wake-on-publish** | caso critico OTP: l'utente aspetta il codice; lag budget pochi secondi → NO polling a tick lunghi |
| AI services | on-demand | l'utente aspetta già decine di secondi la generazione: cold start irrilevante in proporzione |
| export/report/batch | on-demand | nessun attore in attesa; lag irrilevante |
| virus scanner (lane storage) | on-demand/effimero o assente | già deciso nel piano storage: mai sempre acceso |
| settings/config/session hot path | always-on | toccati a ogni click utente: cold hit inaccettabile |
| storage US | on-demand-capable ma naturalmente caldo | ogni vista allegato lo tocca: in pratica resterà warm quasi sempre da solo |

### C.3 Tier 0 — il risparmio gratis prima di qualsiasi macchinario
Prima dello scale-to-zero esiste il livello banale: **mai avviare ciò che il cliente non usa** — docker compose profiles per feature (niente AI attivata = container AI mai creato). Per installazioni SME è qui la quota grossa del risparmio, a complessità quasi zero. Il tiering on-demand è per servizi usati da tutti ma raramente. Entrambi i livelli vanno progettati; il Tier 0 non richiede questo piano ma ne riduce il perimetro.

## Parte D — Onestà sui costi reali dello scale-to-zero

1. **Cold-start latency è il prezzo, sempre.** Si sposta costo da RAM-idle a latenza-primo-colpo. Va accettato servizio per servizio, non in astratto.
2. **Migrazioni a ogni boot**: `dbPatches` gira prima del traffico a ogni avvio (`migrations.mdx:19-20`). Se il boot diventa frequente il check deve restare cheap (manifest compare). Se mai diventasse costoso, è un blocker del tiering per quel servizio — da misurare in T1.
3. **Dove si materializza il risparmio**: su VPS a costo fisso il risparmio è "stare in un'istanza più piccola" (RAM), non billing al secondo. Su cloud per-compute il risparmio è diretto. Va dichiarato nel business case, non assunto.
4. **Thundering herd / dipendenze implicite**: servizio A on-demand che dipende da servizio B on-demand = latenza composta. La mappa delle dipendenze sincrone tra US va censita in TIC — se esistono catene sincrone US→US, il tiering di quelle catene è vincolato.
5. **Osservabilità**: un servizio spento non emette metriche/log — dashboards e alert devono distinguere "spento per policy" da "morto". Il concetto `service.stale` esiste già ma non conosce il tiering: va esteso il modello.

## Parte E — Domande aperte per l'utente (dopo TIC, mai indovinate)

1. Chi è il waker: demone dentro il BE vs micro-container supervisor dedicato (costo: un always-on in più, ma isolato)? Raccomandazione da costruire in TIC con threat model docker.sock.
2. SLA numerici per servizio: quanti secondi di cold hit/lag sono accettabili per emailsender (OTP!), AI, export?
3. La classificazione è per-installazione (config cliente) o globale di piattaforma? Ipotesi: default di piattaforma + override per installazione — da ratificare.
4. Dev-stack: il tiering si applica anche in sviluppo o solo in produzione? (In dev i servizi girano con `--hot`: probabilmente esenti — da ratificare.)

## Parte F — Relazione con gli altri piani
- `arch-object-storage.md`: lo US storage nasce stateless e boot-fast **per essere tier-1 compatibile** — vincolo di design registrato anche là. SeaweedFS stesso resta always-on per costruzione.
- Lane event-architecture completata: i consumer JetStream durable sono il prerequisito — già esistente.
- Futuro: se il tiering si implementa, ogni nuovo microservizio deve dichiarare la propria classe SLA nel census di enrollment (estensione del contratto `service.register` — da progettare in fase di design).

## Parte G — Lifecycle governance: cosa è prodotto, cosa è adapter (direttiva utente 2026-12-14)

### Direttiva binding (testuale)
L'infra lifecycle è **gestita nativamente dal prodotto fin da subito, ma opzionalmente sostituibile con parti non governate da noi e da noi consumate** — stesso pattern di PG/Redis/IAM: connection string + adapter, niente di eccezionale. La complessità dipende da quanto dobbiamo/vogliamo governare la docker engine. Deployment target dichiarati: (1) easy install single-machine docker engine (win/mac/lnx — quella attuale, "regge bene"); (2) cloud container engines senza controllo della docker engine (Cloud Run GCP, Azure Container Apps); (3) future varianti cloud di PG/Redis/IAM via connection string.

### Fatto tecnico decisivo (evidenza, non opinione)
Il problema wake esiste **solo dove esiste una docker engine nuda che governiamo noi**. Sulle piattaforme serverless-container il problema è già risolto dal vendor:
- **Cloud Run / Azure Container Apps**: scale-to-zero nativo e wake-on-HTTP nativo — e soprattutto **non esiste docker.sock**: il nostro waker lì NON PUÒ funzionare, non è una scelta, è impossibile. La via nativa è l'unica — ed è gratis.
- **Kubernetes**: KEDA è lo standard (ScaledObject con scaler per code, incluso NATS JetStream) — ancora una volta: si consuma, non si costruisce.
- **Easy install docker engine (win/mac/lnx)**: nessuna primitiva nativa (moby#50526 aperta) — qui e solo qui serve il nostro waker.

### Architettura risultante: due strati separati per costruzione
1. **Product-native lifecycle SEMANTICS (sempre nostro, deployment-independent)**:
   - i servizi dichiarano classe SLA/tier + idle policy + wake trigger nel census;
   - l'emissione del trigger (es. US storage: fire wake quando triage diventa non-vuota) è codice di prodotto — chiama un endpoint logico `lifecycle://wake/<service>`, mai docker API direttamente;
   - lo shutdown self-handed (exit processo su idle) è codice del servizio — identico su ogni piattaforma.
2. **Lifecycle MECHANISM adapter (per deployment target, selezionato a deploy time)**:
   - `docker` adapter = **il waker**: container minuscolo (~15 MiB) nel compose default, unico detentore di docker.sock, espone solo `POST /wake/<service>`/subject NATS verso container hardcoded/labeled. È esso stesso l'enforcement ACL — anche compromesso, può solo avviare container primebrick fermi, mai crearne/eseguire arbitrari. Posizione architetturale: **infra transversale**, fisicamente un container nel compose ma logicamente sta con NATS/PG/SeaweedFS, non con gli US di dominio. NON host-level agent: romperebbe la install story docker-only su win/mac/lnx; docker.sock funziona identico su Docker Desktop win/mac e linux nativo.
   - `cloudrun` / `containerapps` adapter = configurazione terraform a deploy time: min-replicas=0, mapping del wake trigger sulla request path nativa — il nostro waker **non viene nemmeno deployato**. La semantic product-native resta identica; cambia solo chi la esegue.
   - `k8s` adapter = KEDA ScaledObject — future work, stesso contratto.
   - `noop` adapter = tutto always-on per clienti a cui non interessa — il default deve essere dichiarato (proposta: noop OFF, tiering ON nel default easy install).

### Risposte puntuali alle domande utente
- **"è a livello container o infra sub-docker trasversale?"** — infra transversale che VIVE in un container: è il piano infra del deployment, trasversale a tutti i container di dominio. Nulla può stare "sub-docker" senza diventare host-agent, e host-agent è escluso perché rompe l'install easy win/mac/lnx.
- **"terraform a deploy time sfruttando i listener warmer nativi del cloud ed escludendo i nostri, o sempre noi?"** — terraform/nativi sulle piattaforme cloud, nostro waker solo dove governo la docker engine. Non è una preferenza: è l'unica forma possibile, perché lì docker.sock non esiste. E conviene: lo scale-to-zero nativo cloud è migliore di qualunque cosa costruiremmo.
- **"redis/pg/iam altrove via connection string e adapter"** — confermato: lifecycle entra nella stessa famiglia. Stato esternalizzato via connection string (PG/Redis/NATS/S3), identità via adapter IAM, compute-lifecycle via adapter deployment-target. Il prodotto governa le semantiche; il deploy sceglie i meccanismi.
- **complessità residua onesta**: rootless docker (socket path diverso), SELinux, Docker Desktop VM networking — sono dettagli di configurazione deploy-time dell'adapter `docker`, non architettura. Cloud Run ha un caveat semantico reale da progettare quando quel target sarà abbracciato: scala a zero su traffico HTTP, mentre avscan è subscriber NATS — il wake esplicito HTTP risolve anche questo perché la chiamata wake È traffico HTTP nativo per la piattaforma.

### Prima use case (già ratificata in arch-object-storage T1.e-bis)
`avscan` è il primo consumatore: trigger = triage non-vuota, wake = waker docker adapter, self-shutdown = exit processo. Il waker nasce generico nel contratto (wake per service label) anche se il primo implementato è uno solo — il tiering non si rifà da zero quando arrivano gli altri servizi on-demand.
