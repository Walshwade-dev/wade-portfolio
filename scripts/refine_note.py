#!/usr/bin/env python3
"""refine_note.py — Audit, clean, and prepare raw study notes for publishing.

Usage:
  python3 scripts/refine_note.py content/notes/analyzing-cyber-attacks.md
  python3 scripts/refine_note.py content/notes/analyzing-cyber-attacks.md --write
  python3 scripts/refine_note.py content/notes/analyzing-cyber-attacks.md --audit-only
  python3 scripts/refine_note.py --audit-all
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path

PORTFOLIO_DIR = Path(__file__).resolve().parent.parent
CONTENT_NOTES_DIR = PORTFOLIO_DIR / "content" / "notes"
REFINED_DRAFTS_DIR = PORTFOLIO_DIR / ".data" / "refined-drafts"
BLOCKLIST_PATH = PORTFOLIO_DIR / ".opsec-blocklist.txt"

GENERIC_TAGS = {"learning", "engineering", "notes", "note", "study", "misc"}

# Safe deterministic typo fixes observed in raw study notes
COMMON_TYPO_MAP: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\bTne\b"), "The"),
    (re.compile(r"\btne\b"), "the"),
    (re.compile(r"\bmostl\b"), "mostly"),
    (re.compile(r"\bexpoits\b"), "exploits"),
    (re.compile(r"\bexpoit\b"), "exploit"),
    (re.compile(r"\bvulnerabilites\b"), "vulnerabilities"),
    (re.compile(r"\bvulnerabilite\b"), "vulnerability"),
    (re.compile(r"\bpossibillity\b"), "possibility"),
    (re.compile(r"\bovercomed\b"), "overcome"),
    (re.compile(r"\bsoftwares\b"), "software"),
    (re.compile(r"\bform the\b"), "from the"),
    (re.compile(r"\bsevers\b"), "servers"),
    (re.compile(r"\binter connected\b"), "interconnected"),
    (re.compile(r"\bhas of the password\b"), "hash of the password"),
    (re.compile(r"\ban website\b"), "a website"),
    (re.compile(r"\bdata my be\b"), "data may be"),
    (re.compile(r"\bgov't\b"), "government"),
    (re.compile(r"\bcomps\b"), "computers"),
    (re.compile(r"\busers consent\b"), "user's consent"),
    (re.compile(r"\busers end device\b"), "user's end device"),
]

# OPSEC patterns mirroring wade_learn.py
OPSEC_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    (
        "Phone number (+254 / Kenyan mobile)",
        re.compile(r"(?:\+?254[\s-]?|0)[17]\d{2}[\s-]?\d{3}[\s-]?\d{3}"),
    ),
    ("Email address", re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")),
    (
        "Private RFC1918 IPv4 address",
        re.compile(
            r"\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})\b"
        ),
    ),
    (
        "API key / token / private key",
        re.compile(
            r"(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY)"
        ),
    ),
    (
        "Local filesystem path",
        re.compile(r"(?:/home/[a-zA-Z0-9._-]+/|~/Documents/|wade-portfolio/private/)"),
    ),
]

KEYWORD_TAG_MAP: list[tuple[str, str]] = [
    ("malware", "malware-analysis"),
    ("ransomware", "ransomware"),
    ("phishing", "social-engineering"),
    ("social engineering", "social-engineering"),
    ("ddos", "network-security"),
    ("firewall", "firewalls"),
    ("wi-fi", "wireless-security"),
    ("ssid", "wireless-security"),
    ("buffer overflow", "appsec"),
    ("access control", "iam"),
    ("password", "authentication"),
    ("cryptojacking", "threat-intel"),
    ("mccumber", "mccumber-cube"),
    ("cia triad", "cia-triad"),
    ("idempot", "idempotency"),
    ("postgres", "postgresql"),
    ("hmac", "cryptography"),
    ("llm", "ai-security"),
    ("mcp", "mcp"),
    ("canvas", "canvas"),
    ("typescript", "typescript"),
    ("python", "python"),
    ("privacy", "privacy"),
    ("encrypt", "encryption"),
    ("zero-trust", "zero-trust"),
    ("owasp", "owasp"),
    ("siem", "siem"),
    ("sentinel", "microsoft-sentinel"),
]


def parse_frontmatter(raw: str) -> tuple[dict[str, object], str]:
    normalized = raw.replace("\r\n", "\n")
    if not normalized.startswith("---\n"):
        return {}, normalized
    end_idx = normalized.find("\n---\n", 4)
    if end_idx == -1:
        return {}, normalized
    header = normalized[4:end_idx]
    body = normalized[end_idx + 5 :].strip()
    data: dict[str, object] = {}
    for line in header.split("\n"):
        trimmed = line.strip()
        if not trimmed or trimmed.startswith("#") or ":" not in trimmed:
            continue
        key, val = trimmed.split(":", 1)
        key = key.strip()
        val = val.strip()
        if val.startswith("[") and val.endswith("]"):
            inner = val[1:-1].strip()
            data[key] = [
                item.strip().strip("\"'")
                for item in inner.split(",")
                if item.strip()
            ]
        elif val in ("true", "false"):
            data[key] = val == "true"
        else:
            data[key] = val.strip("\"'")
    return data, body


def load_blocklist() -> list[str]:
    if not BLOCKLIST_PATH.exists():
        return []
    return [
        line.strip()
        for line in BLOCKLIST_PATH.read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.strip().startswith("#")
    ]


def scan_opsec(text: str) -> list[str]:
    findings: list[str] = []
    for label, pattern in OPSEC_PATTERNS:
        for match in pattern.finditer(text):
            snippet = match.group(0)
            if label == "Email address" and snippet.lower().endswith(
                ("@example.com", "@company.com")
            ):
                continue
            findings.append(f"{label}: {snippet!r}")
    lower = text.lower()
    for term in load_blocklist():
        if term.lower() in lower:
            findings.append(f"Blocked confidential term: {term!r}")
    return findings


def find_empty_headings(body: str) -> list[str]:
    """Return headings that have no content before an equal/higher-level heading or EOF."""
    lines = body.splitlines()
    empties: list[str] = []
    in_code = False
    for idx, line in enumerate(lines):
        s = line.strip()
        if s.startswith("```"):
            in_code = not in_code
            continue
        if in_code:
            continue
        m = re.match(r"^(#{1,6})\s+", s)
        if m:
            cur_level = len(m.group(1))
            j = idx + 1
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j >= len(lines):
                empties.append(s)
            else:
                nm = re.match(r"^(#{1,6})\s+", lines[j].strip())
                if nm and len(nm.group(1)) <= cur_level:
                    empties.append(s)
    return empties


def detect_truncation(body: str) -> str | None:
    """Detect if the final content line appears cut off mid-sentence."""
    lines = [ln.strip() for ln in body.splitlines() if ln.strip()]
    if not lines:
        return "Body is empty."
    last = lines[-1]
    if last.startswith("```"):
        return None
    if re.match(r"^#{1,6}\s+", last):
        return f"Note ends on a heading with no body: {last!r}"
    if last.endswith((".", "!", "?", "`", '"', "'", ")", ":", "]")):
        return None
    # Single-line bullet or checklist item can skip periods only if concise
    if re.match(r"^[-*]\s+", last) and len(last.split()) <= 10:
        return None
    if len(last.split()) >= 3:
        return f"Final line lacks ending punctuation (may be truncated): {last[-70:]!r}"
    return None


def find_duplicate_phrases(body: str) -> list[str]:
    hits: list[str] = []
    for m in re.finditer(r"\b([a-z]{3,})\s+(?:or|and)\s+\1\b", body, re.IGNORECASE):
        hits.append(m.group(0))
    for m in re.finditer(r"\b([a-z]{4,})\s+\1\b", body, re.IGNORECASE):
        hits.append(m.group(0))
    return hits


def find_typo_hits(body: str) -> list[str]:
    hits: list[str] = []
    for pattern, suggestion in COMMON_TYPO_MAP:
        for m in pattern.finditer(body):
            hits.append(f"{m.group(0)!r} -> {suggestion!r}")
    return hits


def infer_better_tags(title: str, body: str, existing: list[str]) -> list[str]:
    kept = [
        t.lower().strip()
        for t in existing
        if t.lower().strip() and t.lower().strip() not in GENERIC_TAGS
    ]
    blob = f"{title} {body}".lower()
    for keyword, tag in KEYWORD_TAG_MAP:
        if keyword in blob and tag not in kept:
            kept.append(tag)
        if len(kept) >= 5:
            break
    if not kept:
        kept = ["cybersecurity"] if "cyber" in blob or "attack" in blob else ["systems"]
    return kept[:5]


def infer_category(title: str, body: str, tags: list[str], current: str) -> str:
    if current and current.lower() not in ("engineering", "general", "notes"):
        return current
    blob = f"{title} {' '.join(tags)} {body[:600]}".lower()
    if any(k in blob for k in ("llm", "mcp", "prompt injection", "ai-security")):
        return "AI Security"
    if any(k in blob for k in ("cyber", "malware", "firewall", "mccumber", "attack", "privacy")):
        return "Cybersecurity"
    if any(k in blob for k in ("idempot", "daraja", "m-pesa", "ledger", "postgres")):
        return "FinTech & Backend"
    if any(k in blob for k in ("canvas", "three.js", "css", "ui-engineering")):
        return "Frontend & Craft"
    return current or "Backend & Systems"


def clean_body_formatting(body: str) -> tuple[str, list[str]]:
    """Apply safe deterministic cleanup without rewriting the author's voice."""
    changes: list[str] = []
    out_lines: list[str] = []
    in_code = False

    for line in body.splitlines():
        if line.strip().startswith("```"):
            in_code = not in_code
            out_lines.append(line.rstrip())
            continue
        if in_code:
            out_lines.append(line)
            continue

        orig = line
        # Fix missing space after list bullet: "-Use of..." -> "- Use of..."
        line = re.sub(r"^(\s*)-([A-Za-z])", r"\1- \2", line)
        # Fix missing space after heading hashes: "###Title" -> "### Title"
        line = re.sub(r"^(#{1,6})([A-Za-z0-9])", r"\1 \2", line)
        # Fix double spaces inside prose (preserve leading indentation)
        leading = len(line) - len(line.lstrip(" "))
        rest = re.sub(r" {2,}", " ", line[leading:])
        line = (" " * leading) + rest.rstrip()
        # Clean stray double punctuation like ".." inside headings
        if line.startswith("#"):
            line = re.sub(r"\.{2,}$", "", line).rstrip()

        if line != orig:
            changes.append("formatting")
        out_lines.append(line)

    cleaned = "\n".join(out_lines)
    # Apply safe typo corrections outside fenced code blocks
    segments = re.split(r"(```[\s\S]*?```)", cleaned)
    typo_count = 0
    for idx in range(0, len(segments), 2):
        seg = segments[idx]
        for pattern, replacement in COMMON_TYPO_MAP:
            seg, n = pattern.subn(replacement, seg)
            typo_count += n
        segments[idx] = seg
    cleaned = "".join(segments)
    if typo_count:
        changes.append(f"fixed {typo_count} common typo(s)")

    # Remove empty trailing headings
    lines = cleaned.splitlines()
    removed_empty = 0
    while lines and (not lines[-1].strip() or re.match(r"^#{1,6}\s+", lines[-1].strip())):
        if re.match(r"^#{1,6}\s+", lines[-1].strip()):
            removed_empty += 1
        lines.pop()
    if removed_empty:
        changes.append(f"removed {removed_empty} empty trailing heading(s)")

    cleaned = re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()
    return cleaned, sorted(set(changes))


def audit_note(raw: str, filename: str = "note.md") -> dict[str, object]:
    """Return a structured publish-readiness audit (score 0-100)."""
    data, body = parse_frontmatter(raw)
    critical: list[str] = []
    warnings: list[str] = []
    score = 100

    title = str(data.get("title") or "").strip()
    summary = str(data.get("summary") or "").strip()
    hook = str(data.get("linkedinHook") or "").strip()
    tags = data.get("tags") if isinstance(data.get("tags"), list) else []
    word_count = len(re.sub(r"```[\s\S]*?```", " ", body).split())

    # OPSEC check (always critical)
    opsec = scan_opsec(raw)
    if opsec:
        critical.extend([f"OPSEC: {f}" for f in opsec])
        score -= 60

    # Title hygiene
    if not title or title.lower() in ("reference", "untitled", "notes", "draft", "todo"):
        critical.append(f"Title is too generic for a public engineering note: {title!r}")
        score -= 20

    # Empty headings
    empty_headings = find_empty_headings(body)
    if empty_headings:
        critical.append(f"Empty heading(s): {', '.join(empty_headings[:3])}")
        score -= 20

    # Truncation check
    trunc = detect_truncation(body)
    if trunc:
        critical.append(trunc)
        score -= 20

    # Length
    if word_count < 120:
        warnings.append(f"Short body ({word_count} words); aim for 180-500 words with concrete examples.")
        score -= 12

    # Generic tags
    non_generic = [str(t) for t in tags if str(t).lower() not in GENERIC_TAGS]
    if not non_generic:
        warnings.append("Tags are missing or generic (e.g. ['learning', 'engineering']).")
        score -= 10

    # Weak summary / hook
    if not summary or len(summary) < 40:
        warnings.append("Summary is missing or too short (< 40 chars).")
        score -= 8
    elif summary.endswith("..."):
        warnings.append("Summary ends with ellipsis (looks auto-truncated).")
        score -= 8

    if not hook or hook == summary:
        warnings.append("linkedinHook is missing or just duplicates summary.")
        score -= 5

    # Typos and repeated words
    typos = find_typo_hits(body)
    if typos:
        warnings.append(f"{len(typos)} typo(s) detected: {', '.join(typos[:5])}")
        score -= min(18, len(typos) * 3)

    dupes = find_duplicate_phrases(body)
    if dupes:
        warnings.append(f"Repeated word phrase(s): {', '.join(dupes[:3])}")
        score -= 6

    # Missing applied practitioner signal (code block, takeaway, or practical checklist)
    has_code = "```" in body
    has_takeaway = bool(re.search(r"(?:key takeaway|why it matters|production|in practice|lessons? learned)", body, re.IGNORECASE))
    if not has_code:
        warnings.append("No code snippet, command, or config example (adds strong credibility).")
        score -= 8
    if not has_takeaway:
        warnings.append("No 'Key Takeaway' / 'In Practice' section.")
        score -= 8

    # Raw bullet spacing bugs
    if re.search(r"(?m)^\s*-[A-Za-z]", body):
        warnings.append("List formatting bug found (missing space after `-`).")
        score -= 5

    score = max(0, min(100, score))
    publish_ready = score >= 80 and not critical

    return {
        "file": filename,
        "title": title,
        "score": score,
        "wordCount": word_count,
        "publishReady": publish_ready,
        "critical": critical,
        "warnings": warnings,
    }


def build_ai_rewrite_prompt(title: str, category: str, body: str) -> str:
    return f"""Rewrite the rough study notes below into a crisp, recruiter-ready engineering note for Walshwade K.'s portfolio ({category}).

Rules:
- Keep total length 220-450 words. No textbook fluff or filler.
- Voice: pragmatic software/security engineer sharing applied lessons (NOT a student summary).
- Structure:
  1. `## The Problem / Why It Matters` (2-3 tight sentences)
  2. `## Key Patterns & Trade-offs` (3-5 crisp numbered or bulleted insights)
  3. One small anonymized code snippet, SQL/CLI command, or architecture checklist
  4. `## Key Takeaway` (one durable blockquote sentence)
- Add frontmatter with: `title`, `date`, `category`, 3-5 specific `tags`, a sharp `summary` (1 sentence, no ellipsis), `published: false`, and a punchy `linkedinHook` (< 100 chars, tension/insight, no link).
- OPSEC: zero personal emails, phone numbers, client names, or private IPs.

Original title: {title}

--- RAW NOTES ---
{body}
"""


def build_refined_markdown(src: Path) -> tuple[str, dict[str, object], list[str]]:
    raw = src.read_text(encoding="utf-8")
    data, body = parse_frontmatter(raw)
    cleaned_body, changes = clean_body_formatting(body)

    raw_title = str(data.get("title") or src.stem.replace("-", " ").title()).strip()
    title = raw_title if raw_title.lower() != "reference" else "90-Day Cybersecurity Roadmap"
    if raw_title != title:
        changes.append("improved generic title")

    date = str(data.get("date") or dt.date.today().isoformat()).strip()
    existing_tags = [str(x) for x in data.get("tags", [])] if isinstance(data.get("tags"), list) else []
    better_tags = infer_better_tags(title, cleaned_body, existing_tags)
    if better_tags != existing_tags:
        changes.append(f"updated tags -> {better_tags}")

    category = infer_category(title, cleaned_body, better_tags, str(data.get("category") or ""))

    summary = str(data.get("summary") or "").strip()
    if not summary or summary.endswith("...") or len(summary) < 40:
        first_para = next(
            (
                ln.strip()
                for ln in cleaned_body.splitlines()
                if ln.strip() and not ln.strip().startswith(("#", ">", "```", "-", "*"))
            ),
            f"Applied notes and key engineering takeaways on {title}.",
        )
        summary = first_para.split(". ")[0].strip()
        if not summary.endswith("."):
            summary += "."
        summary = summary[:190]
        changes.append("refreshed summary")

    hook = str(data.get("linkedinHook") or "").strip()
    if not hook or hook.endswith("...") or hook == summary:
        hook = f"Most security mistakes around {title.lower()} happen in the basics we skip."
        changes.append("generated draft linkedinHook")

    tags_yaml = ", ".join(f'"{t}"' for t in better_tags)
    safe_title = title.replace('"', "'")
    safe_summary = summary.replace('"', "'")
    safe_hook = hook.replace('"', "'")

    refined = (
        f"---\n"
        f'title: "{safe_title}"\n'
        f'date: "{date}"\n'
        f'category: "{category}"\n'
        f"tags: [{tags_yaml}]\n"
        f'summary: "{safe_summary}"\n'
        f"published: false\n"
        f'linkedinHook: "{safe_hook}"\n'
        f"---\n\n"
        f"{cleaned_body}\n"
    )
    audit = audit_note(refined, src.name)
    return refined, audit, changes


def print_audit(audit: dict[str, object]) -> None:
    status = "READY" if audit["publishReady"] else "HOLD"
    print(f"[{status}] {audit['file']} — Score: {audit['score']}/100 ({audit['wordCount']} words)")
    for c in audit["critical"]:
        print(f"  CRITICAL: {c}")
    for w in audit["warnings"]:
        print(f"  warn    : {w}")


def main() -> int:
    parser = argparse.ArgumentParser(
        prog="refine_note",
        description="Audit, deterministically clean, and generate AI rewrite briefs for engineering notes.",
    )
    parser.add_argument("note", nargs="?", help="Path or slug of the note to refine")
    parser.add_argument("--audit-all", action="store_true", help="Audit all notes in content/notes/")
    parser.add_argument("--audit-only", action="store_true", help="Only print the audit report")
    parser.add_argument("--write", action="store_true", help="Save cleaned draft + AI prompt into .data/refined-drafts/")
    parser.add_argument("--json", action="store_true", help="Output audit as JSON")
    args = parser.parse_args()

    if args.audit_all:
        results = []
        for md in sorted(CONTENT_NOTES_DIR.glob("*.md")):
            if md.name.startswith("_"):
                continue
            results.append(audit_note(md.read_text(encoding="utf-8"), md.name))
        if args.json:
            print(json.dumps(results, indent=2))
        else:
            for r in results:
                print_audit(r)
        return 0

    if not args.note:
        parser.error("Provide a note path/slug or pass --audit-all.")

    cand = Path(args.note).expanduser()
    if not cand.exists():
        cand = PORTFOLIO_DIR / args.note
    if not cand.exists():
        cand = CONTENT_NOTES_DIR / f"{args.note.removesuffix('.md')}.md"
    if not cand.exists():
        print(f"Note not found: {args.note}", file=sys.stderr)
        return 1

    before = audit_note(cand.read_text(encoding="utf-8"), cand.name)
    if args.audit_only:
        if args.json:
            print(json.dumps(before, indent=2))
        else:
            print_audit(before)
        return 0 if before["publishReady"] else 2

    refined, after, changes = build_refined_markdown(cand)
    print("BEFORE:")
    print_audit(before)
    print(f"\nAuto-fixes applied: {', '.join(changes) if changes else 'none'}")
    print("\nAFTER:")
    print_audit(after)

    if args.write:
        REFINED_DRAFTS_DIR.mkdir(parents=True, exist_ok=True)
        draft_path = REFINED_DRAFTS_DIR / cand.name
        prompt_path = REFINED_DRAFTS_DIR / f"{cand.stem}.prompt.txt"
        data, body = parse_frontmatter(refined)
        draft_path.write_text(refined, encoding="utf-8")
        prompt_path.write_text(
            build_ai_rewrite_prompt(
                str(data.get("title") or cand.stem),
                str(data.get("category") or "Engineering"),
                body,
            ),
            encoding="utf-8",
        )
        print(f"\nSaved cleaned draft : {draft_path}")
        print(f"Saved rewrite prompt: {prompt_path}")
        print("Next step: polish the draft (or run the prompt), add `published: true`, copy into content/notes/, then run `wade-learn sync --push`.")
    else:
        print("\nRun with `--write` to save the cleaned draft + AI rewrite prompt to .data/refined-drafts/.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
