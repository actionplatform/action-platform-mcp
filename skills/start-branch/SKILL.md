---
name: start-branch
description: Start work on a git-flow branch: pick the kind from what the user is doing, derive the code from the issue, let `branches_start` choose the base. Use when the user starts any change, fix or task, before editing files.
---

# Starting a branch

Never work directly on `main`, `master` or `develop`; the hooks refuse it anyway.

1. Pick the kind from the intent, not from the words: new capability → `feature`; bug found in development → `bugfix`; bug in production that must ship now → `hotfix`; preparing a version → `release` (code is the version, e.g. `1.4.0`); everything else by Conventional Commit type: `chore`, `docs`, `refactor`, `test`, `ci`, `perf`. `branches_rules` lists them.
2. Code is the issue or ticket the user named (`42`, `PROJ-123`). Ask when there is none — a branch without a code is not allowed.
3. Slug is optional: two or three words, `branches_start` normalizes them.
4. `branches_start`. It checks out `develop` (or the default branch when there is no develop; `main` for hotfix/release), pulls, creates and pushes. Locally it also takes `from_ref` (branch from `<base>` or `origin/<base>` without checking the base out) and `worktree` (a path: the branch goes into a new git worktree and the current checkout stays as it is; the answer carries `worktree`). Hosted: the same tool acts on the platform's clone; `branches_checkout` switches it to an existing branch. Commits made in a local checkout reach the code host with `branches_push`; hosted it checks git-flow first and opens or updates the pull request.
5. The branch joins the agent session of the work: automatically when a hook recorded one, otherwise open it first with `agent_sessions_create` and pass its id as `session_id` to `branches_start` (the platform-rules skill). Report branch and base. On this branch `releases_create` cuts `X.Y.Z-rc.N` pre-releases for testing; the stable version comes after the merge into `main`. When the work is done, the open-pull-request skill closes the loop. No issue yet: `branches_issue` opens one on the app's repository and its `number` is the code. A dirty tree or an existing name comes back as an error — relay it, do not stash or delete for the user.

## Example

```
User: "fix the login bug, issue 42"
→ kind `bugfix`, code `42` → `branches_start(kind="bugfix", code="42", slug="login")` → report `bugfix/42-login` from `develop`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
