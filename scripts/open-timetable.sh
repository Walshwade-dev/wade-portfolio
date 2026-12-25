#!/usr/bin/env bash
set -euo pipefail

# Opens Wade's live daily 4h skill-uptake timetable in a styled terminal window.
PYTHON="/usr/bin/python3"
SCRIPT="/home/wadeace/Projects/wade-portfolio/scripts/daily_timetable.py"

if command -v omarchy-launch-tui >/dev/null 2>&1; then
  exec omarchy-launch-tui --app-id=wade.timetable --title="Skill-Uptake Timetable" "$PYTHON" "$SCRIPT" --watch
elif command -v foot >/dev/null 2>&1; then
  exec foot -T "Skill-Uptake Timetable" "$PYTHON" "$SCRIPT" --watch
elif command -v alacritty >/dev/null 2>&1; then
  exec alacritty -T "Skill-Uptake Timetable" -e "$PYTHON" "$SCRIPT" --watch
elif command -v kitty >/dev/null 2>&1; then
  exec kitty --title "Skill-Uptake Timetable" "$PYTHON" "$SCRIPT" --watch
else
  exec "$PYTHON" "$SCRIPT" --watch
fi
