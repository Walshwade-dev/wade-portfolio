"use client";

import { useState } from "react";
import { Lock, Shield } from "lucide-react";
import { Mode } from "./ModeToggle";
import { PROJECTS } from "@/data/projects";
import { ResourceId } from "@/lib/accessResources";

interface ProjectsMatrixProps {
  currentMode: Mode;
  onRequestAccess: (resource: ResourceId) => void;
}

export function ProjectsMatrix({
  currentMode,
  onRequestAccess,
}: ProjectsMatrixProps) {
  const [filter, setFilter] = useState<"all" | "fullstack" | "network">("all");

  const filteredProjects = PROJECTS.filter((p) => {
    if (filter === "all") return true;
    return p.category === filter;
  }).sort((a, b) => {
    if (filter !== "all") return 0;
    const aMatches = a.category === currentMode ? -1 : 1;
    const bMatches = b.category === currentMode ? -1 : 1;
    return aMatches - bMatches;
  });

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="scroll-mt-20 border-t border-sky-200/[0.12] py-14"
    >
      <div className="mb-8 space-y-3">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-cyan-300">
          02 · Selected Work
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="work-heading"
            className="text-2xl font-semibold tracking-tight text-slate-50"
          >
            Engineering Highlights
          </h2>

          <div
            role="group"
            aria-label="Filter projects by domain"
            className="glass-tray inline-flex shrink-0 items-center gap-1 rounded-xl p-1 font-mono text-xs whitespace-nowrap"
          >
            <button
              type="button"
              onClick={() => setFilter("all")}
              aria-pressed={filter === "all"}
              className={`rounded-lg px-2.5 py-1 transition-all ${
                filter === "all"
                  ? "bg-gradient-to-r from-teal-300 to-cyan-300 font-semibold text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              All ({PROJECTS.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("fullstack")}
              aria-pressed={filter === "fullstack"}
              className={`rounded-lg px-2.5 py-1 transition-all ${
                filter === "fullstack"
                  ? "bg-gradient-to-r from-teal-300 to-cyan-300 font-semibold text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Full-Stack
            </button>
            <button
              type="button"
              onClick={() => setFilter("network")}
              aria-pressed={filter === "network"}
              className={`rounded-lg px-2.5 py-1 transition-all ${
                filter === "network"
                  ? "bg-gradient-to-r from-sky-300 to-indigo-300 font-semibold text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              NetOps
            </button>
          </div>
        </div>

        <p className="max-w-[62ch] text-sm leading-relaxed text-slate-300 [text-wrap:pretty]">
          Client and organizational deployments are anonymized for confidentiality. Each highlight summarizes the problem addressed, architecture approach, and core frameworks; private walkthroughs are available by request.
        </p>
      </div>

      <ol className="group/list space-y-4">
        {filteredProjects.map((p) => {
          const isNet = p.category === "network";

          return (
            <li
              key={p.id}
              className="group relative rounded-2xl border border-sky-200/[0.12] bg-slate-900/60 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:border-cyan-300/35 hover:bg-slate-900/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_16px_38px_-18px_rgba(2,6,23,0.9)] lg:group-hover/list:opacity-75 lg:hover:!opacity-100"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="tabular-nums text-slate-300">
                    <span className={isNet ? "text-sky-300" : "text-teal-300"}>
                      {p.index}
                    </span>{" "}
                    · {p.domainLabel}
                  </span>
                  <span
                    className={`glass-sheen inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] ${
                      isNet
                        ? "border-sky-300/35 text-sky-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_0_20px_-8px_rgba(56,189,248,0.6)]"
                        : "border-teal-300/35 text-teal-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_0_20px_-8px_rgba(45,212,191,0.6)]"
                    }`}
                  >
                    <Shield
                      className={`h-3 w-3 ${
                        isNet ? "text-sky-300" : "text-teal-300"
                      }`}
                      aria-hidden="true"
                    />
                    <span>Private Deployment</span>
                  </span>
                </div>

                <h3 className="text-lg font-semibold tracking-tight text-slate-50 group-hover:text-white">
                  {p.title}
                </h3>

                <dl className="grid grid-cols-1 gap-3 rounded-xl border border-sky-200/[0.1] bg-slate-950/60 p-3.5 text-sm">
                  <div>
                    <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-cyan-300/90">
                      Problem Solved
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-200 [text-wrap:pretty]">
                      {p.problem}
                    </dd>
                  </div>
                  <div className="border-t border-sky-200/[0.08] pt-3">
                    <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-teal-300/90">
                      Engineering Highlight
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-300 [text-wrap:pretty]">
                      {p.highlight}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-1.5">
                  {p.frameworks.map((fw) => (
                    <span
                      key={fw}
                      className="rounded-md border border-sky-200/[0.14] bg-slate-800/75 px-2.5 py-0.5 font-mono text-[11px] text-cyan-100"
                    >
                      {fw}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-200/[0.1] pt-3.5 font-mono text-xs">
                  <span className="text-[11px] text-slate-400">
                    Walkthrough &amp; demo subject to owner approval
                  </span>

                  <button
                    type="button"
                    onClick={() => onRequestAccess(p.demoResource)}
                    aria-label={`Request private demo for ${p.title}`}
                    className="glass-sheen inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-sky-200/[0.18] px-3.5 py-1.5 font-medium text-slate-100 transition-all hover:border-teal-300/50 hover:bg-gradient-to-r hover:from-teal-300 hover:to-cyan-300 hover:text-slate-950"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Request Private Demo</span>
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
