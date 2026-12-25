#!/usr/bin/env python3
"""wade-learn: Obsidian Vault -> OPSEC guard -> Engineering Notes + LinkedIn + GitHub + Badges + Job Tracker CLI."""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import uuid
from pathlib import Path

PORTFOLIO_DIR = Path(__file__).resolve().parent.parent
CONTENT_NOTES_DIR = PORTFOLIO_DIR / "content" / "notes"
FEED_JSON_PATH = PORTFOLIO_DIR / "public" / "notes-feed.json"
BADGES_PRIVATE_DIR = PORTFOLIO_DIR / "private" / "badges"
BADGES_PREVIEW_DIR = PORTFOLIO_DIR / "public" / "badges" / "previews"
ACHIEVEMENTS_JSON = PORTFOLIO_DIR / "src" / "data" / "achievements.json"
BLOCKLIST_PATH = PORTFOLIO_DIR / ".opsec-blocklist.txt"
TRACKER_PATH = PORTFOLIO_DIR / ".data" / "growth-tracker.json"

OBSIDIAN_VAULT_DIR = Path.home() / "Documents" / "Obsidian Vault"
OBSIDIAN_LEARNING_DIR = OBSIDIAN_VAULT_DIR / "Learning"
OBSIDIAN_PUBLIC_DIR = OBSIDIAN_VAULT_DIR / "Public Learning"
LINKEDIN_DRAFTS_DIR = OBSIDIAN_PUBLIC_DIR / "_linkedin_drafts"
AUTOPUBLISH_STATE_PATH = PORTFOLIO_DIR / ".data" / "obsidian-autopublish-state.json"

DEFAULT_SITE_URL = os.environ.get(
    "PORTFOLIO_SITE_URL", "https://wade-portfolio-cyan.vercel.app"
).rstrip("/")

PUBLISH_TAG_RE = re.compile(r"(?:^|\s)#(?:publish|engineering-note)\b", re.IGNORECASE)
PRIVATE_TAG_RE = re.compile(r"(?:^|\s)#(?:private|draft|nopublish)\b", re.IGNORECASE)

# Files inside Learning/ that are personal logs, not standalone articles
AUTOPUBLISH_SKIP_NAMES = {"daily learning log.md", "readme.md"}

# Strict OPSEC regex checks applied before any note is synced to public git
OPSEC_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    (
        "Phone number (+254 / Kenyan mobile)",
        re.compile(r"(?:\+?254[\s-]?|0)[17]\d{2}[\s-]?\d{3}[\s-]?\d{3}"),
    ),
    ("Email address", re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-zA-Z]{2,}")),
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


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "engineering-note"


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


def clean_obsidian_markdown(body: str) -> tuple[str, list[str]]:
    """Refine raw Obsidian study notes into clean, publication-ready Markdown."""
    # Remove %% obsidian comments %%
    text = re.sub(r"%%[\s\S]*?%%", "", body)
    # Remove embedded images ![[...]] that don't exist publicly
    text = re.sub(r"!\[\[[^\]]+\]\]", "", text)
    # Convert [[Target|Alias]] -> Alias, and [[Target]] -> Target
    text = re.sub(r"\[\[[^\]|]+\|([^\]]+)\]\]", r"\1", text)
    text = re.sub(r"\[\[([^\]]+)\]\]", r"\1", text)

    tags: list[str] = []
    out_lines: list[str] = []
    in_code = False
    skip_section = False

    for line in text.splitlines():
        stripped = line.strip()
        if stripped.startswith("```"):
            in_code = not in_code
            if not skip_section:
                out_lines.append(line)
            continue
        if in_code:
            if not skip_section:
                out_lines.append(line)
            continue

        # Detect headings and skip personal TODO / continuation checklist sections
        if re.match(r"^#{1,3}\s+", stripped):
            lower_h = stripped.lower()
            if any(
                k in lower_h
                for k in (
                    "continuation checklist",
                    "todo",
                    "upcoming",
                    "archived assets",
                    "private notes",
                )
            ):
                skip_section = True
                continue
            skip_section = False

            # Demote H1 inside body to H2 (page already renders H1)
            if re.match(r"^#\s+", stripped):
                line = "#" + line
            out_lines.append(line)
            continue

        if skip_section:
            continue

        # Drop standalone horizontal rules (reader uses crisp heading spacing)
        if re.fullmatch(r"[-*_]{3,}", stripped):
            continue

        # Drop unchecked personal study task checkboxes
        if re.match(r"^[-*]\s+\[\s\]\s+", stripped):
            continue

        # Drop internal archive/vault bookkeeping bullets
        if re.match(
            r"^[-*]\s+\*\*(?:Archived Assets|Portfolio Vault|Local Path|Private CV)\s*:?\*\*",
            stripped,
            re.IGNORECASE,
        ):
            continue

        # Collect inline hashtags not at start of heading
        if not stripped.startswith("#"):
            found = re.findall(r"(?:^|\s)#([A-Za-z][A-Za-z0-9_-]{1,30})\b", line)
            for t in found:
                tl = t.lower()
                if (
                    tl not in ("publish", "engineering-note", "private", "draft")
                    and tl not in tags
                ):
                    tags.append(tl)
            line = PUBLISH_TAG_RE.sub("", line).rstrip()
            if stripped and re.fullmatch(r"(?:#[A-Za-z][A-Za-z0-9_-]*\s*)+", stripped):
                continue

        # Convert angle-bracket bare URLs <https://...> into clean markdown links
        line = re.sub(r"<(https?://[^>]+)>", r"[\1](\1)", line)

        out_lines.append(line)

    cleaned = re.sub(r"\n{3,}", "\n\n", "\n".join(out_lines)).strip()
    return cleaned, tags


def infer_category(title: str, body: str, tags: list[str]) -> str:
    blob = f"{title} {' '.join(tags)} {body[:600]}".lower()
    if any(k in blob for k in ("cyber", "security", "mccumber", "cia triad", "firewall", "zero-trust", "opsec", "owasp", "cip")):
        return "Cybersecurity"
    if any(k in blob for k in ("daraja", "m-pesa", "mpesa", "fintech", "ledger", "payment", "postgres", "sql")):
        return "FinTech & Backend"
    if any(k in blob for k in ("docker", "linux", "cloud", "netmiko", "vlan", "network", "infra", "gcp", "aws")):
        return "Cloud & Infra"
    if any(k in blob for k in ("mcp", "llm", "agent", "ai", "model")):
        return "AI Security"
    return "Backend & Systems"


def infer_summary(body: str, fallback_title: str) -> str:
    # Prefer an opening blockquote summary if present (e.g. "> Core goal: ...")
    for line in body.splitlines()[:6]:
        s = line.strip()
        if s.startswith("> "):
            quote = re.sub(r"^>\s*(?:Core goal:\s*)?", "", s, flags=re.IGNORECASE).strip()
            quote = re.sub(r"[`*_]", "", quote)
            if len(quote) >= 24:
                return quote[:195].rstrip() + ("..." if len(quote) > 195 else "")

    for line in body.splitlines():
        s = line.strip()
        if not s or s.startswith(("#", ">", "```", "-", "*")) or re.match(r"^\d+\.\s+", s):
            continue
        plain = re.sub(r"[`*_]", "", s)
        plain = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", plain)
        if len(plain) >= 24:
            return plain[:195].rstrip() + ("..." if len(plain) > 195 else "")
    return f"Engineering study notes and key takeaways on {fallback_title}."


def format_obsidian_note_as_blog(
    src_path: Path,
    category_override: str | None = None,
    tags_override: list[str] | None = None,
    publish_flag: bool = True,
) -> tuple[str, dict[str, object], str, str]:
    """Transform any Obsidian .md note into clean blog frontmatter + markdown."""
    raw = src_path.read_text(encoding="utf-8")
    data, body = parse_frontmatter(raw)

    # Check if body begins with an H1 heading we can use as title
    h1_title = None
    body_lines = body.splitlines()
    if body_lines and re.match(r"^#\s+", body_lines[0].strip()):
        h1_title = re.sub(r"^#\s+", "", body_lines[0].strip()).strip()
        body = "\n".join(body_lines[1:]).strip()

    cleaned_body, inline_tags = clean_obsidian_markdown(body)

    default_title = re.sub(r"\.+", " ", src_path.stem).replace("_", " ").strip()
    title = str(data.get("title") or h1_title or default_title).strip()
    mtime_date = dt.date.fromtimestamp(src_path.stat().st_mtime).isoformat()
    date = str(
        data.get("date")
        or data.get("updated")
        or data.get("completed")
        or data.get("started")
        or mtime_date
    ).strip()

    # Folder name under Learning/<Category>/ gives a crisp category default
    folder_category = ""
    try:
        rel_learning = src_path.relative_to(OBSIDIAN_LEARNING_DIR)
        if len(rel_learning.parts) >= 2:
            folder_category = rel_learning.parts[0]
    except ValueError:
        pass

    existing_tags = data.get("tags") if isinstance(data.get("tags"), list) else []
    merged_tags: list[str] = []
    for t in (tags_override or []) + [str(x).lower() for x in existing_tags] + inline_tags:
        clean_t = re.sub(r"[^a-z0-9-]", "", t.lower())
        if clean_t and clean_t not in ("publish", "engineering-note", "private", "draft") and clean_t not in merged_tags:
            merged_tags.append(clean_t)
    if not merged_tags:
        merged_tags = ["learning", "engineering"]

    category = (
        category_override
        or (str(data.get("category")).strip() if data.get("category") else "")
        or folder_category
        or infer_category(title, cleaned_body, merged_tags)
    )
    summary = (
        str(data.get("summary")).strip()
        if data.get("summary")
        else infer_summary(cleaned_body, title)
    )
    hook = (
        str(data.get("linkedinHook")).strip()
        if data.get("linkedinHook")
        else summary
    )

    in_public_dir = False
    try:
        src_path.relative_to(OBSIDIAN_PUBLIC_DIR)
        in_public_dir = True
    except ValueError:
        pass

    slug_source = (
        str(data["slug"])
        if data.get("slug")
        else (src_path.stem if in_public_dir else title)
    )
    slug = slugify(slug_source)
    tags_yaml = ", ".join(f'"{t}"' for t in merged_tags[:6])
    safe_title = title.replace('"', "'")
    safe_summary = summary.replace('"', "'")
    safe_hook = hook.replace('"', "'")

    rendered = (
        f"---\n"
        f'title: "{safe_title}"\n'
        f'date: "{date}"\n'
        f'category: "{category}"\n'
        f"tags: [{tags_yaml}]\n"
        f'summary: "{safe_summary}"\n'
        f"published: {'true' if publish_flag else 'false'}\n"
        f'linkedinHook: "{safe_hook}"\n'
        f"---\n\n"
        f"{cleaned_body}\n"
    )
    meta: dict[str, object] = {
        "title": safe_title,
        "date": date,
        "category": category,
        "tags": merged_tags[:6],
        "summary": safe_summary,
        "published": publish_flag,
        "linkedinHook": safe_hook,
    }
    return slug, meta, cleaned_body, rendered


def load_custom_blocklist() -> list[str]:
    if not BLOCKLIST_PATH.exists():
        return []
    terms: list[str] = []
    for line in BLOCKLIST_PATH.read_text(encoding="utf-8").splitlines():
        cleaned = line.strip()
        if cleaned and not cleaned.startswith("#"):
            terms.append(cleaned)
    return terms


def opsec_scan(raw: str, filename: str) -> list[str]:
    findings: list[str] = []
    for label, pattern in OPSEC_PATTERNS:
        for match in pattern.finditer(raw):
            snippet = match.group(0)
            if label == "Email address" and snippet.lower().endswith(
                ("@example.com", "@company.com")
            ):
                continue
            findings.append(f"{filename}: {label} detected -> {snippet!r}")
    lower_raw = raw.lower()
    for term in load_custom_blocklist():
        if term.lower() in lower_raw:
            findings.append(
                f"{filename}: Blocked confidential term detected -> {term!r}"
            )
    return findings


def copy_to_clipboard(text: str) -> bool:
    for cmd in (["wl-copy"], ["xclip", "-selection", "clipboard"]):
        if shutil.which(cmd[0]):
            try:
                subprocess.run(cmd, input=text, text=True, check=True)
                return True
            except subprocess.SubprocessError:
                continue
    return False


def build_linkedin_draft(
    slug: str, data: dict[str, object], body: str, site_url: str
) -> str:
    title = str(data.get("title") or slug.replace("-", " ").title())
    summary = str(data.get("summary") or "")
    hook = str(data.get("linkedinHook") or summary or title)
    tags = data.get("tags") if isinstance(data.get("tags"), list) else []
    hashtags = (
        " ".join(
            f"#{re.sub(r'[^a-zA-Z0-9]', '', str(t))}"
            for t in tags[:3]
            if str(t).strip()
        )
        or "#SoftwareEngineering #Cybersecurity"
    )

    bullets: list[str] = []
    for line in body.splitlines():
        stripped = line.strip()
        m = re.match(r"^(?:[-*]|\d+\.)\s+(.*)$", stripped)
        if m:
            clean = re.sub(r"[`*]", "", m.group(1)).strip()
            if clean:
                bullets.append(f"→ {clean}")
        if len(bullets) >= 3:
            break

    url = f"{site_url}/notes/{slug}"
    parts = [hook, ""]
    if bullets:
        parts.append("What actually works in practice:")
        parts.extend(bullets)
        parts.append("")
    elif summary:
        parts.append(summary)
        parts.append("")
    parts.extend(
        [
            "How are you handling this in your own stack?",
            "",
            hashtags,
            "",
            f"[FIRST COMMENT — keep links out of the main post for reach]\nFull write-up + code snippet: {url}",
        ]
    )
    return "\n".join(parts)


def build_instagram_draft(
    slug: str, data: dict[str, object], body: str, site_url: str
) -> str:
    title = str(data.get("title") or slug.replace("-", " ").title())
    summary = str(data.get("summary") or "")
    hook = str(data.get("linkedinHook") or summary or title)
    tags = data.get("tags") if isinstance(data.get("tags"), list) else []
    hashtags = (
        " ".join(
            f"#{re.sub(r'[^a-zA-Z0-9]', '', str(t))}"
            for t in tags[:5]
            if str(t).strip()
        )
        or "#SoftwareEngineering #Cybersecurity #BackendDev"
    )
    bullets: list[str] = []
    for line in body.splitlines():
        stripped = line.strip()
        m = re.match(r"^(?:[-*]|\d+\.)\s+(.*)$", stripped)
        if m:
            clean = re.sub(r"[`*]", "", m.group(1)).strip()
            if clean:
                bullets.append(clean)
        if len(bullets) >= 4:
            break

    slides = [
        f"Slide 1 (Hook — 0.25s test): {hook}",
        f"Slide 2 (The Trap): {summary[:140]}",
    ]
    for idx, b in enumerate(bullets, start=3):
        slides.append(f"Slide {idx}: {b[:140]}")
    slides.append(f"Final Slide (CTA): Save this for your next code review · Full note via link in bio ({site_url}/notes/{slug})")

    return "\n".join(
        [
            f"=== INSTAGRAM CAROUSEL BLUEPRINT: {title} ===",
            *slides,
            "",
            "--- CAPTION ---",
            hook,
            "",
            summary,
            "",
            "Save this post for your next build, or send it to a teammate who ships production code.",
            "",
            hashtags,
        ]
    )


def rebuild_feed(site_url: str) -> list[dict[str, object]]:
    CONTENT_NOTES_DIR.mkdir(parents=True, exist_ok=True)
    items: list[dict[str, object]] = []
    for md_file in sorted(CONTENT_NOTES_DIR.glob("*.md")):
        if md_file.name.startswith("_"):
            continue
        raw = md_file.read_text(encoding="utf-8")
        data, body = parse_frontmatter(raw)
        if data.get("published") is False:
            continue
        slug = md_file.stem
        items.append(
            {
                "slug": slug,
                "title": str(data.get("title") or slug),
                "date": str(data.get("date") or "2026-12-01"),
                "category": str(data.get("category") or "Engineering"),
                "tags": data.get("tags") if isinstance(data.get("tags"), list) else [],
                "summary": str(data.get("summary") or body[:160]),
                "url": f"{site_url}/notes/{slug}",
            }
        )
    items.sort(key=lambda x: str(x["date"]), reverse=True)
    FEED_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)
    FEED_JSON_PATH.write_text(
        json.dumps(
            {
                "updatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
                "notes": items,
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    return items


def iter_vault_markdown_files() -> list[Path]:
    if not OBSIDIAN_VAULT_DIR.exists():
        return []
    files: list[Path] = []
    for p in OBSIDIAN_VAULT_DIR.rglob("*.md"):
        rel_parts = p.relative_to(OBSIDIAN_VAULT_DIR).parts
        if any(part.startswith(".") or part.startswith("_") for part in rel_parts):
            continue
        if p.name.lower() == "readme.md":
            continue
        files.append(p)
    return sorted(files, key=lambda x: x.stat().st_mtime, reverse=True)


def is_note_marked_for_publish(path: Path) -> bool:
    raw = path.read_text(encoding="utf-8", errors="ignore")
    data, body = parse_frontmatter(raw)
    if data.get("published") is True or data.get("publish") is True:
        return True
    if PUBLISH_TAG_RE.search(body):
        return True
    return False


def git_commit_and_push_notes(synced_slugs: list[str], extra_paths: list[str] | None = None) -> int:
    paths = ["content/notes", "public/notes-feed.json"] + (extra_paths or [])
    try:
        subprocess.run(
            ["git", "-C", str(PORTFOLIO_DIR), "add", *paths],
            check=True,
        )
        diff_check = subprocess.run(
            ["git", "-C", str(PORTFOLIO_DIR), "diff", "--cached", "--quiet"],
        )
        if diff_check.returncode == 0:
            print("No new note changes to commit.")
            return 0
        msg = (
            f"docs(notes): publish {', '.join(synced_slugs[:2])}"
            if synced_slugs
            else "docs(notes): refresh engineering notes feed"
        )
        subprocess.run(
            ["git", "-C", str(PORTFOLIO_DIR), "commit", "-m", msg],
            check=True,
        )
        # Push using gh credential helper over HTTPS so SSH passphrase never blocks automation
        subprocess.run(
            [
                "git",
                "-C",
                str(PORTFOLIO_DIR),
                "-c",
                "credential.helper=!gh auth git-credential",
                "push",
                "https://github.com/Walshwade-dev/wade-portfolio.git",
                "master",
            ],
            check=True,
        )
        print("Committed and pushed to GitHub (Vercel auto-deploy triggered).")
        return 0
    except subprocess.CalledProcessError as exc:
        print(f"Git commit/push failed: {exc}", file=sys.stderr)
        return 1


def cmd_obsidian(_args: argparse.Namespace) -> int:
    files = iter_vault_markdown_files()
    if not files:
        print(f"No Markdown notes found in {OBSIDIAN_VAULT_DIR}")
        return 0

    print(f"Obsidian Vault Notes ({OBSIDIAN_VAULT_DIR}):\n")
    for idx, p in enumerate(files, 1):
        rel = p.relative_to(OBSIDIAN_VAULT_DIR)
        mtime = dt.date.fromtimestamp(p.stat().st_mtime).isoformat()
        marked = is_note_marked_for_publish(p)
        size_kb = max(1, p.stat().st_size // 1024)
        flag = "[PUBLISH]" if marked else "[private]"
        print(f"  {idx:2d}. {flag:9s} {mtime}  ({size_kb:3d} KB)  {rel}")

    print("\nHow to publish any Obsidian note to Engineering Notes:")
    print('  Option A: Add `#publish` anywhere in the note in Obsidian, then run `wade-learn sync --copy --push`')
    print('  Option B: Import directly: `wade-learn import "Introduction To CyberSecurity" --publish --push`')
    return 0


def cmd_import(args: argparse.Namespace) -> int:
    files = iter_vault_markdown_files()
    query = args.note.strip().lower()
    matches: list[Path] = []

    direct = Path(args.note).expanduser()
    if direct.exists() and direct.is_file():
        matches = [direct]
    else:
        for p in files:
            rel = str(p.relative_to(OBSIDIAN_VAULT_DIR)).lower()
            if query == rel or query in rel or query in p.stem.lower():
                matches.append(p)

    if not matches:
        print(f"No Obsidian note matching {args.note!r}. Run `wade-learn obsidian` to list notes.", file=sys.stderr)
        return 1
    if len(matches) > 1:
        print(f"Multiple notes matched {args.note!r}. Please be more specific:")
        for m in matches:
            print(f"  - {m.relative_to(OBSIDIAN_VAULT_DIR)}")
        return 1

    src = matches[0]
    tags_override = (
        [t.strip() for t in args.tags.split(",") if t.strip()]
        if args.tags
        else None
    )
    slug, meta, body, rendered = format_obsidian_note_as_blog(
        src,
        category_override=args.category or None,
        tags_override=tags_override,
        publish_flag=args.publish,
    )

    errors = opsec_scan(rendered, src.name)
    if errors:
        print("OPSEC GUARD BLOCKED IMPORT! Review and sanitize these findings first:\n", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 2

    OBSIDIAN_PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    public_copy = OBSIDIAN_PUBLIC_DIR / f"{slug}.md"
    public_copy.write_text(rendered, encoding="utf-8")
    print(f"Saved sanitized Engineering Note copy to Obsidian:\n  {public_copy}")

    if args.publish:
        CONTENT_NOTES_DIR.mkdir(parents=True, exist_ok=True)
        dest = CONTENT_NOTES_DIR / f"{slug}.md"
        dest.write_text(rendered, encoding="utf-8")
        feed = rebuild_feed(args.site_url.rstrip("/"))
        LINKEDIN_DRAFTS_DIR.mkdir(parents=True, exist_ok=True)
        draft = build_linkedin_draft(slug, meta, body, args.site_url.rstrip("/"))
        (LINKEDIN_DRAFTS_DIR / f"{slug}.txt").write_text(draft + "\n", encoding="utf-8")
        print(f"Published to portfolio: {dest} (Total live notes: {len(feed)})")
        if args.copy and copy_to_clipboard(draft):
            print("Copied LinkedIn post draft to clipboard.")
        if args.push:
            return git_commit_and_push_notes([slug])
    else:
        print("\nDraft is ready in Obsidian Public Learning/. Review it, set `published: true`, and run `wade-learn sync --copy --push`.")

    return 0


def cmd_new(args: argparse.Namespace) -> int:
    OBSIDIAN_PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    today = dt.date.today().isoformat()
    slug = slugify(args.title)
    target = OBSIDIAN_PUBLIC_DIR / f"{slug}.md"
    if target.exists():
        print(f"Note already exists: {target}")
        return 1

    tags = [t.strip().lower() for t in args.tags.split(",") if t.strip()]
    tags_yaml = ", ".join(f'"{t}"' for t in tags)
    published_str = "true" if args.publish else "false"

    template = f"""---
title: "{args.title}"
date: "{today}"
category: "{args.category}"
tags: [{tags_yaml}]
summary: "One-sentence summary of the engineering problem and pattern learned."
published: {published_str}
linkedinHook: "Punchy 1-2 line LinkedIn opening hook summarizing the key insight."
---

## Context / Problem

Describe the technical problem or concept you explored today (keep org/client details anonymized).

## Pattern & Takeaways

1. **First insight** — What worked and why.
2. **Trade-off** — What to watch out for in production.
3. **Verification** — How to test or measure it.

```python
# Add a clean, anonymized code snippet or command
```

## Key Takeaway

> Summarize the durable engineering principle in one sentence.
"""
    target.write_text(template, encoding="utf-8")
    print(f"Created draft in Obsidian:\n  {target}")
    print("\nNext steps:")
    print("  1. Edit the note in Obsidian")
    print("  2. Set `published: true` in frontmatter (or add `#publish`)")
    print("  3. Run `wade-learn sync --copy --push`")
    return 0


def cmd_sync(args: argparse.Namespace) -> int:
    OBSIDIAN_PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    CONTENT_NOTES_DIR.mkdir(parents=True, exist_ok=True)
    LINKEDIN_DRAFTS_DIR.mkdir(parents=True, exist_ok=True)

    # Discover all notes marked `published: true`, `publish: true`, or `#publish` anywhere in Obsidian Vault
    candidates = [p for p in iter_vault_markdown_files() if is_note_marked_for_publish(p)]

    prepared: list[tuple[str, dict[str, object], str, str]] = []
    opsec_errors: list[str] = []
    seen_slugs: set[str] = set()

    for path in candidates:
        slug, meta, body, rendered = format_obsidian_note_as_blog(path, publish_flag=True)
        if slug in seen_slugs:
            continue
        errors = opsec_scan(rendered, str(path.relative_to(OBSIDIAN_VAULT_DIR)))
        if errors:
            opsec_errors.extend(errors)
            continue
        if not args.skip_quality_gate:
            from refine_note import audit_note

            audit = audit_note(rendered, f"{slug}.md")
            if audit["critical"]:
                opsec_errors.extend(
                    [f"{slug}.md: QUALITY GATE -> {msg}" for msg in audit["critical"]]
                )
                continue
        seen_slugs.add(slug)
        prepared.append((slug, meta, body, rendered))

    if opsec_errors:
        print("OPSEC GUARD BLOCKED SYNC! Fix these findings before publishing:\n", file=sys.stderr)
        for err in opsec_errors:
            print(f"  - {err}", file=sys.stderr)
        return 2

    synced_slugs: list[str] = []
    newest_draft: tuple[str, str] | None = None

    for slug, meta, body, rendered in prepared:
        dest = CONTENT_NOTES_DIR / f"{slug}.md"
        dest.write_text(rendered, encoding="utf-8")
        synced_slugs.append(slug)

        draft = build_linkedin_draft(slug, meta, body, args.site_url.rstrip("/"))
        (LINKEDIN_DRAFTS_DIR / f"{slug}.txt").write_text(draft + "\n", encoding="utf-8")
        if newest_draft is None:
            newest_draft = (slug, draft)

    feed_items = rebuild_feed(args.site_url.rstrip("/"))
    print(f"Synced {len(synced_slugs)} published Obsidian note(s). Total live notes: {len(feed_items)}.")
    print(f"Updated feed: {FEED_JSON_PATH}")

    if newest_draft:
        slug, draft = newest_draft
        print(f"\n--- LinkedIn Draft ({slug}) ---\n{draft}\n-------------------------------")
        if args.copy:
            if copy_to_clipboard(draft):
                print("Copied LinkedIn draft to clipboard.")
            else:
                print("Clipboard tool (wl-copy/xclip) unavailable; draft saved in _linkedin_drafts/.")

    if args.push:
        rc = git_commit_and_push_notes(synced_slugs)
        if rc != 0:
            return rc

    return 0


def cmd_badge(args: argparse.Namespace) -> int:
    src = Path(args.file).expanduser()
    if not src.exists():
        print(f"File not found: {src}", file=sys.stderr)
        return 1
    if not shutil.which("magick"):
        print("ImageMagick (`magick`) is required to compress badges.", file=sys.stderr)
        return 1

    BADGES_PRIVATE_DIR.mkdir(parents=True, exist_ok=True)
    BADGES_PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    target_id = slugify(args.achievement_id)
    private_dest = BADGES_PRIVATE_DIR / f"{target_id}.webp"
    preview_dest = BADGES_PREVIEW_DIR / f"{target_id}.webp"

    if src.suffix.lower() == ".pdf":
        if not shutil.which("pdftoppm"):
            print("`pdftoppm` is required to convert PDF certificates.", file=sys.stderr)
            return 1
        with tempfile.TemporaryDirectory() as td:
            prefix = Path(td) / "page"
            subprocess.run(
                ["pdftoppm", "-png", "-r", "140", "-f", "1", "-l", "1", str(src), str(prefix)],
                check=True,
            )
            png = prefix.parent / "page-1.png"
            subprocess.run(
                ["magick", str(png), "-strip", "-resize", "1400x1400>", "-quality", "84", str(private_dest)],
                check=True,
            )
    else:
        subprocess.run(
            ["magick", str(src), "-strip", "-resize", "1400x1400>", "-quality", "84", str(private_dest)],
            check=True,
        )

    # Generate stripped, downscaled, blurred preview for public miniature display (PII/IDs unrecoverable)
    subprocess.run(
        [
            "magick",
            str(private_dest),
            "-strip",
            "-resize",
            "180x130>",
            "-blur",
            "0x2.8",
            "-quality",
            "72",
            str(preview_dest),
        ],
        check=True,
    )

    rel_url = f"/badges/previews/{preview_dest.name}"
    items = json.loads(ACHIEVEMENTS_JSON.read_text(encoding="utf-8"))
    matched = False
    for item in items:
        if item.get("id") == args.achievement_id:
            item["badgeImage"] = rel_url
            matched = True
            break
    if matched:
        ACHIEVEMENTS_JSON.write_text(json.dumps(items, indent=2) + "\n", encoding="utf-8")
        print(
            f"Saved full-res certificate to private vault ({private_dest.stat().st_size // 1024} KB) "
            f"and attached redacted preview {rel_url} ({preview_dest.stat().st_size} B) to `{args.achievement_id}`."
        )
    else:
        print(f"Saved full-res certificate to {private_dest} and redacted preview to {preview_dest}.")
        print(f"Note: achievement id `{args.achievement_id}` not found in achievements.json; add \"badgeImage\": \"{rel_url}\" and a `resourceId` in src/lib/accessResources.ts.")
    return 0


def cmd_linkedin(args: argparse.Namespace) -> int:
    md_files = sorted(CONTENT_NOTES_DIR.glob("*.md"))
    if not md_files:
        print("No published notes found in content/notes/.")
        return 1

    target: Path | None = None
    if args.slug:
        cand = CONTENT_NOTES_DIR / f"{args.slug}.md"
        if cand.exists():
            target = cand
        else:
            print(f"Note not found: {cand}")
            return 1
    else:
        best_date = ""
        for p in md_files:
            data, _ = parse_frontmatter(p.read_text(encoding="utf-8"))
            d = str(data.get("date") or "")
            if d >= best_date:
                best_date = d
                target = p

    assert target is not None
    raw = target.read_text(encoding="utf-8")
    data, body = parse_frontmatter(raw)
    draft = build_linkedin_draft(target.stem, data, body, args.site_url.rstrip("/"))
    print(draft)
    if args.copy and copy_to_clipboard(draft):
        print("\n[Copied to clipboard]")
    return 0


def cmd_readme(args: argparse.Namespace) -> int:
    items = rebuild_feed(args.site_url.rstrip("/"))[:5]
    lines = ["<!-- LEARNING-LOG:START -->"]
    for item in items:
        lines.append(f"- `{item['date']}` · [{item['title']}]({item['url']}) — *{item['category']}*")
    lines.append("<!-- LEARNING-LOG:END -->")
    output = "\n".join(lines)
    print(output)
    if args.copy and copy_to_clipboard(output):
        print("\n[Copied README block to clipboard]")
    return 0


def load_tracker() -> dict[str, object]:
    now = dt.date.today()
    iso_year, iso_week, _ = now.isocalendar()
    week_key = f"{iso_year}-W{iso_week:02d}"
    default_data: dict[str, object] = {
        "weekly": {
            "weekKey": week_key,
            "notesTarget": 3,
            "linkedinTarget": 2,
            "applicationsTarget": 5,
            "linkedinPostsCount": 0,
        },
        "skills": [],
        "applications": [],
    }
    if not TRACKER_PATH.exists():
        return default_data
    try:
        parsed = json.loads(TRACKER_PATH.read_text(encoding="utf-8"))
        weekly = parsed.get("weekly") or default_data["weekly"]
        if weekly.get("weekKey") != week_key:
            weekly["weekKey"] = week_key
            weekly["linkedinPostsCount"] = 0
        parsed["weekly"] = weekly
        return parsed
    except (json.JSONDecodeError, OSError):
        return default_data


def cmd_apply(args: argparse.Namespace) -> int:
    data = load_tracker()
    now_iso = dt.datetime.now(dt.timezone.utc).isoformat()
    cv_track = "cv-ict" if args.cv == "ict" else "cv-swe"
    entry: dict[str, object] = {
        "id": str(uuid.uuid4()),
        "company": args.company.strip(),
        "role": args.role.strip(),
        "cvTrack": cv_track,
        "status": args.status,
        "createdAt": now_iso,
        "updatedAt": now_iso,
    }
    if args.followup:
        entry["followUpDate"] = args.followup
    if args.notes:
        entry["notes"] = args.notes

    apps = data.setdefault("applications", [])
    assert isinstance(apps, list)
    apps.insert(0, entry)

    TRACKER_PATH.parent.mkdir(parents=True, exist_ok=True)
    TRACKER_PATH.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"Logged application: {args.company} — {args.role} ({cv_track}, {args.status})")
    return 0


def cmd_status(_args: argparse.Namespace) -> int:
    today = dt.date.today()
    week_start = (today - dt.timedelta(days=today.weekday())).isoformat()
    tracker = load_tracker()
    weekly = tracker["weekly"]
    assert isinstance(weekly, dict)

    total_live = 0
    notes_this_week = 0
    for md_file in sorted(CONTENT_NOTES_DIR.glob("*.md")):
        if md_file.name.startswith("_"):
            continue
        data, _ = parse_frontmatter(md_file.read_text(encoding="utf-8"))
        if data.get("published") is False:
            continue
        total_live += 1
        if str(data.get("date") or "") >= week_start:
            notes_this_week += 1

    apps = tracker.get("applications", [])
    assert isinstance(apps, list)
    apps_this_week = sum(
        1
        for a in apps
        if a.get("status") != "saved" and str(a.get("createdAt", ""))[:10] >= week_start
    )

    marked = sum(1 for p in iter_vault_markdown_files() if is_note_marked_for_publish(p))

    print(f"Weekly Growth Scorecard ({weekly['weekKey']} · since {week_start})")
    print(f"  Learning Notes : {notes_this_week} / {weekly['notesTarget']}  (Total live: {total_live}, Obsidian #publish notes: {marked})")
    print(f"  LinkedIn Posts : {weekly['linkedinPostsCount']} / {weekly['linkedinTarget']}")
    print(f"  Job Apps Sent  : {apps_this_week} / {weekly['applicationsTarget']}  (Total tracked: {len(apps)})")
    return 0


def cmd_refine(args: argparse.Namespace) -> int:
    script = PORTFOLIO_DIR / "scripts" / "refine_note.py"
    cmd = [sys.executable, str(script)]
    if args.audit_all:
        cmd.append("--audit-all")
    else:
        cmd.append(args.note)
    if args.write:
        cmd.append("--write")
    if args.audit_only:
        cmd.append("--audit-only")
    return subprocess.run(cmd).returncode


def cmd_social(args: argparse.Namespace) -> int:
    md_files = [
        p
        for p in sorted(CONTENT_NOTES_DIR.glob("*.md"))
        if parse_frontmatter(p.read_text(encoding="utf-8"))[0].get("published") is not False
    ]
    if not md_files:
        print("No published notes found in content/notes/.")
        return 1

    target: Path | None = None
    if args.slug:
        cand = CONTENT_NOTES_DIR / f"{args.slug}.md"
        if cand.exists():
            target = cand
        else:
            print(f"Note not found: {cand}")
            return 1
    else:
        best_date = ""
        for p in md_files:
            data, _ = parse_frontmatter(p.read_text(encoding="utf-8"))
            d = str(data.get("date") or "")
            if d >= best_date:
                best_date = d
                target = p

    assert target is not None
    data, body = parse_frontmatter(target.read_text(encoding="utf-8"))
    site_url = args.site_url.rstrip("/")
    outputs: list[str] = []
    if args.platform in ("linkedin", "both"):
        outputs.append(build_linkedin_draft(target.stem, data, body, site_url))
    if args.platform in ("instagram", "both"):
        outputs.append(build_instagram_draft(target.stem, data, body, site_url))
    text = "\n\n".join(outputs)
    print(text)
    if args.copy and copy_to_clipboard(text):
        print("\n[Copied to clipboard]")
    return 0


def cmd_today(args: argparse.Namespace) -> int:
    script = PORTFOLIO_DIR / "scripts" / "daily_timetable.py"
    cmd = [sys.executable, str(script)]
    if args.watch:
        cmd.append("--watch")
    elif args.week:
        cmd.append("--week")
    elif args.notify:
        cmd.extend(["--notify", "--slot", args.slot])
    elif args.dry_run:
        cmd.extend(["--dry-run", "--slot", args.slot])
    else:
        cmd.append("--today")
    return subprocess.run(cmd).returncode


def is_note_auto_publishable(path: Path) -> bool:
    """Strict opt-in: ONLY publish notes explicitly marked #publish, #engineering-note, or published: true."""
    if path.name.lower() in AUTOPUBLISH_SKIP_NAMES:
        return False
    raw = path.read_text(encoding="utf-8", errors="ignore")
    data, body = parse_frontmatter(raw)
    if data.get("published") is False or data.get("publish") is False:
        return False
    if PRIVATE_TAG_RE.search(body):
        return False

    return bool(
        data.get("published") is True
        or data.get("publish") is True
        or PUBLISH_TAG_RE.search(body)
    )


def send_desktop_notification(title: str, body: str) -> None:
    if shutil.which("notify-send"):
        try:
            subprocess.run(["notify-send", "-a", "wade-learn", title, body], check=False)
        except OSError:
            pass


def cmd_autopublish(args: argparse.Namespace) -> int:
    """Automatic refiner & publisher for Obsidian Learning/ + #publish notes (safe for systemd timer)."""
    import hashlib
    import time

    OBSIDIAN_PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    CONTENT_NOTES_DIR.mkdir(parents=True, exist_ok=True)
    LINKEDIN_DRAFTS_DIR.mkdir(parents=True, exist_ok=True)
    AUTOPUBLISH_STATE_PATH.parent.mkdir(parents=True, exist_ok=True)

    state: dict[str, str] = {}
    if AUTOPUBLISH_STATE_PATH.exists():
        try:
            loaded = json.loads(AUTOPUBLISH_STATE_PATH.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                state = {str(k): str(v) for k, v in loaded.items()}
        except (json.JSONDecodeError, OSError):
            state = {}

    now_ts = time.time()
    min_age = 0 if args.now else args.min_age

    changed_slugs: list[str] = []
    blocked_notes: list[str] = []
    skipped_fresh = 0

    for path in iter_vault_markdown_files():
        if not is_note_auto_publishable(path):
            continue

        rel_key = str(path.relative_to(OBSIDIAN_VAULT_DIR))
        raw_bytes = path.read_bytes()
        digest = hashlib.sha256(raw_bytes).hexdigest()

        if not args.force and state.get(rel_key) == digest:
            continue

        # Debounce: wait until user stops typing in Obsidian
        age = now_ts - path.stat().st_mtime
        if age < min_age:
            skipped_fresh += 1
            continue

        slug, meta, body, rendered = format_obsidian_note_as_blog(path, publish_flag=True)
        if len(body.strip()) < 220:
            # Too short / still a stub
            continue

        errors = opsec_scan(rendered, rel_key)
        if errors:
            blocked_notes.extend(errors)
            continue
        if not args.skip_quality_gate:
            from refine_note import audit_note

            audit = audit_note(rendered, f"{slug}.md")
            if audit["critical"]:
                blocked_notes.extend(
                    [f"{rel_key}: QUALITY GATE -> {msg}" for msg in audit["critical"]]
                )
                continue

        dest = CONTENT_NOTES_DIR / f"{slug}.md"
        prev_content = dest.read_text(encoding="utf-8") if dest.exists() else ""
        if prev_content != rendered:
            dest.write_text(rendered, encoding="utf-8")
            draft = build_linkedin_draft(slug, meta, body, args.site_url.rstrip("/"))
            (LINKEDIN_DRAFTS_DIR / f"{slug}.txt").write_text(draft + "\n", encoding="utf-8")
            changed_slugs.append(slug)

        state[rel_key] = digest

    AUTOPUBLISH_STATE_PATH.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")

    if blocked_notes:
        print("OPSEC Guard skipped sensitive note(s):", file=sys.stderr)
        for err in blocked_notes:
            print(f"  - {err}", file=sys.stderr)
        if args.notify:
            send_desktop_notification(
                "wade-learn OPSEC Guard",
                f"Skipped {len(blocked_notes)} finding(s). Check terminal or sanitize note.",
            )

    if not changed_slugs:
        if skipped_fresh:
            print(f"Waiting for {skipped_fresh} recently edited note(s) to settle (debounce {min_age}s).")
        else:
            print("All eligible Obsidian learning notes are already up to date.")
        return 0

    feed = rebuild_feed(args.site_url.rstrip("/"))
    print(f"Refined & staged {len(changed_slugs)} note(s): {', '.join(changed_slugs)} (Total live: {len(feed)})")

    if args.push:
        rc = git_commit_and_push_notes(changed_slugs)
        if rc != 0:
            return rc

    if args.notify:
        send_desktop_notification(
            "Engineering Notes Updated",
            f"Published {', '.join(changed_slugs[:2])} to portfolio & drafted LinkedIn post.",
        )

    return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        prog="wade-learn",
        description="Obsidian -> OPSEC guard -> Engineering Notes, Badges & Growth CLI.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_obs = sub.add_parser("obsidian", help="List all notes in your Obsidian Vault and their publish state")
    p_obs.set_defaults(func=cmd_obsidian)

    p_imp = sub.add_parser("import", help="Import any Obsidian Vault note into Engineering Notes")
    p_imp.add_argument("note", help="Obsidian note filename, partial title, or path")
    p_imp.add_argument("--category", default="", help="Override inferred category")
    p_imp.add_argument("--tags", default="", help="Comma-separated extra tags")
    p_imp.add_argument("--publish", action="store_true", help="Publish directly to portfolio content/notes/")
    p_imp.add_argument("--push", action="store_true", help="Commit & push to GitHub (requires --publish)")
    p_imp.add_argument("--copy", action="store_true", help="Copy LinkedIn post draft to clipboard")
    p_imp.add_argument("--site-url", default=DEFAULT_SITE_URL, help="Live portfolio base URL")
    p_imp.set_defaults(func=cmd_import)

    p_new = sub.add_parser("new", help="Create a new Markdown note draft in Obsidian Public Learning/")
    p_new.add_argument("title", help="Note title")
    p_new.add_argument("--category", default="Backend & Systems", help="Category label")
    p_new.add_argument("--tags", default="engineering,systems", help="Comma-separated tags")
    p_new.add_argument("--publish", action="store_true", help="Mark published: true immediately")
    p_new.set_defaults(func=cmd_new)

    p_sync = sub.add_parser("sync", help="OPSEC-scan and sync all #publish / published:true Obsidian notes")
    p_sync.add_argument("--push", action="store_true", help="Git commit & push synced notes")
    p_sync.add_argument("--copy", action="store_true", help="Copy newest LinkedIn post draft to clipboard")
    p_sync.add_argument("--site-url", default=DEFAULT_SITE_URL, help="Live portfolio base URL")
    p_sync.add_argument("--skip-quality-gate", action="store_true", help="Bypass publish quality checks")
    p_sync.set_defaults(func=cmd_sync)

    p_auto = sub.add_parser(
        "autopublish",
        help="Automatically refine and publish new/updated Obsidian Learning/ notes (used by systemd timer)",
    )
    p_auto.add_argument("--push", action="store_true", help="Commit & push refined notes to GitHub (triggers Vercel deploy)")
    p_auto.add_argument("--now", action="store_true", help="Skip the 2-minute typing debounce")
    p_auto.add_argument("--force", action="store_true", help="Re-process even if unchanged")
    p_auto.add_argument("--min-age", type=int, default=120, help="Seconds since last edit before publishing (default 120)")
    p_auto.add_argument("--notify", action="store_true", help="Send desktop notification on publish or OPSEC block")
    p_auto.add_argument("--site-url", default=DEFAULT_SITE_URL, help="Live portfolio base URL")
    p_auto.add_argument("--skip-quality-gate", action="store_true", help="Bypass publish quality checks")
    p_auto.set_defaults(func=cmd_autopublish)

    p_badge = sub.add_parser("badge", help="Compress a PNG/JPG/PDF badge and attach it to My Learning Progress")
    p_badge.add_argument("file", help="Path to badge image or certificate PDF")
    p_badge.add_argument("achievement_id", help="Matching ID in src/data/achievements.json")
    p_badge.set_defaults(func=cmd_badge)

    p_li = sub.add_parser("linkedin", help="Generate a LinkedIn post draft for a published note")
    p_li.add_argument("slug", nargs="?", help="Optional note slug (defaults to latest)")
    p_li.add_argument("--copy", action="store_true", help="Copy draft to clipboard")
    p_li.add_argument("--site-url", default=DEFAULT_SITE_URL, help="Live portfolio base URL")
    p_li.set_defaults(func=cmd_linkedin)

    p_rm = sub.add_parser("readme", help="Generate GitHub Profile README learning log snippet")
    p_rm.add_argument("--copy", action="store_true", help="Copy snippet to clipboard")
    p_rm.add_argument("--site-url", default=DEFAULT_SITE_URL, help="Live portfolio base URL")
    p_rm.set_defaults(func=cmd_readme)

    p_app = sub.add_parser("apply", help="Log a job application into the Growth Tracker")
    p_app.add_argument("company", help="Company name")
    p_app.add_argument("role", help="Role title")
    p_app.add_argument("--cv", choices=["swe", "ict"], default="swe", help="CV track submitted")
    p_app.add_argument(
        "--status",
        choices=["saved", "applied", "screening", "interview", "offer", "archived"],
        default="applied",
    )
    p_app.add_argument("--followup", default="", help="Follow-up date YYYY-MM-DD")
    p_app.add_argument("--notes", default="", help="Optional notes")
    p_app.set_defaults(func=cmd_apply)

    p_st = sub.add_parser("status", help="Show weekly learning, LinkedIn, and job application targets")
    p_st.set_defaults(func=cmd_status)

    p_ref = sub.add_parser("refine", help="Audit, clean, and generate an AI rewrite prompt for a raw note")
    p_ref.add_argument("note", nargs="?", default="", help="Note path or slug")
    p_ref.add_argument("--audit-all", action="store_true", help="Audit every note in content/notes/")
    p_ref.add_argument("--audit-only", action="store_true", help="Show audit score only")
    p_ref.add_argument("--write", action="store_true", help="Save cleaned draft & rewrite prompt to .data/refined-drafts/")
    p_ref.set_defaults(func=cmd_refine)

    p_soc = sub.add_parser("social", help="Generate LinkedIn & Instagram post drafts from a published note")
    p_soc.add_argument("slug", nargs="?", help="Optional note slug (defaults to latest published)")
    p_soc.add_argument("--platform", choices=["linkedin", "instagram", "both"], default="both")
    p_soc.add_argument("--copy", action="store_true", help="Copy output to clipboard")
    p_soc.add_argument("--site-url", default=DEFAULT_SITE_URL, help="Live portfolio base URL")
    p_soc.set_defaults(func=cmd_social)

    p_td = sub.add_parser("today", help="Show today's skill-uptake timetable or fire a desktop notification")
    p_td.add_argument("--week", action="store_true", help="Show the full 7-day timetable")
    p_td.add_argument("--watch", action="store_true", help="Open interactive live timetable viewer")
    p_td.add_argument("--notify", action="store_true", help="Send desktop notification via notify-send")
    p_td.add_argument("--dry-run", action="store_true", help="Preview notification payload")
    p_td.add_argument("--slot", choices=["auto", "morning", "midday", "afternoon", "evening"], default="auto")
    p_td.set_defaults(func=cmd_today)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
