#!/usr/bin/env python3
"""daily_timetable.py — Live daily skill-uptake timetable with desktop notifications.

Usage:
  python3 scripts/daily_timetable.py --today
  python3 scripts/daily_timetable.py --week
  python3 scripts/daily_timetable.py --notify --slot auto
  python3 scripts/daily_timetable.py --dry-run --slot midday
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import shutil
import subprocess
import sys
from pathlib import Path

PORTFOLIO_DIR = Path(__file__).resolve().parent.parent
TIMETABLE_PATH = PORTFOLIO_DIR / ".data" / "daily-timetable.json"
TRACKER_PATH = PORTFOLIO_DIR / ".data" / "growth-tracker.json"
CONTENT_NOTES_DIR = PORTFOLIO_DIR / "content" / "notes"

DAY_NAMES = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
SLOT_ORDER = ["morning", "midday", "afternoon", "evening"]


def load_json(path: Path) -> dict[str, object]:
    if not path.exists():
        print(f"Missing required file: {path}", file=sys.stderr)
        sys.exit(1)
    return json.loads(path.read_text(encoding="utf-8"))


def count_live_notes(week_start: str) -> tuple[int, int]:
    total = 0
    this_week = 0
    if not CONTENT_NOTES_DIR.exists():
        return 0, 0
    for md in CONTENT_NOTES_DIR.glob("*.md"):
        if md.name.startswith("_"):
            continue
        raw = md.read_text(encoding="utf-8", errors="ignore")
        if "published: false" in raw[:400]:
            continue
        total += 1
        for line in raw[:400].splitlines():
            if line.strip().startswith("date:"):
                val = line.split(":", 1)[1].strip().strip("\"'")
                if val >= week_start:
                    this_week += 1
                break
    return this_week, total


def scorecard_line() -> str:
    today = dt.date.today()
    week_start = (today - dt.timedelta(days=today.weekday())).isoformat()
    tracker = load_json(TRACKER_PATH) if TRACKER_PATH.exists() else {}
    weekly = tracker.get("weekly", {}) if isinstance(tracker, dict) else {}
    apps = tracker.get("applications", []) if isinstance(tracker, dict) else []

    notes_week, notes_total = count_live_notes(week_start)
    notes_target = weekly.get("notesTarget", 3) if isinstance(weekly, dict) else 3
    li_count = weekly.get("linkedinPostsCount", 0) if isinstance(weekly, dict) else 0
    li_target = weekly.get("linkedinTarget", 2) if isinstance(weekly, dict) else 2
    app_target = weekly.get("applicationsTarget", 5) if isinstance(weekly, dict) else 5
    apps_week = (
        sum(
            1
            for a in apps
            if isinstance(a, dict)
            and a.get("status") != "saved"
            and str(a.get("createdAt", ""))[:10] >= week_start
        )
        if isinstance(apps, list)
        else 0
    )
    return f"Week stats: Notes {notes_week}/{notes_target} ({notes_total} live) | LinkedIn {li_count}/{li_target} | Apps {apps_week}/{app_target}"


def pick_auto_slot(now: dt.datetime, slot_times: dict[str, str]) -> str:
    current_hm = now.strftime("%H:%M")
    chosen = "morning"
    for slot in SLOT_ORDER:
        if slot in slot_times and current_hm >= slot_times[slot]:
            chosen = slot
    return chosen


def send_notification(title: str, body: str, urgency: str = "normal") -> bool:
    if not shutil.which("notify-send"):
        print(f"[NO notify-send] {title}\n{body}")
        return False
    try:
        subprocess.run(
            [
                "notify-send",
                "-a",
                "wade-timetable",
                "-u",
                urgency,
                "-i",
                "appointment-soon",
                title,
                body,
            ],
            check=True,
        )
        return True
    except subprocess.CalledProcessError as exc:
        print(f"[notify-send failed: {exc}]\n{title}\n{body}", file=sys.stderr)
        return False


def format_slot_notification(day_label: str, slot: str, info: dict[str, object]) -> tuple[str, str]:
    title = f"[{day_label.upper()} · {info['time']}] {info['title']}"
    body = f"{info['action']}\nGoal: {info['deliverable']}\n{scorecard_line()}"
    return title, body


def render_today(now: dt.datetime, day_plan: dict[str, object], slot_times: dict[str, str]) -> str:
    blocks = day_plan["blocks"]
    assert isinstance(blocks, dict)
    active = pick_auto_slot(now, slot_times)
    lines = [
        f"TODAY · {now.strftime('%A %Y-%m-%d %H:%M')} — {day_plan['theme']}",
        scorecard_line(),
        "=" * 72,
        "",
    ]
    for s in SLOT_ORDER:
        info = blocks[s]
        mark = "▶" if s == active else " "
        lines.append(f"{mark} {info['time']} [{s:9s}] {info['title']} ({info['minutes']} min)")
        lines.append(f"    Action     : {info['action']}")
        lines.append(f"    Deliverable: {info['deliverable']}")
        lines.append("")
    return "\n".join(lines)


def render_week(now: dt.datetime, days: dict[str, object]) -> str:
    day_key = DAY_NAMES[now.weekday()]
    lines = [
        "WEEKLY 4h/DAY SKILL-UPTAKE TIMETABLE (70% Build / 30% Theory · EAT / UTC+3)",
        scorecard_line(),
        "=" * 72,
        "",
    ]
    for d_key in DAY_NAMES:
        plan = days[d_key]
        assert isinstance(plan, dict)
        marker = " <-- TODAY" if d_key == day_key else ""
        lines.append(f"=== {d_key.upper()}: {plan['theme']}{marker} ===")
        blocks = plan["blocks"]
        assert isinstance(blocks, dict)
        for s in SLOT_ORDER:
            info = blocks[s]
            lines.append(f"  {info['time']} [{s:9s}] {info['title']}")
        lines.append("")
    return "\n".join(lines)


def run_watch_viewer(days: dict[str, object], slot_times: dict[str, str]) -> int:
    import os

    view = "today"
    message = ""
    while True:
        os.system("clear")
        now = dt.datetime.now()
        day_plan = days[DAY_NAMES[now.weekday()]]
        assert isinstance(day_plan, dict)
        if view == "week":
            print(render_week(now, days))
        else:
            print(render_today(now, day_plan, slot_times))
        if message:
            print(f"» {message}\n")
            message = ""
        print("[t] today  [w] week  [s] status  [n] test notification  [r] refresh  [q] quit")
        try:
            choice = input("> ").strip().lower()
        except (EOFError, KeyboardInterrupt):
            return 0
        if choice in ("q", "quit", "exit"):
            return 0
        elif choice == "w":
            view = "week"
        elif choice == "t":
            view = "today"
        elif choice == "s":
            res = subprocess.run(
                [sys.executable, str(PORTFOLIO_DIR / "scripts" / "wade_learn.py"), "status"],
                capture_output=True,
                text=True,
            )
            message = (res.stdout or res.stderr).strip()
        elif choice == "n":
            slot = pick_auto_slot(now, slot_times)
            info = day_plan["blocks"][slot]
            title, body = format_slot_notification(f"{now.strftime('%a')} · {day_plan['theme']}", slot, info)
            ok = send_notification(title, body, urgency="normal")
            message = "Notification sent!" if ok else "notify-send unavailable in this environment."


def main() -> int:
    parser = argparse.ArgumentParser(
        prog="daily_timetable",
        description="Live skill-uptake daily timetable and desktop notifier.",
    )
    parser.add_argument("--today", action="store_true", help="Print today's full timetable")
    parser.add_argument("--week", action="store_true", help="Print the full 7-day timetable")
    parser.add_argument("--watch", action="store_true", help="Open interactive timetable viewer")
    parser.add_argument(
        "--slot",
        choices=["auto", *SLOT_ORDER],
        default="auto",
        help="Time block to display/notify",
    )
    parser.add_argument("--notify", action="store_true", help="Send desktop notification via notify-send")
    parser.add_argument("--dry-run", action="store_true", help="Print notification payload without sending")
    args = parser.parse_args()

    cfg = load_json(TIMETABLE_PATH)
    days = cfg["days"]
    slot_times = cfg["slotTimes"]
    assert isinstance(days, dict) and isinstance(slot_times, dict)

    now = dt.datetime.now()
    day_key = DAY_NAMES[now.weekday()]
    day_plan = days[day_key]
    assert isinstance(day_plan, dict)

    if args.watch:
        return run_watch_viewer(days, slot_times)

    if args.week:
        print(render_week(now, days))
        return 0

    if args.today or (not args.notify and not args.dry_run):
        print(render_today(now, day_plan, slot_times))
        return 0

    slot = pick_auto_slot(now, slot_times) if args.slot == "auto" else args.slot
    info = day_plan["blocks"][slot]
    title, body = format_slot_notification(f"{now.strftime('%a')} · {day_plan['theme']}", slot, info)
    urgency = "critical" if slot == "midday" else "normal"

    if args.dry_run:
        print(f"TITLE: {title}")
        print(f"BODY :\n{body}")
        return 0

    sent = send_notification(title, body, urgency=urgency)
    if sent:
        print(f"Sent notification for {day_key} / {slot}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
