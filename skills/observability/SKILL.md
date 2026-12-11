---
name: observability
description: Read the logs, metrics, traces and alerts of a deployed app in one scope. Use when the user asks what the app logged, whether it is slow or erroring, how much CPU or memory it uses, or which alerts are firing.
---

# Observability

Read-only, remote server. Each tool takes the app `id` and a `scope` (a name from `scopes_list`, such as `prod`) and answers per deploy target.

1. `logs_query` (`since` in minutes, at most 1440; `limit` at most 500; `filter`) for a window of logs. `logs_tail` (`after` = the last timestamp, epoch ms, a previous call returned) continues from there; without `after` it gives the last 15 minutes. Quote the decisive lines, not the whole answer.
2. `metrics_query` with `metric` = `cpu`, `memory`, `requests`, `errors` or `latency` and `since` in minutes (at most 1440): one series per target with name, unit and points. Say the unit and the window.
3. `traces_list` and `alerts_list` read the traces and the alerts of the scope.
4. `available: false` with `detail` (for example `no observability source for this app`) means nothing reads that signal for the app: say so and stop. Do not guess figures, do not go to the cloud console or another API.
5. A failing deploy is `deployments_status`, `deployments_logs` and `deployments_fix` (deploy skill), not the runtime logs. Delivery and risk figures across projects are the insights skill.

## Example

```
User: "is prod erroring?"
→ `metrics_query(id=…, scope="prod", metric="errors", since=60)` → `logs_query(id=…, scope="prod", filter="error")` → report the series and the lines.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
