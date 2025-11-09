# Start both backend and frontend development servers
Write-Host "🚀 Starting AR Travel Guide..." -ForegroundColor Cyan
Write-Host ""
Write-Host "📦 Backend (TypeScript): http://localhost:3000" -ForegroundColor Green
Write-Host "⚛️  Frontend (React + Vite): http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor Yellow
Write-Host ""

# Run both servers concurrently
npm run dev:all
