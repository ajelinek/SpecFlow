# .specflow/ Directory Guide

This folder holds SpecFlow's generated project memory. See root `AGENTS.md` for repo-wide guidance.

- `context/` — reusable domain knowledge (e.g. `domain-knowledge.md`). Available across features;
  read the relevant findings when business terminology or constraints are unresolved, not by default.
- `docs/` — project-level design docs (`D01`-`D11`: architecture, data model, UI, etc.). Read the
  docs relevant to the task at hand.
- `features/<F-ID>-<slug>/` — one folder per documented feature (`overview.md`, `specs.feature`).
  `301` keeps code-grounded design and its reviews in memory unless persistence is requested.
- `specflow.json` — a `"tracker"` of `"github"`, `"gitlab"` or `"jira"` means D10, D11 and the
  feature folders live in that tracker's issues instead (a feature's overview and scenarios in its issue body). Reach them through the
  `tracker` skill, never by hand.

## Context and Updates

Start from the request, selected feature, applicable project rules, and scoped code/tests. Open a doc
section for a specific governing decision or unresolved question, not simply because it exists.
Default subjects (honor project path overrides): D01 product; D02 system shape; D03 data; D04 backend;
D05 frontend; D06 visual rules; D07 navigation/interactions; D08 page designs; D10 feature planning;
D11 exploratory defects. Do not create a second index merely to route reads.

Docs own governing decisions and active requirements; code/schema/config own current implementation.
Tests check intended behavior; historical feature plans/mockups are snapshots, not global rules.

**Docs stay high level, and implementation does not edit them.** Do not synchronize documents for
every code change: D01-D08 record decisions, not inventories, so most changes leave them correct.
Implementation, test, cleanup, and defect work (`301`, `302`, `401`, `402`, `502`, `900`, `901`, and
their workers) never edits D01-D08 or `context/`. When an approved change contradicts a documented
decision, finish the work and list a **doc drift** note in the final report (doc, section, what
changed); the user decides whether to rerun the owning `1xx` skill. A conflict found before coding is
a question for the user, not a doc edit. Only a `1xx` skill run or an explicit user request changes
these docs. Backlog records (D10, D11, feature folders or issues) change only through the `tracker`
operations the running workflow names.

## Feature Isolation Rule

Each `features/` folder belongs to exactly one feature. When working on a feature, read and write
only inside that feature's own folder. Do not open, read, or draw context from a different
feature's folder unless the user explicitly asks you to compare or reference it — sibling features
may be stale, superseded, or simply irrelevant to the one in progress. In issue tracker mode the
same rule applies to feature issues: read only the issue of the feature being worked on.
