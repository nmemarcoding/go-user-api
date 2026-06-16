#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"

if [[ ! -f "$BACKEND_DIR/.env" ]]; then
  echo "Missing backend/.env. Copy backend/.env.example first." >&2
  exit 1
fi

cd "$BACKEND_DIR"
GOCACHE=/tmp/go-build go run ./seed/create_database
