# One-command reset for AwaazSetu demo database
$dbPath = Join-Path $PSScriptRoot "awaazsetu.db"
if (Test-Path $dbPath) {
    Remove-Item -Path $dbPath -Force
    Write-Host "[AwaazSetu] Existing database deleted: $dbPath" -ForegroundColor Yellow
}

# Re-initialize table schema cleanly
& "$PSScriptRoot\.venv\Scripts\python.exe" -c "from app.database import init_db; init_db(); print('[AwaazSetu] Fresh database created and schema initialized successfully.')"
