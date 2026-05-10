@echo off
REM Full implementation automation script

cd C:\Users\Sheikh\PyCharmMiscProject\bischof-nkhata-portfolio\backend

echo.
echo ========================================
echo Phase 1: Database Migration
echo ========================================
echo.
C:\Users\Sheikh\PyCharmMiscProject\bischof-nkhata-portfolio\myenv\Scripts\python run_migrations.py

echo.
echo ========================================
echo Phase 2: Restarting Backend
echo ========================================
echo.

REM Kill any existing Python processes
taskkill /F /IM python.exe 2>nul

REM Wait for process to die
timeout /t 2 /nobreak

REM Clear cache
for /d /r . %%d in (__pycache__) do @if exist "%%d" (rd /s /q "%%d")

echo Starting backend server...
echo.

REM Start server in new window
start "Backend Server" C:\Users\Sheikh\PyCharmMiscProject\bischof-nkhata-portfolio\myenv\Scripts\uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

REM Wait for server to start
timeout /t 8 /nobreak

echo.
echo ========================================
echo Phase 3: Testing Features
echo ========================================
echo.

C:\Users\Sheikh\PyCharmMiscProject\bischof-nkhata-portfolio\myenv\Scripts\python test_implementation.py

echo.
echo ========================================
echo ✅ ALL PHASES COMPLETE!
echo ========================================
echo.
echo Backend running at: http://127.0.0.1:8000
echo API Docs at: http://127.0.0.1:8000/docs
echo.
pause

