---
name: rollback
description: Return a deployed target to a previous version: state the version, get a yes, roll back, verify. Use when a release broke production, or the user asks to go back, revert a deploy or restore the previous version.
---

# Rolling back

Destructive: it changes what is live. `deployments_rollback` exists on both servers (hosted: with the app `id`); `deployments_brief` gives the steps for a target that cannot roll back natively.

1. `apps_diagnose` — current status and version. Hosted: `deployments_list` for what was live before.
2. Say the version it will return to (hosted `version`, local `to_version`; the release the target ran successfully before the current one when omitted) and the `target` and `stage` it applies to: only that target in that scope goes back, the others keep what they run. Wait for a yes.
3. `deployments_rollback` is a dry run until `dry_run=false`; hosted it needs `app.release` and a `release`-scoped token and runs through the deploy gates (readiness, criticality) as a job. Pass `reason` when asked why. Some targets cannot roll back natively and say so — relay the instruction (usually: check out the previous tag and deploy) or call `deployments_brief`.
4. A `409` saying `frozen` means a freeze blocks the destination: name it (`deployments_freezes`) and stop. `waiting for approval: <id>` means an approver must decide it (`deployments_approvals`, `deployments_decide`): say so and stop. Pass `reason` when the tool takes one.
5. `apps_diagnose` again and report.

## Example

```
User: "prod is broken, go back"
→ `apps_diagnose(stage="prod")` → "return to 0.3.0?" → yes → `deployments_rollback(stage="prod", to_version="0.3.0", reason="login 500")` dry run → show → yes → `dry_run=false` → `apps_diagnose`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
