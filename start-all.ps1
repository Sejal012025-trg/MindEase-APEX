# MindEase - Quick Start Script for PowerShell
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   MindEase - Quick Start Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env files exist
if (-not (Test-Path "mindease-backend\.env")) {
    Write-Host "[ERROR] Backend .env file not found!" -ForegroundColor Red
    Write-Host "Please copy .env.example to .env and configure it first." -ForegroundColor Yellow
    Write-Host "Run: cd mindease-backend; Copy-Item .env.example .env" -ForegroundColor Yellow
    pause
    exit 1
}

if (-not (Test-Path "mindease-ai\.env")) {
    Write-Host "[INFO] Creating AI service .env file..." -ForegroundColor Yellow
    Copy-Item "mindease-ai\.env.example" "mindease-ai\.env"
}

if (-not (Test-Path "mindease-frontend\.env")) {
    Write-Host "[INFO] Creating frontend .env file..." -ForegroundColor Yellow
    Copy-Item "mindease-frontend\.env.example" "mindease-frontend\.env"
}

Write-Host ""
Write-Host "Starting all services..." -ForegroundColor Green
Write-Host ""

Write-Host "[1/3] Starting AI Microservice (Port 8000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd mindease-ai; .\venv\Scripts\Activate.ps1; python main.py" -WindowStyle Normal

Start-Sleep -Seconds 5

Write-Host "[2/3] Starting Backend Server (Port 5000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd mindease-backend; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 5

Write-Host "[3/3] Starting Frontend (Port 3000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd mindease-frontend; npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   All services started!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Services running:" -ForegroundColor Cyan
Write-Host "- AI Service:  http://localhost:8000" -ForegroundColor White
Write-Host "- Backend:     http://localhost:5000" -ForegroundColor White
Write-Host "- Frontend:    http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "The application should open in your browser automatically." -ForegroundColor Yellow
Write-Host ""
Write-Host "To stop all services, close all PowerShell windows." -ForegroundColor Yellow
Write-Host ""
pause
