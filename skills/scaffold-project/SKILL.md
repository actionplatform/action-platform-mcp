---
name: scaffold-project
description: Create a new project from the templates matrix: pick type, stack and template from `templates_list`, generate, never push. Use when the user wants a new API, MCP server, library, docs site, job or empty project.
---

# Scaffolding a project

Local only. Pushing and clouds are separate skills.

1. `templates_list`. Never guess a type, stack or template name. When the user names another repository, pass it as `source` (`url[@ref]` locally; the source's name on a hosted platform) and keep the same value on every later call. A plain repository is one template — the new project is a copy of it — while one with an `index.toml` is a catalog.
2. Map the request to a leaf: an HTTP API or MCP server is `web`; a package is `library`; a docs site is `docs`; a browser extension is `plugin`; "just the config" is `empty`.
3. When the stack has one template, omit `template` — the default is used. When there are several, ask which unless the user named one.
4. Ask the licence — `mit`, `apache-2.0` or `none` (no `LICENSE`, the default) — and confirm the owner; never assume either. `projects_init` (hosted: `apps_init`, which also needs the `project` from `projects_list` and creates the repository at once, private unless the user asked for public — confirm first) with `type`, `stack`, `name`, `ci` (`github` unless told), `license`, `owner` when the user named one (locally it defaults to the account of this machine's host credentials, and the answer says which owner and author were used) and the same `source` if one was used. Leave `cloud` empty here; use the add-cloud skill if a target was named.
5. Hosted, for a brief that makes any coding agent create an app from one template and take its first release to a scope: `templates_prompt` (`type`, `template`, `stack`).
6. Report the path and `projects_get`. Mention that nothing was pushed.
7. Once the repository is initialized (push-project skill does it), the CLI installs git hooks into `.git/hooks` and git-flow is enforced locally. Further work goes through the start-branch skill.

A generated pipeline never deploys on a release or a tag. A deploy starts only when the platform dispatches the target's workflow with `workflow_dispatch` (inputs `version`, without the `v`, and `registry`) on an existing release tag. A workflow triggered by `release: published` or `push: tags` starts a deploy by creating a release, which breaks the rule: never write one.

## Example

```
User: "new FastAPI service called billing"
→ `templates_list` → web / python / fastapi → ask licence → `projects_init(type="web", stack="python", name="billing", ci="github", license="none")` → `projects_get`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
