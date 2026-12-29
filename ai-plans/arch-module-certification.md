# arch-module-certification — module certification/attestation (WS5, punto 10 root)

> Piano dedicato ratificato dal root: `arch-polyglot-root.md:110` — "module
> certification/attestation (debito piattaforma amplificato dal polyglot) —
> piano dedicato, non risolto qui"; RP6 linea 404. Questo documento è quel
> piano. Fase corrente: **TIC chiuso — attesa ratifica direzione**.

## 1. Censimento — chiusura dichiarata

Censimento completo: **sì**. Fonti lette integralmente (file:linea):

| fonte | verità estratta |
|---|---|
| `primebrick-v3-sdk/src/nats/message-key-provider.ts:1-30` | split-key dual control: parte_A compile-time + parte_B rotating in PG `system.config_entries`; `enc_key(gen)=HMAC-SHA256(parte_A, parte_B+":"+gen)`; nota posteri: parte_A temporanea finché module certification non atterra — chiunque può registrarsi oggi; endgame: file firmato per-modulo, ATTESTAZIONE identità, chiave bus derivata post-attestation |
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
- parte_B vive in `system.config_entries` e OGNI servizio la legge via direct
  DAL con il proprio `DATABASE_URL` → compromissione di QUALUNQUE credenziale
  DB di servizio = derivazione di tutte le chiavi del bus, presenti e passate
  in-window.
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

