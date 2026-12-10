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

### Claude plugin directory

The Claude plugin directory reads a plugin from the root of a branch and accepts only Markdown, JSON, YAML and images: no scripts, no symlinks, no `AGENTS.md`. A workflow builds that tree on every change to the default branch and force-pushes it to the `claude-plugin` branch: `skills/`, `LICENSE` and the files in `directory/` (manifest with listing metadata, icon, a `.mcp.json` that starts `uvx` directly, README), with the version of `.claude-plugin/plugin.json`. Submit that branch; never commit to it.

```bash
python3 scripts/claude_plugin.py build /tmp/claude-plugin     # build and validate locally
python3 scripts/claude_plugin.py check /tmp/claude-plugin --listing   # also requires the privacy and terms URLs
python3 scripts/claude_plugin.py drift                         # the Claude and Codex manifests agree on the version
```

The directory build cannot use the Node launcher, so its server entry needs `uv` on the client's PATH. The manifest points the privacy policy and terms of service at `https://actionplatform.io/privacy` and `https://actionplatform.io/terms`.

### Codex

`.codex-plugin/plugin.json` and `.agents/plugins/marketplace.json` describe the same plugin for Codex; point the client at this repository.

### Any client

Add to `.mcp.json` (needs [`uv`](https://docs.astral.sh/uv/)):

```json
{ "mcpServers": { "action-platform": { "command": "uvx", "args": ["--from", "action-platform[mcp]", "action-platform-mcp"] } } }
```

Or point the client at the launcher shipped here, which finds `uvx` for you and explains what is missing when it cannot:

```json
{ "mcpServers": { "action-platform": { "command": "node", "args": ["/path/to/action-platform-mcp/scripts/launch.js"] } } }
```

### Launcher

The Claude Code plugin starts the server through `scripts/launch.js` (needs Node.js, which Codex and most Claude Code installs already have). It takes the first of these that exists:

1. `ACTION_PLATFORM_MCP_COMMAND`, a full command line such as `action-platform mcp` or `C:\Tools\uv\uvx.exe --from "action-platform[mcp]" action-platform-mcp`
2. `uvx` on PATH
3. `uv tool run` on PATH
4. an installed `action-platform` (`pip install "action-platform[mcp]"`), run as `action-platform mcp`
5. `uvx` in `~/.local/bin`, `~/.cargo/bin`, `%APPDATA%\Python\Python3*\Scripts` or `%LOCALAPPDATA%\Programs\Python\Python3*\Scripts`

When none exists it writes what is missing and how to install it to stderr and exits non-zero. Codex and any other client that does not run the plugin's `.mcp.json` keep `uvx`; set `ACTION_PLATFORM_MCP_COMMAND` through the launcher, or put the full path to `uvx` in `command`.

### Windows

`uv` is not preinstalled on Windows. Install it so it lands on PATH, then restart the client:

```powershell
winget install astral-sh.uv
# or
powershell -c "irm https://astral.sh/uv/install.ps1 | iex"
```

`pip install uv` puts `uvx.exe` in `%APPDATA%\Python\Python3XX\Scripts`, which is not on PATH by default. The launcher finds it there; for other tools add that folder to PATH.

Already ran `pip install "action-platform[mcp]"`? Skip `uv` and set `ACTION_PLATFORM_MCP_COMMAND=action-platform mcp`, or use `{"command": "action-platform", "args": ["mcp"]}` in `.mcp.json`.

### Loading the plugin

A client reads its MCP configuration when a session starts. After `/plugin install`, or after a change to the launcher's environment such as `ACTION_PLATFORM_MCP_COMMAND`, the tools show up in a new session: close the client and open it again.

Check that the client reached the server, with the name `claude mcp list` prints for it:

```bash
claude mcp get <name>      # scope, command, and whether the client reached the server
```

`Status: ✓ Connected` means the server started and answered; a failure names the command that did not start, and [Troubleshooting](#troubleshooting) says what to do with it. Inside a session `/mcp` lists the servers and reconnects one that failed.

The server does not send `notifications/tools/list_changed`: it assembles its tools once, when it starts, and never changes them afterwards. Tools of a plugin installed with `action-platform plugin install` appear after the server restarts, which a new session does. The same note is in [use_mcp.md](https://github.com/actionplatform/action-platform/blob/master/docs/use_mcp.md#loading-the-server).

### Troubleshooting

**`CONNECTION_CLOSED` / "Connection closed" in `/mcp`.** The server process did not start, almost always because the launcher was not found. Run the launcher by hand to see the real message:

```bash
node /path/to/action-platform-mcp/scripts/launch.js
```

It prints what is missing and how to fix it. The launcher tries, in order: `ACTION_PLATFORM_MCP_COMMAND`, `uvx`, `uv tool run`, a Python that can import `action_platform` (`py -3`, `python`, `python3`, then the Windows install folders) started with `-m action_platform.mcp`, `action-platform` on PATH, and `uvx` in well-known folders. If the server dies within 3 seconds, the launcher prints its error and names the launcher it used. Install `uv` (see [Windows](#windows) or `curl -LsSf https://astral.sh/uv/install.sh | sh`), or set `ACTION_PLATFORM_MCP_COMMAND`, then reconnect with `/mcp`. If `node` itself is not found, install Node.js or use the `uvx` entry from [Any client](#any-client).

**`action-platform is installed without the MCP extra`.** `pip install action-platform` does not include the MCP server. Install the extra with the same Python the launcher names, then reconnect with `/mcp`:

```bash
python -m pip install "action-platform[mcp]"
```

**Windows: "An Application Control policy has blocked this file" (Smart App Control).** Windows refuses to run `action-platform.exe` and `uvx.exe`. The launcher does not need them when a Python with `action_platform` is installed: it runs `python -m action_platform.mcp`, which Smart App Control allows. Install the extra as above (`py -3 -m pip install "action-platform[mcp]"`), update the plugin with `/plugin`, and reconnect with `/mcp`. To force a launcher, set `ACTION_PLATFORM_MCP_COMMAND`, for example `py -3 -m action_platform.mcp`.

## Layout

| Path | What |
|---|---|
| `skills/` | 17 skills: `platform-rules` (git-flow always, tools only, ask before anything leaves the machine, stop on refusal) and the tasks, preview first (`scaffold-project`, `install-platform`, `push-project`, `start-branch`, `open-pull-request`, `release`, `deploy`, `rollback`, `diagnose`, `add-cloud`, `add-service`, `edit-configuration`, `fix-gitflow`, `manage-access`, `manage-members`, `adopt-organization`) |
| `.claude-plugin/` | Claude Code plugin and marketplace manifests |
| `.codex-plugin/`, `.agents/plugins/` | Codex plugin and marketplace manifests |
| `directory/` | what the Claude plugin directory build adds to `skills/`: manifest with listing metadata, icon, `.mcp.json`, README |
| `scripts/claude_plugin.py` | builds and validates the `claude-plugin` branch tree, and checks the manifests' versions agree |
| `.mcp.json` | the server entry the plugins reference |
| `scripts/launch.js` | launcher the entry runs: finds `uvx`, `uv` or a Python with `action_platform`, checks the `mcp` extra, fails with a fix when it cannot |
| `test/` | launcher tests (`node --test test/launch.test.js`) and `claude_plugin` tests (`python3 -m unittest discover -s test -p "test_claude_plugin.py"`) |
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
