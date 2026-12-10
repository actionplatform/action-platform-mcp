---
name: release-notes
description: Write and read release notes and fix what blocks a release or deploy. Use when the user asks what changed in a version, for a changelog, or why a release is not ready for a scope. Remote server.
---

# Release notes and readiness

Remote server.

1. `app_releases` and `app_tags` — the versions that exist.
2. `release_notes` with `id` and the `tag` (e.g. `v1.4.0`): notes for the app's users written by the organization's AI provider (needs `app.release` and AI turned on in Settings, AI) from the conventional changelog, the commits, the pull requests and issues behind them. Each bullet cites its sources; one that cites none is dropped and listed in `dropped`; a breaking change is always there with its migration. It defaults to `dry_run=true`: show `body`, then on a yes call again with `dry_run=false` and `job` to write it as the body of the tag's release on the code host (audited; `CHANGELOG.md` is never changed). A run still going after five minutes answers `job_id`: call again with `job`. Empty or odd notes mean the commits did not follow Conventional Commits: say so.
3. `release_readiness` for the version and scope: `blocked` lists each failing check with its `fix`. `readiness_fix_prompt` gives the steps. After fixing, `recheck_readiness`, follow the job with `job_status`, read `release_readiness` again.
4. `deploy_fix_prompt` for a deploy that failed; `rollback_prompt` for returning to a previous version.
5. A scope that does not exist yet is `create_scope` (deploy skill); `migrate_name` renames an app on the platform: preview and a yes first.

## Example

```
User: "write the notes for v0.4.0"
→ `app_releases` → `release_notes(id=…, tag="v0.4.0")` dry run → show `body` → yes → `release_notes(…, dry_run=false, job=…)`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
