# Changelog

## v0.7.0 — 2026-12-18

### Features
- **plugin:** ship the agent session hooks in hooks.json (#63) (#64)

### Bug Fixes
- align the platform.toml scope with the hosted platform (#61) (#62)

### Chores
- **release:** bump the plugin manifests to 0.6.2 (#59)

## v0.6.2 — 2026-12-16

### Docs
- **skills:** teach that a deploy is dispatched, never started by a release or a tag (#54)
- link apx-aws in the README (#52) (#53)
- **agents:** forbid AI references (#50) (#51)

### Chores
- **platform:** declare scopes and the deploy target (#56)
- **release:** bump the plugin manifests to 0.6.1 (#48) (#49)

## v0.6.1 — 2026-12-12

### Bug Fixes
- **launcher:** require a current action-platform and drop empty templates variables (#45) (#46)

### Chores
- **release:** bump the plugin manifests to 0.6.0 (#43) (#44)

## v0.6.0 — 2026-12-11

### Docs
- **skills:** sync the skills, README and AGENTS.md with MCP 0.82.0 (#40) (#41)

### Chores
- **release:** bump the plugin manifests to 0.5.1 (#39) (#39)

## v0.5.1 — 2026-12-10

### Bug Fixes
- **skills:** use the canonical resource_verb tool names and the current tool behaviour (#36) (#37)

### Chores
- **release:** bump the plugin manifests to 0.5.0 (#35) (#35)

## v0.5.0 — 2026-12-10

### Features
- **skills:** add skills for the uncovered MCP domains (#28) (#32)
- **skills:** add triggers, examples and freeze handling to existing skills (#29) (#31)

### Docs
- **readme:** document hosted mode, the skills and example prompts (#30) (#33)
- say the plugin's server loads in a new session and how to check it (#26) (#27)

### Chores
- **release:** bump the plugin manifests to 0.4.0 (#24) (#25)

## v0.4.0 — 2026-12-08

### Features
- **plugin:** publish the Claude plugin from a generated claude-plugin branch (#21) (#22)
- **skills:** adopt-organization for import and CI connection
- **skills:** manage-members for invitations and removals
- **skills:** manage-access for the remote access_* tools
- **skills:** platform-rules — git-flow always, tools only, ask before anything leaves the machine, stop on refusal
- skills, plugin and marketplace manifests moved out of action-platform

### Bug Fixes
- **plugin:** prefer a Python with action_platform and pre-flight the mcp extra (#19)
- **plugin:** launch the server through a resolver instead of a bare uvx

### Docs
- **readme:** Smart App Control and the mcp extra troubleshooting (#19)
- **readme:** lead with what it does, how to install it and where it fits (#16)
- **skills:** match the tools after platform 0.43
- **skills:** GitHub access is part of the platform, from the organization's connection
- **skills:** invitations are emailed when the platform has SMTP; import covers GitLab and Bitbucket
- **skills:** owner and licence are the user's; repositories are private by default
- **skills:** access reads the organization's connections; never ask for a token
- **skills:** deploy checks readiness first and follows the job log
- **skills:** access applies need a yes; manage-access in the layout
- **skills:** deploy lands on a scope; readiness before a deploy; clouds from plugins
- rules section and 14 skills
- **skills:** every skill points at platform-rules
- **skills:** add_app and init_app take a project on the hosted platform

### Chores
- **release:** 0.3.2
- **release:** 0.3.1
- plugin 0.2.0
