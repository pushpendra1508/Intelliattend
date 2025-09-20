@echo off
echo Starting Face Recognition System...
echo.

echo Starting Web Interface...
start "Web Server" cmd /k ".\.venv\Scripts\python.exe web_app.py"
timeout /t 3 /nobreak > nul

echo Starting Desktop GUI...
start "Desktop GUI" cmd /k ".\.venv\Scripts\python.exe app-gui.py"
timeout /t 2 /nobreak > nul

echo Opening Web Browser...
start http://localhost:5000

echo.
echo System started! Check the opened windows.
echo Web Interface: http://localhost:5000
echo.
pause
