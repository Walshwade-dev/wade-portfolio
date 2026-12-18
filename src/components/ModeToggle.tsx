"use client";

import { flushSync } from "react-dom";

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
    <div
      role="group"
      aria-label="Engineering focus mode"
      className="glass-tray inline-flex flex-wrap items-center gap-1.5 rounded-2xl p-1.5"
    >
      <button
        type="button"
        onClick={() => handleToggle("fullstack")}
        aria-pressed={currentMode === "fullstack"}
        className={`inline-flex min-h-9 items-center justify-center rounded-xl px-3.5 py-1.5 text-xs font-medium tracking-tight transition-all duration-200 whitespace-nowrap ${
          currentMode === "fullstack"
            ? "glass-tab-active-fs text-brand-white"
            : "border border-transparent text-[#c8d7e3] hover:bg-brand-cyan/10 hover:text-brand-white"
        }`}
      >
        <span>Full-Stack &amp; FinTech</span>
      </button>

      <button
        type="button"
        onClick={() => handleToggle("network")}
        aria-pressed={currentMode === "network"}
        className={`inline-flex min-h-9 items-center justify-center rounded-xl px-3.5 py-1.5 text-xs font-medium tracking-tight transition-all duration-200 whitespace-nowrap ${
          currentMode === "network"
            ? "glass-tab-active-net text-brand-white"
            : "border border-transparent text-[#c8d7e3] hover:bg-brand-cyan/10 hover:text-brand-white"
        }`}
      >
        <span>Network &amp; ICT Ops</span>
      </button>
    </div>
  );
}
