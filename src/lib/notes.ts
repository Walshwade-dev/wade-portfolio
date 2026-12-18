import fs from "fs";
import path from "path";
import type { MarkdownBlock, NoteDetail, NoteMeta } from "./notesTypes";

const NOTES_DIR = path.join(process.cwd(), "content", "notes");

interface ParsedFrontmatter {
  data: Record<string, string | boolean | string[]>;
  body: string;
}

function parseFrontmatter(raw: string): ParsedFrontmatter {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { data: {}, body: normalized };
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) {
    return { data: {}, body: normalized };
  }

  const header = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const data: Record<string, string | boolean | string[]> = {};

  for (const line of header.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colon = trimmed.indexOf(":");
    if (colon === -1) continue;

    const key = trimmed.slice(0, colon).trim();
    let val = trimmed.slice(colon + 1).trim();

    if (val.startsWith("[") && val.endsWith("]")) {
      const inner = val.slice(1, -1).trim();
      data[key] = inner
        ? inner
            .split(",")
            .map((item) => item.trim().replace(/^["']|["']$/g, ""))
            .filter(Boolean)
        : [];
    } else if (val === "true" || val === "false") {
      data[key] = val === "true";
    } else {
      val = val.replace(/^["']|["']$/g, "");
      data[key] = val;
    }
  }

  return { data, body };
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function estimateReadingMinutes(text: string): number {
  const words = text
    .replace(/```[\s\S]*?```/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 190));
}

export function parseMarkdownBlocks(body: string): MarkdownBlock[] {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim() || "text";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push({
        type: "code",
        lang,
        code: codeLines.join("\n"),
      });
      continue;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      const text = trimmed.slice(4).trim();
      blocks.push({ type: "heading", level: 3, text, id: slugifyHeading(text) });
      i++;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      const text = trimmed.slice(3).trim();
      blocks.push({ type: "heading", level: 2, text, id: slugifyHeading(text) });
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i++;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ") });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    // Paragraph (join consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("##") &&
      !lines[i].trim().startsWith("> ") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "paragraph", text: paraLines.join(" ") });
  }

  return blocks;
}

function readNoteFile(filename: string): NoteDetail | null {
  try {
    const fullPath = path.join(NOTES_DIR, filename);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { data, body } = parseFrontmatter(raw);

    if (data.published === false) return null;

    const slug = filename.replace(/\.md$/, "");
    const title =
      typeof data.title === "string" && data.title.trim()
        ? data.title.trim()
        : slug.replace(/-/g, " ");
    const date =
      typeof data.date === "string" && data.date.trim()
        ? data.date.trim()
        : "2026-12-01";
    const category =
      typeof data.category === "string" && data.category.trim()
        ? data.category.trim()
        : "Engineering";
    const tags = Array.isArray(data.tags) ? data.tags : [];
    const summary =
      typeof data.summary === "string" && data.summary.trim()
        ? data.summary.trim()
        : body.slice(0, 160);
    const linkedinHook =
      typeof data.linkedinHook === "string" ? data.linkedinHook.trim() : undefined;

    return {
      slug,
      title,
      date,
      category,
      tags,
      summary,
      readingMinutes: estimateReadingMinutes(body),
      linkedinHook,
      blocks: parseMarkdownBlocks(body),
      rawBody: body,
    };
  } catch {
    return null;
  }
}

export function getAllPublishedNotes(): NoteMeta[] {
  if (!fs.existsSync(NOTES_DIR)) return [];

  const files = fs
    .readdirSync(NOTES_DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"));

  const notes: NoteMeta[] = [];
  for (const file of files) {
    const parsed = readNoteFile(file);
    if (!parsed) continue;
    notes.push({
      slug: parsed.slug,
      title: parsed.title,
      date: parsed.date,
      category: parsed.category,
      tags: parsed.tags,
      summary: parsed.summary,
      readingMinutes: parsed.readingMinutes,
      linkedinHook: parsed.linkedinHook,
    });
  }

  return notes.sort((a, b) => b.date.localeCompare(a.date));
}

export function getNoteBySlug(slug: string): NoteDetail | null {
  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  const filename = `${slug}.md`;
  if (!fs.existsSync(path.join(NOTES_DIR, filename))) return null;
  return readNoteFile(filename);
}
