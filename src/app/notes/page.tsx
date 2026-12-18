import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAllPublishedNotes } from "@/lib/notes";
import { NotesIndexClient } from "@/components/NotesIndexClient";

export const metadata: Metadata = {
  title: "Engineering Notes & Learning Log | Walshwade K.",
  description:
    "Daily technical notes, architecture patterns, and security lessons written by Walshwade K.",
};

export default function NotesIndexPage() {
  const notes = getAllPublishedNotes();

  return (
    <div className="relative min-h-screen bg-brand-black text-brand-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden isolate"
      >
        <div className="bg-satin-aurora absolute inset-0" />
        <div className="bg-engineering-grid absolute inset-0" />
      </div>

      <main className="relative z-10 mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111114] px-3 py-1.5 font-mono text-xs text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>
          <span className="font-mono text-[11px] text-zinc-500">
            {notes.length} published {notes.length === 1 ? "note" : "notes"}
          </span>
        </div>

        <header className="mb-8 space-y-2.5 border-b border-white/[0.08] pb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-emerald-400">
            Learning in Public · OPSEC-Sanitized
          </p>
          <h1 className="display-headline font-semibold text-zinc-100">
            Engineering Notes
          </h1>
          <p className="max-w-[60ch] text-sm leading-relaxed text-zinc-400 [text-wrap:pretty]">
            Short, practical notes documenting software architecture, backend resilience, FinTech patterns, and security engineering lessons as I build and upskill daily.
          </p>
        </header>

        <NotesIndexClient notes={notes} />

        <footer className="mt-14 border-t border-white/[0.07] pt-6 font-mono text-[11px] text-zinc-500">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>© 2026 Walshwade K.</span>
            <Link href="/#contact" className="text-zinc-300 hover:text-white">
              Request CV or Private Demo →
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
