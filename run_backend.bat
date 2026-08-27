@echo off
cd /d "%~dp0"
if not exist backend\.venv\Scripts\python.exe python -m venv backend\.venv
call backend\.venv\Scripts\activate.bat
pip install -r backend\requirements.txt
uvicorn backend.app.main:app --reload --port 8000
