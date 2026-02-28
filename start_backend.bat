@echo off
echo ============================================
echo   ShopSmart AI - E-Commerce Platform
echo   Developer: Yogi  Final Year CSE, VRSCET
echo ============================================
echo.

:: Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python not found. Please install Python 3.10+
    pause
    exit /b 1
)

:: Create venv if needed
if not exist "backend\venv" (
    echo [INFO] Creating virtual environment...
    python -m venv backend\venv
)

:: Activate venv
call backend\venv\Scripts\activate.bat

:: Install requirements
echo [INFO] Installing backend dependencies...
cd backend
pip install -r requirements.txt -q

:: Init DB and seed
echo [INFO] Seeding database...
python seed.py

:: Start server
echo.
echo [INFO] Starting FastAPI backend on http://localhost:8000
echo [INFO] API Docs: http://localhost:8000/docs
echo.
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
