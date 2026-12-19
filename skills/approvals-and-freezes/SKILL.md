---
name: approvals-and-freezes
description: Understand why a deploy, release or rollback is blocked by a freeze or waiting for approval, and decide approvals. Use when a tool answers `frozen` (409) or `waiting for approval: <id>`, or the user asks what is waiting for a decision. Remote server.
---

# Approvals and freezes

Remote server. A freeze blocks changes to a destination for a period; an approval holds a sensitive change until someone with the right role decides it.

1. `deployments_freezes` — active and upcoming freezes: what they cover, until when, who set them. A `frozen` answer names the destination: match it here and report the window. A freeze is not worked around.
2. `deployments_approvals` (`status` default `pending`; `project` narrows) — requests for a deploy, rollback, release, merge to the default branch, team membership change or app settings change, each with who may decide, how many approvals it needs, when it expires, what the approvers were shown (`snapshot`), and `can_decide` / `why_not` for the caller. `waiting for approval: <id>` is the id from here.
3. `deployments_decide` with `id`, `decision` (`approve` or `reject`) and a `note`. Show the request, and wait for an explicit yes. The requester cannot approve their own request while another approver exists: relay the refusal. A request whose release, branch, readiness or head moved is cancelled instead, and an expired one runs nothing.
4. After an approval the held action runs on what the request showed; when it was cancelled, repeat the action (`deployments_create`, `releases_create`, `deployments_rollback`, `pull_requests_merge`) and follow it as usual.

## Example

```
User: "why did the deploy stop?"
→ answer `waiting for approval: 8f2` → `deployments_approvals` → show `snapshot` → yes → `deployments_decide(id="8f2", decision="approve", note="checked staging")`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
