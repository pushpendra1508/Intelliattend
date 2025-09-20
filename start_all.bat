@echo off
echo Starting IntelliAttend Complete System...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python from https://python.org/
    pause
    exit /b 1
)

REM Check if MongoDB is running
echo Checking MongoDB connection...
mongosh --eval "db.runCommand('ping')" >nul 2>&1
if %errorlevel% neq 0 (
    echo Warning: MongoDB might not be running
    echo Please start MongoDB service or run: mongod
    echo.
)

echo Starting all services...
echo.

REM Start Face Recognition API in a new window
echo Starting Face Recognition API...
start "Face Recognition API" cmd /k "cd face_recognition_api && pip install -r requirements.txt && python app.py"

REM Wait a moment for face recognition API to start
timeout /t 3 /nobreak >nul

REM Start Backend API in a new window
echo Starting Backend API...
start "Backend API" cmd /k "npm install && npm run server"

REM Wait a moment for backend to start
timeout /t 5 /nobreak >nul

REM Start Frontend in a new window
echo Starting Frontend...
start "Frontend" cmd /k "cd \"User Dashboard Design final\" && npm install && npm run dev"

echo.
echo All services are starting...
echo.
echo Services will be available at:
echo - Frontend: http://localhost:3000
echo - Backend API: http://localhost:5000
echo - Face Recognition API: http://localhost:8000
echo.
echo Press any key to close this window...
pause >nul
