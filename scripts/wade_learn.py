#!/usr/bin/env python3
"""wade-learn: Daily learning -> OPSEC guard -> Portfolio Blog + LinkedIn + GitHub + Job Tracker CLI."""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import uuid
from pathlib import Path

PORTFOLIO_DIR = Path(__file__).resolve().parent.parent
CONTENT_NOTES_DIR = PORTFOLIO_DIR / "content" / "notes"
FEED_JSON_PATH = PORTFOLIO_DIR / "public" / "notes-feed.json"
BLOCKLIST_PATH = PORTFOLIO_DIR / ".opsec-blocklist.txt"
TRACKER_PATH = PORTFOLIO_DIR / ".data" / "growth-tracker.json"
ACHIEVEMENTS_JSON_PATH = PORTFOLIO_DIR / "src" / "data" / "achievements.json"

OBSIDIAN_VAULT_DIR = Path.home() / "Documents" / "Obsidian Vault"
OBSIDIAN_PUBLIC_DIR = OBSIDIAN_VAULT_DIR / "Public Learning"
OBSIDIAN_DAILY_LOG_PATH = OBSIDIAN_VAULT_DIR / "Learning" / "Daily Learning Log.md"
LINKEDIN_DRAFTS_DIR = OBSIDIAN_PUBLIC_DIR / "_linkedin_drafts"

WEEKLY_PILLARS: dict[int, tuple[str, str]] = {
    0: (
        "PostgreSQL & Data Integrity",
        "Run EXPLAIN (ANALYZE, BUFFERS) on a slow query, practice partial/composite indexes or FOR UPDATE SKIP LOCKED.",
    ),
    1: (
        "Backend & Systems Design",
        "Drill FastAPI async dependency patterns, idempotency keys, transactional outboxes, or sketch a 1-page system design.",
    ),
    2: (
        "Frontend, TypeScript & Craft",
        "Practice strict TypeScript narrowing/Zod schemas, Next.js App Router caching, or UI engineering; promote Mon–Wed insight to Note #1.",
    ),
    3: (
        "Infra, NetOps & Cloud",
        "Harden a multi-stage Dockerfile, practice Linux least-privilege permissions, Cisco/Sophos automation, or CI/CD observability.",
    ),
    4: (
        "AppSec, Cybersecurity & AI Safety",
        "Complete a PortSwigger lab (SQLi/IDOR/JWT), continue Cisco Intro to Cybersecurity, or audit Kenya DPA 2019 controls; ship Fri artifact + LinkedIn post.",
    ),
    5: (
        "Consolidation & Deep Lab",
        "Turn the week's sharpest debugging lesson or benchmark into a reusable code snippet and hit 3/3 weekly notes.",
    ),
    6: (
        "15-Minute CEO Audit",
        "Run `wade-learn status`, audit weekly commits/applications (>= 4) & favor-work cap (<= 2h), and queue next week's 5 daily topics.",
    ),
}

DEFAULT_SITE_URL = os.environ.get("PORTFOLIO_SITE_URL", "https://wade-portfolio-cyan.vercel.app").rstrip("/")

# Strict OPSEC regex checks applied before any note is synced to public git
OPSEC_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Phone number (+254 / Kenyan mobile)", re.compile(r"(?:\+?254[\s-]?|0)[17]\d{2}[\s-]?\d{3}[\s-]?\d{3}")),
    ("Email address", re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")),
    ("Private RFC1918 IPv4 address", re.compile(r"\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})\b")),
    ("API key / token / private key", re.compile(r"(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY)")),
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
            # Allow obvious placeholder emails like you@example.com
            if label == "Email address" and snippet.lower().endswith(("@example.com", "@company.com")):
                continue
            findings.append(f"{filename}: {label} detected -> {snippet!r}")
    lower_raw = raw.lower()
    for term in load_custom_blocklist():
        if term.lower() in lower_raw:
            findings.append(f"{filename}: Blocked confidential term detected -> {term!r}")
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


def build_linkedin_draft(slug: str, data: dict[str, object], body: str, site_url: str) -> str:
    title = str(data.get("title") or slug.replace("-", " ").title())
    summary = str(data.get("summary") or "")
    hook = str(data.get("linkedinHook") or summary or title)
    tags = data.get("tags") if isinstance(data.get("tags"), list) else []
    hashtags = " ".join(
        f"#{re.sub(r'[^a-zA-Z0-9]', '', str(t))}" for t in tags[:4] if str(t).strip()
    ) or "#SoftwareEngineering #SystemsDesign #Backend"

    # Extract up to 3 concise bullet points from markdown body if present
    bullets: list[str] = []
    for line in body.splitlines():
        stripped = line.strip()
        m = re.match(r"^(?:[-*]|\d+\.)\s+(.*)$", stripped)
        if m:
            clean = re.sub(r"[`*]", "", m.group(1)).strip()
            if clean:
                bullets.append(f"• {clean}")
        if len(bullets) >= 3:
            break

    url = f"{site_url}/notes/{slug}"
    parts = [hook, ""]
    if bullets:
        parts.append("Key takeaways from today's engineering note:")
        parts.extend(bullets)
        parts.append("")
    elif summary:
        parts.append(summary)
        parts.append("")
    parts.extend([
        f"Full note & code snippet: {url}",
        "",
        hashtags,
    ])
    return "\n".join(parts)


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
    FEED_JSON_PATH.write_text(json.dumps({"updatedAt": dt.datetime.now(dt.timezone.utc).isoformat(), "notes": items}, indent=2) + "\n", encoding="utf-8")
    return items


def cmd_new(args: argparse.Namespace) -> int:
    OBSIDIAN_PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    today = dt.date.today().isoformat()
    slug = slugify(args.title)
    filename = f"{slug}.md"
    target = OBSIDIAN_PUBLIC_DIR / filename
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
    print("  1. Edit the note in Obsidian (or your editor)")
    print("  2. Set `published: true` in frontmatter when ready")
    print("  3. Run `wade-learn sync --copy` (add `--push` to commit & push to GitHub)")
    return 0


def cmd_sync(args: argparse.Namespace) -> int:
    OBSIDIAN_PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    CONTENT_NOTES_DIR.mkdir(parents=True, exist_ok=True)
    LINKEDIN_DRAFTS_DIR.mkdir(parents=True, exist_ok=True)

    candidates = [
        p for p in sorted(OBSIDIAN_PUBLIC_DIR.glob("*.md"))
        if p.name.lower() != "readme.md" and not p.name.startswith("_")
    ]

    published_files: list[tuple[Path, dict[str, object], str, str]] = []
    opsec_errors: list[str] = []

    for path in candidates:
        raw = path.read_text(encoding="utf-8")
        data, body = parse_frontmatter(raw)
        if data.get("published") is not True:
            continue
        errors = opsec_scan(raw, path.name)
        if errors:
            opsec_errors.extend(errors)
        else:
            published_files.append((path, data, body, raw))

    if opsec_errors:
        print("OPSEC GUARD BLOCKED SYNC! Fix these findings before publishing:\n", file=sys.stderr)
        for err in opsec_errors:
            print(f"  - {err}", file=sys.stderr)
        return 2

    synced_slugs: list[str] = []
    newest_draft: tuple[str, str] | None = None

    for path, data, body, raw in published_files:
        slug = slugify(path.stem)
        dest = CONTENT_NOTES_DIR / f"{slug}.md"
        dest.write_text(raw, encoding="utf-8")
        synced_slugs.append(slug)

        draft = build_linkedin_draft(slug, data, body, args.site_url.rstrip("/"))
        (LINKEDIN_DRAFTS_DIR / f"{slug}.txt").write_text(draft + "\n", encoding="utf-8")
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
        try:
            subprocess.run(
                ["git", "-C", str(PORTFOLIO_DIR), "add", "content/notes", "public/notes-feed.json"],
                check=True,
            )
            diff_check = subprocess.run(
                ["git", "-C", str(PORTFOLIO_DIR), "diff", "--cached", "--quiet"],
            )
            if diff_check.returncode == 0:
                print("No new note changes to commit.")
            else:
                msg = (
                    f"docs(notes): publish {', '.join(synced_slugs[:2])}"
                    if synced_slugs
                    else "docs(notes): refresh engineering notes feed"
                )
                subprocess.run(["git", "-C", str(PORTFOLIO_DIR), "commit", "-m", msg], check=True)
                subprocess.run(["git", "-C", str(PORTFOLIO_DIR), "push"], check=True)
                print("Committed and pushed notes to GitHub.")
        except subprocess.CalledProcessError as exc:
            print(f"Git commit/push failed: {exc}", file=sys.stderr)
            return 1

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
        # Pick newest by frontmatter date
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
    if args.copy:
        if copy_to_clipboard(draft):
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

    live_notes = rebuild_feed(DEFAULT_SITE_URL)
    notes_this_week = sum(1 for n in live_notes if str(n["date"]) >= week_start)

    apps = tracker.get("applications", [])
    assert isinstance(apps, list)
    apps_this_week = sum(
        1
        for a in apps
        if a.get("status") != "saved" and str(a.get("createdAt", ""))[:10] >= week_start
    )

    drafts = 0
    if OBSIDIAN_PUBLIC_DIR.exists():
        for p in OBSIDIAN_PUBLIC_DIR.glob("*.md"):
            if p.name.lower() == "readme.md" or p.name.startswith("_"):
                continue
            d, _ = parse_frontmatter(p.read_text(encoding="utf-8"))
            if d.get("published") is not True:
                drafts += 1

    print(f"Weekly Growth Scorecard ({weekly['weekKey']} · since {week_start})")
    print(f"  Learning Notes : {notes_this_week} / {weekly['notesTarget']}  (Total live: {len(live_notes)}, Obsidian drafts: {drafts})")
    print(f"  LinkedIn Posts : {weekly['linkedinPostsCount']} / {weekly['linkedinTarget']}")
    print(f"  Job Apps Sent  : {apps_this_week} / {weekly['applicationsTarget']}  (Total tracked: {len(apps)})")
    return 0


def cmd_today(args: argparse.Namespace) -> int:
    today = dt.date.today()
    pillar, drill = WEEKLY_PILLARS[today.weekday()]
    tracker = load_tracker()
    skills = tracker.get("skills", [])
    assert isinstance(skills, list)

    active = [s for s in skills if s.get("status") == "in_progress"]
    queued = [s for s in skills if s.get("status") == "queued"]

    print(f"Today's Learning Plan — {today.strftime('%A, %Y-%m-%d')}")
    print(f"  Focus Pillar   : {pillar}")
    print(f"  20m Drill      : {drill}")
    print("\nActive & Queued Topics:")
    if active:
        for s in active[:3]:
            print(f"  [IN PROGRESS · {s.get('track', 'SWE')}] {s.get('topic')}")
    if queued:
        for s in queued[:3]:
            print(f"  [QUEUED      · {s.get('track', 'SWE')}] {s.get('topic')}")
    if not active and not queued:
        print("  (No skills queued yet in .data/growth-tracker.json)")

    print("")
    return cmd_status(args)


def cmd_log(args: argparse.Namespace) -> int:
    today = dt.date.today()
    default_pillar, _ = WEEKLY_PILLARS[today.weekday()]
    pillar = args.pillar.strip() or default_pillar
    topic = args.topic.strip()
    takeaway = args.takeaway.strip()

    OBSIDIAN_DAILY_LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    if not OBSIDIAN_DAILY_LOG_PATH.exists():
        OBSIDIAN_DAILY_LOG_PATH.write_text(
            "# Daily Learning Log\n\n> Atomic capture workflow: 20 min deliberate drill + 5 min structured takeaway every wake cycle.\n",
            encoding="utf-8",
        )

    existing = OBSIDIAN_DAILY_LOG_PATH.read_text(encoding="utf-8")
    entry_lines = [
        f"\n## {today.isoformat()} · {pillar}",
        f"- **Pillar:** {pillar}",
        f"- **Topic:** {topic}",
        f"- **Takeaway:** {takeaway}",
    ]
    if args.artifact:
        entry_lines.append(f"- **Artifact / Proof:** {args.artifact.strip()}")
    entry_block = "\n".join(entry_lines) + "\n"

    # Insert newest entry right after the header blockquote if present
    marker = "\n## "
    idx = existing.find(marker)
    if idx != -1:
        updated = existing[:idx] + "\n" + entry_block.lstrip("\n") + existing[idx:]
    else:
        updated = existing.rstrip() + "\n" + entry_block
    OBSIDIAN_DAILY_LOG_PATH.write_text(updated, encoding="utf-8")
    print(f"Logged atomic learning entry to:\n  {OBSIDIAN_DAILY_LOG_PATH}")

    if args.promote:
        new_ns = argparse.Namespace(
            title=topic,
            category=pillar,
            tags=args.tags,
            publish=False,
        )
        return cmd_new(new_ns)
    return 0


def cmd_achieve(args: argparse.Namespace) -> int:
    ACHIEVEMENTS_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)
    items: list[dict[str, object]] = []
    if ACHIEVEMENTS_JSON_PATH.exists():
        try:
            loaded = json.loads(ACHIEVEMENTS_JSON_PATH.read_text(encoding="utf-8"))
            if isinstance(loaded, list):
                items = loaded
        except (json.JSONDecodeError, OSError):
            pass

    ach_id = args.id.strip() if args.id else slugify(args.title)
    skills = [s.strip() for s in args.skills.split(",") if s.strip()]
    date_str = args.date.strip() or dt.date.today().isoformat()

    entry: dict[str, object] = {
        "id": ach_id,
        "title": args.title.strip(),
        "issuer": args.issuer.strip(),
        "date": date_str,
        "category": args.category,
        "status": args.status,
        "badgeType": args.badge.strip(),
        "summary": args.summary.strip() or f"Completed {args.title.strip()} via {args.issuer.strip()}.",
        "skills": skills or [args.category],
    }
    if args.valid_until:
        entry["validUntil"] = args.valid_until.strip()
    if args.url:
        entry["verificationUrl"] = args.url.strip()
    if args.highlight:
        for item in items:
            item.pop("highlight", None)
        entry["highlight"] = True

    existing_idx = next((i for i, it in enumerate(items) if it.get("id") == ach_id), -1)
    if existing_idx >= 0:
        items[existing_idx] = entry
        verb = "Updated"
    else:
        if args.status == "completed":
            items.insert(0, entry)
        else:
            items.append(entry)
        verb = "Added"

    ACHIEVEMENTS_JSON_PATH.write_text(json.dumps(items, indent=2) + "\n", encoding="utf-8")
    print(f"{verb} achievement in {ACHIEVEMENTS_JSON_PATH}: {entry['title']} ({args.status})")

    # Mark matching skill in growth-tracker.json if present
    if TRACKER_PATH.exists():
        tracker = load_tracker()
        t_skills = tracker.get("skills", [])
        if isinstance(t_skills, list):
            changed = False
            needle = args.title.strip().lower()
            for sk in t_skills:
                topic_l = str(sk.get("topic", "")).lower()
                if needle in topic_l or topic_l in needle:
                    sk["status"] = "published" if args.status == "completed" else "in_progress"
                    sk["updatedAt"] = dt.datetime.now(dt.timezone.utc).isoformat()
                    changed = True
            if changed:
                TRACKER_PATH.write_text(json.dumps(tracker, indent=2) + "\n", encoding="utf-8")
                print("Synced matching skill status in .data/growth-tracker.json.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        prog="wade-learn",
        description="Daily learning & career growth CLI for wade-portfolio.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_new = sub.add_parser("new", help="Create a new Markdown note draft in Obsidian Public Learning/")
    p_new.add_argument("title", help="Note title")
    p_new.add_argument("--category", default="Backend & Systems", help="Category label")
    p_new.add_argument("--tags", default="engineering,systems", help="Comma-separated tags")
    p_new.add_argument("--publish", action="store_true", help="Mark published: true immediately")
    p_new.set_defaults(func=cmd_new)

    p_sync = sub.add_parser("sync", help="OPSEC-scan and sync published Obsidian notes into wade-portfolio")
    p_sync.add_argument("--push", action="store_true", help="Git commit & push synced notes")
    p_sync.add_argument("--copy", action="store_true", help="Copy newest LinkedIn post draft to clipboard")
    p_sync.add_argument("--site-url", default=DEFAULT_SITE_URL, help="Live portfolio base URL")
    p_sync.set_defaults(func=cmd_sync)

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

    p_today = sub.add_parser("today", help="Show today's skill pillar, 20m drill prompt, active queue, and scorecard")
    p_today.set_defaults(func=cmd_today)

    p_log = sub.add_parser("log", help="Append a daily atomic learning entry to Obsidian Daily Learning Log.md")
    p_log.add_argument("topic", help="Topic or bug studied today")
    p_log.add_argument("--takeaway", required=True, help="One-sentence durable engineering principle")
    p_log.add_argument("--pillar", default="", help="Override today's default weekday pillar")
    p_log.add_argument("--artifact", default="", help="Proof or commit reference")
    p_log.add_argument("--tags", default="engineering,systems", help="Comma-separated tags if --promote is set")
    p_log.add_argument("--promote", action="store_true", help="Also scaffold a draft in Public Learning/")
    p_log.set_defaults(func=cmd_log)

    p_ach = sub.add_parser("achieve", help="Add or update a credential/milestone in the portfolio Achievements Chest")
    p_ach.add_argument("title", help="Achievement or certification title")
    p_ach.add_argument("--issuer", required=True, help="Issuing organization (e.g. Cisco Networking Academy)")
    p_ach.add_argument(
        "--category",
        choices=["Cybersecurity", "Cloud & Infra", "Software & Data", "Accreditation"],
        default="Cybersecurity",
    )
    p_ach.add_argument("--status", choices=["completed", "in_progress"], default="completed")
    p_ach.add_argument("--badge", default="Certificate", help="Badge label (e.g. W3C OpenBadge v3)")
    p_ach.add_argument("--date", default="", help="Issued/updated date YYYY-MM-DD or YYYY-MM")
    p_ach.add_argument("--valid-until", default="", help="Optional expiry date")
    p_ach.add_argument("--url", default="", help="Optional public verification URL")
    p_ach.add_argument("--skills", default="", help="Comma-separated skill tags")
    p_ach.add_argument("--summary", default="", help="Concise 1-sentence summary")
    p_ach.add_argument("--id", default="", help="Optional stable achievement id")
    p_ach.add_argument("--highlight", action="store_true", help="Pin as Latest Unlocked spotlight")
    p_ach.set_defaults(func=cmd_achieve)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
