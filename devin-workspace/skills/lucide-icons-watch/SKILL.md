---
name: lucide-icons-watch
description: Check the review status of Primebrick-authored icons submitted upstream to lucide-icons/lucide (PR open/merged/changes-requested/rejected), refresh the tracking file, and act on the outcome.
argument-hint: ""
allowed-tools:
  - read
  - write
  - edit
  - exec
  - grep
---

# lucide-icons-watch

Check what happened to icons we contributed to upstream lucide. Trigger phrases
include "verifica le nostre icone inviate a lucide", "check the lucide PRs",
"stato PR lucide", "did lucide accept our icon".

## Step 0: Read the registry

`D:\git\primebrick\primebrick-workspace\lucide-contrib\CONTRIBUTIONS.md` is the
**committed source of truth** — it lists every submitted icon, its upstream PR,
author, current status and last-check date. If the file does not exist, report
that no contributions are tracked and stop.

## Step 1: Resolve credentials (no `gh` installed)

`gh` CLI is NOT on this machine and the `github-mcp-server` MCP is flaky —
use the Git Credential Manager token already cached for `michaelsogos`:

```bash
TOKEN=$(printf "protocol=https\nhost=github.com\n\n" | git credential fill | grep '^password=' | cut -d= -f2-)
```

NEVER echo/print `$TOKEN`. All API calls:

```bash
curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" -H "X-GitHub-Api-Version: 2022-11-28" <url>
```

## Step 2: For each OPEN PR in the registry, check state

`N` = PR number, `SHA` = `head.sha` from the PR object.

```bash
# PR object → .state (open|closed), .merged, .head.sha, .requested_reviewers
curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/lucide-icons/lucide/pulls/$N"
# Reviews → per review .user.login + .state (APPROVED | CHANGES_REQUESTED | COMMENTED)
curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/lucide-icons/lucide/pulls/$N/reviews"
# Conversation comments (maintainers often ask via plain comments)
curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/lucide-icons/lucide/issues/$N/comments"
# Inline review comments (change requests land here too)
curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/lucide-icons/lucide/pulls/$N/comments"
# CI on head sha → .check_runs[].name/.status/.conclusion
curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/lucide-icons/lucide/commits/$SHA/check-runs?per_page=30"
```

Parse JSON with `node -e` (stdin → `JSON.parse`), never with grep on raw JSON.

## Step 3: Interpret and act

| Signal | Meaning | Action |
|--------|---------|--------|
| `state:open`, no human review | awaiting maintainer | report, done |
| review `CHANGES_REQUESTED` or maintainer comment asking for edits | changes requested | fetch the comment bodies, SUMMARIZE the asks, propose the fix (fork clone is at `primebrick-workspace/temp/lucide-fork`, gitignored scratch — re-clone `michaelsogos/lucide` if missing), then WAIT for user approval before pushing |
| `state:closed`, `merged:true` | merged upstream | update registry → `merged`; remind: glyph ships only at next `@lucide/svelte` release — when we bump past it, drop the `CUSTOM_ICONS` entry (the no-collision test in `primebrick-v3-ui/test/custom-icons.test.ts` fails until dropped, by design) |
| `state:closed`, `merged:false` | rejected | update registry → `rejected`; summarize maintainer reason; our `CUSTOM_ICONS` entry stays — it IS the fallback |
| CI check failed | our files break upstream lint | fetch the failing run's output, propose fix |

## Step 4: Update the registry and report

Update `CONTRIBUTIONS.md`: Status column, `Last check` = today's date, short
note (e.g. "CI 5/5 green, 1 change request"). Commit the registry update to
`primebrick-workspace` (convention: `docs(lucide-contrib): status check <date>`),
with the standard Devin trailer. Report a per-PR summary to the user.

## Submitting ANOTHER icon later

Same flow the first PR used: draft geometry as lucide `IconNode` tuples
(24×24, stroke 2, round caps, integer coords, ≥2px padding) → write
`icons/<name>.svg` (upstream format) + `icons/<name>.json` (`$schema`,
`contributors`, `use-cases`, `tags`, `categories`; see `icon.schema.json`)
in the fork clone → branch `feat/<name>` → push → `POST /repos/lucide-icons/lucide/pulls`
with `head: "michaelsogos:<branch>"`, `base: "main"` → add a row to
`CONTRIBUTIONS.md`. Naming follows the shape (`archive-arrow-up`, not
`archive-restore`); semantics live in tags.
