# arch-module-certification — module certification/attestation (WS5, punto 10 root)

> Piano dedicato ratificato dal root: `arch-polyglot-root.md:110` — "module
> certification/attestation (debito piattaforma amplificato dal polyglot) —
> piano dedicato, non risolto qui"; RP6 linea 404. Questo documento è quel
> piano. Fase corrente: **TIC chiuso — attesa ratifica direzione**.

## 1. Censimento — chiusura dichiarata

Censimento completo: **sì**. Fonti lette integralmente (file:linea):

| fonte | verità estratta |
|---|---|
| `primebrick-v3-sdk/src/nats/message-key-provider.ts:1-30` | split-key dual control: parte_A compile-time + parte_B rotating in PG (storage reale: `system.secret_vault_generations` — il commento SDK che dice `config_entries` e' stantio, rettificato in questo piano); `enc_key(gen)=HMAC-SHA256(parte_A, parte_B+":"+gen)` — parte_A e' la chiave HMAC di OGNI derivazione di OGNI generazione, mai solo di inizializzazione; nota posteri: parte_A temporanea finché module certification non atterra — chiunque può registrarsi oggi; endgame: file firmato per-modulo, ATTESTAZIONE identità, chiave bus derivata post-attestation |
| `primebrick-v3-sdk/src/secrets/secret-vault.ts:97-102` | policy ratificata: rotazione ORARIA (`rotationMs: 60*60*1000`), finestra chiavi 7 giorni (`retentionMs: 7*24*60*60*1000`) — trim fisico delle generazioni scadute nella stessa transazione; boot self-heal del materiale mancante, zero cerimonie |
| `primebrick-v3-sdk/src/auth/http-signing.ts:1-25` | provenance HTTP interna ESISTENTE: signing key per-servizio derivata dal message key vault-backed; limitazione onesta documentata verbatim: "no isolation against a compromised legitimate service — anyone reading the vault derives everything"; threat model ratificato oggi: rogue process in VLAN, mai compromissione di un servizio legittimo |
| `primebrick-v3-sdk/src/auth/edge-verification.ts:1-15` | verifica al bordo: firma sui byte esatti del body, merge unsealed headers |
| `primebrick-us-v3/lancelot/src/controllers/nats-sub/service-lifecycle-subscriber.ts:40-100` | i gate di registrazione oggi sono solo STRUTTURALI: integrità code↔pkg_name, schema ownership, shape nav; `serviceLaneVerify` = l'envelope sigillato è la prova — possesso della chiave del bus, nient'altro |
| `primebrick-v3-sdk/src/kms/mesh-client-sync.ts:1-30` | i consumer leggono il rendezvous Redis direttamente; accesso a Redis = accesso alla root del mesh; anti-stale, self-heal, republishing con guard anti-regressione |
| `primebrick-us-v3/docs/dev-guide/kms.mdx` (integrale, 183 righe) | KMS = control plane root-of-trust per le chiavi dei DATI (FLE): anchor scrypt+AES-256-GCM in PG, mesh root in Redis+RAM, passphrase Shamir in custodia umana, cerimonie, rotazione, sweep; limiti onesti: Redis è dentro il trusted substrate; memoria processi vivi contiene materiale |
| `primebrick-v3-sdk/src/secrets/secret-vault.ts:44-48` | vault `raw-v1` senza encryption-at-rest; header anticipa "when external key custody lands (KMS/attestation endgame)" |
| `primebrick-us-v3/docs/dev-guide/architecture.mdx:77-83` | `DATABASE_URL` unico env bootstrap; `DATABASE_SCHEMA` reserved-violation; config runtime in `config_entries` del servizio |
| `arch-nats-durability-campaign.md:591-609` | genesi split-key: parte_A mai config (circolare) mai env (proprietà dell'artifact); MACHINE RESET zero cerimonie; dev=prod |

## 2. L'analisi onesta del debito — cosa è veramente scoperto oggi

### 2.1 La riduzione a singolo-controllo nel mondo open-source

Il modello split-key regge solo se parte_A è segreta. Ma la piattaforma è
open-source (decisione 2026-12-28) e parte_A è una costante nel artifact SDK
pubblico — replicata ora in 4 linguaggi (amplificazione polyglot: 4 copie
pubbliche della stessa costante). Conseguenza misurabile:

- **parte_A è pubblica** — chiunque la legge dai repository.
- la chiave del bus si riduce a `HMAC(costante_pubblica, parte_B+":"+gen)` —
  di fatto **singolo-controllo su parte_B**.
- parte_B vive in `system.secret_vault_generations` — una riga per generazione,
  `(scope,name,generation,material,rotated_at,crypto_scheme)` — in CHIARO
  (`crypto_scheme 'raw-v1'`: "encryption-at-rest is NOT simulated",
  `primebrick-v3-sdk/src/secrets/secret-vault.ts:44`) e OGNI servizio la legge
  via direct DAL con il proprio `DATABASE_URL` → compromissione di QUALUNQUE
  credenziale DB di servizio = derivazione di tutte le chiavi del bus,
  presenti e passate in-window. RETTIFICA 2026-12-30: la prima versione di
  questo piano diceva `system.config_entries` propagando il commento stantio
  di `message-key-provider.ts` — la verita' implementativa e'
  `secret_vault_generations` (`secret-vault.ts:15-20`); il commento SDK e'
  debito documentale da correggere in wave.
- accesso Redis = root del mesh FLE (documentato come trusted substrate).

### 2.2 Cosa è già coperto (non va riprogettato)

- rogue process con solo accesso di rete NATS: il bus è cifrato, fail-closed
  senza materiale — la cifratura esistente già nega l'ingresso;
- provenance HTTP interna: firme proof-of-possession per-servizio, anti-replay,
  sealing degli header identità — threat model VLAN ratificato e coperto;
- registrazione: gate strutturali (code integrity, schema ownership) — contro
  errori e misconfigurazione, non contro avversari.

### 2.3 Il gap vero che la certificazione chiude

Chiunque abbia (a) accesso di rete a NATS/Redis/PG **e** (b) lettura DB di un
qualunque servizio, oggi può: registrarsi come modulo arbitrario, impersonare
qualunque brick verso gli altri, leggere/scrivere il bus, leggere la root del
mesh. La certificazione moduli è il meccanismo che introduce un TERZO dominio
di compromissione richiesto: il materiale di attestazione per-modulo, non
derivabile da PG+repo+Redis soli.

## 3. Spazio di design — le opzioni con conseguenze pratiche

### D1 — Chi è l'autorità di attestazione in un prodotto self-hosted?

- **D1a — KMS come autorità interna di enrollment**: il KMS esiste già come
  control plane root-of-trust con cerimonie umane; il modulo riceve alla
  prima registrazione un file firmato (enrollment ticket) che lo lega a
  identità + istanza. Pro: zero dipendenze esterne, coerente con la fiducia
  già investita nel KMS. Contro: auto-referenziale — la fiducia ultima resta
  l'infrastruttura stessa; ma è esattamente il livello di fiducia che il
  threat model self-hosted può realisticamente offrire.
- **D1b — chiave operatore (license-file style)**: una chiave di firma in
  custodia operatore (Shamir come la passphrase KMS) firma gli attestation
  file offline. Pro: autorità veramente esterna al sistema vivo. Contro:
  cerimonia umana per OGNI enrollment/scaling — collisione frontale con la
  dottrina MACHINE RESET zero-cerimonie e scale-to-zero.
- **D1c — SPIFFE/SPIRE o cloud-attestation esterna**: standard industry.
  Contro decisivo: dipendenza infrastrutturale esterna che il prodotto
  self-hosted non può imporre; roadmap-eventuale, mai v1.

### D2 — Cosa cambia nella derivazione della chiave del bus

- **D2a — parte_A per-modulo da attestazione**: ogni modulo deriva il bus key
  includendo il proprio attestation material → chiavi per-modulo, il bus
  diventa un mesh di chiavi. Contro: rompe il modello fleet-wide — ogni
  coppia di moduli dovrebbe scambiarsi chiavi; complessità esplosiva.
- **D2b — fleet key derivata post-attestation (la visione della nota
  posteri)**: la fleet key resta unica, ma la sua derivazione richiede la
  prova di attestazione — es. parte_B viene rilasciata dal KMS solo a moduli
  attestati, mai più scritta in `system.config_entries` leggibile da tutti.
  Pro: modello fleet-wide preservato, il gap 2.3 si chiude perché la lettura
  DB sola non basta più. Contro: bootstrap circolare da risolvere (come si
  attesta il primo modulo? come si attesta KMS stesso?).
- **D2c — ibrido graduation**: v1 = D2b con attestation interna KMS (D1a);
  i livelli D1b/D1c restano adapter futuri dietro porta, stessa shape del
  provider-port KMS per i cipher esterni.

### D3 — Cosa certifica il file firmato

Identità dichiarata (code, pkg_name, versione artifact, hash del artifact?),
binding all'istanza (instance-id, host?) o al solo codice-modulo, scadenza/
rinnovo, revoca. Ogni proprietà ha costo operativo: binding stretto all'
istanza rompe scale-to-zero e restart liberi; binding al solo modulo è più
debole ma operativamente sostenibile.

## 4. Punti di decisione per l'utente (prima di qualunque implementazione)

1. **Direzione D1**: autorità interna KMS (1a) vs chiave operatore (1b) vs
   rinuncia documentata — con le conseguenze in chiaro.
2. **Direzione D2**: la shape 2b (fleet key post-attestation) è la visione
   ratificabile? Il bootstrap circolare è il costo di design principale.
3. **Threat model target**: la certificazione chiude il gap "credenziale DB
   compromessa" — NON protegge mai da compromissione dell'host/infrastruttura
   completa (Redis+PG+RAM insieme restano il trusted substrate). Ratifica del
   perimetro onesto.
4. **Polyglot**: la macchina di attestazione va nel contratto multilingua —
   golden vectors per verifica firme e derivazione, 4 implementazioni
   misurate. Costo programma in chiaro.

## 5. Stato e ledger

| data | evento |
|---|---|
| 2026-12-30 | TIC chiuso; censimento completo con ricevute; analisi gap 2.3; spazio design D1/D2/D3 mappato; IN ATTESA ratifica utente sui 4 punti di decisione — nessuna implementazione iniziata |
| 2026-12-30 | round utente "la chiave nel codice serve solo per inizializzare, poi ruota": verifica con ricevute → esito in §2.4. RETTIFICA censimento: parte_B vive in `system.secret_vault_generations` mai in `config_entries` (commento SDK stantio, debito doc ledgered) |

## 2.4 La rotazione esiste e protegge — ma contro un altro avversario (round utente 2026-12-30)

Verifica sul meccanismo reale, ricevute `primebrick-v3-sdk/src/secrets/secret-vault.ts`:

1. **La rotazione e' reale e automatica**: cadence oraria (`rotationMs: 60*60*1000`, linea 100), finestra trimmata fisicamente a 7 giorni nella stessa transazione (linea 101), boot self-heal senza cerimonie (linee 27-28). Il ricordo utente "pochi secondi" e' impreciso sulla cadence ma corretto sulla natura: zero intervento umano.
2. **parte_A NON ruota mai e non serve solo all'inizializzazione**: e' la chiave HMAC di OGNI derivazione di OGNI generazione per sempre — `enc_key(gen)=HMAC-SHA256(parte_A, parte_B_gen+":"+gen)` (`message-key-provider.ts:41-45`). Ruota solo l'ALTRA meta' (parte_B). Non esiste un punto dopo il quale parte_A smette di essere necessaria: rimuoverla senza sostituto degrada a singolo-controllo, come dice la nota posteri stessa.
3. **Cosa la rotazione protegge davvero**: il furto di uno SNAPSHOT — chi ha copiato le righe parte_B al tempo T le trova morte dopo il trim. Forward secrecy reale per quello scenario.
4. **Cosa la rotazione NON puo' proteggere**: l'accesso VIVO. Chi possiede una credenziale database di servizio legge le righe CORRENTI al momento dell'attacco — la cadence e' irrilevante perche' l'avversario non ha bisogno di materiale vecchio: il database contiene sempre la generazione corrente in chiaro (`raw-v1`, linea 44), leggibile con la stessa credenziale statica. L'elemento veramente statico del sistema non e' parte_A ne' parte_B: e' la CREDENZIALE DATABASE, che non ruota mai.
5. **Conseguenza per il design**: la certificazione moduli e' l'unica mossa che rende la credenziale DB insufficiente — parte_B non deve essere leggibile direttamente da ogni servizio. Questo ACUISCE il bootstrap circolare registrato in D2b: parte_B non puo' transitare NATS (e' cio' che NATS cifra) ne' sulle firme HTTP interne (derivate dalla stessa chiave). Il canale di rilascio attestato e' il cuore del design wave, non un dettaglio.



## 2.5 Il round decisivo — l'obiezione utente che smonta il design ingenuo (2026-12-30)

Utente, verbatim: "io sono il brick malevolo, entro, vado, chiedo: KMS, mi dai
la chiave? KMS: Si', certo, prego, eccoti la chiave. Boom, sono abilitato.
Cosa mi impedisce?" — e ancora: "a meno che tu non mi dica che il file che
devo mettere nel volume del brick sia stato creato molto prima e che il KMS
non fa altro che controvalidarlo".

**Verdetto: l'obiezione e' corretta e fatale per il design ingenuo.** Il
meccanismo "KMS emette chiavi a chiunque si installi" risolve la
confidenzialita' della distribuzione ma NON l'autorizzazione all'enrollment:
certifica chiunque si presenti — auto-referenziale nel modo sbagliato.
La distinzione vero/falso non puo' nascere dentro l'installazione: e' un atto
amministrativo+di-autore, mai infrastrutturale.

**L'architettura corretta e' l'intuizione dell'utente stesso** — il file di
attestazione e' creato PRIMA (build-time, dall'autore del brick), il KMS
controvalida soltanto. Anatomia emersa dal round:

1. **identita' = firma d'autore sull'artifact**: il brick e' firmato alla
   build/pubblicazione dal suo autore (vendor Primebrick o sviluppatore
   terzo); la firma viaggia con l'artifact; la chiave pubblica d'autore e'
   pubblica per natura (nessun segreto nei repo — le chiavi di VERIFICA
   possono essere pubbliche).
2. **autorizzazione = trust store dell'operatore**: ogni installazione dichiara
   quali autori sono fidati (default: la chiave vendor; l'operatore puo'
   aggiungere/rimuovere — sovranita' piena: puo' fidarsi solo di se stesso).
3. **KMS = puro verificatore, mai originatore di fiducia**: il brick si
   presenta con la firma d'autore; il KMS verifica contro il trust store;
   solo a verifica passata emette la chiave runtime per-modulo (sealed
   all'artifact hash — binario manomesso = hash diverso = chiave inapribile).
   Brick malevolo: non firmato da nessun autore fidato → rigetto → nessuna
   chiave → rumore isolato anche con accesso rete completo a NATS/PG/Redis.
4. **KMS-falso**: il KMS e' esso stesso un brick verificato dalla stessa
   catena; la radice ultima e' il trust store operatore + la cerimonia di
   custodia umana gia' esistente.
5. **perimetro onesto**: chi controlla completamente l'host/orchestratore
   puo' mentire su cosa esegue — nessun sistema software-only lo impedisce
   (per quello esiste l'attestazione hardware/TPM, territorio cloud-managed,
   mai self-hosted). Il meccanismo chiude: attaccante di rete, furto
   credenziali, sostituzione artifact nella supply chain, brick non autorizzato
   con accesso infrastrutturale.
6. **sviluppatore**: firma con la propria chiave dev; la sua installazione si
   fida di quella — una generazione di chiave una tantum, poi zero cerimonie.
   Cross-installazione: lo stesso brick firmato si installa in N installazioni
   perche' la verifica e' contro la chiave d'autore, non per-installazione.

Stato: design corretto in attesa di ratifica utente sulla forma; poi TIC
integrativo (firma artifact build-time, trust store storage, binding hash) e
design wave dettagliato.

## 2.6 Journal utente validato — il flusso TOFU per-brick e le due correzioni critiche (2026-12-30)

L'utente ha ri-narrato il flusso completo come verifica di comprensione.
Verdetto: flusso corretto nella struttura, DUE errori critici di crittografia
corretti in chat (registrati qui perche' cambiano il design):

1. ERRORE 1 nel journal: "il file famoso nella dist" — la chiave PRIVATA non
   entra MAI nell'artifact ne' nella dist: l'artifact e' estraibile da
   chiunque (pacchetto pubblico/immagine). Nell'artifact viaggiano solo la
   chiave pubblica e la firma. La privata d'autore resta nel keychain dello
   sviluppatore; la privata runtime nasce all'enrollment e vive solo nel
   volume di deployment di quella installazione.
2. ERRORE 2 nel journal: "confrontala con la tua privata" — il KMS non vede
   MAI nessuna chiave privata del brick. La verifica e' challenge-response:
   nonce casuale firmato dal brick, verifica con la sola chiave pubblica.
   Le private non si confrontano, non viaggiano, non si duplicano.

Decisioni di forma emerse dal round (da ratificare nel design wave):
- asimmetrica obbligatoria — verify public/prove private e' il punto intero;
- algoritmo PINNED singolo, zero agilita' per-chiave (l'agilita' e' dove la
  crittografia muore — downgrade); proposta ed25519 (chiavi 32 byte,
  deterministico, supporto eccellente nei 4 linguaggi, golden vectors
  byte-exact fabric-spec = la superficie contrattuale polyglot);
- niente salt/iterations: quelli sono territorio KDF-password (scrypt nelle
  cerimonie KMS), le firme non ne hanno;
- due piani di chiavi DISTINTI: (a) identita' artifact — UNA per brick nel
   mondo, privata solo dall'autore, mai runtime; (b) chiave runtime modulo —
   per-installazione, generata all'enrollment, privata solo nel volume.

Risposta alla domanda mille-installazioni: NESSUNA chiave privata condivisa
tra installazioni — la condivisione sarebbe il single-point-of-compromise che
stiamo eliminando. Uguale in tutte le installazioni e' solo la chiave PUBBLICA
d'identita' dell'artifact (e va bene: e' pubblica per natura). Le runtime
sono per-installazione; la compromissione di un'istanza non ne tocca altre.

Flusso TOFU validato: lettura chiave dal pacchetto prima del boot, fingerprint
mostrato, accettazione admin (modello SSH first-connect). Integrazione
critica: la fingerprint per brick di terzi DEVE arrivare anche per canale
separato (mail/voce) — il pacchetto sostituito in transito porterebbe la
fingerprint dell'attaccante; la lettura-dallo-zip e' la convenienza, il
confronto out-of-band e' la sicurezza.

APERTO per TIC integrativo: topologia ruoli PG (la trust store deve stare
dietro il ruolo piu' stretto — verificare i grant reali per-schema delle
credenziali servizio); formato envelope versionato; binding artifact-hash ↔
runtime key; injection della runtime key nel volume in dev-stack e produzione.

## 2.7 Le due risposte mancanti — a cosa serve BRICK_PRIV_KEY e chi genera le chiavi (2026-12-30)

Round utente: (1) la responsabilita' keygen potrebbe essere del build tooling
(dockerfile/bash) mai del codice in-language — "analizza meglio"; (2) se il
pacchetto contiene solo artifact+pubkey e l'installazione genera le sue
INSTALL_ keys — la chiave privata dell'autore non serve a niente? Verdetto:
l'osservazione (2) e' CORRETTA e smaschera il teatro della fingerprint — la
risposta completa scritta in chat, registrata qui in forma compressa:

**A cosa serve BRICK_PRIV_KEY — la firma e' il legante, senza e' teatro:**
se il pacchetto porta solo artifact+pubkey, un attaccante puo' prendere il
pacchetto genuino, TENERE la pubkey genuina e sostituire i byte dell'artifact
con malware: la fingerprint mostrata all'admin e' quella genuina, il controllo
passa, il malware si installa. La chiave pubblica da sola non dimostra
niente sui byte. La firma dell'autore sull'hash dell'artifact e' cio' che
LEGA la chiave ai byte: la verifica all'installazione e' doppia — (a) la
fingerprint della chiave pubblica corrisponde all'attesa out-of-band (solo
alla prima installazione del brick: TOFU), (b) la firma sui byte dell'artifact
verifica contro quella chiave. Il ruolo duraturo di BRICK_PRIV_KEY: la
continuita' d'autore — ogni UPDATE successivo e' verificato
crittograficamente contro la chiave gia' pinned, zero cerimonie umane per
sempre; la finestra umana vulnerabile e' solo la prima installazione.

**Chi genera le chiavi — il punto dell'utente e' corretto e riduce la
superficie polyglot**: keygen+signing in fase di build/publish e' TOOLING
language-neutral (piattaforma CLI/docker, consumabile da autori di qualunque
linguaggio — l'autore python non installa la toolchain TS); quello che DEVE
essere in-language e' solo il runtime: firma della challenge-response e
verifica dentro ogni brick, perche' avviene in-processo nella lingua del
brick. Superficie contrattuale polyglot ridotta a sign/verify+envelope format.

**Scale-up repliche**: la chiave runtime e' per-tipo-modulo-per-installazione,
condivisa da tutte le repliche — mai per-istanza: lo scale-up concorrente
funziona per costruzione (volume condiviso/copia provisioning).

**Caveat algoritmo per TIC integrativo**: ed25519 resta la preferenza ma la
scelta finale va validata contro il supporto nativo per-linguaggio — python
stdlib non ha asimmetrica affatto (dipendenza pinned da decidere), .NET non
ha ed25519 nativo (P-256 e' il fallback universalmente nativo). Il pinned-
scheme singolo resta il principio; quale scheme e' la verifica del censimento.

## 2.8 Correzione inversione chiavi + risposta onesta al fattore umano (2026-12-30)

L'utente ha demolito due punti — uno per inversione concettuale sua (da
correggere), uno perche' AVEVA RAGIONE (da accettare):

1. INVERSIONE: nel ragionamento utente "l'autore deve dare la chiave PRIVATA
   per canale separato" — MAI. La chiave privata non viaggia, non si condivide,
   non esce dal portachiavi dell'autore per nessun motivo al mondo. Cio' che
   viaggia fuori banda e' la chiave PUBBLICA (o la sua fingerprint) — dato
   pubblico per natura, zero requisiti di confidenzialita', pubblicabile su un
   sito. La matematica e' asimmetrica: firmare richiede la privata, VERIFICARE
   richiede solo la pubblica. La verifica non ha bisogno di nessun segreto.

2. CRITICA GIUSTA ACCETTATA: la fingerprint MOSTRATA e accettata passivamente
   e' teatro — gli umani non confrontano stringhe lunghe (SSH ne soffre da
   sempre). Il design corretto non si fida della diligenza:
   (a) la chiave pubblica del VENDOR (Primebrick ufficiale) e' embedded nel
       prodotto stesso — i brick ufficiali verificano automaticamente, ZERO
       cerimonia umana, niente da confrontare mai;
   (b) per brick di terzi la verifica e' ATTIVA non passiva: il sistema non
       mostra-una-chiave-e-chiede-ok, ESIGE che l'operatore incolli la
       fingerprint ottenuta dal canale dell'autore e confronta lui — la
       pigrizia passiva non e' fisicamente possibile, devi compiere l'atto;
   (c) onesta' residua: se l'operatore copia attivamente da una fonte
       avvelenata, niente lo salva — ma e' la sua infrastruttura, installare
       cio' che sceglie e' il suo diritto sovrano. Il sistema rende la
       decisione esplicita e meccanicamente vincolante dopo, non impedisce
       all'operatore di scegliere fonti sbagliate.

3. Il bootstrap residuo (fidarsi del download del prodotto stesso) e' il
   problema universale di tutta la distribuzione software — si risolve come
   tutti: HTTPS/PKI del canale + code-signing dell'installer. Non e' un
   problema nuovo introdotto dal design, e' lo stesso guscio esterno che ha
   ogni software al mondo.

## 3. TIC INTEGRATIVO — chiusura censimento implementativo (2026-12-30)

Censimento eseguito dopo la ratifica concettuale. Ricevute file:linea e
misure probe. Dichiarazione: censimento integrativo completo: si (per lo
scope del design wave 1 — il dettaglio envelope/formati si rifinisce nel
design stesso).

### 3.1 FATTO — credenziale database UNICA condivisa da tutti i servizi
`primebrick-workspace/scripts/dev-stack.mjs:75` (e :98, :122, :138, :160…):
TUTTI i brick e lancelot ricevono la STESSA `DATABASE_URL =
postgres://primebrick:primebrick_dev@postgres:5432/primebrick`. Un solo
ruolo PG `primebrick`; i GRANT in `lancelot/db-meta/patches/00000000000000_init_database.sql:18-19`
sono TO primebrick/public, zero separazione per servizio (grep CREATE ROLE/
GRANT su tutte le patch: nessun ruolo per-servizio esiste — perimetro:
tutti i `*/db-meta/patches/*.sql` di us-v3).
CONSEGUENZA DESIGN: la trust store NON puo' essere protetta da ruoli PG —
non esiste separazione alcuna. Chi ruba la credenziale di UN servizio ha
read/write su tutto il database, incluse le righe del registro fidato.
La protezione del registro deve essere INTEGRITA' CRITTOGRAFICA (righe
firmate da una chiave in custodia KMS — le chiavi pubbliche sono pubbliche,
non serve confidenzialita', serve non-falsificabilita'), mai separazione
di ruoli. Alternativa maggiore (ruoli PG per-servizio) e' migrazione
piattaforma separata — fuori scope wave 1, da registrare come debito/
opzione futura.

### 3.2 FATTO — in dev OGNI brick monta l'intero albero workspace in rw
`dev-stack.mjs:71` (lancelot) e speculare per ogni brick:
`mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']]` — nessun volume privato per-brick
esiste. Qualunque processo brick legge qualunque file dell'albero.
CONSEGUENZA DESIGN: l'iniezione della chiave runtime "nel volume del brick"
richiede volumi privati per-brick NUOVI — modifica topologica dev-stack +
produzione. E la produzione non ha ancora alcun compose per-brick
(`primebrick-workspace/infra/` contiene solo postgres/vault/ai-llm/seaweedfs
— censito ls + rg volumes): il deployment brick prod e' greenfield,
territorio in intersezione col seed bundling/packaging.

### 3.3 FATTO — service.register vive DENTRO la lane cifrata
`lancelot/src/controllers/nats-sub/service-lifecycle-subscriber.ts:43-52`:
handshake correlation-reply su subject NATS con `serviceLaneVerify` —
la prova e' l'envelope sigillato, cioe' la chiave di bus che il design
vuole smettere di distribuire via DB. CONSEGUENZA DESIGN: l'enrollment
del brick non-certificato NON puo' avvenire sulla lane cifrata (circolare):
serve un canale bootstrap — subject NATS bootstrap dedicato o endpoint
HTTP enrollment su lancelot. Scelta nel design wave 1.

### 3.4 MISURATO — supporto algoritmi firma per linguaggio (probe eseguiti)
- ed25519: Bun 1.5.0 OK (probe webcrypto generateKey in container
  oven/bun:1.5.0-alpine — ed25519 OK); python OK (cryptography 51.0.1 GIA'
  nell'immagine primebrick-py-boilerplate:dev — probe import misurato);
  rust via ed25519-dalek (crate standard, nuova dep); **C# NO nativo:
  probe su mcr.microsoft.com/dotnet/sdk:10.0, errore compilazione CS0234 —
  Ed25519 non esiste in System.Security.Cryptography net10.0** (servirebbe
  BouncyCastle/NSec — dipendenza esterna).
- P-256 ECDSA: Bun OK (probe); python OK (cryptography); rust via crate
  p256; **C# OK nativo** (probe net10.0 — p256 NATIVE OK).
TRADE-OFF per il design: ed25519 = firme deterministiche, moderno, ma dep
esterna in C#. P-256 = nativo ovunque, ma firme non-deterministiche di
default (la verifica resta il contratto cross-linguaggio; RFC6979 dove
supportato). La decisione algoritmo resta nel design wave 1 con questi
fatti misurati — mai dalla memoria.

### 3.5 FATTO — scala a zero / volumi
I brick dormienti (R.10) perdono il container ma non devono perdere la
chiave: il volume privato per-brick deve essere named-volume persistente
(non il container). Coerente con la dottrina vault = infrastruttura di
prodotto.

## 3.6 MATRICE ALGORITMI ed25519 — 7 linguaggi, verifica empirica estesa (2026-12-30)

Direttiva utente: il sito pubblico dichiara 7 linguaggi (TypeScript, Python,
C#, Rust, Go, Java, Kotlin) — la matrice copre TUTTI. Per C# ricerca empirica
della libreria con verifica releases ultimi 6 mesi. TUTTO misurato in
container reali, zero carta.

### La prova decisiva — interoperabilita' incrociata misurata
Seed fisso [0x07*32], messaggio "primebrick":
- python (cryptography) firma → pub ea4a6c63…d22c, sig f5c2f8e6…b8d0a;
- **rust produce la firma BYTE-EXACT identica** (stesso seed+msg — RFC 8032
  deterministico misurato, non assumto);
- **bun verifica la firma python: OK**;
- **rust verifica la firma python: OK**.
La proprieta' contrattuale richiesta — byte-exactness deterministica e
verifica incrociata — e' dimostrata empiricamente, non solo da spec.

### Matrice per linguaggio

| linguaggio | ed25519 | libreria/meccanismo | nativita' | misura probe |
|---|---|---|---|---|
| TypeScript (Bun 1.5.0) | OK | webcrypto nativo | nativo | generateKey OK + verifica firma python OK |
| Python | OK | cryptography 51.0.1 | **dep GIA' presente** nell'immagine py-boilerplate:dev | firma prodotta, verificata da bun+rust |
| Rust (toolchain lane 1.100.1) | OK | ed25519-dalek 2.1 | crate standard (nuova dep) | sig BYTE-EXACT con python + verify OK; nota: richiede cargo edition2024 — toolchain 1.83 troppo vecchia, la lane usa 1.100.1 (verificato) |
| C# (.NET 10) | OK via lib | **NSec.Cryptography 26.4.0** | dep NUOVA obbligata — nativo INESISTENTE (CS0234 misurato su net10) | siglen=64 pubsize=32, verify OK su sdk:10.0 |
| Go | OK | crypto/ed25519 stdlib | nativo | sign+verify OK |
| Java | OK | java.security (JDK15+) | nativo | sign+verify OK su temurin-21 |
| Kotlin | verificato per costruzione | java.security — STESSA JVM | nativo (eredità JVM) | probe dedicato bloccato da infra effimera (2 tentativi, onesta' ledgered); la prova Java misura il runtime identico — i golden vectors misureranno il port reale |

### C# — ricerca libreria aggiornata (ultimi 6 mesi)
- **NSec.Cryptography 26.4.0**: rilascio 2026-04-30 (recentissimo), serie 25.x
  con 8.2M download — manutenzione attiva misurata. Wrapper libsodium,
  API moderna Span-based, formati raw 32-byte disponibili
  (RawPrivateKey/RawPublicKey — necessari per il nostro envelope),
  firme deterministiche RFC 8032 64-byte. Probe superato su net10.
- BouncyCastle (2.6.x, meta' 2025): alternativa pure-managed valida ma API
  piu' ostica — seconda scelta.
- Verdetto: NSec.Cryptography pinned (versione esatta da fissare al design
  con la regola dei 7 giorni sulle release).

### Verdetto finale della matrice
ed25519 e' praticabile in TUTTI E 7 i linguaggi con una sola dipendenza
esterna nell'intero ecosistema (NSec per C#). Raccomandazione confermata:
**ed25519 come schema pinned sig:v1**. Attesa ratifica utente finale.
