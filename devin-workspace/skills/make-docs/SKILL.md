---
name: make-docs
description: Refresh docs-from-code extraction and surgically update docs/user-guide based on current branch diff. Works across all Primebrick repos.
argument-hint: "<repo> (be, fe, us, dal, sdk)"
allowed-tools:
  - read
  - write
  - edit
  - exec
  - grep
  - find_file_by_name
---

# make-docs

Manually refresh developer documentation for any Primebrick repo. Run this when
you want to update docs without closing a GitFlow branch, or to verify docs are
current.

## Step 0: Parse the repo argument (CRITICAL)

The user invokes this skill as `/make-docs <repo>` where `<repo>` is one of:
`be`, `fe`, `us`, `dal`, `sdk` (case-insensitive).

**Extract the repo argument from the user's message.** It is the text that
appears after `/make-docs` in the user's invocation. For example:
- `/make-docs dal` → repo is `dal`
- `/make-docs SDK` → repo is `sdk`
- `/make-docs fe` → repo is `fe`

If no repo argument is provided, ask the user which repo they want to process.
Do NOT guess or proceed without a repo.

Map the argument to the repo path:

| Argument | Repo name | Path | Extraction | Command |
|----------|-----------|------|-----------|---------|
| `be` | Backend | `D:\git\primebrick\primebrick-be-v3` | None (OpenAPI is source of truth) | — |
| `fe` | Frontend | `D:\git\primebrick\primebrick-fe-v3` | sveld | `pnpm extract-docs` |
| `us` | Microservices | `D:\git\primebrick\primebrick-us-v3` | None (OpenAPI via docs repo's fetch-openapi.mjs) | — |
| `dal` | DAL | `D:\git\primebrick\primebrick-dal-v3` | TypeDoc | `pnpm extract-docs` |
| `sdk` | SDK | `D:\git\primebrick\primebrick-v3-sdk` | TypeDoc | `pnpm extract-docs` |

If the argument doesn't match any of the 5 repos, ask the user to clarify.

## Step 2: Detect branch and diff base

`cd` into the target repo, then run `git branch --show-current` to get the
current branch name. Determine the diff base:

- `feature/*` → base is `develop`
- `release/*` → base is `develop`
- `hotfix/*` → base is `main`
- `develop` or `main` → diff against the last release tag (`git describe --tags --abbrev=0`)
- Other → ask the user which base to diff against

## Step 3: Run extraction (if applicable)

For FE, DAL, and SDK repos, run `pnpm extract-docs` to refresh the extraction
JSON in `docs/user-guide/_extracted/`:

- **FE**: regenerates `components.json` from sveld (Svelte component props, snippets, bindable flags)
- **DAL**: regenerates `api.json` from TypeDoc (API signatures, types, TSDoc)
- **SDK**: regenerates `api.json` from TypeDoc (API signatures, types, TSDoc)

If the command fails, report the error and stop — do not proceed with stale data.

For BE, skip this step (OpenAPI is rendered by Zudoku's API explorer).

For US, skip this step. The OpenAPI specs for each microservice are extracted
by the docs repo's `fetch-openapi.mjs` script at build time, which scans the
shallow-cloned repos for `openapi-route.ts` files and writes them to
`apis/<service>.json` for Zudoku's interactive API Catalog. The US repo's
make-docs skill only handles prose guide pages. When the US repo is selected,
follow the US repo's `.devin/skills/make-docs/SKILL.md` instead of the
generic steps below.

## Step 3b: Generate deterministic API Reference page (FE, DAL, SDK only)

After running extraction, generate or update `docs/user-guide/api-reference.mdx`
by **mechanically rendering** the extraction JSON. This page is NOT creative
prose — it is a deterministic listing of every exported symbol.

### Rules for the API Reference page

- **No prose, no explanations, no examples** — just signatures and types
- **No Mermaid diagrams** — this is a reference, not a guide
- **Content comes ONLY from the extraction JSON** — do not invent APIs
- **Format**: MDX tables grouped by category (Classes, Interfaces, Types, Functions, Components)
- **Wrap the entire page** in `<!-- AUTO-GENERATED:reference -->` / `<!-- END -->` markers
- **Overwrite the entire page** every time (unlike guides, the API reference is
  always regenerated from scratch — the anti-rewrite check does NOT apply here)

### Format per symbol type

**Classes / Functions:**
```
### `functionName(params): ReturnType`

TSDoc summary (if present in JSON).

| Parameter | Type | Description |
|-----------|------|-------------|
| param1 | string | ... |
```

**Interfaces / Types:**
```
### `InterfaceName`

TSDoc summary (if present).

| Field | Type | Description |
|-------|------|-------------|
| field1 | string | ... |
```

**Svelte components (FE only):**
```
### `<ComponentName />`

Description from sveld.

| Prop | Type | Default | Bindable |
|------|------|---------|----------|
| name | string | — | no |
```

### For BE and US repos

Skip this step — BE uses OpenAPI (rendered by Zudoku's API explorer), and US
OpenAPI specs are extracted by the docs repo's `fetch-openapi.mjs` at build
time (not by the make-docs skill).

## Step 4: Check the diff

```
git diff <base>...HEAD --stat
git diff <base>...HEAD
```

If the diff is empty or only `package.json`/lock files → report "No user-facing
changes detected. Docs are current." and stop.

## Step 5: Determine if user-facing files changed

Check if the changed files affect user-facing behavior. The criteria differ per
repo — see the repo's `.devin/rules/docs-sync-on-close.md` for the full list of
user-facing file patterns. Summary:

- **BE**: API endpoints, auth/RBAC, error handling, service registry, OpenAPI aggregation, DB schema affecting API
- **FE**: Svelte components, layouts, pages, prop changes, i18n, theming, routing, entity forms/lists
- **US**: service registration, NATS patterns, OpenAPI scaffolding, Docker/deployment, SDK usage, health checks
- **DAL**: public API exports, Repository class, decorators, types, query builder, errors, connections
- **SDK**: public API exports, service registration, NATS client, auth middleware, config, lifecycle, migrations

If NO user-facing files changed → report "No user-facing changes. Docs are
current." and stop.

## Step 6: Anti-rewrite check (MANDATORY)

For each doc page that might be affected:
1. Read the existing page content in `docs/user-guide/`
2. Compare against the diff (and the refreshed extraction JSON for FE/DAL/SDK)
3. Decide:
   - Already accurate → SKIP (no edit)
   - Missing info → ADD minimal content
   - Inaccurate → FIX only the wrong parts
   - No page exists → CREATE new page, add to `_order.json`

**The goal is surgical edits, not regeneration.** A 10-line code change should
produce at most a few lines of doc changes, not a rewritten page.

## Step 7: Update guide pages in docs/user-guide/

**Guides** are AI-written prose pages (NOT the api-reference.mdx page, which
was already handled in Step 3b). Follow the repo's `.devin/rules/docs-user-guide.md`
for editorial conventions:
- Use `<Mermaid chart={...} />` for diagrams, never ```Code or ```mermaid
- Minimal edits — preserve existing prose structure
- English only, developer audience, direct technical tone
- Do NOT touch `api-reference.mdx` here — that page is deterministic and was
  already regenerated in Step 3b

## Step 7b: Update _order.json

Ensure `api-reference` is listed in `_order.json` (typically last, after all
guide pages). Example:

```json
{
  "pages": ["overview", "getting-started", "authentication", "api-reference"]
}
```

## Step 8: Report

Summarize in chat:
- Which repo was processed
- Which files changed in the diff (user-facing only)
- Whether `pnpm extract-docs` ran successfully and what changed in _extracted/ (if applicable)
- Whether `api-reference.mdx` was regenerated and how many symbols it contains (if applicable)
- Which guide pages were updated and why (added/fixed/created)
- Which guide pages were skipped (already accurate)
- Whether `_order.json` was updated
- That changes are NOT committed — wait for user instruction to commit
