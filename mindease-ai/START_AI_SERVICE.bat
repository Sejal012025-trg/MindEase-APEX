@echo off
cd /d "D:\VS Code\Acode\mindease-ai"
echo.
echo ========================================
echo   Starting MindEase AI Service
echo ========================================
echo.
echo Loading BERT Emotion Detection Model...
echo This takes about 15 seconds...
echo.
call venv\Scripts\activate.bat
python start_ai_service.py
pause
