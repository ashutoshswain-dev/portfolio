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
  xray: ProjectXRaySpec;
}

export const OWNER = {
  name: "Ashutosh Swain",
  shortName: "ASHU",
  handle: "ashutoshswain-dev",
  location: "Bhubaneswar, India",
  coordinates: "20.2961° N, 85.8245° E",
  timezone: "IST (UTC+5:30)",
  role: "Full-Stack & AI Systems Engineer",
  tagline: "Turning complex business systems & raw data into production software.",
  bio: "Full-stack & AI systems engineer based in Bhubaneswar, India—building production software by day and architecting commercial backends, retrieval-augmented AI engines, and real-time operational tools outside office hours.",
  githubUrl: "https://github.com/ashutoshswain-dev",
  secondaryGithubHandle: "ASHU00ASHU",
  secondaryGithubUrl: "https://github.com/ASHU00ASHU",
  resumeUrl: "/resume.pdf",
  email: "hello@ashutoshswain.dev",
  craftTimeline: [
    {
      step: "01",
      title: "Start from the ground truth",
      detail: "Before writing UI, I model the real operational bottlenecks—GST tax splits, credit ledgers, shift handoffs, or multi-turn policy citations—as strict schemas and invariants.",
    },
    {
      step: "02",
      title: "Enforce boundaries & evals",
      detail: "Zod / Pydantic contracts at every API boundary, explicit RBAC across user roles, and deterministic regression gates for retrieval AI so changes never fail silently.",
    },
    {
      step: "03",
      title: "Ship resiliently, design with restraint",
      detail: "Docker Compose parity, Redis caching with graceful fallback when offline, and clean monochrome interfaces that stay fast, readable, and calm under pressure.",
    },
  ],
  storyTiles: [
    {
      code: "01",
      title: "Systems-First Thinking",
      detail: "Validation boundaries, normalized PostgreSQL schemas, and explicit RBAC before interface polish.",
    },
    {
      code: "02",
      title: "Evaluation-Driven AI",
      detail: "Hybrid lexical + semantic retrieval, citation grounding, deterministic regression gates, and unit tests.",
    },
    {
      code: "03",
      title: "Zero-Fluff Production Shipping",
      detail: "Docker Compose parity, Redis caching & rate limits with graceful degradation when services are offline.",
    },
    {
      code: "04",
      title: "Tactile Frontend Craft",
      detail: "Restrained typography, physical inertia, 3D WebGL storytelling, and instant plain-mode escape hatches.",
    },
  ],
  principles: [
    {
      code: "01",
      title: "Schema & Invariants First",
      detail: "Validation boundaries (Zod / Pydantic), normalized PostgreSQL tables, and explicit RBAC before UI polish.",
    },
    {
      code: "02",
      title: "Grounded AI, Never Vibes",
      detail: "Hybrid lexical + semantic retrieval, citation anchoring, deterministic regression suites, and unit tests.",
    },
    {
      code: "03",
      title: "Resilient Local-to-Prod",
      detail: "Docker Compose parity, Redis caching & rate limits with graceful degradation when services are offline.",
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
    "Hybrid RAG",
    "Zod",
    "RBAC",
    "WebGL",
  ],
  stackGroups: [
    {
      label: "Languages & Core",
      items: ["TypeScript", "Python", "SQL", "JavaScript"],
    },
    {
      label: "Backend & Data",
      items: ["NestJS", "FastAPI", "Next.js App Router", "PostgreSQL", "Prisma", "Redis", "Zod"],
    },
    {
      label: "AI & Retrieval",
      items: ["Hybrid RRF Search", "Fuzzy BM25 Expansion", "Turn-Anchored Memory", "Citation Grounding", "Regression Gates"],
    },
    {
      label: "Frontend & Infra",
      items: ["React", "Tailwind CSS", "Framer Motion", "Three.js / WebGL", "Matter.js", "Docker Compose"],
    },
  ],
};

export const PROJECTS: ProjectCaseStudy[] = [
  {
    slug: "tradeos",
    artifactId: "artifact-tradeos",
    code: "01",
    title: "TradeOS",
    subtitle: "Commercial Operations & GST Billing Backend",
    category: "Full-Stack System",
    status: "Flagship",
    summary:
      "Commercial invoicing, GST billing, inventory tracking, udhaar (credit) collections, and role-based staff management built for real trade workflows.",
    friction: "Distributors lose hours reconciling GST invoices, stock movement, and customer credit (udhaar) across fragile spreadsheets.",
    system: "Modular NestJS backend with strict Zod request boundaries, normalized PostgreSQL ledgers, Redis caching, Docker Compose parity, and multi-staff RBAC.",
    proof: "Full GST invoicing, real-time inventory ledger, udhaar settlement tracking, and owner/accountant/operator permissions.",
    problem:
      "Small and mid-sized distributors juggle fragmented spreadsheets for GST invoices, stock movement, customer credit ledgers (udhaar), and staff permissions—leading to reconciliation errors and slow billing counters.",
    architecture: [
      "Modular NestJS API with strict Zod schema validation at every request boundary.",
      "Relational PostgreSQL schema capturing invoices, GST tax splits, inventory ledger entries, and udhaar credit settlements.",
      "Redis-backed caching and session/throttle support for snappy counter operations.",
      "Docker Compose setup for reproducible local development and single-command service orchestration.",
      "Role-based staff management separating owner, accountant, and counter operator permissions.",
    ],
    highlights: [
      "GST-compliant commercial invoicing & billing flows",
      "Real-time inventory tracking tied to invoice line items",
      "Udhaar credit ledger & collections tracking",
      "Role-based access control (RBAC) for multi-staff shops",
    ],
    stack: ["TypeScript", "NestJS", "Zod", "PostgreSQL", "Redis", "Docker"],
    repoUrl: "https://github.com/ashutoshswain-dev",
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
    subtitle: "Conversational Policy Retrieval Engine",
    category: "AI & Retrieval",
    status: "Flagship",
    summary:
      "Conversational policy retrieval agent with hybrid RRF search, fuzzy BM25 vocabulary expansion, turn-anchored memory, citation grounding, 50-case regression gate, and 62 unit tests.",
    friction: "Generic RAG chatbots hallucinate policy clauses, drop context in follow-ups, and silently break when prompts or chunking shift.",
    system: "Python/FastAPI pipeline combining hybrid Reciprocal Rank Fusion (RRF), fuzzy BM25 expansion, turn-anchored memory, and strict source citation grounding.",
    proof: "Backed by a 50-case regression gate and 62 passing unit tests across retrieval and formatting logic.",
    problem:
      "Generic RAG chatbots hallucinate policy rules, lose context across multi-turn follow-ups, and break silently whenever prompts or chunking strategies change.",
    architecture: [
      "FastAPI service orchestrating a multi-stage hybrid retrieval pipeline.",
      "Reciprocal Rank Fusion (RRF) combining lexical and dense signals for resilient ranking.",
      "Fuzzy BM25 vocabulary expansion to bridge phrasing gaps between user questions and formal policy text.",
      "Turn-anchored conversational memory that keeps follow-up references tied to verified prior turns.",
      "Strict citation grounding so every factual claim maps back to retrieved source clauses.",
    ],
    highlights: [
      "Hybrid RRF search + fuzzy BM25 vocabulary expansion",
      "Turn-anchored memory & verifiable citation grounding",
      "50-case regression gate preventing retrieval/answer drift",
      "62 passing unit tests across retrieval and formatting logic",
    ],
    stack: ["Python", "FastAPI", "Hybrid RRF", "BM25", "Citation Grounding"],
    repoUrl: "https://github.com/ashutoshswain-dev",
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
    subtitle: "Real-Time Project Management & Client Delivery Portal",
    category: "Operational Platform",
    status: "Live Portal",
    summary:
      "Real-time project management platform and client delivery portal built for internal teams and external clients with granular role-based access control and live deliverable handoffs.",
    friction: "Internal task tracking and client sign-offs splinter across chats and email threads—creating blind spots around ownership and delivery status.",
    system: "Unified dual-surface workspace with granular RBAC separating internal team operations from scoped client views and live deliverable handoffs.",
    proof: "Live production login portal deployed at vortexx-ops.com with account-scoped portal routing.",
    problem:
      "Agencies and delivery teams split internal task tracking from client sign-offs across scattered chats, spreadsheets, and email threads—creating blind spots around ownership, status, and final deliverable handoffs.",
    architecture: [
      "Dual-surface workspace uniting internal team operations and scoped external client views.",
      "Granular role-based access control isolating client-visible milestones from internal notes and workflows.",
      "Structured deliverable handoff flows tracking review status, feedback cycles, and completion history.",
      "Authenticated portal entry backed by session-guarded accounts and role-specific landing routes.",
    ],
    highlights: [
      "Internal team & external client unified portal",
      "Granular role-based access control (RBAC)",
      "Live deliverable handoffs & status tracking",
      "Production login portal deployed at vortexx-ops.com",
    ],
    stack: ["Full-Stack", "RBAC", "Client Portal", "Live Handoffs", "Auth"],
    repoUrl: "https://github.com/ashutoshswain-dev",
    liveUrl: "https://vortexx-ops.com/accounts/login/?next=/",
    liveLabel: "Live Portal",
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
    subtitle: "Extensible Human Resource Management System",
    category: "Enterprise Platform",
    status: "Flagship",
    summary:
      "End-to-end HR operations platform covering employee records, attendance, leave management, shift tracking, payroll workflows, and role-based access control.",
    friction: "Growing teams outgrow manual HR spreadsheets as attendance logs, shift handoffs, leave balances, and payroll inputs drift out of sync.",
    system: "Normalized employee directory connecting attendance punches, shift tracking, leave approval workflows, payroll runs, and role-scoped RBAC.",
    proof: "Separates employee self-service, manager approvals, and HR admin controls inside one cohesive schema.",
    problem:
      "Growing teams outgrow manual HR sheets quickly—attendance logs, shift handoffs, leave balances, and payroll inputs drift out of sync across roles.",
    architecture: [
      "Normalized employee directory linking attendance logs, shift assignments, and leave requests.",
      "Configurable shift tracking and leave approval state machines with auditability.",
      "Payroll calculation workflow anchored to verified attendance and approved leave data.",
      "Granular RBAC separating employee self-service, manager approvals, and HR admin controls.",
    ],
    highlights: [
      "Unified employee records & org structure",
      "Attendance logging & shift tracking workflows",
      "Leave request & approval lifecycle",
      "Payroll integration & RBAC enforcement",
    ],
    stack: ["TypeScript", "Next.js", "PostgreSQL", "RBAC", "REST API"],
    repoUrl: "https://github.com/ashutoshswain-dev",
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
    problem: "Inspecting suspicious files, URLs, and Windows executables (.exe / .dll) requires switching between threat feeds and manual binary analysis.",
    approach: "Dual Flask web workflow combining VirusTotal API static intelligence (files, hashes, URLs) with a Random Forest classifier trained on PE-header features extracted via pefile and filtered by feature importance.",
    outcome: "README reports 99% overall accuracy across 3,923 PE samples (99.13% avg train / 98.63% avg validation).",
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
    problem: "Understanding how convolutional architectures compare against lightweight dense networks and Extreme Learning Machines across vision and time-series tasks.",
    approach: "Side-by-side Jupyter notebooks comparing a 3-layer Conv2D CNN (TensorFlow/Keras), a ~105K-parameter feedforward NN on MNIST, and an ELM AAPL stock forecasting experiment with an interactive Streamlit app.",
    outcome: "98.85% test accuracy reported for the MNIST CNN model with interactive visualization.",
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
    problem: "Outdoor navigation and weather awareness fail when hikers and trekkers lose cellular connectivity.",
    approach: "Offline-first Kotlin/Jetpack Android utility reading onboard SensorManager APIs (barometer, temperature, altitude) with compass backtracking, beacons, path retracing, and local SQLite (Room) persistence.",
    outcome: "Self-contained sensor-driven survival and navigation toolkit with zero internet dependency.",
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
  "Technical Architecture Review",
] as const;

export const STUDIO_TIMELINES = [
  "Immediate (Next 2 weeks)",
  "This Quarter",
  "Flexible / Exploring",
] as const;
