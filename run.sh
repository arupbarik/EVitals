#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [ -x .venv/bin/python ]; then
  PY=.venv/bin/python
else
  PY=python3
fi

if [ ! -d frontend/node_modules ]; then
  (cd frontend && npm install)
fi

"$PY" -m uvicorn backend.app.main:app --reload --port 8000 &
BACKEND_PID=$!

trap 'kill "$BACKEND_PID" 2>/dev/null || true' EXIT INT TERM

cd frontend && npm run dev
