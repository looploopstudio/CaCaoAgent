@echo off
echo Starting Meeting Copilot Local...
echo ==================================

echo [1/2] Starting Python FastAPI Backend...
start cmd /k "cd apps\server && if not exist venv (python -m venv venv && call venv\Scripts\activate && pip install -r requirements.txt) else (call venv\Scripts\activate) && uvicorn main:app --reload --port 8000"

echo [2/2] Starting Electron React Frontend...
cd apps\desktop
npm install && npm run electron:dev
