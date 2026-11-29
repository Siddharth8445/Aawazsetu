@echo off
echo Starting AwaazSetu. The first run can take a few minutes...
docker compose up --build -d --wait
if errorlevel 1 (
  echo.
  echo Could not start. Is Docker Desktop running?
  pause
  exit /b 1
)
start http://localhost:3000
echo.
echo AwaazSetu is running at http://localhost:3000
echo To stop it, run: docker compose down
pause