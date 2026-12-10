---
name: fix-gitflow
description: Diagnose and repair a branch that violates git-flow (wrong name, bad commit messages, commits on a protected branch) before it reaches a pull request. Use when `branches_audit` reports problems, a hook refused a commit, or a pull request was refused.
---

# Fixing git-flow violations

1. `branches_audit`. Each problem names what is wrong; `branches_rules` explains the rule.
2. Wrong branch name: `git branch -m <kind>/<code>-slug` keeps the commits. Propose the name; rename only on approval.
3. Commits directly on `main`/`develop`: move them — `branches_start` from the same base, then `git cherry-pick` the commits and reset the protected branch to origin. Explain that this rewrites the local protected branch and get a yes.
4. Non-conventional messages: `git rebase -i` to reword, or `git commit --amend` for the last one. Show the new messages before rewriting; never rewrite commits already pushed to a shared branch without saying so.
5. Hosted: `branches_audit` with the app `id` and `branches_fix` give the repair steps; `branches_protection` shows whether the branch is protected and `branches_protect` sets it (show the change, ask first).
6. Missing hooks (violations got through): `projects_hooks`, then re-run `branches_audit` until it reports ok.

## Example

```
User: "the PR was refused"
→ `branches_audit` → problems: `branch name`, `commit message` → propose `git branch -m feature/42-login` → yes → rename → `branches_audit` ok → open-pull-request skill.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
