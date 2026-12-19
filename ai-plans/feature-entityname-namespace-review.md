# feature-entityname-namespace-review — entityName: slug o namespace? (evidence census + decisione futura)

> Nato 2026-12-15 dalla sessione website zero-gen: l'utente ha messo in dubbio il pattern `EntityRouteDecl.entityName` + `service: new XxxService()` mostrato nella code preview. Sessione di design dedicata a venire. **REMINDER BINDING per quella sessione: dopo la decisione architetturale, tornare alla lane website e aggiornare la code preview zero-gen (`primebrick-v3-website/src/components/preview/zero-gen-proof.astro`) + spec — il dev-written loop mostrato deve restare fedele alla realtà.**
>
> Stato: ANALISI APERTA — zero implementazione. Ripresa: *"riprendi feature-entityname-namespace-review"*.

## Ipotesi utente da validare/confutare (mai assumere per dare ragione)

"entityName è fuorviante e non è nemmeno vero: è uno slug per navs/pages/api endpoints, non rappresenta qualcosa che a livello business/rbac/dal ha valore. Se così, dovrebbe chiamarsi entitySlug o simile."

## Census empirico COMPLETO degli usi di entityName (doc:line — 2026-12-15)

| uso | evidence | valore |
|---|---|---|
| API path `/api/v1/entities/${entityName}` | `sdk/src/http/entity-router.ts:654` | routing slug ✓ |
| nav routes + label_key derivate | `sdk/src/http/derive-entity-nav.ts:201,226,236` | nav slug ✓ |
| **RBAC permission auto-derivata `${entityName}.duplicate.bulk`** | `entity-router.ts:523` | **RBAC namespace — NON solo slug** |
| **entity_op custom op namespace `entity_op "${entityName}.${op}"`** | `service-routes.ts:204-206,250,258` | **business op namespace** |
| builtin collision protection | `service-routes.ts:145-149` | ownership registry |
| service.register endpoints.entities → /modules ownership → FE api base resolution | `service-routes.ts` type ServiceRoutesHandler comment (~:64-70) | **entity→service ownership document** |
| OpenAPI default label (`spec.label` default = entityName) | `service-routes.ts:55` | docs cosmetics |

## Scoperta chiave che complica l'ipotesi: tableName ≠ entityName

`derive-entity-nav.ts:169` legge `service.tableName` — il NAV machinery NON usa entityName per il nome tabella: lo legge dal service. Conseguenza: **esistono già due canali separati** — entityName (namespace piattaforma) e tableName (nome business/tabella reale, vive dentro la entity class via `@Entity("customer")` e dentro il service). La separazione concettuale esiste già de facto: entityName NON è il nome dell'entità business — è la chiave di namespace piattaforma (routing+nav+permissions+ops+ownership). Il nome è fuorviante perché dice "entity" ma il valore è "platform namespace key".

## Verdetto evidence-based sull'ipotesi utente

**Parzialmente confutata**: entityName NON è solo slug — porta valore RBAC (`<entity>.duplicate.bulk` derivato), business-op (namespace `entity_op`), ownership (service.register). **Ma parzialmente confermata**: NON è il nome dell'entità business (quello è tableName/`@Entity`), quindi il NOME della prop mente sul confine d'uso. Nomi candidati da valutare in sessione: `entityKey`, `entitySlug`, `namespace` — la scelta deve riflettere che è namespace-root per permissions/ops/ownership, non solo slug di routing.

## Domande aperte per la sessione di design

1. Rename sì/no e verso cosa — valutare blast radius: la prop è scritta in OGNI microservizio (`crm/entities-route.ts` ×N decl, boilerplate) e consumata in sdk router/nav/register/openapi. Migration cost onesto.
2. Derivazione `entityName` da `@Entity` decorator: la decl oggi non referenzia mai la classe entity (`EntityRouteDecl` non ha chiave `entity`) — la derivazione è impossibile per mancanza del binding, non per limiti tecnici. Aggiungere il binding classe e derivare? O tenere namespace disaccoppiato dalla tabella per design (un servizio può esporre due viste della stessa entità? verificare use case reali).
3. `service: new XxxService()` — per service senza-deps il dev scrive boilerplate di costruzione senza informazione; per service con-deps (es. dict resolver) l'istanza dev-created è necessaria. Opzioni: accettare classi oltre a istanze (auto-new per il caso zero-deps), registry convenzionale, o status quo esplicito. Verificare anche: la stessa istanza è referenziata da custom ops/NATS handlers — il facade non può possederla.
4. Se (2)+(3) si chiudono verso derivazione, il decl si riduce a `{ entity: CustomerEntity, service?, permissions, meta }` — ricalibrare la narrativa zero-generation website (una scrittura in meno da mostrare).

## Vincoli

- Zero implementazione in questa fase — il piano è evidence per la decisione.
- La window website resta così com'è fino alla decisione (utente 2026-12-15: "lascialo così") — è fedele alla realtà corrente.
- Dopo la decisione: update website preview + spec + ledger lane website.
