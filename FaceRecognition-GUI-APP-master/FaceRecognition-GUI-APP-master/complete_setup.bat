@echo off
echo ========================================
echo    Face Recognition System Setup
echo ========================================
echo.

echo [1/4] Setting up demo data...
.\.venv\Scripts\python.exe setup_demo.py
if %errorlevel% neq 0 (
    echo Setup failed! Please check the error messages.
    pause
    exit /b 1
)

echo.
echo [2/4] Starting Web Interface...
start "Web Interface" cmd /k ".\.venv\Scripts\python.exe web_app.py"
timeout /t 3 /nobreak > nul

echo [3/4] Starting Desktop GUI...
start "Desktop GUI" cmd /k ".\.venv\Scripts\python.exe app-gui.py"
timeout /t 2 /nobreak > nul

echo [4/4] Opening Web Browser...
start http://localhost:5000
timeout /t 2 /nobreak > nul

echo.
echo ========================================
echo    System Successfully Launched!
echo ========================================
echo.
echo Web Interface: http://localhost:5000
echo Desktop GUI: Check the opened window
echo Demo Users: demo_user1, demo_user2, admin
echo.
echo Press any key to exit this launcher...
pause > nul
