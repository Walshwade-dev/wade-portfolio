import { ResourceId } from "@/lib/accessResources";

export interface ProjectHighlight {
  id: string;
  index: string;
  category: "fullstack" | "network";
  domainLabel: string;
  title: string;
  problem: string;
  highlight: string;
  frameworks: string[];
  demoResource: ResourceId;
}

export const PROJECTS: ProjectHighlight[] = [
  {
    id: "reporting-platform",
    index: "01",
    category: "fullstack",
    domainLabel: "Full-Stack",
    title: "Automated Telemetry & Compliance Reporting Platform",
    problem:
      "Manual multi-sheet operational reporting and reconciliation drift across distributed stations.",
    highlight:
      "Deterministic template generation, continuity validation, and automated PDF/Excel exports.",
    frameworks: [
      "Next.js",
      "TypeScript",
      "FastAPI",
      "PostgreSQL",
      "OpenPyXL",
      "ReportLab",
    ],
    demoResource: "demo-reporting",
  },
  {
    id: "wholesale-fintech",
    index: "02",
    category: "fullstack",
    domainLabel: "Mobile & FinTech",
    title: "Offline-Resilient Wholesale POS & Mobile Money Ledger",
    problem:
      "Paper-based inventory tracking, unattributed trade credit, and cash/mobile-money drawer mismatches.",
    highlight:
      "Batch-level inventory lineage, mobile money STK reconciliation with backoff, and privacy-masked customer records.",
    frameworks: [
      "React Native / Expo",
      "TypeScript",
      "Fastify",
      "PostgreSQL",
      "M-Pesa Daraja",
    ],
    demoResource: "demo-fintech",
  },
  {
    id: "ai-gateway",
    index: "03",
    category: "fullstack",
    domainLabel: "AI Security",
    title: "Zero-Trust AI Code-Review Gateway & MCP Server",
    problem:
      "Autonomous coding agents making out-of-scope file changes or suffering post-approval tampering.",
    highlight:
      "Sub-millisecond deterministic pre-tool policy checks paired with cryptographic diff verification and human-in-the-loop approval.",
    frameworks: [
      "Python",
      "AST Policy Engine",
      "SQLite",
      "MCP JSON-RPC 2.0",
    ],
    demoResource: "demo-ai-gateway",
  },
  {
    id: "netops-platform",
    index: "04",
    category: "network",
    domainLabel: "NetOps & Security",
    title: "Agentless Network & Endpoint Operations Platform",
    problem:
      "Slow vulnerability visibility and manual endpoint isolation during network incidents.",
    highlight:
      "Agentless LAN compliance scanning, scheduled remediation queues, and automated switch/firewall quarantine workflows.",
    frameworks: [
      "FastAPI",
      "React",
      "Python",
      "SQLAlchemy",
      "Netmiko",
      "Firewall REST APIs",
    ],
    demoResource: "demo-netops",
  },
  {
    id: "cms-platform",
    index: "05",
    category: "fullstack",
    domainLabel: "Full-Stack Web",
    title: "Database-Backed Content Management Platform",
    problem:
      "Non-technical owners needing safe, self-service updates without code edits or redeployments.",
    highlight:
      "Authenticated admin controls, relational persistence, and clean serverless deployment.",
    frameworks: [
      "Next.js",
      "TypeScript",
      "Prisma ORM",
      "PostgreSQL",
      "Tailwind CSS",
    ],
    demoResource: "demo-cms",
  },
];
