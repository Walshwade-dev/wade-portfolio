export interface StackTool {
  name: string;
  usage: string;
  modes: ("fullstack" | "network")[];
}

export interface CapabilityGroup {
  index: string;
  layer: string;
  domain: string;
  scope: string;
  icon: "interface" | "services" | "data" | "security";
  primaryModes: ("fullstack" | "network")[];
  items: string[];
  tools: StackTool[];
}

export const CAPABILITIES: CapabilityGroup[] = [
  {
    index: "01",
    layer: "Client & Interface",
    domain: "Frontend & Mobile",
    scope: "Responsive web apps, offline-first mobile POS clients, and accessible interfaces.",
    icon: "interface",
    primaryModes: ["fullstack"],
    items: [
      "TypeScript",
      "Next.js",
      "React",
      "React Native / Expo",
      "Tailwind CSS",
    ],
    tools: [
      {
        name: "TypeScript",
        usage: "Strict end-to-end type safety across web, mobile, and API contracts.",
        modes: ["fullstack", "network"],
      },
      {
        name: "Next.js",
        usage: "App Router SSR/SSG, strict security headers, and server-gated asset routes.",
        modes: ["fullstack"],
      },
      {
        name: "React",
        usage: "Interactive operational dashboards, top-layer dialogs, and real-time views.",
        modes: ["fullstack", "network"],
      },
      {
        name: "React Native / Expo",
        usage: "Offline-resilient wholesale POS and mobile inventory lineage workflows.",
        modes: ["fullstack"],
      },
      {
        name: "Tailwind CSS",
        usage: "Token-driven dark interfaces and responsive component systems.",
        modes: ["fullstack"],
      },
    ],
  },
  {
    index: "02",
    layer: "Application & APIs",
    domain: "Backend & APIs",
    scope: "Deterministic REST/WebSocket services, validation pipelines, and policy engines.",
    icon: "services",
    primaryModes: ["fullstack", "network"],
    items: [
      "Python",
      "FastAPI",
      "Node.js / Fastify",
      "REST & WebSockets",
      "SQLAlchemy / Drizzle",
    ],
    tools: [
      {
        name: "Python",
        usage: "Backend services, AST policy engines, automation CLIs, and reporting pipelines.",
        modes: ["fullstack", "network"],
      },
      {
        name: "FastAPI",
        usage: "Async telemetry APIs, compliance exports, and NetOps control planes.",
        modes: ["fullstack", "network"],
      },
      {
        name: "Node.js / Fastify",
        usage: "Low-latency TypeScript backends for retail POS and ledger synchronization.",
        modes: ["fullstack"],
      },
      {
        name: "REST & WebSockets",
        usage: "Idempotent service contracts and live operational state updates.",
        modes: ["fullstack", "network"],
      },
      {
        name: "SQLAlchemy / Drizzle",
        usage: "Schema-safe relational queries, migrations, and transactional integrity.",
        modes: ["fullstack", "network"],
      },
    ],
  },
  {
    index: "03",
    layer: "Data & Ledger",
    domain: "Data & FinTech",
    scope: "ACID financial ledgers, mobile-money reconciliation, and privacy-by-default controls.",
    icon: "data",
    primaryModes: ["fullstack"],
    items: [
      "PostgreSQL",
      "SQLite",
      "Mobile Money APIs",
      "Data Privacy Controls",
      "Automated Reporting",
    ],
    tools: [
      {
        name: "PostgreSQL",
        usage: "ACID financial ledgers, batch inventory lineage, and multi-station reporting.",
        modes: ["fullstack"],
      },
      {
        name: "SQLite",
        usage: "Embedded audit trails, policy gateway logs, and fast local persistence.",
        modes: ["fullstack", "network"],
      },
      {
        name: "Mobile Money APIs",
        usage: "M-Pesa Daraja STK push, idempotent callbacks, and backoff reconciliation.",
        modes: ["fullstack"],
      },
      {
        name: "Data Privacy Controls",
        usage: "PII masking, HMAC-signed expiring asset links, and least-privilege gates.",
        modes: ["fullstack", "network"],
      },
      {
        name: "Automated Reporting",
        usage: "Deterministic PDF and Excel generation eliminating manual reconciliation drift.",
        modes: ["fullstack"],
      },
    ],
  },
  {
    index: "04",
    layer: "Infra & Assurance",
    domain: "Infrastructure & Security",
    scope: "Hardened deployments, agentless LAN diagnostics, and zero-trust containment.",
    icon: "security",
    primaryModes: ["network"],
    items: [
      "Docker & Linux",
      "Network Automation",
      "Firewall API Integration",
      "Zero-Trust Guardrails",
      "Automated Testing",
    ],
    tools: [
      {
        name: "Docker & Linux",
        usage: "Containerized services, systemd automation timers, and host hardening.",
        modes: ["fullstack", "network"],
      },
      {
        name: "Network Automation",
        usage: "Agentless Netmiko/SSH compliance scanning and scheduled remediation queues.",
        modes: ["network"],
      },
      {
        name: "Firewall API Integration",
        usage: "Automated policy enforcement and rapid switch/firewall endpoint quarantine.",
        modes: ["network"],
      },
      {
        name: "Zero-Trust Guardrails",
        usage: "Pre-execution policy gates, cryptographic diff checks, and approval workflows.",
        modes: ["fullstack", "network"],
      },
      {
        name: "Automated Testing",
        usage: "Deterministic verification suites guarding financial and security paths.",
        modes: ["fullstack", "network"],
      },
    ],
  },
];

export const CREDENTIAL_PILLS: string[] = [
  "BSc. Computer Science & Mathematics",
  "Registered ICT Professional",
  "Cloud & Cybersecurity Certified",
];
