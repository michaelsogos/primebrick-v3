# Deploy PrimeBrick: Kubernetes (prod) + container gestiti (startup) + simulazioni cloud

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

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| ai-plans/PLAN-CONVENTIONS.md | plan lifecycle, COMPLETED rule, drift re-homing | this plan follows it; DONE in header ≠ fully done until verified + archived |
| ai-plans/_template.md | header + task table format | structure of this file |
| ai-plans/bugfix-us-docker-deploy-contract.md | existing docker deploy contract work | related plan, do not duplicate its scope |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-24 16:41 CET | ssh root@GSW-PB-SRV via Tailscale | ✅ reachable | Debian 13, 15Gi RAM, 636G free, 8 cores, wifi tx 108-150 Mbit/s, DMA errors 0 after ath9k btcoex_enable=0 | install k3s (task 2) |
| 2026-12-24 17:23 CET | k3s v1.37.4+k3s1 installato, nodo Ready, pod sistema Running/Completed, Traefik in creazione; wifi ath9k instabile: DMAR fault IOMMU su 04:00.0, applicati btcoex/nohwcrypt/disable_ani, pcie_aspm=off, intel_iommu=off iommu=off, keepalive+watchdog, htop; cadute persistono | ⏳ partial | wifi stabilizzato con use_msi=0 ps_enable=0 + intel_iommu=off: DMA 0, tutti i pod Running incl Traefik 2026-12-24 17:32 CET | censimento immagini brick (task 3) |

## Status: ⚪ TODO — Plan date: 2026-12-24 15:45 UTC / 16:45 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Macchina lab GSW-PB-SRV raggiungibile (Debian 13, Tailscale, SSH chiave Muse, wifi stabile) | ✅ done | 2026-12-24 | ath9k fix: btcoex_enable=0 nohwcrypt=1 in /etc/modprobe.d/ath9k.conf |
| 2 | Installare k3s su GSW-PB-SRV e verificare cluster (nodo Ready, ingress, storage locale) | ✅ done | — | k3s = Kubernetes vero, non simulatore |
| 3 | Censire immagini brick: un Dockerfile per brick in primebrick-v3-microservices, build e tag versionati | ⏳ not done | — | avalon, chancellor, crm, galahad, herald, kay, lancelot, nimue (+ bedivere/blaise quando esistono); avscan/waker = infra |
| 4 | Registry immagini: decidere e predisporre (GHCR vs registry locale lab vs per-cloud ECR/ACR/Artifact Registry) | ⏳ not done | — | stessa immagine per k8s e container gestiti |
| 5 | Helm chart PrimeBrick unico: brick come Deployment/Service, config via values, secret esterni, probe health | ⏳ not done | — | un chart, values per ambiente |
| 6 | Dipendenze in cluster lab: PostgreSQL, MinIO (Avalon), NATS, avscan/ClamAV on-demand | ⏳ not done | — | in cloud sostituite da servizi gestiti |
| 7 | Deploy completo su k3s lab + smoke test E2E (login, entity CRUD, job, email, file) | ⏳ not done | — | prova del 9 locale |
| 8 | Contratto di configurazione unico: env/secret che ogni brick richiede, documentato e validato all'avvio | ⏳ not done | — | prerequisito per entrambe le vie |
| 9 | Modulo Terraform AWS k8s: EKS + RDS PostgreSQL + S3, deploy Helm, smoke test, destroy | ⏳ not done | — | simulazione reale, costo orario |
| 10 | Modulo Terraform Azure k8s: AKS + Azure DB for PostgreSQL + Blob, deploy Helm, smoke test, destroy | ⏳ not done | — | attenzione compatibilità S3 di Avalon |
| 11 | Modulo Terraform GCP k8s: GKE + Cloud SQL PostgreSQL + Cloud Storage, deploy Helm, smoke test, destroy | ⏳ not done | — | |
| 12 | Modulo Terraform Alibaba k8s: ACK + ApsaraDB PostgreSQL + OSS, deploy Helm, smoke test, destroy | ⏳ not done | — | |
| 13 | Modulo Terraform EU economico: Hetzner/OVH/Scaleway k8s + PostgreSQL + bucket S3, smoke test, destroy | ⏳ not done | — | target startup EU |
| 14 | Via startup AWS: ECS Fargate (container gestiti, niente cluster da gestire) + RDS + S3, smoke test, destroy | ⏳ not done | — | App Runner valutato: limiti rete privata |
| 15 | Via startup Azure: Container Apps + Azure DB for PostgreSQL + Blob, smoke test, destroy | ⏳ not done | — | |
| 16 | Via startup GCP: Cloud Run + Cloud SQL + Cloud Storage, smoke test, destroy | ⏳ not done | — | attenzione: servizi long-running/worker (job-handler, webhook) e connessioni persistenti |
| 17 | Via startup Alibaba: SAE / Container Service gestito + ApsaraDB + OSS, smoke test, destroy | ⏳ not done | — | verificare disponibilità regione EU |
| 18 | Matrice costi/complessità: k8s vs container gestiti per provider, a traffico startup e a regime | ⏳ not done | — | numeri reali dalle simulazioni, non listini |
| 19 | Guida deploy pubblica (docs): le due vie, quando scegliere quale, comandi copia-incolla | ⏳ not done | — | alimenta SEO/contenuti |
| 20 | CI: build immagini a ogni release, push registry, deploy lab automatico | ⏳ not done | — | agganciare alla release-chain esistente |

---

## Perché due vie

Decisione di Michael, 2026-12-24: in produzione PrimeBrick si aspetta
**Kubernetes**; testare con Docker Compose sarebbe testare un'altra cosa.
Docker resta il formato delle immagini dei brick. Accanto alla via k8s
serve la **via startup**: container gestiti dal provider (Container Apps,
Cloud Run, Fargate, SAE), niente cluster da montare e gestire, per chi
parte piccolo e vuole PrimeBrick online in un pomeriggio.

Le due vie condividono tutto ciò che conta: **stesse immagini, stesso
contratto di configurazione (task 8), stesse dipendenze esterne**
(PostgreSQL gestito, bucket S3-compatibile). Cambia solo l'orchestratore:
Helm su k8s da una parte, definizioni di servizio del provider dall'altra.
Se un brick richiede qualcosa che una via non può dare (connessioni
persistenti, worker sempre attivi, filesystem locale), va dichiarato nel
contratto, non scoperto in produzione.

## Architettura a strati

1. **Lab locale = produzione in miniatura.** GSW-PB-SRV (i7 serie 4000,
   16 GB RAM, 1 TB) con k3s: stessi manifest/chart/ingress/secret del
   cloud. Se gira lì, gira ovunque. È anche la macchina agentica: Muse
   ci lavora via SSH/Tailscale.
2. **Cloud k8s.** Terraform crea per provider solo: cluster gestito,
   PostgreSQL gestito, bucket. Helm deploya lo stesso chart con values
   diversi (endpoint, credenziali, dominio/TLS).
3. **Cloud container gestiti.** Terraform crea: ambiente container
   gestito, PostgreSQL gestito, bucket. I brick sono servizi container
   con le stesse immagini e lo stesso contratto env/secret.

Le simulazioni cloud sono **reali**: account veri, risorse piccole,
`terraform apply` → deploy → smoke test → `terraform destroy`. Niente
simulatori locali (LocalStack & co.): non dicono nulla su EKS/AKS/GKE o
Cloud Run veri. Costo atteso per simulazione: pochi euro per qualche ora;
ogni simulazione registra costo effettivo nella matrice (task 18).

## Provider e servizi

| Provider | Via k8s | Via startup (container gestiti) | PostgreSQL | Storage |
|---|---|---|---|---|
| AWS | EKS | ECS Fargate | RDS | S3 |
| Azure | AKS | Container Apps | Azure DB for PostgreSQL | Blob |
| GCP | GKE | Cloud Run | Cloud SQL | Cloud Storage |
| Alibaba | ACK | SAE | ApsaraDB | OSS |
| EU economico | Hetzner/OVH/Scaleway k8s | — (valutare) | gestito o in cluster | bucket S3 |

Punti aperti da verificare in TIC prima dei task cloud:
- Avalon richiede API S3: compatibilità reale con Blob/OSS/Cloud Storage
  (gateway, SDK nativo o adattatore).
- Brick worker/long-running (job, webhook, consumer NATS): comportamento
  su Cloud Run/Container Apps (scale-to-zero, timeout richiesta, CPU
  allocation) e configurazione minima always-on.
- NATS in cloud: in cluster per la via k8s; per la via startup valutare
  NATS gestito/self-hosted su VM piccola o sostituzione con servizi del
  provider — decisione da prendere con evidenza, non per default.
- Casdoor/identity: dove vive in ciascuna via.

## Ordine di esecuzione

Lab prima (task 2-8): senza chart e contratto verificati in locale, ogni
simulazione cloud è debugging a pagamento. Poi una via k8s completa su un
provider (task 9 o 13) come riferimento, poi le altre. La via startup
parte dal provider con meno attrito per i worker (probabilmente Azure
Container Apps o AWS Fargate) e solo dopo Cloud Run, che è il più
opinionato.

Ogni task cloud si chiude solo con: smoke test verde registrato nel
ledger, costo effettivo registrato, `terraform destroy` eseguito e
verificato (niente risorse orfane a fatturare).

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

## Installer infra guidato (deciso 2026-12-24)
- Infra prima dei brick: script terminale che guida la prima installazione e per ogni pezzo chiede on/off (default ON): installo io in versione prod, oppure lo fornisci tu (host/credenziali + verifica connessione).
- Pezzi: PostgreSQL, NATS JetStream, SeaweedFS S3, Redis, Casdoor, ClamAV (via avscan). Default: forniamo tutto noi, one-shot; single-point-of-failure dichiarato, scelta rapida per provare.
- Linguaggio: Bun. Bootstrap: binario compilato `bun build --compile` per OS/arch (niente Bun da installare) + script shell/PowerShell di download; se manca l'infra engine (Docker Desktop/Engine+Compose, k3s/k8s) l'installer lo rileva e guida/fallisce con istruzioni, non assume nulla.
- Target v1: k3s/k8s e Docker hosted suite (PC/Mac con Docker Desktop, VM cloud come la Debian lab). Cloud gestito: infra fornita dall'utente.
- Casa: repo workspace primebrick-v3 per adesso.
