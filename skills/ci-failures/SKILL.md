---
name: ci-failures
description: Read why a CI run failed and fix it. Use when checks are red on a pull request, a pipeline failed, or the user asks what broke the build. Remote server.
---

# CI failures

Remote server. Starting a run needs `app.flow` and runs whatever the pipeline does, so ask first.

1. `pipelines_link` with `sync=true` — the connected pipeline and its runs. Not connected: the adopt-organization skill connects it with `set_app_ci`.
2. `pipelines_checks` with a branch, a commit sha or a pull request number (default: the default branch) — which checks failed and where.
3. `pipelines_logs` with the run `number` from `pipelines_link` (empty: the latest failed run). `tail=true` reads the end and `limit` caps the answer in bytes (64 KB by default). Quote the decisive lines, not the whole log.
4. `pipelines_fix` (same `number`) gives the repair steps for the failure; the ai-fix skill runs the fix on the platform (`pull_requests_fix`, `kind=ci`). Fix on the app's branch (start-branch skill), commit as a Conventional Commit, push.
5. `pipelines_list` lists the app's pipelines, `pipelines_runs` (`status`, `pipeline`, `limit`) its runs newest first, `pipelines_get` one run live (status, stages, and `waiting` when it is queued) and `pipelines_queue` the CI server's queue.
6. `pipelines_run` with the `ref` (branch or tag) starts the pipeline; `pipelines_retry` (`id`, `number`, optional `job`) runs a run again and needs `app.release` when the job deploys or the run was not on a work branch or an open pull request's head; `pipelines_cancel` asks the CI to stop one (`app.flow`). All three execute what the pipeline does: say so and wait for a yes. GitHub Actions and GitLab CI support retry and cancel; Jenkins and Bitbucket Pipelines refuse with the reason. `list_ci_hosts` and `test_ci_host` answer for a Jenkins that does not respond.

## Example

```
User: "the PR is red"
→ `pipelines_checks` → `commits` failed → `pipelines_logs` → commit message not conventional → `pipelines_fix` → fix → push.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
