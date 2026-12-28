# arch-prime-infra — governance della costellazione infrastruttura (prime-infra)

> Piano nato 2026-12-28 — fase di pulizia "prime infra", un mattone alla volta.
> Lane di lavoro: iam (transversale dev-stack). Mattone 1: primebrick-pg-proxy → dmz-proxy.

## Mandato utente verbatim (2026-12-28)

"Primo, voglio il rename. Mi va benissimo chiamarlo DMZ lineetta proxy. Nei prossimi mattoni
ce ne occupiamo uno alla volta. Andiamo a perdere il primebrick davanti — è già nel gruppo
questa informazione. Quello che adesso si chiama primebrick-pg-proxy deve diventare dmz-proxy,
e questo vale per gli altri: seaweedfs diventerà seaweedfs e basta, postgres e basta, redis e
basta, nats e basta. Stoppa pure perché in questo momento non è usato. Lo voglio portato dentro
la definizione dei nostri servizi pg, NATS, Redis, standard. Voglio che lo mettiamo nella nostra
cartella di lavoro — secondo me il posto giusto dovrebbe essere il workspace, però capiamolo
insieme — e non lo lasciare dove l'hai trovato: copialo, portalo da noi, rimettilo in arc dev-stack,
e lascia una copia su C:\Users\Micha. Quando vediamo che è tutto a posto, buttiamo via anche
l'originale. Sistemiamo tutto, fase TIC, prima di fare il TOC di questo mattone."

## census-closure (TIC)

Fonti lette con ricevute:

- `primebrick-workspace/ai-plans/iam-ory-replaces-casdoor.md:365-383` — dottrina TLS mesh
  (canale cifrato ovunque, no CA verification, self-signed accettato) + dottrina pg-proxy:
  "PERMANENT infrastructure, never to be eliminated", ruolo TOPOLOGICO di pubblicazione DMZ
  della simulazione dev-machine-as-production; postgres 5433 TLS-terminating, redis/nats plain
  rebait; quando postgres va TLS-nativo il proxy diventa plain rebait pure per pg e RESTA.
- `primebrick-be-v3/infra/docker-compose.postgres.yml:1-36` — dottrina d'avvio MANUALE
  (`docker compose -f infra/docker-compose.postgres.yml up -d`), progetto `prime-infra`
  per direttiva utente 2026-12-19, volume dati pg `primebrick_pg18_data`.
- `primebrick-be-v3/infra/docker-compose.postgres.yml` servizi censiti: postgres, casdoor,
  nats, redis, seaweedfs, waker, avscan — tutti con `container_name: primebrick-*`.
  pg-proxy NON presente: nato fuori dal compose, mai governato.
- container vivo `primebrick-pg-proxy` (inspect, questa sessione): creato 2026-12-26T08:57,
  restart unless-stopped, UN bind mount `C:\Users\Micha\primebrick-pg-proxy`→/certs, label
  compose finte (project prime-infra/service pg-proxy) ma NESSUN config_files — nato da
  docker run manuale. Cmd: `bun /certs/proxy.js`.
- `C:\Users\Micha\primebrick-pg-proxy\proxy.js` — anatomia: 5433 TLS-terminating sniffing
  relay verso host.docker.internal:5432; 4223 plain tunnel verso 4222; 6380 plain tunnel
  verso 6379. File morto `natsproxy.js` (duplicato del listener inline).
- `primebrick-workspace/scripts/dev-stack-uat.mjs:95,339` — `primebrick-postgres-18` è un
  INDIRIZZO DI RETE consumato dai brick (DATABASE_URL): il rename di postgres NON sarà gratis
  quando verrà il suo mattone. Per il proxy invece perimetro cercato (be-v3/src, us-v3 *.ts):
  zero consumatori per nome — il rename di dmz-proxy è gratis.
- `primebrick-workspace/scripts/dev-stack.mjs` — perimetro grep "compose|prime-infra":
  dev-stack NON gestisce il lifecycle infra oggi (solo riferimenti alla network negli env).
- `AGENTS.md` radice workspace — "The workspace will cease to exist — every repo must be
  independently developable without it". Dottrina contro la casa-workspace.
- `primebrick-be-v3/AGENTS.md` — "No secrets in git (.env, credentials)": key.pem NON può
  entrare in un repo.
- riavvio policy censita: pg-proxy unless-stopped; redis "no" (disomogeneità infra, debito).

censimento completo: sì

## TIC — design proposto (in attesa di ratifica utente)

### Q1 — la casa: be-v3/infra, NON il workspace (raccomandazione con ricevute)

Il workspace repo è condannato a morte dalla dottrina ratificata (AGENTS.md radice: "will
cease to exist") — ancorarvi infrastruttura permanente contraddice la dottrina. La famiglia
compose prime-infra VIVE GIÀ in `primebrick-be-v3/infra/docker-compose.postgres.yml` e il
proxy non esiste senza i servizi che proxa: co-locazione è la verità. Contro-ricevuta onesta:
dev-stack.mjs stesso vive nel workspace oggi — anomalia vera ma separata, non di questo mattone.

### Q2 — forma governata

- servizio compose `dmz-proxy` dentro docker-compose.postgres.yml, container_name `dmz-proxy`,
  progetto prime-infra ereditato, restart unless-stopped (uniformando — redis ha "no", debito
  registrato per il suo mattone);
- immagine propria minuscola: oven/bun digest-pinnata + proxy.js COPIATO dentro (zero host
  mount — il bind su C:\Users\Micha muore per costruzione);
- cert/key MAI in git (dottrina no-secrets): entrypoint genera self-signed al primo boot in
  volume named `primebrick_dmzproxy_certs` — stabile ai riavvii, rigenerabile, conforme alla
  dottrina no-CA-verification ratificata;
- bind IP parametrico `DMZ_BIND_IP` (default 100.119.98.96) via .env come già PG_HOST_PORT;
- porte invariate 5433/4223/6380 — consumatori (devian installer) non vedono alcun cambiamento;
- natsproxy.js morto: non copiato;
- proxy.js copiato invariato in questa wave — la migrazione pg a plain-rebait (TLS nativo pg
  è già arrivato) è debito registrato, NON scope di questo mattone.

### Q3 — dev-stack ("rimettilo in arc dev-stack")

Slice minimo onesto: `dev-stack status` impara a mostrare la sezione infra (lettura compose
project prime-infra). start/stop lifecycle infra completo via dev-stack: proposto come
fast-follow, non scope minimo — utente decide.

### Q4 — sequenza migrazione (copia-sicura ratificata)

1. copia proxy.js nel repo (senza key/cert/natsproxy)
2. definizione compose + Dockerfile + entrypoint genera-cert
3. build immagine
4. stop container vecchio (resta presente-spento fino a verifica finale)
5. start dmz-proxy governato → verifica sonde → stop (end-state fermo: non è usato ora)
6. vecchio container + cartella originale C:\Users\Micha: buttati SOLO dopo ok utente

### Scoperte che il mandato deve conoscere (risposta a "se ho dimenticato qualcosa dimmelo")

- key.pem è una chiave privata: non può seguire i file nel repo — la soluzione è generazione
  al boot, comportamento identico per i consumatori (dottrina no-verify);
- il rename di dmz-proxy è gratis MA la stessa regola applicata a postgres/redis/nats NON lo
  sarà: i loro nomi sono indirizzi di rete consumati dal vivo (dev-stack-uat.mjs:95) — quando
  verranno quei mattoni servirà una migrazione coordinata degli URL, non un rename puro;
- il file si chiama "postgres.yml" ma definisce TUTTA la famiglia — nome legacy, debito
  registrato (non scope).

## TOC — in attesa di ratifica TIC

(spec RED end-user da scrivere alla ratifica: container dmz-proxy esiste nel gruppo prime-infra
governato da compose, zero primebrick-pg-proxy, sonde 5433/4223/6380 positive, end-state fermo)
