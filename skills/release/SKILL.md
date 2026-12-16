---
name: release
description: Cut a version: preview the next version and changelog with a dry run, publish only on approval. Use when the user says release, tag, cut a version, bump, or ship a candidate.
---

# Releasing

`releases_create` defaults to `dry_run=true`. That is the preview; the real call is a second step.

Hosted it needs `app.release` and a `release`-scoped token.

1. Locally `projects_get`; hosted `apps_context` or `apps_list`, then `apps_sync`, to confirm which app.
2. `releases_create` with the level the user asked for (`patch` unless said otherwise). Show `next` and the `changelog`.
3. Empty changelog or wrong bump means the commits do not follow Conventional Commits — say so and stop.
4. On approval, `releases_create` again with `dry_run=false`. Report the tag.
5. A `409` saying `frozen` means a freeze blocks the release: name it (`deployments_freezes`) and stop. `waiting for approval: <id>` means an approver must decide it (`deployments_approvals`, `deployments_decide`): say so and stop.

Off `main`/`master` the release is a pre-release `X.Y.Z-rc.N` (GitHub marks it prerelease; publish workflows send it to the test index). Say so when the user is on a feature or develop branch. `releases_create` also takes `component`: one of the app's `platform.toml` components, tagged `<component>/vX.Y.Z`; without it the repository is released. A branch that lacks commits of the stable branch is refused, the dry run included, with the missing commits listed: `branches_sync` brings them in. On a hosted platform `releases_create` takes `branch`: name `main` to cut the stable version after the pull request merged, or a feature branch for an rc — the clone must be clean, and the dry run reports `branch` and `prerelease` so the user sees which one they get. On a hosted platform the release runs as a job that the tool follows; one still running after fifteen minutes answers its `status`, and `releases_list` shows the release once it ends. A dirty working tree fails the release; tell the user to commit first rather than committing for them. The release commit (`chore(release): X.Y.Z`) is the only non-bootstrap commit the hooks accept on `main`/`develop`; run it from the branch the user releases from — usually `main`, or `develop` on a git-flow release branch.

Creating a release or pushing a tag never starts a deploy: the deploy is a separate step the platform dispatches on that tag (the deploy skill). A deploy starts only when the platform dispatches the target's workflow with `workflow_dispatch` (inputs `version`, without the `v`, and `registry`) on an existing release tag. A workflow triggered by `release: published` or `push: tags` starts a deploy by creating a release, which breaks the rule: never write one.

## Example

```
User: "cut a minor"
→ `releases_create(level="minor")` dry run → show `next`, `changelog` → yes → `releases_create(level="minor", dry_run=false)` → report tag → `releases_readiness`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.

After a release is cut on the hosted platform, the worker checks its **readiness** for every scope of the app (configuration, manifests, credentials, permissions, the destination's state — nothing is built). A release cut from a `hotfix/*` branch is a hotfix and may go to any scope; an `-rc.N` version is a candidate and stops at `low`.
