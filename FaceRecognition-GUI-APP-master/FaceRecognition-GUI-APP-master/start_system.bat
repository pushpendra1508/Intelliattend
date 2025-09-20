@echo off
echo ========================================
echo    Face Recognition System Launcher
echo ========================================
echo.

echo [1/3] Starting Web Interface...
start "Web Interface" cmd /k ".\.venv\Scripts\python.exe web_app.py"
timeout /t 3 /nobreak > nul

echo [2/3] Starting Desktop GUI...
start "Desktop GUI" cmd /k ".\.venv\Scripts\python.exe app-gui.py"
timeout /t 2 /nobreak > nul

echo [3/3] Opening Web Browser...
start http://localhost:5000
timeout /t 2 /nobreak > nul

echo.
echo ========================================
echo    System Successfully Launched!
echo ========================================
echo.
echo Web Interface: http://localhost:5000
echo Desktop GUI: Check the opened window
echo.
echo Press any key to exit this launcher...
pause > nul
