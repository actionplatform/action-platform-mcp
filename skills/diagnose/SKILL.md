---
name: diagnose
description: Check health, status and URL of a deployed project without changing anything. Use when the user asks if something is up, why it is failing, what version is live, or after any deploy or rollback.
---

# Diagnosing

Read-only.

1. Locally `project_info` for the target and stage in play; hosted `current_context` or `list_apps`, then `app_info`.
2. `diagnose` (hosted: `diagnose` with the app `id`) with the `stage` the user cares about; local default follows the branch and needs a `[deploy] target`. Hosted adds `list_deployments` for what arrived and whether it was verified.
3. Report `status`, `url` and `details`. If `ok` is false, suggest the next step: `deploy` for a failed rollout, `rollback` when the last release broke it, the add-cloud skill when no target is set, `DEPLOY.md` when credentials are missing. Hosted failures also have `deploy_fix_prompt`.

## Example

```
User: "is prod up?"
→ `diagnose(stage="prod")` → report `status`, `url`; `ok=false` → `list_deployments` → propose rollback.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
