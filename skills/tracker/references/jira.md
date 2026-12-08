# Tracker — Jira

Jira issues in project `jira.project` on `jira.site`. Shared model, body layout, write protocol
and `import`: [issue-mode.md](issue-mode.md). This file maps them to Jira.

```json
{
  "tracker": "jira",
  "jira": {
    "site": "acme.atlassian.net",
    "project": "PROJ",
    "access": "mcp:atlassian",
    "types": { "domain": "Epic", "feature": "Story", "subfeature": "Sub-task", "bug": "Bug" },
    "statuses": { "To Do": "To Do", "In Progress": "In Progress", "Done": "Done", "Reopened": "Reopened" }
  }
}
```

`access` is `mcp:<server>` (an Atlassian MCP server or connector, such as Atlassian's Rovo MCP) or
`acli` (the Atlassian CLI). `types` and `statuses` are the project's own names, chosen at `setup`;
a missing `statuses` entry for `Reopened` means Reopened uses `To Do` plus the `reopened` label.

Jira's operations below are described as fields, JQL and link types rather than one tool's
commands: Atlassian MCP servers and `acli` name their tools and flags differently. Use the tool or
`acli jira workitem` subcommand that does each step (`acli jira workitem --help` lists them).

---

## Access check

First, every time; stop with the fix if it fails.

- **`mcp:<server>`**: call one read tool against `jira.site` (the server's list of accessible sites,
  or a read of `jira.project`). A disconnected, unauthorized or wrong-site server is the failure; the
  fix is reconnecting the connector in the host (Claude: the connector's settings or `/mcp`;
  Codex: `codex mcp login <server>`).
- **`acli`**: `acli jira auth status`; the fix is `acli jira auth login`.

If the access path has no way to create issue links or set the parent field, stop and report the
gap; don't write a link as prose instead.

---

## Mapping

| Piece | Jira |
|---|---|
| ID | issue key: `PROJ-42` in display, paths and links |
| Kind | issue type `types.feature` (sub-features `types.subfeature`) or `types.bug`, plus the label `feature` or `bug` |
| Domain | an issue of type `types.domain` (an Epic) with label `specflow-domain`; its summary is the slug, its description the scope. Features are its children (`parent`). Domain epics stay open |
| Parent | sub-feature: `parent` = the feature (a sub-task). Bug: `parent` = its domain epic when known, plus a `Relates` link to the feature it was found in |
| Blocker | a `Blocks` issue link (the blocked issue "is blocked by" the blocker) |
| Severity | label `severity-critical`, `severity-high`, `severity-medium`, `severity-low` |
| Section markers | a level-2 heading reading exactly `specflow:<s>` (`plan`, `overview`, `scenarios`, `docs`, `bug`); a section runs to the next `specflow:` heading or the end. Text a person adds goes above the first marker |
| Size budget | 30,000 characters (limit 32,767) |

Jira stores descriptions as rich text, so HTML comments don't survive; the headings do. The write
protocol's read-back (issue-mode.md, step 5) confirms headings and checkboxes round-trip through
the access path; `setup` runs it once.

Renaming a domain is renaming its epic's summary. Releases are Fix Versions.

### Status moves

Move with a workflow transition whose target is the mapped status in `jira.statuses`. If no
transition from the current status reaches it, report the available transitions and stop; never
edit the status field directly.

| Status | Target status | Labels |
|---|---|---|
| To Do / Open | `statuses["To Do"]` | none of the status labels |
| In Progress | `statuses["In Progress"]` | none |
| Reopened (bug) | `statuses["Reopened"]`, else `statuses["To Do"]` | `reopened` |
| Done / Fixed | `statuses["Done"]` | none |
| Retired | `statuses["Done"]` | `retired` |
| Won't Fix | `statuses["Done"]` | `wontfix` |
| Not a Defect | `statuses["Done"]` | `not-a-defect` |

Remove `reopened`, `retired`, `wontfix` and `not-a-defect` before every move. When the transition
screen asks for a resolution, use `Done` for Done / Fixed and `Won't Do` (or the project's nearest)
for the rest.

---

## Operations

- **Read a body for a write:** read the issue's `description` and `updated`; re-check `updated`
  before writing the whole description back.
- **`list`:** JQL, all pages:
  - features: `project = PROJ AND labels = feature ORDER BY key`
  - bugs: `project = PROJ AND labels = bug ORDER BY key`
  - one domain's features: `project = PROJ AND labels = feature AND parent = <epic key>`, plus their
    sub-features (`parent in (<feature keys>)`)
  - domains: `project = PROJ AND labels = specflow-domain`, summary and description
  Return key, summary, status, labels, parent. Add `description` to resolve `Imported from` lines.
- **`get`:** accept `PROJ-42` or a browse URL (`…/browse/PROJ-42`, take the last path segment);
  read summary, description, status, labels, parent, issue links, `updated` and comments.
- **`create`:**
  - domain: create a `types.domain` issue, summary `<slug>`, description the scope, label
    `specflow-domain`.
  - feature: create a `types.feature` issue with label `feature` and `parent` = the domain epic;
    a sub-feature is `types.subfeature` with `parent` = its feature. Take the key from the result.
  - blockers: one `Blocks` link per blocker, outward from the blocker to the new issue.
  Existing links (for `import`'s skip): read the issue's links and parent first.
- **`file-bug`:** a `types.bug` issue with labels `bug` and `severity-*`, `parent` = the domain
  epic when known, and a `Relates` link to the feature. **`update-bug`** swaps the severity label.
  **`comment-bug`:** add a comment.
- **`setup`:** nothing is created; check and record.
  1. Read the project's issue types; confirm `types` with the user (defaults Epic, Story, Sub-task,
     Bug, using the project's names).
  2. Read the project's workflow statuses for features and bugs; ask the user which one means To
     Do, In Progress and Done, and whether one means Reopened. Record `statuses`.
  3. Only with the user's yes, create one throwaway issue, write a body with every section marker
     and a ticked and an unticked checkbox, read it back to confirm both survived, then delete or
     close it as the user prefers. If they didn't survive, report it: this access path can't hold
     SpecFlow bodies, so setup stops here.
  Jira labels need no creation; no issue templates are written.
