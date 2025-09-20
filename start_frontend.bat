@echo off
echo Starting IntelliAttend Frontend...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Navigate to User Dashboard Design frontend directory
cd "User Dashboard Design final"

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing frontend dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo Error: Failed to install frontend dependencies
        pause
        exit /b 1
    )
    echo.
)

REM Start the development server
echo Starting frontend development server...
echo Frontend will be available at: http://localhost:3000
echo.
npm run dev
