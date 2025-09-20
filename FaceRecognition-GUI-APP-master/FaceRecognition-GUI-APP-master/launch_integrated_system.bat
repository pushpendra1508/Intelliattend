@echo off
echo ========================================
echo  🚀 Integrated Face Recognition System
echo ========================================
echo.

echo 📦 Building React Frontend...
cd "..\User Dashboard Design (2)"
call npm install
if %errorlevel% neq 0 (
    echo ❌ Error installing React dependencies
    pause
    exit /b 1
)

call npm run build
if %errorlevel% neq 0 (
    echo ❌ Error building React frontend
    pause
    exit /b 1
)

echo ✅ React frontend built successfully!
echo.

echo 🔄 Copying build files...
if not exist "..\FaceRecognition-GUI-APP-master\FaceRecognition-GUI-APP-master\dist" mkdir "..\FaceRecognition-GUI-APP-master\FaceRecognition-GUI-APP-master\dist"
xcopy /E /I /Y "dist\*" "..\FaceRecognition-GUI-APP-master\FaceRecognition-GUI-APP-master\dist\"

echo ✅ Build files copied!
echo.

echo 🐍 Starting Python Backend...
cd "..\FaceRecognition-GUI-APP-master\FaceRecognition-GUI-APP-master"

echo Starting Integrated API Server...
start "Integrated API Server" cmd /k ".\.venv\Scripts\python.exe integrated_api.py"

echo Waiting for server to start...
timeout /t 3 /nobreak >nul

echo 🖥️ Starting Desktop GUI...
start "Desktop GUI" cmd /k ".\.venv\Scripts\python.exe app-gui.py"

echo 📊 Starting System Monitor...
start "System Monitor" cmd /k ".\.venv\Scripts\python.exe simple_dashboard.py"

echo.
echo ========================================
echo  ✅ System Started Successfully!
echo ========================================
echo.
echo 🌐 Web Interface: http://localhost:5000
echo 🖥️  Desktop GUI: Check taskbar for window
echo 📊 Monitor: Check taskbar for window
echo.
echo Press any key to open the web interface...
pause >nul

start http://localhost:5000

echo.
echo System is running! Press Ctrl+C in any window to stop.
echo.
pause
