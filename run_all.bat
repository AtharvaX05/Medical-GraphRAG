@echo off
TITLE Healthcare GraphRAG - One Click Start
echo ==========================================
echo Starting Healthcare GraphRAG System...
echo ==========================================

:: 1. Start the FastAPI Backend
echo Starting Backend (FastAPI)...
start "GraphRAG Backend" cmd /k "conda activate rag && python -m uvicorn src.api.server:app --port 8000"

:: 2. Start the Frontend Server
echo Starting Frontend (HTTP Server)...
start "GraphRAG Frontend" cmd /k "cd ai-benchmark-dashboard && python -m http.server 3000"

:: 3. Wait a moment for servers to initialize
echo Waiting for servers to initialize...
timeout /t 5 /nobreak > nul

:: 4. Open the Dashboard in the default browser
echo Opening Dashboard...
start http://localhost:3000/index.html

echo ==========================================
echo System Started! 
echo Backend: http://localhost:8000/api/health
echo Frontend: http://localhost:3000
echo ==========================================
pause
