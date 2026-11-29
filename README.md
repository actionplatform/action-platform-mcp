<p align="center">
  <img src="https://raw.githubusercontent.com/actionplatform/action-platform/master/docs/assets/icon.svg" alt="Action Platform" width="120">
</p>

<h1 align="center">Action Platform for AI agents</h1>

<p align="center">
  <strong>Scaffold, release and deploy from Claude Code, Codex or Cursor — with skills that keep the agent from pushing or deploying before you approve.</strong>
</p>

<p align="center">
  <a href="https://pypi.org/project/action-platform/"><img alt="MCP server" src="https://img.shields.io/pypi/v/action-platform?style=flat-square&logo=pypi&logoColor=white&label=server&color=2ea44f"></a>
  <a href="https://github.com/actionplatform/action-platform-mcp/blob/master/LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-blue?style=flat-square"></a>
</p>

---

An agent with access to your repositories and your cloud can do a week of platform work in a minute — and skip every rule while doing it. This repository puts the [Action Platform](https://github.com/actionplatform/action-platform) MCP server inside AI coding clients: Claude Code, Codex, Cursor and anything else that speaks MCP, together with 17 skills that make the agent follow git-flow, reach the platform only through its tools, preview first and ask before anything leaves the machine.

## What you get

- **The platform as tools.** The MCP server's operations — scaffold, branch, pull request, release, readiness, deploy, rollback, diagnose, access and members — available to the agent, locally or against your hosted platform.
- **17 skills.** `platform-rules` (git-flow always, tools only, ask before anything leaves the machine, stop on refusal) and one per task, each previewing before it acts. See [Layout](#layout).
- **Manifests for each client.** Claude Code plugin and marketplace, Codex plugin and marketplace, and the `.mcp.json` entry every other client reads.

## Install

The server itself lives in the main repository and installs from PyPI:

```bash
pip install "action-platform[mcp]"
action-platform mcp                 # stdio
action-platform mcp --http          # http://127.0.0.1:8765/mcp
```

### Claude Code

```bash
/plugin marketplace add actionplatform/action-platform-mcp
/plugin install action-platform@action-platform
```

### Codex

`.codex-plugin/plugin.json` and `.agents/plugins/marketplace.json` describe the same plugin for Codex; point the client at this repository.

### Any client

Add to `.mcp.json`:

```json
{ "mcpServers": { "action-platform": { "command": "uvx", "args": ["--from", "action-platform[mcp]", "action-platform-mcp"] } } }
```

## Layout

| Path | What |
|---|---|
| `skills/` | 17 skills: `platform-rules` (git-flow always, tools only, ask before anything leaves the machine, stop on refusal) and the tasks, preview first (`scaffold-project`, `install-platform`, `push-project`, `start-branch`, `open-pull-request`, `release`, `deploy`, `rollback`, `diagnose`, `add-cloud`, `add-service`, `edit-configuration`, `fix-gitflow`, `manage-access`, `manage-members`, `adopt-organization`) |
| `.claude-plugin/` | Claude Code plugin and marketplace manifests |
| `.codex-plugin/`, `.agents/plugins/` | Codex plugin and marketplace manifests |
| `.mcp.json` | the server entry the plugins reference |
| `.app.json` | app catalog metadata |

## Rules

Every skill follows [`skills/platform-rules`](skills/platform-rules/SKILL.md): git-flow always, the platform only through the tools (never its API or the code host directly), an explicit yes before anything leaves the machine, stop on refusal. The MCP server states the same rules in its instructions.

Tools, prompts, local vs remote mode and permissions: [docs/use_mcp.md](https://github.com/actionplatform/action-platform/blob/master/docs/use_mcp.md) in the main repository.

## How it fits in Action Platform

[Action Platform](https://github.com/actionplatform/action-platform) is a web app, a CLI and an MCP server on one core. This repository is the MCP server's front door for AI clients: the manifests and skills, not the server. Against a hosted platform the tools know who you are, which app the current directory is and what your token may do; cloud and service plugins such as [apx-aws-lambda](https://github.com/actionplatform/apx-aws-lambda) and [apx-dokploy](https://github.com/actionplatform/apx-dokploy) add their own tools.

## Contributing

Git-flow branches (`<kind>/<code>[-slug]`) and Conventional Commits, one pull request per change; the repository rules are in [`AGENTS.md`](AGENTS.md) and the main repository's [CONTRIBUTING.md](https://github.com/actionplatform/action-platform/blob/master/CONTRIBUTING.md).

## License

Apache 2.0 — see [LICENSE](LICENSE).
