"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  FileText,
  Lock,
  Mail,
  Monitor,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { ResourceId } from "@/lib/accessResources";
import type { NoteMeta } from "@/lib/notesTypes";
import { Mode } from "./ModeToggle";
import {
  attachDialogBackdropFallback,
  closeTopLayerDialog,
} from "@/lib/dialogAnimation";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestAccess: (resource: ResourceId) => void;
  onModeChange: (mode: Mode) => void;
  notes: NoteMeta[];
}

interface CommandAction {
  id: string;
  group:
    | "Gated CVs & Contact"
    | "Learning Notes"
    | "Private Demos"
    | "Sections"
    | "Focus Mode";
  label: string;
  hint: string;
  keywords: string;
  run: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  onRequestAccess,
  onModeChange,
  notes,
}: CommandPaletteProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const actions: CommandAction[] = useMemo(() => {
    const actionItems: CommandAction[] = [
      {
        id: "req-cv-swe",
        group: "Gated CVs & Contact",
        label: "Request Software & Systems Engineer CV",
        hint: "Approval Required",
        keywords: "cv resume software engineer pdf request download",
        run: () => onRequestAccess("cv-swe"),
      },
      {
        id: "req-cv-ict",
        group: "Gated CVs & Contact",
        label: "Request ICT & NetOps CV",
        hint: "Approval Required",
        keywords: "cv resume ict netops infrastructure pdf request download",
        run: () => onRequestAccess("cv-ict"),
      },
      {
        id: "req-contact",
        group: "Gated CVs & Contact",
        label: "Request Direct Contact Email",
        hint: "Approval Required",
        keywords: "email mail contact recruiter reach out",
        run: () => onRequestAccess("contact-direct"),
      },
    ];

    const noteItems: CommandAction[] = [
      {
        id: "notes-all",
        group: "Learning Notes",
        label: "Open All Engineering Notes",
        hint: "/notes",
        keywords: "blog notes learning til articles",
        run: () => router.push("/notes"),
      },
      ...notes.map((n) => ({
        id: `note-${n.slug}`,
        group: "Learning Notes" as const,
        label: n.title,
        hint: n.category,
        keywords: `${n.title} ${n.category} ${n.tags.join(" ")} ${n.summary}`,
        run: () => router.push(`/notes/${n.slug}`),
      })),
    ];

    const demoItems: CommandAction[] = PROJECTS.map((p) => ({
      id: `demo-${p.id}`,
      group: "Private Demos",
      label: `Request Demo: ${p.title}`,
      hint: p.domainLabel,
      keywords: `${p.title} ${p.domainLabel} ${p.frameworks.join(" ")}`,
      run: () => onRequestAccess(p.demoResource),
    }));

    const sectionItems: CommandAction[] = [
      {
        id: "nav-about",
        group: "Sections",
        label: "Jump to Overview",
        hint: "#about",
        keywords: "about summary overview",
        run: () => document.getElementById("about")?.scrollIntoView(),
      },
      {
        id: "nav-work",
        group: "Sections",
        label: "Jump to Selected Work",
        hint: "#work",
        keywords: "work projects highlights demos",
        run: () => document.getElementById("work")?.scrollIntoView(),
      },
      {
        id: "nav-capabilities",
        group: "Sections",
        label: "Jump to Capabilities",
        hint: "#capabilities",
        keywords: "capabilities stack frameworks credentials",
        run: () => document.getElementById("capabilities")?.scrollIntoView(),
      },
      {
        id: "nav-notes",
        group: "Sections",
        label: "Jump to Learning Log",
        hint: "#notes",
        keywords: "notes blog learning log til",
        run: () => document.getElementById("notes")?.scrollIntoView(),
      },
      {
        id: "nav-contact",
        group: "Sections",
        label: "Jump to CV & Contact",
        hint: "#contact",
        keywords: "contact email cv resume request",
        run: () => document.getElementById("contact")?.scrollIntoView(),
      },
    ];

    const modeItems: CommandAction[] = [
      {
        id: "mode-fs",
        group: "Focus Mode",
        label: "Switch Focus: Full-Stack & FinTech",
        hint: "APIs / Web / Mobile",
        keywords: "fullstack fintech python nextjs react",
        run: () => onModeChange("fullstack"),
      },
      {
        id: "mode-net",
        group: "Focus Mode",
        label: "Switch Focus: Network & ICT Ops",
        hint: "Automation / Security",
        keywords: "network netops infrastructure security",
        run: () => onModeChange("network"),
      },
    ];

    return [
      ...actionItems,
      ...noteItems,
      ...demoItems,
      ...sectionItems,
      ...modeItems,
    ];
  }, [notes, onModeChange, onRequestAccess, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      void closeTopLayerDialog(dialog);
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    return attachDialogBackdropFallback(dialog, () => {
      void closeTopLayerDialog(dialog);
    });
  }, []);

  const requestClose = () => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      void closeTopLayerDialog(dialog);
    } else {
      onClose();
    }
  };

  const executeItem = (item: CommandAction) => {
    requestClose();
    requestAnimationFrame(() => item.run());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (filtered.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[activeIndex] ?? filtered[0];
      if (target) executeItem(target);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="Quick command menu"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      onClose={() => {
        setQuery("");
        setActiveIndex(0);
        onClose();
      }}
      onKeyDown={handleKeyDown}
      className="top-layer-dialog m-auto mt-[12vh] w-[min(92vw,38rem)] rounded-2xl border border-brand-cyan/30 bg-brand-slate/95 p-0 text-brand-white shadow-2xl backdrop-blur-2xl"
    >
      <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
        <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
        <label htmlFor="command-palette-input" className="sr-only">
          Search notes, projects, sections, CV requests, or actions
        </label>
        <input
          ref={inputRef}
          id="command-palette-input"
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          placeholder="Search notes, request a CV or demo, or jump..."
          className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={requestClose}
          aria-label="Close command menu"
          className="rounded-md border border-white/[0.08] bg-[#17171c] p-1 text-zinc-400 transition-colors hover:text-zinc-100"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[55vh] overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <div className="px-4 py-8 text-center font-mono text-xs text-zinc-400">
            No matching commands for &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <ul className="space-y-1">
            {filtered.map((item, idx) => {
              const isActive = idx === activeIndex;
              const Icon =
                item.group === "Learning Notes"
                  ? BookOpen
                  : item.group === "Private Demos"
                  ? Lock
                  : item.group === "Focus Mode"
                  ? Monitor
                  : item.group === "Gated CVs & Contact"
                  ? item.id === "req-contact"
                    ? Mail
                    : FileText
                  : ArrowRight;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => executeItem(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                      isActive
                        ? "bg-white/[0.08] text-white"
                        : "text-zinc-300 hover:bg-white/[0.04]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-zinc-400">
                      {item.hint}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#0c0c0f] px-4 py-2.5 font-mono text-[11px] text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3 w-3 text-emerald-400" aria-hidden="true" />
          <span>↑↓ navigate · ↵ select</span>
        </span>
        <span>ESC to close</span>
      </div>
    </dialog>
  );
}
