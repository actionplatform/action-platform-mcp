---
name: merge-and-sync
description: Merge a pull request, bring develop back in sync, protect branches and track work with issues. Use when the PR is approved and the user says merge, when develop is behind main after a release, or when branch protection is in question. Remote server.
---

# Merging and syncing

Remote server. Merging needs `app.release`; each call is a dry run until told otherwise.

1. `branches_issue` when the work has no issue: its `number` is the `code` for `branches_start`.
2. `pull_requests_merge` with `id` and the pull request `number` — dry run first; the real merge is added to the agent session of the work on its own, and with no hook it takes the `session_id` of the session you opened with `agent_sessions_create`; close that session with `agent_sessions_close` when the work ends. It merges only when the pull request is open, not a draft, CI is green on its head, the reviews the base requires are in and git-flow passes; `problems` lists what blocks it. The method comes from the app's git-flow rules (merge for promotions, squash otherwise). Show the dry run, wait for a yes, then repeat with `dry_run=false`; it runs as a job. GitHub and GitLab only. A merge into the default branch can be held: `waiting for approval: <id>` (approvals-and-freezes skill); a new commit on the pull request cancels the request.
3. After a `release/*` or `hotfix/*` merge into `main`, `branches_sync` (dry run by default) lists what `develop` lacks and the `chore/sync-<main>-<sha>` branch it would open; with `dry_run=false` it opens the back-merge pull request, which the platform merges itself in auto mode once the gates pass.
4. `branches_protection` shows whether the code host enforces git-flow, rule by rule (`native`, `check` or `inactive` with the reason) and the `drift` from the policy. `branches_protect` (needs `app.configure`) sets no direct push, force push or deletion, and merges only through a pull request whose checks pass; it changes who can push to the repository, so show `drift` and ask first. Held for approval when the policy holds app settings changes. A protected branch refuses direct commits by design.
5. `branches_list`, `apps_commits`, `apps_tags` and `releases_list` read the history without changing it.

## Example

```
User: "merge PR 57"
→ `pull_requests_merge(id=…, number=57)` dry run → no `problems` → yes → `pull_requests_merge(id=…, number=57, dry_run=false)` → `branches_sync` when the branch was a release.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
