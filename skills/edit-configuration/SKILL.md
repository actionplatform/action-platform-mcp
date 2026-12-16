---
name: edit-configuration
description: Change a hosted app's platform.toml, deploy target or services on the platform's clone, then commit on a git-flow branch and open the pull request in one call. Use when the user wants to edit configuration of a hosted app without a local checkout. Remote server only.
---

# Editing configuration on a hosted platform

Remote only (`action-platform mcp --remote`). Every edit lands in the platform's clone of the app; nothing reaches the code host until `branches_commit`.

1. `apps_sync`, then `apps_get`: note `branch` and whether the clone is clean. A dirty clone means someone else's edits are pending — stop and say so.
2. Read before writing: `apps_manifest` for `platform.toml`, `templates_list` for the clouds and services that fit the app's `type` and `language` (each entry names its `source`).
3. Make the change: `apps_configure` with the full file, `apps_cloud` with the target (and `source` for a custom repository), or `apps_service` with name and provider. Several edits can precede one commit.
4. `branches_commit` with a Conventional Commit message. On `main`, `master` or `develop` pass `branch_kind` (`chore` for configuration) and `branch_code` — the changes move to `<kind>/<code>` — and `pull_request=true` to push and open the PR. On a work branch the commit is pushed; open the PR with the open-pull-request skill when the work is done.
5. `apps_apply` (`project`, `app`, optional `overlay`, `mode`, `release`, `scope`) is the web app's Apply dialog: it applies a deploy target's overlay and starts a change run that opens an issue, commits on `chore/<issue>-<slug>` and opens the pull request. `manual` stops there (merge with `pull_requests_merge`, then `releases_create`, `deployments_create`); `automatic` merges it through the same gates and with `release` cuts a patch release, then with `scope` deploys it once readiness passes. It needs `app.configure` and `app.flow`, and `app.release` for `automatic` or `release`. `apps_change` (`run_id`) reads how the run stands. Show what it will do and wait for a yes.
6. Report the branch, the commit sha and the pull request URL. The role must allow `app.configure`; a refused call names the missing permission.

When the change touches a workflow: A deploy starts only when the platform dispatches the target's workflow with `workflow_dispatch` (inputs `version`, without the `v`, and `registry`) on an existing release tag. A workflow triggered by `release: published` or `push: tags` starts a deploy by creating a release, which breaks the rule: never write one.

## Example

```
User: "add Postgres to app X"
→ `apps_sync` → `apps_get` → `apps_service(service="postgres", provider="aws-rds")` → `branches_commit(message="feat(services): add postgres", branch_kind="feature", branch_code="42", pull_request=true)`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
