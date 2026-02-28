Write-Host "Renaming UI components for Vite compatibility..." -ForegroundColor Cyan

# Only target the components folder for .jsx conversion
Get-ChildItem -Path "src/components" -Filter "*.js" | ForEach-Object {
    $newName = $_.FullName -replace '\.js$', '.jsx'
    Move-Item -Path $_.FullName -Destination $newName -Force
    Write-Host "Renamed UI: $($_.Name) -> $(Split-Path $newName -Leaf)"
}

# Ensure main entry point is correct
if (Test-Path "src/index.jsx") {
    Move-Item -Path "src/index.jsx" -Destination "src/main.jsx" -Force
}

Write-Host "Triggering Build..." -ForegroundColor Yellow
npm run build