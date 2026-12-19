---
name: open-pull-request
description: Turn the current branch into a pull request: audit git-flow, preview target, title and body, open it only after the user approves. Use when work on a branch is done and the user says open a PR, send for review or merge.
---

# Opening a pull request

1. `pull_requests_propose`. It audits git-flow (use the fix-gitflow skill when it refuses), picks the target from the rules — `feature`/`bugfix`/… → `develop` (or the default branch), `release`/`hotfix` → `main` — and drafts title and body from the commits, grouped like the changelog.
2. Show head → base, the title and the body. Adjust `title` or `base` on request; `base` must still be allowed by git-flow.
3. On approval, `pull_requests_open` with the same arguments (`draft=true` when the user wants a draft). The branch is pushed first if it is not on origin yet. A pull request that already exists for the branch is returned instead of failing.
4. The pull request is added to the agent session of the work on its own; with no hook, pass the `session_id` of the session you opened with `agent_sessions_create` to `pull_requests_open`. Report the URL. CI runs `code-quality`, `commits`, `gitflow` and `trivy` on it.
5. Hosted: `pull_requests_merge` merges it once CI is green, reviews are in, it is not a draft and git-flow passes; it defaults to a dry run and needs `app.release`. Ask before the real merge.
6. For `release`/`hotfix` branches, remind the user a second PR into `develop` follows after the first merges, and that the stable release is cut from `main` after that.

## Example

```
User: "open the PR"
→ `pull_requests_propose` → show `feature/42-login` → `develop`, title, body → yes → `pull_requests_open` → report URL.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
