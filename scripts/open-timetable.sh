#!/usr/bin/env bash
set -euo pipefail

# Opens Wade's live daily 4h skill-uptake timetable in a floating/regular terminal.
SCRIPT="/home/wadeace/Projects/wade-portfolio/scripts/daily_timetable.py"
VIEW_CMD="python3 $SCRIPT --today --watch"

if command -v omarchy >/dev/null 2>&1; then
  exec omarchy launch tui "$VIEW_CMD"
elif command -v foot >/dev/null 2>&1; then
  exec foot -T "Skill-Uptake Timetable" bash -lc "$VIEW_CMD"
elif command -v alacritty >/dev/null 2>&1; then
  exec alacritty -T "Skill-Uptake Timetable" -e bash -lc "$VIEW_CMD"
elif command -v kitty >/dev/null 2>&1; then
  exec kitty --title "Skill-Uptake Timetable" bash -lc "$VIEW_CMD"
else
  exec bash -lc "$VIEW_CMD"
fi
