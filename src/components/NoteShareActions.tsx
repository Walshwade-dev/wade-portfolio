"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import type { NoteMeta } from "@/lib/notesTypes";

export function NoteShareActions({ note }: { note: NoteMeta }) {
  const [copiedMode, setCopiedMode] = useState<"link" | "linkedin" | null>(null);

  const getUrl = () =>
    typeof window !== "undefined" ? window.location.href : `/notes/${note.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getUrl());
      setCopiedMode("link");
      setTimeout(() => setCopiedMode(null), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopyLinkedIn = async () => {
    const hook = note.linkedinHook || note.summary;
    const hashtags = note.tags
      .slice(0, 4)
      .map((t) => `#${t.replace(/[^a-zA-Z0-9]/g, "")}`)
      .join(" ");

    const draft = [
      hook,
      "",
      `I wrote up a concise engineering note on "${note.title}" covering the architecture pattern, trade-offs, and practical code takeaways:`,
      "",
      getUrl(),
      "",
      hashtags || "#SoftwareEngineering #SystemsDesign",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(draft);
      setCopiedMode("linkedin");
      setTimeout(() => setCopiedMode(null), 2400);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111114] px-3 py-1.5 text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white"
      >
        {copiedMode === "link" ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Link Copied</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleCopyLinkedIn}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-300 transition-colors hover:bg-emerald-500/20"
      >
        {copiedMode === "linkedin" ? (
          <>
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>LinkedIn Draft Copied</span>
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy LinkedIn Post</span>
          </>
        )}
      </button>
    </div>
  );
}
