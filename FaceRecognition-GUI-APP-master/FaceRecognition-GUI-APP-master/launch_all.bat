@echo off
title Face Recognition System - Complete Launcher
color 0A

echo.
echo  ========================================
echo     FACE RECOGNITION SYSTEM LAUNCHER
echo  ========================================
echo.
echo  [1/6] Initializing system...
echo  [2/6] Setting up demo data...
.\.venv\Scripts\python.exe setup_demo.py
if %errorlevel% neq 0 (
    echo  ERROR: Demo setup failed!
    pause
    exit /b 1
)

echo  [3/6] Starting System Dashboard...
start "System Dashboard" cmd /k ".\.venv\Scripts\python.exe dashboard.py"

echo  [4/6] Starting Web Interface...
start "Web Interface" cmd /k ".\.venv\Scripts\python.exe web_app.py"
timeout /t 3 /nobreak > nul

echo  [5/6] Starting Desktop GUI...
start "Desktop GUI" cmd /k ".\.venv\Scripts\python.exe app-gui.py"
timeout /t 2 /nobreak > nul

echo  [6/6] Opening Web Browser...
start http://localhost:5000
timeout /t 2 /nobreak > nul

echo.
echo  ========================================
echo     SYSTEM SUCCESSFULLY LAUNCHED!
echo  ========================================
echo.
echo  🎭 Face Recognition System Components:
echo  ├── System Dashboard    (System monitoring)
echo  ├── Web Interface       (http://localhost:5000)
echo  ├── Desktop GUI         (Face operations)
echo  └── Demo Users Ready    (demo_user1, demo_user2, admin)
echo.
echo  📋 Quick Start Guide:
echo  1. Use Web Interface to manage users
echo  2. Use Desktop GUI for face capture/training
echo  3. Use Dashboard to monitor system health
echo  4. Check USER_GUIDE.md for detailed instructions
echo.
echo  Press any key to exit this launcher...
pause > nul
