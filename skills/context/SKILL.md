---
name: context
description: Read and keep the team's written notes on an app or a project. Use when the user asks what the team knows or decided about an app, wants a note saved, changed or removed, or before working on an app whose conventions are unknown.
---

# Context

Remote server. Notes are Markdown entries kept on an app (`app`, an id from `apps_list`) or on a project (`project`, id or slug); give one of the two.

1. Reading: `context_list` (optionally `tag`), `context_search` (`query`, matched case-insensitively in titles and bodies, optionally `tag`) and `context_get`. They need what reading the app or project needs. The briefs `apps_prompt` and `projects_prompt` carry the entries under *Team context*.
2. Writing: `context_add` and `context_edit` need `app.configure` (developer or higher, a `write` token). `context_remove` also needs the maintainer role or higher. A body is at most 8 KB.
3. Show the title, tags and body before an add or an edit and wait for a yes; name the entry before a remove and wait for a yes.
4. Write what the team stated, nothing the agent assumed. Keep out tokens, passwords and personal data.
5. Read the entries of an app before changing it, and follow the ones that apply.

## Example

```
User: "how do we name migrations in billing?"
→ `context_search(app=…, query="migration")` → quote the entry → answer from it.
```

Rules that always apply — git-flow, tools only, ask before it leaves the machine: see the `platform-rules` skill.
