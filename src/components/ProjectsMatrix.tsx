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
      className="scroll-mt-20 border-t border-white/[0.07] py-14"
    >
      <div className="mb-8 space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
          02 · Selected Work
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="work-heading"
            className="text-2xl font-semibold tracking-tight text-zinc-100"
          >
            Engineering Highlights
          </h2>

          <div
            role="group"
            aria-label="Filter projects by domain"
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/[0.08] bg-[#111114] p-1 font-mono text-xs whitespace-nowrap"
          >
            <button
              type="button"
              onClick={() => setFilter("all")}
              aria-pressed={filter === "all"}
              className={`rounded-lg px-2.5 py-1 transition-colors ${
                filter === "all"
                  ? "bg-zinc-100 font-semibold text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              All ({PROJECTS.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("fullstack")}
              aria-pressed={filter === "fullstack"}
              className={`rounded-lg px-2.5 py-1 transition-colors ${
                filter === "fullstack"
                  ? "bg-zinc-100 font-semibold text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              Full-Stack
            </button>
            <button
              type="button"
              onClick={() => setFilter("network")}
              aria-pressed={filter === "network"}
              className={`rounded-lg px-2.5 py-1 transition-colors ${
                filter === "network"
                  ? "bg-zinc-100 font-semibold text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              NetOps
            </button>
          </div>
        </div>

        <p className="max-w-[62ch] text-sm leading-relaxed text-zinc-400 [text-wrap:pretty]">
          Client and organizational deployments are anonymized for confidentiality. Each highlight summarizes the problem addressed, architecture approach, and core frameworks; private walkthroughs are available by request.
        </p>
      </div>

      <ol className="group/list space-y-4">
        {filteredProjects.map((p) => {
          const isNet = p.category === "network";

          return (
            <li
              key={p.id}
              className="group relative rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:border-white/[0.16] hover:bg-white/[0.045] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_14px_34px_-18px_rgba(0,0,0,0.85)] lg:group-hover/list:opacity-65 lg:hover:!opacity-100"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="tabular-nums text-zinc-400">
                    {p.index} · {p.domainLabel}
                  </span>
                  <span
                    className={`glass-sheen inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] ${
                      isNet
                        ? "border-sky-300/25 text-sky-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0_18px_-8px_rgba(56,189,248,0.55)]"
                        : "border-emerald-300/25 text-emerald-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0_18px_-8px_rgba(52,211,153,0.55)]"
                    }`}
                  >
                    <Shield
                      className={`h-3 w-3 ${
                        isNet ? "text-sky-300" : "text-emerald-300"
                      }`}
                      aria-hidden="true"
                    />
                    <span>Private Deployment</span>
                  </span>
                </div>

                <h3 className="text-lg font-semibold tracking-tight text-zinc-100 group-hover:text-white">
                  {p.title}
                </h3>

                <dl className="grid grid-cols-1 gap-3 rounded-xl border border-white/[0.06] bg-[#0c0c0f] p-3.5 text-sm">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                      Problem Solved
                    </dt>
                    <dd className="mt-1 leading-relaxed text-zinc-300 [text-wrap:pretty]">
                      {p.problem}
                    </dd>
                  </div>
                  <div className="border-t border-white/[0.05] pt-3">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                      Engineering Highlight
                    </dt>
                    <dd className="mt-1 leading-relaxed text-zinc-400 [text-wrap:pretty]">
                      {p.highlight}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-1.5">
                  {p.frameworks.map((fw) => (
                    <span
                      key={fw}
                      className="rounded-md border border-white/[0.07] bg-[#16161b] px-2.5 py-0.5 font-mono text-[11px] text-zinc-300"
                    >
                      {fw}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3.5 font-mono text-xs">
                  <span className="text-[11px] text-zinc-500">
                    Walkthrough &amp; demo subject to owner approval
                  </span>

                  <button
                    type="button"
                    onClick={() => onRequestAccess(p.demoResource)}
                    aria-label={`Request private demo for ${p.title}`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#17171c] px-3.5 py-1.5 font-medium text-zinc-100 transition-colors hover:border-white/[0.25] hover:bg-zinc-100 hover:text-zinc-950"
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
