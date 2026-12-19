# FEATURE — Drive prodotto: file explorer, quote, cartelle simulate, share-by-link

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
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.

> Piano FIGLIO di `feature-drive-and-vault-user-spaces.md` (radice programma —
> decisioni fork F1-F7 ratificate lì, mai riaprire qui).
> Seed creato 2026-12-18 per direttiva utente verbatim: "deve essere un unico
> KIND PAGE e UI COMPONENT based, non facciamo stronza, merita piano a se
> tenendo questo come root!"
> **La TIC-1 profonda si esegue all'apertura, mai in anticipo** (regola
> programma: la super-analisi anticipata si perde).

## La missione (ratifiche utente binding dalla radice)

- **Brick proprio** (F7: "si, è sua dignità e dominio!") — servizio drive con
  schema PG proprio, mai dentro il servizio storage: il byte-plane è
  infrastruttura, il drive è prodotto
- **Explorer = UN UNICO `kind:"page"` UI-component-based** — una sola pagina
  dichiarata nel nav del brick, il file explorer è un vero componente UI
  (sotto-albero Svelte completo dentro la pagina), mai un collage di
  archetype CRUD admin
- **Cartelle SIMULATE** (F5): prefissi nella key, nessuna entità folder —
  l'albero è una vista sui prefissi
- **Quote HARD con avvisi 10%/5%/1% → BLOCCO** (F4): chi le imposta = chi ha
  il permesso RBAC + accesso nav impostazioni; soglie avviso configurabili,
  blocco finale no
- **Share-by-link SÌ via email engine** (F3): Herald, burn-at-first-read
  opzionale, expires_at, semantica forte
- **Integrazione enterprise = sostituzione S3-level** (F2): mai connettori
  feature-level; capire come lo storage esterno S3-compatible rientra come
  sostituto del byte-plane — TIC dedicata task sotto
- **Browser extension: NO** (F6)
- **Backup/dischi deployer: fuori scope, affare loro** (verbatim utente)

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `feature-drive-and-vault-user-spaces.md` sezione F | le 7 decisioni verbatim binding | perimetro non negoziabile di questo piano |
| `primebrick-v3-sdk/src/service/nav-declaration.ts` (PAGE_ROUTE_KINDS) | kind chiusi: list/detail/create/page/dict; component_url remote route con chrome:'remote' validato; nav leaf rules R1-R5 | l'explorer è `kind:"page"` + component_url nel brick drive — la machinery esiste, verificato |
| `primebrick-workspace/ai-plans/metadata-driven-page-system.md` testata | page-type system: remote-chunk delivery verificato in browser reale 2026-10-19 (jobs pilot); custom page kind esiste | il precedente modulo-con-pagina-custom esiste e gira — mai inventare delivery nuova |
| `storage/src/services/bytepath.ts:274-438` | upload/download ticket machinery + scan gate + avscan wake — byte-path chiuso provato | il drive CONSUMA queste action, mai le reimplementa |
| `scripts/object-storage-contract/storage-contract.json` physical_layout + acl_model | bucket fissi, key flat `ns/…/obj/…/v/…`, ACL object_grants read/write/delete/share, tenant org_uuid | il catalogo fisico è questo: le cartelle simulate vivono nella key, i grant nella tabella esistente o nel brick drive (decisione TIC) |
| `primebrick-us-v3/docs/dev-guide/adding-a-service.mdx` | ogni microservizio è self-contained: package, schema PG, boot createMicroservice, nav self-declared | il brick drive segue questa checklist canonica |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 | seed da radice post-ratifiche | ⚪ seed | decisioni utente trascritte sopra | TIC-1 all'attivazione |
| 2026-12-18 | verifica explorer esistente/pianificato | ✅ zero ovunque | grep ui-repo/fe-v3/piani: nessun file explorer; machinery kind page + remote-chunk esistente | — |
| 2026-12-18 | verifica stato avscan (correzione utente) | ✅ INTEGRATO | `avscan/src` completo (clamd/scanner/seaweed/store), commit us-v3 `b518d0d` pipeline live-verified; bytepath pubblica scan.requested+wake; lifecycle effimero waker; MAX_ATTEMPTS 2 ratificato | il drive eredita scan gratis |
| 2026-12-18 | cross-ledger da TIC vault round 1: enforcement object_grants query-level MAI implementato (`bytepath.ts:451` "Grant evaluation lands with the explorer slice" — deferimento esplicito a QUESTA lane) | 🔴 gap owned da questo piano | il filtro grants è scope del drive explorer slice per il byte-path stesso — la domanda TIC-1 ownership grants ora include: il drive implementa l'enforcement per primo e diventa il precedente | TIC-1 all'attivazione |


## INTERLOCK — vedi arch-object-storage.md sezione omonima (2026-12-19 sera)

Coordinamento ratificato in chat con utente: kind:"explorer" host-rendered condiviso,
archetype FE owned da lane object-storage, questa lane CONSUMA per drive/vault.
Ownership e zone disjoint: leggere la sezione interlock del piano object-storage —
la verita coordinata vive li, questo e solo il puntatore.

## Status: ⚪ SEED — da attivare per direttiva utente — Plan date: 2026-12-18

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Seed + ratifiche trascritte | ✅ done | 2026-12-18 | questo file |
| 2 | TIC-1 all'attivazione: data model brick drive (quota accounting/enforcement al ticket chokepoint, soglie 10/5/1 config, cartelle simulate query shape, share-link entity burn/expire), ownership grants (storage vs drive schema), TIC sostituzione S3 esterna (cosa si rompe: object-lock/versioning/scan access/quota accounting) | ⏳ not done | — | domande mai indovinate in anticipo |
| 3 | TIC-2: explorer UX design (unico kind page, component tree, upload drag-drop su ticket machinery, preview, trash view, share dialog, quota meter UX) + spec RED | ⏳ not done | — | — |
| 4 | TOC slices + prova del 9 browser reale | ⏳ not done | — | — |

## Domande che la TIC-1 deve chiudere (mai indovinare ora)

1. **Ownership grants**: object_grants vive nello schema storage (infrastruttura) — il drive ci scrive sopra cross-schema? vietato da dottrina (schema isolation). Verificare: i grant drive sono nel brick drive con reference logico all'object_uuid, o la scrittura passa da action storage? Impatta enforcement download/upload ticket.
2. **Quota accounting shape**: SUM(size_bytes) su object_versions per owner/org/namespace — live query vs contatore mantenuto (write-path increment/decrement)? Versioni vecchie contano? Staged bytes pre-commit contano fino a TTL? Verifica costo reale query su volumi.
3. **Sostituzione S3 esterna (F2 "da capire")**: cosa usa il byte-path oltre a GET/PUT base — object lock? versioning nativo seaweed? multipart ETag semantics? Quale subset S3 è il contratto minimo per un backend sostituto? Scan pipeline come accede ai bytes su backend esterno?
4. **Share-by-link**: il perimetro anonimo oggi è SOLO published-assets — il link share è un secondo perimetro anonimo: token shape (random 256-bit hash-only come access_ticket?), burn-at-first semantics esatta (invalidazione dopo primo download completato? prima visualizzazione?), chi può creare link (grant share?), audit.
5. **Trash UX**: dipende da `arch-object-lifecycle.md` (lane seeded separata) — il drive mostra il cestino quando quella lane ha definito undelete/purge; confine da coordinare, mai duplicare.
6. **Namespace-per-user/org provisioning**: nasce un namespace drive per ogni user + ogni org? Quando (JIT al primo accesso? provisioning a creation)? Chi possiede la nomenclatura?
