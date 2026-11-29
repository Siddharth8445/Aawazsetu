#!/usr/bin/env sh
set -e
echo "Starting AwaazSetu. The first run can take a few minutes..."
docker compose up --build -d --wait
echo "AwaazSetu is running at http://localhost:3000"
echo "To stop it, run: docker compose down"
(command -v open >/dev/null 2>&1 && open http://localhost:3000) || (command -v xdg-open >/dev/null 2>&1 && xdg-open http://localhost:3000) || true