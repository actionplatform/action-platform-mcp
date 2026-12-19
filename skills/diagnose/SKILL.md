---
name: diagnose
description: Check health, status and URL of a deployed project without changing anything. Use when the user asks if something is up, why it is failing, what version is live, or after any deploy or rollback.
---

# Diagnosing

Read-only.

1. Locally `projects_get` for the target and stage in play; hosted `apps_context` or `apps_list`, then `apps_get`.
2. `apps_diagnose` (hosted: `apps_diagnose` with the app `id`) with the `stage` the user cares about; local default follows the branch and needs a `[deploy] target`. Hosted adds `deployments_list` for what arrived and whether it was verified.
3. Report `status`, `url` and `details`. If `ok` is false, suggest the next step: `deployments_create` for a failed rollout, `deployments_rollback` when the last release broke it, the add-cloud skill when no target is set, `DEPLOY.md` when credentials are missing. Hosted failures also have `deployments_fix`.

## Example

```
User: "is prod up?"
→ `apps_diagnose(stage="prod")` → report `status`, `url`; `ok=false` → `deployments_list` → propose rollback.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
