"use client";

import { useState } from "react";
import { ExternalLink, Code2, Shield, Layers, Database, Cpu, CheckCircle } from "lucide-react";
import { GithubIcon } from "./Icons";
import { Mode } from "./ModeToggle";

interface ProjectItem {
  id: string;
  name: string;
  category: "fullstack" | "network" | "core";
  tagline: string;
  description: string;
  tech: string[];
  metrics: string;
  githubUrl: string;
  liveUrl?: string;
  featured: boolean;
}

interface ProjectsMatrixProps {
  currentMode: Mode;
}

export function ProjectsMatrix({ currentMode }: ProjectsMatrixProps) {
  const [filter, setFilter] = useState<"all" | "fullstack" | "network">("all");

  const projects: ProjectItem[] = [
    {
      id: "wade-ai",
      name: "wade-ai: Autonomous AI Gateway",
      category: "fullstack",
      tagline: "Deterministic Policy Gatekeeper & PreToolUse Hook Architecture",
      description:
        "High-performance AI Gateway enforcing zero-leak AST security, deterministic budget/permission boundary checks, and MCP server connectivity before any LLM prompt tokens are consumed.",
      tech: ["Python 3.12", "FastAPI", "MCP Protocol", "AST Guardrails", "Pytest (100%)"],
      metrics: "<0.8ms policy evaluation latency | 0 token leak",
      githubUrl: "https://github.com/Walshwade-dev/wade-ai",
      featured: true,
    },
    {
      id: "netops",
      name: "NETOPS: Enterprise Network Orchestrator",
      category: "network",
      tagline: "Cisco Netmiko VLAN Steering & Sophos Firewall Quarantine",
      description:
        "Automated agentless LAN vulnerability detection (SMBv1, MS17-010). Instantly isolates compromised switchports to VLAN 90 via Cisco IOS SSH and provisions REST isolation policies in Sophos XG firewalls.",
      tech: ["Python", "Netmiko", "Cisco IOS", "Sophos REST API", "Pytest (109 tests)"],
      metrics: "109/109 tests passing | 480ms automated isolation",
      githubUrl: "https://github.com/Walshwade-dev/netops",
      featured: true,
    },
    {
      id: "report-compiler",
      name: "Weighbridge Report Compiler & Analytics",
      category: "fullstack",
      tagline: "High-Throughput Axle Metrology & 3D Crystal Prism Telemetry",
      description:
        "Production analytics compiler tracking 12,400+ daily trucks across Juja and Kanyonyo corridors. Combines FastAPI microservices, OpenPyXL/ReportLab automated PDF/Excel generation, and 3D isometric crystal telemetry.",
      tech: ["Next.js", "FastAPI", "PostgreSQL", "Three.js", "OpenPyXL"],
      metrics: "12,400+ daily truck records | ±0.15% axle accuracy",
      githubUrl: "https://github.com/Walshwade-dev/report-compiler",
      liveUrl: "https://dnkreport.netlify.app",
      featured: true,
    },
    {
      id: "onion-sales",
      name: "The Gem (Wakulima Wholesale Suite)",
      category: "fullstack",
      tagline: "Mobile-First Offline-Resilient Agritech POS & Invoicing",
      description:
        "Engineered for high-velocity produce traders at Wakulima Market. Implements optimistic offline data caching, background sync to Neon Postgres, and Kenya Data Protection Act 2019 compliant customer masking.",
      tech: ["React Native / Expo", "Neon Postgres", "TypeScript", "Kenya DPA 2019"],
      metrics: "Zero data loss during network dropouts | Sub-second thermal receipt printing",
      githubUrl: "https://github.com/Walshwade-dev/the-gem",
      featured: false,
    },
    {
      id: "ruth-cms",
      name: "Ruth-CMS Enterprise Platform",
      category: "fullstack",
      tagline: "Type-Safe Full-Stack CMS with Prisma ORM & Role-Based Access",
      description:
        "Modern Next.js 15 content management platform with strictly typed schema definitions, Prisma ORM queries, multi-tenant RBAC, and Vercel edge deployment.",
      tech: ["Next.js 15", "TypeScript", "Tailwind CSS", "Prisma ORM", "PostgreSQL"],
      metrics: "100% TypeScript strict mode | Zero hydration errors",
      githubUrl: "https://github.com/Walshwade-dev/ruth-cms",
      featured: false,
    },
    {
      id: "wade-portfolio",
      name: "WadeOS: Engineering Command Center",
      category: "core",
      tagline: "Interactive Digital Twin OS & Dual-Mode Systems Showcase",
      description:
        "This interactive production portfolio, featuring View Transitions API, CSS 3D transforms, Three.js hardware visualizers, and simulated live Cisco & AI Gateway telemetry.",
      tech: ["Next.js 16", "React 19", "Tailwind CSS v4", "Three.js", "View Transitions"],
      metrics: "100/100 Core Web Vitals | Real-time 3D rendering",
      githubUrl: "https://github.com/Walshwade-dev/wade-portfolio",
      featured: true,
    },
  ];

  const filteredProjects = projects.filter((p) => {
    if (filter === "all") return true;
    return p.category === filter || p.category === "core";
  });

  return (
    <section id="projects-matrix" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
            VERIFIED CODEBASES & ARCHITECTURES
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Production Engineering Matrix
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Clean git history, automated test suites, and enterprise architecture deployed in production environments.
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filter === "all" ? "bg-slate-700 text-white font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            All Repositories ({projects.length})
          </button>
          <button
            onClick={() => setFilter("fullstack")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filter === "fullstack"
                ? "bg-cyan-600 text-white font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Full-Stack & AI
          </button>
          <button
            onClick={() => setFilter("network")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filter === "network"
                ? "bg-emerald-600 text-white font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Network & NetOps
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl backdrop-blur-xl group"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-3">
                <span className="text-[11px] px-2 py-0.5 rounded-md font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                  {p.category.toUpperCase()}
                </span>
                <span className="flex items-center gap-1 text-emerald-400 text-[11px]">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>PRODUCTION</span>
                </span>
              </div>

              <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors mb-1">
                {p.name}
              </h3>

              <div className="text-xs text-cyan-300 font-mono mb-3">{p.tagline}</div>

              <p className="text-xs text-slate-400 leading-relaxed mb-4">{p.description}</p>
            </div>

            <div>
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/90 font-mono text-[11px] text-emerald-400 mb-4">
                {p.metrics}
              </div>

              <div className="flex flex-wrap gap-1.5 mb-5">
                {p.tech.map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800/60 text-slate-300 border border-slate-700/60"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs font-mono">
                <a
                  href={p.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <GithubIcon className="w-4 h-4" />
                  <span>View Repository</span>
                </a>

                {p.liveUrl && (
                  <a
                    href={p.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
