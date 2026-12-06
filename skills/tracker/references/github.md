# Tracker — GitHub mode

Every command takes `--repo "$R"`, where `R` is `github.repo` from `.specflow/specflow.json`, or
the repo `specflow-setup` passes in for `setup` and `import` (they run before the `tracker` key is set). Needs
only the `repo` scope and plain `gh`. A GitHub MCP server may be used where connected, but only for
calls it fully covers; sub-issues and blocked-by links stay on `gh api`.

```sh
gh auth status || exit 1                  # first, every time: stop with the fix if it fails
R=${R:-$(jq -r '.github.repo' .specflow/specflow.json)}   # needs jq, as run-log does
OWNER=${R%/*}; NAME=${R#*/}
```

---

## Data model

- **ID:** the issue number (SKILL.md **IDs**): `#42` to display, `42` in paths.
- **Kind:** a label, `feature` or `bug`. The title is the name only (`Expense approval`), with no ID
  prefix.
- **Domain:** a `domain:<slug>` label, exactly one per feature. The label's description holds the
  domain's one-sentence scope (GitHub allows 100 characters). A bug takes its feature's domain label
  when known. Renaming a domain is `gh label edit`, which every issue picks up.
- **Hierarchy:** only for breakdowns. A parent feature's sub-features are its sub-issues; a bug is
  a sub-issue of the feature it was found in when that is known, otherwise it stands alone. A
  parent feature closes as Done when its last sub-issue does.
- **Dependencies:** GitHub "blocked by" links, one per real blocker.
- **Grouping:** by domain label. Milestones for releases. No GitHub Project; one can be added later as
  views over the same issues.

### Labels

| Label | Meaning |
|---|---|
| `feature`, `bug` | kind |
| `domain:<slug>` | domain (created by `create`, not by `setup`) |
| `in-progress` | In Progress (open issues only) |
| `reopened` | bug Reopened |
| `wontfix` | bug Won't Fix (closed as not planned) |
| `not-a-defect` | bug Not a Defect (closed as not planned) |
| `severity:critical`, `severity:high`, `severity:medium`, `severity:low` | bug severity |

### Status moves

| Status | State | Labels |
|---|---|---|
| To Do / Open | open | none of the status labels |
| In Progress | open | `in-progress` |
| Reopened (bug) | open | `reopened` |
| Done / Fixed | closed, `completed` | status labels removed |
| Retired | closed, `not planned` | status labels removed |
| Won't Fix | closed, `not planned` | `wontfix` |
| Not a Defect | closed, `not planned` | `not-a-defect` |

```sh
gh issue edit "$N" --repo "$R" \
  --remove-label in-progress,reopened,wontfix,not-a-defect                  # clear before every move
gh issue edit "$N" --repo "$R" --add-label in-progress                    # In Progress
gh issue close "$N" --repo "$R" --reason completed                          # Done / Fixed
gh issue close "$N" --repo "$R" --reason "not planned"                      # Retired / Won't Fix / Not a Defect
gh issue reopen "$N" --repo "$R"                                            # back to open
```

---

## Body layout

Each body is a fixed set of marked sections. `update-body` replaces only the named section and
leaves everything else, including text a person typed outside the markers, as it was. The one
exception is condensing to meet the size budget, which may shorten other sections; write each
condensed section as its own `update-body`, with its own `updatedAt` re-check. Missing sections are
added in this order.

Feature:

```text
<!-- specflow:plan -->
One sentence: what this feature delivers.
- 3–6 behavior bullets (from 110)
<!-- /specflow:plan -->
<!-- specflow:overview -->
201's overview.md, front matter dropped (status lives in the issue state)
<!-- /specflow:overview -->
<!-- specflow:scenarios -->
### TSM001: Module name
- [ ] TS001 — Scenario title
- [x] TS002 — Scenario title
(Gherkin in one fenced `gherkin` block: TS and path tags kept, no @status_* tags)
<!-- /specflow:scenarios -->
<!-- specflow:docs -->
### design.md
Any other Markdown doc the feature has, one heading each
<!-- /specflow:docs -->
```

Parent feature: `plan` and `overview` only; its scenarios live on its sub-features.

Bug: one `specflow:bug` section with D11's entry fields except Status and Severity (those are
state and labels): **Detected by**, **Found on**, **Steps to reproduce**, **Expected**, **Actual**,
**Rationale** (Not a Defect only). Notes, recurrences and `402` triage notes are comments.

### Writing a section

```sh
TMP=$(mktemp -d)
gh issue view "$N" --repo "$R" --json body,updatedAt > "$TMP/issue.json"        # read
# replace the text between <!-- specflow:<s> --> and <!-- /specflow:<s> --> in .body
# check the new body against the 60,000-character budget (SKILL.md Rules)
gh issue view "$N" --repo "$R" --json updatedAt -q .updatedAt                      # re-check
# unchanged since the read → write; changed → start over from the read
gh issue edit "$N" --repo "$R" --body-file <new-body-file>
```

Write bodies to a file under `$TMP` (or the run directory), never an inline `--body` with shell quoting.

---

## Operations

### `list`

```sh
gh issue list --repo "$R" --label feature --state all --limit 1000 \
  --json number,title,state,stateReason,labels
```

Same with `bug`, or `domain:<slug>` for one domain's features. The ID is `number`.
Domains: `gh label list --repo "$R" --search domain: --json name,description`.

### `get <id>`

Normalize the ID to a bare number: strip a leading `#`, or take the last path segment of an issue
URL (`…/issues/42`). Then read it directly:

```sh
gh issue view "$N" --repo "$R" --json number,title,body,state,stateReason,labels,updatedAt,comments
```

An ID with no issue is "not found", not an error. Check the issue has the expected kind's label;
a feature `get` that lands on a bug (or the reverse) is "not found" too. Return the body split by
section.

A legacy `F###` or `DEF-###` (from before import) resolves through the `Imported from` line: `list`
the kind with `body` added to `--json` and match `Imported from <ID>` exactly. No match is "not
found". Don't use `--search` for this: GitHub's search index lags.

### `create`

A domain is a label, not an issue:

```sh
gh label create "domain:$SLUG" --repo "$R" --description "<one sentence, ≤100 chars>"
```

For a feature or bug:

1. Create, and take the ID from the URL it prints:
   ```sh
   URL=$(gh issue create --repo "$R" --title "Name" --label feature,domain:$SLUG --body-file <body>)
   N=${URL##*/}                              # the ID; return it as #$N
   ```
2. Parent (sub-feature under its parent feature, bug under feature) — the API takes the child's
   `id`, not its number:
   ```sh
   CHILD_ID=$(gh api "repos/$R/issues/$CHILD" --jq .id)
   gh api -X POST "repos/$R/issues/$PARENT/sub_issues" -F sub_issue_id="$CHILD_ID"
   ```
3. Blockers, one call per dependency:
   ```sh
   BLOCKER_ID=$(gh api "repos/$R/issues/$BLOCKER" --jq .id)
   gh api -X POST "repos/$R/issues/$N/dependencies/blocked_by" -F issue_id="$BLOCKER_ID"
   ```

### `tick <id> <TS###>`

`update-body` on the `scenarios` section, changing only that scenario's `- [ ]` to `- [x]` (or back).

### `file-bug` / `update-bug` / `comment-bug`

`file-bug` is `create` with the `bug` and `severity:*` labels and the `specflow:bug` section.
`update-bug` edits that section, or swaps the severity label (remove the old `severity:*` label
and add the new one in the same `gh issue edit`). `comment-bug`:

```sh
gh issue comment "$N" --repo "$R" --body-file <note>
```

### `setup`

Idempotent; `--force` updates an existing label's colour and description.

```sh
for l in feature bug in-progress reopened wontfix not-a-defect \
         severity:critical severity:high severity:medium severity:low; do
  gh label create "$l" --repo "$R" --force
done
```

When `R` is this checkout's own remote, also write `.github/ISSUE_TEMPLATE/specflow-feature.md`
and `specflow-bug.md`, each starting with the YAML front matter GitHub needs to offer it (`name`,
`about`, and `labels: feature` or `labels: bug`) and then the body layout's empty sections, and leave
them for the caller to commit. When `R` is another repo, skip the templates and say so.

### `import`

1. **Dry run first.** List every domain label, feature and bug that would be created, with its
   old ID, target status, domain, parent and blockers; the `.md` and `.feature` files that go into each body; and any other
   file, which is left in place. Report bodies that would pass the budget and how they'd be
   condensed. Stop for the caller's confirmation.
2. **Reconcile what exists.** An old ID that already has an issue (its `Imported from` line) isn't
   created again; bring its
   state, labels and body sections in line with the source instead, so a re-run finishes whatever
   an interrupted one left half done.
3. **Create** domain labels, then features, then bugs. Each gets a new issue number; the old
   `F###`/`DEF-###` survives only as the body's first line, `Imported from F013` (above the first
   section marker), so old references in commits and chat still resolve through `get`. Keep the
   old → new mapping for the links in step 4 and the final report.
   - Domains: each D10 section becomes `domain:<slug>`, its italic line the label description. An
     older D10 with capability sections (`C001 — Name: subtitle`) maps each to a domain whose slug
     is the name before the colon in kebab-case (`C001 — Pilot Light: …` → `domain:pilot-light`);
     the dry run shows the mapping so it can be corrected before anything is created. C-IDs are
     dropped.
   - Feature status: `overview.md` `status:` when it exists (`todo` → To Do, `implementing` → In
     Progress, `done` → Done), otherwise D10's emoji (🔵 To Do, 🟡 In Progress, 🟢 Done);
     "(retired)" in the name → Retired. Bug status from D11's Status.
   - Body: the D10 entry → `plan`; `overview.md` → `overview`; `specs.feature` → `scenarios`, one
     checkbox per scenario, ticked for `@status_done`, tags dropped; other `.md` files → `docs`.
   - Bugs: the entry's fields, **Rationale** included, → the `specflow:bug` section; its **Notes**
     (recurrences, triage notes) → one `comment-bug`, skipped on a re-run when that comment is
     already there.
4. **Link** parents (a sub-feature's **Parent** line), then blockers, once every issue exists,
   translating each old ID through the mapping. Read the existing links first and skip
   any already there; GitHub refuses a duplicate with a 422.
   ```sh
   gh api "repos/$R/issues/$PARENT/sub_issues" --jq '.[].number'
   gh api "repos/$R/issues/$N/dependencies/blocked_by" --jq '.[].number'
   ```
5. **Delete** D10, D11 and the imported files with `git rm`, then set `"tracker": "github"` and
   `github.repo` in `.specflow/specflow.json`, creating it if missing and keeping its other keys
   (`models`). This is the only place the config is written when there
   was something to import. Report the old → new ID table. Leave the commit to the caller.
