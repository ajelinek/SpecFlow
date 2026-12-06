---
name: tracker
description: >
  SpecFlow's backlog owner: domains, features, their overview and scenarios, and bugs, kept
  either in local D10/D11 files or in GitHub issues. Load it in any SpecFlow skill that reads or
  writes the backlog (`100`, `110`, `201`, `202`, `301`, `302`, `501`, `502`, `901`, `specflow-setup`)
  before the first read. Workers don't load it; their orchestrator passes them what they need.
---

# Tracker

For human-facing Markdown, prefer headings and labeled bullets; use tables only for compact comparisons.
Keep required structured syntax unchanged.

One skill owns the backlog in both modes. No other skill reads or writes D10, D11, feature docs or
GitHub issues on its own; it runs the operation named here. Instructions only: no script.

---

## Mode

Read `.specflow/specflow.json` at the repository root. No file, or no `tracker` key, means `local`.

```json
{ "tracker": "github", "github": { "repo": "owner/name" } }
```

The same file may hold `models` (worker model pins, read by `run-log`); keep other keys when
writing it.

- **`local`** — today's files: `.specflow/docs/D10-feature-overview.md`,
  `.specflow/docs/D11-exploratory-defects.md`, and `.specflow/features/<fid>-<slug>/`
  (`overview.md`, `specs.feature`). The calling skill edits them exactly as its own steps and
  templates say; this skill adds nothing in local mode beyond the operation names below.
- **`github`** — GitHub issues in `github.repo` (it may differ from the code's own remote, e.g. a
  private repo for client work). Follow [references/github.md](references/github.md) for every
  command, label, body layout and status move. Its first step checks `gh auth status`; on failure,
  stop and report the fix (`gh auth login`, or `gh auth refresh -s repo`).

Only D10, D11 and the feature folders move to GitHub. D01–D09, D08's page designs and
`.specflow/context/` stay in the repo in both modes. There is no switch back from `github` to
`local`.

---

## Operations

| Operation | Local mode | GitHub mode |
|---|---|---|
| `list` | read D10 (features by domain) or D11 (bugs) | `gh issue list` by kind or domain label |
| `get <id>` | the D10/D11 entry plus the feature folder's files | the issue, its body sections, labels, state |
| `create` | add the D10 entry or domain section (`110`'s template); returns the ID | create the domain label, or the issue with its labels, parent and blockers; returns the ID |
| `update-body <id> <section>` | write `overview.md` or `specs.feature` | replace one marked body section |
| `set-status <id> <status>` | `overview.md` `status:` only (the D10 emoji changes only where a caller's own step says so) | labels and open/closed state |
| `tick <id> <TS###>` | the scenario's tag to `@status_done`; untick → `@status_pending` | tick or untick the scenario's checkbox |
| `file-bug` / `update-bug` | add or edit a D11 entry (`501`'s template) | create or edit a bug issue |
| `comment-bug <id>` | append to the entry's **Notes** | add an issue comment |
| `setup` | — | labels and issue templates |
| `import` | — | move D10, D11 and feature folders into issues |

`setup` and `import` are run by `specflow-setup` with the target repo passed in, before
`.specflow/specflow.json` exists; `import` writes the config as its last step.

Callers name the operation and its inputs; they never write `gh` commands or D10/D11 edits of their
own beyond what their local-mode steps already describe.

---

## IDs

The ID is whatever `create` (or `file-bug`) returns and `get`/`list` give back. Callers treat it as
opaque: they pass it on exactly as received and never compute, format or parse one themselves. Only
this skill knows the format for the mode.

| Form | Local | GitHub |
|---|---|---|
| Display (chat, reports, logs, briefs) | `F013`, `DEF-003` | `#42` |
| Path-safe (branch, run directory, any file name) | `F013`, `DEF-003` | `42` |
| Link (commit messages, PR text) | `F013`, `DEF-003` | `#42`, or `owner/name#42` when `github.repo` is not this checkout's `origin` |

- **Local.** Features `F###` (sub-features included) and bugs `DEF-###`; globally unique, never
  reused, never renumbered. The next ID is one past the highest ever used, retired and closed
  included. Only `110`, `201` or `901` (with a consult) assign a feature ID; only `501` assigns a
  `DEF-###`.
- **GitHub.** The issue number is the ID; GitHub assigns it at `create` and nobody computes one.
  Features and bugs share the repo's number sequence, so a number names exactly one issue; the
  `feature`/`bug` label says which kind. Titles carry the name only, no ID prefix.
- **Input.** `get` accepts the display or path-safe form; in GitHub mode also the issue URL. An
  `F###` or `DEF-###` in GitHub mode resolves only through an imported issue's `Imported from` line;
  otherwise it is "not found". Never guess a match.
- **Links never close.** Commit and PR text cites the link form only, never a closing keyword
  (`fixes`, `closes`, `resolves`): status belongs to `set-status`, and an auto-close on merge would
  override it (Won't Fix, Not a Defect).

---

## Rules

- **IDs.** The tracker owns every feature and bug ID; see **IDs** above. Domains have no ID: the
  kebab-case slug is the name, so renaming one is a deliberate rename everywhere it appears.
- **Domains.** Every feature belongs to exactly one domain; refuse a second. Domains have no
  status and are never closed; they last as long as the product does.
- **Parent features.** A feature too big for one iteration is split into sub-features. The parent
  keeps its plan and overview but no scenarios; work runs on the sub-features. `set-status <sub> Done` also sets
  the parent Done when no other sub-feature is still open.
- **Statuses.** Features: To Do, In Progress, Done, Retired. Bugs: D11's Open, In
  Progress, Reopened, Fixed, Won't Fix, Not a Defect. One status per item at a time; `set-status`
  replaces the old one.
- **Who moves status.** `201` (GitHub mode), `301` and `302` set In Progress; only whole-feature
  delivery (`901` Step 22 locally or Step 23 in GitHub mode, or `301`/`302` delivering the whole
  feature) sets Done. Only `501` sets a
  bug Open or Reopened; only `502` (or a person) sets the rest.
- **Scenario status.** Local: `specs.feature` status tags. GitHub: one checkbox per scenario in the
  body; the Gherkin carries no `@status_*` tags. Unticking is how a changed scenario goes back to
  pending.
- **Size budget (GitHub).** Refuse an `update-body` that would make the body exceed 60,000
  characters (GitHub's limit is 65,536). Condense in this order until it fits: the `docs` section
  (summarize each doc to its decisions), then Gherkin `Examples` tables beyond five rows, then
  Acceptance Criteria wording. Never drop a scenario or a checkbox. Everything stays in the body;
  no pinned comments.
- **One writer.** Only an orchestrating skill runs these operations. A worker never touches the
  backlog: its orchestrator reads what it needs here and passes the text in the brief's `design`,
  and writes back anything the worker returns.
- **Fail closed.** A GitHub operation that fails (network, auth, rate limit, refused write) is
  reported to the caller with the exact error; the caller decides whether that stops the run.
  Never fall back to writing local files in GitHub mode.
