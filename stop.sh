#!/usr/bin/env bash
set -euo pipefail

SESSION_NAME="jpagent"

if command -v tmux >/dev/null 2>&1; then
  if tmux has-session -t "$SESSION_NAME" 2>/dev/null; then
    tmux kill-session -t "$SESSION_NAME"
    echo "Stopped tmux session: $SESSION_NAME"
  else
    echo "No running tmux session named '$SESSION_NAME'."
  fi
else
  echo "tmux is not installed; nothing to stop via tmux session '$SESSION_NAME'."
fi
