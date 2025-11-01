#!/bin/bash

echo "Starting AI Language Learning App Development Environment"
echo "========================================================"

# Start database services
echo "Starting database services..."
docker-compose up -d postgres redis

# Wait for services to be ready
echo "Waiting for services to be ready..."
sleep 10

# Start backend server in background
echo "Starting backend server..."
cd backend
source venv/bin/activate
python main.py &
BACKEND_PID=$!

# Start frontend server in background
echo "Starting frontend server..."
cd ../frontend
npm start &
FRONTEND_PID=$!

echo "Development environment started!"
echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:3000"
echo "API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services"

# Function to cleanup on exit
cleanup() {
    echo "Stopping services..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    docker-compose down
    exit 0
}

# Trap Ctrl+C
trap cleanup INT

# Wait for user to stop
wait
