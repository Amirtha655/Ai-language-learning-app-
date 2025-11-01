from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List
from pydantic import BaseModel
import numpy as np

from ..core.database import get_db
from ..models.user import User
from ..models.exercise import ExerciseAttempt, LearningSession
from ..rl.rl_agent import RLAgent, RLState, ActionType, AdaptiveDifficultyManager, FeedbackGenerator
from ..services.rl_service import RLService

router = APIRouter()

class UserResponse(BaseModel):
    user_id: int
    exercise_id: int
    session_id: int
    user_answer: Dict[str, Any]
    is_correct: bool
    response_time: float
    mistake_context: Dict[str, Any] = {}

class RLDecision(BaseModel):
    action: str
    new_difficulty: float
    feedback: Dict[str, Any]
    reward: float

@router.post("/process-response", response_model=RLDecision)
async def process_user_response(
    response: UserResponse,
    db: Session = Depends(get_db)
):
    """Process user response and return RL decision"""
    
    # Get user and current state
    user = db.query(User).filter(User.id == response.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Initialize RL service
    rl_service = RLService(db)
    
    # Get current learning state
    current_state = await rl_service.get_user_state(response.user_id)
    
    # Get RL decision
    action_idx = rl_service.agent.act(current_state.to_vector())
    action = list(ActionType)[action_idx]
    
    # Calculate reward
    reward = rl_service.difficulty_manager.calculate_reward(
        response.dict(), current_state, action
    )
    
    # Adjust difficulty if needed
    new_difficulty = rl_service.difficulty_manager.adjust_difficulty(
        current_state.current_difficulty, action
    )
    
    # Generate feedback
    feedback = rl_service.feedback_generator.generate_feedback(
        action, response.mistake_context
    )
    
    # Store the attempt
    attempt = ExerciseAttempt(
        user_id=response.user_id,
        exercise_id=response.exercise_id,
        session_id=response.session_id,
        user_answer=response.user_answer,
        is_correct=response.is_correct,
        response_time=response.response_time,
        difficulty_at_attempt=current_state.current_difficulty,
        reward_received=reward,
        feedback_type=action.value,
        feedback_content=feedback
    )
    db.add(attempt)
    
    # Update user difficulty
    user.current_difficulty = new_difficulty
    
    # Update points and streaks
    if response.is_correct:
        user.total_points += int(10 * new_difficulty)  # More points for harder exercises
        user.current_streak += 1
        user.longest_streak = max(user.longest_streak, user.current_streak)
    else:
        user.current_streak = 0
    
    db.commit()
    
    # Train the RL model (async in production)
    next_state = await rl_service.get_user_state(response.user_id)
    rl_service.agent.remember(
        current_state.to_vector(),
        action_idx,
        reward,
        next_state.to_vector(),
        False  # Not done with session
    )
    
    # Periodically train the model
    if len(rl_service.agent.memory) % 32 == 0:
        rl_service.agent.replay()
    
    return RLDecision(
        action=action.value,
        new_difficulty=new_difficulty,
        feedback=feedback,
        reward=reward
    )

@router.get("/user-state/{user_id}")
async def get_user_learning_state(
    user_id: int,
    db: Session = Depends(get_db)
):
    """Get current learning state for a user"""
    
    rl_service = RLService(db)
    state = await rl_service.get_user_state(user_id)
    
    return {
        "user_id": state.user_id,
        "current_difficulty": state.current_difficulty,
        "recent_accuracy": state.recent_accuracy,
        "response_time_avg": state.response_time_avg,
        "streak_count": state.streak_count,
        "mistake_pattern": state.mistake_pattern,
        "session_progress": state.session_progress,
        "fatigue_level": state.fatigue_level
    }

@router.post("/start-session/{user_id}")
async def start_learning_session(
    user_id: int,
    db: Session = Depends(get_db)
):
    """Start a new learning session"""
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    session = LearningSession(
        user_id=user_id,
        initial_difficulty=user.current_difficulty
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    
    return {"session_id": session.id, "initial_difficulty": user.current_difficulty}

@router.post("/end-session/{session_id}")
async def end_learning_session(
    session_id: int,
    db: Session = Depends(get_db)
):
    """End a learning session and update final metrics"""
    
    session = db.query(LearningSession).filter(LearningSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Calculate session metrics
    attempts = db.query(ExerciseAttempt).filter(
        ExerciseAttempt.session_id == session_id
    ).all()
    
    session.total_exercises = len(attempts)
    session.correct_answers = sum(1 for attempt in attempts if attempt.is_correct)
    session.final_difficulty = session.user.current_difficulty
    session.difficulty_adjustments = len([
        a for a in attempts 
        if a.feedback_type in [ActionType.INCREASE_DIFFICULTY.value, ActionType.DECREASE_DIFFICULTY.value]
    ])
    
    from datetime import datetime
    session.end_time = datetime.utcnow()
    
    db.commit()
    
    return {
        "session_summary": {
            "total_exercises": session.total_exercises,
            "accuracy": session.correct_answers / max(session.total_exercises, 1),
            "difficulty_change": session.final_difficulty - session.initial_difficulty,
            "points_earned": session.points_earned
        }
    }

@router.get("/recommendations/{user_id}")
async def get_learning_recommendations(
    user_id: int,
    db: Session = Depends(get_db)
):
    """Get personalized learning recommendations"""
    
    rl_service = RLService(db)
    state = await rl_service.get_user_state(user_id)
    
    recommendations = []
    
    # Analyze weak areas
    if state.mistake_pattern.get("grammar", 0) > 3:
        recommendations.append({
            "type": "focus_area",
            "title": "Grammar Practice",
            "description": "Focus on grammar exercises to improve accuracy",
            "priority": "high"
        })
    
    if state.mistake_pattern.get("vocabulary", 0) > 3:
        recommendations.append({
            "type": "focus_area",
            "title": "Vocabulary Building",
            "description": "Expand your vocabulary with targeted exercises",
            "priority": "medium"
        })
    
    # Difficulty recommendations
    if state.recent_accuracy > 0.8 and state.current_difficulty < 0.7:
        recommendations.append({
            "type": "difficulty",
            "title": "Ready for Challenge",
            "description": "You're doing great! Try some harder exercises",
            "priority": "low"
        })
    
    # Session timing recommendations
    if state.fatigue_level > 0.7:
        recommendations.append({
            "type": "break",
            "title": "Take a Break",
            "description": "Consider taking a short break to maintain focus",
            "priority": "high"
        })
    
    return {"recommendations": recommendations}

@router.post("/update-model")
async def trigger_model_update(db: Session = Depends(get_db)):
    """Manually trigger RL model training update"""
    
    rl_service = RLService(db)
    
    # Perform batch training
    if len(rl_service.agent.memory) > 100:
        for _ in range(10):  # Multiple training iterations
            rl_service.agent.replay(batch_size=64)
        
        # Update target network
        rl_service.agent.update_target_network()
        
        return {"status": "Model updated successfully"}
    
    return {"status": "Insufficient data for training"}
