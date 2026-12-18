import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { getAllPublishedNotes, getNoteBySlug } from "@/lib/notes";
import { NoteRenderer } from "@/components/NoteRenderer";
import { NoteShareActions } from "@/components/NoteShareActions";
import { ReadingProgress } from "@/components/ReadingProgress";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllPublishedNotes().map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = getNoteBySlug(slug);
  if (!note) {
    return { title: "Note Not Found | Walshwade K." };
  }

  return {
    title: `${note.title} | Walshwade K.`,
    description: note.summary,
    openGraph: {
      title: note.title,
      description: note.summary,
      type: "article",
      publishedTime: note.date,
      tags: note.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: note.title,
      description: note.summary,
    },
  };
}

export default async function NoteDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const note = getNoteBySlug(slug);
  if (!note) notFound();

  const allNotes = getAllPublishedNotes();
  const related = allNotes.filter((n) => n.slug !== note.slug).slice(0, 2);

  return (
    <div className="relative min-h-screen bg-brand-black text-brand-white">
      <ReadingProgress />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden isolate"
      >
        <div className="bg-satin-aurora absolute inset-0" />
        <div className="bg-engineering-grid absolute inset-0" />
      </div>

      <main className="relative z-10 mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/notes"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111114] px-3 py-1.5 font-mono text-xs text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Engineering Notes</span>
          </Link>

          <Link
            href="/"
            className="font-mono text-xs text-zinc-400 transition-colors hover:text-zinc-100"
          >
            Walshwade K. · Portfolio
          </Link>
        </div>

        <article>
          <header className="mb-8 space-y-4 border-b border-white/[0.08] pb-7">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-zinc-400">
              <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                {note.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                <time dateTime={note.date}>{note.date}</time>
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" aria-hidden="true" />
                <span>{note.readingMinutes} min read</span>
              </span>
            </div>

            <h1 className="display-headline font-semibold text-zinc-100">
              {note.title}
            </h1>

            <p className="text-base leading-relaxed text-zinc-400 [text-wrap:pretty]">
              {note.summary}
            </p>

            {note.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {note.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-white/[0.08] bg-[#16161b] px-2.5 py-0.5 font-mono text-[11px] text-zinc-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-2">
              <NoteShareActions note={note} />
            </div>
          </header>

          <div className="max-w-[68ch]">
            <NoteRenderer blocks={note.blocks} />
          </div>
        </article>

        {/* Footer CTA & Related Notes */}
        <section className="mt-12 rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-emerald-400">
                Hiring or Collaborating?
              </p>
              <p className="mt-1 text-sm text-zinc-300">
                Request my tailored CV or a private architecture walkthrough directly from the portfolio.
              </p>
            </div>
            <Link
              href="/#contact"
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
            >
              Request CV / Demo
            </Link>
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-10 border-t border-white/[0.08] pt-8">
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-zinc-400">
              More Engineering Notes
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/notes/${item.slug}`}
                  className="rounded-xl border border-white/[0.07] bg-[#111114]/80 p-4 transition-colors hover:border-white/[0.16] hover:bg-[#141418]"
                >
                  <p className="font-mono text-[10px] text-zinc-500">
                    {item.category} · {item.date}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-zinc-100">
                    {item.title}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
