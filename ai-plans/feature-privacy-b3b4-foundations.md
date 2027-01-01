# B3+B4 Foundations — data inventory queryable + erasure orchestration cross-store

> Lane: compliance. Programma madre: `analysis-privacy-compliance-us-regulations.md` Parte K.
> Direzione ratificata 2027-01-01: le normative si garantiscono TUTTE dalle fondamenta —
> questo piano costruisce le due fondamenta mancanti di B5 (DSR machinery core).

## Status: 🟠 TIC — census in chiusura, design in costruzione — Plan date: 2027-01-01 sera

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC: census-closure con ricevute — stato reale marcatura/oblio/meta-wire | 🔄 in corso | 2027-01-01 | questo file |
| 2 | Design wave: architettura catalogo B3 + orchestrazione B4 — domande vere se emergono | ⏳ | — | dopo census-closure |
| 3 | Spec RED definitiva end-user (catalogo queryabile + oblio cross-store) | ⏳ | — | prima di qualsiasi implementazione |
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

## Parte 2 — Design wave (in costruzione — si completa nella prossima sessione TIC)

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
