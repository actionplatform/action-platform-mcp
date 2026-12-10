---
name: push-project
description: Create the remote repository for a generated project and push it, only after the user confirms owner, name and visibility. Use when a locally scaffolded project has no remote yet. Hosted platform: `apps_init` and `apps_add` create the repository instead.
---

# Pushing a project

`projects_push` creates a repository other people can see. It is never implicit.

1. `projects_get` — read `name` and `github_owner`. The repository will be `<github_owner>/<name>`. With no `github_owner`, `projects_push` refuses: ask the user which account or organization owns it, and generate again with `projects_init(owner=…)`.
2. Say exactly that: owner, name, private unless the user asked for public. Ask for a yes.
3. On yes, `projects_push` with `private` as agreed (`private=false` only on the user's word). It initializes git, installs the hooks, commits `chore: bootstrap ...` on the default branch (the one exception the hooks allow) and pushes. Report the remote URL.
4. From here on, every change starts with the start-branch skill — the hooks refuse commits on `main`.
5. Deploy workflows in the repo skip themselves until `AWS_DEPLOY_ROLE_ARN` (and `AMPLIFY_APP_ID` for Amplify) exist as GitHub environment secrets; point the user to `DEPLOY.md` and `requirements/` for the IAM role.

Never call `projects_push` in the same turn as `projects_init` without an explicit yes.

## Example

```
User: "push it to GitHub"
→ `projects_get` → "acme/shop, private. OK?" → yes → `projects_push(private=true)` → report remote URL.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
