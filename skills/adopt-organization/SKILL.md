---
name: adopt-organization
description: Bring a GitHub organization onto a hosted platform: preview, import what the user picks, wait for the import, connect each app's pipeline. Use when the user wants to import repositories, teams and people from GitHub, or connect existing Jenkins, GitHub Actions or GitLab CI. Remote server only.
---

# Adopting an organization

Remote server (`action-platform mcp --remote`). Importing and connecting CI servers need `org.manage` with an `admin`-scoped token. Linking an app's CI needs `app.configure`, and starting a run needs `app.flow`.

1. `organizations_whoami`; then `list_hosts` for the GitHub code host and `organizations_candidates` for the organizations it can read. A missing one: give the user `install_url`.
2. `organizations_preview` — show the repositories (`imported_as` means already an app, archived ones are usually left out), the projects (GitHub Projects, GitLab subgroups, Bitbucket projects), the teams (`exists`) and the people with their status (`member`, `user`, `invited`, `invitable`, `invitable_login`, `no_email`) and what `limits` says the host cannot provide. Let the user pick.
3. Say what `organizations_import` will create — one project per repository unless a GitHub project or `project` places it, the apps, the teams, the invitations and the role they get — and wait for a yes.
4. `organizations_import`. It waits for the import and answers what it did; one still running after fifteen minutes answers its `status`, and `apps_list` shows the apps as they arrive. Report the result: projects, apps, teams, invitations (emailed when the platform has SMTP; `members_invitations` has the links) and every skipped entry with its reason.
5. For each app whose pipeline already builds or deploys it:
   - Jenkins: `list_ci_hosts`; none yet → `add_ci_host` with the token in an environment variable the user names and exports (`token_env`), never typed into the chat; `test_ci_host`.
   - `set_app_ci` with the CI server and the job path (or no `ci_host` for GitHub Actions / GitLab CI), then `pipelines_link` with `sync=true` to see its runs. `pipelines_run` starts it — whatever the pipeline does runs, so ask first.
   - A release the pipeline already shipped: `deployments_record` (the deploy skill).
   - A private repository whose clone answers 401: `set_app_host` with the right code host.
6. Imported repositories without `platform.toml` are apps but not on the platform's rules yet. List them and say the platform files are installed one app at a time from the web app.

A pipeline that deploys on `release: published` or `push: tags` is observed, not dispatched; flag it and propose `on: workflow_dispatch` with inputs `version` and `registry`. A deploy starts only when the platform dispatches the target's workflow with `workflow_dispatch` (inputs `version`, without the `v`, and `registry`) on an existing release tag. A workflow triggered by `release: published` or `push: tags` starts a deploy by creating a release, which breaks the rule: never write one.

## Example

```
User: "import our GitHub org"
→ `organizations_whoami` → `organizations_candidates` → `organizations_preview` → user picks → `organizations_import` → `set_app_ci` per app.
```

Rules that always apply — tools only, ask before anything leaves the machine, stop on refusal: see the `platform-rules` skill.
