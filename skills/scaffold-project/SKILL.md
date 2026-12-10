---
name: scaffold-project
description: Create a new project from the templates matrix: pick type, stack and template from `list_matrix`, generate, never push. Use when the user wants a new API, MCP server, library, docs site, job or empty project.
---

# Scaffolding a project

Local only. Pushing and clouds are separate skills.

1. `list_matrix`. Never guess a type, stack or template name. When the user names another repository, pass it as `source` (`url[@ref]` locally; the source's name on a hosted platform) and keep the same value on every later call. A plain repository is one template — the new project is a copy of it — while one with an `index.toml` is a catalog.
2. Map the request to a leaf: an HTTP API or MCP server is `web`; a package is `library`; a docs site is `docs`; a browser extension is `plugin`; "just the config" is `empty`.
3. When the stack has one template, omit `template` — the default is used. When there are several, ask which unless the user named one.
4. Ask the licence — `mit`, `apache-2.0` or `none` (no `LICENSE`, the default) — and confirm the owner; never assume either. `init_project` (hosted: `init_app`, which also needs the `project` from `list_projects` and creates the repository at once, private unless the user asked for public — confirm first) with `type`, `stack`, `name`, `ci` (`github` unless told), `license`, `owner` when the user named one (locally it defaults to the account of this machine's host credentials, and the answer says which owner and author were used) and the same `source` if one was used. Leave `cloud` empty here; use the add-cloud skill if a target was named.
5. Report the path and `project_info`. Mention that nothing was pushed.
6. Once the repository is initialized (push-project skill does it), the CLI installs git hooks into `.git/hooks` and git-flow is enforced locally. Further work goes through the start-branch skill.

## Example

```
User: "new FastAPI service called billing"
→ `list_matrix` → web / python / fastapi → ask licence → `init_project(type="web", stack="python", name="billing", ci="github", license="none")` → `project_info`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
