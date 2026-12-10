---
name: security
description: Scan a project for vulnerabilities and secrets, read the findings, and open a fix pull request. Use when the user asks about security, vulnerabilities, CVEs, leaked secrets or a failing trivy check. Remote server.
---

# Security

Remote server. Scanning needs `app.sync`; the fix pull request needs `app.flow`.

1. `project_security` with the `project` (from `list_projects`) and `filter`: `all`, `prod` (running in a production scope), `fixable` or `fixed`. It lists known vulnerabilities (OSV.dev) per package with severity, the apps and where each runs, the fixed version and the status per app: `open`, `fix_merged` (release it), `released` (deploy it to `deploy_to`). `scanned_at` null means it was never scanned.
2. `scan_project_security` queues a scan now; it answers job ids, follow them with `job_status`, then read `project_security` again.
3. Show what to fix first: in production, then a fix available, then severity. Group by app.
4. `security_fix_prompt` (`filter`, `vuln`, `app`) returns the brief that makes any coding agent fix them, for a finding the dependency bump cannot fix.
5. `open_security_fix_pr` with the `project` and `app` opens the pull request on its code host with the vulnerable dependencies bumped and lockfiles regenerated; an open fix pull request is returned as it is, otherwise a `job_id` to follow. Show what it will do and wait for a yes.
6. What the bump cannot fix goes to the ai-fix skill (`fix_with_ai`, `kind=security`).
7. A secret found in code is already exposed: tell the user to revoke it first; a pull request only removes it from the tree.

## Example

```
User: "any critical vulnerabilities in prod?"
→ `project_security(project="payments", filter="prod")` → 2 critical in `api`, fix available → yes → `open_security_fix_pr(project="payments", app="api")` → `job_status`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
