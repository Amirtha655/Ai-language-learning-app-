@echo off
echo Starting AI Language Learning App Development Environment
echo ========================================================

echo Starting database services...
docker-compose up -d postgres redis

echo Waiting for services to be ready...
timeout /t 10 /nobreak > nul

echo Starting backend server...
cd backend
start cmd /k "venv\Scripts\activate && python main.py"

echo Starting frontend server...
cd ..\frontend
start cmd /k "npm start"

echo Development environment started!
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:8000/docs

pause
