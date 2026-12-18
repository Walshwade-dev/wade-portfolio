"use client";

import { Fragment, ReactNode, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { MarkdownBlock } from "@/lib/notesTypes";

function renderInline(text: string): ReactNode[] {
  // Tokenize inline code (`...`), bold (**...**), italic (*...*), and links ([label](url))
  const tokenRe =
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  const parts = text.split(tokenRe);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded border border-white/[0.08] bg-[#16161b] px-1.5 py-0.5 font-mono text-[0.85em] text-emerald-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-zinc-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic text-zinc-200">
          {part.slice(1, -1)}
        </em>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-emerald-400/50 underline-offset-4 transition-colors hover:text-white hover:decoration-emerald-400"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-white/[0.08] bg-[#0c0c0f]">
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#111114] px-3.5 py-2 font-mono text-[11px] text-zinc-400">
        <span className="uppercase tracking-wider">{lang}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${lang} code snippet`}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#17171c] px-2 py-1 text-[11px] text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function NoteRenderer({ blocks }: { blocks: MarkdownBlock[] }) {
  return (
    <div className="space-y-5 text-[15px] leading-[1.78] text-zinc-300">
      {blocks.map((block, idx) => {
        if (block.type === "heading") {
          if (block.level === 2) {
            return (
              <h2
                key={idx}
                id={block.id}
                className="scroll-mt-20 pt-5 text-xl font-semibold tracking-tight text-zinc-100"
              >
                {block.text}
              </h2>
            );
          }
          return (
            <h3
              key={idx}
              id={block.id}
              className="scroll-mt-20 pt-3 text-base font-semibold tracking-tight text-zinc-100"
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === "paragraph") {
          return (
            <p key={idx} className="[text-wrap:pretty]">
              {renderInline(block.text)}
            </p>
          );
        }

        if (block.type === "code") {
          return <CodeBlock key={idx} lang={block.lang} code={block.code} />;
        }

        if (block.type === "quote") {
          return (
            <blockquote
              key={idx}
              className="rounded-r-xl border-l-2 border-emerald-400/70 bg-[#111114] px-4 py-3 text-sm leading-relaxed text-zinc-200"
            >
              {renderInline(block.text)}
            </blockquote>
          );
        }

        if (block.type === "list") {
          const ListTag = block.ordered ? "ol" : "ul";
          return (
            <ListTag
              key={idx}
              className={`space-y-2 pl-5 ${
                block.ordered ? "list-decimal" : "list-disc"
              } marker:text-zinc-500`}
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="pl-1">
                  {renderInline(item)}
                </li>
              ))}
            </ListTag>
          );
        }

        return null;
      })}
    </div>
  );
}
