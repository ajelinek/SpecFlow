---
name: tracker
description: >
  SpecFlow's backlog owner: domains, features, their overview and scenarios, and bugs, kept
  either in local D10/D11 files or in an issue tracker (GitHub, GitLab or Jira). Load it in any
  SpecFlow skill that reads or writes the backlog (`100`, `110`, `201`, `202`, `301`, `302`, `501`, `502`, `901`, `specflow-setup`)
  before the first read. Workers don't load it; their orchestrator passes them what they need.
---

# Tracker

For human-facing Markdown, prefer headings and labeled bullets; use tables only for compact comparisons.
Keep required structured syntax unchanged.

One skill owns the backlog in both modes. No other skill reads or writes D10, D11, feature docs or
tracker issues on its own; it runs the operation named here. Instructions only: no script, and no
API client of its own. In issue mode it drives the access path setup found already installed (a
CLI, an MCP server, a connector, or a skill) and never builds or installs another.

---

## Mode

Read `.specflow/specflow.json` at the repository root. No file, or no `tracker` key, means `local`.
Any other value is **issue mode**, with the provider named by `tracker`:

```json
{ "tracker": "github", "github": { "repo": "owner/name", "access": "gh" } }
{ "tracker": "gitlab", "gitlab": { "project": "group/project", "host": "gitlab.com", "access": "glab" } }
{ "tracker": "jira", "jira": { "site": "acme.atlassian.net", "project": "PROJ", "access": "mcp:atlassian", "...": "see jira.md" } }
```

The same file may hold `models` (worker model pins, read by `run-log`); keep other keys when
writing it.

- **`local`** — today's files: `.specflow/docs/D10-feature-overview.md`,
  `.specflow/docs/D11-exploratory-defects.md`, and `.specflow/features/<fid>-<slug>/`
  (`overview.md`, `specs.feature`). The calling skill edits them exactly as its own steps and
  templates say; this skill adds nothing in local mode beyond the operation names below.
- **Issue mode** — follow [references/issue-mode.md](references/issue-mode.md) for the shared model
  (body sections, status meanings, writing a section, `import`), then the provider's file for every
  call, label, field and status move:
  - `github` — [references/github.md](references/github.md): GitHub issues in `github.repo` (it may
    differ from the code's own remote, e.g. a private repo for client work).
  - `gitlab` — [references/gitlab.md](references/gitlab.md): GitLab issues in `gitlab.project`.
  - `jira` — [references/jira.md](references/jira.md): Jira issues in `jira.project`.

**Access.** `<provider>.access` names the tool setup verified: `gh` or `glab` (the CLI), `acli`
(Atlassian CLI), or `mcp:<server>` (an MCP server or connector the host already has, such as a
GitHub, GitLab or Atlassian one). A missing `access` in a `github` block means `gh`. Every operation
starts with the provider file's access check; on failure, stop and report the fix it names (sign in,
reconnect the connector, re-run `specflow-setup`). Never switch to another access path, install
one, or call the provider's HTTP API directly on your own.

Only D10, D11 and the feature folders move to the tracker. D01–D09, D08's page designs and
`.specflow/context/` stay in the repo in both modes. There is no switch back from issue mode to
`local`, and no switch between providers.

---

## Operations

| Operation | Local mode | Issue mode |
|---|---|---|
| `list` | read D10 (features by domain) or D11 (bugs) | list issues by kind or domain |
| `get <id>` | the D10/D11 entry plus the feature folder's files | the issue, its body sections, labels, state |
| `create` | add the D10 entry or domain section (`110`'s template); returns the ID | create the domain, or the issue with its kind, domain, parent and blockers; returns the ID |
| `update-body <id> <section>` | write `overview.md` or `specs.feature` | replace one marked body section |
| `set-status <id> <status>` | `overview.md` `status:` only (the D10 emoji changes only where a caller's own step says so) | the provider's state, labels or workflow transition |
| `tick <id> <TS###>` | the scenario's tag to `@status_done`; untick → `@status_pending` | tick or untick the scenario's checkbox |
| `file-bug` / `update-bug` | add or edit a D11 entry (`501`'s template) | create or edit a bug issue |
| `comment-bug <id>` | append to the entry's **Notes** | add an issue comment |
| `setup` | — | labels, statuses and templates the provider needs |
| `import` | — | move D10, D11 and feature folders into issues |

`setup` and `import` are run by `specflow-setup` with the provider block passed in, before the
`tracker` key is written; `import` writes the config as its last step.

Callers name the operation and its inputs; they never write tracker calls or D10/D11 edits of their
own beyond what their local-mode steps already describe.

---

## IDs

The ID is whatever `create` (or `file-bug`) returns and `get`/`list` give back. Callers treat it as
opaque: they pass it on exactly as received and never compute, format or parse one themselves. Only
this skill knows the format for the mode.

| Form | Local | GitHub, GitLab | Jira |
|---|---|---|---|
| Display (chat, reports, logs, briefs) | `F013`, `DEF-003` | `#42` | `PROJ-42` |
| Path-safe (branch, run directory, any file name) | `F013`, `DEF-003` | `42` | `PROJ-42` |
| Link (commit messages, PR text) | `F013`, `DEF-003` | `#42`, or `owner/name#42` (`group/project#42`) when the tracker is not this checkout's `origin` | `PROJ-42` |

- **Local.** Features `F###` (sub-features included) and bugs `DEF-###`; globally unique, never
  reused, never renumbered. The next ID is one past the highest ever used, retired and closed
  included. Only `110`, `201` or `901` (with a consult) assign a feature ID; only `501` assigns a
  `DEF-###`.
- **Issue mode.** The tracker's own key is the ID (the issue number on GitHub, the project issue
  number on GitLab, the issue key on Jira); the tracker assigns it at `create` and nobody computes
  one. Features and bugs share the project's sequence, so an ID names exactly one issue; the kind
  (label or issue type) says which. Titles carry the name only, no ID prefix.
- **Input.** `get` accepts the display or path-safe form, and in issue mode also the issue URL. An
  `F###` or `DEF-###` in issue mode resolves only through an imported issue's `Imported from` line;
  otherwise it is "not found". Never guess a match.
- **Links never close.** Commit and PR text cites the link form only, never a closing keyword
  (`fixes`, `closes`, `resolves`) or a Jira smart-commit transition (`#done`): status belongs to
  `set-status`, and an auto-close on merge would override it (Won't Fix, Not a Defect).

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
- **Who moves status.** `201` (issue mode), `301` and `302` set In Progress; only whole-feature
  delivery (`901` Step 22 locally or Step 23 in issue mode, or `301`/`302` delivering the whole
  feature) sets Done. Only `501` sets a
  bug Open or Reopened; only `502` (or a person) sets the rest.
- **Scenario status.** Local: `specs.feature` status tags. Issue mode: one checkbox per scenario in
  the body; the Gherkin carries no `@status_*` tags. Unticking is how a changed scenario goes back to
  pending.
- **Size budget (issue mode).** Refuse an `update-body` that would make the body exceed the
  provider's budget (60,000 characters on GitHub and GitLab; 30,000 on Jira, whose limit is
  32,767). Condense in this order until it fits: the `docs` section
  (summarize each doc to its decisions), then Gherkin `Examples` tables beyond five rows, then
  Acceptance Criteria wording. Never drop a scenario or a checkbox. Everything stays in the body;
  no pinned comments.
- **One writer.** Only an orchestrating skill runs these operations. A worker never touches the
  backlog: its orchestrator reads what it needs here and passes the text in the brief's `design`,
  and writes back anything the worker returns.
- **Fail closed.** A tracker operation that fails (network, auth, rate limit, refused write, a
  disconnected connector) is reported to the caller with the exact error; the caller decides whether
  that stops the run. Never fall back to writing local files, or to another access path, in issue
  mode.
