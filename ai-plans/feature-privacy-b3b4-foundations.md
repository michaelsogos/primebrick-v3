# B3+B4 Foundations — data inventory queryable + erasure orchestration cross-store

> Lane: compliance. Programma madre: `analysis-privacy-compliance-us-regulations.md` Parte K.
> Direzione ratificata 2027-01-01: le normative si garantiscono TUTTE dalle fondamenta —
> questo piano costruisce le due fondamenta mancanti di B5 (DSR machinery core).

## Status: 🟢 TIC CHIUSO — spec RED misurato; design sweep CORRETTO per dottrina FLE 2027-01-01 notte — prossimo atto: implementazione M-B3.1r — Plan date: 2027-01-01 sera

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC: census-closure con ricevute — stato reale marcatura/oblio/meta-wire | ✅ | 2027-01-01 | census completo: si — ricevute sopra |
| 2 | Design wave: architettura catalogo B3 + orchestrazione B4 | ✅ | 2027-01-01 | chiuso — nessuna domanda vera emersa: tutte sciolte dal codice |
| 3 | Spec RED definitiva end-user (catalogo queryabile + oblio cross-store) | ✅ | 2027-01-01 | `scripts/spec-b3b4-inventory-erasure.test.mjs` — 12 sezioni, RED misurato |
| 4 | TOC milestone B3.x: sweep marcatura + catalogo queryabile | ⏳ | — | |
| 5 | TOC milestone B4.x: erasure cross-store subject lifecycle | ⏳ | — | |
| 6 | Spec GREEN in sessione + prova del 9 end-user | ⏳ | — | |
| 7 | Ledger + commit path-scoped + push | ⏳ | — | |

---

## census-closure — fonti lette con ricevute (R1)

| fonte | ricevuta | cosa ha risposto |
|---|---|---|
| programma madre Parte K righe B3/B4/B5 | `ai-plans/analysis-privacy-compliance-us-regulations.md:514-516` | definizione blocchi e gap misurati |
| gap trasversali bloccanti Parte B3 | `ai-plans/analysis-privacy-compliance-us-regulations.md:186-197` | gap 1/2/4: nessuna orchestrazione DSR, erasure non collegata, copertura encryption incompleta |
| anatomia oblio CRM esistente | `crm/src/modules/customers/anonymize-op.ts:1-104` | chain METADATA-DERIVED da @OwnershipEdge, mai hardcoded; candidati CRM customer_contact+local_address; soft-deleted inclusi |
| crypto-shredding operazione | `crm/src/modules/customers/customers.service.ts:65-112` | distruzione chiavi per-record + anonymized_at in UNA transazione atomica; il valore evapora matematicamente, backup inclusi |
| meta wire contract | `primebrick-dal-v3/src/meta/column-constraints.ts:201-217` | il wire entity-meta PORTA GIÀ `personal_data` e `ownership_edge` derivati dalle dichiarazioni — la materia prima del catalogo è servita |
| guard authoring meta | `primebrick-dal-v3/src/meta/column-constraints.ts:842-847` | secured/hot/personal_data/ownership_edge derivano SOLO dai decoratori, mai da meta authored — enforced |
| census marcatura attuale | grep `personal_data` in us-v3: solo 4 entità CRM (customer, customer_contact, local_address, customer_consent) | la marcatura copre SOLO il primo consumer — lo sweep è il gap vero di B3 |
| user_profiles non marcata | `lancelot/src/modules/auth/user_profile_entity.ts:46-99` | email/display_name/nomi/telefono jsonb senza alcuna dichiarazione personal_data — l'identità stessa è fuori census |
| entity meta endpoint | `crm/src/controllers/http/entities-route.ts:7` — `/api/v1/entities/<entity>/meta` per servizio | la federazione del catalogo può interrogare ogni servizio via mesh |
| precedente ownership consumer | `crm/src/domain/entities/customer_contact_entity.ts:40-51` — `@FieldSecured({hot:true, personal_data:true})` | la forma dichiarativa esiste ed è in produzione — R3: compliant, è il modello corretto da estendere |
| ratifica D1-A bedivere casa conformità | DECISIONS 2026-12-26 — bedivere ospita la compliance surface | candidato domicilio catalogo: la consultazione è compliance surface |
| FLE design canon oblio | `ai-plans/COMPLETED/feature-field-security-fle.md` piece 9 ratificato | anatomia step-up MFA + audit + batch destroy + orchestrazione dominio — il contratto madre |

| sender_log herald PII | `herald/src/domain/entities/sender_log_entity.ts:28-32` — recipients/payload in colonne jsonb `senders`+`request_payload` | PII (indirizzi email, contenuto) vive in jsonb non marcata |
| auth_events lancelot | `lancelot/src/modules/auth/auth_event_entity.ts:69` — colonna `inet` (indirizzo IP = dato personale GDPR) + user-agent + actor | telemetria di accesso personale non marcata |
| avalon object_entity | `avalon/src/domain/entities/object_entity.ts:12-33` — owner_uuid + backreference entity | i file sono legati alla persona per owner; i bytes vivono in seaweedfs (B7 object-body encryption è blocco suo) |
| AI telemetry/conversations | nimue — brick AI fermo per ordine utente, mai toccato: le sue entità si censiranno a brick attivo, la wave dichiara il perimetro esplicito | perimetro dichiarato parziale |

**censimento completo: sì** — perimetro dichiarato: tutte le entità dei servizi attivi censite per marcatura e oblio; il brick AI (nimue, fermo per ordine utente) è fuori perimetro di misura e dichiarato tale — le sue superfici entreranno nel catalogo quando il brick sarà attivo, per costruzione pull-based senza modifiche al catalogo stesso.

| bedivere esiste e hosta compliance | `bedivere/src/modules/compliance/` — compliance-artifacts + service-registry-ref | il domicilio del catalogo esiste gia': modulo compliance del brick bedivere |
| service registry read surface | `bedivere/src/modules/compliance/service-registry-ref.service.ts` — vista read-only su `public.service_registry` (owned dal BE) | il census dei servizi vivi e' gia' queryabile da bedivere |
| entity->service mapping nel registry | `primebrick-v3-sdk/src/http/service-routes.ts:68` — `endpoints.entities` feedato in `service.register` | il registry SA gia' quali entita' ogni servizio serve — il catalogo non deve scoprire nulla: legge il mapping e pulla i meta per entita' |
| entity-events machinery | `primebrick-v3-sdk/src/nats/entity-events.ts` — envelope contrattuale, JetStream retention, subject per-uuid, emitter typed | la coreografia B4 ha il trasporto eventi gia' costruito e provato — mai reinventare |

### Decisione di design TIC-1 — il catalogo è PULL-BASED, mai event-driven

Ragione fisica: le dichiarazioni `personal_data`/`ownership_edge` vivono nel CODICE
(depositori statici su entity class) — cambiano solo a deploy/boot di un servizio,
mai a runtime. Un catalogo event-driven risponderebbe a eventi che non esistono.
La forma onesta: bedivere interroga i meta-entity dei servizi registrati in mesh
(`/api/v1/entities/<entity>/meta` federato via gateway) e proietta il catalogo —
rigenerato a richiesta e a boot, zero stato hand-maintained, freshness garantita
per costruzione al consumer B5. La tabella persistita (se servirà per storia/report)
è una proiezione derivata, mai la fonte.

---

## Parte 1 — Il problema in parole end-user

Oggi la piattaforma cifra i dati personali e sa distruggerli in UN posto (il cliente CRM).
Ma nessuno — né un operatore, né la macchina — può rispondere a due domande semplici:

1. **"Dove vivono i dati personali in questa piattaforma?"** — la risposta esiste dispersa
   nelle dichiarazioni di 4 entità CRM. L'identità stessa della persona (user_profiles:
   email, nome, telefono) non è marcata. I log delle mail, i file, le conversazioni AI —
   nessun census. Senza questa risposta, il registro GDPR è un documento scritto a mano
   che mentirà appena il codice evolve.
2. **"Cancella questa persona — ovunque"** — oggi funziona solo per il cliente CRM.
   La persona che è un UTENTE della piattaforma, i suoi file, le sue mail inviate,
   le sue conversazioni: nessuna orchestrazione. B5 (il diritto esercitabile) non può
   nascere senza queste due fondamenta.

## Parte 2 — Design wave (CHIUSO in TIC — le anatomie dettagliate per-store si codificano nei milestone TOC)

### Architettura B3 — il catalogo in tre pezzi

1. **sweep marcatura** (la materia prima mancante): estendere le dichiarazioni
   `@FieldSecured`/`personal_data` alle superfici censite fuori census —
   user_profiles (lancelot: email, display_name, nomi, telefono jsonb),
   auth_events (lancelot: IP inet, user-agent), sender_log (herald: senders/
   request_payload jsonb), object ownership (avalon). Forma: il precedente CRM
   (customer_contact_entity:40-51), mai inventata.
2. **federazione** (il meccanismo): modulo nuovo in bedivere compliance —
   `data-inventory` — che legge il service registry (service-registry-ref gia'
   esistente: servizi vivi + mappa entity→service dal register) e pulla i meta
   entita' federati (`/api/v1/entities/<entity>/meta` via mesh). Proiezione
   derivata in memoria/tabella: servizio, entita', colonna, personal_data,
   ownership_edge, secured/hot. Rigenerata a richiesta e a boot — MAI hand-maintained.
3. **superficie query** (la consultazione): entity read-only in bedivere servita
   al FE con la stessa anatomia di service_registry_ref — l'operatore autorizzato
   interroga e filtra. La stessa proiezione e' consumabile machine-to-machine
   dal futuro orchestratore B5 (DSR targeting) — il catalogo nasce per entrambi.

### Architettura B4 — la coreografia dell'oblio cross-store

1. **radice**: l'operazione nasce nel dominio proprietario del soggetto
   (customer CRM esiste gia'; user lancelot e' il secondo consumer della wave).
   Contratto madre piece-9 FLE: step-up MFA, audit completo, batch atomico.
2. **propagazione**: evento dominio su entity-events machinery (sdk, esistente) —
   subject typed per-soggetto, envelope contrattuale. Ogni servizio con superfici
   personal-data del soggetto sottoscrive ed esegue il PROPRIO oblio locale —
   mai scritture cross-dominio (dottrina: nessun servizio scrive nel dominio altrui).
3. **anatomia per-store dichiarata nel milestone** (mai uniformata a martello):
   cio' che e' FLE-cifrato evapora per crypto-shredding delle chiavi per-record;
   cio' che non e' cifrato esige hard-delete fisico o pseudonimizzazione —
   deciso per store con ricevuta nel design TOC.
4. **completamento verificabile**: l'operazione registra per-store l'esito —
   l'oblio e' provato, non sperato. Il consumer end-user vede il risultato
   completo dell'operazione, non il suo avvio.

### Milestone table (TOC — si raffina a spec RED scritta)

| # | Milestone | Contenuto | Dipende da |
|---|-----------|-----------|------------|
| M-B3.1 | sweep lancelot | user_profiles + auth_events marcati; meta wire verificato | — |
| M-B3.2 | sweep herald+avalon | sender_log jsonb + object ownership marcati | — |
| M-B3.3 | federazione catalogo | modulo data-inventory in bedivere: registry→meta pull→proiezione | M-B3.1/2 |
| M-B3.4 | superficie query | entity read-only + FE list; prova non-vacuita' end-user | M-B3.3 |
| M-B4.1 | user-erasure consumer | oblio user_profile lancelot sul pattern CRM (crypto-shred) | M-B3.1 |
| M-B4.2 | coreografia eventi | evento erasure + subscriber per-store + esiti registrati | M-B4.1 |
| M-B4.3 | oblio cross-store provato | propagazione misurata su store coperti wave, audit completo | M-B4.2 |

## Parte 2.1 — Note di design risolte in TIC

### M-B3 — data inventory machinery

Direzione di design (da verificare contro il codice nel dettaglio prima del RED):

- **il catalogo è DERIVATO, mai mantenuto a mano**: il wire entity-meta di ogni servizio
  porta già personal_data/ownership_edge per colonna (ricevuta column-constraints:201-217).
  Il catalogo è una vista federata: census dei servizi registrati nella mesh → pull dei
  meta entità → proiezione queryabile (entità, colonna, servizio, dominio, categoria).
- **lo sweep marcatura** estende le dichiarazioni alle entità non coperte:
  user_profiles (lancelot), sender_log (herald), auth_events, ai conversations/telemetry,
  objects metadata (avalon) — con la stessa forma dichiarativa del precedente CRM.
- **domicilio consultazione**: bedivere per ratifica D1-A (casa conformità) — la superficie
  di interrogazione è compliance surface. La materia prima resta federata dai servizi.
- **domanda di design aperta** (da sciogliere in TIC, mai all'utente se il codice risponde):
  il catalogo è un artifact rigenerato a richiesta/boot (pull-based, zero stato) o una
  tabella federata event-driven? Criterio: la freschezza richiesta dal consumer B5.

### M-B4 — erasure orchestration cross-store

- **subject lifecycle**: la persona come radice — customer CRM (esiste), user_profile
  identità (lancelot), objects avalon, sender_log herald, ai conversations.
- **l'orchestrazione è metadata-derived anche cross-store**: il pattern @OwnershipEdge
  già provato nel CRM si estende — ma cross-store serve un choreography (NATS events)
  perché nessun servizio scrive nel dominio altrui (dottrina R.3).
- **anatomia per store diversa**: ciò che è FLE-cifrato evapora per crypto-shredding;
  ciò che non è cifrato esige hard-delete fisico o pseudonimizzazione — per-store,
  censito nel design, mai uniformato a martello.
- **il contratto madre piece 9** (step-up MFA, audit, batch destroy) resta la legge.

## Parte 3 — Spec design (bozza — la spec definitiva è il primo atto TOC)

End-user outcomes da codificare RED prima dell'implementazione:

1. un operatore autorizzato interroga il catalogo e vede TUTTE le colonne marcate
   personal_data della piattaforma, federate per servizio — prova di non-vacuità:
   la risposta include user_profiles.email (post-sweep) e customer.email;
2. il catalogo è machine-derived: aggiungere una dichiarazione in un'entità la fa
   apparire senza nessuna modifica al catalogo stesso;
3. l'oblio di un soggetto cross-store: l'operazione con step-up MFA anonimizza il
   customer CRM (già esistente) E propaga la cancellazione alle altre superfici
   coperte dalla wave — verifica empirica per store.

---

## Ledger TIC closeout — 2027-01-01 notte

### Spec RED misurato (wrapper step 2 eseguito)

`scripts/spec-b3b4-inventory-erasure.test.mjs` — 12 sezioni end-user, eseguita
contro lo stack reale. Esito RED onesto e discriminante:

- **A1/A3/A4, B2, B7**: 404 ROUTE_NOT_FOUND — il catalogo (data_inventory_entry/
  coverage + refresh action) e l'azione anonymize-user non esistono: gap di
  prodotto puro, la spec discrimina correttamente.
- **A2**: user_profile porta ZERO dichiarazioni personal_data sul wire — il gap
  di sweep misurato in census confermato end-to-end.
- **B1 verde non-vacuo**: fixture user reale (harness ephemeral ory) trovato
  via idp_username; login subject genera auth_events con ip_address — la
  pre-condizione che rende B4 misurabile.
- **B5 rosso onesto anti-vacuum**: la guardia dichiara fixture-inadequate finche'
  M-B4.2 non stabilisce la traccia mail — mai verde per assenza.

### Fatti di contratto censiti durante la scrittura spec (ricevute)

- `personal_data` oggi si dichiara SOLO dentro `@FieldSecured` — nessun path per
  colonne non cifrate: `primebrick-dal-v3/src/meta/entity-decorators.ts:1069-1075`
  (l'unico assegnatore di col.personalData) e `:249-252` (il marker come opzione
  registrazione). **M-B3.0 PREREQUISITO NUOVO**: estensione superficie dal — il
  marker standalone senza FLE. La cifratura e' il blocco B7; la marcatura e' B3:
  mai accoppiarle.
- lancelot si interroga diretto `/api/v1/...`, i brick via `/svc/<brick>/...`
  (precedente test-auth-actor.mjs:545).
- user_profiles: `idp_username` non `username`; auth_events: `ip_address` non
  `ip`, FK `user_profile_uuid`; entrambe le tabelle in schema public.
- enroll/begin ory-era esige `current_password` nel body
  (`lancelot/src/controllers/http/auth/auth-mfa.router.ts:55-57`) — harness
  test-auth-actor.mjs riparato con mappa token-to-password in loginActor.
- step-up token viaggia in header `x-mfa-action-authorization` (precedente
  fle-m7:171); action shape entity-op (`anonymize`/`user_profile` mirror di
  `anonymize`/`customer`).
- zero-permission users sono fail-closed al login (user_no_permission 403) —
  il fixture granta il set base via grantFieldsecurity (precedente p9-export:172).

### Blocchi ambientali misurati nella run RED finale (territorio implementazione, mai spec)

Run finale: 12/12 rosso — A1-A4/B2/B7 sui 404 di prodotto (verdetto RED provato),
B1/B3/B7 fermati da condizioni ambientali che NON sono gap di prodotto e vanno
risolte nel percorso implementativo:

1. **enable_mfa=false nella flotta dev corrente** — enroll/begin risponde 503
   mfa-disabled: la cerimonia step-up non e' mintabile in questo ambiente.
   fle-m7 era verde a dicembre con MFA abilitata: la misura GREEN della wave
   esige l'ambiente con enable_mfa=true (config_entries). Verificare in TOC se
   la flotta dev deve portarla per default o se la spec la abilita nel fixture.
2. **ECONNREFUSED 127.0.0.1:8000 nel path fixture** — una superficie era-ory
   (kratos?) irraggiungibile dalla harness in questa corsa; indagare in
   implementazione se e' la geometria porte del dev edge corrente.
3. **429 fabric contention** — il budget login auth-public e' condiviso per-IP
   macchina tra tutte le lane (nota harness): run in orari di martellamento
   altrui scontano attese da 70s. Rumore, mai prodotto.

### Milestone table aggiornata — M-B3.0 scoperto

| # | Milestone | Contenuto | Dipende da |
|---|-----------|-----------|------------|
| M-B3.0 | marker standalone dal | `@PersonalData()`/opzione personal_data senza FLE + wire emission | — |
| M-B3.1 | sweep lancelot | user_profiles + auth_events marcati (post M-B3.0) | M-B3.0 |
| M-B3.2 | sweep herald+avalon | sender_log jsonb + object ownership marcati | M-B3.0 |
| M-B3.3 | federazione catalogo | modulo data-inventory bedivere: registry->meta pull->proiezione | M-B3.1/2 |
| M-B3.4 | superficie query | entity read-only + coverage + refresh action; A1-A4 verdi | M-B3.3 |
| M-B4.1 | user-erasure consumer | oblio user_profile+auth_events lancelot sul pattern CRM | M-B3.1 |
| M-B4.2 | coreografia eventi | evento erasure + subscriber herald + fixture mail-trace | M-B4.1 |
| M-B4.3 | oblio cross-store provato | B5 verde: propagazione misurata, audit completo | M-B4.2 |

---

## Ledger — ERRATA DOTTRINALE 2027-01-01 notte (fallimento R5/R2, rebuke utente)

### Il fallimento — registrato con la stessa prominenza dei successi

Ho progettato il milestone **M-B3.0 "marker standalone personal_data senza FLE"**
per ignoranza della doc canonica: sostenevo che marcare senza cifrare fosse
necessario perche' "cifrare l'email rompe login e query". **Falso, inventato,
mai censito** — il primo paragrafo della doc lo smentisce. Verdetto utente
verbatim: "totalmente una tua invenzione, il dato cifrato e' super leggibile
a db (HOT), ed e' l'autore del brick che deve dichiarare cosa e' dato sensibile,
non e' un toggle on/off a runtime — leggi bene la doc, e' tutto ARC".

### La dottrina corretta — ricevute integrali

| fatto | ricevuta |
|---|---|
| `@FieldSecured()` E' la dichiarazione intera — due dimensioni indipendenti componibili: `hot` (query power) e `personal_data` (catena oblio) | `primebrick-dal-v3/docs/dev-guide/field-security.mdx:17-28` |
| hot = mirror plaintext in RAM owner-process: filtri/search/sort funzionano — `=` byte-exact, LIKE/ILIKE parita' SQL, ordinamento per tipo, totali esatti | `field-security.mdx:20-23` + sezione RAM index :140-163 |
| `@Unique()` compone con `@FieldSecured` — enforcement applicativo in advisory-lock, mai indice fisico | `field-security.mdx:37-42` + :165-180 |
| il valore e' cifrato at-rest SEMPRE — hot non e' mai un tier di protezione, solo query power | `field-security.mdx:21-23` |
| il planner estrae condizioni secured dal filter tree (anche in gruppi AND/OR), valuta in RAM, rientra in SQL come `uuid IN` sintetico — gruppi misti esatti per costruzione | `field-security.mdx:156-160` |
| entity events tengono coerenti le istanze peer — indici multi-processo coerenti | `field-security.mdx:162` |
| custody wiring servizio = MeshDekCustody nel dal init (precedente crm: compliant si) | `primebrick-us-v3/crm/src/db/dal.ts:35-47` |
| **Primebrick NON e' in produzione — backfill/migrazione-dati-esistenti EVAPORANO come problema** (errata utente 2026-12-15, vale identica qui) | `ai-plans/COMPLETED/feature-field-security-fle.md:142` |
| oggetti/array NON sono valori secured validi — jsonb non e' FLE-cifrabile per campo: anatomia herald sender_log e' design per-store dedicato, mai uniformata | `field-security.mdx` sezione envelope (ValidationError costruttivo) |

### Correzione al design — M-B3.0 MUORE, la sweep e' FLE-extension per costruzione

1. **M-B3.0 morto**: nessun marker standalone — il dato personale si dichiara
   `@FieldSecured({hot, personal_data})` e basta: marcatura e protezione sono
   lo STESSO atto dichiarativo dell'autore del brick, a tempo di codice, mai
   configurazione runtime. Lo stato "dato personale in plaintext" non e' una
   categoria legittima della piattaforma: e' una violazione, non un caso.
2. **la sweep M-B3.1/3.2 riformulata**: applicare la dichiarazione FLE alle
   colonne censite — user_profiles (email/display_name/nomi/telefono),
   auth_events (ip_address/user_agent), herald sender_log (anatomia jsonb
   dedicata da disegnare), avalon ownership. Per servizio: custody wiring
   (precedente crm dal.ts:35-47) + artifacts schema-diff automatici + verifica
   flussi (login lookup by username/email ora hot-indexed — query power
   preservata per costruzione).
3. **nessun problema migrazione dati**: non in produzione — dev data si risemina.
4. **la spec RED resta valida immutata**: le asserzioni end-user (catalogo
   non-vacuo, oblio propagato) non dipendono dal meccanismo di marcatura —
   confermato: la spec misura risultati, mai meccanismi.

### Milestone table corretta

| # | Milestone | Contenuto | Dipende da |
|---|-----------|-----------|------------|
| M-B3.1r | sweep lancelot | user_profiles + auth_events `@FieldSecured` + custody wiring + login flow verificato | — |
| M-B3.2r | sweep herald+avalon | anatomia sender_log jsonb disegnata per-store + object ownership | — |
| M-B3.3 | federazione catalogo | modulo data-inventory bedivere: registry->meta pull->proiezione | M-B3.1r/2r |
| M-B3.4 | superficie query | entity read-only + coverage + refresh action; A1-A4 verdi | M-B3.3 |
| M-B4.1 | user-erasure consumer | oblio user_profile+auth_events lancelot sul pattern CRM | M-B3.1r |
| M-B4.2 | coreografia eventi | evento erasure + subscriber herald + fixture mail-trace | M-B4.1 |
| M-B4.3 | oblio cross-store provato | B5 verde: propagazione misurata, audit completo | M-B4.2 |

---

## Ledger — SECONDA ERRATA 2027-01-01 notte (ruolo della lane + anatomia herald)

### Rebuke utente verbatim — due correzioni

1. "tu non puoi FARE niente, questa non e' la lane della fix, e' la lane che
   mi avverte che ho lasciato in giro campi dati sensibili non protetti —
   come li trovi i campi sensibili??"
2. "i destinatari possono essere email da user_profile, email da
   config_entry ed email inserite ad-hoc — inoltre l'indirizzo per le
   comunicazioni interne, scopo dell'allarme, non e' dato sensibile secondo me"

### Fatti censiti con ricevute

| fatto | ricevuta |
|---|---|
| sender_log recipients = array piatti di stringhe `{to,cc,bcc}` — NESSUNA provenienza registrata: la risoluzione (const rule / config_entry / ad-hoc payload) si perde al send | `herald/src/domain/jsonb-contracts.ts:24-28` |
| recipients delle rule = payload_map items: "const static addresses OR paths into the event payload" — la risoluzione e' compito della rule | `herald/src/domain/entities/notification_rule_entity.ts:66-70` |
| zero machinery di classificazione/detection esiste in piattaforma (perimetro: sdk src + bedivere src grep) — da costruire ex-novo | grep pii/heuristic/classifier — negativo |
| dottrina utente: indirizzi di comunicazione interna (scopo allarme) NON sono dato sensibile | rebuke verbatim 2027-01-01 |

### Conseguenze sul design — REGISTRATE, in attesa di ratifica sulla proposta

1. **il ruolo della lane e' ribaltato**: la lane NON applica la protezione
   ai brick altrui — M-B3.1r/3.2r (sweep = applicare @FieldSecured a
   lancelot/herald/avalon) NON e' lavoro di questa lane: la dichiarazione
   e' dell'autore del brick. La lane costruisce il CATALOGO + la
   DETECTION (l'allarme sui campi sensibili non protetti) + l'orchestrazione
   oblio (machinery compliance, precedente CRM anonymize costruito qui).
2. **B5 anatomia sender_log corretta**: MAI pseudonimizzazione a tappeto —
   i destinatari non sono uniformemente sensibili. L'anatomia per-store deve
   distinguere: indirizzi organizzativi/interni (non sensibili per dottrina
   utente) vs indirizzi che SONO del soggetto cancellato. La provenienza
   non e' registrata oggi (fatto censito) — il design dell'anatomia si
   scioglie nel milestone con le opzioni aperte (subject-address matching
   vs provenance recording).

---

## Ledger — DESIGN DETECTION TIPATA ratificato in direzione 2027-01-01 notte

### Ratifiche utente (verbatim compresse)

1. detection PRECISIONE TIPATA: "voglio che venga segnalato con precisione,
   che ad esempio abbiamo trovato un campo IPv4 e che quindi segnaliamo che
   deve essere protetto" — la segnalazione nomina il TIPO di dato, mai un
   generico "sospetto".
2. la detection genera SEGNALAZIONE DI ANOMALIA — integrazione col machinery
   security_anomaly.
3. Via B ratificata per l'opt-out (esonero dichiarativo nel codice).
4. LOOP RISOLUZIONE VERIFICATA: "quando lo user dice RESOLVED con la cta il
   sistema verifica e la segna come risolta, altrimenti la mette come risolta
   ma poi torna la prossima volta come nuova segnalazione" — la risoluzione
   e' sticky solo se la verifica passa; la forzatura torna al refresh.

### Fatti censiti con ricevute

| fatto | ricevuta |
|---|---|
| GDPR analysis row D6: "Data-inventory machinery — catalogo data-category/entity/campi" era GIA' previsto — la tassonomia per categoria e' nel programma ratificato | `ai-plans/analysis-gdpr-readiness.md:217` |
| GDPR RED spec 6: "inventory machinery → query elenca data categories per entity" | `analysis-gdpr-readiness.md:230` |
| CPRA Parte 2: SPI analysis GIA' mappata su inventory reale — tabella categoria→dove vive in Primebrick (credentials, comunicazioni private, geolocation, tax_code unico SPI protetto) | `analysis-cpra-readiness.md:84-94` |
| CPRA Fase 1.1: "Classificazione SPI nel data inventory privacy-core con flag dedicato" — gia' pianificata | `analysis-cpra-readiness.md` Parte 4 |
| security_anomaly entity: closed-vocabulary anomaly_type + severity + evidence jsonb + actor/ip/subject/service_code + detected_at — MA NESSUN LIFECYCLE: zero status/resolve/workflow, il record e' solo detection | `bedivere/src/domain/entities/security_anomaly_entity.ts:41-84` |
| il workflow eventi (preso in carico/N.A./risolto) era previsto nel seed conformity-center come pezzo FUTURO — greenfield, questa wave costruisce il primo consumer | `ai-plans/arch-conformity-center.md` |
| taxonomy anomaly chiusa-estendibile per aggiunta mai redesign — aggiungere un type e' lecito | DECISIONS 2026-12-23 anomaly taxonomy |

### Design detection tipata — la tassonomia a due livelli

**Livello 1 — tipi dato concreti (atomi di detection)**, vocabolario chiuso
estendibile. Ogni entry: type_id + segnali (pattern nome colonna + hint
pgType/jsType) + mappatura normativa + rilevanza oblio. v1 proposta (~18 tipi:
email_address, person_name, ipv4_address, ipv6_address, phone_number,
tax_identifier, government_id, birth_date, postal_address, geolocation_precise,
credentials, bank_account, private_communication_content, biometric_data,
health_data, special_category_arts9 (razza/religione/politica/sindacato/
orientamento), device_identifier, account_username).

**Livello 2 — mappatura normativa per tipo**: GDPR base (Art. 4.1 online
identifiers inclusi) / GDPR Art. 9 speciali / CPRA SPI §1798.140(ae) /
HIPAA 18 identificatori Safe Harbor / GLBA NPI / FERPA — ogni tipo porta le
sue categorie, l'anomalia le dichiara TUTTE (mai una sola: IPv4 e' insieme
online-identifier GDPR, identificatore #16 HIPAA, PI CPRA internet-activity).

### Lifecycle anomalia data-protection (NUOVO machinery — greenfield onesto)

stati: open → resolved_verified (sticky, verifica passata) /
resolved_unverified (l'utente ha forzato, tornera' al prossimo refresh) /
mai-firing per esonero dichiarato nel codice. Dedup per entity+column+type:
open non duplica; resolved_unverified riapre come NUOVA segnalazione al
refresh successivo (pressione intenzionale ratificata). La verifica al
resolve ri-sonda lo stato REALE della colonna nel meta vivo — protection
dichiarata o esonero valido, mai fiducia.

---

## Ledger — ERRATA TERZA + HAND-OFF CROSS-LANE 2027-01-01 notte

### Il fallimento (R8) — "il ciclo di vita non esiste" era FALSO

Ho dichiarato in chat che il ciclo di vita delle anomalie non esiste — errore
di perimetro censimento (R4 violata): ho letto l'entity su develop/machine
checkout senza censire le lane attive. Verita' misurata nella security-lane:
il conformity center e' in PIENA ESECUZIONE in queste ore con SLICE-A
GREEN 18/18 + prova browser chiusa 2027-01-01 ore 15:36. Verdetto utente:
"esiste e come!! cerca la lane e i plan in corso in questo momento".

### Cosa esiste OGGI nella security-lane — ricevute integrali

| fatto | ricevuta |
|---|---|
| conformity_event entity + migrazione firmata: stati chiusi preso_in_carico/non_applicabile/risolto, 4 actions lifecycle guardate (take_charge/mark_not_applicable/mark_resolved), unique parziale subject aliveOnly, assenza di riga = da-triage | `arch-conformity-center.md` (lane security) SLICE-A GREEN ledger |
| posture endpoint server-side: master 9 sezioni + strip criticita' + security detail (triage buckets/countdown hours_remaining/trend 30gg) | ibidem |
| FE 3 pagine: master grid 3x3 misurata nel DOM browser (412px x3), strip rossa 34 anomalie, sezione sicurezza con controlli verde-compresso/rosso-esposto, sezione documenti (assorbimento slice-1) | prova del 9 browser 15:36 |
| dashboard multi-pagina ratificata: /system/bedivere/conformity master + 9 pagine sezione dedicate, nav gruppo "Centro conformita'" | design TIC definitivo ratificato utente 2027-01-01, §1 |
| mappa tipo-anomalia → sezione DICHIARATIVA chiusa estendibile: "futuri tipi si registrano nella mappa nello stesso commit del rivelatore — mai orfani" | design §5 — IL CONTRATTO DI INTEGRAZIONE per i nostri tipi |
| sezione PRIVACY gia' progettata: controllo copertura-cifratura-colonne (posture plane) + piano eventi (MASS_EXPORT/DATA_BREACH routed) | design §4 PRIVACY |
| finding C4 machine-door: il vocabolario anomaly_type chiuso + zod intake = istanze a vocabolario vecchio poison-killano tipi nuovi — lotteria mesh dev finche' non integra develop | arch-conformity-center.md WAVE C4 finding |
| slice-A spec census: security_anomalies SENZA dedup_key — dedup intake per actor/ip/subject in finestra security_anomaly_dedup_minutes | slice-A RED ledger + C1 census |
| explorer security sheet ESISTE in drivex-lane: ExplorerSecuritySheet.svelte — stato scan/conviction per-oggetto + CTA risoluzione (cura rename mismatch, wave B in costruzione ORA) | `_lanes/drivex/primebrick-fe-v3/src/lib/components/explorer-page/ExplorerSecuritySheet.svelte` |

### HAND-OFF — cosa costruisce la compliance-lane e i 2 punti di integrazione

**Il nostro perimetro (wave B3+B4 rivista)**: catalogo data-inventory federato
in bedivere + detection TIPATA dei campi sensibili non protetti (vocabolario
18 tipi v1, mappatura normativa GDPR/CPRA-SPI/HIPAA/GLBA/FERPA per tipo) +
generazione anomalie tipate + loop risoluzione verificata + canale esonero
dichiarativo (via B ratificata) + orchestrazione oblio cross-store.

**PUNTO 1 — panel explorer (drivex-lane)**: la sheet sicurezza dell'explorer
porta oggi lo stato scan/conviction del singolo oggetto con CTA risoluzione.
La nostra classificazione privacy per-oggetto (retention, dati personali
coinvolti) e' il contenuto futuro della sezione compliance di quella sheet —
e il pattern CTA-risoluzione-verificata che la drivex sta costruendo per il
rename-cure e' la STESSA semantica del nostro loop: coordinare la forma, mai
due semantiche divergenti di "risolvi" nella stessa piattaforma.

**PUNTO 2 — dashboard conformita' multi-pagina (security-lane)**:
1. i nostri tipi anomalia data-protection si registrano in ANOMALY_TYPES +
   mappa sezione → PRIVACY E DATI PERSONALI **nello stesso commit del
   rivelatore** (dottrina loro: mai orfani) — edit additivi piccoli su file
   bedivere condivisi, territorio security-lane: la coordinazione avviene
   per iscritto QUI prima del primo commit;
2. il controllo posture "copertura-cifratura-colonne" gia' progettato nella
   sezione PRIVACY e' la superficie esatta che il nostro catalogo alimenta —
   la detection tipata e' la sua evoluzione profonda: il piano posture legge
   il catalogo, mai ricompone;
3. **evoluzione proposta del lifecycle conformity_event**: mark_resolved oggi
   si fida dell'operatore. Per i tipi data-protection la risoluzione deve
   essere VERIFICATA — il resolve ri-sonda lo stato reale della colonna nel
   meta vivo; verifica passata = risolto sticky; verifica fallita = marcato
   risolto ma la detection lo ri-spara come nuova segnalazione al refresh
   (ratifica utente 2027-01-01). Questa semantica e' machinery nuova sul
   workflow che la security-lane possiede — va concordata la forma
   (verification hook per tipo anomalia, mai eccezione hardcoded);
4. timing: i nostri tipi nuovi sono esposti alla stessa lotteria vocabolario
   del finding C4 finche' il vocabolario non si allinea in develop — la
   sequenza onesta: prima integrate del vocabolario base, poi rivelatori.
5. dedup compatibile per costruzione: actor=machine:<svc>, subject=
   `<schema>.<table>.<column>` — collassa nella finestra intake esistente.

---

## Ledger — RATIFICA tassonomia + DESIGN detection attiva (2027-01-01 notte, round 2)

### Ratifica utente tassonomia 18 tipi

Verbatim: "si scusa la valido assolutamente si ! ottimo lavoro !" — la tassonomia
v1 dei 18 tipi (incluso user_agent come proposto) e' RATIFICATA INTEGRALMENTE.

### La domanda utente sulla parte attiva

"non abbiamo parlato della parte attiva, quella che guarda al dato per capire
se e' un falso positivo e se ci siamo persi il campo perche' il suo name non
rientra nel vocabolario — per un guard sulla DAL nei write patch, con un check
una tantum a gruppi di dati (costoso, complesso, inefficiente, non assicuro
risultato), o hai altre idee in mente?"

### Census closure — detection attiva (censimento completo: si)

| # | domanda | verdetto misurato | ricevuta |
|---|---|---|---|
| 1 | esiste chokepoint unico del write-path? | SI — i metodi write del Repository (add/update/addMany/updateMany) convergono in un solo funnel payload | `primebrick-dal-v3/src/repository/repository.ts` (classe Repository) |
| 2 | esiste gia' intercettazione in-processo dei valori plaintext al write? | SI — FLE: "the split partitions the payload... sealing happens app-side BEFORE any SQL parameter exists"; "the repository write methods stay surgical hooks, never crypto implementers" | `primebrick-dal-v3/src/crypto/field-write-path.ts:1-30`, `partitionSecuredKeys` :46-60 |
| 3 | il bypass raw-SQL del funnel e' possibile? | NO per enforcement — raw SQL e' violazione check-standards bloccante nella piattaforma (precedente misurato: config-version.ts rifiutato al build UAT) | DECISIONS.md entry 2026-12-29 cross-lane config-version |
| 4 | il port pattern per wiring brick-specifico esiste? | SI — FieldKeyCustodyPort: la DAL espone la porta, il brick cabla l'implementazione | `primebrick-dal-v3/src/crypto/field-key-custody.ts` |
| 5 | emissione detection verso bedivere esiste? | SI — machine-door anomaly intake (C4 wave security) | arch-conformity-center.md WAVE C4 |

### DESIGN detection attiva — direzione proposta (da ratificare)

**Il write-path sensor vince, e non e' un guess: il punto di aggancio esiste
gia' costruito.** La detection attiva e' un secondo surgical hook nello stesso
punto dove FLE partiziona i payload — il valore plaintext e' gia' in-processo
per la scrittura stessa, il sensore non sposta ne' legge alcun dato in piu'.

Punti del design:
1. **sensore distribuito in-DAL**: ogni brick testa le PROPRIE scritture —
   zero scanner centrale (uno scanner centrale che legge plaintext cross-fleet
   sarebbe esso stesso la maggiore superficie PII della piattaforma: violazione
   di minimizzazione per costruzione);
2. **costo microscopico**: batteria regex solo su valori stringa plaintext di
   colonne non classificate — microsecondi contro il round-trip SQL della
   scrittura stessa; campionatura configurabile se mai servisse;
3. **copertura per enforcement, mai disciplina**: raw-SQL e' violazione
   check-standards — ogni scrittura della piattaforma passa per il funnel;
   dato pre-sensore non esiste in installazioni prodotto (il sensore nasce
   con la piattaforma); il dev si risemina (ratifica 2026-12-15);
4. **doppio uso**: (a) false-negative discovery — colonne il cui nome sfugge
   al vocabolario ma i cui valori matchano i pattern tipati; (b) verifica
   falsi positivi — colonne vocabulary-matched i cui valori NON matchano
   il tipo sospettato (evidence-grade sul sospetto: name-only vs
   content-confirmed);
5. **JSON walking**: i valori jsonb (i destinatari sender_log!) vengono
   percorsi ricorsivamente sulle foglie stringa;
6. **emissione**: aggregazione brick-local + segnali tipati al machine-door
   bedivere esistente — mai machinery di trasporto nuova;
7. **batch scan NON serve in v1**: la sua unica copertura residua (dato
   pre-sensore, canali bypass futuri) e' evanescente — e la dottrina coverage
   dichiarata (denominatore onesto, precedente VPAT) copre l'onesta'
   epistemica: il catalogo dichiara "sensed since <data>" per ogni store.

---

## Ledger — ERRATA QUARTA: detection attiva riscritta (2027-01-02, rebuke utente)

### Il fallimento (R8) — design sincrono morto, analisi pigra ledgered

Rebuke utente verbatim: "e' perfetto ma analisi pigra, come sempre, la tua!
implicazioni a livello performance! dato che non e' un GUARD ma una ANOMALY
DETECTION e cazzo da gli i nomi giusti — ma che cazzo di GUARD e' se non blocca
niente! NON DEVE ESSERE IMPATTANTE SULLA CATENA WRITE PATH! pertanto TOTALMENTE
ASYNC EVAL E RESPONSE A BEDIVERE per l'anomaly detection! non un motore di
pattern in DAL, no di sicuro!"

Tre errori miei, ledgered:
1. **naming sbagliato**: "guard" implica blocco — questa e' anomaly detection,
   non blocca NULLA. Il componente e' un RIVELATORE nella tassonomia di
   piattaforma (stessa famiglia dei rivelatori security-lane).
2. **analisi performance pigra**: "microsecondi, negligibile" era hand-waving.
   La fisica onesta del design sincrono (MORTO):
   - batteria regex per valore: 20-40 pattern x 0.5-5us = 20-200us per valore
     stringa tipico — ma il costo scala con la LUNGHEZZA del payload: corpi
     messaggio da KB rendono il costo millisecondi PER SCRITTURA;
   - il brick e' single-threaded (Bun event loop): lavoro CPU sincrono nel
     write-path non rallenta la scrittura — STALLA TUTTE le richieste
     concorrenti del brick per la sua durata;
   - regex su input controllato dall'esterno = superficie ReDoS nel path
     critico — backtracking catastrofico blocca il brick intero. Non
     performance: DISPONIBILITA'.
3. **polyglot cieco**: un sensore in-DAL andrebbe reimplementato in OGNI DAL
   di linguaggio (ts/py/rs/go/cs) — conformance-drift machinery, surface
   alerts, release guard. Il rivelatore async che legge PG direttamente e'
   implementato UNA volta e copre tutti i brick di qualunque linguaggio.

### DESIGN detection attiva DEFINITIVO — rivelatore async at-rest

Ratifica utente implicita nella direttiva: valutazione TOTALMENTE ASYNC,
risposta a bedivere come anomaly detection, zero coupling write-path,
zero machinery in DAL.

1. **rivelatore at-rest incrementale**: worker che scansiona colonne non
   protette in batch bounded — watermark incrementale (updated_at/keyset)
   per il nuovo scritto + sweep iniziale a bassa priorita' per il preesistente;
2. **zero impatto write-path per costruzione fisica**: nessun aggancio,
   nessuna porta, il DAL resta vergine — il rivelatore legge il database
   come qualsiasi consumer autorizzato, in processo separato;
3. **budget controllato**: righe per batch, batch per minuto, statement
   timeout — il costo PG/CPU e' una decisione operativa tunabile, mai una
   sorpresa nel path critico;
4. **zero value retention**: l'evidenza registrata e' tipo-match + locazione
   + count + timestamp — MAI il valore. Il rivelatore non conserva plaintext:
   ispeziona in memoria transiente, registra solo il verdetto tipato;
5. **contenimento blast-radius**: input patologico/ReDoS stallano al massimo
   il worker di scansione — il write-path della piattaforma non lo sa nemmeno;
6. **emissione**: security_anomaly machine-door bedivere esistente — il
   rivelatore e' un rivelatore nella tassonomia piattaforma, stesso contratto
   dei rivelatori security-lane (anomaly_type registrato nella mappa sezione
   nello stesso commit — dottrina conformity center);
7. **latenza dichiarata onesta**: detection in minuti/ore invece che istantanea
   — irrilevante per la classe igiene-compliance (non e' incident response);
   il catalogo dichiara la freschezza ultima scansione per store (denominatore
   onesto, dottrina VPAT);
8. **copertura polyglot una-tantum**: legge PG — copre brick di ogni
   linguaggio senza port, senza surface-alerts, senza release-guard.

---

## Ledger — ERRATA QUINTA: il batch muore, il canale a stream ESISTE GIA' (2027-01-02)

### Il fallimento (R8) — batch-scan morto, censimento pigro ledgered

Rebuke utente verbatim: "come ti ho detto i batch non servono a niente se cerchi
a campione, allora non cercare proprio!!! HO DETTO ASYNC E NON HAI VISTO CHE
SIAMO SU BUN". Due errori miei:
1. **il batch e' campionamento temporale** — vede solo le righe che passano
   sotto scansione, quando passano: scritture successive non viste fino al
   prossimo giro. Campionare nel tempo = non cercare affatto. Morto.
2. **non ho censito il canale che gia' esiste** — ho inventato uno scanner
   di database mentre la piattaforma GIA' emette ogni scrittura sul bus.

### Census closure — il canale stream (censimento completo: si)

| # | domanda | verdetto misurato | ricevuta |
|---|---|---|---|
| 1 | esiste emissione eventi per scrittura? | SI — "Every governed svc write emits ONE EntityEvent per affected row on events.<service>.<entity>.<uuid> — emission is by-construction" | `primebrick-dal-v3/src/entity/events.ts:1-9` |
| 2 | il payload porta i VALORI? | SI — single-row writes portano before/after/delta, "all three already computed by the repo write, zero extra queries" — after = la riga RETURNING completa (plaintext delle colonne non protette) | `primebrick-dal-v3/src/entity/events.ts:11-17` |
| 3 | il write-path attende l'emissione? | NO — publish fire-and-forget con .catch, la scrittura non attende mai | `primebrick-dal-v3/src/repository/repository.ts:984` |
| 4 | bulk ops? | thin events senza valori — il consumer ri-legge via svc.get (raro, bounded) | `primebrick-dal-v3/src/entity/events.ts:18-25` |
| 5 | machine-door bedivere per le anomalie esiste? | SI — anomaly-report nats-sub in bedivere | `bedivere/src/controllers/nats-sub/anomaly-report.ts` |

### DESIGN DEFINITIVO — rivelatore stream-fed, zero scritture nel write-path

1. **il rivelatore e' un SUBSCRIBER NATS puro** — consuma lo stream di eventi
   entity che la piattaforma emette gia' per costruzione (costo gia' pagato
   per altri consumer: job trigger). Zero hook, zero porte, zero DAL, zero
   write-path — nemmeno un byte aggiunto alla catena di scrittura;
2. **copertura completa, mai campione**: ogni singola scrittura governata
   emette — il rivelatore vede TUTTO in near-realtime (secondi), non esiste
   concetto di scansione ne' di finestra;
3. **la batteria pattern gira nel processo del rivelatore** — CPU regex fuori
   da ogni brick di prodotto per costruzione fisica; input patologico/ReDoS
   stallano al massimo il rivelatore, che e' il suo mestiere;
4. **polyglot gratis**: l'envelope EntityEvent e' standard a prescindere dal
   linguaggio del brick — UNA implementazione copre tutti i linguaggi;
5. **valori gia' sul bus per contratto**: il rivelatore non aggiunge alcuna
   esposizione — gli eventi after-image viaggiano gia' per i consumer esistenti;
6. **emissione**: findings tipati al machine-door bedivere esistente;
7. **residui onesti dichiarati**: (a) dato scritto prima della nascita del
   rivelatore — dev risemina, installazioni prodotto nascono col rivelatore;
   (b) entita' con events:false opt-out — il catalogo dichiara per entita'
   chi streamma e chi no (denominatore onesto): un'entita' non-streammante
   con colonne sospette e' essa stessa un gap di visibilita' da segnalare;
   (c) bulk thin-events: rilettura bounded delle sole righe bulk.

---

## Ledger — WAVE collaterale: chancellor name-residue cleanup (2027-01-04, ordine utente diretto)

### Ordine verbatim

"se lo chiami ancora una volta job handler ti distruggo! cercalo ovunque e correggilo"

### Census closure — residuo rename job-handler→chancellor (censimento completo: si, perimetro: src+docs di sdk/dal-v3/us-v3/workspace-scripts, lane checkouts compliance)

Contesto: il rename e' gia' campagna governata CHIUSA — piano
`job-handler-to-chancellor-rename.md`, spec battesimo
`primebrick-workspace/scripts/chancellor-baptism.test.mjs` (B1-B6: runtime,
schema, directory, census moduli). La spec NON copre il residuo testuale in
commenti/docs — questo ordine chiude quel debito.

Fatti di riferimento misurati:
- il servizio si registra `serviceName: "chancellor"` (`us-v3/chancellor/src/index.ts:70`);
- immagine docker reale `primebrick-chancellor:dev` (`primebrick-workspace/scripts/dev-stack.mjs:155-156`);
- `chancellor/src/modules/jobs/job.meta.ts` ESISTE (il path nelle docs e' solo da riprefixare);
- `system-triggers.ts` vive in `chancellor/src/services/system-triggers.ts`;
- i subject NATS sono gia' `jobs.schedule.chancellor.*` — il piano wire e' pulito, il residuo e' solo testuale.

### Classificazione delle 45 occorrenze (sdk 12, dal 2, us-v3 31)

RESTANO (riferimento storico legittimo — il rename e' il loro soggetto):
- spec della campagna stessa: chancellor-baptism/chancellor-s1/herald-s1/bev3-census-gap test.mjs;
- sdk docs-gen/service-docs.ts:4 ("the three HISTORICAL generate-page-docs scripts");
- sdk migration-degraded-drill.mdx evidenza storica :12/:159 (verifica del 2026-11-18 — fatto passato);
- test fixtures arbitrari lancelot translations-find "job-Handler.*" (dato di validazione pattern, mai il servizio).

SI CORREGGONO (residuo morto — il nome usato come se fosse VIVO):
- sdk: entity-events.ts:8 (LA dichiarazione architetturale canonica "ONLY sanctioned consumer"), job-contract.ts:16, job-schedule.ts:44, nats-client.ts:148, entity-events.mdx:10, partition-maintenance-job.test.ts:105 (mock error string);
- dal: entity-service.ts:1597, sequences.mdx:167;
- us-v3: chancellor/docs/dev-guide/index.mdx (titolo+`primebrick-job`+corpo), chancellor service-routes.ts:2/26 (title openapi), docs/ai/dev-server.md:18/51 + lancelot copia, docs/ai/README.md:38, conventions.mdx:211, job-failure-budget.mdx:3/10, overview.mdx:30/55 (tabella servizi + mermaid), make-docs SKILL.md:13, boilerplate/index.ts:117, herald+kay database-patch-apply.ts:1 (commento copiato), herald notification_rule_entity/arming/product-defaults, lancelot collaboration.mdx:100, internal-request-routes.ts:60/167, role.service.ts:318, marker-persister.ts:5, nimue pages.ts:8/nav-declaration.ts:33;
- openapi.json artifact: rigenerato o allineato dopo il fix della sorgente.

VEICOLO: micro-wave `feature/chancellor-name-residue` off develop nei tre repo — zero behavior, solo commenti/docs; il debito era della campagna rename chiusa, non della wave B3/B4.

---

## Ledger — TIC riavviata per ordine utente (2027-01-04): censimento CHIUSO delle 6 domande architetturali detection-attiva

### Ordine verbatim

"CHI FA QUESTO??? CHI FA IL PUB e CHI IL SUB!!! CHI DECIDE DI SMETTERE DI GUARDARE E QUANDO SMETTE!!!! SCALABILITA? TRAFFICO? IMPATTO SULLE BRICK CHE DORMONO!!!!!!!" + "FASE TIC, RICOMINICA!!"

### Census closure — fonti lette (censimento completo: si, perimetro: stream eventi entity, macchina trigger, tiering/waker, FLE write-path)

| fonte | fatto misurato |
|---|---|
| `primebrick-dal-v3/src/repository/repository.ts:984` | emissione evento fire-and-forget: `.catch` attaccato, la scrittura non attende mai il publish |
| `primebrick-v3-sdk/src/nats/entity-events.ts:1-25` | stream ENTITY_EVENTS durable JetStream, retention max_age+max_msgs_per_subject, discard-old FIFO — il publisher non puo' mai bloccare |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:10` | DOTTRINA: "the only sanctioned consumer — cross-service reactions are declared as job_triggers rows, never direct subscriptions in service code" (il doc porta ancora il nome era-rename — residuo in correzione nella wave parallela) |
| `primebrick-us-v3/chancellor/src/services/triggers-engine.ts:391-397` | consumo = DURABLE PULL consumer, uno per subject bound; le repliche chancellor condividono il durable name e si dividono le consegne come una queue group — scala orizzontalmente per costruzione |
| `triggers-engine.ts:370-373` | fan-out = risoluzione liveTriggers a delivery, isolata per trigger; un trigger in piu' = un filter-match in piu' per evento |
| `triggers-engine.ts:236-241` | suspension gate: trigger sospeso e' sordo — zero dispatch, gli eventi continuano per gli altri; l'interruttore operativo esiste gia' |
| `triggers-engine.ts:226-260` + `due-forwarder.ts:35-40` | il forward risolve la payload_map contro lo snapshot dell'evento; senza mappa il payload viaggia VERBATIM — il target riceve l'after-image coi valori |
| `primebrick-dal-v3/src/crypto/field-write-path.ts:6` | FATTO FISICO DECISIVO: "the split partitions the payload: secured columns NEVER enter the base" — una colonna protetta FLE non entra MAI nella riga base, quindi il suo valore non puo' comparire nel payload evento per costruzione |
| `ai-plans/arch-service-tiering.md:116-127` | tier ratificati: chancellor always-on (":121 se deve svegliare altri a orario, deve essere sveglio"); substrato PG/NATS/SeaweedFS always-on |
| `arch-service-tiering.md:29` (citando nats-client.mdx:174-191) | consumer durable dormiente si riaggancia al risveglio e riprende da dove la coda era — i messaggi persistono durante il sonno |
| `primebrick-us-v3/waker/src/index.ts:25-46` | waker: subject `system.wake.<token>` fire-and-forget, allowlist token→container hardcoded byte-level |
| censimento `events: false`/`events: null` in us-v3 | ZERO entita' con emissione spenta — tutte le entita' emettono, il traffico eventi esiste gia' oggi indipendente dalla detection |

### Le 6 risposte censite (sintesi — testo integrale in chat)

1. PUB = ogni brick nella propria write-path DAL, gia' oggi, costo gia' pagato — detection aggiunge ZERO emissioni.
2. SUB = chancellor, unico consumatore sanzionato per dottrina; la detection consuma ATTRAVERSO un trigger di sistema, mai subscription diretta.
3. SMETTERE = (a) la cura spegne il DATO per costruzione (FLE fuori dalla riga base); (b) l'esonero spegne la VALUTAZIONE (skip derivato dal catalogo); (c) il resto non smette mai perche' guardare non e' un processo — e' valutazione-alla-ricezione, costo zero a scritture zero; (d) l'interruttore operativo esiste: suspension del trigger.
4. SCALA = durable pull condiviso tra repliche + fan-out isolato per trigger; il costo cresce lineare con (eventi x trigger) come per TUTTA la macchina job.
5. TRAFFICO = gli eventi fluiscono gia'; incremento detection = +1 forward +1 dispatch per evento matchato, pochi KB cadauno; nessuna misura di volume reale censita (onesta') — si misura alla nascita.
6. DORMIENTI = publisher zero impatto; chancellor gia' always-on; bedivere = punto di coordinamento con security-lane (tier non censito nel loro piano) — la fisica JetStream permette entrambe le forme, latenza compliance-compatibile.

### Fallimento ledgered (R8)

Il design-stream presentato nel turno precedente era stato costruito SENZA questo censimento — l'utente ha correttamente imposto la ripartenza TIC. Le domande erano le domande del censimento: ora hanno ricevute.

---

## Ledger — BRAINSTORM scan-graduation (2027-01-04, domanda utente): la biforcazione formato/semantica + macchina a stati colonna

### Domanda utente verbatim (sintesi fedele)

"Perche' scansionare PER SEMPRE una colonna che non conterra' mai dato sensibile? Serve una regola/metadata gestito da bedivere che a un certo punto smette di scansionare la colonna, fino a non scansionare piu' l'intera entita'. Impatta la remediation: RISOLTO = verifica subito (FSE o opt-out); IGNORA = la REASON e' importante, traccia le scelte di cui l'utente e' responsabile. L'utente NON deve mai gestire il non-scansionare se non tramite opt-out specifico, eccezione non regola. Esempi: campo Name di un PRODOTTO (non persona) — dopo quanto smettiamo? Campo temp_foo con 'Michael Sogos' ma anche 'Foo'/'Vattelapesca' — come smettiamo visto che e' rumore?"

### L'insight tecnico decisivo (analisi, non ancora design ratificato)

Il vocabolario dei 18 tipi si spacca in DUE CLASSI con fisica diversa:

1. TIPI-FORMATO (email, ipv4/ipv6, phone, tax_identifier, iban, credenziali-pattern): il dato ha una FORMA riconoscibile. Il content-scan puo' CONFERMARE (valore matcha) e PULIRE statisticamente (mai match in N scritture). La statistica ha senso.
2. TIPI-SEMANTICI (person_name, postal_address in parte, health, art.9, private_communication_content): il dato NON ha forma. "Michael Sogos" e "Acme Widget" sono stringhe indistinguibili — non esiste regex del nome di persona. Per questi tipi il content-scan non puo' MAI provare ne' confutare: la statistica e' priva di significato, la detection resta vocabolario-su-nome-colonna, e l'unica risoluzione e' DICHIARATIVA (protezione o esonero/autore).

Conseguenza sui due esempi utente:
- products.name: tipo semantico — la statistica non puo' mai graduarlo; le vie oneste sono (a) precisione del vocabolario (bare `name` = segnale debole vs first_name/last_name/full_name = forte) e (b) esonero d'autore con motivazione — che e' esattamente il caso d'uso per cui la via-B esiste.
- temp_foo con 'Michael Sogos': irrilevabile-in-affidabile PER COSTRUZIONE come nome-persona; ma se contenesse una EMAIL o un IP quello e' tipo-formato e il content-scan lo vedrebbe — la copertura utile su colonne rumore esiste ed e' quella dei tipi-formato.

### Macchina a stati colonna proposta (bedivere-owned metadata — come chiesto dall'utente)

WATCHING (iniziale, scan pieno) -> CONFIRMED-SENSITIVE (hit formato) -> anomalia -> RESOLVED-PROTECTED (terminale fisico: FSE toglie il valore dallo stream, costo zero per sempre) | RESOLVED-EXEMPT (terminale dichiarativo: opt-out + motivazione, audit accountability) | TRUSTED-CLEAN (graduation statistica SOLO tipi-formato: decadimento frequenza con floor, mai zero — sampling stateless via hash uuid evento, isteresi: reset 1/1 a ogni hit).

Convergenza entita': il subject evento porta servizio+entita' (events.<svc>.<entity>.<uuid>) — la graduation dell'intera entita' puo' togliere il forward stesso (costo trasporto zero) quando TUTTE le colonne sono terminali. TRUE-ZERO solo per verita' dichiarata; il floor statistico resta non-zero per costruzione epistemica (non puoi provare un negativo campionando).

### Decisione genuina aperta per l'utente (brainstorm, non ancora posta formalmente)

Floor-per-sempre (costo residuo minuscolo, mai cieco) vs true-zero-graduation (costo zero, cecita' totale accettata come decisione business auditata). Precedente piattaforma affine: failure-budget chancellor — regola intrinseca uniforme, mai config admin (concorda col vincolo utente: mai regola business).

---

## Ledger — RATIFICA utente 2027-01-04: scan-engine e' territorio compliance-lane, macchina a stati corretta, floor+true-zero entrambe gestite

### Direttive verbatim utente (sintesi fedele con parole chiave)

1. "manca il resolved opt-out per distinguerlo dal RESOLVED-PROTECTED e RESOLVED-EXEMPT" — TRE stati terminali distinti.
2. "tu occupati della tua lane e fai un hand-off per la lane security a anomaly detection e per la lane file explorer per capire se rientra nella sheet panel" — hand-off da scrivere, scan-engine = territorio compliance-lane ("il motore di scan se vuoi chiamarlo cosi").
3. "tutta l'entita' viene scansionata per i campi che arrivano via nats/evento, non tutto tutto ogni volta, e bedivere tramite i suoi meta decide cosa scansionare e cosa no (da cui anche l'exempt by ignore)" — la decisione di scansione e' PER-COLONNA dal metadata bedivere, sull'intero payload evento che arriva.
4. "tutta l'entita' in un modo o nell'altro non e' piu' watching, determina la DISABILITAZIONE (soft delete?) del trigger, non la sua distruzione totale! spegniamo capisci?" — il trigger si SOSPENDE, mai si distrugge (il gate suspension esiste gia': chancellor triggers-engine.ts:236-241).
5. "meccanismi di stop sui TIPI FORMATO: capiamolo, ma l'idea e' giusta — metadato bedivere, stato macchina dedicato" — statistical graduation ratificata come direzione.
6. "meccanismo di stop sui TIPI SEMANTICI = author o SOC admin, ok" — solo dichiarativo, due attori.
7. "il meccanismo che cerca in tutte le colonne e deve ricadere in uno tra TIPI SEMANTICI e FORMATO e' da definire" — la pipeline di classificazione e' design work della spec-phase.
8. "floor o true zero: vorrei entrambe gestite nel modo corretto!" — NON una scelta esclusiva: entrambe, ognuna nel suo caso.

### Macchina a stati colonna CORRETTA (6 stati, bedivere-owned metadata)

Stati non-terminali:
- WATCHING — iniziale: ogni evento valutato, batteria format su tutti i valori stringa della colonna.
- SUSPECT-UNCONFIRMED — suspicion statica da vocabolario-nome (grado evidence debole, anomalia gia' aperta per i forti).
- CONFIRMED-SENSITIVE — hit formato nel contenuto (grado evidence forte).
- TRUSTED-CLEAN — graduation statistica SOLO tipi-formato: scan-rate decade a floor, isteresi reset a WATCHING/CONFIRMED al primo hit.

Stati terminali dichiarati (TRE, distinti per attore e natura):
- RESOLVED-PROTECTED — cura FSE: il valore sparisce fisicamente dallo stream (ricevuta fisica: field-write-path.ts:6 "secured columns NEVER enter the base").
- RESOLVED-OPT-OUT — dichiarazione AUTORE nel codice (via-B, motivazione obbligatoria, statica a tempo di scrittura).
- RESOLVED-EXEMPT — decisione ORGANIZZATIVA SOC-admin/operatore via IGNORA-con-motivo nel ciclo conformity (accountability auditata: chi, quando, perche').

### Scan-decision matrix (cosa bedivere scansiona per evento — direttiva 3)

Per ogni colonna dell'entita' nel payload evento, lo stato decide:
- protected: ASSENTE dallo stream per costruzione — niente da scansionare, costo zero fisico.
- opt-out/exempt: skip deterministico — mai scansionata (exempt-by-ignora entra qui come da direttiva).
- watching/suspect/confirmed: scan pieno (ogni evento).
- trusted-clean: scan campionato a floor (hash uuid evento, stateless).
La batteria format corre su TUTTE le colonne stringa non-terminali indipendentemente dal nome — la discovery di format-type in colonne innocue e' la funzione anti-sprawl. Il layer semantico NON scansiona mai contenuto: la sua verita' e' il vocabolario statico sul nome colonna (catalogo).

### Floor + true-zero: la gestione corretta di entrambe (direttiva 8)

- TRUE-ZERO = sospensione trigger (soft, mai distruzione): SOLO quando TUTTE le colonne dell'entita' sono in stato terminale dichiarato (protected/opt-out/exempt). La cecita' e' una decisione FIRMATA (autore o admin), mai un incidente statistico.
- FLOOR = statistical trust: finche' anche UNA sola colonna e' trusted-clean, il trigger resta vivo e gli eventi fluiscono — il floor ha bisogno del flusso per esistere. Costo residuo minuscolo, mai ciechi.
- Entita' interamente trusted-clean: il trigger NON si spegne mai — il costo floor per sempre e' il prezzo onesto del mai-dichiarato. Chi vuole zero-cost DEVE dichiarare: questa e' la pressione corretta del sistema.
- REVIVAL (il perche' dello spegnere-soft): catalog refresh rileva shape-change dell'entita' (colonna nuova, esonero rimosso, protezione rimossa) -> colonne tornano watching -> trigger riabilitato. La sospensione morbida e' esattamente cio' che rende il rientro automatico possibile.

### Hand-off da scrivere (direttiva 2)

- security-lane: tassonomia a tre risoluzioni + evidence-grade + richiesta reason-mandatory su IGNORA per tipi data-protection + proposta verification-hook (gia' in entry precedente).
- drivex-lane: domanda — la postura privacy per-oggetto rientra nella sheet panel in costruzione? Semantica UNICA watching/resolved/exempt quando la detection file-content arrivera'.

### Hand-off CONSEGNATO (2027-01-04)

Branch feature/compliance-scan-handoff, commit aeee9272, merge develop 0f510484 (pushato, copia di servizio _platform/workspace-develop aggiornata — verificato grep count 1). Due entry: security-lane (tre risoluzioni distinte + evidence-grade + domanda reason-mandatory IGNORA) e drivex-lane (domanda sheet-fit postura privacy per-oggetto). Nota di percorso: branch name crosslane/* BLOCCATO dal vocabolario chiuso githooks (feature/release/hotfix soltanto) — i precedenti crosslane/* in storia sono pre-hardening; la forma governata oggi e' feature/compliance-*-handoff. Prima della spec-phase si esegue la spazzata naming job-handler residuo (censita, 45 occorrenze 3 repo — vedi ledger precedente).

---

## Ledger — TIC SCAN-ENGINE: census closure + design synthesis (2027-01-04, ordine "vai avanti, FASE TIC")

### Census closure — fonti lette questa sessione (censimento completo: si, perimetro: payload evento, porta anomalie, macchina trigger, meta servito, bedivere esistente)

| fonte | fatto misurato |
|---|---|
| `primebrick-dal-v3/src/entity/events.ts:1-30` | payload density by path: single-row writes portano before/after/delta COMPLETI (after = RETURNING, zero query extra); bulk ops (addMany/updateMany/...) emettono THIN events — before/after/delta null per contratto, ma ogni uuid ha il suo evento e `entities.batch` correla il gruppo. "Consumers that need state re-read via svc.get" |
| `bedivere/src/controllers/nats-sub/anomaly-report.ts:1-90` | la porta macchina esiste: zod-validated, ANOMALY_TYPES vocabolario chiuso zod-enum (estensione = union member in codice + redeploy), evidence = "queryable references + dimensional non-PII snapshot — never user data copies, never filter values", dedup key (anomaly_type, ip, actor, subject) in finestra cooldown default 60min da config security_anomaly_dedup_minutes |
| `chancellor/src/controllers/nats-sub/system-trigger-request.ts:1-50` | porta governata `jobs.ctl.triggers.materialize` (callNats req/reply): un servizio materializza SOLO job nella propria namespace `<svc>.`; il target fuori namespace deve essere callable dichiarato reale (census.callables). Esistono i verbi cascata retract/rearm |
| `chancellor/src/services/system-triggers.ts:1-60,113-220` | reconcile materialize: row absent → insert; row SOFT-DELETED → SKIP MAI resurrect (la disabilitazione utente e' protezione); code-owned fields (event_subject/target_subject/run_as/payload_map/filter) drift-update delta-only; user-owned (schedule_spec/name) mai toccati. retractSystemJobs/rearmSystemJobs lifecyclano per chiave nella namespace del caller; esiste suspension-restore.ts per il restore su contract-change |
| `primebrick-dal-v3/src/meta/column-constraints.ts:201-211,823-830` | il meta servito porta per colonna i fatti @FieldSecured: `secured:true, hot, personal_data` — e l'authoring manuale di questi fatti e' RIFIUTATO dall'enforcement ("derive from declarations, never from authored meta"): la verita' colonna e' macchina-leggibile da ogni brick, fonte esatta del catalogo federato |
| `bedivere/src/modules/security/anomaly-section-map.ts:1-60` | la mappa instradamento esiste: sezione PRIVACY riservata, pattern righe-riservate per rivelatori futuri, LIVING_SECTIONS flip dichiarativo, fallback mai-nascondere-il-rosso (tipi verso sezioni non vive restano in security) |
| `bedivere/src/modules/` ls | moduli esistenti: compliance (artifacts+custodia), security (anomalie/conformity/rate-limit), config-entries, shared — il motore scan nasce come modulo NUOVO senza collisioni |
| `sdk/src/http/service-routes.ts:94-205` | la superficie meta entita' e' servita per brick (meta/list/export/get CRUD pattern) — il catalogo federato si costruisce leggendo il meta dei servizi vivi |

### FATTI DI DESIGN CHE NE DERIVANO

1. Il trigger-scan NON e' unico wildcard: e' UNA FAMIGLIA per-entita' — chiavi `bedivere.scan.<svc>.<entity>` nella namespace bedivere (l'unica lifeciclabile da bedivere per enforcement), binding event_subject `events.<svc>.<entity>.>`, target = callable dichiarato di bedivere stesso. La graduation entita' = retractSystemJobs (soft, mai distruzione — la dottrina reconcile SKIP-on-soft-deleted PROTEGGE la disabilitazione: il reconcile non resuscita, esattamente lo "spegniamo" ratificato); il revival = rearmSystemJobs quando il catalogo rileva shape-change.
2. La verita' colonna (protected/personal_data/opt-out) NON si ricompone mai: si legge dal meta servito dei brick — stessa catena enforced delle dichiarazioni. L'opt-out via-B entrera' in questa catena come nuovo fatto dichiarativo servito (lavoro dal-v3 della wave).
3. L'emissione anomalie del motore scan NON passa per la porta NATS: il motore vive DENTRO bedivere — scrive via SecurityAnomaliesService direttamente (la porta bedivere.anomaly.report serve i rivelatori ESTERNI nei brick). Dedup per costruzione: subject = `<entity>.<column>`, tipo = il tipo-dato specifico.
4. Il gap bulk e' reale e va deciso lo scope (vedi sotto).

### LA PIPELINE DI CLASSIFICAZIONE — il meccanismo "da definire" ora definito (design, pre-spec)

Tre layer in cascata per ogni colonna di ogni entita':

LAYER 1 — DICHIARATO (verita' macchina, mai euristica): secured/personal_data/opt-out dal meta servito. Se protetta → terminale, mai scansionata (fisicamente assente dallo stream). Se opt-out → skip eterno auditato.

LAYER 2 — STATICO-VOCABOLARIO (nome colonna + pg_type): ogni tipo dei 18 porta name-pattern con tier di forza (forte: first_name/tax_code/email_address; debole: name/address/note nudi) + hint pg_type (inet ⇒ ip quasi-certamente). Producono SUSPECT-UNCONFIRMED tipato. Per i TIPI-SEMANTICI questo e' il MASSIMO grado di evidenza possibile — l'anomalia spara su questa base sola (il contenuto non potra' mai confermare un nome-persona). Per i tipi-formato il sospetto attende il layer 3.

LAYER 3 — CONTENUTO (scan engine, solo tipi-formato): batteria regex sui valori stringa dell'after-image (JSON ricorsivo sulle foglie). Hit → CONFIRMED-SENSITIVE tipato (evidence forte). Clean-streak → alimenta la graduation TRUSTED-CLEAN.

Regola di composizione: ogni verdetto porta UN tipo specifico o nessuno — mai "campo sensibile" generico; una colonna puo' ospitare piu' anomalie di tipo diverso (dedup per entita'+colonna+tipo). Precedenza evidence: content-confirmed > vocab-strong > vocab-weak.

Scan-decision runtime per evento: stato colonna dal metadata bedivere (cache in-memory refreshata al catalog-refresh) → terminali skip, watching scan pieno, trusted-clean campionato hash(uuid) mod rate. La batteria gira su TUTTE le colonne stringa non-terminali indipendentemente dal nome — la discovery anti-sprawl.

### PUNTO APERTO DI SCOPE (da reportare all'utente con raccomandazione)

Gli eventi BULK sono thin (nessun valore). Coprirli richiede re-read cross-service coalesciato per batch (entities.batch correlation) — costo di integrazione: bedivere dovrebbe leggere entita' altrui via svc.get (RBAC machine-to-machine, volumi). Raccomandazione: v1 copre single-write + dichiara il gap nel catalogo (denominatore onesto, dottrina VPAT), re-read machinery in wave dedicata misurata. Import massivi = il vettore realistico di flood dati sensibili — il gap non e' cosmetico.

### Prossimo passo

Spec RED eseguibile della wave scan-engine (risultato END-USER: l'anomalia tipata appare nella dashboard; la colonna graduata smette di costare; il trigger si spegne soft) — poi implementazione per milestone.

---

## Ledger — RATIFICA scope bulk (2027-01-04, verbatim utente: "le bulk non sono sotto check del contenuto !")

**Verdetto**: le scritture bulk (addMany/updateMany/deleteMany family — gli eventi thin) NON sono coperte dal content-scan. Non e' un gap temporaneo: e' il perimetro ratificato. Conseguenza vincolante di onesta': il catalogo dichiara il perimetro di copertura per costruzione — "il content-scan copre le scritture single-row; le scritture bulk non sono sotto controllo contenuto" — la legge del denominatore applicata alla detection stessa. Il re-read machinery non si costruisce, la domanda e' chiusa, mai riaprire (R5).

## WAVE SCAN-ENGINE — struttura milestone (design consolidato pre-spec, 2027-01-04)

### Anatomia deliverable

- **Vocabolario** (`bedivere/src/modules/data-protection/vocabulary.ts`): i 18 tipi dichiarativi — per tipo: name-patterns tier strong/weak, batteria regex formato (solo tipi-formato), hint pg_type, mappatura normativa (GDPR/CPRA/HIPAA/GLBA/FERPA), peso severita'. Vocabolario chiuso, estensione per aggiunta.
- **Entita' bedivere nuove** (dominio compliance-lane): `data_inventory_column` (proiezione federata colonne: service/entity/column/pg_type/fatti-dichiarati/classificazione — rigenerata mai mantenuta) + `data_protection_scan_state` (macchina a stati per colonna: state enum 7 valori, writes_seen/hits/consecutive_clean/scan_rate, last_hit_at, exemption actor+reason+timestamp). Auditable per dottrina.
- **Modulo** `bedivere/src/modules/data-protection/`: scan-engine.service.ts (valutazione evento), catalog.service.ts (federazione meta dai servizi vivi), scan-state.service.ts (macchina a stati + graduation), trigger-lifecycle.service.ts (famiglia bedivere.scan.<svc>.<entity> — materialize/retract/rearm).
- **Anomaly type**: UN tipo `UNPROTECTED_PII_FIELD` — il tipo-dato specifico viaggia in evidence tipato (mai esplosione enum a 18 membri); subject dedup = `<entity>.<column>`; severita' istanza dal peso del tipo. Registrazione in ANOMALY_SECTION_MAP → privacy nello stesso commit del rivelatore (dottrina mai-orfani onorata).
- **dal-v3**: dichiarazione opt-out via-B nella catena meta (stessa enforcement di secured/personal_data — deriva da dichiarazione, mai authored) — la controparte tecnica che alimenta RESOLVED-OPT-OUT.
- **Graduation**: costanti in codice con rationale (MAI config admin — ratificato): scan pieno le prime N scritture, decadimento a meta' ogni K consecutive-clean, floor 1/128, isteresi reset a 1/1 al primo hit. Sampling stateless hash(uuid) mod rate.

### Milestone (ordine di costruzione, spec per milestone non big-bang)

- **M-DP.1 — vocabolario + batteria + pipeline di classificazione pura**: funzioni pure classificazione (layer1/2/3 composition), spec unitaria su fixture colonne. Zero flotta.
- **M-DP.2 — opt-out via-B in dal-v3**: la contro-dichiarazione d'autore con motivazione obbligatoria, servita nel meta, enforcement anti-authoring. Spec: meta servito la porta, authored-meta rifiutato.
- **M-DP.3 — catalogo federato in bedivere**: entita' proiezione + federazione meta servizi vivi + refresh. Spec: il catalogo vede le colonne della flotta vera, dichiara il perimetro bulk-onesto.
- **M-DP.4 — motore di scan end-to-end**: trigger family + callable + evaluation + scan-state + emissione anomalia. Spec end-user: scrittura di dato sensibile via API reale → anomalia tipata in security_anomalies; scrittura di dato pulito → niente; graduation dopo striscia pulita.
- **M-DP.5 — lifecycle entita' (retract/rearm)**: convergenza entita' → trigger spento soft; shape-change → revival. Spec: entita' interamente risolta smette di inoltrare (verifica su job_triggers), colonna nuova riaccende.
- **M-DP.6 — integrazione dashboard**: registrazione tipo in ANOMALY_TYPES + mappa sezione privacy + coordinamento verification-hook con security-lane (territorio loro — la forma si concorda quando misuriamo il loro hook point).

### Debito pendente della lane (visibile, in coda)

Spazzata naming job-handler residuo (45 occorrenze censite, 3 repo) — esecuzione meccanica prima del finish della wave. Gating: nessuna dipendenza tecnica, ma chiusura dovuta.

---

## Ledger — M-DP.1 CHIUSO (2027-01-04): vocabolario + classificazione + graduation — spec 29/29 GREEN

### Fondazione logistica (preliminare, risolta)

Il checkout lane us-v3 era detached-head residuo puro (contenuto integralmente in develop, verificato `git merge-base --is-ancestor`) con artefatti di estrazione doc stale dell'era P11 — stash di assicurazione `p11-era-stale-extraction-artifacts-insurance` (rigenerabili per costruzione, zero perdita). Branch wave `feature/privacy-scan-engine` creato al tip esatto di develop (`cacce33`), zero commit indietro. Topologia lane chiarita: in us-v3 la lane lavora per branch-per-wave mergiati in develop, non lane-branch unico.

### Deliverable (branch feature/privacy-scan-engine, pushato)

- `bedivere/src/modules/data-protection/vocabulary.ts` (568 righe) — i 19 tipi ratificati come artefatto dichiarativo auto-testante: per tipo class (format/semantic), severity_weight 1-5, name_patterns strong/weak con matching snake-token-subsequence (`email` matcha `user_email`, MAI `username` perche' e' un token unico), pg_type_hints fisici (inet/macaddr), format_patterns con esempi conformance embedded positivi/negativi, mappatura normativa accurata (HIPAA safe-harbor numerata correttamente: email #6, IP #15, CF/SSN #7, nomi #1, device #13...), oblivion_relevant. classifyColumnStatic: precedenza dichiarato > vocab-strong > pg-hint > vocab-weak; specificita' = lunghezza pattern in token, pareggio → severita'. scanStringValue: batteria formato sola (le semantiche non scansionano MAI contenuto — onesta' strutturale enforced: format_patterns vuoto per class semantic). walkStringLeaves ricorsivo jsonb.
- `bedivere/src/modules/data-protection/scan-state-machine.ts` (106 righe) — graduation fisica: CLEAN_SCANS_PER_LEVEL=64, rate=2^level cap SCAN_RATE_FLOOR=128, isteresi reset-1/1 al primo hit, confirmed_sensitive resta a rate 1 per sempre finche' irrisolto (ratificato: "il prezzo della verita'"), terminali assorbenti, shouldScan stateless FNV-1a hash(uuid) mod rate.
- `bedivere/src/__tests__/data-protection-classification.test.ts` (313 righe, 29 test) — spec RED-first eseguita rossa (moduli assenti) poi verde: invarianti strutturali vocabolario, classificazione statica (products.name doctrine: bare name mai firing-grade), anti-sprawl discovery, multi-hit, camminamento jsonb, fisica graduation, campionamento deterministico.

### Verifica

- spec 29/29 GREEN, 337 expect, eseguita in sessione (bun test in lane, host — file puri zero deps esterne)
- typecheck brick: 0 errori nei file data-protection; 1 errore preesistente in auth-ports-adapter.ts (passkey_policy) = artefatto noto dist-sdk-stale in lane (classe documentata DECISIONS.md 2026-12-31: i dist delle lib nei checkout lane sono stale vs develop, la chain container/CI rebuilda in ordine e non li vede) — FUORI scope wave, non toccato
- curiosita' di processo onesta: il bcrypt di esempio iniziale era lungo 52 caratteri invece dei 53 esatti — il regex corretto ha smascherato l'esempio sbagliato, non viceversa; la self-testing vocabulary ha funzionato al primo uso (fix dell'esempio, mai del pattern)

### Prossimo: M-DP.2 — opt-out via-B in dal-v3

La contro-dichiarazione d'autore (motivazione obbligatoria) nella catena meta con enforcement anti-authoring — il pezzo che rende possibile lo stato terminale resolved-optout e la cura del caso products.name per ragioni sociali. Legge della wave: spec RED prima, sempre.

---

## Ledger — M-DP.2 census (2027-01-04): catena FLE misurata, design opt-out disegnato su ricevute

### Census-closure M-DP.2 — fonti lette con ricevute

- `primebrick-dal-v3/src/meta/entity-decorators.ts:1060-1077` — `@FieldSecured({hot,personal_data})`: il decoratore scrive `col.fieldSecured/securedHot/personalData` sulla registration colonna via `touchColumn`; personal_data esiste SOLO dentro FieldSecured (unico scrittore :1075) — drags the row into erasure chain (piece 9)
- `primebrick-dal-v3/src/meta/entity-decorators.ts:1516-1524` — shape della registration columns: fieldSecured/securedHot/personalData/ownershipEdge come chiavi opzionali
- `primebrick-dal-v3/src/meta/entity-decorators.ts:1783` — il merge deriva `entry.personalData` dalla registration; :1790 la derivazione intercetta le contraddizioni (cold+unique = boot error) — il punto dove vivono i gate costruttivi
- `primebrick-dal-v3/src/meta/column-constraints.ts:823-830` — enforcement anti-authoring: `secured/hot/personal_data/ownership_edge` scritti a mano nel meta = boot error "derive from the declarations, never from authored meta"; NON golden-covered (verificato: zero hit in workspace fabric-spec/golden) ma la dottrina byte-preservation resta — il gate opt-out sara' ADDITIVO, mai mutazione del messaggio esistente
- `primebrick-dal-v3/test/field-secured-meta.test.ts:1-180` — convenzioni spec: vitest (`pnpm test` = check:standards && vitest run, vitest.config.ts oxc legacy decorators), entita' fixture a module scope, negative-case entities DENTRO il blocco it (un decoratore che lancia romperebbe l'import del file), withColumnConstraints(baseMeta, Entity) produce il servito, i fatti FLE serviti si leggono via cast Record perche' MetaColumn in core non li dichiara (precedente verificato compliant: il meta e' wire format, i fatti derivati cavalcano come chiavi extra — nessun tipo core da estendere)
- checkout lane dal-v3 era su `develop` diretto, 5 commit indietro — MAI editare su develop: branch wave creato da origin/develop tip

### Design M-DP.2 — l'esonero d'autore (opt-out via-B), ogni punto ancorato a una ricevuta

1. **`@PrivacyOptOut({ reason })`** — nuovo decoratore colonna in entity-decorators.ts, stessa macchina di touchColumn di FieldSecured. Nome scelto perche' il vocabolario copre piu' del dato personale stretto (credenziali, user_agent) — la dichiarazione e' "questa colonna non porta dato privacy-sensibile di alcun tipo", non solo "non e' dato personale GDPR".
2. **Reason obbligatoria validata a tempo di decoratore** (import-time, il momento piu' precoce fisicamente possibile): non-vuota dopo trim, minimo 10 caratteri — il motivo e' il record di conformita' (ratifica utente 2027-01-04: "la REASON e' importante"), un motivo spazzatura e' peggio di nessuno.
3. **Contraddizione costruttiva**: `@PrivacyOptOut` + `@FieldSecured` sulla stessa colonna = boot error alla derivazione (stessa sede del gate cold+unique, :1790) — una colonna non puo' essere contemporaneamente "sensibile da proteggere" e "non sensibile". Il caso personal_data e' assorbito perche' il marker vive solo dentro FieldSecured (:1075).
4. **Fatto servito**: `privacy_opt_out: { reason }` come chiave extra sul MetaColumn servito — stesso pattern dell'iniezione secured/hot (column-constraints.ts zona iniezione phys derivati), snake_case per data-model-conventions, oggetto perche' la reason e' dato non flag.
5. **Anti-authoring additivo**: gate NUOVO sibling a fianco di quello secured — hand-authoring di `privacy_opt_out` nel meta = boot error con messaggio proprio. Mai mutare il messaggio esistente (byte-preservation cross-linguaggio).
6. **Conformita' polyglot**: il decoratore e' vocabolario authoring nuovo — la pressione di allineamento py/rs/go/cs passa per il machinery surface-alerts quando l'estrazione gira; nessuna deriva golden oggi perche' nessuna entita' census lo dichiara (fatto additivo opt-in: appare nel servito solo se dichiarato).
7. **Scope onesto**: nessuna interazione con la erasure chain (piece 9) — l'opt-out risponde al sospetto della MACCHINA (scan engine), la catena oblio risponde alla dichiarazione personal_data dell'autore: due assi ortogonali, mai mescolati.

censimento completo: si

---

## Ledger — M-DP.2 CHIUSO (2027-01-04): @PrivacyOptOut in dal-v3 — spec 10/10 GREEN

### Deliverable (primebrick-dal-v3, branch feature/privacy-scan-engine, pushato)

- `src/meta/entity-decorators.ts` — `@PrivacyOptOut({ reason })`: registration colonna `privacyOptOut` (tipo :249-258), decoratore con validazione reason a tempo di decorazione — import-time, il momento fisico piu' precoce (trim, min 10 caratteri: il motivo E' il record di conformita', spazzatura e' peggio di nessuno); gate contraddizione alla derivazione: `@PrivacyOptOut + @FieldSecured` stessa colonna = boot error ("cannot be declared privacy-insensitive and protection-worthy at once"), stessa sede del gate cold+unique; il caso personal_data assorbito perche' il marker vive solo dentro FieldSecured.
- `src/meta/column-constraints.ts` — iniezione servita `privacy_opt_out: { reason }` (oggetto: la reason e' dato, mai flag nudo) accanto ai fatti FLE; gate anti-authoring ADDITIVO sibling — il messaggio del gate secured esistente byte-preservato, zero mutazione.
- `src/meta/entity-meta.ts` + `src/index.ts` — catena re-export (scoperta di percorso: il barrel pubblico pesca da entity-meta.js, NON da entity-decorators.js — il primo giro RED post-implementazione era il simbolo che non attraversava la catena, non la logica).
- `test/privacy-optout-meta.test.ts` (163 righe, 10 test) — RED-first confermato (simbolo assente), poi GREEN 10/10 in sessione: registration, reason validation (mancante/vuota/corta), contraddizione FLE, servito derivato, anti-authoring, non-interferenza su colonne plain.

### Verifica

- spec 10/10 GREEN eseguita in sessione (vitest — il runner dal, diverso da bun test di us-v3)
- regressione zero-delta PROVATA per stash flip-flop: i 9 rossi `@SequenceField` in test/column-constraints.test.ts esistono IDENTICI sul tip pulito di develop — debito preesistente develop, radice ambientale misurata: `Bun.CryptoHasher` (entity-decorators.ts:915) eseguito sotto node/vitest. NOTA PER LA PIATTAFORMA: develop di dal-v3 e' rossa per chiunque corra vitest su quel file — la frattura runtime (libreria Bun-only vs test node) e' territorio del proprietario dal, fuori scope wave, segnalata qui per visibilita'.
- typecheck `tsc --noEmit` pulito

### Stato wave scan-engine

M-DP.1 ✅ (vocabolario/classificazione/graduation in bedivere) — M-DP.2 ✅ (opt-out via-B in dal) — prossimo M-DP.3: catalogo federato in bedivere che legge i meta serviti della flotta e compone la scan-decision per colonna (e' il consumatore vero dei fatti `secured`/`personal_data`/`privacy_opt_out` — la prova del 9 sulla flotta viva comincia li').

