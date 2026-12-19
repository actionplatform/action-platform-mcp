---
name: manage-members
description: Invite people, create teams, set organization and team roles, assign teams to projects, cancel invitations, remove people. Use when the user talks about members, teams, roles, invites or who belongs where. Remote server only.
---

# Managing members

These tools exist on the remote server (`action-platform mcp --remote`) and need `org.manage` or `team.manage` with an `admin`-scoped token that is not limited to a project or app. A refusal names the missing role or scope: relay it and stop.

Roles come in two layers:

- Organization role: `owner`, `admin`, `member`.
- Team role (only for a `member`): `maintainer`, `deployer`, `developer`, `viewer`. A `member` sees only the projects their teams own.

1. `organizations_whoami`, then `members_list`, `teams_list` and `members_invitations` — who is there, with which role, and who is invited.
2. Inviting: say the email, the organization `role`, and for a `member` the `teams` as `[{team_id, role}]`; wait for a yes; then `members_invite`. The platform emails the `link` when it has SMTP; otherwise give the user the `link` from the answer — the person opens it and signs in or signs up with that email. Only an owner invites an owner.
3. Teams and projects: `teams_create`, `teams_add`, `teams_role`, `teams_remove`; `projects_create`; `projects_assign` gives a team the project. Show the change and wait for a yes.
4. `members_cancel` with the id from `members_invitations`; the link stops working.
5. `teams_remove` takes someone off one team and leaves them in the organization. `members_remove` ends the membership — every project and team here — and leaves the account. `organizations_leave` removes the token's own person: ask first. Name the person and what they lose, and ask first. Only an owner removes an owner.
6. `members_role` changes the organization role. Access on the organization's services (GitHub, CI, error tracking) is the `manage-access` skill: offboarding someone everywhere is `access_offboard` there.

## Example

```
User: "add bia as developer on the payments team"
→ `teams_list` → show `bia`, team `payments`, role `developer` → yes → `members_invite(email=…, role="member", teams=[{team_id, role:"developer"}])`.
```

Rules that always apply — tools only, ask before anything changes, stop on refusal: see the `platform-rules` skill.
