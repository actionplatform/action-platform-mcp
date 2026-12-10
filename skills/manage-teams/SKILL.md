---
name: manage-teams
description: Create teams and projects, put people on teams with a team role, and give a team a project. Use when the user wants a team, a project, or to change who can reach which project. Remote server.
---

# Teams and projects

Remote server; needs `team.manage` or `project.manage` and a token not limited to a project or app. A `member` of the organization reaches only the projects their teams own, with the team role: `maintainer`, `deployer`, `developer` or `viewer`.

1. `list_teams`, `list_members`, `list_projects` — current state and the ids the next calls take.
2. `create_team` with a `name` (and an optional description); `create_project` with a name.
3. `add_team_member` with `team_id`, `user_id` (from `list_members`) and the team `role`; `set_team_member_role` changes it; `remove_team_member` takes them off (they stay in the organization).
4. `assign_project_team` with `project_id` and `team_id` gives a team the project. Show team, project and role, wait for a yes. A team membership change can be held for approval: see the approvals-and-freezes skill.
5. Inviting people to the organization is the manage-members skill; their access on GitHub, CI and other services is manage-access.
6. A refusal names the missing permission: relay it and stop.

## Example

```
User: "give the payments team the billing project"
→ `list_teams` → `list_projects` → "team payments gets project billing. OK?" → yes → `assign_project_team`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
