---
name: add-service
description: Add an application dependency (database, storage) to a project as `services/<name>/` with up and link scripts. Use when the app needs Postgres, Redis, S3 or another backing service.
---

# Adding a service

1. `templates_list` — services and their providers.
2. Pick the provider from context: `docker` for local development, `aws-rds`/`aws` when the project deploys to AWS. Ask when neither is clear.
3. `apps_service` (hosted: `apps_service`) with `service` and `provider`, plus `source` when it comes from a custom templates repository. Re-adding the same service replaces its provider.
4. Same as any change: on a `chore` or `feature` branch, committed as `feat(services): add postgres` or similar — never on `main`. Hosted: `branches_commit` with `branch_kind`/`branch_code` and `pull_request=true`.
5. Report the path and how to use it: `./services/<name>/up` provisions, `eval "$(./services/<name>/link)"` loads the env vars the app reads.

## Example

```
User: "I need a Postgres for local dev"
→ `templates_list` → `apps_service(service="postgres", provider="docker")` → commit `feat(services): add postgres` on a branch → `./services/postgres/up`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
