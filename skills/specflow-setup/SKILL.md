---
name: specflow-setup
description: >
  Set up SpecFlow in a project for Claude Code and Codex: choose where the backlog lives (local
  files, GitHub, GitLab or Jira issues) and confirm an already-installed CLI, MCP server, connector
  or skill can reach that tracker, create `.specflow/AGENTS.md`, optionally pin a model per worker
  role, and install the five worker agents for Codex. Use when a user asks to set up, initialize,
  onboard, or reconfigure SpecFlow in a repository.
---

# SpecFlow Setup

For human-facing Markdown, prefer headings and labeled bullets; use tables only for compact comparisons.
Keep required structured syntax unchanged.

Run in the **main, interactive session**: every choice here is the user's. Ask one question at a
time, recommending a default: on Claude Code with its question tool, on Codex with its
user-input tool where the session has one, otherwise in chat. If invoked headlessly, return the
open choices to the caller instead of answering them.

**Scope.** Setup writes project files only: `.specflow/specflow.json`, `.specflow/AGENTS.md`, a
one-line pointer in root guidance (on approval), tracker templates the `tracker` skill's `setup`
names, and, for Codex, worker files in `.codex/agents/`. It does not install applications, CLIs,
MCP servers, connectors or skills, sign anyone in, change tool settings or permissions, run feature
workflows, commit, or push.

**Use what is there.** For an issue tracker, setup finds a way to reach it that the user already
has and records it. It never writes its own client, script, MCP server or skill for a tracker. When
nothing is installed, it says what the user could add and leaves the backlog `local`.

**Reruns.** Read current state before each step and skip what is already in place. An unchanged
rerun writes nothing. Never overwrite a file the user customized without asking.

**Hosts.**
- **Claude Code** — the `specflow@specflow` plugin supplies every skill and all five workers
  (`specflow:<role>`), so Steps 1–4 are all a Claude Code project needs. Workers inherit the
  session model unless Step 4 pins one.
- **Codex** — the `specflow@specflow` Codex plugin (or a skills install) carries the skills but not
  the workers; Step 5 adds them.

---

## Steps

- [ ] **Step 1: Inspect.** Find the repo root (`git rev-parse --show-toplevel`), then read
  `.specflow/specflow.json`, `.specflow/AGENTS.md`, root `AGENTS.md`/`CLAUDE.md`, and whether
  `.specflow/docs/D10-*`, `D11-*`, or `.specflow/features/*/` exist. Detect which hosts the project
  uses: Claude Code (`claude plugin list` shows `specflow`, or a `.claude/` folder) and Codex
  (`codex plugin list`, `.codex/`, or `[plugins."specflow@specflow"]` in `.codex/config.toml` or
  `~/.codex/config.toml`). Ask the user to confirm the list. Report, but don't delete, standalone
  SpecFlow skill or agent copies that duplicate an installed plugin.

- [ ] **Step 2: Backlog tracker.** An existing `tracker` key in `.specflow/specflow.json` answers
  this; on a rerun only re-run its access check (Step 2c) and skip the rest. There is no switch
  back to `local` and no switch between trackers.
  - **2a. Choose.** Ask `local`, `github`, `gitlab` or `jira`. Recommend `local` unless the project
    already tracks work in one of them (an `origin` on github.com or a GitLab host, or the user says
    so). **`local`** writes nothing; skip to Step 3. For the others, ask where the issues live:
    GitHub `owner/name` (default this checkout's `origin`; a private repo is fine); GitLab
    `group/project` and host (default `origin`'s); Jira site (`acme.atlassian.net`) and project key.
  - **2b. Find what can reach it.** Look, in this order, for access the user already has. Count
    every one that is present:
    - **This session's tools**: an MCP server or connector whose tools cover the tracker (a GitHub,
      GitLab, or Atlassian/Jira server), or a skill in the session's skill list built for it. A
      skill that drives a CLI counts as that CLI.
    - **Host config**: on Claude Code `claude mcp list`; on Codex `codex mcp list` (or
      `[mcp_servers.*]` in `.codex/config.toml` or `~/.codex/config.toml`). A server configured but
      not loaded in this session counts only once the user restarts the session; say so.
    - **CLIs**: `gh` (GitHub), `glab` (GitLab), `acli` (Jira), each on `PATH`. The CLI paths also
      need `jq`.

    One found: confirm it with the user. Several: ask which, recommending the CLI for GitHub and
    GitLab (it covers sub-issues and issue links, which MCP servers often lack) and the MCP server or
    connector for Jira. Record it as `access`: `gh`, `glab`, `acli`, or `mcp:<server name>`.

    **None found:** stop this step and leave the project `local`. Tell the user what would work on
    their hosts, without installing or configuring anything:
    - GitHub: install `gh` and run `gh auth login`, or add a GitHub MCP server or connector.
    - GitLab: install `glab` and run `glab auth login`, or add a GitLab MCP server.
    - Jira: add the Atlassian connector (Claude) or the Atlassian MCP server (`codex mcp add`), or
      install `acli` and run `acli jira auth login`.

    Then ask them to rerun `specflow-setup`.
  - **2c. Verify.** Run the provider's **Access check** from the `tracker` skill
    (`references/github.md`, `gitlab.md` or `jira.md`). On failure, report its fix and stop this
    step, writing nothing.
  - **2d. Set up and import.** Run the `tracker` skill's `setup` with the provider block (target
    and `access`; for Jira its `setup` also asks for `types` and `statuses`). If D10, D11 or feature
    folders exist, run its `import`: show the dry run and import only on the user's yes; `import`
    writes the config as its last step, and the deleted files await the user's commit. If the user
    declines, write nothing, so the project stays `local`. With nothing to import, write the config
    right after `setup`, keeping other keys, for example
    `{"tracker":"gitlab","gitlab":{"project":"group/project","host":"gitlab.com","access":"glab"}}`.

- [ ] **Step 3: `.specflow/AGENTS.md`.** Run `context-manager` in `initialize` mode: it writes the
  standard guide (feature isolation and the doc-update rules) only if the file is missing. If an
  existing file lacks the standard **Context and Updates** or **Feature Isolation Rule** section,
  show the missing section and add it on the user's yes. Then make sure agents find it, since not
  every host reads a nested `AGENTS.md` (Claude Code reads `CLAUDE.md`). Offer to add one line,
  `Before reading or writing under .specflow/, follow .specflow/AGENTS.md.`, to root `CLAUDE.md` when
  the project uses Claude Code and to root `AGENTS.md` when it uses Codex, skipping a file that
  already mentions `.specflow/AGENTS.md`. Create a missing root file only on the user's yes.

- [ ] **Step 4: Worker models (optional).** Ask whether to keep every worker on the session model
  (recommended) or pin some roles. For each role the user names, confirm a model and effort:
  - Suggested by role: `coder` and `reviewer` strong coding; `designer` strong creative judgment;
    `decider` strong reasoning; `validator` economical, effort `low`. These are suggestions; the
    user's answer wins.
  - **Claude Code**: merge them into `.specflow/specflow.json`, keeping every other key, creating
    the file if needed:
    ```json
    { "models": { "validator": { "model": "haiku", "effort": "low" } } }
    ```
    `model` is a Claude Code alias (`opus`, `sonnet`, `haiku`, `fable`); `effort` is `low`,
    `medium`, `high`, `xhigh`, or `max` (omit for the model default). Roles left out inherit the
    session model. Orchestrating skills pass these at every dispatch (`run-log`, Dispatch), so the
    plugin's agent files stay untouched and plugin updates keep working.
  - **Codex**: the model goes into the role's worker file instead (Step 5), as a Codex model name and
    `model_reasoning_effort`; ask for it there. A project on both hosts gets both.

- [ ] **Step 5: Workers for Codex.** Only when Codex was confirmed in Step 1. Install the five from
  the canonical `agents/*.md` following [references/workers.md](references/workers.md). Skip for a
  Claude Code-only project.

- [ ] **Step 6: Report.** List what changed (paths), what was already in place, the tracker and the
  access path it uses, pinned roles, and anything blocked or left for the user (a commit, a missing
  CLI or connector, a session restart, a declined step). Mention that `context-trim` can turn off
  plugins, skills and connectors this project doesn't need. Keep it short.
