# Tracker — GitLab

GitLab issues in `gitlab.project` on `gitlab.host`. Shared model, body layout, write protocol and
`import`: [issue-mode.md](issue-mode.md). This file maps them to GitLab.

```json
{ "tracker": "gitlab", "gitlab": { "project": "group/project", "host": "gitlab.com", "access": "glab" } }
```

`access` is `glab` (the GitLab CLI) or `mcp:<server>` (a GitLab MCP server or connector).
`host` defaults to `gitlab.com`; set it for self-managed GitLab.

---

## Access check

First, every time; stop with the fix if it fails.

- **`glab`**: needs `jq` for reading the config.
  ```sh
  H=$(jq -r '.gitlab.host // "gitlab.com"' .specflow/specflow.json)
  P=${P:-$(jq -r '.gitlab.project' .specflow/specflow.json)}
  glab auth status --hostname "$H" || exit 1       # fix: glab auth login --hostname "$H"
  PE=$(jq -rn --arg p "$P" '$p|@uri')               # URL-encoded project path for glab api
  ```
- **`mcp:<server>`**: call one read tool on the project (get the project, or list one issue). A
  disconnected or unauthorized server is the failure; the fix is reconnecting it in the host.

Issue links: use `glab api` when `glab` is installed and signed in; with MCP only, use the server's
issue-link tool if it has one, else stop and report the gap.

`P` is `gitlab.project`, or the project `specflow-setup` passes in for `setup` and `import`.

---

## Mapping

| Piece | GitLab |
|---|---|
| ID | project issue number (`iid`): `#42` display, `42` in paths; `group/project#42` link when `P` is not `origin` |
| Kind | label `feature` or `bug` |
| Domain | label `domain:<slug>`; its description holds the scope |
| Parent | a `relates_to` link to the parent, plus the line `Parent: #N` at the top of the `plan` (feature) or `bug` section |
| Blocker | an `is_blocked_by` link; where the tier refuses it (blocking links need Premium), a `relates_to` link plus a `Blocked by: #N` line under the `Parent` line |
| Severity | label `severity:critical`, `severity:high`, `severity:medium`, `severity:low` |
| Section markers | `<!-- specflow:<s> -->` … `<!-- /specflow:<s> -->`, as on GitHub |
| Size budget | 60,000 characters |

Use plain `domain:<slug>` labels, not scoped `domain::<slug>` (scoped labels need Premium and would
let GitLab drop a second domain silently; the one-domain rule is the tracker's). Milestones for
releases.

### Status moves

GitLab has no close reason, so labels carry it.

| Status | State | Labels |
|---|---|---|
| To Do / Open | opened | none of the status labels |
| In Progress | opened | `in-progress` |
| Reopened (bug) | opened | `reopened` |
| Done / Fixed | closed | status labels removed |
| Retired | closed | `retired` |
| Won't Fix | closed | `wontfix` |
| Not a Defect | closed | `not-a-defect` |

```sh
glab issue update "$N" -R "$P" --unlabel in-progress,reopened,retired,wontfix,not-a-defect   # clear first
glab issue update "$N" -R "$P" --label in-progress                                         # In Progress
glab issue close "$N" -R "$P"                                                               # any closed status
glab issue reopen "$N" -R "$P"                                                              # back to open
```

---

## Calls (`glab`)

With MCP, use the server's tool for the same step. `glab` reads the host from `GITLAB_HOST` or
the repo remote; export `GITLAB_HOST="$H"` when `P` lives on another host.

- **Read a body for a write:**
  `glab api "projects/$PE/issues/$N" | jq '{description, updated_at}'`; re-check `updated_at`;
  write with `glab api -X PUT "projects/$PE/issues/$N" -F "description=@<file>"`.
- **`list`:**
  ```sh
  glab api --paginate "projects/$PE/issues?labels=feature&state=all&per_page=100" \
    | jq '[.[] | {iid, title, state, labels}]'
  glab api --paginate "projects/$PE/labels?search=domain:&per_page=100" | jq '[.[] | {name, description}]'
  ```
  Same with `labels=bug` or `labels=domain:<slug>`; add `description` to the `jq` for `Imported from`.
- **`get`:** strip a leading `#`, or take the last path segment of an issue URL (`…/-/issues/42`):
  ```sh
  glab api "projects/$PE/issues/$N"
  glab api --paginate "projects/$PE/issues/$N/notes?per_page=100"      # comments
  ```
- **`create`:**
  ```sh
  glab label create -R "$P" --name "domain:$SLUG" --description "<one sentence>"         # domain
  URL=$(glab issue create -R "$P" --title "Name" --label feature,domain:$SLUG \
        --description "$(cat <body>)" --yes)
  N=${URL##*/}                                                    # the ID; return it as #$N
  PID=$(glab api "projects/$PE" | jq .id)
  glab api -X POST "projects/$PE/issues/$CHILD/links" \
    -F target_project_id="$PID" -F target_issue_iid="$PARENT" -F link_type=relates_to       # parent
  glab api -X POST "projects/$PE/issues/$N/links" \
    -F target_project_id="$PID" -F target_issue_iid="$BLOCKER" -F link_type=is_blocked_by   # blocker
  ```
  Existing links (for `import`'s skip): `glab api "projects/$PE/issues/$N/links" | jq '[.[] | {iid, link_type}]'`.
- **`update-bug`** severity swap: `--unlabel` the old `severity:*` and `--label` the new one in one
  `glab issue update`. **`comment-bug`:** `glab issue note "$N" -R "$P" -m "$(cat <note>)"`.
- **`setup`:** idempotent; skip a label that already exists.
  ```sh
  for l in feature bug in-progress reopened retired wontfix not-a-defect \
           severity:critical severity:high severity:medium severity:low; do
    glab label create -R "$P" --name "$l" 2>/dev/null || true
  done
  ```
  Blocking links: don't probe with throwaway issues. The first time a blocker is linked, try
  `is_blocked_by`; if GitLab refuses it for the tier, use the fallback form from **Mapping** and
  report it once.
  When `P` is this checkout's own remote, also write `.gitlab/issue_templates/specflow-feature.md`
  and `specflow-bug.md` with the body layout's empty sections (and a `/label ~feature` or
  `/label ~bug` quick action), and leave them for the caller to commit. When `P` is another project,
  skip the templates and say so.
