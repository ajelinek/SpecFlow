# Tracker — GitHub

GitHub issues in `github.repo`. Shared model, body layout, write protocol and `import`:
[issue-mode.md](issue-mode.md). This file maps them to GitHub.

```json
{ "tracker": "github", "github": { "repo": "owner/name", "access": "gh" } }
```

`access` is `gh` (default when missing) or `mcp:<server>` (a GitHub MCP server or connector).

---

## Access check

First, every time; stop with the fix if it fails.

- **`gh`**: needs only the `repo` scope, plus `jq` for reading the config.
  ```sh
  gh auth status || exit 1                  # fix: gh auth login, or gh auth refresh -s repo
  R=${R:-$(jq -r '.github.repo' .specflow/specflow.json)}
  ```
- **`mcp:<server>`**: call one read tool on the repo (get the repo, or list one issue). A
  disconnected or unauthorized server is the failure; the fix is reconnecting it in the host.

Sub-issues and blocked-by links: use `gh api` when `gh` is installed and signed in; with MCP only,
use the server's sub-issue and dependency tools if it has them, else stop and report the gap.

`R` is `github.repo`, or the repo `specflow-setup` passes in for `setup` and `import`.

---

## Mapping

| Piece | GitHub |
|---|---|
| ID | issue number: `#42` display, `42` in paths; `owner/name#42` link when `R` is not `origin` |
| Kind | label `feature` or `bug` |
| Domain | label `domain:<slug>`; its description holds the scope (100 characters max) |
| Parent | sub-issue of the parent |
| Blocker | "blocked by" dependency |
| Severity | label `severity:critical`, `severity:high`, `severity:medium`, `severity:low` |
| Section markers | `<!-- specflow:<s> -->` … `<!-- /specflow:<s> -->` (`plan`, `overview`, `scenarios`, `docs`, `bug`) |
| Size budget | 60,000 characters (limit 65,536) |

Renaming a domain is `gh label edit`, which every issue picks up. Milestones for releases; no
GitHub Project (one can be added later as views over the same issues).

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

## Calls (`gh`)

With MCP, use the server's tool for the same step.

- **Read a body for a write:** `gh issue view "$N" --repo "$R" --json body,updatedAt`; re-check with
  `--json updatedAt -q .updatedAt`; write with `gh issue edit "$N" --repo "$R" --body-file <file>`.
- **`list`:**
  ```sh
  gh issue list --repo "$R" --label feature --state all --limit 1000 \
    --json number,title,state,stateReason,labels
  gh label list --repo "$R" --search domain: --json name,description     # domains
  ```
  Same with `bug`, or `domain:<slug>`. Add `body` to `--json` to resolve `Imported from` lines.
- **`get`:** strip a leading `#`, or take the last path segment of an issue URL (`…/issues/42`):
  ```sh
  gh issue view "$N" --repo "$R" --json number,title,body,state,stateReason,labels,updatedAt,comments
  ```
- **`create`:**
  ```sh
  gh label create "domain:$SLUG" --repo "$R" --description "<one sentence, ≤100 chars>"   # domain
  URL=$(gh issue create --repo "$R" --title "Name" --label feature,domain:$SLUG --body-file <body>)
  N=${URL##*/}                                                  # the ID; return it as #$N
  CHILD_ID=$(gh api "repos/$R/issues/$CHILD" --jq .id)          # parent: the API takes the child's id
  gh api -X POST "repos/$R/issues/$PARENT/sub_issues" -F sub_issue_id="$CHILD_ID"
  BLOCKER_ID=$(gh api "repos/$R/issues/$BLOCKER" --jq .id)      # one call per blocker
  gh api -X POST "repos/$R/issues/$N/dependencies/blocked_by" -F issue_id="$BLOCKER_ID"
  ```
  Existing links (for `import`'s skip; GitHub refuses a duplicate with a 422):
  `gh api "repos/$R/issues/$PARENT/sub_issues" --jq '.[].number'`,
  `gh api "repos/$R/issues/$N/dependencies/blocked_by" --jq '.[].number'`.
- **`update-bug`** severity swap: remove the old `severity:*` label and add the new one in the same
  `gh issue edit`. **`comment-bug`:** `gh issue comment "$N" --repo "$R" --body-file <note>`.
- **`setup`:** idempotent; `--force` updates an existing label's colour and description.
  ```sh
  for l in feature bug in-progress reopened wontfix not-a-defect \
           severity:critical severity:high severity:medium severity:low; do
    gh label create "$l" --repo "$R" --force
  done
  ```
  When `R` is this checkout's own remote, also write `.github/ISSUE_TEMPLATE/specflow-feature.md`
  and `specflow-bug.md`, each starting with the YAML front matter GitHub needs (`name`, `about`,
  and `labels: feature` or `labels: bug`) and then the body layout's empty sections, and leave them
  for the caller to commit. When `R` is another repo, skip the templates and say so.
