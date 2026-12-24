# Audit ext-json external boundaries — bigint hydration traps

> Lane: rs-lane (branch feature/rs-lane). Opened 2026-12-24.
> Trigger: incidente passkey login (expires_in bigint × 1000) — l'utente
> ratifica verifica approfondita ED EMPIRICA della classe intera.
> Scope: ogni sito dove `extJsonParse` idrata payload di sistemi ESTERNI,
> più ogni consumo non coercitato di interi idratati in aritmetica /
> serializzazione plain / API number-only.

## Doc receipts (letti questa sessione)

- `primebrick-v3-sdk/docs/dev-guide/ext-json.mdx:40` — "every integer is
  bigint, every float is number" — anche gli interi piccoli (non solo >2^53)
- `ext-json.mdx:100-103` — asimmetria by-design: number integer del sender
  diventa bigint al receiver — vale ANCHE per payload di sistemi esterni
  che bigint non conoscono affatto (Casdoor: 3600 number → bigint nostro)
- `ext-json.mdx:109-112` — la dottrina ratificata: "Coerce at the consumption
  boundary, never weaken the codec" — il fix login è la forma sanctionata
- `ext-json.mdx:13-15` — raw JSON.parse banned tranne boundary esterni
  dichiarati in allowPaths — i boundary esterni legittimi ESISTONO come
  categoria governed
- `ext-json.mdx:46-55` — extJsonParse è strict 3-stage: validate/materialize/
  restore — il restore converte OGNI numero intero in bigint
- `ext-json.mdx:161-163` — NATS usa ext-json internamente: il mesh interno
  è simmetrico per costruzione — il perimetro del rischio è FUORI dal mesh

## Frame dell'audit (ipotesi da verificare empiricamente)

Il mesh interno (NATS/HTTP inter-servizi) è simmetrico: bigint entra, bigint
esce, la coercizione è responsabilità del consumatore secondo dottrina.
I boundary ESTERNI sono asimmetrici: il sistema terzo (Casdoor, provider
mail, API AI, S3, webhook inbound, risposte OAuth) emette interi pensandoli
number; il nostro parse li idrata bigint; ogni consumo non coercitato è una
mina latente. CLASSI DI MINA:
  M1 aritmetica mista bigint×number (TypeError — il crash login)
  M2 JSON.stringify plain su oggetto contenente bigint (TypeError)
  M3 API number-only: new Date(x), Math.*, zod z.number() (TypeError/fail)
  M4 passthrough verso FE che si aspetta number (corruzione silenziosa? —
     NO: il serializer ext-json simmetrico li gestisce — verifica empirica)

## census-closure (in corso — popolato durante il censimento)

fonti lette: ext-json.mdx integrale (doc canonico). Segue censimento siti.

## RISULTATI DELL'AUDIT (2026-12-24 — sessione rs-lane)

### Probe empiriche eseguite (buildbox, bun — mai host)

- **P1 codec**: OGNI intero idrata bigint (anche 0, anche 3600) — float restano
  number. Claims del doc confermate su wire reale.
- **P2 M1**: moltiplicazione mista bigint×number THROWS — errore byte-identico
  a quello di produzione ("Invalid mix of BigInt and other type in multiplication")
- **P3 M2**: JSON.stringify plain su bigint THROWS
- **P4 M3**: new Date(bigint) THROWS
- **P7**: confronti == e relazionali funzionano misti; === strict è silent-false
  (classe di corruzione logica silenziosa, non crash)
- **PZ zod**: z.number() RIFIUTA bigint (invalid_type); z.coerce.number() accetta;
  union con z.bigint() accetta — misurato
- **PZ-bulk — MINA CONFERMATA**: BulkItemsSchema reale (forma entity-router.ts:93-95)
  contro body realistico ext-parseato: RIFIUTA version valida → 400

### MINA LIVE #1 — bulk delete/restore rotte fleet-wide (lancelot + be-v3)

`entity-router.ts:95` — `version: z.number().int()` in BulkItemsSchema validata
da validateBody diretto (nessuna coercizione). Ogni intero nei body arriva
bigint per costruzione (rpc-router.ts:645). QUALUNQUE bulk delete/restore con
version fallisce con 400 — la versione è required quindi anche ometterla fallisce.
Il pattern corretto ESISTE nel codebase: config-entries.router.ts:74
`z.union([z.number().int().min(1), z.bigint()]).transform(BigInt)`.

### MINA LIVE #2 — coordinate intere rifiutate in crm local_addresses

`crm/src/modules/local_addresses/dto.ts:22-23` — lat/lng z.number() plain:
coordinate con valore intero esatto (2 invece di 2.35) arrivano bigint e
falliscono validazione. Edge-case reale: JSON.stringify(2.0) emette "2".

### CLASSI VERIFICATE SICURE (con ricevute)

- MCP tools: `normalizeArgNumbers` (mcp-call.service.ts:38-55) — coercizione
  governed ricorsiva con overflow-loud — il boundary MCP è conforme a dottrina
- nimue embedding-provider: solo float array consumati, zero interi
- events emission (entity-events.ts:180): gli snapshot sono field-list curati
  senza campi numerici dal-sourced — sicuro per incidente, fragile al primo
  spread `...row` (nota di robustezza, non mina viva)
- casdoor admin paths (22 parse-site): zero aritmetica su campi idratati
  fleet-wide (scan pattern integrale, 0 sospetti); mfaRememberInHours declared-
  only mai consumato; login esercita tutto il path live e funziona
- JWT claims: exp/iat convertiti Number() in auth-session/mfa; webauthn fixato
- kay webhook: passthrough verso NATS — il rischio consumer è la classe diffusa
  mesh-wide già governed dalla dottrina coercizione
- list-query filters: arrivano via query-string (entity-router.ts:381) — mai
  ext-parseati — z.number() dormiente, no mina viva sul canale query

### DEBITO STRUTTURALE REGISTRATO (non mine)

- **be-v3 auth zombie**: il modulo auth in be-v3 è wired (authPublicRoutes/
  authCredentialedRoutes montati in index.ts) ma interamente pre-conversione —
  plain JSON ovunque — semanticamente sicuro (numeri restano numeri) ma fuori
  dottrina codec. Vivo-o-morto è decisione della owning lane
- herald brevo + kay inbound: plain JSON a boundary esterni — semanticamente
  CORRETTO (l'esterno è plain), verificare esenzione allowPaths dichiarata
- events-emission fragilità strutturale (primo spread dal rompe emissione)

## census-closure — dichiarazione finale

Fonti lette integralmente: ext-json.mdx (doc canonico), rpc-router.ts:645,
entity-router.ts (lancelot+be), validation.ts helper, mcp-call.service.ts,
generic-tools.ts, casdoor-api-client.ts (tipo+consumi), user.service.ts JIT,
webauthn/auth-session/mfa services, kay router, nimue embedding/docs-loader/
health-check, herald brevo, crm events-declaration + local_addresses dto,
list-query.ts, entity-events.ts emitter, be-v3 index.ts wiring auth.
Scansioni integrali fleet-wide (us+be, esclusi test/dist/scripts): 96 call-site
extJsonParse in 36 file; 87 siti JSON plain; 77 z.number() in 21 file;
0 aritmetica raw post-parse. **censimento completo: sì** (perimetro: production
TS in us-v3 + be-v3; fe non coperto — classe separata)

