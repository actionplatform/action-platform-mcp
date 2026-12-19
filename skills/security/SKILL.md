---
name: security
description: Scan a project for vulnerabilities and secrets, read the findings, and open a fix pull request. Use when the user asks about security, vulnerabilities, CVEs, leaked secrets or a failing trivy check. Remote server.
---

# Security

Remote server. Scanning needs `app.sync`; the fix pull request needs `app.flow`.

1. `security_list` with the `project` (from `projects_list`) and `filter`: `all`, `prod` (running in a production scope), `fixable` or `fixed`. It lists known vulnerabilities (OSV.dev) per package with severity, the apps and where each runs, the fixed version and the status per app: `open`, `fix_merged` (release it), `released` (deploy it to `deploy_to`). `scanned_at` null means it was never scanned.
2. `security_scan` scans every app of the project now (needs `app.sync`; lockfiles are read through the code host's API, no clone). It waits for the scan and answers the vulnerabilities as `security_list` does; one still running after fifteen minutes answers its `status`, and `security_list` shows the result once it ends.
3. Show what to fix first: in production, then a fix available, then severity. Group by app.
4. `security_fix` (`filter`, `vuln`, `app`) returns the brief that makes any coding agent fix them, for a finding the dependency bump cannot fix.
5. `security_open` with the `project` and `app` opens the pull request on its code host with the vulnerable dependencies bumped and lockfiles regenerated; an open fix pull request is returned as it is, otherwise the platform opens one and the answer names it and what was left unfixed. Show what it will do and wait for a yes.
6. What the bump cannot fix goes to the ai-fix skill (`pull_requests_fix`, `kind=security`).
7. `security_settings` and `security_branches` (needs `org.manage`) read repository settings and default-branch protection through the connected code host (`host`: `github`, `gitlab` or `bitbucket`). `security_configure` turns `delete_branch_on_merge` and `allow_auto_merge` on or off across the repositories, a dry run until `apply` is true and held for approval when the repository-settings policy is on. `security_defaults` reads and `security_standardize` replaces the organization's default written on a repository when its app is added or imported; existing repositories keep theirs. Show the dry run and wait for a yes before `apply`.
8. A secret found in code is already exposed: tell the user to revoke it first; a pull request only removes it from the tree.

## Example

```
User: "any critical vulnerabilities in prod?"
→ `security_list(project="payments", filter="prod")` → 2 critical in `api`, fix available → yes → `security_open(project="payments", app="api")`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
