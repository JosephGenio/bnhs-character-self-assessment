#!/usr/bin/env bash
# Pull latest code, install deps, run migrations, restart PM2.
# Run from anywhere on the VPS: bash ~/bnhs-character-self-assessment/backend/deploy/redeploy.sh
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$REPO_DIR"

git pull

cd backend
npm install --omit=dev
npm run migrate
pm2 restart bnhs-char-assessment-backend
