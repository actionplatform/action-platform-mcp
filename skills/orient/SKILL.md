---
name: orient
description: Find out who the token is, which organization, projects and apps it reaches, and what it may do. Use when a session starts on a hosted platform, when the user asks what is available, or before any action when the app is unknown. Remote server.
---

# Orienting

Read-only. Start here whenever the app or the permission is unknown.

1. `organizations_whoami` — the person, the organization, the role, the token's scope and reach. A scope below what the next step needs (`read` < `write` < `releases_create` < `admin`) means stop and say which one is needed.
2. `apps_context` — when the checkout is a platform app, which one. Otherwise `organizations_list`, `projects_list` and `apps_list`; pass `organization` when the token spans several.
3. `apps_get` for one app: branch, last version, whether the clone is clean. `apps_sync` first when about to audit, edit or release.
4. For a brief to hand to an agent: `projects_prompt` (project) or `apps_prompt` (app).
5. Say what the user can do next and which skill covers it: start-branch, release, deploy, manage-access, manage-members, security.

## Example

```
User: "what can I do here?"
→ `organizations_whoami` → `projects_list` → `apps_list` → "token is `write`, you can branch and open PRs; release needs `releases_create`."
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
