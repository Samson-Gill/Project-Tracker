#!/usr/bin/env bash
# One-command local development setup for Project Tracker.
# Usage: npm run setup   (or ./scripts/setup-dev.sh)

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> Installing dependencies"
npm install

if [ ! -f .env ]; then
  echo "==> Creating .env from .env.example"
  cp .env.example .env
else
  echo "==> .env already exists — skipping"
fi

echo "==> Checking PostgreSQL on localhost:5432"
if ! pg_isready -h localhost -p 5432 >/dev/null 2>&1; then
  if command -v docker >/dev/null 2>&1; then
    echo "==> Starting PostgreSQL via Docker Compose"
    docker compose up postgres -d
    sleep 3
  else
    echo "ERROR: PostgreSQL is not running and Docker is not available."
    echo "Install PostgreSQL 16 locally or Docker Desktop, then re-run: npm run setup"
    exit 1
  fi
fi

echo "==> Generating Prisma client"
npm run db:generate

echo "==> Running migrations"
npm run db:migrate:deploy

echo "==> Seeding database"
npm run db:seed

echo ""
echo "Setup complete. Start the app with: npm run dev"
echo "Login: admin@projecttracker.com / Password123!"
