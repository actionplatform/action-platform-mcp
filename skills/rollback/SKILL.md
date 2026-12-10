---
name: rollback
description: Return a deployed target to a previous version: state the version, get a yes, roll back, verify. Use when a release broke production, or the user asks to go back, revert a deploy or restore the previous version.
---

# Rolling back

Destructive: it changes what is live. `rollback` exists on both servers (hosted: with the app `id`); `rollback_prompt` gives the steps for a target that cannot roll back natively.

1. `diagnose` — current status and version. Hosted: `list_deployments` for what was live before.
2. Say the version it will return to (`to_version`, or "previous" when omitted). Wait for a yes.
3. `rollback` (pass `reason` when asked why). Some targets cannot roll back natively and say so — relay the instruction (usually: check out the previous tag and deploy) or call `rollback_prompt`.
4. A `409` saying `frozen` means a freeze blocks the destination: name it (`list_freezes`) and stop. `waiting for approval: <id>` means an approver must decide it (`list_approvals`, `decide_approval`): say so and stop. Pass `reason` when the tool takes one.
5. `diagnose` again and report.

## Example

```
User: "prod is broken, go back"
→ `diagnose(stage="prod")` → "return to 0.3.0?" → yes → `rollback(stage="prod", to_version="0.3.0", reason="login 500")` → `diagnose`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
