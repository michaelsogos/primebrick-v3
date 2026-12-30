# Remediation plan — custodia template export: dal filesystem del brick alla dottrina ratificata

> Aperto 2026-12-30 sera, security-lane, su direttiva utente "portala in blaise e fai piano di remediation e test".
> Territorio esecutivo: proprietario di crm per la Wave 0, coordinamento architetturale per le wave strutturali (la superficie export-template è SDK+blaise, transversale).

## Contesto con ricevute (censimento chiuso: sì)

1. **Il gap misurato**: `crm/Dockerfile:11-18` — COPY package/dist/db-meta/scripts/docs/licensing, **mai `templates/`** — il template `crm/templates/customer_export_template.xlsx` (+html) esiste nel repo ma non entra nell'immagine di produzione: l'export customer in produzione fallirebbe con `template door answered 500` (stesso errore verbatim misurato per security_anomaly prima del fix, ledger T6.1). In dev funziona perché il codice è montato dal disco host.
2. **Lo stesso gap era in bedivere** — riparato ieri con `COPY templates ./templates` (precedente blaise riga 17). Verificato: blaise porta la riga, crm no, **gli altri brick non censiti uno a uno — la Wave 0 include il censimento sistematico**.
3. **La risoluzione oggi**: `sdk/src/http/entity-export.ts:24,50` — convenzione filesystem `<cwd>/templates/<entity>_export_template.<ext>`, letta LIVE ad ogni render dalla porta interna del brick owner. "Owner edits go live at the next render" (export-renderer.ts:88-95).
4. **La dottrina ratificata 2026-12-23** (DECISIONS, template registration ARCH): i template sono artifact di build ma FILE VERI — "il brick al boot si registra (service.register) E deposita i template in avalon nel suo drive autogestito" + DOTTRINA FILE: contenuti pesanti in S3/avalon, la riga PG porta il riferimento. La superficie export-template oggi NON implementa questa dottrina: vive solo su filesystem, fragile al packaging (il gap crm è il sintomo, non la malattia).
5. **Tensione di design da risolvere nella Wave 1**: la lettura live da filesystem rende gli edit owner immediati; la custodia avalon richiede un canale di aggiornamento (edit → rideposito). La dottrina rebate sync/async ratificata (2026-12-23): SYNC dove un umano attende — l'edit-save dalla page è il precedente.

## Wave 0 — riparazione immediata del gap (piccola, territorio crm owner)

- [ ] censimento sistematico: per OGNI brick che porta `templates/` nel repo, verificare il COPY nel Dockerfile (crm confermato rotto; bedivere riparato; blaise sano; herald/kay/galahad/nimue/avalon da misurare)
- [ ] crm Dockerfile: aggiungere `COPY templates ./templates` (una riga, precedente bedivere)
- [ ] test di non regressione: build dell'immagine + verifica che il file esista nel container (`docker run --rm <img> ls templates`)
- [ ] spec permanente candidata: estendere una spec esistente perché asserisca che ogni Dockerfile di brick con templates/ nel repo porti il COPY — enforcement a build time, mai memoria

## Wave 1 — la remediation strutturale ("portala in blaise"): custodia avalon per i template export

**Disegno proposto** (da ratificare prima dell'implementazione — coinvolge SDK transversale):

1. Al boot il brick deposita i propri `templates/*_export_template.*` in avalon nel drive protetto del brick (`protected-<service>`, dottrina UN SOLO DISCO), con versioning — stessa meccanica del template registration arch già ratificata per i template documento.
2. La porta interna `internal/export-template` cambia sorgente: da filesystem a **custodia avalon** (il brick la legge dal proprio drive attraverso il bytepath machine — il deposito boot è la verità, il filesystem resta solo la sorgente di build).
3. Blaise non cambia contratto: continua a tirare dalla porta owner — la custodia è un fatto interno dell'owner. Questo è il senso di "portala in blaise": la catena documentale già vive in blaise/avalon, il template export si allinea alla stessa custodia invece di dipendere dal packaging del filesystem.
4. Edit path: l'editing template dalla page del brick (dottrina editing solo via page) scrive in avalon — immediato come oggi, senza dipendere dal filesystem montato.
5. Fallback boot: se avalon non è raggiungibile al boot, il brick parte degradato-loud (la generazione export fallirà con errore esplicito — stessa postura di oggi quando il template manca, mai silenziosa).

**Test della wave** (spec end-user):
- export customer in produzione-shape (immagine senza mount) produce l'artifact — oggi fallirebbe
- edit template → rideposito → render successivo riflette l'edit
- boot senza templates/ nel filesystem: l'export funziona comunque perché la custodia è avalon (questo è il test discriminante — impossibile nel mondo filesystem)
- drift boot-deposito: il deposito è idempotente, versionato, mai duplicato

## Wave 2 — convergenza documento-template (opzionale, da valutare)

La stessa custodia avalon copre naturalmente i template documento Typst/pdfmake — unificare le due famiglie in un'unica superficie di custodia+editing. Fuori scope minimo: segnalata, non disegnata.

## Note di confine

- La Wave 0 è indipendente e va fatta subito anche se Wave 1 non parte mai: il gap di produzione è reale oggi.
- La Wave 1 è architetturale e tocca SDK+ogni brick owner: richiede ratifica utente perché cambia un contratto interno transversale (la sorgente della porta export-template).
- security_anomaly (bedivere) diventa il secondo consumatore di riferimento dopo customer: qualsiasi wave va misurata su entrambi.
