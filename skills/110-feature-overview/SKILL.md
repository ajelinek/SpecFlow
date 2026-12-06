---
name: 110-feature-overview
description: >
  Use `110` to define and prioritize the product's feature set as concise, reviewable slices.
  Trigger it for prompts like "110", "feature overview", "feature list", "feature backlog", or
  "what features should we build" after the main project framing is in place.
---

# 110 - Feature Overview

For human-facing Markdown, prefer headings and labeled bullets; use tables only for compact comparisons.
Keep required structured syntax unchanged.

Produce a concise plan organizing work into thin vertical slices grouped by **domain** — what to
build and why, not how. A domain is a stable area of the product or business, a noun (Customer,
Targets, Events, Billing; in a plugin repo, each plugin). It lasts as long as the product does,
usually maps to one module or package, and keeps gaining features. It is not an outcome or a user
action: "Send an event reminder" is a feature, and it belongs to the domain it mostly changes. Keep it scannable; if it reads like a spec, it's
too long.

**Output**: the backlog, through the `tracker` skill — `.specflow/docs/D10-feature-overview.md` in
local mode; `domain:<slug>` labels and feature issues (`create`) in GitHub mode. Load `tracker` first.

---

## Required Inputs

1. **Scope** — full product or a bounded product area
2. **Existing architecture docs** — minimum D01 and D02; D03-D08 help when present
3. **Known features or priorities** — anything the user already named or ranked

---

## Steps

- [ ] **Step 1: Validate inputs.** Resolve with `gap-check`. Missing architecture docs make the
  overview more speculative; note that rather than blocking.

- [ ] **Step 2: Load context.** D01, D02, and any D03/D07 context that helps define natural feature
  boundaries.

- [ ] **Step 3: Identify domains.** The stable areas of the product, each a noun in product
  language (not a technical layer such as "API" or "database"), usually matching how the code is
  organized. Reuse existing domains before adding one; a new domain is for a genuinely new area, not
  for a new batch of work. Give each a kebab-case slug and a one-sentence scope (at most 100
  characters, so it fits a GitHub label description). Confirm new domain names with the user before
  decomposing.

- [ ] **Step 4: Decompose into thin vertical slices.** Prefer more small, reviewable features over
  fewer large ones. Each feature traverses the full stack, is one focused behavior, fits a focused
  iteration, and may be a partial user experience as long as it's a genuine vertical slice. Draft a
  short name, a one-sentence description, 3-6 product-level behavior bullets, and dependencies by
  feature ID — real blockers only, not thematic relationships. Each feature belongs to exactly one
  domain, the one it mostly changes. A feature too big for one focused iteration becomes a parent
  feature: keep its description and bullets, and split it into sub-features, each a full slice with
  its own ID and the parent recorded.

- [ ] **Step 5: Assign IDs, status, and ordering.** Local mode: globally unique feature IDs `F001`,
  `F002`, … that are never reused (the tracker's ID rule), sub-features included. GitHub mode: assign
  none; each feature's ID is the issue number `create` returns in Step 7, so record dependencies and
  parents by name until then. Default status To Do.
  Domains have no ID or status: the slug is the name. Order foundational slices before dependents.

- [ ] **Step 6: Quality check.** Each feature is a true vertical slice, not a layer task or chore;
  bullets describe behavior, not implementation; dependencies are real and minimal; domains are
  distinct nouns, not outcomes or layers; every feature has exactly one domain; user-named priorities are represented.

- [ ] **Step 7: Write and summarize.** Local mode: use `./templates/T10 - Feature Overview.md`.
  GitHub mode: the tracker's `create` for each new domain label, then each feature in dependency
  order (description and bullets as its `plan` section, its `domain:<slug>` label, a parent feature
  as its parent issue, dependencies as blocked-by links, using the IDs earlier `create`s returned); edit existing ones with `update-body`. Then report
  domain and feature counts, missing docs that may shift the list, good starting features, and
  suggest `201-high-level-design` for the first one.
