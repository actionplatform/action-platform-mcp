---
name: release
description: Cut a version: preview the next version and changelog with a dry run, publish only on approval. Use when the user says release, tag, cut a version, bump, or ship a candidate.
---

# Releasing

`release` defaults to `dry_run=true`. That is the preview; the real call is a second step.

1. Locally `project_info`; hosted `current_context` or `list_apps`, then `sync_app`, to confirm which app.
2. `release` with the level the user asked for (`patch` unless said otherwise). Show `next` and the `changelog`.
3. Empty changelog or wrong bump means the commits do not follow Conventional Commits — say so and stop.
4. On approval, `release` again with `dry_run=false`. Report the tag.
5. A `409` saying `frozen` means a freeze blocks the release: name it (`list_freezes`) and stop. `waiting for approval: <id>` means an approver must decide it (`list_approvals`, `decide_approval`): say so and stop.

Off `main`/`master` the release is a pre-release `X.Y.Z-rc.N` (GitHub marks it prerelease; publish workflows send it to the test index). Say so when the user is on a feature or develop branch. On a hosted platform `release` takes `branch`: name `main` to cut the stable version after the pull request merged, or a feature branch for an rc — the clone must be clean, and the dry run reports `branch` and `prerelease` so the user sees which one they get. On a hosted platform the release runs as a job that the tool follows; one still running after fifteen minutes answers with its job id, to follow with `job_status` and `job_logs`. A dirty working tree fails the release; tell the user to commit first rather than committing for them. The release commit (`chore(release): X.Y.Z`) is the only non-bootstrap commit the hooks accept on `main`/`develop`; run it from the branch the user releases from — usually `main`, or `develop` on a git-flow release branch.

## Example

```
User: "cut a minor"
→ `release(level="minor")` dry run → show `next`, `changelog` → yes → `release(level="minor", dry_run=false)` → report tag → `release_readiness`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.

After a release is cut on the hosted platform, the worker checks its **readiness** for every scope of the app (configuration, manifests, credentials, permissions, the destination's state — nothing is built). A release cut from a `hotfix/*` branch is a hotfix and may go to any scope; an `-rc.N` version is a candidate and stops at `low`.
