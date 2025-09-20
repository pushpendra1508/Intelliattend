@echo off
title Face Recognition System - Full Features (Python 3.10)
color 0A

set VENV_DIR=.venv310
set PYTHON=%VENV_DIR%\Scripts\python.exe

if not exist %VENV_DIR% (
  echo Creating Python 3.10 virtual environment in %VENV_DIR% ...
  py -3.10 -m venv %VENV_DIR%
)

echo Upgrading pip ...
%PYTHON% -m pip install --upgrade pip setuptools wheel

echo Installing full-feature requirements ...
%PYTHON% -m pip install -r requirements-py310-full.txt
if %errorlevel% neq 0 (
  echo ERROR: Failed to install dependencies.
  pause
  exit /b 1
)

echo [1/4] Setting up demo data...
%PYTHON% setup_demo.py
if %errorlevel% neq 0 (
  echo ERROR: Demo setup failed!
  pause
  exit /b 1
)

echo [2/4] Starting System Dashboard...
start "System Dashboard" cmd /k "%PYTHON% dashboard.py"

echo [3/4] Starting Web Interface...
start "Web Interface" cmd /k "%PYTHON% web_app.py"
timeout /t 3 /nobreak > nul

echo [4/4] Starting Desktop GUI...
start "Desktop GUI" cmd /k "%PYTHON% app-gui.py"
timeout /t 2 /nobreak > nul

echo Opening Web Browser...
start http://localhost:5000
timeout /t 2 /nobreak > nul

echo.
echo  ========================================
echo     SYSTEM SUCCESSFULLY LAUNCHED!
echo  ========================================
echo.
echo  Using environment: %VENV_DIR%
echo  Web Interface: http://localhost:5000
echo  Desktop GUI: launched in a new window
echo.
echo Press any key to exit this launcher...
pause > nul


