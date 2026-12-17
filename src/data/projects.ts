export interface ProjectCaseStudy {
  id: string;
  name: string;
  shortName: string;
  category: "fullstack" | "network";
  status: "LIVE DEMO" | "192 TESTS" | "123 TESTS" | "DARAJA + DPA" | "PRODUCTION CMS";
  tagline: string;
  summary: string;
  metrics: string;
  tech: string[];
  githubUrl: string;
  secondaryRepoUrl?: string;
  secondaryRepoLabel?: string;
  liveUrl?: string;
  caseStudy: {
    problem: string;
    architectureSteps: string[];
    keyDecisions: string[];
    verifiedImpact: string[];
  };
}

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: "report-compiler",
    name: "Weighbridge Report Compiler & Analytics",
    shortName: "report-compiler + report-app",
    category: "fullstack",
    status: "LIVE DEMO",
    tagline: "High-Throughput Axle Metrology, Automated Excel/PDF Builders & Continuity Checks",
    summary:
      "Full-stack weighbridge telemetry and reporting suite powering daily, hourly, mobile-unit, and monthly cluster invoicing Excel and PDF deliverables across Juja and Kanyonyo stations.",
    metrics: "233+ combined commits • Live at dnkreport.netlify.app",
    tech: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL / SQLite", "OpenPyXL", "ReportLab", "Docker / Caddy"],
    githubUrl: "https://github.com/Walshwade-dev/report-compiler",
    secondaryRepoUrl: "https://github.com/Walshwade-dev/report-app",
    secondaryRepoLabel: "Backend Repo (report-app)",
    liveUrl: "https://dnkreport.netlify.app",
    caseStudy: {
      problem:
        "Highway weighbridge stations generate high-volume daily, mobile, and monthly cluster records that previously required tedious manual spreadsheet assembly, risking formatting drift, missing previous-day continuity, and slow monthly invoicing.",
      architectureSteps: [
        "Next.js / TypeScript frontend (report-compiler) ingests daily traffic logs, mobile weighbridge briefings, and cluster datasets with previous-day continuity verification.",
        "FastAPI backend (report-app) runs deterministic Python processing pipelines backed by PostgreSQL (with zero-setup SQLite LAN hosting support).",
        "Exact-template OpenPyXL & ReportLab builders generate pixel-accurate Juja Monthly Summary and Cluster Invoicing workbooks plus executive PDFs.",
        "Integrated Admin Backup & Restore APIs and a NetOps RBAC bridge packaged with Docker Compose and Caddy reverse-proxy configs.",
      ],
      keyDecisions: [
        "Used exact-template OpenPyXL cell styling rather than generic CSV exports so deliverables match KeNHA/station audit formats without manual reformatting.",
        "Added previous-day continuity verification modals in the frontend to catch missing or duplicated shift handovers before report finalization.",
        "Supported dual Postgres/SQLite database operation so the same codebase works in cloud deployments and offline-tolerant local station LANs.",
      ],
      verifiedImpact: [
        "233+ combined commits across report-app (128 commits) and report-compiler (105 commits).",
        "Live production frontend deployed at dnkreport.netlify.app.",
        "Eliminated manual daily/monthly spreadsheet formatting errors across static and mobile weighbridge workflows.",
      ],
    },
  },
  {
    id: "the-gem",
    name: "The Gem — Wakulima Wholesale Suite",
    shortName: "the-gem",
    category: "fullstack",
    status: "DARAJA + DPA",
    tagline: "Offline-Resilient Agritech POS, M-Pesa Daraja STK & Kenya DPA 2019 Ledger",
    summary:
      "Mobile-first wholesale management suite engineered for Wakulima Market (Marikiti) traders—combining truck batch lineage, 14:00 COB reconciliation, Safaricom Daraja STK Push, and Kenya DPA 2019 masking.",
    metrics: "32 commits • Daraja STK Push/Query • Vitest + PGlite suite",
    tech: ["React Native / Expo 58", "TypeScript", "Node.js / Fastify", "PostgreSQL / Drizzle", "Clerk Core 3", "M-Pesa Daraja"],
    githubUrl: "https://github.com/Walshwade-dev/the-gem",
    caseStudy: {
      problem:
        "Produce wholesalers at Wakulima Market manage 4–5 day truck stays, municipal NCC cess rules, casual labor (vibarua), hired sellers, and credit (madeni) on paper—leading to shrinkage, unattributed debt, and cash/M-Pesa drawer mismatches.",
      architectureSteps: [
        "Expo SDK 58 / React Native client (Web, Android, iOS) uses Zustand with in-flight sync promise deduplication and targeted useShallow selectors.",
        "Fastify + Drizzle ORM backend pairs PostgreSQL in production with local PGlite for zero-friction development and Vitest acceptance testing.",
        "Safaricom M-Pesa Daraja integration handles STK Push initiation, Safaricom IP allowlisting, and throttled STK Query polling with 429 exponential backoff.",
        "Clerk Core 3 handles Web Google OAuth redirects, Expo Go deep links, and Client Trust email-OTP second factors alongside seller RBAC quotas.",
      ],
      keyDecisions: [
        "Enforced strict stock lineage on every credit record (Truck Plate + Farm Origin + Date + Authorized User) so debt repayments credit today's drawer without inflating today's sack sales.",
        "Implemented Kenya Data Protection Act (2019) Section 26 consent flags and masked customer phone numbers across seller views.",
        "Parallelized /sync database reads via Promise.all to replace 21 sequential queries and eliminate mobile sync bottlenecks.",
      ],
      verifiedImpact: [
        "32 production commits with automated Vitest + PGlite backend acceptance test coverage.",
        "Render Blueprint (render.yaml) ready for static/backend deployment with startup diagnostics.",
        "Real-world Kenyan domain modeling: NCC Day-1 per-net cess vs Day 2–5 flat Ksh 1,000 fee and 14:00 COB physical sack audit.",
      ],
    },
  },
  {
    id: "netops",
    name: "NETOPS — Network & Endpoint Operations",
    shortName: "NETOPS",
    category: "network",
    status: "123 TESTS",
    tagline: "Agentless LAN Patch Scanner, Cisco Netmiko VLAN Steering & Sophos API",
    summary:
      "Enterprise network and endpoint operations platform automating subnet discovery, agentless LAN patch compliance scanning, scheduled remediation queues, Cisco VLAN 90 quarantine, and Sophos firewall sync.",
    metrics: "123/123 Pytest passing • 1-command simulation demo • Docker",
    tech: ["FastAPI", "React 19", "Python 3.12", "SQLAlchemy", "Cisco Netmiko", "Sophos REST API", "WebSockets"],
    githubUrl: "https://github.com/Walshwade-dev/NETOPS",
    caseStudy: {
      problem:
        "Mid-size networks struggle to track unpatched Windows/Linux endpoints and isolate compromised hosts rapidly without deploying heavy agents or manually SSHing into switches and firewalls during incidents.",
      architectureSteps: [
        "FastAPI backend discovers LAN hosts via ARP/ICMP, resolves MAC OUIs, and runs agentless patch profiling via NetBIOS/TCP probing and local apt inspection.",
        "Centralized remediation engine supports immediate execution or scheduled maintenance windows via an automated 10-second background dispatcher.",
        "Cisco IOS integration (Netmiko) queries switch MAC tables and steers flagged ports to Quarantine VLAN 90 while syncing perimeter state with Sophos Firewall REST APIs.",
        "React 19 + Vite dashboard consumes WebSocket live event streams and exports 1-click PDF (ReportLab) and Excel (OpenPyXL) compliance reports.",
      ],
      keyDecisions: [
        "Built an asynchronous command queue (`INSTALL_ALL_UPDATES`) for optional Windows/Linux agents so updates succeed even behind restrictive endpoint firewalls.",
        "Added a 1-command simulation mode (`./netops.sh demo`) seeding realistic VLAN 20/30/40/90 endpoints for reproducible demos without physical Cisco gear.",
        "Covered discovery, Cisco/Sophos parsers, access schedules, patch scanner, and REST endpoints with 123 automated Pytest checks.",
      ],
      verifiedImpact: [
        "123/123 automated Pytest unit and integration tests passing.",
        "Containerized with dedicated `Dockerfile.backend` and `Dockerfile.frontend` + Nginx config.",
        "Directly informs daily operational network security workflows at weighbridge corridors.",
      ],
    },
  },
  {
    id: "wade-ai",
    name: "wade-ai — Zero-Trust AI Review Gateway",
    shortName: "wade-ai",
    category: "fullstack",
    status: "192 TESTS",
    tagline: "Deterministic <1ms Pre-Tool Policy Engine, SHA-256 TOCTOU & MCP Server",
    summary:
      "Project-independent AI code-review gateway and human-in-the-loop approval router enforcing file-scope boundaries and cryptographic diff checksums before any LLM tokens or commits proceed.",
    metrics: "192/192 Pytest passing • <1ms deterministic gate • MCP JSON-RPC 2.0",
    tech: ["Python 3.12", "PolicyEngine", "SQLite", "MCP JSON-RPC 2.0", "Telegram Bot API", "PreToolUse Hooks"],
    githubUrl: "https://github.com/Walshwade-dev/wade-ai",
    caseStudy: {
      problem:
        "Autonomous coding agents can modify out-of-scope files, bypass constraints, or suffer Time-of-Check to Time-of-Use (TOCTOU) tampering between human approval and git commit—wasting tokens and risking repository integrity.",
      architectureSteps: [
        "ReviewContext Builder packages `.wade-ai/plan.md`, staged git diffs, authorized file lists, and test results into a bounded payload.",
        "Stage 1 Deterministic PolicyEngine evaluates scope bounds, path-traversal guards, and hard constraints in <1ms with $0 LLM cost.",
        "Stage 2 ReviewGateway runs LLM verification (OpenAI primary -> LM Studio fallback) only after deterministic policy checks pass.",
        "Stage 3 ApprovalRouter binds Telegram `[Approve]`/`[Reject]` decisions to `SHA-256(task + normalized_diff)` in SQLite via outbound long-polling (zero open ports).",
      ],
      keyDecisions: [
        "Short-circuited policy violations deterministically before LLM calls to eliminate prompt-injection surface and mitigate OWASP LLM06/LLM07.",
        "Supported four native integration surfaces: CLI (`wade-ai review`), Git `pre-commit`, Antigravity `PreToolUse` hook, and stdio MCP JSON-RPC 2.0 server.",
        "Used outbound Telegram long-polling rather than inbound webhooks so human approvals work cleanly behind NAT/firewalls.",
      ],
      verifiedImpact: [
        "192/192 automated Pytest tests verifying policy rules, TOCTOU hash matching, hook normalization, and MCP transport.",
        "Zero open inbound ports required for remote human-in-the-loop approval.",
      ],
    },
  },
  {
    id: "ruth-cms",
    name: "Ruth-CMS — Database-Backed Portfolio CMS",
    shortName: "ruth-cms",
    category: "fullstack",
    status: "PRODUCTION CMS",
    tagline: "Next.js Full-Stack CMS with Prisma ORM, PostgreSQL & Admin Auth",
    summary:
      "Production content management application built with Next.js, TypeScript, Prisma ORM, and PostgreSQL—featuring authenticated admin editing, profile/contact management, and Vercel deployment.",
    metrics: "TypeScript Strict • Prisma + PostgreSQL • Vercel Ready",
    tech: ["Next.js", "TypeScript", "Prisma ORM", "PostgreSQL", "Tailwind CSS", "Vercel"],
    githubUrl: "https://github.com/Walshwade-dev/ruth-cms",
    caseStudy: {
      problem:
        "Non-technical portfolio owners need to update bio details, projects, and contact information safely without editing source files or triggering redeployments.",
      architectureSteps: [
        "Next.js App Router serves public portfolio views backed by Prisma ORM queries against PostgreSQL.",
        "Protected admin dashboard enables authenticated updates to profile, portfolio items, and contact settings.",
        "Includes identity-verified admin password rotation and RHEL/Debian Prisma binary targets for reliable Vercel serverless builds.",
      ],
      keyDecisions: [
        "Configured explicit Prisma `binaryTargets` after diagnosing serverless engine mismatches on Vercel deployments.",
        "Enforced identity verification prior to admin credential changes.",
      ],
      verifiedImpact: [
        "End-to-end database persistence and admin authentication delivered and clean in git.",
      ],
    },
  },
];
