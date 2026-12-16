---
name: add-cloud
description: Attach or switch the deploy target of a project with a cloud overlay (docker, aws/amplify, aws/lambda and other plugin clouds). Use when the user wants to deploy somewhere new, change cloud, or `projects_get` shows no `[deploy] target`.
---

# Adding a cloud

1. `projects_get` — note `type` and `language`; `templates_list` shows which clouds accept them. Clouds with a deploy target (`aws/lambda`) come from plugins (`plugin install aws-lambda`) and appear in the matrix once installed; the overlay is one `template.yaml` and a `Makefile` that runs `ap-build package` — every web project serves HTTP on `$PORT`, so no per-language files.
2. `apps_cloud` (hosted: `apps_cloud`) with the cloud name — and `source` when the cloud comes from a custom templates repository, the same one that generated the project. It writes deploy files and sets `[deploy] target`, replacing any previous one.
3. If the overlay refuses the project (type or language unsupported), say which clouds do fit instead of retrying blindly.
4. Files were written to the working tree, not committed. If the project is already under git-flow, this belongs on a branch (`branches_start` with kind `chore`), then a Conventional Commit such as `chore(deploy): add aws/lambda overlay`. On a hosted platform `branches_commit` does branch, commit, push and pull request in one call (`branch_kind="chore"`, `branch_code`, `pull_request=true`).
5. Report what was added: `DEPLOY.md` explains setup; `requirements/` holds the least-privilege IAM policy for AWS clouds.

The overlay's workflow is deployed only by dispatch. A deploy starts only when the platform dispatches the target's workflow with `workflow_dispatch` (inputs `version`, without the `v`, and `registry`) on an existing release tag. A workflow triggered by `release: published` or `push: tags` starts a deploy by creating a release, which breaks the rule: never write one.

## Example

```
User: "deploy this to AWS Lambda"
→ `projects_get` → `templates_list` → `apps_cloud(cloud="aws/lambda")` → on a `chore/<code>` branch commit `chore(deploy): add aws/lambda overlay`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
