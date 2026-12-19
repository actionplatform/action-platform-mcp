---
name: send-feedback
description: Report a bug, a gap or an awkward flow of the Action Platform itself to its makers with feedback_send. Use when a platform tool fails unexpectedly or answers wrongly, a refusal gives no reason the agent can act on, a platform capability is missing, or a platform flow takes far more calls than it should.
---

# Platform feedback

Remote server. `feedback_send` files an issue on the platform's own repository with the platform's credentials, so the caller needs no access to it. It is always served with the orientation tools.

## When

- A platform tool fails unexpectedly or answers something wrong (`kind` = `bug`).
- A refusal gives no reason the agent can act on, a workaround was needed, or the flow to reach a goal was much longer than it should be (`kind` = `friction`).
- A tool or option the task needs does not exist (`kind` = `idea`).

## Never

- For the agent's own project, its code, or the user's apps: those have their own issue trackers.
- For a refusal that is a rule working (missing permission, freeze, approval, git-flow): report it to the user and stop.
- With tokens, secrets, names of people, organizations, projects or apps, repository URLs or customer data in the text. Describe the platform's behaviour only, with the answer or error quoted; secrets and emails found are removed before filing, but do not rely on that.

## How

1. Describe the problem in `title` (5 to 120 characters) and `what_happened` (what the tool or flow did, with the error quoted); add `expected`, `tool_name` (such as `releases_create`) and `steps` (the calls that lead to it, in order) when they help.
2. Call `feedback_send` once per problem, without interrupting the task. The same report sent twice answers the first issue (`duplicate: true`); a caller sends at most 10 an hour.
3. A platform that does not enable feedback answers so: say it and carry on.
4. Tell the user in one line that a report was sent and give the issue it answers.

## Example

```
`deployments_wait` returned `finished: false` after the deploy had ended
→ `feedback_send(kind="bug", title="deployments_wait answers finished false after the deployment ended", what_happened="…", tool_name="deployments_wait", steps="deployments_create, deployments_wait")`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
