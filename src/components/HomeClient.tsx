"use client";

import { PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import { Mode } from "@/components/ModeToggle";
import { SectionId, SidebarRail } from "@/components/SidebarRail";
import { ProjectsMatrix } from "@/components/ProjectsMatrix";
import { CapabilitiesSection } from "@/components/CapabilitiesSection";
import { LearningLogSection } from "@/components/LearningLogSection";
import { ContactTerminal, getContactEmail } from "@/components/ContactTerminal";
import { CommandPalette } from "@/components/CommandPalette";
import { RequestAccessDialog } from "@/components/RequestAccessDialog";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ResourceId } from "@/lib/accessResources";
import type { NoteMeta } from "@/lib/notesTypes";

const SECTION_IDS: SectionId[] = [
  "about",
  "work",
  "capabilities",
  "notes",
  "contact",
];

interface HomeClientProps {
  notes: NoteMeta[];
}

export function HomeClient({ notes }: HomeClientProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("fullstack");
  const [activeSection, setActiveSection] = useState<SectionId>("about");
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [requestedResource, setRequestedResource] = useState<ResourceId | null>(
    null
  );
  const [emailCopied, setEmailCopied] = useState(false);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(getContactEmail());
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2400);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Scroll-spy for left navigation rail
  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      {
        rootMargin: "-15% 0px -65% 0px",
        threshold: 0,
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!wrapperRef.current) return;
    wrapperRef.current.style.setProperty("--cursor-x", `${e.clientX}px`);
    wrapperRef.current.style.setProperty("--cursor-y", `${e.clientY}px`);
  };

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      className="relative min-h-screen bg-[#0b1120] text-slate-50"
    >
      <ReadingProgress />

      {/* Satin ambient aurora + architectural dot matrix + pointer glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden isolate"
      >
        <div className="bg-satin-aurora absolute inset-0" />
        <div className="bg-engineering-grid absolute inset-0" />
        <div className="ambient-cursor-glow absolute inset-0" />
      </div>

      {/* Split Editorial Container */}
      <div className="relative z-10 mx-auto max-w-[1200px] px-5 sm:px-8 lg:flex lg:justify-between lg:gap-12 lg:px-12">
        <SidebarRail
          mode={mode}
          onModeChange={setMode}
          activeSection={activeSection}
          onOpenCommandPalette={() => setIsPaletteOpen(true)}
          onRequestAccess={(resource) => setRequestedResource(resource)}
          latestNote={notes[0]}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="pt-8 focus:outline-none lg:w-[58%] lg:py-16"
        >
          {/* 01 · Brief General Overview */}
          <section
            id="about"
            aria-labelledby="about-heading"
            className="scroll-mt-20 pb-14"
          >
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-teal-300">
              01 · Overview
            </p>
            <h2
              id="about-heading"
              className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-50 sm:text-[26px]"
            >
              Reliable Software,{" "}
              <span className="bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-300 bg-clip-text text-transparent">
                FinTech
              </span>{" "}
              &amp; Security-First Systems
            </h2>

            <div className="mt-4 space-y-4 text-sm leading-[1.75] text-slate-300 [text-wrap:pretty] sm:text-[15px]">
              <p>
                I am a software and systems engineer focused on building
                dependable backend services, full-stack web and mobile
                applications, financial reconciliation platforms, and automated
                infrastructure tooling.
              </p>
              <p>
                To respect client confidentiality and personal security, this
                site stays intentionally concise—highlighting the engineering
                problems solved, frameworks used, and technical notes I publish
                as I learn. Full background details, tailored CVs, and live
                walkthroughs are available via approval request.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setRequestedResource(
                    mode === "fullstack" ? "cv-swe" : "cv-ict"
                  )
                }
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-300 px-4 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_24px_-6px_rgba(45,212,191,0.75)] transition-all hover:brightness-105"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Request Full CV</span>
              </button>

              <a
                href="#work"
                className="glass-sheen inline-flex min-h-10 items-center rounded-xl border border-sky-200/[0.16] px-4 py-2 font-mono text-xs text-slate-200 transition-colors hover:border-cyan-300/45 hover:text-white"
              >
                Explore Highlights
              </a>
            </div>
          </section>

          {/* 02 · Anonymized Project Highlights */}
          <ProjectsMatrix
            currentMode={mode}
            onRequestAccess={(resource) => setRequestedResource(resource)}
          />

          {/* 03 · Capabilities & General Credentials */}
          <CapabilitiesSection />

          {/* 04 · Learning Log / Engineering Notes */}
          <LearningLogSection notes={notes} />

          {/* 05 · Approval-Gated CV Vault & Contact */}
          <ContactTerminal
            mode={mode}
            onRequestAccess={(resource) => setRequestedResource(resource)}
          />

          {/* Whisper-quiet Editorial Footer */}
          <footer className="border-t border-sky-200/[0.12] py-8 font-mono text-[11px] text-slate-400">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <span>© 2026 Walshwade K. · UTC+3</span>
              <span>Privacy-First Portfolio · Press ⌘K</span>
            </div>
          </footer>
        </main>
      </div>

      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onRequestAccess={(resource) => setRequestedResource(resource)}
        onModeChange={setMode}
        onCopyEmail={handleCopyEmail}
        notes={notes}
      />

      <RequestAccessDialog
        resource={requestedResource}
        onClose={() => setRequestedResource(null)}
      />

      <p className="sr-only" aria-live="polite">
        {emailCopied ? "Contact email copied to clipboard." : ""}
      </p>
    </div>
  );
}
