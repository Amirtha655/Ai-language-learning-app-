from fastapi import WebSocket
from typing import Dict, List
import json
import asyncio

class ConnectionManager:
    """Manages WebSocket connections for real-time communication"""
    
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.user_sessions: Dict[str, Dict] = {}
    
    async def connect(self, websocket: WebSocket, user_id: str):
        """Accept a new WebSocket connection"""
        await websocket.accept()
        self.active_connections[user_id] = websocket
        self.user_sessions[user_id] = {
            "connected_at": asyncio.get_event_loop().time(),
            "last_activity": asyncio.get_event_loop().time()
        }
        
        # Send welcome message
        await self.send_personal_message({
            "type": "connection_established",
            "message": "Connected to AI Language Learning platform",
            "user_id": user_id
        }, user_id)
    
    def disconnect(self, user_id: str):
        """Remove a WebSocket connection"""
        if user_id in self.active_connections:
            del self.active_connections[user_id]
        if user_id in self.user_sessions:
            del self.user_sessions[user_id]
    
    async def send_personal_message(self, message: dict, user_id: str):
        """Send a message to a specific user"""
        if user_id in self.active_connections:
            try:
                await self.active_connections[user_id].send_text(json.dumps(message))
                self.user_sessions[user_id]["last_activity"] = asyncio.get_event_loop().time()
            except Exception as e:
                print(f"Error sending message to {user_id}: {e}")
                self.disconnect(user_id)
    
    async def broadcast_message(self, message: dict):
        """Send a message to all connected users"""
        disconnected_users = []
        for user_id, connection in self.active_connections.items():
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                print(f"Error broadcasting to {user_id}: {e}")
                disconnected_users.append(user_id)
        
        # Clean up disconnected users
        for user_id in disconnected_users:
            self.disconnect(user_id)
    
    async def send_rl_feedback(self, user_id: str, feedback_data: dict):
        """Send RL-generated feedback to user"""
        message = {
            "type": "rl_feedback",
            "timestamp": asyncio.get_event_loop().time(),
            "data": feedback_data
        }
        await self.send_personal_message(message, user_id)
    
    async def send_difficulty_update(self, user_id: str, old_difficulty: float, new_difficulty: float):
        """Send difficulty adjustment notification"""
        message = {
            "type": "difficulty_update",
            "old_difficulty": old_difficulty,
            "new_difficulty": new_difficulty,
            "change": new_difficulty - old_difficulty
        }
        await self.send_personal_message(message, user_id)
    
    async def send_achievement(self, user_id: str, achievement: dict):
        """Send achievement/badge notification"""
        message = {
            "type": "achievement",
            "achievement": achievement,
            "animation": "celebration"
        }
        await self.send_personal_message(message, user_id)
    
    def get_connected_users(self) -> List[str]:
        """Get list of currently connected user IDs"""
        return list(self.active_connections.keys())
    
    def is_user_connected(self, user_id: str) -> bool:
        """Check if a user is currently connected"""
        return user_id in self.active_connections
