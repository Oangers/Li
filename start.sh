#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
SESSION_NAME="jpagent"

if ! command -v tmux >/dev/null 2>&1; then
  echo "Error: tmux is not installed. Install it with: sudo apt install -y tmux"
  exit 1
fi

if [[ ! -d "$BACKEND_DIR" || ! -d "$FRONTEND_DIR" ]]; then
  echo "Error: backend or frontend directory not found under: $ROOT_DIR"
  exit 1
fi

if [[ ! -f "$BACKEND_DIR/.env" ]]; then
  echo "Warning: $BACKEND_DIR/.env not found. Creating from .env.example"
  if [[ -f "$BACKEND_DIR/.env.example" ]]; then
    cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
    echo "Please edit backend/.env and set DEEPSEEK_API_KEY before chatting."
  fi
fi

if [[ ! -d "$BACKEND_DIR/venv" ]]; then
  echo "Error: backend virtualenv not found at backend/venv"
  echo "Run: cd backend && python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt"
  exit 1
fi

if [[ ! -d "$FRONTEND_DIR/node_modules" ]]; then
  echo "Error: frontend dependencies not installed (node_modules missing)"
  echo "Run: cd frontend && npm install"
  exit 1
fi

if tmux has-session -t "$SESSION_NAME" 2>/dev/null; then
  echo "Session '$SESSION_NAME' already exists. Attaching..."
  exec tmux attach -t "$SESSION_NAME"
fi

tmux new-session -d -s "$SESSION_NAME" \
  "cd '$BACKEND_DIR' && source venv/bin/activate && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

tmux split-window -h -t "$SESSION_NAME" \
  "cd '$FRONTEND_DIR' && npm run dev"

tmux select-pane -t "$SESSION_NAME":0.0

echo "Started backend (left) and frontend (right) in tmux session: $SESSION_NAME"
echo "Attach: tmux attach -t $SESSION_NAME"
echo "Stop:   tmux kill-session -t $SESSION_NAME"

exec tmux attach -t "$SESSION_NAME"
