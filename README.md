# Meeting Copilot Local

A local-first desktop meeting assistant with realtime transcription (faster-whisper), translation, speaker memory, and AI meeting minutes (Ollama).

## Structure
- `apps/desktop`: Electron + React UI.
- `apps/server`: Python FastAPI + Uvicorn backend, handles WebSockets and AI models.

## Prerequisites
- Node.js 18+
- Python 3.11+
- C++ Build Tools (for installing Python audio ML libraries)

## Installation
1. Install Server Dependencies
```bash
cd apps/server
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

2. Install Desktop Dependencies
```bash
cd apps/desktop
npm install
```

3. Setup Models
- Have [Ollama](https://ollama.com) installed and running locally with the `llama3` model (`ollama run llama3`).
- Faster-Whisper models will auto-download upon first run.

## Running the App
For Windows, simply run:
```bat
start.bat
```

Alternatively:
- Backend: `cd apps/server && uvicorn main:app --reload`
- Frontend: `cd apps/desktop && npm run electron:dev`
