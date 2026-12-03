<!--
  TEMPLATE INSTRUCTIONS (remove this block before committing the filled document)

  This template structures D10-feature-overview.md.
  - Add one section per domain: a stable area of the product, named as a noun (Customer, Events,
    Billing; in a plugin repo, each plugin). Domains have a kebab-case slug, no ID and no status.
  - Add one subsection per feature, identified by F-prefixed IDs (F001, F002, ...)
  - Feature IDs are globally unique across the entire project — never reset per domain
  - Assign the next available F-number when adding a new feature; never reuse a retired ID
  - Each feature belongs to exactly one domain, the one it mostly changes
  - A feature too big for one iteration is a parent feature: its sub-features each get their own
    F-ID and a **Parent** line, and sit directly under it
  - Status: use 🔵 To Do | 🟡 In Progress | 🟢 Done for features
  - Bullets: 3–6 items per feature; each describes a behavior or rule, not an implementation task
  - Dependencies: list F-IDs only (e.g., F001, F003); use "None" if there are none
  - No implementation detail anywhere (no frameworks, SQL, file names)
  - Domain names use product language, not technical layer names
-->

# D10 — Feature Overview

**Product**: [Product name from D01]
**Last updated**: [Date]

---

## Summary

See `.specflow/docs/D01-project-overview.md` for the full product vision and value proposition.

[One sentence: the specific scope of this feature overview — full product, or a named area.]

---

## Domain: [Domain Name] (`[domain-slug]`)

_[One sentence, at most 100 characters: what area of the product this domain covers.]_

### 🔵 F001 — Feature Name

[One sentence: what this feature delivers.]

- [Behavior the feature must satisfy]
- [What happens when the user does X]
- [Constraint, validation, or permission rule that shapes the feature]
- [How the result surfaces to the user — brief, not a layout spec]
- [Edge case or error state the feature must handle]

**Dependencies**: None

---

### 🔵 F002 — Large Feature Name

[One sentence: what this feature delivers. Too big for one iteration, so it is split below.]

- [Behavior]
- [Behavior]

**Dependencies**: F001

---

### 🔵 F003 — Sub-feature Name

[One sentence: the slice of F002 this delivers.]

- [Behavior]
- [Constraint or rule]

**Parent**: F002
**Dependencies**: None

---

## Domain: [Next Domain Name] (`[next-domain-slug]`)

_[One sentence, at most 100 characters: what area of the product this domain covers.]_

### 🔵 F004 — Feature Name

[One sentence: what this feature delivers.]

- [Behavior]
- [Behavior]
- [Constraint or rule]

**Dependencies**: F003

---

<!--
  Continue this pattern for each domain.
  Features within a domain: foundational slices first, dependent features after.
  Reuse an existing domain before adding one; domains last as long as the product does.

  Status key:
  🔵 To Do | 🟡 In Progress | 🟢 Done
-->
