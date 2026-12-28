
## Slice 5 — authed calibration — STATO 2026-12-28T10:30 — bloccata a un passo dal verde, causa misurata

- Spec `spec-authed-harness.mjs` scritta, RED onesto catturato (5 fail: harness produceva solo misura auth-public).
- Implementazione authed completata e committata (0ee98c8): modalità `--mode authed`, attore effimero via machinery `test-auth-actor.mjs` di develop, raffiche su letture list paginate, cleanup ledgered.
- **BLOCCO misurato, non teorizzato**: `readVaultSecretsThroughCustody` in develop ha coordinate sonda HARD-CODED pre-DevStack (`primebrick-avalon-dev` + path checkout macchina) — quel nome container non esiste più (riname DevStack: container ora `<brick>`). Risultato: mappa vuota, machinery fallisce onesta "idp_client_secret unavailable".
- **Prova del 9 eseguita**: la STESSA catena custody girata dentro bedivere-security (mount lane + sdk link presenti) restituisce SECRET:PRESENTE — il vault ha il segreto, la catena è sana, è solo la sonda che punta a un container inesistente.
- **La compliance lane ha già la riparazione** nel proprio branch non mergiato: versione env-aware (VAULT_PROBE_CONTAINER/WORKDIR) dello stesso file — loro spec la usano e passano 6/6.
- Escalato all'utente con opzioni (patch minimale portata da noi / coordinamento scritto compliance / attesa merge).

## CENSUS post-DevStack-rename (direttiva utente 2026-12-28 ~10:45) — censimento chiuso, ricevute inline

**censimento completo: si** — perimetro: flotta docker integrale, registry PG, spec canonica devstack-uat 25/25,
probe inter-brick dalla fabric, grep fossili su workspace/scripts + sdk/tools+src + us-v3 scripts+src, config_entries DB.

1. Flotta UAT completa e conforme: 10 brick bare-named, spec canonica 25/25 GREEN (B1-B6,C1-C2,D1,E1,L1-L5) eseguita
   in sessione. Prima run 21/25 = artefatto di invocazione (cwd scripts/ → doppio scripts\scripts) — stessa lezione rs-lane.
2. Inter-brick reachability misurata da dentro la fabric (vantage lancelot): 200 kay/chancellor/crm/herald/avalon/blaise/
   bedivere/galahad; lancelot sano su 3001 (mia probe su 3000 = artefatto); nimue 503.
3. ANOMALIA nimue DOPPIA misurata: (a) onnxruntime-node glibc-linked non caricabile su Alpine/musl — embedding pipeline
   rotta in production-shape, 0 chunks embedded; (b) health check llm ECONNREFUSED — primebrick-ai-llm exited da 8 giorni.
4. boilerplate UAT presente+healthy a inizio census, rimosso DURANTE il census — rs-lane attiva in parallelo
   (rs-boilerplate-rs Up 2 minuti) — moving target concorrente, non difetto misurato.
5. CLASSE FOSSILE censita — pattern docker exec primebrick-<brick>-dev + path /mnt/host macchina, rotta in due coordinate
   (nome inesistente E zero-mount UAT): vault-custody-read.mjs (VIVA, blocca security-lane), fabric-instance-pin/job-pin
   (spec vive regression, hardcoded herald-dev), avalon-rename.test (one-shot), avalon-mint-credential/publish-email-assets
   (ops manuali, docs invocazione stantie), machine-download.mjs (zero consumer nel perimetro blaise — fossile),
   scaffold-proof/chancellor-docker-dev/config-heal-proof (prove one-shot — fossili per costruzione).
6. Zero fossili in runtime src/ (sdk+us-v3) e zero in config_entries DB — la rottura e' confinata a test/harness machinery.
7. Registry: multi-istanza per codice conforme alla ratifica; fossili avalon_drivex (forma suffissata ILLEGALE ratificata —
   drivex non convergente, gia' ledgered in dottrina) e stale accumulati — GC registry S-D debito noto.

## CENSUS CROSS-LANE vault-probe + fabric-pin (direttiva utente 2026-12-28 ~11:30) — censimento chiuso

**censimento completo: si** — perimetro: git log/diff --all su workspace repo e us-v3 per i tre file, branch remoti
integrali, piani iam-lane, env container bedivere-security. Fonti: git rev-parse verificati inline.

1. **fabric-instance-pin/job-pin specs: NESSUNA lane ci lavora** — zero modifiche su TUTTI i branch lane
   (compliance/cs/py/rs/drivex/iam verificati uno a uno, diff vs develop vuoti). Ultimo tocco: arch-dynamic-port-fabric
   dicembre. Il campo riparazione e' libero — il sospetto utente "l'avessero gia' risolto" e' smentito per le spec pin.
2. **vault-custody-read: DUE riparazioni private divergenti, MAI consegnate** — compliance-lane (97dfec4: env override
   VAULT_PROBE_CONTAINER/WORKDIR) e drivex-lane (e388446: env override + cd WORKSPACE_ROOT_IN_CONTAINER). Entrambe
   non in develop (merge-base verificato), ENTRAMBE mantengono il default morto primebrick-avalon-dev: anche mergiate,
   senza env settata il probe muore. Nessuna delle due implementa discovery vera. cs/py non toccano il file.
   Confermato il frame utente: scoperta-a-rate nella dimensione cross-lane — tre lane inciampano nello stesso fossile,
   ognuna ripara in privato, develop resta rotto.
3. **rs-w44-instance-pin branch**: nome fuorviante — porta solo ledger devstack polyglot W44/W48, zero lavoro pin.
4. **iam-lane esiste** (piani casdoor upgrade, iam-fe-lancelot-contract) — territorio identita'/Casdoor-Ory.
   Security-lane (noi) = vulnerability detection/rate-limit. Correzione identita' utente confermata vera.
5. **WORKSPACE_ROOT_IN_CONTAINER assente in bedivere-security** — la premessa drivex vale solo per container
   devstack-created, non per quelli manuali pre-1.1 (il nostro).
6. Design riparazione convergente (ratifica utente "facciamo bene"): env override prima (compatibilita' backward
   con entrambe le forme private), poi DISCOVERY vera (membro prime-bricks-dev con mount workspace), poi fallimento
   onesto con rimedio. Coordinamento scritto compliance/drivex nel piano condiviso.

## COORDINAMENTO CROSS-LANE scritto — vault-custody-read canonico (security-lane → compliance/drivex, 2026-12-28)

Terreno: `scripts/vault-custody-read.mjs` — machinery condivisa arch-vault-kms. Fatto: le vostre riparazioni
private (compliance 97dfec4 env-override; drivex e388446 env+WORKSPACE_ROOT cd) non sono mai arrivate in
develop e develop era rotto per tutti (default morto, zero discovery). La security-lane ha implementato la
versione canonica convergente SU DIRETTIVA UTENTE ("facciamo bene per sistemarla") nel proprio branch:
- env override VAULT_PROBE_CONTAINER/WORKDIR invariati e prioritari — le vostre spec esistenti continuano
  identiche, zero migrazione;
- discovery zero-config: membro prime-bricks-dev con mount workspace + brick dir con @primebrick/sdk
  risolvibile (prova test -d, mai guess) — il default morto e' estinto dal modulo;
- fallimento onesto con diagnostica stderr (vostro hardening preservato: timeout 150s, stderr slice).
Spec: `scripts/vault-custody-read.test.mjs` GREEN 5/5 in sessione. Nota per compliance: abbiamo visto il
vostro merge in corso (UU su questo file nel worktree) — la vostra sintesi working-copy e' semanticamente
assorbita; alla convergenza il merge e' banale perche' i nomi e le meccaniche coincidono. Prossimo passo
in mano all'utente: la versione canonica va in develop (offerta utente registrata in chat 2026-12-28).

## WAVE ledger — riparazione vault probe + sblocco slice 5 (2026-12-28)

1. Verifica pre-modifica come da direttiva: versioni compliance/drivex lette integralmente, merge compliance
   in corso osservato (MERGE_HEAD bc9ae21, working-copy synthesis letta), WORKSPACE_ROOT_IN_CONTAINER
   misurato presente nei container devstack-created (crm/blaise/bedivere-compliance, avalon/lancelot-drivex,
   rs-boilerplate-rs) e ASSENTE in bedivere-security (hand-created pre-1.1) — il resolver copre entrambe
   le forme (env prima, mount-destination inspect poi).
2. Spec RED onesto catturato (1 pass/4 fail) → implementazione terza versione → SPEC GREEN 5/5 eseguita
   in sessione due volte (seconda dopo rewording docstring — A5 byte-strict).
3. Prova del 9 end-user: la catena slice-5 sbloccata — spec-authed-harness GREEN 7/7 in sessione:
   attore harness-cal-2ymowo minted+destroyed, 100/100 risposte 200 sulla list customer via gateway,
   istogramma authed presente (75 eventi consumo, 1 finestra, bucket le=100 count=1).
   Bug miei trovati e corretti in corsa (ledgered, mai nascosti): (a) loginActor ritorna il token grezzo
   non un oggetto — mio misuse, fix cookie=`access_token=${token}` canonico compliance; (b) path list
   canonico richiede suffisso /list (405→200) — doc entity-crud-pipeline.mdx:57-62.
4. La misura spec-scale e' piccola per costruzione — la calibrazione full-scale e' la slice 5 vera,
   ora sbloccata end-to-end.

## CONSEGNA IN DEVELOP ESEGUITA — vault-custody-read canonico (2026-12-28, direttiva utente gitflow)

Integrate develop nella feature (merge pulito, develop era avanzato: devstack 1.5 + instance-identity), spec riverificata
GREEN 5/5 post-integrate, finish con worktree temporaneo + merge --no-ff + push. INCIDENTE ledgered: il checkout -B develop
nel worktree non ha spostato il branch (meccanica detached) — primo push "Everything up-to-date" vuoto, merge commit
rimasto su HEAD distaccato. Riparato con push HEAD:develop diretto — consegna dd7f109 verificata su origin/develop
(resolveVaultProbeTarget presente, fossile primebrick-avalon-dev estinto, spec file presente). Lezione: verificare sempre
il ref prima del push, mai fidarsi della catena checkout+merge+push cieca. Worktree temporaneo rimosso.
Utente notificato per la diffusione alle lane: le lane integrano develop e la ereditano — gitflow, mai coordinamento.

## SLICE 5 FULL-SCALE — calibrazione H3 vera (2026-12-28, sessione corrente)

Doc receipts: arch-security-detection-alerting-breach-response.md:1106 H3 — loop paginato SEQUENZIALE
await-per-pagina a velocita' macchina in useBulkActions.svelte.ts:107-132, 100-200 richieste per
enumerazione bulk su 10k righe — la calibrazione DEVE misurare questo; :1364 — soglie provisional
(authed user 600/300sec) "da calibrazione shadow, numeri mai ratificati"; H1 — health exempt zero budget.

CORREZIONE DI FORMA ledgered onestamente: la scala-spec usava ondate parallele (25 concurrent) — NON
la forma del fenomeno reale. H3 e' sequenziale: concurrency 1, rate emergente = round-trip fabric.
La forma h3 e' implementata come burstH3() con round_trip_ms min/median/p90/max misurati nel report.
Le ondate parallele restano come shape "waves" (default) per stress-test, mai spacciate per H3.

Spec spec-calibration.mjs scritta PRIMA: C1 forma h3 veritiera (shape+concurrency 1 nel report),
C2 scala finestra enforcement >=240s, C3 consumo reale osservato (>100 risposte 200 + eventi),
C4 proposta numerica derivata con formula+denominator+status provisional-pending-ratification,
C5 attore distrutto. RED BASELINE catturato in sessione: 3 pass / 3 fail — forma h3 assente,
propose.mjs assente, piu' bug arg-parsing scoperto nel crash (token separati --in valore vs --in=valore:
fix copiando il parser di harness.mjs — R8 ledger). Implementazione: burstH3 + SHAPE arg +
duration_sec in artifact + traffic_type h3 nel denominator + propose.mjs (derivazione dichiarata:
scala lineare alla finestra 300s x headroom 3 dichiarato con rationale, ratio consumo/richieste
come prova di onesta' — se diverge da 1 la proposta si marca anomala da sola). Smoke derivazione
verificato su artifact sintetico prima del run reale.

## SLICE 5 FULL-SCALE GREEN — la prima calibrazione misurata della piattaforma (2026-12-28)

SPEC GREEN 6/6 eseguita in sessione. MISURA REALE: 4409 richieste autenticate in 270s — loop h3
sequenziale concurrency 1, round-trip median 53ms p90 89ms max 321ms, TUTTE 200, zero errori, zero 429
(enforcement authed non esiste — misura fotografa traffico mai il muro, come previsto in TIC).
Ratio consumo/richieste 1:1 esatto — la scala lineare e' onesta. Attore harness-cal-pbkqxe distrutto.

PROPOSTA DERIVATA (provisional-pending-ratification): authed user 14700/300s — formula dichiarata:
4409 eventi x (300/270) x headroom 3 = 14700 arrotondato. Headroom x3 rationale: hardware produzione
piu' veloce di virtiofs dev, tab multipli stesso utente, mix rotte oltre list (budget di classe).
EVIDENZA DECISIVA: il provisional attuale 600/300s avrebbe bloccato questo utente legittimo dopo
~37 secondi di enumerazione a velocita' macchina — 24x troppo stretto. Due export bulk back-to-back
in 5 minuti bastano a falsare il budget attuale. La misura dimostra che i numeri mai ratificati
erano sbagliati per costruzione — esattamente cio' per cui la calibrazione esisteva.

DEBITO DICHIARATO nella proposta: internal/webhook/auth-public non misurate in questa corsa —
i loro numeri restano provisional non ratificati. Onesta' del modello: il loop continuo 4.5 minuti
e' il caso estremo (operatore che enumera senza pausa) — il budget copre il confine, non il tipico.

## CORREZIONE DI FRAME RATIFICATA DALLA CRITICA UTENTE (2026-12-28) — il modello di traffico era bot-shaped

Utente: "stai difendendo un bot, non un umano — dal browser osservo max ~20 richieste per utente reale".
VERDETTO: ha ragione. La misura full-scale (4409 richieste/270s) e' il pattern di uno SCRIPT in loop
continuo, mai di un browser: il loop bulk reale TERMINA quando le pagine finiscono. La claim
"600/300s blocca utenti legittimi dopo 37s" e' MORTA — valeva solo per il loop sintetico continuo.

Fatti verificati in codice che chiudono il frame (ricevute):
- useBulkActions.svelte.ts:126 — il loop bulk usa page_size=200 (non 50): export 10k righe = 50 richieste,
  100k righe = 500 in ~30s. Consistente con l'osservazione utente (~20 richieste per sessione reale).
- rpc-router.ts commento post-auth consume: "System keys never consume: they ARE the platform" —
  bypass gia' implementato: traffico mesh machine-to-machine con chiavi system = ZERO consumo.
  La lane a priorita' senza rate-limiting che l'utente chiedeva esiste gia' per costruzione.
- nats/*.ts — zero consume: NATS mai conteggiato, confermato.
- misura empirica ratio 1:1 (4409 req → 4409 eventi): il rebate Lancelot NON double-counta —
  il consumo avviene una sola volta nel brick destinazione, post-auth, prima di RBAC.
- streaming/chunk: una richiesta HTTP = un consumo, mai per-chunk.
- internal class: enforce=false shadow, budget separato dal traffico utente — il rate limiter
  copre solo HTTP di frontiera (entity CRUD facade + RPC), come da frame utente confermato.

LA MACCHINARIA RESTA VALIDA: harness/sampler/propose hanno dimostrato la catena di misura funzionante
(consume 1:1, istogrammi, attore pulito). Muore solo il MODELLO di traffico. La calibrazione corretta:
scenario realistico — uso umano (decine di richieste) + burst bulk finiti a page_size 200 reale —
confrontato col 600/300s attuale che ora e' plausibilmente nel giusto ordine, mai gonfiato.

---

# FRAME CANONICO DELLA CAMPAGNA — verbatim utente 2026-12-28, LEGGERE PRIMA DI OGNI LAVORO

> Questa sezione e' la dottrina della lane. Ogni sessione la rilegge PRIMA di interpretare
> qualsiasi misura, spec o artifact precedente. Le sezioni storiche del piano che la
> contraddicono sono STORIA del percorso, non dottrina — il frame corretto e' solo questo.

## 1. L'harness E' il bot — per design, per sempre

Il traffic-harness NON misura il traffico utente. L'harness E' l'attaccante: replica le azioni
utente a velocita' macchina perche' e' esattamente cio' che un bot fa. La misura bot-shaped
(4409 richieste/270s, sequential, ~16 rps) NON era un errore di modello — era la meta' corretta
della curva: l'envelope BOT. L'errore storico era la CONNOTAZIONE (trattarla come envelope
utente e derivarne una soglia da alzare) — errore ledgered e morto, la proposta 14700 come
raccomandazione di soglia e' CESTINATA. Il dato resta valido come curva bot.

## 2. La soglia e' un TRADE-OFF tra due curve, mai un numero derivato da una sola

Verbatim: il bot fa le stesse azioni utente a 10x. L'utente va a 1x, a volte 2x (taurina),
il piu' bravo a 3x. La soglia vive nel mezzo: DEVE bloccare il 10x, NON DEVE MAI toccare il 3x.
La calibrazione richiede ENTRAMBE le curve misurate:
- CURVA BOT: quante richieste produce un attaccante a velocita' macchina nelle forme rilevanti
  (sequential misurata: ~4400/finestra 5min; parallel waves piu' veloce; endpoint mix). META' ESISTENTE.
- CURVA UTENTE: quante richieste produce l'uso umano realistico nella stessa finestra
  (osservazione empirica utente: ~20 per sessione; burst bulk finiti: 10k righe = 50 req a page_size 200).
  META' MANCANTE — la misura utente realistica e' il prossimo lavoro di misura.
Il risultato e' una BANDA di trade-off con evidenza, mai un singolo numero inventato.

## 3. I numeri correnti sono best-practice starting points — possono scendere, salire o essere confermati

600/300s e le altre provisional NON sono "numeri mai ratificati probabilmente sbagliati" — sono
best practice di partenza (verbatim: "non l'ho inventata io, e' per partire"). L'evidenza puo'
confermarli, alzarli O ABBASSARLI ("se 600 per utente sono tante, forse e' pure troppo").
Mai assumere la direzione della correzione prima della misura.

## 4. Il deliverable e' la MACHINERY ripetibile, non la taratura una-tantum

Verbatim: "la motivazione finale di tutto e' che stai creando il machinery ripetibile nel tempo —
questa cosa deve essere misurata nel tempo continuamente, senza fermarsi mai, dando sempre insight".
La pipeline completa della lane: misura -> anomaly detection -> monitoring/logging/alerting ->
RECOMMENDATION all'utente (mail o pagina surface): "soglie troppo lasche / troppo chiuse,
ecco l'evidenza e il suggerimento". La raccomandazione e' il prodotto. La taratura NON e' adesso:
in produzione si va in SHADOW per almeno UN MESE di uso reale prima di qualsiasi enforcement serio.

## 5. I mondi NON si confondono — auth-public e authed sono misure diverse con scopi diversi

- auth-public (login e superfici pre-auth): e' il terreno del bruteforce — i default da definire
  per primi sono QUI (piano security-auth-bruteforce-hardening, enforcement attivo Fase-1).
- authed (superfici post-login): la misura serve alla machinery e al trade-off, NON alla
  definizione dei default auth. La misura authed di slice 5 non ha alcuna relazione con la
  taratura delle soglie login — mai citarla in quel contesto.
- internal/webhook: classi separate, budget separati, system keys mai consumano (sono la piattaforma).

## 6. Lo stato reale della campagna dopo la correzione di frame

- Machinery di misura: ESISTE e funziona (harness h3 sequential + waves, sampler redis,
  attore effimero pulito, istogrammi, verificata GREEN 6/6 + 7/7 sullo stack reale).
- Curva bot sequential authed: MISURATA (~4400 req/finestra su questa fabric).
- Curva utente: MANCANTE — prossima misura.
- Trade-off analysis + recommendation engine: DA COSTRUIRE.
- Misura continua nel tempo + surfacing (mail/pagina): DA COSTRUIRE — il deliverable vero.
- Shadow-mode production un mese: prerequisito temporale ratificato prima di enforcement serio.
- propose.mjs corrente: implementa il frame MORTO (scala il traffico bot x headroom come soglia) —
  da riscrivere come trade-off analyzer quando entrambe le curve esistono. Mai usarlo cosi' com'e'.

## SLICE 6 — la famiglia delle tre curve (2026-12-28, direttiva utente verbatim in sessione)

Doc receipts: frame canonico questo piano (sezione FRAME CANONICO); useBulkActions.svelte.ts:123-126
(loop bulk page_size 200); rpc-router.ts post-auth consume (system keys mai consumano).
Direttiva verbatim utente: bot puro gia' misurato e' l'arnese da NON perdere (futuro stress test
N-attori simultanei — annotato nei commenti harness+spec per chi legge il codice); smartbot =
bot AI-era a 1 azione/secondo che si crede umano; user = scenario realistico con think-time,
accelerato per X=1..4 per trovare il punto in cui l'utente veloce incrocia lo smartbot.

RIPARAZIONE INFRASTRUTTURALE IN CORSA (stessa classe vault-probe): il mint attori falliva —
prime-infra ha ricreato postgres col nome canonico bare 'postgres' (2026-12-28T11:49) e il fossile
'primebrick-postgres-18' era hardcoded in scripts/test-auth-actor.mjs:30. Verifica cross-lane PRIMA
di toccare (dottrina): compliance lane ha toccato il file OGGI — versione strettamente superiore
(pazienza 429 sul budget IP condiviso 172.19.0.1 misurato 50pts/300s per tutte le lane, fix IPv6),
ma SENZA riparare il fossile. ADOZIONE integrale della loro versione + riparazione canonica sopra
(PG_CONTAINER env override + default 'postgres'). Verificato empirico: mint+destroy OK in sessione.

Implementazione: burstUser (scenario navigate/paginate/sort con think-time divisi per X + bulk
export burst 50x page_size 200 a velocita' macchina MAI compresso — e' il browser che guida) +
burstSmartbot (~1 req/s jittered zero pause vere) + compare.mjs aggregatore normalizzato 300s.
Spec spec-curves.mjs: U1 scenario dichiarato, U2 volume X1 in banda umana 15-150, U3 monotonia
X1<X2<X3<X4, U4 smartbot in banda 240-320/270s, U5 comparison artifact con riferimento bot
preservato + normalizzazione, U6 corse pulite. RED strutturale catturato (shapes assenti).
Misura famiglia in esecuzione ~15min sullo stack reale.
