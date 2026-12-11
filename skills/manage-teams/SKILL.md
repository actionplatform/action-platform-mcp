---
name: manage-teams
description: Create teams and projects, put people on teams with a team role, and give a team a project. Use when the user wants a team, a project, or to change who can reach which project. Remote server.
---

# Teams and projects

Remote server; needs `team.manage` or `project.manage` and a token not limited to a project or app. A `member` of the organization reaches only the projects their teams own, with the team role: `maintainer`, `deployer`, `developer` or `viewer`.

1. `teams_list`, `members_list`, `projects_list` — current state and the ids the next calls take.
2. `teams_create` with a `name` (and an optional description); `projects_create` with a name.
3. `teams_add` with `team_id`, `user_id` (from `members_list`) and the team `role`; `teams_role` changes it; `teams_remove` takes them off (they stay in the organization).
4. `projects_assign` with `project_id` and `team_id` gives a team the project. Show team, project and role, wait for a yes. A team membership change can be held for approval: see the approvals-and-freezes skill.
5. Inviting people to the organization is the manage-members skill; their access on GitHub, CI and other services is manage-access.
6. `apps_move` (`project`, `id` or `ids`) moves apps into another project of the organization: a dry run by default, showing each app's project before and after; `dry_run=false` moves, with `project.manage` on the source and the target. Only the project changes: releases, scopes, deployments and the rest stay. Show the dry run and wait for a yes.
7. A refusal names the missing permission: relay it and stop.

## Example

```
User: "give the payments team the billing project"
→ `teams_list` → `projects_list` → "team payments gets project billing. OK?" → yes → `projects_assign`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
