#!/bin/bash
set -e

echo "=== BhumiMap Startup ==="

# 1. Start PostgreSQL (if not running)
if ! pg_isready -q 2>/dev/null; then
  echo "Starting PostgreSQL 17..."
  /usr/local/opt/postgresql@17/bin/pg_ctl -D /usr/local/var/postgresql@17 -l /usr/local/var/log/postgresql@17.log start
  sleep 2
fi

# 2. Verify database
psql -U prajwalshet bhumimap -c "SELECT COUNT(*) FROM parcels;" -q 2>/dev/null || {
  echo "Setting up database..."
  psql -U prajwalshet postgres -c "CREATE USER bhumimap WITH PASSWORD 'bhumimap_dev_2024' CREATEDB;" 2>/dev/null || true
  psql -U prajwalshet postgres -c "CREATE DATABASE bhumimap OWNER bhumimap;" 2>/dev/null || true
  psql -U prajwalshet bhumimap -c "CREATE EXTENSION IF NOT EXISTS postgis;"
  cd apps/server && npx prisma db push && ts-node prisma/seed.ts; cd ../..
}

echo "✓ Database ready"

# 3. Start server
echo "Starting API server on :4000..."
(cd apps/server && npx ts-node src/index.ts) &
SERVER_PID=$!
sleep 3

# 4. Start frontend
echo "Starting frontend on :3000..."
(cd apps/web && npm run dev) &
WEB_PID=$!

echo ""
echo "=== BhumiMap is running ==="
echo "  Frontend:  http://localhost:3000"
echo "  Map:       http://localhost:3000/map"
echo "  Admin:     http://localhost:3000/admin"
echo "  API:       http://localhost:4000"
echo ""
echo "Press Ctrl+C to stop all services"

trap "kill $SERVER_PID $WEB_PID 2>/dev/null; exit" INT TERM
wait
