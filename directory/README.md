# Action Platform for Claude

Scaffold, release and deploy from Claude with the [Action Platform](https://github.com/actionplatform/action-platform) MCP server and 17 skills that keep the agent inside git-flow: tools only, a preview first, an explicit yes before anything leaves your machine, a stop on any refusal.

## Requirements

[`uv`](https://docs.astral.sh/uv/) on the PATH of the client. The plugin starts the server with `uvx --from "action-platform[mcp]" action-platform-mcp`.

## What you get

- The platform's operations as tools: scaffold, branch, pull request, release, readiness, deploy, rollback, diagnose, access and members.
- `platform-rules` and one skill per task, each previewing before it acts.
- Local mode on the repository you have open, or hosted mode against your platform after `action-platform login`.

## More

Tools, prompts and permissions: [docs/use_mcp.md](https://github.com/actionplatform/action-platform/blob/master/docs/use_mcp.md). Source and launcher for other clients: [action-platform-mcp](https://github.com/actionplatform/action-platform-mcp). Issues: [actionplatform/action-platform](https://github.com/actionplatform/action-platform/issues).

This branch is generated from `directory/` and `skills/` on the default branch; changes go there, never here.
