"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Clock, Search } from "lucide-react";
import type { NoteMeta } from "@/lib/notesTypes";

export function NotesIndexClient({ notes }: { notes: NoteMeta[] }) {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("all");

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const note of notes) {
      for (const tag of note.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([tag]) => tag);
  }, [notes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((note) => {
      if (selectedTag !== "all" && !note.tags.includes(selectedTag)) {
        return false;
      }
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        note.summary.toLowerCase().includes(q) ||
        note.category.toLowerCase().includes(q) ||
        note.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [notes, query, selectedTag]);

  return (
    <div className="space-y-6">
      {/* Search + Tag filter */}
      <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#0c0c0f] px-3.5 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <label htmlFor="notes-search" className="sr-only">
            Filter engineering notes
          </label>
          <input
            id="notes-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter notes by topic, framework, or keyword..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
        </div>

        {allTags.length > 0 && (
          <div
            role="group"
            aria-label="Filter notes by tag"
            className="flex flex-wrap gap-1.5"
          >
            <button
              type="button"
              onClick={() => setSelectedTag("all")}
              aria-pressed={selectedTag === "all"}
              className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors ${
                selectedTag === "all"
                  ? "bg-zinc-100 font-semibold text-zinc-950"
                  : "border border-white/[0.07] bg-[#16161b] text-zinc-400 hover:text-zinc-100"
              }`}
            >
              All ({notes.length})
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                aria-pressed={selectedTag === tag}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  selectedTag === tag
                    ? "bg-emerald-400 font-semibold text-zinc-950"
                    : "border border-white/[0.07] bg-[#16161b] text-zinc-400 hover:text-zinc-100"
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-8 text-center font-mono text-xs text-zinc-400">
          No notes match your current filter.
        </div>
      ) : (
        <ol className="space-y-4">
          {filtered.map((note) => (
            <li key={note.slug}>
              <Link
                href={`/notes/${note.slug}`}
                className="group block rounded-2xl border border-white/[0.07] bg-[#111114]/80 p-5 transition-all duration-200 hover:border-white/[0.16] hover:bg-[#141418]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-2">
                    <BookOpen
                      className="h-3.5 w-3.5 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span className="text-zinc-200">{note.category}</span>
                    <span>·</span>
                    <time dateTime={note.date}>{note.date}</time>
                  </span>
                  <span className="inline-flex items-center gap-1 text-zinc-500">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{note.readingMinutes} min read</span>
                  </span>
                </div>

                <h2 className="mt-2.5 flex items-center justify-between gap-3 text-lg font-semibold tracking-tight text-zinc-100 group-hover:text-white">
                  <span>{note.title}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-100"
                    aria-hidden="true"
                  />
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-zinc-400 [text-wrap:pretty]">
                  {note.summary}
                </p>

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
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
