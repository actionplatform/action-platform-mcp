---
name: orient
description: Find out who the token is, which organization, projects and apps it reaches, and what it may do. Use when a session starts on a hosted platform, when the user asks what is available, or before any action when the app is unknown. Remote server.
---

# Orienting

Read-only. Start here whenever the app or the permission is unknown.

1. `whoami` — the person, the organization, the role, the token's scope and reach. A scope below what the next step needs (`read` < `write` < `release` < `admin`) means stop and say which one is needed.
2. `current_context` — when the checkout is a platform app, which one. Otherwise `list_organizations`, `list_projects` and `list_apps`; pass `organization` when the token spans several.
3. `app_info` for one app: branch, last version, whether the clone is clean. `sync_app` first when about to audit, edit or release.
4. For a brief to hand to an agent: `project_context_prompt` (project) or `app_context_prompt` (app).
5. Say what the user can do next and which skill covers it: start-branch, release, deploy, manage-access, manage-members, security.

## Example

```
User: "what can I do here?"
→ `whoami` → `list_projects` → `list_apps` → "token is `write`, you can branch and open PRs; release needs `release`."
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
