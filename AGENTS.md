# AGENTS.md

Rules an agent or a contributor follows in this repo. Added by `action-platform install`; keep it current.

## Commits

[Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/): `type(scope)!: description` — `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. One commit per concern; stage files explicitly — never `git add .`. Enforced by `.githooks/` and CI.

## Branches

Git-flow: work on `<kind>/<code>[-slug]` started with `action-platform branch <kind> <code>`. Kinds: `feature bugfix hotfix release support chore docs refactor test ci perf`. Never commit on `main`, `master` or `develop`; `feature`/`bugfix` merge into `develop`, `release`/`hotfix` into `main` and `develop`.

## Platform

`platform.toml` declares the project; `action-platform release` cuts versions from `LAST_VERSION`; `action-platform gitflow` audits a branch before a pull request.

## Generated branch

`claude-plugin` is built by `.github/workflows/publish-claude-branch.yml` from `skills/` and `directory/` and force-pushed. Never commit to it; change the sources. Bump the version in `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json` together: `python3 scripts/claude_plugin.py drift` fails when they differ.

## Agent sessions

Every run on the Action Platform ends up as an agent session. The hooks in `hooks/hooks.json` open and close it where they run, and the platform adds your git-flow actions to your open session on the app. Without a hook, call `agent_sessions_create` once when the work starts, pass its id as `session_id` on the actions that take it, and call `agent_sessions_close` when the work ends.

## Platform feedback

When the Action Platform itself fails the work — a platform tool errors or answers wrongly, a refusal gives no reason you can act on, a capability is missing, or a platform flow takes far more calls than it should — call `feedback_send`. It is only for Action Platform bugs and gaps: never for this repository, your code or anyone's apps. Put no tokens, names of people, organizations, projects or apps, or repository URLs in it.

## No AI references

Never mention AI or AI tools in commit messages, pull request or issue text, code, comments, documentation, templates or skills: no Claude, Claude Code, Codex, Gemini, ChatGPT, Copilot, no `Co-Authored-By` trailer for an AI, no "Generated with", no "AI-assisted" badge.
