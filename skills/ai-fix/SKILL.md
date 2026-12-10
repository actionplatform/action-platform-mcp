---
name: ai-fix
description: Run Fix with AI on the platform for a failed CI run or for vulnerabilities a dependency bump cannot fix, and follow the run to a draft pull request. Use when the user asks to fix a failing check or a vulnerability with AI. Remote server.
---

# AI fix

Remote server. It runs an agent on the platform's clone and may change files, so it is gated.

1. Have the failure first: for `kind=ci`, the failed run's number from `get_ci_checks`; for `kind=security`, the vulnerabilities `open_security_fix_pr`'s dependency bump cannot fix (a transitive dependency needing a lockfile change goes through `open_security_fix_pr`, or the open fix pull request via `pull_request`).
2. `fix_with_ai` with the `project`, the `app`, `kind` (`security` or `ci`), and `run` (and `job`) for `ci`. It needs `app.flow`, AI turned on under Settings › AI, and counts against the organization's monthly AI limit. Show the target and wait for a yes.
3. It answers `job_id`, `mode` and `status`; follow it with `ai_fix_run` (`project`, `app`, `job_id`) and `job_logs`: `queued`, `running`, `waiting_ci`, `ready`, `unverified`, `pr_opened`, `no_pr`, `failed`, `cancelled`, with `attempt` of `max_attempts`.
4. In CI mode it commits on `bugfix/<issue>-<slug>` after the git-flow audit and opens a draft pull request labelled `ai-fix`; the app's CI decides: green marks it ready for review, red retries up to three attempts, no CI leaves it `unverified`. It never merges or deploys; the pull request is reviewed by a person.
5. A refusal (role, scope, AI off, freeze) is reported and stops the work.

## Example

```
User: "fix the failing check with AI"
→ `get_ci_checks` → run 118 failed → yes → `fix_with_ai(project="payments", app="api", kind="ci", run=118)` → `ai_fix_run(job_id=…)` until `ready` → review the draft PR.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
