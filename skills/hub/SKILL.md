---
name: hub
description: Search, publish and install the skills, plugins and assets an organization keeps in its hub (the dashboard calls it Registry). Use when the user wants to find a skill, publish a skill folder, or install one for Claude or another client.
---

# Hub

Remote server. Search needs `hub.read`, publish needs `hub.publish`, install needs `hub.read`. `hub_publish` and `hub_install` default to `dry_run=true`.

1. `hub_search` (`query`, `kind` = `skill`, `plugin` or `asset`, `scope` = `organization`, `project` or `app`, `target` such as `claude`) lists the items the caller reaches, each with its newest version, quality score and declared targets. Items outside the caller's projects are not listed.
2. Publishing: `hub_publish` takes a local folder (`path`) or an inline package (`files`), never both, with its manifest (`SKILL.md`, `plugin.json` or `asset.json`) at the root. The dry run lints the package with the rules the platform applies on upload and reads the item and its newest version; nothing is sent. `version` defaults to the manifest's and must be above the newest published one; `targets` defaults to the ones a skill declares; `project` and `app` publish for them instead of the organization. Show the findings and the version, wait for a yes, then call again with `dry_run=false`.
3. A rejected quality gate, a version that is not newer or a refusal from the platform (permission, quota) is reported as it is; fix the package and run the dry run again, never around the gate.
4. Installing: `hub_install` (`item` from `hub_search`, `version` = the newest not yanked by default, `target` = `claude` for a skill and `local` for a plugin or asset, `scope` = `user` or `project` for a skill, `path`, `force`) writes on the machine the server runs on. The dry run answers the platform's plan (version, size, sha256, files), the destination and whether it exists. With `dry_run=false` the download is checked against the planned sha256 first; an existing folder is replaced only with `force`, which needs its own yes. A plugin installs through pip, an asset needs `path`.
5. Report what was installed or published and where.

## Example

```
User: "install the pdf skill for claude"
→ `hub_search(query="pdf", kind="skill")` → `hub_install(item="pdf", target="claude")` dry run → show destination → yes → `hub_install(item="pdf", target="claude", dry_run=false)`.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
