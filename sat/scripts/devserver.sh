#!/usr/bin/env bash
set -euo pipefail
export PYTHONUNBUFFERED=1
export PYTHONDONTWRITEBYTECODE=1
export PUBLIC_BASE_URL=${PUBLIC_BASE_URL:-http://localhost:8000}
uvicorn app:app --host 0.0.0.0 --port 8000 --reload
