export type SectionSlug =
  | 'getting-started'
  | 'core-workflow'
  | 'skills'
  | 'examples'
  | 'faq';

export type SkillTier = 'core' | 'optional' | 'bonus';
export type SkillCategory =
  | 'Project Definition'
  | 'Feature Design'
  | 'Implementation and Cleanup'
  | 'Quality Assurance'
  | 'Bonus Skills'
  | 'Orchestration Skills';

export interface Skill {
  slug: string;
  label: string;
  purpose: string;
  whenToUse: string;
  tier: SkillTier;
  category: SkillCategory;
}

export interface WorkflowPath {
  id: string;
  label: string;
  icon: 'comprehensive' | 'conservative' | 'minimal' | 'lean';
  sequence: string;
  description: string;
  note: string;
  /** Primary CTA target URL for this path — used by the merged path hub. */
  action: string;
}

export interface SkillSeries {
  range: string;
  title: string;
  description: string;
}

export interface LifecycleStage {
  label: string;
  title: string;
  description: string;
  steps: string[];
}

export const siteMeta = {
  title: 'SpecFlow',
  description: 'A small spec-driven workflow for building software with AI.',
  github: 'https://github.com/ajelinek/SpecFlow',
};

export const docSections: Array<{ slug: SectionSlug; label: string; summary: string }> = [
  {
    slug: 'getting-started',
    label: 'Getting Started',
    summary: 'The shortest path to a first run.',
  },
  {
    slug: 'core-workflow',
    label: 'Core Workflow',
    summary: 'The recommended default delivery loop: define, specify, implement and validate.',
  },
  {
    slug: 'skills',
    label: 'Full Skill Catalog',
    summary: 'The full catalog.',
  },
  {
    slug: 'examples',
    label: 'Examples',
    summary: 'Example prompt sequences.',
  },
  {
    slug: 'faq',
    label: 'FAQ',
    summary: 'Short answers to common questions.',
  },
];

export const coreWorkflow = [
  {
    slug: '201-high-level-design',
    label: '201-high-level-design',
    title: 'Define the feature',
    description: 'Create a short overview of the feature, its scope, and the primary user journey.',
  },
  {
    slug: '202-spec-design',
    label: '202-spec-design',
    title: 'Specify behavior',
    description: 'Write the Gherkin scenarios that describe the expected behavior in user terms.',
  },
  {
    slug: '301-spec-implementation',
    label: '301-spec-implementation',
    title: 'Implement against the spec',
    description: 'Design in memory, independently review the design twice, build tests-first, then freshly review, refine, and validate.',
  },
] as const;

export const workflowPaths: WorkflowPath[] = [
  {
    id: 'full',
    label: 'Comprehensive',
    icon: 'comprehensive',
    sequence: '100 -> 101 -> 102 -> 103 -> 104 -> 105 -> 106 -> 107 -> 108 loop -> 110 -> 201 -> 202 -> 301 -> 401 source -> 401 test',
    description: 'The full lifecycle, for when the product, architecture, UX, and feature plan all need to be explicit before coding starts.',
    note: 'Best for greenfield work, major rewrites, and teams that want every reviewable artifact.',
    action: '/getting-started/',
  },
  {
    id: 'conservative',
    label: 'Conservative',
    icon: 'conservative',
    sequence: '100 -> 101 -> 102 -> 103 -> 104 -> 105 -> 106 -> 107 -> 201 -> 202 -> 301 -> 401 source -> 401 test',
    description: 'Define the project first, then move into the steady delivery loop.',
    note: 'Recommended default when a project needs more up-front clarity before steady delivery.',
    action: '/getting-started/',
  },
  {
    id: 'lean',
    label: 'Minimal',
    icon: 'minimal',
    sequence: '201 -> 202 -> 301',
    description: 'Skip project definition when the product and architecture are already clear.',
    note: 'Best default for normal feature work in an existing repo with solid context.',
    action: '/getting-started/',
  },
  {
    id: 'crazy-lean',
    label: 'Lean',
    icon: 'lean',
    sequence: '301',
    description: 'Start at 301. Code-grounded design, tests-first implementation, independent diff review with bounded cleanup, and validation still happen.',
    note: 'Fewest persisted artifacts, not fewer safeguards. Use it when the scope is already clear.',
    action: '/core-workflow/',
  },
];

export const skillSeries: SkillSeries[] = [
  {
    range: '100 Series',
    title: 'Project understanding',
    description: 'Document the domain, product, architecture, UX, and feature map so later feature work has real context.',
  },
  {
    range: '200 Series',
    title: 'Feature design',
    description: 'Define one feature with 201 and specify its behavior with 202; 301 owns implementation design and reviews.',
  },
  {
    range: '300 Series',
    title: 'Implementation',
    description: 'Design and independently review before building tests-first, then freshly review, refine, and validate — or use the test-only path for existing behavior.',
  },
  {
    range: '400 Series',
    title: 'Correction and cleanup',
    description: 'Triage failing tests when the right fix path is unclear, or run a deliberate cleanup pass over an already-changed scope.',
  },
  {
    range: '500 Series',
    title: 'Quality Assurance',
    description: 'Explore a live, running site for defects with a real browser, then reproduce and fix each logged defect.',
  },
  {
    range: '900 Series',
    title: 'Orchestration',
    description: 'Cross-cutting loops that wrap around other skills — a reusable review/converge primitive and a full end-to-end feature orchestrator built on top of it.',
  },
];

export const lifecycleStages: LifecycleStage[] = [
  {
    label: '100 Series',
    title: 'Build shared project context',
    description: 'Start here on new projects and on existing projects where the product, architecture, or UX context is still fuzzy.',
    steps: [
      '100-domain-knowledge',
      '101-project-overview',
      '102-system-architecture',
      '103-common-data-model',
      '104-backend-architecture',
      '105-frontend-architecture',
      '106-ui-design',
      '107-ui-experience',
    ],
  },
  {
    label: '108 Loop',
    title: 'Design specific pages only where needed',
    description: 'Use stateful HTML to review a page or related views, and refresh the shared page/route index each run.',
    steps: ['108-ui-page-design'],
  },
  {
    label: '110',
    title: 'Map the feature backlog',
    description: 'Turn the product into capabilities and thin vertical slices that the feature loop can pick up one by one.',
    steps: ['110-feature-overview'],
  },
  {
    label: 'Development Loop',
    title: 'Repeat per feature',
    description: 'Define the feature and specify its behavior, then let 301 design, independently review, build tests-first, refine, and validate.',
    steps: [
      '201-high-level-design',
      '202-spec-design',
      '301-spec-implementation',
    ],
  },
];

export const skills: Skill[] = [
  {
    slug: '100-domain-knowledge',
    label: '100-domain-knowledge',
    purpose: 'Research the domain, users, workflows, terminology, regulations, and constraints before planning — including market research and what makes a product unique or its key differentiators — usually through evidence-backed live research.',
    whenToUse: 'Use it when the product space is unfamiliar, regulated, terminology-heavy, or when project understanding is weak.',
    tier: 'optional',
    category: 'Project Definition',
  },
  {
    slug: '101-project-overview',
    label: '101-project-overview',
    purpose: 'Define what the product is, who it serves, and why it matters.',
    whenToUse: 'Use it at the start of a new project after domain research, or when product framing is unclear.',
    tier: 'optional',
    category: 'Project Definition',
  },
  {
    slug: '102-system-architecture',
    label: '102-system-architecture',
    purpose: 'Record the system shape, major components, stack choices, and testing approach.',
    whenToUse: 'Use it when you need a shared technical baseline before implementation work begins.',
    tier: 'optional',
    category: 'Project Definition',
  },
  {
    slug: '103-common-data-model',
    label: '103-common-data-model',
    purpose: 'Design relational schemas in one project-wide DBML file, and non-relational entities in Markdown, with relationships and business rules.',
    whenToUse: 'Use it when the team needs a shared language for data before backend or frontend design.',
    tier: 'optional',
    category: 'Project Definition',
  },
  {
    slug: '104-backend-architecture',
    label: '104-backend-architecture',
    purpose: 'Specify API structure, service layering, data access, and backend security patterns.',
    whenToUse: 'Use it when the backend needs concrete implementation conventions before feature work.',
    tier: 'optional',
    category: 'Project Definition',
  },
  {
    slug: '105-frontend-architecture',
    label: '105-frontend-architecture',
    purpose: 'Specify component structure, state boundaries, styling rules, and frontend integration patterns.',
    whenToUse: 'Use it when the frontend needs clear architectural rules before detailed page work.',
    tier: 'optional',
    category: 'Project Definition',
  },
  {
    slug: '106-ui-design',
    label: '106-ui-design',
    purpose: 'Record the visual direction, color, typography, spacing, component appearance, and motion.',
    whenToUse: 'Use it when visual decisions need clarity; navigation design can happen independently.',
    tier: 'optional',
    category: 'Project Definition',
  },
  {
    slug: '107-ui-experience',
    label: '107-ui-experience',
    purpose: 'Record user paths, navigation, interaction and recovery behavior, and a scoped page/route inventory.',
    whenToUse: 'Use it when user tasks, navigation, or shared interaction behavior need clarity, independently of visual design.',
    tier: 'optional',
    category: 'Project Definition',
  },
  {
    slug: '108-ui-page-design',
    label: '108-ui-page-design',
    purpose: 'Design a page or related views with high-fidelity HTML, selectable states, concise notes, and a maintained route index.',
    whenToUse: 'Use it when a page needs a detailed visual/interaction reference, or the page design index needs updating.',
    tier: 'optional',
    category: 'Project Definition',
  },
  {
    slug: '110-feature-overview',
    label: '110-feature-overview',
    purpose: 'Group the product into capabilities and thin vertical feature slices, with stable feature IDs that later design docs can reference.',
    whenToUse: 'Use it when the team needs a concise backlog after the main project docs exist.',
    tier: 'optional',
    category: 'Project Definition',
  },
  {
    slug: '201-high-level-design',
    label: '201-high-level-design',
    purpose: 'Create a concise feature overview, scope boundary, and user journey for one feature.',
    whenToUse: 'Use it first when you are starting design work for a specific feature.',
    tier: 'core',
    category: 'Feature Design',
  },
  {
    slug: '202-spec-design',
    label: '202-spec-design',
    purpose: 'Write Gherkin scenarios with module and lifecycle tagging that describe the feature behavior.',
    whenToUse: 'Use it once a feature has a high-level design that defines its scope and user journey.',
    tier: 'core',
    category: 'Feature Design',
  },
  {
    slug: '301-spec-implementation',
    label: '301-spec-implementation',
    purpose: 'Ground the design in existing code, build tests-first, then run an independent diff review and bounded cleanup before final validation.',
    whenToUse: 'Use it for the main implementation pass when the change is larger than a tiny isolated edit.',
    tier: 'core',
    category: 'Implementation and Cleanup',
  },
  {
    slug: '302-test-implementation',
    label: '302-test-implementation',
    purpose: 'Add or repair automated tests for behavior that already exists, with only minimal UI testability hooks if needed.',
    whenToUse: 'Use it when production behavior is already in place but the automated coverage is weak or missing.',
    tier: 'optional',
    category: 'Implementation and Cleanup',
  },
  {
    slug: '401-cleanup',
    label: '401-cleanup',
    purpose: 'Run a separate cleanup-only pass on either changed source files or changed test files inside a strict scope.',
    whenToUse: 'Use it after implementation only when an existing changed set needs a deliberate cleanup pass.',
    tier: 'optional',
    category: 'Implementation and Cleanup',
  },
  {
    slug: '402-test-correction',
    label: '402-test-correction',
    purpose: 'Investigate a failing automated test and decide whether the right correction is in the test, in source, or in the intended behavior itself.',
    whenToUse: 'Use it when a red test needs source-vs-test triage before you decide what to change.',
    tier: 'optional',
    category: 'Implementation and Cleanup',
  },
  {
    slug: '501-browser-qa-analyst',
    label: '501-browser-qa-analyst',
    purpose: 'Drive a real, visible Chrome browser through a live site as a QA analyst would, judging each flow against a rubric and against what a reasonable user would expect, and logging anything broken or unintuitive to a running defect backlog.',
    whenToUse: 'Use it for a live, click-driven exploratory test pass — "browser QA", "explore this site for bugs" — when you want defects found and logged, not test cases authored directly.',
    tier: 'optional',
    category: 'Quality Assurance',
  },
  {
    slug: '502-defect-resolution',
    label: '502-defect-resolution',
    purpose: 'Work through the D11 exploratory defect backlog by reproducing each targeted entry, classifying whether the defect is in the tests, the source, or the expected behavior, applying and committing a real fix, updating its status from the outcome, and compacting the resolved history.',
    whenToUse: 'Use it after an exploratory QA pass has logged defects and you want to work the backlog toward resolution, or on its own compact-only mode to reformat an already-resolved history.',
    tier: 'optional',
    category: 'Quality Assurance',
  },
  {
    slug: 'specflow-setup',
    label: 'specflow-setup',
    purpose: 'Set up a project for Claude Code or Codex: choose the backlog tracker (local, GitHub, GitLab, or Jira) and confirm an installed CLI, MCP server, or connector reaches it, write .specflow/AGENTS.md, optionally pin a model per worker role, and install the five workers for Codex.',
    whenToUse: 'Use it right after installing the skills — and again to repair or update the configuration — before running your first feature.',
    tier: 'bonus',
    category: 'Bonus Skills',
  },
  {
    slug: 'context-manager',
    label: 'context-manager',
    purpose: 'Refresh root AGENTS.md guidance, with nested overlays only where subtrees materially differ.',
    whenToUse: 'Use it when repo guidance is missing, stale, or needs local subtree overrides.',
    tier: 'bonus',
    category: 'Bonus Skills',
  },
  {
    slug: 'context-trim',
    label: 'context-trim',
    purpose: "Turn off the plugins, skills, MCP servers, and connectors a project doesn't need, for that project only.",
    whenToUse: 'Use it when tools installed for other projects are taking up context in this one.',
    tier: 'bonus',
    category: 'Bonus Skills',
  },
  {
    slug: 'gap-check',
    label: 'gap-check',
    purpose: "Resolve a workflow's declared Required Inputs from existing context first, then ask about only what's left, one question at a time with a recommended answer.",
    whenToUse: 'Use it inside a workflow that has a short, known list of Required Inputs and needs the missing answers gathered one question at a time with a recommended answer.',
    tier: 'bonus',
    category: 'Bonus Skills',
  },
  {
    slug: 'engineering-principles',
    label: 'engineering-principles',
    purpose: 'Define SpecFlow\'s shared engineering principles, led by reuse over creation: prefer no change, reuse, and extension of existing code over new code and new dependencies.',
    whenToUse: 'Use it before planning, writing, or reviewing code so the same reuse-first standards apply across implementation, tests, and cleanup.',
    tier: 'bonus',
    category: 'Bonus Skills',
  },
  {
    slug: '900-feedback-loop',
    label: '900-feedback-loop',
    purpose: 'Run a bounded review/apply-fix convergence cycle around work that already happened, using isolated subagent contexts for the review and apply-fix roles.',
    whenToUse: 'Use it any time another workflow needs a reusable review-and-converge step around a specific artifact or change set, or to review something and keep fixing it until it passes explicit criteria.',
    tier: 'optional',
    category: 'Orchestration Skills',
  },
  {
    slug: '901-feature-loop',
    label: '901-feature-loop',
    purpose: 'Run one feature end-to-end, headless, through the full SpecFlow pipeline as a single git-tracked run — a green baseline gate, design, happy-path specs, per-scenario build-out, cleanup, an optional expanded-coverage round, a whole-feature review, final validation, and a merge back to the base branch that delivers exactly the validated tree.',
    whenToUse: 'Use it for a feature that genuinely warrants full BDD rigor and branch-level traceability; use a focused implementation or cleanup pass instead for small, isolated changes.',
    tier: 'optional',
    category: 'Orchestration Skills',
  },
];

export const starlightSidebar = [
  {
    label: 'Getting Started',
    items: [
      { label: 'Overview', link: '/getting-started/' },
      { label: 'Custom Agents', link: '/getting-started/custom-agents/' },
    ],
  },
  {
    label: 'Core Workflow',
    items: [
      { label: 'Overview', link: '/core-workflow/' },
    ],
  },
  {
    label: 'Full Skill Catalog',
    link: '/skills/',
  },
  {
    label: 'Project Foundation (100s)',
    items: [
      { slug: 'project-foundation', label: 'Overview' },
      'project-foundation/100-domain-knowledge',
      'project-foundation/101-project-overview',
      'project-foundation/102-system-architecture',
      'project-foundation/103-common-data-model',
      'project-foundation/104-backend-architecture',
      'project-foundation/105-frontend-architecture',
      'project-foundation/106-ui-design',
      'project-foundation/107-ui-experience',
      'project-foundation/108-ui-page-design',
      'project-foundation/110-feature-overview',
    ],
  },
  {
    label: 'Feature Definition (200s)',
    items: [
      { slug: 'feature-design', label: 'Overview' },
      'feature-design/201-high-level-design',
      'feature-design/202-spec-design',
    ],
  },
  {
    label: 'Implementation (300s)',
    items: [
      { slug: 'implementation', label: 'Overview' },
      'implementation/301-spec-implementation',
      'implementation/302-test-implementation',
    ],
  },
  {
    label: 'Correction & Cleanup (400s)',
    items: [
      { slug: 'cleanup', label: 'Overview' },
      'cleanup/401-cleanup',
      'cleanup/402-test-correction',
    ],
  },
  {
    label: 'Quality Assurance (500s)',
    items: [
      { slug: 'quality-assurance', label: 'Overview' },
      'quality-assurance/501-browser-qa-analyst',
      'quality-assurance/502-defect-resolution',
    ],
  },
  {
    label: 'Bonus Skills',
    items: [
      { slug: 'support-skills', label: 'Overview' },
      'support-skills/specflow-setup',
      'support-skills/context-manager',
      'support-skills/context-trim',
      'support-skills/gap-check',
      'support-skills/engineering-principles',
    ],
  },
  {
    label: 'Orchestration Skills (900s)',
    items: [
      { slug: 'orchestration', label: 'Overview' },
      'orchestration/900-feedback-loop',
      'orchestration/901-feature-loop',
    ],
  },
  {
    label: 'Examples',
    items: [
      { slug: 'examples', label: 'Overview' },
      'examples/new-feature-existing-project',
      'examples/greenfield-project-with-more-planning',
      'examples/test-only-workflow',
      'examples/failing-test-triage',
      'examples/cleanup-workflow',
      'examples/using-bonus-skills',
    ],
  },
  { label: 'FAQ', link: '/faq/' },
];

export function getSkillsByCategory() {
  const categories: SkillCategory[] = [
    'Project Definition',
    'Feature Design',
    'Implementation and Cleanup',
    'Quality Assurance',
    'Bonus Skills',
    'Orchestration Skills',
  ];

  return categories.map((category) => ({
    category,
    skills: skills.filter((skill) => skill.category === category),
  }));
}
