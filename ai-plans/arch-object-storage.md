# ARCH — Primebrick Object Storage integrato (S3-compatible)

> Restart brief in cima: una sessione vergine legge SOLO la prima sezione.
> Piano nato 2026-12-13 da decisione utente nella sessione user-locked-email (D-LOGO).
> Lavoro previsto in una sessione parallela dedicata — NON iniziare implementazione in altre lane.

## 🔄 RESTART BRIEF — LEGGI SOLO QUESTO

### Missione (direttiva utente binding)
Primebrick avrà uno **storage plane object-storage first-class, integrato, free, best-in-class** — come KMS: diamo il nostro integrato di default, ma il contratto resta pluggabile verso storage esterni (S3/R2/GCS/Azure/custom) come FUTURE WORK. Oggi si pensa al contratto di integrazione e al default. Use case immediato: asset persistenti email; domani: esportazioni, importazioni, fatture, report, contratti, allegati di ogni sorta.

### Direttive utente testuali (vincolanti — mai riaprire)
1. **Astro/website**: evidenziare che Primebrick ha un object storage integrato S3 con capabilities x/y/z (marketing).
2. **FE**: "immagino lo forniremo noi?" — da confermare in sede di design, ma la direzione utente è UI di amministrazione/gestione fornita da Primebrick.
3. **Doc utente**: come funziona e come sfruttare l'accesso S3, con esempi di codice pratici; doc user sull'interfaccia integrata: cosa si guarda, cosa si può fare, come si usa, come il sistema la usa internamente.
4. **BE = proxy all'S3, shield ultimo** — come per tutto il resto della piattaforma (WAF e perimetrali sono fuori scope nostro).
5. **KMS vs storage — differenza operativa chiave**: KMS non serve nemmeno always-on; storage invece SÌ — deve essere **clusterizzato fin da subito** (Raft failover? capire scalability di SeaweedFS), con macchine che idealmente chiedono **poco RAM/CPU e tanto PERSISTENT DISK** — verifica empirica obbligatoria dei resource profile.
6. **MAI blob binari in PG come storage primario** — PG = metadata/ACL/ownership/retention/relazioni; object store = bytes (prurito utente + analisi WAL/backup/vacuum confermata).
7. Asset email MAI nel website repo né in root pubblica del sito ("phishing facile" — direttiva testuale). Perimetro asset separato controllato.

### Stato: zero implementazione — solo questa analisi ratificata
Direzione raccomandata dall'analisi (NON ancora verificata empiricamente — la TIC del piano deve provarla):
- **Default candidate: SeaweedFS** (Apache-2.0, S3-compatible, self-hosted, maturo). Alternative scartate a priori: MinIO/Garage (AGPL — problema per prodotto commerciale integrato), Ceph (troppo pesante), RustFS (promettente, poco consolidato), filesystem semplice (no semantics).
- **Architettura a strati**: PG metadata (uuid, bucket/namespace, key, mime, size, hash, owner/tenant/entity refs, visibility private/internal/public-asset, retention/immutability, scan state) + object store bytes + Primebrick Storage Contract (`putObject/getObject/headObject/deleteObject/createPresignedUploadUrl/createPresignedDownloadUrl/publishImmutableAsset`) + BE proxy shield + adapter esterni futuri.
- **Asset email**: pubblicazione esplicita come immutable public assets su dominio separato tipo `assets.primebrick.dev/email/v1/…`, key versionata, no listing, cache lunga. Vincolo fisico: client di posta richiedono fetch anonimo — la difesa anti-phishing è SPF/DKIM/DMARC + dominio controllato, mai oscurità (impossibile per immagini email).
- **D-LOGO nella lane user-locked resta APERTO in attesa di questo piano** — non improvvisare hosting nel frattempo.

### Domande aperte per la nuova sessione (TIC → utente decide)
- SeaweedFS: resource profile reale (RAM/CPU/disk), clustering/Raft/failover, deployment minimo HA, fit Docker dev-stack — probe empirico obbligatorio prima della ratifica finale del default.
- FE gestione: scope UI (browser bucket/object? solo admin? upload/download?) — utente decide.
- Contratto integration shape: microservizio dedicato `storage` in us-v3? modulo BE? — census architettura prima, proporre.
- Multi-tenancy/ACL model: come object si legano a tenant/entity/permissions RBAC.
- Virus scan/processing pipeline: scope v1 vs future.
- Versioning/immutability/retention: cosa è v1.
- Serve pagella comparativa SeaweedFS vs RustFS vs alternatives su licenza/maturità/footprint — evidence, mai hype.

### Wrapper obbligatorio
Ogni slice: doc receipts → spec RED end-user → implementazione → GREEN in sessione → prova del 9 sullo stack reale → ledger+commit+push. Domande aperte → utente decide. Anomalia → STOP → report.

---

## Analisi architetturale ratificata (2026-12-13)

### Perché non PostgreSQL per i bytes
`bytea`/Large Objects caricano WAL/replica/backup/vacuum, serving inefficiente, niente lifecycle/tiering naturale. PG resta il piano metadata: ownership, ACL, visibility, retention, entity refs, hash, scan state.

### Comparativa candidati (da verificare empiricamente in TIC — questa è analisi documentale iniziale)
| candidato | licenza | verdetto preliminare |
|---|---|---|
| SeaweedFS | Apache-2.0 | **candidato default** — maturo, S3-compatible, self-hosted, lightweight rispetto a Ceph |
| MinIO | AGPLv3 | tecnicamente ottimo, copyleft inaccettabile per default bundled commerciale |
| Garage | AGPL | leggero, stesso problema copyleft |
| Ceph/Rook | varia | troppo pesante per installazioni normali |
| RustFS | Apache-2.0 | interessante ma poco consolidato — confronto in TIC |
| R2/S3/GCS/Azure | cloud | NON default (non free/integrated) ma adapter futuri naturali via S3-compat |

### Storage plane architecture (shape proposta)
1. PG metadata object row (uuid, namespace, key, mime/size/hash, owner/tenant/entity refs, visibility, retention, scan state)
2. Object store bytes (default SeaweedFS)
3. Primebrick Storage Contract (put/get/head/delete/presigned upload/download/publish immutable asset)
4. BE proxy = shield ultimo: authn/authz RBAC su ogni operazione; private object mai URL diretto — presigned o proxy autorizzato
5. HTTP serving governed: private default; asset email = publish esplicito immutable public su perimetro separato
6. Adapter esterni futuri: stesso contratto, S3-compatible prima famiglia

### Capabilities target (da raffinare — alimentano marketing astro e doc utente)
- object storage S3-compatible integrato free, zero dipendenza cloud
- presigned upload/download URL
- immutable public assets (email, branding)
- private attachments/exports/reports/invoices con ACL RBAC
- retention/immutability policy
- clusterizzato HA fin da subito (failover) — resource profile leggero CPU/RAM, scala su disco persistente
- provider esterni pluggabili (future work)

### Vincolo email assets (fisico, non opinione)
Le immagini in email devono essere fetchabili anonimamente dal client di posta: la protezione anti-phishing è SPF/DKIM/DMARC + dominio controllato + niente upload arbitrari + immutability, mai segretezza dell'URL. Perimetro separato tipo `assets.primebrick.dev` con no-listing, key versionate, cache lunga.

### Deliverable documentali previsti (direttiva utente)
- astro/website: sezione object storage integrato con capabilities
- docs/dev-guide: contratto storage, adapter, esempi codice S3 pratici (presigned upload/download, SDK usage)
- docs/user-guide: interfaccia integrata — cosa si vede, cosa si può fare, come il sistema la usa
- piano origine: `feature-user-locked-event-transactional-email.md` (D-LOGO dipende da questo)

## Status: ⚪ TODO — Plan date: 2026-12-13 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC — probe empirico SeaweedFS (resource profile, clustering/Raft/HA, S3 compat, Docker fit) + confronto alternative | ⏳ not done | — | evidence mai hype; baseline domande aperte nel restart brief |
| 2 | Ratifica utente default storage + architettura microservizio/modulo + scope FE v1 | ⏳ not done | — | utente decide dopo evidenza |
| 3 | Design contratto Primebrick Storage + metadata schema PG + RBAC model | ⏳ not done | — | |
| 4 | Implementazione v1 (slices con wrapper) | ⏳ not done | — | |
| 5 | Docs: dev-guide esempi S3 + user-guide interfaccia + astro capabilities | ⏳ not done | — | direttiva utente esplicita |
| 6 | D-LOGO email assets sul nuovo plane → sbloccare lane user-locked | ⏳ not done | — | assets.primebrick.dev o equivalente |
