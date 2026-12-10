---
name: insights
description: Read how the organization is doing: deploy frequency, lead time, failures, security posture and activity across projects. Use when the user asks for metrics, a status overview, trends or which apps need attention. Remote server.
---

# Insights

Read-only, remote server.

1. `insights` with the `section` the question needs: `overview` (KPIs with deltas, weekly prod deploys, what needs attention, project scorecard), `delivery` (DORA metrics, lead time by stage, release cadence, CI health) or `risk` (production vulnerabilities by severity, SLA, aging, governance). `period` is 7, 30 or 90 days, compared with the same number of days before; `project` narrows it, omitted it is the whole organization. Tables are paginated (`page`, `per_page`).
2. Durations are seconds and rates 0–1: say them in days or percent. `collecting` names figures with no data yet: say so rather than guessing.
3. Members see only their teams' projects; `risk.by_team` is for owners and admins. No figure is per person; do not present one that way.
4. Point at what needs attention — failing deploys, apps with critical findings, stale releases — and the skill that handles it: deploy, security, release-notes.

## Example

```
User: "how are we shipping?"
→ `insights(section="delivery", period=30)` → "12 prod deploys, change failure rate 8%" → offer `diagnose` on the app that failed.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
