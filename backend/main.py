from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn
import os
from app.api import auth, exercises, progress, rl_engine, translator, feedback
from app.core.config import settings
from app.core.database import engine, Base
from app.services.websocket_manager import ConnectionManager

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Language Learning API",
    description="Reinforcement Learning powered language learning platform",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket connection manager
manager = ConnectionManager()

# Include API routes
app.include_router(auth.router, prefix="/api/auth", tags=["authentication"])
app.include_router(exercises.router, prefix="/api/exercises", tags=["exercises"])
app.include_router(progress.router, prefix="/api/progress", tags=["progress"])
app.include_router(rl_engine.router, prefix="/api/rl", tags=["reinforcement-learning"])
app.include_router(translator.router, prefix="/api/translator", tags=["translation"])
app.include_router(feedback.router, prefix="/api/feedback", tags=["feedback"])

@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    await manager.connect(websocket, user_id)
    try:
        while True:
            data = await websocket.receive_json()
            # Handle real-time interactions
            await manager.send_personal_message(
                {"type": "feedback", "data": data}, user_id
            )
    except WebSocketDisconnect:
        manager.disconnect(user_id)

@app.get("/")
async def root():
    return {"message": "AI Language Learning API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
