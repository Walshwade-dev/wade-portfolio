"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen, Lock, Search } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { Mode, ModeToggle } from "./ModeToggle";
import { WadeWalshRelief } from "./WadeWalshRelief";
import { ResourceId } from "@/lib/accessResources";
import type { NoteMeta } from "@/lib/notesTypes";

export type SectionId = "about" | "work" | "capabilities" | "notes" | "contact";

interface SidebarRailProps {
  mode: Mode;
  onModeChange: (newMode: Mode) => void;
  activeSection: SectionId;
  onOpenCommandPalette: () => void;
  onRequestAccess: (resource: ResourceId) => void;
  latestNote?: NoteMeta;
}

const RAIL_NAV: { id: SectionId; index: string; label: string }[] = [
  { id: "about", index: "01", label: "Overview" },
  { id: "work", index: "02", label: "Selected Work" },
  { id: "capabilities", index: "03", label: "Capabilities" },
  { id: "notes", index: "04", label: "Learning Log" },
  { id: "contact", index: "05", label: "CV & Contact" },
];

export function SidebarRail({
  mode,
  onModeChange,
  activeSection,
  onOpenCommandPalette,
  onRequestAccess,
  latestNote,
}: SidebarRailProps) {
  const isFS = mode === "fullstack";
  const primaryCvResource: ResourceId = isFS ? "cv-swe" : "cv-ict";

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Compact Mobile Sticky Bar (< lg) */}
      <div className="sticky top-0 z-40 -mx-5 mb-6 flex items-center justify-between border-b border-white/[0.08] bg-[#09090b]/85 px-5 py-3 backdrop-blur-md sm:-mx-8 sm:px-8 lg:hidden">
        <a href="#about" className="flex items-center gap-2.5 text-zinc-100">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-[#111114] font-mono text-xs font-semibold text-zinc-100">
            WK
          </span>
          <span className="text-sm font-semibold tracking-tight">
            Walshwade K.
          </span>
        </a>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open quick command menu"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-xs text-zinc-300"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono text-[11px]">Jump</span>
          </button>

          <button
            type="button"
            onClick={() => onRequestAccess(primaryCvResource)}
            aria-label="Request CV access"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950 whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Request CV</span>
          </button>
        </div>
      </div>

      {/* Sticky Editorial Left Rail */}
      <header className="lg:sticky lg:top-0 lg:flex lg:max-h-screen lg:w-[42%] lg:shrink-0 lg:flex-col lg:justify-between lg:py-10 xl:py-14">
        <div className="space-y-4 xl:space-y-5">
          {/* Glassmorphic Availability Strip (dot removed) */}
          <div
            className={`glass-pill inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 font-mono text-[11px] tracking-[0.06em] text-zinc-100 transition-shadow duration-200 ${
              isFS
                ? "shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_24px_-10px_rgba(52,211,153,0.45)]"
                : "shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_24px_-10px_rgba(56,189,248,0.45)]"
            }`}
          >
            <span
              className={`font-semibold uppercase tracking-[0.12em] ${
                isFS ? "text-emerald-300" : "text-sky-300"
              }`}
            >
              Available
            </span>
            <span className="text-white/25" aria-hidden="true">
              /
            </span>
            <span className="text-zinc-200">Remote &amp; Hybrid</span>
            <span className="text-white/25" aria-hidden="true">
              /
            </span>
            <span className="text-zinc-400">UTC+3</span>
          </div>

          {/* Identity & Thesis */}
          <div className="space-y-3">
            <h1 className="sr-only">Walshwade K. — Wade Walsh</h1>
            <WadeWalshRelief
              mode={mode}
              className="max-w-[360px] xl:max-w-[390px]"
            />

            <h2 className="text-base font-medium tracking-tight text-zinc-200 sm:text-lg">
              {isFS
                ? "Software & Systems Engineer"
                : "Systems & Network Ops Engineer"}
            </h2>

            <p className="max-w-[36ch] text-sm leading-relaxed text-zinc-400 [text-wrap:pretty]">
              {isFS
                ? "Designing resilient backend APIs, full-stack web and mobile products, FinTech payment integrations, and security-first automation."
                : "Building reliable operational infrastructure, agentless compliance workflows, and automated network containment systems."}
            </p>
          </div>

          {/* Focus Switcher */}
          <div>
            <ModeToggle currentMode={mode} onModeChange={onModeChange} />
          </div>

          {/* Live Scroll-Spy Primary Navigation (Desktop) */}
          <nav aria-label="Primary" className="hidden pt-2 lg:block">
            <ul className="space-y-2">
              {RAIL_NAV.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={isActive ? "location" : undefined}
                      className={`nav-link group inline-flex items-center gap-3.5 py-1 font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                        isActive
                          ? "font-semibold text-zinc-100"
                          : "text-zinc-500 hover:text-zinc-200"
                      }`}
                    >
                      <span className="nav-indicator" aria-hidden="true" />
                      <span className="tabular-nums text-[11px] text-zinc-500 group-hover:text-zinc-300">
                        {item.index}
                      </span>
                      <span>{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Auto-updated Currently Learning / Latest Note Card (Glassmorphic) */}
          {latestNote && (
            <Link
              href={`/notes/${latestNote.slug}`}
              className={`glass-pill group block max-w-[38ch] rounded-2xl p-3.5 transition-all duration-200 ${
                isFS
                  ? "hover:border-emerald-300/35 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_0_26px_-10px_rgba(52,211,153,0.45),0_12px_28px_-12px_rgba(0,0,0,0.85)]"
                  : "hover:border-sky-300/35 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_0_26px_-10px_rgba(56,189,248,0.45),0_12px_28px_-12px_rgba(0,0,0,0.85)]"
              }`}
            >
              <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    isFS ? "text-emerald-300" : "text-sky-300"
                  }`}
                >
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  <span>Latest Learning Note</span>
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                  aria-hidden="true"
                />
              </div>

              <p className="relative z-10 mt-2 truncate text-[13px] font-medium tracking-tight text-zinc-100 group-hover:text-white">
                {latestNote.title}
              </p>

              <div className="relative z-10 mt-2 flex items-center gap-1.5 border-t border-white/[0.08] pt-2 font-mono text-[10px] text-zinc-400">
                <span className="text-zinc-300">{latestNote.category}</span>
                <span className="text-white/25" aria-hidden="true">
                  /
                </span>
                <time dateTime={latestNote.date}>{latestNote.date}</time>
                <span className="text-white/25" aria-hidden="true">
                  /
                </span>
                <span>{latestNote.readingMinutes} min</span>
              </div>
            </Link>
          )}
        </div>

        {/* Bottom Action Row */}
        <div className="mt-8 space-y-4 border-t border-white/[0.07] pt-5 lg:mt-0">
          <p className="font-mono text-[11px] text-zinc-400">
            CVs &amp; private demos require owner approval.
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://github.com/Walshwade-dev"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white"
            >
              <GithubIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>

            <a
              href="https://www.linkedin.com/in/walshwade-kihohia-6b704a235/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white"
            >
              <LinkedinIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>

            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Open command menu"
              className="hidden min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 font-mono text-[11px] text-zinc-400 transition-colors hover:border-white/[0.18] hover:text-zinc-100 lg:inline-flex"
            >
              <Search className="h-3 w-3" aria-hidden="true" />
              <span>⌘K</span>
            </button>

            <button
              type="button"
              onClick={() => onRequestAccess(primaryCvResource)}
              aria-label="Request gated CV access"
              className="hidden min-h-9 items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white lg:inline-flex whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Request CV</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
