"use client";

import { useState } from "react";
import { ExternalLink, BookOpen, CheckCircle } from "lucide-react";
import { GithubIcon } from "./Icons";
import { Mode } from "./ModeToggle";
import { PROJECTS, ProjectCaseStudy } from "@/data/projects";
import { CaseStudyDialog } from "./CaseStudyDialog";

interface ProjectsMatrixProps {
  currentMode: Mode;
}

export function ProjectsMatrix({ currentMode }: ProjectsMatrixProps) {
  const [filter, setFilter] = useState<"all" | "fullstack" | "network">("all");
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(null);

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
    <section id="projects-matrix" className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
            VERIFIED CODEBASES &amp; CASE STUDIES
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Production Engineering Matrix
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Real repositories with verifiable test suites, Kenyan FinTech/compliance workflows, and open-source architecture breakdowns.
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filter === "all" ? "bg-slate-700 text-white font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            All ({PROJECTS.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("fullstack")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filter === "fullstack"
                ? "bg-cyan-600 text-white font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Full-Stack &amp; AI
          </button>
          <button
            type="button"
            onClick={() => setFilter("network")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filter === "network"
                ? "bg-emerald-600 text-white font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Network &amp; NetOps
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((p) => (
          <article
            key={p.id}
            className="flex flex-col justify-between rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl backdrop-blur-xl group"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-3">
                <span className="text-[11px] px-2 py-0.5 rounded-md font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                  {p.category === "network" ? "NETWORK & OPS" : "FULL-STACK & AI"}
                </span>
                <span className="flex items-center gap-1 text-emerald-400 text-[11px] font-semibold">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{p.status}</span>
                </span>
              </div>

              <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors mb-1">
                {p.name}
              </h3>

              <div className="text-xs text-cyan-300 font-mono mb-3">{p.tagline}</div>

              <p className="text-xs text-slate-400 leading-relaxed mb-4">{p.summary}</p>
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

              <div className="space-y-3 pt-3 border-t border-slate-800 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setSelectedProject(p)}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-slate-800/90 hover:bg-cyan-600 hover:text-slate-950 text-cyan-300 font-semibold border border-slate-700 hover:border-cyan-400 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read Case Study</span>
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={p.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                  >
                    <GithubIcon className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>

                  {p.secondaryRepoUrl && (
                    <a
                      href={p.secondaryRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
                    >
                      <span>report-app</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}

                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors font-semibold"
                    >
                      <span>Live Demo</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <CaseStudyDialog project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
