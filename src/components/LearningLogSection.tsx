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
      className="scroll-mt-20 border-t border-white/[0.07] py-14"
    >
      <div className="mb-8 space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
          04 · Learning Log
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="notes-heading"
            className="text-2xl font-semibold tracking-tight text-zinc-100"
          >
            Engineering Notes &amp; Daily Learnings
          </h2>

          <Link
            href="/notes"
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/[0.1] bg-[#111114] px-3 py-1 font-mono text-xs text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white"
          >
            <span>All Notes ({notes.length})</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <p className="max-w-[62ch] text-sm leading-relaxed text-zinc-400 [text-wrap:pretty]">
          Concise technical write-ups capturing architecture patterns, security guardrails, and backend lessons learned in the wild—published directly from my engineering notebook.
        </p>
      </div>

      {recent.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.07] bg-[#111114]/70 p-6 font-mono text-xs text-zinc-400">
          Notes coming soon.
        </div>
      ) : (
        <ol className="group/list space-y-3.5">
          {recent.map((note) => (
            <li key={note.slug}>
              <Link
                href={`/notes/${note.slug}`}
                className="group block rounded-2xl border border-white/[0.06] bg-[#111114]/75 p-5 transition-all duration-200 hover:border-white/[0.14] hover:bg-[#141418] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:group-hover/list:opacity-65 lg:hover:!opacity-100"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-2">
                    <BookOpen
                      className="h-3.5 w-3.5 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span className="text-zinc-300">{note.category}</span>
                    <span>·</span>
                    <time dateTime={note.date}>{note.date}</time>
                  </span>
                  <span className="inline-flex items-center gap-1 text-zinc-500">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{note.readingMinutes} min read</span>
                  </span>
                </div>

                <h3 className="mt-2.5 flex items-center justify-between gap-3 text-base font-semibold tracking-tight text-zinc-100 group-hover:text-white sm:text-lg">
                  <span>{note.title}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-100"
                    aria-hidden="true"
                  />
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-zinc-400 [text-wrap:pretty]">
                  {note.summary}
                </p>

                {note.tags.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {note.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/[0.07] bg-[#16161b] px-2 py-0.5 font-mono text-[10px] text-zinc-300"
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
