# Changelog

SpecFlow follows semantic versioning. The version lives in `.claude-plugin/plugin.json`; bump it
and add an entry here for every release, so plugin installs update only when it changes.

## 0.5.0 — 2026-12-31

### Added

- `context-trim`: turns off the plugins, skills, MCP servers and connectors a project doesn't need,
  for that project only. A bundled read-only script reports what loads, its context cost, and how
  often the project's past sessions used it; the skill proposes a list and applies it on approval as
  overrides in `.claude/settings.local.json` (or the project's `.codex/config.toml`). `audit` writes
  nothing and `restore` undoes it. `specflow-setup` and `context-manager` mention it in their reports.

## 0.4.0 — 2026-12-07

### Added

- GitLab and Jira trackers alongside GitHub. Any non-local tracker is now **issue mode**: a shared
  model (`tracker/references/issue-mode.md`: body sections, statuses, write protocol, `import`) plus
  one mapping file per provider (`github.md`, `gitlab.md`, `jira.md`). Jira keys (`PROJ-42`) are the
  ID there; domains are epics, statuses map onto the project's workflow at setup, and body sections
  use headings because Jira drops HTML comments.
- Each tracker records its `access` path: `gh`, `glab`, `acli`, or `mcp:<server>`. The tracker uses
  only that path and never ships or calls a client of its own; a `github` block without `access`
  keeps using `gh`.

### Changed

- `specflow-setup` targets Claude Code and Codex. For an issue tracker it looks for a CLI, MCP
  server, connector or skill the user already has, verifies it reaches the project, and records it;
  with none it says what to add and leaves the backlog local. It installs nothing.
- Copilot CLI and OpenCode worker installs are no longer part of setup; copy `agents/` by hand there.
- Skills say "issue mode" instead of "GitHub mode", and ID examples include Jira keys.

## 0.3.0 — 2026-12-06

### Changed

- GitHub mode uses the issue number as the feature or bug ID (`#42`) instead of a made-up
  `F###`/`DEF-###` title prefix. Titles carry the name only; `create` takes the ID from GitHub, so the
  next-ID scan and collision check are gone. Branches and run directories use the bare number
  (`feature/42-expense-approval`).
- The tracker owns IDs: a new **IDs** section defines the display, path-safe and link forms per
  mode, and every other skill passes the ID through as the tracker returns it. Commit and PR text
  cites the link form (`owner/name#42` when issues live in another repo) and never a closing keyword.
- `import` gives each issue a new number, keeps `Imported from F013` in the body so old references
  still resolve through `get`, and reports the old → new mapping. Existing GitHub-mode backlogs
  keep their prefixed titles until edited; `get` by issue number works on them unchanged.

## 0.2.0 — 2026-12-03

### Added

- Per-role worker models in `.specflow/specflow.json` (`"models": {"validator": {"model": "haiku",
  "effort": "low"}}`). On Claude Code, every orchestrating skill passes the role's `model` and
  `effort` at dispatch (`run-log`), so the plugin's agent files stay untouched and plugin updates keep
  working. Unpinned roles inherit the session model.
- **Doc drift** notes: when an approved change contradicts D01-D08, implementation reports it in its
  final summary (`301`, `901`, `coder`) instead of editing the doc.
- An **Altitude** rule in `102`-`107`: decisions only, an explicit leave-out list, a rough length
  cap, and reruns that touch only the sections whose decisions changed.

### Changed

- `specflow-setup` now does only what a project needs: the backlog tracker (local or GitHub, with
  import), `.specflow/AGENTS.md` plus an optional pointer in root `CLAUDE.md`/`AGENTS.md`, optional
  model pins, and the five workers for Codex, Copilot CLI, or OpenCode. It no longer asks
  project-local or user-wide (it is always project), refreshes official docs, plans routing and
  depth, or runs live tests. Per-tool references collapse into `references/workers.md`.
- `.specflow/AGENTS.md`: implementation, test, cleanup, and defect work never edits D01-D08 or
  `context/`; only a `1xx` run or an explicit user request does. Existing projects keep their file;
  rerun `specflow-setup` to add the new section.
- Tracker `import` merges into `.specflow/specflow.json` instead of overwriting it.

## 0.1.0 — 2026-12-03

First versioned release. Earlier installs tracked the latest commit.

### Added

- `tracker` skill: the one owner of the backlog. `.specflow/specflow.json` picks `local` (default:
  D10, D11 and feature folders) or `github` (one GitHub issue per feature and bug, a
  `domain:<slug>` label per domain, sub-issues for broken-down features, blocked-by links, driven
  by `gh`).
- `specflow-setup` asks local or GitHub, creates the labels and issue templates, and imports an
  existing local backlog (dry run first; no way back to local).

### Changed

- Features are grouped by **domain** instead of capability: a stable area of the product, named as
  a noun (Customer, Events; in a plugin repo, each plugin), with a slug and no ID or status. `110`
  and the D10 template use domains; import maps old `C###` capability sections to domains. A feature
  too big for one iteration becomes a parent feature with sub-features, each with its own F-ID.

- `110`, `201`, `202`, `301`, `302`, `501`, `502` and `901` read and write the backlog through
  `tracker`. In GitHub mode the overview and scenarios live in the feature issue's body, and a
  checkbox per scenario replaces the `@status_*` tags.
- `402` only returns its triage note; `502` records it and makes every defect update, in both modes.
- `901`'s `implementation-log.jsonl` moves to its temp run directory and is no longer committed. In
  GitHub mode it closes the feature issue on the local merge and stops if an issue write fails.
- Workers never read the backlog: the orchestrator puts the scenario and overview text they need in
  the brief.
