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

An agent with access to your repositories and your cloud can do a week of platform work in a minute — and skip every rule while doing it. This repository puts the [Action Platform](https://github.com/actionplatform/action-platform) MCP server inside AI coding clients: Claude Code, Codex, Cursor and anything else that speaks MCP, together with 32 skills that make the agent follow git-flow, reach the platform only through its tools, preview first, ask before anything leaves the machine and report the platform's own bugs and gaps back to its makers.

## What you get

- **The platform as tools.** The MCP server's operations — scaffold, branch, pull request, merge, release, readiness, deploy, rollback, diagnose, access, members and teams, approvals and freezes, CI, security, hub, context, logs and metrics — available to the agent, locally or against your hosted platform.
- **32 skills.** `platform-rules` (git-flow always, tools only, ask before anything leaves the machine, stop on refusal) and one per task, each with a "Use when…" trigger, a procedure, an example and a preview before it acts. See [Skills](#skills).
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
{ "mcpServers": { "action-platform": { "command": "uvx", "args": ["--from", "action-platform[mcp]>=0.85.1", "action-platform-mcp"] } } }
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

uvx and `uv tool run` ask for `action-platform[mcp]>=` the minimum library in `MIN_LIBRARY` (`scripts/launch.js`), so a library uvx cached long ago is replaced by a current one instead of running stale. An empty `ACTION_PLATFORM_TEMPLATES`, `ACTION_PLATFORM_TEMPLATES_REF` or `ACTION_PLATFORM_TEMPLATES_REPO` is dropped from the server's environment. Raise `MIN_LIBRARY` together with the `directory/.mcp.json` spec when the plugin needs a newer library.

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

## Local and hosted mode

The server runs in two modes, and a skill says which one it needs.

- **Local** (`action-platform mcp`): acts on the repository in the current directory. Scaffold, branch, release, deploy and rollback run from this machine.
- **Hosted** (`action-platform mcp --remote`): acts on the apps of your platform, with your role and your token's scope. Members, teams, access, approvals, freezes, CI, security, insights and import need it.

The plugin's `.mcp.json` starts the local server. For hosted mode log in once, then add a second entry that appends `--remote` (the launcher passes extra arguments to the server):

```bash
action-platform login <server>
```

```json
{ "mcpServers": { "action-platform-remote": { "command": "node", "args": ["/path/to/action-platform-mcp/scripts/launch.js", "--remote"] } } }
```

With `uvx` only: `{"command": "uvx", "args": ["--from", "action-platform[mcp]", "action-platform-mcp", "--remote"]}`. In a session, start with `organizations_whoami`: it shows the organization, the role and what the token may do (`capabilities` lists every tool by domain). Tools are named `resource_verb`; the older names still answer as deprecated aliases. `--toolsets` (a comma-separated list of `orient`, `organization`, `apps`, `git_flow`, `release`, `deploy`, `ci`, `access`, `security`, `hub`, `observe`) loads only those domains plus orientation, and several `--profile` flags let one server act on several platforms, every remote tool then taking a `profile`. Release, deploy, rollback, merge and the other changes that leave the machine are dry runs until called with `dry_run=false`; the token's scope is `read`, `write`, `release` or `admin`. A call the token cannot make is refused with the missing permission; the agent reports it and stops.

## Skills

| Skill | Use it to | Mode |
|---|---|---|
| `platform-rules` | the rules every task follows | both |
| `orient` | find who you are, what is reachable and what you may do | hosted |
| `capabilities` | find the tool for a task and check the server (`capabilities`, `mcp_doctor`) | both |
| `scaffold-project` | create a project from the templates matrix | local |
| `install-platform` | bring an existing repository onto the platform | both |
| `adopt-app` | preview and adopt one repository | hosted |
| `adopt-organization` | import a GitHub organization and connect its pipelines | hosted |
| `push-project` | create the remote repository and push | local |
| `start-branch` | start a git-flow branch | both |
| `open-pull-request` | audit, preview and open a pull request | both |
| `merge-and-sync` | merge a pull request, sync develop, branch protection | hosted |
| `fix-gitflow` | repair a branch that breaks git-flow | both |
| `release` | preview and cut a version | both |
| `release-notes` | release notes and readiness fixes | hosted |
| `add-cloud` | attach or switch the deploy target | both |
| `add-service` | add a database or storage | both |
| `edit-configuration` | change `platform.toml` on a hosted app | hosted |
| `deploy` | ship a release to a scope | both |
| `rollback` | return to a previous version | both |
| `diagnose` | check health, status and URL | both |
| `approvals-and-freezes` | understand and decide a held change | hosted |
| `ci-failures` | read and fix a failed CI run | hosted |
| `ai-fix` | run Fix with AI on a failed CI run or vulnerabilities | hosted |
| `security` | vulnerabilities, scans and fix pull requests | hosted |
| `insights` | delivery and risk metrics | hosted |
| `observability` | logs, metrics, traces and alerts of a deployed app | hosted |
| `hub` | search, publish and install skills, plugins and assets | hosted |
| `context` | read and keep the team's notes on an app or project | hosted |
| `send-feedback` | report a platform bug or gap with `feedback_send` | hosted |
| `manage-access` | who has access to the organization's services | hosted |
| `manage-members` | invite, roles, remove | hosted |
| `manage-teams` | teams, projects and team roles | hosted |

## Agent session hooks

The plugin ships `hooks/hooks.json`: `SessionStart` runs `action-platform agent-sessions hook start` and `SessionEnd` runs `hook stop`, so a coding session on an app is recorded on the platform once you are logged in. Each hook has a 10-second timeout and always exits 0, also when the CLI is missing or offline. Set `AP_NO_AGENT_HOOKS=1` or run `action-platform agent-sessions hook uninstall` to turn recording off.

While a session is open, the platform adds a branch, commit, push, pull request, merge or issue made without `session_id` to the caller's newest open session on that app. A client that does not run these hooks calls `agent_sessions_create` once when the work starts, passes the id as `session_id` to `branches_start`, `branches_commit`, `branches_push`, `pull_requests_open`, `pull_requests_merge` and `branches_issue`, and calls `agent_sessions_close` when the work ends. The `platform-rules` skill says the same to the agent.

## Try these prompts

- "Create a FastAPI service called orders deployed on AWS Lambda."
- "What would the next release look like?"
- "Why did the deploy stop?" — the agent reads the freeze or the approval that holds it.
- "Which vulnerabilities run in production, and open a fix?"
- "Who can access the payments repositories?"
- "How are we shipping this month?"
- "Is prod erroring? Show the last hour of logs."
- "Find the pdf skill the organization published and install it."

## Layout

| Path | What |
|---|---|
| `skills/` | 32 skills, listed in [Skills](#skills) |
| `.claude-plugin/` | Claude Code plugin and marketplace manifests |
| `.codex-plugin/`, `.agents/plugins/` | Codex plugin and marketplace manifests |
| `directory/` | what the Claude plugin directory build adds to `skills/`: manifest with listing metadata, icon, `.mcp.json`, README |
| `scripts/claude_plugin.py` | builds and validates the `claude-plugin` branch tree, and checks the manifests' versions agree |
| `.mcp.json` | the server entry the plugins reference |
| `scripts/launch.js` | launcher the entry runs: finds `uvx`, `uv` or a Python with `action_platform`, checks the `mcp` extra, fails with a fix when it cannot |
| `test/` | launcher tests (`node --test test/launch.test.js`) and `claude_plugin` tests (`python3 -m unittest discover -s test -p "test_claude_plugin.py"`) |
| `.app.json` | app catalog metadata |

## Platform feedback

When the Action Platform itself fails the agent — a platform tool errors or answers wrongly, a refusal gives no reason it can act on, a capability is missing, or a flow takes far more calls than it should — the agent calls `feedback_send` (the [`send-feedback`](skills/send-feedback/SKILL.md) skill). The tool files an issue on the platform's own repository, so it is only for Action Platform bugs and gaps: never for the agent's project, its code or the user's apps, and the text carries no tokens, names of people, organizations, projects or apps, or repository URLs.

## Rules

Every skill follows [`skills/platform-rules`](skills/platform-rules/SKILL.md): git-flow always, the platform only through the tools (never its API or the code host directly), an explicit yes before anything leaves the machine, stop on refusal. The MCP server states the same rules in its instructions.

Tools, prompts, local vs remote mode, toolsets, profiles and permissions: [docs/use_mcp.md](https://github.com/actionplatform/action-platform/blob/master/docs/use_mcp.md) in the main repository.

## How it fits in Action Platform

[Action Platform](https://github.com/actionplatform/action-platform) is a web app, a CLI and an MCP server on one core. This repository is the MCP server's front door for AI clients: the manifests and skills, not the server. Against a hosted platform the tools know who you are, which app the current directory is and what your token may do; cloud and service plugins such as [apx-aws](https://github.com/actionplatform/apx-aws) and [apx-dokploy](https://github.com/actionplatform/apx-dokploy) add their own tools.

## Contributing

Git-flow branches (`<kind>/<code>[-slug]`) and Conventional Commits, one pull request per change; the repository rules are in [`AGENTS.md`](AGENTS.md) and the main repository's [CONTRIBUTING.md](https://github.com/actionplatform/action-platform/blob/master/CONTRIBUTING.md).

## License

Apache 2.0 — see [LICENSE](LICENSE).
