export interface CapabilityGroup {
  domain: string;
  items: string[];
}

export const CAPABILITIES: CapabilityGroup[] = [
  {
    domain: "Backend & APIs",
    items: [
      "Python",
      "FastAPI",
      "Node.js / Fastify",
      "REST & WebSockets",
      "SQLAlchemy / Drizzle",
    ],
  },
  {
    domain: "Frontend & Mobile",
    items: [
      "TypeScript",
      "Next.js",
      "React",
      "React Native / Expo",
      "Tailwind CSS",
    ],
  },
  {
    domain: "Data & FinTech",
    items: [
      "PostgreSQL",
      "SQLite",
      "Mobile Money APIs",
      "Data Privacy Controls",
      "Automated Reporting",
    ],
  },
  {
    domain: "Infrastructure & Security",
    items: [
      "Docker & Linux",
      "Network Automation",
      "Firewall API Integration",
      "Zero-Trust Guardrails",
      "Automated Testing",
    ],
  },
];

export const CREDENTIAL_PILLS: string[] = [
  "BSc. Computer Science & Mathematics",
  "Registered ICT Professional",
  "Cloud & Cybersecurity Certified",
];
