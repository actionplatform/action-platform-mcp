---
name: insights
description: Read how the organization is doing: deploy frequency, lead time, failures, security posture and activity across projects. Use when the user asks for metrics, a status overview, trends or which apps need attention. Remote server.
---

# Insights

Read-only, remote server.

1. `metrics_delivery` with the `section` the question needs: `overview` (KPIs with deltas, weekly prod deploys, what needs attention, project scorecard), `delivery` (DORA metrics, lead time by stage, release cadence, CI health) or `risk` (production vulnerabilities by severity, SLA, aging, governance). `since` is `7d`, `30d` or `90d` (default `30d`), compared with the same span before; `section` defaults to `delivery`; `project` narrows it, omitted it is the whole organization. Tables are paginated (`page`, `per_page`).
2. Durations are seconds and rates 0–1: say them in days or percent. `collecting` names figures with no data yet: say so rather than guessing.
3. Members see only their teams' projects; `risk.by_team` is for owners and admins. No figure is per person; do not present one that way.
4. Point at what needs attention — failing deploys, apps with critical findings, stale releases — and the skill that handles it: deploy, security, release-notes.

## Example

```
User: "how are we shipping?"
→ `metrics_delivery(section="delivery", since="30d")` → "12 prod deploys, change failure rate 8%" → offer `apps_diagnose` on the app that failed.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
