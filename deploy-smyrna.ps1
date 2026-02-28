# deploy-smyrna.ps1
Write-Host "STARTING SMYRNA DEPLOYMENT PROTOCOL..." -ForegroundColor Green

# 1. Clean old build
if (Test-Path "./dist") {
    Write-Host "Cleaning old build folder..." -ForegroundColor Gray
    Remove-Item -Recurse -Force ./dist
}

# 2. Run Build
Write-Host "Compiling GreenStack 3.0 via NPM..." -ForegroundColor Cyan
cmd /c "npm run build"

# 3. Verify Build Success
if (!(Test-Path "./dist")) {
    Write-Host "ERROR: dist folder not found. Build failed." -ForegroundColor Red
    exit
}

# 4. Firebase Deploy
Write-Host "Pushing to Firebase Hosting..." -ForegroundColor Yellow
firebase deploy --only hosting

if ($LASTEXITCODE -eq 0) {
    Write-Host "DEPLOYMENT SUCCESSFUL" -ForegroundColor Green
    Write-Host "URL: https://greenstack-13c6a.web.app" -ForegroundColor Cyan
} else {
    Write-Host "FIREBASE DEPLOYMENT FAILED" -ForegroundColor Red
}