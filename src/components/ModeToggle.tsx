"use client";

import { flushSync } from "react-dom";
import { Monitor, Cpu, Sparkles } from "lucide-react";

export type Mode = "fullstack" | "network";

interface ModeToggleProps {
  currentMode: Mode;
  onModeChange: (newMode: Mode) => void;
}

export function ModeToggle({ currentMode, onModeChange }: ModeToggleProps) {
  const handleToggle = (targetMode: Mode) => {
    if (targetMode === currentMode) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (
      !prefersReducedMotion &&
      typeof document !== "undefined" &&
      "startViewTransition" in document
    ) {
      document.startViewTransition(() => {
        flushSync(() => {
          onModeChange(targetMode);
        });
      });
    } else {
      onModeChange(targetMode);
    }
  };

  return (
    <div className="relative inline-flex shrink-0 items-center p-1.5 rounded-2xl bg-slate-900/90 border border-slate-700/60 shadow-xl backdrop-blur-xl">
      <div className="text-xs font-mono font-medium text-slate-400 px-3 hidden sm:flex items-center gap-1.5 whitespace-nowrap">
        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
        <span>FOCUS:</span>
      </div>

      <button
        type="button"
        onClick={() => handleToggle("fullstack")}
        className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
          currentMode === "fullstack"
            ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-cyan-400/40"
            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
        }`}
        aria-pressed={currentMode === "fullstack"}
      >
        <Cpu className="w-4 h-4 shrink-0" />
        <span>Full-Stack &amp; FinTech</span>
      </button>

      <button
        type="button"
        onClick={() => handleToggle("network")}
        className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
          currentMode === "network"
            ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/25 border border-emerald-400/40"
            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
        }`}
        aria-pressed={currentMode === "network"}
      >
        <Monitor className="w-4 h-4 shrink-0" />
        <span>Network &amp; ICT Ops</span>
      </button>
    </div>
  );
}
