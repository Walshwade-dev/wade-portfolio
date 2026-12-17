"use client";

import { useEffect, useRef } from "react";
import { X, ExternalLink, CheckCircle2, Layers, ShieldCheck, ArrowUpRight } from "lucide-react";
import { GithubIcon } from "./Icons";
import { ProjectCaseStudy } from "@/data/projects";

interface CaseStudyDialogProps {
  project: ProjectCaseStudy | null;
  onClose: () => void;
}

export function CaseStudyDialog({ project, onClose }: CaseStudyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  // Progressive enhancement fallback for browsers lacking <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleNativeClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = "";
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="case-study-dialog-title"
      onClose={handleNativeClose}
      className="m-auto w-[min(92vw,52rem)] max-h-[88vh] rounded-2xl border border-slate-700/90 bg-slate-950 text-slate-100 shadow-2xl p-0 backdrop:bg-slate-950/80"
    >
      {project && (
        <div className="flex flex-col max-h-[88vh]">
          {/* Sticky Header */}
          <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-800 bg-slate-900/90">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5 font-mono text-[11px]">
                <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/60 font-semibold">
                  {project.status}
                </span>
                <span className="text-slate-400">{project.metrics}</span>
              </div>
              <h1 id="case-study-dialog-title" className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {project.name}
              </h1>
              <p className="text-xs sm:text-sm text-cyan-300 font-mono mt-1">{project.tagline}</p>
            </div>

            <form method="dialog">
              <button
                type="submit"
                value="close"
                autoFocus
                aria-label="Close case study"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Scrollable Body */}
          <div className="overflow-y-auto px-6 py-5 space-y-6 text-sm leading-relaxed">
            {/* Problem */}
            <section className="space-y-2">
              <h2 className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold">
                1. Problem &amp; Domain Context
              </h2>
              <p className="text-slate-300">{project.caseStudy.problem}</p>
            </section>

            {/* Architecture Flow */}
            <section className="space-y-2.5">
              <h2 className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-bold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>2. System Architecture</span>
              </h2>
              <ol className="space-y-2">
                {project.caseStudy.architectureSteps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex gap-3 p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 text-slate-300 text-xs sm:text-sm"
                  >
                    <span className="font-mono font-bold text-cyan-400 shrink-0">0{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Engineering Decisions */}
            <section className="space-y-2">
              <h2 className="text-xs font-mono uppercase tracking-widest text-purple-400 font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>3. Key Engineering Decisions</span>
              </h2>
              <ul className="space-y-2 list-disc pl-5 text-slate-300 text-xs sm:text-sm">
                {project.caseStudy.keyDecisions.map((decision, idx) => (
                  <li key={idx}>{decision}</li>
                ))}
              </ul>
            </section>

            {/* Verified Proof */}
            <section className="space-y-2">
              <h2 className="text-xs font-mono uppercase tracking-widest text-emerald-400 font-bold">
                4. Verified Proof &amp; Outcomes
              </h2>
              <div className="grid grid-cols-1 gap-2">
                {project.caseStudy.verifiedImpact.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-900/50 text-emerald-200 text-xs sm:text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Tech Stack */}
            <section className="space-y-2">
              <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold">
                Stack
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-900 text-slate-300 border border-slate-700/80"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </section>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-slate-800 bg-slate-900/90 text-xs font-mono">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors"
              >
                <GithubIcon className="w-4 h-4" />
                <span>GitHub Repository</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              {project.secondaryRepoUrl && (
                <a
                  href={project.secondaryRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                >
                  <GithubIcon className="w-4 h-4" />
                  <span>{project.secondaryRepoLabel || "Backend Repo"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Live Demo</span>
                </a>
              )}
            </div>

            <form method="dialog">
              <button
                type="submit"
                value="done"
                className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors"
              >
                Close
              </button>
            </form>
          </div>
        </div>
      )}
    </dialog>
  );
}
