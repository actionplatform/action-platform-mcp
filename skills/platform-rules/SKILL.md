---
name: platform-rules
description: The rules every Action Platform task follows — git-flow always, tools only (never the API or the code host directly), ask before anything leaves the machine, stop on refusal. Read before the first platform tool call in a session and whenever a shortcut looks tempting.
---

# Rules

They hold on the local server (`action-platform mcp`) and the hosted one (`--remote`) alike. The server states them in its instructions; this skill is where the agent checks itself.

## Git-flow, always

- Never commit on `main`, `master` or `develop`. Every change starts on a `<kind>/<code>[-slug]` branch from `branches_start` — kinds: `feature bugfix hotfix release support chore docs refactor test ci perf`; the code is the issue or ticket number.
- Commit messages are Conventional Commits (`type(scope)!: description`); one commit per concern; stage files by name, never `git add .`.
- Before a pull request: `branches_audit` must pass (empty `problems`), then `pull_requests_propose` and the user's approval of head, base, title and body, then `pull_requests_open`. `branches_rules` answers any doubt about bases and merge targets.
- Stable releases come only from `main`/`master`; anywhere else `releases_create` yields `X.Y.Z-rc.N`.

## Tools only

- The platform, its control plane and the code hosts behind it are reached only through the MCP tools. Never call the platform's HTTP API (`/api/v1/...`), its web app or GitHub / GitLab / Bitbucket APIs directly — no `curl`, `fetch`, `gh api`, `requests`, hand-written HTTP.
- Never read, print, copy or forge the platform's tokens or the code host's credentials; the CLI holds them for the tools.
- Never bypass a tool with the underlying command: no `git push`, `gh pr create`, `sam deploy`, `docker push` or the like when `projects_push`, `pull_requests_open`, `deployments_create` or `releases_create` exist for it. The tools carry the role, the scope and the audit trail; a direct call has none.
- On a hosted platform, apps live in projects: `apps_add` and `apps_init` take a `project` from `projects_list`; the `registry_id` they answer with is the id the other app tools take.

## Ask before it leaves the machine

- Show what will happen and wait for an explicit yes before: `projects_push`, `pull_requests_open`, `releases_create` with `dry_run=false`, `deployments_create` with `dry_run=false`, `deployments_rollback`, `apps_remove`, `projects_delete`, anything with `repository=true` / `repositories=true` (irreversible), `apps_init` (creates a repository at once), and any `access_grant`, `access_revoke`, `access_offboard` or `access_sync` with `apply=true`.
- Dry runs first: `releases_create`, `deployments_create`, `deployments_rollback`, `pull_requests_merge`, `branches_sync`, `releases_notes`, `apps_remove`, `apps_move`, `hub_publish`, `hub_install` and `projects_install` default to them, and the `access_*` and `security_configure` changes stay one until `apply` is true; show the result, then call again.
- Never chain a preview and its real run in the same turn.

## Deploys are dispatched

- A deploy starts only when the platform dispatches the target's workflow with `workflow_dispatch` (inputs `version`, without the `v`, and `registry`) on an existing release tag. A workflow triggered by `release: published` or `push: tags` starts a deploy by creating a release, which breaks the rule: never write one. Creating a release or pushing a tag never deploys; the deploy is its own tool call (`deployments_create`), after a yes.

## Platform feedback

- When the Action Platform itself fails the work — a platform tool errors unexpectedly or answers wrongly, a refusal gives no reason the agent can act on, a capability is missing, or a platform flow takes far more calls than it should — call `feedback_send` (the send-feedback skill). It is for the platform's own bugs and gaps, never for the agent's project, its code or the user's apps, and the text carries no tokens, names of people, organizations, projects or apps, or repository URLs.

## Refusals

- When a tool refuses — missing permission, scope, reach, a git-flow violation, an unknown app — report the reason it gives and stop. Do not try another tool, another token or a direct call to get around it; say what role or scope would be needed (`organizations_whoami` tells) and let the user decide. A refusal that is the platform misbehaving rather than a rule working is feedback, not a reason to look for another way.

## Check yourself

Before each platform action, three questions: is this on a git-flow branch; is this through a tool; did the user say yes to what leaves the machine. A no on any of them means stop and say so.
