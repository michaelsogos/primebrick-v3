# Avalon — compatibilità storage Azure Blob (adapter + Azurite)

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
| <fill in> | | |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-30 | plan created on Michael's order | ⚪ TODO | chat 2026-12-30 20:59 CET | wait for Michael's word to open TIC |

Related plans: `arch-object-storage.md`, `infra-installer-guided.md`,
`deploy-cloud-k8s-and-managed-containers.md`.

## Status: ⚪ TODO — Plan date: 2026-12-30 19:59 UTC / 20:59 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC: census Avalon storage layer — where S3 calls live, what surface an adapter must cover (put/get/head/delete/list, presigned URLs, multipart, metadata) | ⏳ not done | — | file:line census, no assumptions |
| 2 | TIC: decide adapter shape — storage driver interface inside Avalon vs S3→Blob gateway component; Michael decides | ⏳ not done | — | recommendation + tradeoffs in chat, full explanation |
| 3 | TIC: auth model — connection string vs Entra ID / managed identity; how credentials reach Avalon (config entries, never env secrets beyond doctrine) | ⏳ not done | — | |
| 4 | Test bench: Azurite (official Microsoft emulator, Blob/Queue/Table) in k3s lab namespace, scaled to 0 at rest, like the other cloud emulators | ⏳ not done | — | Azurite speaks Blob API, NOT S3 — it tests the adapter, never the S3 check |
| 5 | Red spec: same storage journey green on S3 (SeaweedFS) and red on Blob before the adapter exists | ⏳ not done | — | expected values explicit, executed against real stack |
| 6 | Implement Azure Blob adapter behind the storage driver interface | ⏳ not done | — | only after TIC closed and Michael's TOC word |
| 7 | Quality matrix vs Azurite: ok, wrong credentials, missing container, unreachable, not-Blob endpoint, presigned URL expiry, multipart/large object, metadata round-trip | ⏳ not done | — | same verdict discipline as installer BYO matrices 2026-12-30 |
| 8 | Installer: BYO storage choice gains Azure Blob path (account/container/credentials) with real authenticated check and dedicated errors + Back per verdict | ⏳ not done | — | Checks line shows real choice, e.g. `encrypt=trusted, account=…, container=…` — final wording in TIC |
| 9 | Docs: BYO storage page gains Azure Blob row; S3 stays the default contract | ⏳ not done | — | |
| 10 | E2E on real stack: Avalon journey (upload/download/share/quarantine path) against Azurite, then against real Azure Blob if an account is available | ⏳ not done | — | Azurite fidelity limits declared, not hidden |

---

## Why this plan exists (2026-12-30)

Storage contract today is S3, full stop. Census of the cloud storages,
discussed with Michael 2026-12-30 evening:

| Cloud | Native storage | Speaks S3? | Avalon today |
|---|---|---|---|
| AWS | S3 | native | BYO S3 ✅ |
| GCP | Cloud Storage | yes, interoperability mode (HMAC keys) | BYO S3 ✅ |
| Alibaba Cloud | OSS | yes, S3-compatible endpoint per region | BYO S3 ✅ |
| Azure | Blob Storage | **no** — own API, own signatures, own presigned URLs (SAS) | supplied SeaweedFS or external S3 only |

Azure is the only major cloud whose native storage cannot be plugged
into Avalon as BYO. A customer on Azure who wants their data in their
own Blob account — the natural enterprise ask — currently cannot.
That gap is this plan: a future compatibility + quality project,
ordered by Michael 2026-12-30 ("crea un piano da lasciare dentro
l'AI Plans folder futura per portare la compatibilità dello storage
di Avalon verso Azure tramite Azurite, futuro progetto di
compatibilità e di quality").

## What does NOT change

- S3 remains the storage contract and the supplied default
  (SeaweedFS). This plan adds a second driver, it does not replace
  the first.
- No "Avalon for Azure": one Avalon, storage driver selected by
  configuration. The adapter lives behind the storage layer, the
  rest of Avalon does not know which cloud holds the bytes.
- Installer doctrine unchanged: real authenticated connection check,
  dedicated error per verdict, Back to the field that caused it,
  Checks shows the real choice. HTTPS only.
- Azurite is a test bench, not a product component: it never ships
  to customers, it lives in the lab like Floci and the other
  emulators, off at rest.

## Known unknowns for TIC (close empirically, not by opinion)

- Exact S3 surface Avalon uses today (presigned URLs? multipart?
  object metadata? versioning interplay with the ratified
  replace+history semantics in `arch-object-storage.md`).
- SAS token vs presigned URL semantics: expiry, scope, revocation —
  where the mapping leaks.
- Blob metadata limits vs S3 metadata Avalon writes today.
- Azurite fidelity gaps vs real Azure Blob (auth modes especially:
  Azurite accepts the well-known dev account; Entra ID paths cannot
  be proven locally).
- Whether the installer asks Azure as a third BYO storage kind or
  as a sub-choice under BYO — user journey to design with Michael.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
