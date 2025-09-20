@echo off
echo Starting Face Recognition API Server...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python from https://python.org/
    pause
    exit /b 1
)

REM Navigate to face recognition directory
cd face_recognition_api

REM Install dependencies if requirements.txt exists
if exist "requirements.txt" (
    echo Installing Python dependencies...
    pip install -r requirements.txt
    if %errorlevel% neq 0 (
        echo Error: Failed to install Python dependencies
        pause
        exit /b 1
    )
    echo.
)

REM Start the face recognition API
echo Starting Face Recognition API...
echo API will be available at: http://localhost:8000
echo.
python app.py
