---
name: context-trim
description: >
  Turn off the plugins, skills, MCP servers and connectors a project doesn't need, for that project
  only, so they stop taking up context. Use for "trim context", "clean up unused skills",
  "which plugins does this project need", or "too many connectors loaded here".
argument-hint: "[audit|trim|restore]"
---

# Context Trim

For human-facing Markdown, prefer headings and labeled bullets; use tables only for compact comparisons.
Keep required structured syntax unchanged.

Compare what loads in this project with what the project uses, then switch off the rest here. Every
change is a project-level override: nothing is uninstalled, signed out, or changed in other projects.

**Modes**
- `trim` (default): audit, propose, apply on the user's yes.
- `audit`: Steps 1–3 only; writes nothing.
- `restore`: turn named items, or everything, back on (see Restore).

Run in the **main, interactive session**. If invoked headlessly, do `audit` and return the proposal.

**Boundaries**
- Write only `.claude/settings.local.json` (Claude Code) or `.codex/config.toml` (Codex) in this
  project. Never edit user-level settings, `~/.claude.json`, or a plugin's or skill's own files.
- Change only the override keys named in Step 4. Never touch `permissions` or hooks.
- `settings.local.json` is personal. Write the shared `.claude/settings.json` only if the user asks
  for a team-wide choice.

---

## Steps

- [ ] **Step 1: Inventory.** On Claude Code run, from the project root:

  ```bash
  python3 <this skill's directory>/scripts/inventory.py .
  ```

  It is read-only and reports each enabled plugin (always-on tokens, hook count, uses), each personal
  and project skill (state, approximate tokens, uses), each MCP server or connector (status, uses),
  and what is already off. `uses` counts real calls in this project's saved sessions, git worktrees
  included. If it fails, build the list from `claude plugin list --json` and `claude mcp list` and
  say that usage is unknown. On Codex, see Codex below.

- [ ] **Step 2: Learn what the project needs.** Read `AGENTS.md`/`CLAUDE.md`, the README, package
  and build manifests, `.mcp.json`, CI config, `.specflow/specflow.json`, and `.specflow/docs/` D02
  (architecture) where present. Note languages, frameworks, services, and planned work.

- [ ] **Step 3: Classify and propose.** Put every item that is on in one group:
  - **Keep**: used here, or it matches the project's stack or planned work. Zero uses is not enough
    to turn off something that fits.
  - **Turn off**: no uses here **and** no link to the stack or planned work (Python skills in a
    TypeScript repo, a mail connector in a library).
  - **Ask**: the evidence conflicts or is thin. This covers items used here that no longer fit; few
    or no sessions scanned; general-purpose tools (writing, review, calendar, documents); and
    plugins that work without being called: `hooks` above 0, or no skills or servers of their own.
    Those show zero uses while doing their job.

  Always keep: `specflow` itself; the server or skill behind `access` in `.specflow/specflow.json`;
  anything project guidance, `.mcp.json`, or a kept skill names; project-scope skills, unless the
  user picks one. If a kept plugin depends on another, keep both.

  Show the groups with a short reason per item, collapsing obvious families ("16 Python skills: no
  Python here"). Give the always-on tokens for plugins and skills that would go. For MCP servers give
  no token figure: their tool schemas usually load on demand, so the saving is mostly names and
  server instructions. Settle the **Ask** items, then get one yes for the final list. In `audit`,
  stop here.

- [ ] **Step 4: Apply (Claude Code).** Merge into `.claude/settings.local.json`, keeping every other
  key and entry:
  - **Whole plugin**: `claude plugin disable <name@marketplace> --scope local`. This also removes its
    skills, agents, hooks, and MCP servers. `skillOverrides` has no effect on a plugin's skills, so a
    plugin is all or nothing.
  - **Personal or project skill**: `"skillOverrides": { "<skill folder name>": "off" }`. Use
    `"user-invocable-only"` when the user still wants to type it.
  - **One connector or MCP server**: append `{ "serverName": "<name as listed>" }` to
    `deniedMcpServers`, for example `claude.ai Slack` or `plugin:storage:storage`. Skip servers whose
    plugin is going off, and those already off for this project.
  - **Every claude.ai connector**: `"disableClaudeAiConnectors": true`, only when none is kept.

  ```json
  {
    "enabledPlugins": { "zero-inbox@synced": false },
    "skillOverrides": { "python-packaging": "off" },
    "deniedMcpServers": [{ "serverName": "claude.ai Slack" }]
  }
  ```

  If `git check-ignore -q .claude/settings.local.json` fails and the file is untracked, add it to
  the file `git rev-parse --git-path info/exclude` names. If it is tracked, tell the user.

- [ ] **Step 5: Verify.** Check that the file parses as JSON, then rerun the inventory: disabled
  plugins appear in `plugins_already_off`, skills show their new `state`, and denied servers are
  gone from `mcp_servers`. Report anything that didn't take effect.

- [ ] **Step 6: Report.** What went off, the always-on tokens saved, what was kept despite no use,
  and how to undo it. Tell the user to start a new session: the current one keeps what it loaded.
  `/context` there shows the result. Mention that Claude Code may describe a denied connector as
  "blocked by enterprise policy"; that is this project's own setting, and `/mcp` can't turn it back
  on while the entry is there.

---

## Restore

Read `.claude/settings.local.json`, list the overrides, and confirm which to undo. Run
`claude plugin enable <name@marketplace> --scope local` for plugins; remove the entry from
`skillOverrides` or `deniedMcpServers`, or the `disableClaudeAiConnectors` key. Leave everything else.
A connector the user turned off with `/mcp` comes back through `/mcp`.

---

## Codex

The inventory script covers Claude Code only. List what loads with `codex plugin list` and
`codex mcp list`, or read `~/.codex/config.toml` if those don't return. Usage is unknown, so classify
on project fit and ask more. Overrides go in the project's `.codex/config.toml`, which Codex reads
only in a trusted project and which is often committed; confirm before writing it:

```toml
[plugins."zero-inbox@example-marketplace"]
enabled = false

[mcp_servers.example]
enabled = false
```

`[mcp_servers.<id>]` applies to servers Codex already has configured. List again afterward. If an
override didn't take effect, remove it and report that; don't move it to the user-level config.
