export interface ProjectXRaySpec {
  tableName: string;
  columns: string[];
  endpoints: string[];
  topologyNodes: string[];
}

export interface ProjectCaseStudy {
  slug: string;
  artifactId: string;
  code: string;
  title: string;
  subtitle: string;
  category: string;
  status: string;
  summary: string;
  friction: string;
  system: string;
  proof: string;
  problem: string;
  architecture: string[];
  highlights: string[];
  stack: string[];
  repoUrl: string;
  liveUrl?: string;
  liveLabel?: string;
  expectedMediaPath: string;
  xray: ProjectXRaySpec;
}

export const OWNER = {
  name: "Ashutosh Swain",
  shortName: "ASHU",
  handle: "ashutoshswain-dev",
  location: "Bhubaneswar, India",
  timezone: "IST (UTC+5:30)",
  role: "Full-Stack & Retrieval Systems Engineer",
  tagline: "Software for real billing counters, policy documents, and small operations teams.",
  bio: "I live and work in Bhubaneswar, India. Most days I build production web applications. After hours I work on commercial backends, citation-grounded retrieval systems, and internal tools that have to survive messy real-world input.",
  githubUrl: "https://github.com/ashutoshswain-dev",
  secondaryGithubHandle: "ASHU00ASHU",
  secondaryGithubUrl: "https://github.com/ASHU00ASHU",
  resumeUrl: "/resume.pdf",
  email: "hello@ashutoshswain.dev",
  expectedPortraitPath: "public/media/ashutosh.jpg",
  craftTimeline: [
    {
      step: "01",
      title: "Model the ledger first",
      detail:
        "Before touching components, I write down the awkward parts: GST tax splits, credit balances, shift handoffs, and multi-turn citation IDs.",
    },
    {
      step: "02",
      title: "Keep contracts strict",
      detail:
        "Zod and Pydantic validation at request boundaries, clear role checks, and regression tests on retrieval pipelines so small edits fail loudly.",
    },
    {
      step: "03",
      title: "Degrade cleanly",
      detail:
        "Docker Compose parity locally, Redis caching with in-memory fallback when offline, and quiet interfaces that stay legible under load.",
    },
  ],
  storyTiles: [
    {
      code: "01",
      title: "Schema first",
      detail: "Strict validation, normalized PostgreSQL tables, and explicit RBAC before polish.",
    },
    {
      code: "02",
      title: "Tested retrieval",
      detail: "Hybrid lexical and dense search with citation spans, unit tests, and regression suites.",
    },
    {
      code: "03",
      title: "Boring reliability",
      detail: "Docker Compose parity, rate limits, and clean fallbacks when Redis or Postgres is down.",
    },
    {
      code: "04",
      title: "Calm interfaces",
      detail: "Readable typography, predictable scroll physics, and a plain-text mode whenever you want it.",
    },
  ],
  principles: [
    {
      code: "01",
      title: "Schema first",
      detail: "Zod or Pydantic boundaries, normalized PostgreSQL tables, and explicit role checks before UI polish.",
    },
    {
      code: "02",
      title: "Cited answers",
      detail: "Hybrid lexical and semantic retrieval with source spans, deterministic evals, and unit tests.",
    },
    {
      code: "03",
      title: "Clean fallbacks",
      detail: "Docker Compose parity, Redis caching, and safe degradation when external services drop.",
    },
  ],
  craftMarquee: [
    "TypeScript",
    "Python",
    "Next.js",
    "NestJS",
    "FastAPI",
    "PostgreSQL",
    "Redis",
    "Docker",
    "Hybrid RRF",
    "Zod",
    "RBAC",
    "Three.js",
  ],
  stackGroups: [
    {
      label: "Languages",
      items: ["TypeScript", "Python", "SQL", "JavaScript"],
    },
    {
      label: "Backend & Data",
      items: ["NestJS", "FastAPI", "Next.js App Router", "PostgreSQL", "Prisma", "Redis", "Zod"],
    },
    {
      label: "Retrieval & Evals",
      items: ["Hybrid RRF Search", "Fuzzy BM25 Expansion", "Turn-Anchored Memory", "Citation Grounding", "Regression Gates"],
    },
    {
      label: "Frontend & Infra",
      items: ["React", "Tailwind CSS", "Framer Motion", "Three.js", "Matter.js", "Docker Compose"],
    },
  ],
};

export const PROJECTS: ProjectCaseStudy[] = [
  {
    slug: "tradeos",
    artifactId: "artifact-tradeos",
    code: "01",
    title: "TradeOS",
    subtitle: "GST billing, inventory, and credit ledger backend",
    category: "Full-Stack",
    status: "Flagship",
    summary:
      "Commercial invoicing, GST calculation, inventory tracking, udhaar (credit) collections, and role-based staff access for trade counters.",
    friction:
      "Distributors reconcile GST bills, stock counts, and customer credit (udhaar) across shared spreadsheets where a single missed entry skews the ledger.",
    system:
      "Modular NestJS API with Zod request validation, normalized PostgreSQL ledgers, Redis caching, Docker Compose parity, and multi-staff roles.",
    proof:
      "Supports GST invoicing, linked inventory movements, udhaar settlements, and owner, accountant, and operator permissions.",
    problem:
      "Small and mid-sized distributors often run GST invoices, stock movement, customer credit ledgers, and staff permissions inside separate spreadsheets. Errors surface only during reconciliation.",
    architecture: [
      "Modular NestJS API with Zod schema validation at every request boundary.",
      "Relational PostgreSQL tables storing invoices, GST tax splits, inventory movements, and udhaar settlements.",
      "Redis caching and throttling for responsive counter lookups.",
      "Docker Compose config for reproducible local development.",
      "Role-based access control separating owner, accountant, and counter operator actions.",
    ],
    highlights: [
      "GST-compliant commercial invoicing and billing flows",
      "Inventory tracking tied directly to invoice line items",
      "Udhaar credit ledger and settlement history",
      "Role-based access control for multi-staff shops",
    ],
    stack: ["TypeScript", "NestJS", "Zod", "PostgreSQL", "Redis", "Docker"],
    repoUrl: "https://github.com/ashutoshswain-dev",
    expectedMediaPath: "public/media/tradeos.png",
    xray: {
      tableName: "invoices / udhaar_ledger",
      columns: ["id (cuid)", "gstin", "subtotal_paise", "tax_split", "balance_due", "staff_role"],
      endpoints: ["POST /invoices", "GET /inventory/sku", "POST /udhaar/settle", "GET /staff/roles"],
      topologyNodes: ["UI Client", "NestJS + Zod", "PostgreSQL", "Redis"],
    },
  },
  {
    slug: "veritas-policy-agent",
    artifactId: "artifact-veritas",
    code: "02",
    title: "Veritas Policy Agent",
    subtitle: "Conversational policy retrieval with citations",
    category: "AI & Retrieval",
    status: "Flagship",
    summary:
      "Policy retrieval agent built with Python and FastAPI, combining hybrid RRF search, fuzzy BM25 expansion, turn-anchored memory, citation grounding, a 50-case regression gate, and 62 unit tests.",
    friction:
      "Naive RAG wrappers invent policy clauses, lose track of references on follow-up questions, and drift quietly after prompt or chunking edits.",
    system:
      "FastAPI pipeline fusing fuzzy BM25 expansion and dense retrieval via Reciprocal Rank Fusion, tied to turn-anchored memory and explicit source spans.",
    proof:
      "Guarded by a 50-case regression gate and 62 passing unit tests across retrieval and formatting code.",
    problem:
      "Most chat wrappers over internal documents invent clauses, drop context in follow-ups, and degrade quietly whenever chunk sizes or prompts change.",
    architecture: [
      "FastAPI service orchestrating a multi-stage hybrid retrieval pipeline.",
      "Reciprocal Rank Fusion (RRF) blending lexical and dense rankings.",
      "Fuzzy BM25 vocabulary expansion to bridge casual phrasing with formal policy wording.",
      "Turn-anchored conversational memory keeping follow-ups linked to prior verified turns.",
      "Citation grounding so factual claims trace back to retrieved clauses.",
    ],
    highlights: [
      "Hybrid RRF search and fuzzy BM25 vocabulary expansion",
      "Turn-anchored memory with source citation grounding",
      "50-case regression gate catching retrieval drift",
      "62 passing unit tests across retrieval and formatting",
    ],
    stack: ["Python", "FastAPI", "Hybrid RRF", "BM25", "Citations"],
    repoUrl: "https://github.com/ashutoshswain-dev",
    expectedMediaPath: "public/media/veritas-policy-agent.png",
    xray: {
      tableName: "policy_chunks / eval_runs",
      columns: ["chunk_id", "doc_ref", "bm25_tokens", "rrf_score", "turn_anchor", "citation_span"],
      endpoints: ["POST /v1/ask", "POST /v1/retrieve", "GET /v1/eval/regression"],
      topologyNodes: ["Query", "BM25 + Fuzzy", "RRF Fusion", "Cited Answer"],
    },
  },
  {
    slug: "vortexx-ops",
    artifactId: "artifact-vortexx",
    code: "03",
    title: "Vortexx Ops",
    subtitle: "Project operations and client delivery portal",
    category: "Operations",
    status: "Live",
    summary:
      "Project management and client delivery portal giving internal teams and external clients role-scoped access to milestones and handoffs.",
    friction:
      "Internal work and client sign-offs split across chat apps and email threads, obscuring who owns the next step.",
    system:
      "Shared workspace with strict role scoping separating internal notes from client-visible deliverables and handoff states.",
    proof:
      "Deployed live at vortexx-ops.com with authenticated, role-routed portal entry.",
    problem:
      "Delivery teams split internal task lists from client approvals across chat threads and email, making ownership and milestone status hard to verify.",
    architecture: [
      "Shared workspace separating internal team notes from scoped external client views.",
      "Role-based permissions controlling which milestones and files clients see.",
      "Structured deliverable handoff flows tracking review status and completion history.",
      "Authenticated login entry routing users by role.",
    ],
    highlights: [
      "Unified internal team and external client portal",
      "Granular role-based access control",
      "Tracked deliverable handoffs and status states",
      "Live login portal at vortexx-ops.com",
    ],
    stack: ["Full-Stack", "RBAC", "Client Portal", "Auth"],
    repoUrl: "https://github.com/ashutoshswain-dev",
    liveUrl: "https://vortexx-ops.com/accounts/login/?next=/",
    liveLabel: "Open Portal",
    expectedMediaPath: "public/media/vortexx-ops.png",
    xray: {
      tableName: "projects / deliverables / roles",
      columns: ["project_id", "client_org_id", "deliverable_state", "rbac_scope", "handoff_at"],
      endpoints: ["GET /accounts/login/", "GET /projects", "POST /deliverables/handoff", "GET /clients/portal"],
      topologyNodes: ["Auth Gate", "RBAC Guard", "Ops Core", "Client View"],
    },
  },
  {
    slug: "hrms-platform",
    artifactId: "artifact-hrms",
    code: "04",
    title: "HRMS Platform",
    subtitle: "Employee records, attendance, shifts, and payroll",
    category: "Platform",
    status: "Flagship",
    summary:
      "Human resource management system covering employee records, attendance logs, shift tracking, leave approvals, payroll inputs, and role permissions.",
    friction:
      "Once a team grows past a handful of people, manual sheets for punches, shifts, leave balances, and payroll drift out of sync every month.",
    system:
      "Normalized directory connecting attendance logs, shift rules, leave approval states, payroll runs, and role-scoped access.",
    proof:
      "Employee self-service, manager approvals, and HR admin controls share a single consistent schema.",
    problem:
      "Manual HR spreadsheets break down once teams juggle shifts, partial leaves, and monthly payroll corrections across multiple managers.",
    architecture: [
      "Normalized employee directory tying together attendance logs, shifts, and leave requests.",
      "Leave approval and shift tracking state transitions with clear audit fields.",
      "Payroll workflows grounded in verified attendance and approved leave rows.",
      "Role permissions dividing employee self-service, manager approvals, and HR admin.",
    ],
    highlights: [
      "Unified employee records and org structure",
      "Attendance logging and shift tracking",
      "Leave request and approval workflow",
      "Payroll inputs linked to RBAC controls",
    ],
    stack: ["TypeScript", "Next.js", "PostgreSQL", "RBAC", "REST API"],
    repoUrl: "https://github.com/ashutoshswain-dev",
    expectedMediaPath: "public/media/hrms-platform.png",
    xray: {
      tableName: "employees / attendance / payroll",
      columns: ["emp_id", "shift_id", "check_in", "leave_status", "pay_period", "rbac_scope"],
      endpoints: ["GET /employees", "POST /attendance/punch", "POST /leaves/approve", "GET /payroll/run"],
      topologyNodes: ["Self-Service", "RBAC Guard", "Workflow Core", "Payroll DB"],
    },
  },
];

export interface ArchiveProject {
  id: string;
  code: string;
  title: string;
  category: string;
  handle: string;
  problem: string;
  approach: string;
  outcome: string;
  stack: string[];
  repoUrl: string;
  demoUrl?: string;
  demoLabel?: string;
}

export const ARCHIVE_PROJECTS: ArchiveProject[] = [
  {
    id: "archive-malware-detection",
    code: "R&D 01",
    title: "Malware Detection & Analysis",
    category: "Security ML",
    handle: "ASHU00ASHU",
    problem:
      "Checking suspicious files, URLs, and Windows executables (.exe / .dll) means bouncing between threat lookups and binary headers.",
    approach:
      "Flask web app pairing VirusTotal static API lookups with a Random Forest classifier trained on PE-header features extracted via pefile.",
    outcome:
      "README reports 99% overall accuracy across 3,923 PE samples (99.13% avg train / 98.63% avg validation).",
    stack: ["Python", "Flask", "Scikit-Learn", "pefile", "VirusTotal API", "Joblib"],
    repoUrl: "https://github.com/ASHU00ASHU/Malware-Detection-and-Analysis-by-Ashutosh",
    demoUrl: "https://malware-detection-and-analysis-by-ashutosh-mwdem7uth4gkjtmhbmu.streamlit.app/",
    demoLabel: "Streamlit Demo",
  },
  {
    id: "archive-mnist-elm",
    code: "R&D 02",
    title: "MNIST CNN & ELM Forecasting Lab",
    category: "Deep Learning",
    handle: "ASHU00ASHU",
    problem:
      "Comparing how convolutional layers stack up against smaller dense networks and Extreme Learning Machines across vision and time-series data.",
    approach:
      "Notebooks contrasting a 3-layer Conv2D CNN (TensorFlow/Keras), a ~105K-parameter feedforward network on MNIST, and an ELM AAPL forecasting run with a Streamlit UI.",
    outcome:
      "98.85% test accuracy reported for the MNIST CNN model in the repo README.",
    stack: ["Python", "TensorFlow", "Keras", "Jupyter", "Streamlit"],
    repoUrl: "https://github.com/ASHU00ASHU/Deep-Learning-Prediction-Models-MNIST-CNN-Stock-Forecasting-",
    demoUrl: "https://d8guvpkpouoydzbv88cghw.streamlit.app/",
    demoLabel: "Streamlit Demo",
  },
  {
    id: "archive-weather-android",
    code: "R&D 03",
    title: "Weather Project (Offline Android)",
    category: "Offline Mobile",
    handle: "ASHU00ASHU",
    problem:
      "Weather and navigation apps stop being useful the moment a trail loses signal.",
    approach:
      "Kotlin/Jetpack Android tool reading onboard SensorManager sensors (barometer, temperature, altitude) with compass backtracking and Room SQLite storage.",
    outcome:
      "Runs locally using device sensors with no network dependency.",
    stack: ["Kotlin", "Android Jetpack", "SensorManager", "Room / SQLite"],
    repoUrl: "https://github.com/ASHU00ASHU/weather-project",
  },
];

export function getProjectBySlug(slug: string): ProjectCaseStudy | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export const CONTACT_SCOPES = [
  "Full-Stack Product",
  "AI / Retrieval Agent",
  "Backend & API Systems",
  "Billing / Ops Workflow",
  "HRMS / Client Portal",
  "Architecture Review",
] as const;

export const STUDIO_TIMELINES = [
  "Next 2 weeks",
  "This quarter",
  "Exploring",
] as const;
