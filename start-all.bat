@echo off
echo ========================================
echo    MindEase - Quick Start Script
echo ========================================
echo.

:: Check if .env files exist
if not exist "mindease-backend\.env" (
    echo [ERROR] Backend .env file not found!
    echo Please copy .env.example to .env and configure it first.
    echo Run: cd mindease-backend ^&^& copy .env.example .env
    pause
    exit /b 1
)

if not exist "mindease-ai\.env" (
    echo [INFO] Creating AI service .env file...
    copy mindease-ai\.env.example mindease-ai\.env
)

if not exist "mindease-frontend\.env" (
    echo [INFO] Creating frontend .env file...
    copy mindease-frontend\.env.example mindease-frontend\.env
)

echo.
echo Starting all services...
echo.
echo [1/3] Starting AI Microservice (Port 8000)...
start "MindEase AI Service" cmd /k "cd mindease-ai && .\venv\Scripts\activate && python main.py"

timeout /t 5 /nobreak >nul

echo [2/3] Starting Backend Server (Port 5000)...
start "MindEase Backend" cmd /k "cd mindease-backend && npm run dev"

timeout /t 5 /nobreak >nul

echo [3/3] Starting Frontend (Port 3000)...
start "MindEase Frontend" cmd /k "cd mindease-frontend && npm run dev"

echo.
echo ========================================
echo    All services started!
echo ========================================
echo.
echo Services running:
echo - AI Service:  http://localhost:8000
echo - Backend:     http://localhost:5000
echo - Frontend:    http://localhost:3000
echo.
echo The application should open in your browser automatically.
echo.
echo To stop all services, close all command windows.
echo.
pause
