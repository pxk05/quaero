#!/bin/bash

PROJECT_DIR="$HOME/quaero_pipeline"

cd "$PROJECT_DIR" || exit 1

echo "Starting Quaero..."

docker compose up -d

echo "Waiting for Quaero to start..."
sleep 5

xdg-open "http://localhost:3001"

echo ""
echo "Quaero is running!"
echo "Frontend: http://localhost:3001"
echo "Backend:  http://localhost:8000"
echo ""
echo "Use 'docker compose down' when you want to stop Quaero."
