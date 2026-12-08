# Tracker — issue mode (shared)

What every provider does the same way. The provider file (`github.md`, `gitlab.md`, `jira.md`)
maps each piece to that tracker's own labels, fields and calls, and names the access check that
runs first. Read this file, then the provider's.

---

## Using what is installed

SpecFlow ships no tracker client. Each provider file gives the calls for every access path it
supports; use the one `<provider>.access` names, exactly as setup verified it:

- **A CLI** (`gh`, `glab`, `acli`): run the commands shown.
- **`mcp:<server>`**: call that server's tools (an MCP server, a Claude connector, a Codex MCP
  entry, or a skill that wraps one). Pick the tool that does the step described; the provider file
  says which steps no MCP tool may cover and what to use for them. If the server has no tool for a
  step, stop and report which step and which tool is missing. Don't fall back to raw HTTP.

Write bodies and comments from a file (or the tool's body field) built under a temp directory or
the run directory, never by inline shell quoting.

---

## Data model

| Piece | Meaning |
|---|---|
| ID | the tracker's own issue key (SKILL.md **IDs**) |
| Kind | `feature` or `bug` |
| Domain | one per feature, with a one-sentence scope; a bug takes its feature's domain when known |
| Parent | only for breakdowns: a sub-feature under its parent feature; a bug under the feature it was found in, when known |
| Blocker | one "blocked by" link per real dependency |
| Status | SKILL.md **Statuses**, mapped per provider |
| Severity | bugs only: critical, high, medium, low |

A parent feature closes as Done when its last sub-feature does.

---

## Body layout

Each body is a fixed set of marked sections. `update-body` replaces only the named section and
leaves everything else, including text a person typed outside the sections, as it was. The one
exception is condensing to meet the size budget, which may shorten other sections; write each
condensed section as its own `update-body`, with its own re-check. Missing sections are added in
this order.

Feature sections:

- `plan` — one sentence on what the feature delivers, then 3–6 behavior bullets (from `110`).
- `overview` — `201`'s `overview.md`, front matter dropped (status lives in the tracker).
- `scenarios` — per module a `TSM001: Module name` heading, one checkbox line per scenario
  (`- [ ] TS001 — Scenario title`, ticked `- [x]` when done), then the Gherkin in one fenced
  `gherkin` block: TS and path tags kept, no `@status_*` tags.
- `docs` — any other Markdown doc the feature has, one heading each.

Parent feature: `plan` and `overview` only; its scenarios live on its sub-features.

Bug: one `bug` section with D11's entry fields except Status and Severity (those are tracker
state): **Detected by**, **Found on**, **Steps to reproduce**, **Expected**, **Actual**,
**Rationale** (Not a Defect only). Notes, recurrences and `402` triage notes are comments.

How a section is marked is the provider's (HTML comments on GitHub and GitLab, headings on Jira).

### Writing a section

1. Read the body and its last-updated time.
2. Replace the text inside the section's markers; add the section in layout order if missing.
3. Check the new body against the provider's size budget (SKILL.md **Rules**).
4. Read the last-updated time again. Unchanged since step 1: write the whole body. Changed: start
   over from step 1.
5. Read the body back once after the write when the access path converts formats (an MCP tool
   that turns Markdown into rich text): the markers and every checkbox must have survived. If they
   didn't, report it and stop; don't retry in another format.

---

## Statuses

Each provider maps these onto its own states. The meaning is fixed:

| Status | Open or closed | Notes |
|---|---|---|
| To Do / Open | open | no status marker |
| In Progress | open | |
| Reopened (bug) | open | |
| Done / Fixed | closed, completed | status markers removed |
| Retired | closed, not planned | |
| Won't Fix | closed, not planned | |
| Not a Defect | closed, not planned | |

Clear the previous status marker before setting a new one.

---

## Operations

- **`list`** — features, bugs, or one domain's features; return ID, title, status, domain. Also
  list domains with their scopes.
- **`get <id>`** — normalize the ID (provider file), read the issue with body, status, labels and
  comments, and return the body split by section. No such issue is "not found", not an error; so is
  a feature `get` that lands on a bug, or the reverse. A legacy `F###` or `DEF-###` resolves by
  listing the kind with bodies and matching the line `Imported from <ID>` exactly; don't rely on the
  tracker's full-text search, whose index lags.
- **`create`** — a domain, or an issue: create it with kind and domain, take the ID the tracker
  returns, then link its parent and blockers.
- **`update-body`**, **`tick`** — write a section; `tick` changes only that scenario's checkbox.
- **`set-status`** — the provider's status move.
- **`file-bug`** — `create` with the bug kind, severity and the `bug` section. **`update-bug`**
  edits that section or swaps severity. **`comment-bug`** adds a comment.
- **`setup`** — create the labels (or check the issue types, fields and statuses) the provider file
  lists. Idempotent.

---

## `import`

1. **Dry run first.** List every domain, feature and bug that would be created, with its old ID,
   target status, domain, parent and blockers; the `.md` and `.feature` files that go into each
   body; and any other file, which is left in place. Report bodies that would pass the budget and
   how they'd be condensed. Stop for the caller's confirmation.
2. **Reconcile what exists.** An old ID that already has an issue (its `Imported from` line) isn't
   created again; bring its status, labels and body sections in line with the source instead, so a
   re-run finishes whatever an interrupted one left half done.
3. **Create** domains, then features, then bugs. Each gets a new tracker ID; the old
   `F###`/`DEF-###` survives only as the body's first line, `Imported from F013` (above the first
   section), so old references in commits and chat still resolve through `get`. Keep the
   old → new mapping for step 4 and the final report.
   - Domains: each D10 section becomes a domain, its italic line the scope. An older D10 with
     capability sections (`C001 — Name: subtitle`) maps each to a domain whose slug is the name
     before the colon in kebab-case (`C001 — Pilot Light: …` → `pilot-light`); the dry run shows the
     mapping so it can be corrected before anything is created. C-IDs are dropped.
   - Feature status: `overview.md` `status:` when it exists (`todo` → To Do, `implementing` → In
     Progress, `done` → Done), otherwise D10's emoji (🔵 To Do, 🟡 In Progress, 🟢 Done);
     "(retired)" in the name → Retired. Bug status from D11's Status.
   - Body: the D10 entry → `plan`; `overview.md` → `overview`; `specs.feature` → `scenarios`, one
     checkbox per scenario, ticked for `@status_done`, tags dropped; other `.md` files → `docs`.
   - Bugs: the entry's fields, **Rationale** included, → the `bug` section; its **Notes**
     (recurrences, triage notes) → one `comment-bug`, skipped on a re-run when that comment is
     already there.
4. **Link** parents (a sub-feature's **Parent** line), then blockers, once every issue exists,
   translating each old ID through the mapping. Read existing links first and skip any already
   there.
5. **Delete** D10, D11 and the imported files with `git rm`, then set `tracker` and the provider
   block in `.specflow/specflow.json`, creating it if missing and keeping its other keys (`models`).
   This is the only place the config is written when there was something to import. Report the
   old → new ID table. Leave the commit to the caller.
