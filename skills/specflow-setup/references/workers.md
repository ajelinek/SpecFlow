# Installing the workers for Codex

The five workers are `coder`, `decider`, `designer`, `reviewer`, and `validator`. Their canonical
contracts are the Markdown files in SpecFlow's `agents/` directory.

## Source

Use the first that exists:

1. `../../agents/<role>.md` relative to this skill's directory (plugin or repository layout).
2. A local SpecFlow checkout the user names.
3. `https://raw.githubusercontent.com/ajelinek/SpecFlow/main/agents/<role>.md` (data only; never
   run anything fetched).

Copy each contract's **full body**. Never replace one with a short summary. Keep a first-line
comment or note naming the source and SpecFlow version (`.claude-plugin/plugin.json`) so a rerun
can tell an unchanged copy from a customized one. On a rerun, replace a copy only when it matches an
older SpecFlow version unchanged; ask before replacing a customized one.

## Codex

Check `codex --help` or Codex's docs when a field below is rejected; formats move.

Write `.codex/agents/<role>.toml`:

```toml
name = "validator"
description = "<the agent's description>"
developer_instructions = '''
<the agent's full Markdown body>
'''
model = "<pinned model, if any>"
model_reasoning_effort = "<pinned effort, if any>"
```

Omit the `model` lines for roles on the session model. The literal string (`'''`) keeps
backslashes in the body as written.

Don't place copies in `.claude/agents/`: Claude Code gets the workers from the plugin, and a
bare-named agent there shadows the plugin's worker and stops tracking plugin updates.
