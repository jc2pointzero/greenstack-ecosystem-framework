Write-Host "--- Stabilizing GreenStack 3.0 Build ---" -ForegroundColor Cyan

# 1. Clear any old build artifacts
if (Test-Path "dist") { Remove-Item -Path "dist" -Recurse -Force }

# 2. Verify critical files
$requiredFiles = @("index.html", "package.json", "vite.config.js")
foreach ($file in $requiredFiles) {
    if (-not (Test-Path $file)) { Write-Error "CRITICAL MISSING FILE: $file"; exit }
}

# 3. Force clean the dependency cache
Write-Host "Cleaning cache..." -ForegroundColor Yellow
npm run build -- --force