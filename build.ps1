# Build script for production
Write-Host "🏗️  Building AR Travel Guide for Production..." -ForegroundColor Cyan
Write-Host ""

# Build backend
Write-Host "📦 Building backend TypeScript..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Backend build failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Backend built successfully!" -ForegroundColor Green
Write-Host ""

# Build frontend
Write-Host "⚛️  Building React frontend..." -ForegroundColor Yellow
npm run client:build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Frontend build failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Frontend built successfully!" -ForegroundColor Green
Write-Host ""

Write-Host "🎉 Build complete!" -ForegroundColor Green
Write-Host "📁 Backend output: dist/" -ForegroundColor Cyan
Write-Host "📁 Frontend output: client/dist/" -ForegroundColor Cyan
Write-Host ""
Write-Host "To run production server:" -ForegroundColor Yellow
Write-Host "  npm start" -ForegroundColor White
