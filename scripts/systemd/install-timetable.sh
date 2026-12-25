#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="/home/wadeace/Projects/wade-portfolio/scripts/systemd"
USER_SYSTEMD_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"

mkdir -p "$USER_SYSTEMD_DIR"
cp "$SRC_DIR/wade-timetable.service" "$USER_SYSTEMD_DIR/wade-timetable.service"
cp "$SRC_DIR/wade-timetable.timer" "$USER_SYSTEMD_DIR/wade-timetable.timer"

systemctl --user daemon-reload
systemctl --user enable --now wade-timetable.timer

echo "Installed and enabled wade-timetable.timer!"
systemctl --user list-timers wade-timetable.timer --no-pager
