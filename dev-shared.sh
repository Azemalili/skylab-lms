#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
for project in lms-backend lms-frontend; do
  if [[ ! -d "$project/node_modules" ]]; then
    npm ci --prefix "$project"
  fi
done

(
  cd lms-backend
  if [[ ! -f .env.filess ]]; then
    IFS= read -rs -p 'Paste the private team MySQL URI (hidden): ' uri
    echo
    export FILESS_URL="$uri"
  fi
  node scripts/check-shared.js
)

export CORS_ORIGIN=http://localhost:3000 APP_URL=http://localhost:3000
(cd lms-backend && exec node --env-file=.env.filess server.js) &
api=$!
trap 'kill "$api" 2>/dev/null || true' EXIT
(cd lms-frontend && exec node node_modules/vite/bin/vite.js --strictPort)
