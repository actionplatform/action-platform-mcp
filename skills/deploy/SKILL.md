---
name: deploy
description: Ship a release to one of the app's scopes: check the scope and readiness, preflight first, real deploy only on approval, follow the deployment, verify. Use when the user says deploy, ship, publish to prod/staging, or asks why a deploy failed.
---

# Deploying

A deploy always ships a **release** (a tag) to a **scope** (a named destination with a kind and a criticality). No scope, no deploy. `deployments_create` defaults to `dry_run=true`, which runs preflight only: tooling, template validation, credentials.

1. Locally `projects_get`; hosted `apps_context` or `apps_list` then `apps_get`. `[deploy] target` must exist; if not, use the add-cloud skill.
2. `scopes_list` — the scopes with their criticality: on the hosted platform the app's scopes, locally `[[scopes]]` of `platform.toml`. None yet on the platform? `scopes_create` with the name, kind (`web`, `job`, …) and criticality (`test`, `low`, `medium`, `high`, `critical`) the user names, shown first. `scopes_get` reads one; `scopes_update` changes its criticality or kind and `scopes_delete` removes it (both with `scopes_create` need `project.manage`, and a policy can hold them for approval). Show each change first.
3. Pick the release: the tag the user names, else the latest. Criticality decides what a scope takes — `test` and `low` take candidates (`-rc.N`), stable and hotfix releases; `medium` and above take stable and hotfix only. A candidate aimed at `prod` will be refused; say so before calling.
4. Readiness for that release and scope — hosted: `releases_readiness`; locally: `deployments_readiness`. `blocked` means the deploy will fail there: show each failing check with its `fix` and stop. Hosted with no row for the scope: `releases_recheck`; it waits for the check and answers the release's readiness.
5. `deployments_create` (dry run) with `stage` = the scope's name and `version`. A `409` means the readiness is blocked — report the checks and stop.
6. On approval, `deployments_create` with `dry_run=false`. Hosted, a deploy always runs on the worker: the tool follows it and answers with the results; `background=true` answers `queued` at once. Follow a deployment with `deployments_wait` (it answers `finished` false while it still runs, so call again), `deployments_status` and `deployments_logs` (`after` = the last line read). Report the URL.
7. A `409` saying `frozen` means a freeze blocks the destination: name it (`deployments_freezes`) and stop. `waiting for approval: <id>` means an approver must decide it (`deployments_approvals`, `deployments_decide`): say so and stop. Pass `reason` when the tool takes one.
8. `apps_diagnose` afterwards and report status; `deployments_list` shows what arrived per target and scope (`live_version`, `stale` for one running too long) and whether it was verified at the destination; `deployments_get` reads one deployment. A deploy needs `app.release` and a `release`-scoped token. Nothing here tears a deployment down: that stays on the CLI. A delivery made outside the platform is written down with `deployments_record`.

The deploy is dispatched, never started by a release or a tag. A deploy starts only when the platform dispatches the target's workflow with `workflow_dispatch` (inputs `version`, without the `v`, and `registry`) on an existing release tag. A workflow triggered by `release: published` or `push: tags` starts a deploy by creating a release, which breaks the rule: never write one. A pipeline that deploys on its own from a release is observed, not run, by the platform.

## Example

```
User: "deploy 0.3.1 to staging"
→ `scopes_list` → `releases_readiness` → `deployments_create(stage="staging", version="0.3.1")` dry run → show → yes → `deployments_create(dry_run=false)` → `deployments_wait` until `finished` → `apps_diagnose`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
