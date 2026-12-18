import Link from "next/link";
import { ArrowUpRight, BookOpen, Clock } from "lucide-react";
import type { NoteMeta } from "@/lib/notesTypes";

interface LearningLogSectionProps {
  notes: NoteMeta[];
}

export function LearningLogSection({ notes }: LearningLogSectionProps) {
  const recent = notes.slice(0, 3);

  return (
    <section
      id="notes"
      aria-labelledby="notes-heading"
      className="scroll-mt-20 border-t border-white/[0.1] py-14"
    >
      <div className="mb-8 space-y-3">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-brand-cyan">
          04 · Learning Log
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="notes-heading"
            className="text-2xl font-semibold tracking-tight text-brand-white"
          >
            Engineering Notes &amp; Daily Learnings
          </h2>

          <Link
            href="/notes"
            className="glass-sheen inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/[0.16] px-3 py-1 font-mono text-xs text-brand-cyan transition-colors hover:border-brand-cyan hover:text-brand-white"
          >
            <span>All Notes ({notes.length})</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <p className="max-w-[62ch] text-sm leading-relaxed text-[#c8d7e3] [text-wrap:pretty]">
          Concise technical write-ups capturing architecture patterns, security guardrails, and backend lessons learned in the wild—published directly from my engineering notebook.
        </p>
      </div>

      {recent.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.12] bg-brand-slate/75 p-6 font-mono text-xs text-[#c8d7e3]">
          Notes coming soon.
        </div>
      ) : (
        <ol className="group/list space-y-3.5">
          {recent.map((note) => (
            <li key={note.slug}>
              <Link
                href={`/notes/${note.slug}`}
                className="group block rounded-2xl border border-white/[0.12] bg-brand-slate/75 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:border-brand-cyan/50 hover:bg-brand-slate/95 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_14px_34px_-18px_rgba(5,8,11,0.92)] lg:group-hover/list:opacity-75 lg:hover:!opacity-100"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#c8d7e3]">
                  <span className="inline-flex items-center gap-2">
                    <BookOpen
                      className="h-3.5 w-3.5 text-brand-cyan"
                      aria-hidden="true"
                    />
                    <span className="text-brand-cyan">{note.category}</span>
                    <span className="text-white/25">·</span>
                    <time dateTime={note.date}>{note.date}</time>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#8ea4b8]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{note.readingMinutes} min read</span>
                  </span>
                </div>

                <h3 className="mt-2.5 flex items-center justify-between gap-3 text-base font-semibold tracking-tight text-brand-white group-hover:text-brand-cyan sm:text-lg">
                  <span>{note.title}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[#8ea4b8] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-cyan"
                    aria-hidden="true"
                  />
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#c8d7e3] [text-wrap:pretty]">
                  {note.summary}
                </p>

                {note.tags.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {note.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-brand-cyan/25 bg-brand-black/60 px-2 py-0.5 font-mono text-[10px] text-brand-white"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
