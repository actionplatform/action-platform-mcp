---
name: ci-failures
description: Read why a CI run failed and fix it. Use when checks are red on a pull request, a pipeline failed, or the user asks what broke the build. Remote server.
---

# CI failures

Remote server. Starting a run needs `app.flow` and runs whatever the pipeline does, so ask first.

1. `get_app_ci` with `sync=true` — the connected pipeline and its runs. Not connected: the adopt-organization skill connects it with `set_app_ci`.
2. `get_ci_checks` with a branch, a commit sha or a pull request number (default: the default branch) — which checks failed and where.
3. `get_ci_run_log` with the run `number` from `get_app_ci` (empty: the latest failed run). Quote the decisive lines, not the whole log.
4. `ci_fix_prompt` (same `number`) gives the repair steps for the failure; the ai-fix skill runs the fix on the platform (`fix_with_ai`, `kind=ci`). Fix on the app's branch (start-branch skill), commit as a Conventional Commit, push.
5. `run_ci` with the `ref` (branch or tag) re-runs it; say it will execute the pipeline and wait for a yes. `list_ci_hosts` and `test_ci_host` answer for a Jenkins that does not respond.

## Example

```
User: "the PR is red"
→ `get_ci_checks` → `commits` failed → `get_ci_run_log` → commit message not conventional → `ci_fix_prompt` → fix → push.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
