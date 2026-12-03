---
name: specflow-setup
description: >
  Set up SpecFlow in a project: choose where the backlog lives (local files or GitHub issues),
  create `.specflow/AGENTS.md`, optionally pin a model per worker role, and install the five worker
  agents for Codex CLI, GitHub Copilot CLI, or OpenCode. Use when a user asks to set up, initialize,
  onboard, or reconfigure SpecFlow in a repository.
---

# SpecFlow Setup

For human-facing Markdown, prefer headings and labeled bullets; use tables only for compact comparisons.
Keep required structured syntax unchanged.

Run in the **main, interactive session**: every choice here is the user's. Ask one question at a
time with the host's question tool, recommending a default. If invoked headlessly, return the open
choices to the caller instead of answering them.

**Scope.** Setup writes project files only: `.specflow/specflow.json`, `.specflow/AGENTS.md`, a
one-line pointer in root guidance (on approval), and, for non-Claude tools, worker files in that
tool's project agents directory. It does not install applications, change tool settings or
permissions, run feature workflows, commit, or push.

**Reruns.** Read current state before each step and skip what is already in place. An unchanged
rerun writes nothing. Never overwrite a file the user customized without asking.

**Claude Code plugin.** `specflow@specflow` already supplies every skill and all five workers
(`specflow:<role>`), so Steps 1–4 are all a plugin user needs. Workers inherit the session model
unless Step 4 pins one.

---

## Steps

- [ ] **Step 1: Inspect.** Find the repo root (`git rev-parse --show-toplevel`), then read
  `.specflow/specflow.json`, `.specflow/AGENTS.md`, root `AGENTS.md`/`CLAUDE.md`, and whether
  `.specflow/docs/D10-*`, `D11-*`, or `.specflow/features/*/` exist. Detect which coding tools the
  project uses: the Claude Code plugin (`claude plugin list`), Codex (`.codex/` or the Codex plugin),
  Copilot CLI (`.github/agents/`, `.github/copilot/`), OpenCode (`.opencode/`). Ask the user to
  confirm the list. Report, but don't delete, standalone SpecFlow skill or agent copies that
  duplicate an installed plugin.

- [ ] **Step 2: Backlog tracker.** An existing `tracker` key in `.specflow/specflow.json` answers
  this; skip unless the user asks to switch to `github` (there is no switch back to `local`). Ask
  `local` or `github`, recommending `local` unless the project already tracks work in GitHub issues.
  - **`local`** writes nothing.
  - **`github`**: confirm `gh` and `jq` are installed and `gh auth status` passes (else report the
    prerequisite and stop this step). Ask which repo holds the issues (default: this checkout's
    `origin`; a private repo is fine). Run the `tracker` skill's `setup` with that repo. If D10, D11
    or feature folders exist, run its `import`: show the dry run and import only on the user's yes;
    `import` writes the config as its last step, and the deleted files await the user's commit. If
    the user declines, write nothing, so the project stays `local`. With nothing to import, write
    `{"tracker":"github","github":{"repo":"<owner/name>"}}` right after `setup`.

- [ ] **Step 3: `.specflow/AGENTS.md`.** Run `context-manager` in `initialize` mode: it writes the
  standard guide (feature isolation and the doc-update rules) only if the file is missing. If an
  existing file lacks the standard **Context and Updates** or **Feature Isolation Rule** section,
  show the missing section and add it on the user's yes. Then make sure agents find it, since not
  every tool reads a nested `AGENTS.md` (Claude Code reads `CLAUDE.md`). Offer to add one line,
  `Before reading or writing under .specflow/, follow .specflow/AGENTS.md.`, to root `CLAUDE.md` when
  the project uses Claude Code and to root `AGENTS.md` for the other tools, skipping a file that
  already mentions `.specflow/AGENTS.md`. Create a missing root file only on the user's yes.

- [ ] **Step 4: Worker models (optional).** Ask whether to keep every worker on the session model
  (recommended) or pin some roles. For each role the user names, confirm a model and effort:
  - Suggested by role: `coder` and `reviewer` strong coding (`opus`); `designer` strong creative
    judgment (`opus`); `decider` strong reasoning (`opus`); `validator` economical (`haiku` or
    `sonnet`, effort `low`). These are suggestions; the user's answer wins.
  - Merge them into `.specflow/specflow.json`, keeping every other key, creating the file if needed:
    ```json
    { "models": { "validator": { "model": "haiku", "effort": "low" } } }
    ```
    `model` is a Claude Code alias (`opus`, `sonnet`, `haiku`, `fable`); `effort` is `low`, `medium`,
    `high`, `xhigh`, or `max` (omit for the model default). Roles left out inherit the session model.
  - On Claude Code, orchestrating skills pass these at every dispatch (`run-log`, Dispatch), so the
    plugin's agent files stay untouched and plugin updates keep working. Nothing else to write.
  - On Codex, Copilot CLI, or OpenCode, the model goes into that tool's worker file instead
    (Step 5), in the model naming that tool uses; ask for it there.

- [ ] **Step 5: Workers for Codex, Copilot CLI, or OpenCode.** Only for tools confirmed in Step 1.
  Their SpecFlow install carries the skills but not the workers, so install the five from the
  canonical `agents/*.md` following [references/workers.md](references/workers.md). Skip for a
  Claude Code-only project.

- [ ] **Step 6: Report.** List what changed (paths), what was already in place, the tracker mode,
  pinned roles, and anything blocked or left for the user (a commit, a missing prerequisite, a
  declined step). Keep it short.
