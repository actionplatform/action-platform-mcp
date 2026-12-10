---
name: adopt-app
description: Install the platform into one existing repository, preview what changes, then adopt it. Use when the user brings a single repository (not a whole organization) or asks which apps could be adopted. Remote server.
---

# Adopting one app

Remote server. For a whole GitHub organization use the adopt-organization skill.

1. Needs `project.manage`. `suggest_adoption` with the app `id` asks the organization's AI provider (Settings, AI; refused while off) to read its CI, build manifests and `platform.toml` and propose `type`, `language` and `ci`, each with why, confidence and the files it cites. It answers a `job_id`: follow it with `job_status`, then call again with `job`. Nothing is applied: show the proposal.
2. `preview_install` with the `project` (and `apps`, `type`, `ci`, `language`, or `overrides` per app with what the user accepted) starts the install dry run on the worker: each repository is cloned fresh and nothing is written. Follow the job with `job_status`.
3. `install_plan` (`job` defaults to the newest) — per app the state (`missing`, `installed`, `update`, `pr_open`, `failed`), the files created and kept, the warnings, the CI detected, and for `update` each changed setting. Show it.
4. Warn what changes for the team: Conventional Commits, `<kind>/<code>` branches, no direct commits on protected branches.
5. `adoption_prompt` with the app `id` returns the brief that makes any coding agent install the platform locally with the CLI and bring it back through git-flow. Or, hosted, `add_app` with `install_type` and `install_ci`, then `commit_changes` on a `chore/<code>` branch with `pull_request=true` (install-platform skill).
6. A private repository whose clone answers 401: `set_app_host` with the right code host, then `test_connection`; `connection_fix_prompt` explains a failing one.

## Example

```
User: "adopt the apps of payments"
→ `preview_install(project="payments")` → `job_status` → `install_plan` → show created/kept → yes → `adoption_prompt(id=…)` → follow the brief.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
