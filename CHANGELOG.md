# Changelog

SpecFlow follows semantic versioning. The version lives in `.claude-plugin/plugin.json`; bump it
and add an entry here for every release, so plugin installs update only when it changes.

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
