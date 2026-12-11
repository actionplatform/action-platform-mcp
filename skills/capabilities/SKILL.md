---
name: capabilities
description: Find which tool or flow covers a task, and check the MCP server itself. Use when the task is not clear, a tool the user mentions is missing or deprecated, the tools look out of date, or the user asks what the platform can do.
---

# Capabilities and server health

Read-only, on both servers.

1. `capabilities` lists every tool grouped by domain (`orient`, `organization`, `apps`, `git_flow`, `release`, `deploy`, `ci`, `access`, `security`, `hub`, `observe`) with a one-line summary and whether each writes, plus the usual flows ("ship a change", "cut and deploy a release", "undo a deploy", "understand a failing deploy"). `domain` narrows it; `include_deprecated=true` also lists the old names that still answer. Pick the tool from here instead of guessing a name.
2. `mcp_doctor` checks the server: its version, how many tools it serves and how many are deprecated names; on the hosted server also that the platform answers (organization role, token scope) and that the client is recent enough. A `warn` or `fail` is reported as it is.
3. Names without a resource, such as a bare verb, are deprecated aliases of the `resource_verb` tools (`apps_list`, `releases_create`, `deployments_create`): use the name `capabilities` gives. Missing tools usually mean the server is older than the client: restart it with `uvx --refresh --from "action-platform[mcp]" action-platform-mcp --remote`.
4. A server started with `--toolsets` loads only the domains named, plus orientation (`capabilities`, `mcp_doctor`, `feedback_send`). A tool that is missing there is in another domain: say so rather than reaching for another route.
5. The server also serves the resources `mcp://capabilities`, `mcp://glossary` (what scope, stage, criticality, release, readiness, freeze, approval and hub mean) and `mcp://whats-new` (the tools each version added).
6. A tool that is broken or missing for the task: the send-feedback skill.

## Example

```
User: "can the platform roll back one service?"
→ `capabilities(domain="deploy")` → `deployments_rollback`, `deployments_brief` → the rollback skill.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
