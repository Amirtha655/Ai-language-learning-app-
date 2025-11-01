from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Dict, Any
from pydantic import BaseModel
from datetime import datetime, timedelta

from ..core.database import get_db
from ..models.user import User
from ..models.exercise import ExerciseAttempt, LearningSession
from ..services.rl_service import RLService
from .auth import get_current_user

router = APIRouter()

class ProgressResponse(BaseModel):
    total_exercises: int
    accuracy: float
    avg_difficulty: float
    time_spent: float
    progress_trend: List[Dict[str, Any]]
    weak_areas: Dict[str, int]

class BadgeResponse(BaseModel):
    id: str
    title: str
    description: str
    icon: str
    earned_at: datetime
    rarity: str

class LeaderboardEntry(BaseModel):
    username: str
    total_points: int
    current_streak: int
    rank: int

@router.get("/user/{user_id}", response_model=ProgressResponse)
async def get_user_progress(
    user_id: int,
    days: int = 7,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user progress analytics"""
    
    # Ensure user can only access their own progress or is admin
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    rl_service = RLService(db)
    analytics = rl_service.get_user_analytics(user_id, days)
    
    return ProgressResponse(**analytics)

@router.get("/analytics/{user_id}")
async def get_detailed_analytics(
    user_id: int,
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get detailed learning analytics"""
    
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Get session statistics
    sessions = db.query(LearningSession).filter(
        LearningSession.user_id == user_id,
        LearningSession.start_time >= start_date
    ).all()
    
    # Calculate metrics
    total_sessions = len(sessions)
    avg_session_length = 0
    total_exercises = 0
    total_correct = 0
    
    if sessions:
        session_lengths = []
        for session in sessions:
            if session.end_time:
                length = (session.end_time - session.start_time).total_seconds() / 60
                session_lengths.append(length)
            total_exercises += session.total_exercises
            total_correct += session.correct_answers
        
        if session_lengths:
            avg_session_length = sum(session_lengths) / len(session_lengths)
    
    # Get difficulty progression
    attempts = db.query(ExerciseAttempt).filter(
        ExerciseAttempt.user_id == user_id,
        ExerciseAttempt.created_at >= start_date
    ).order_by(ExerciseAttempt.created_at).all()
    
    difficulty_progression = []
    if attempts:
        for i in range(0, len(attempts), max(1, len(attempts) // 10)):
            attempt = attempts[i]
            difficulty_progression.append({
                "date": attempt.created_at.isoformat(),
                "difficulty": attempt.difficulty_at_attempt
            })
    
    return {
        "total_sessions": total_sessions,
        "avg_session_length": avg_session_length,
        "total_exercises": total_exercises,
        "overall_accuracy": total_correct / max(total_exercises, 1),
        "difficulty_progression": difficulty_progression,
        "learning_velocity": total_exercises / max(days, 1)  # exercises per day
    }

@router.get("/badges/{user_id}", response_model=List[BadgeResponse])
async def get_user_badges(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's earned badges"""
    
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Generate badges based on user achievements
    badges = []
    
    # Streak badges
    if user.current_streak >= 7:
        badges.append({
            "id": "week_streak",
            "title": "Week Warrior",
            "description": "Maintained a 7-day learning streak",
            "icon": "🔥",
            "earned_at": datetime.utcnow(),
            "rarity": "common"
        })
    
    if user.current_streak >= 30:
        badges.append({
            "id": "month_streak",
            "title": "Monthly Master",
            "description": "Maintained a 30-day learning streak",
            "icon": "🏆",
            "earned_at": datetime.utcnow(),
            "rarity": "rare"
        })
    
    # Points badges
    if user.total_points >= 1000:
        badges.append({
            "id": "thousand_points",
            "title": "Point Collector",
            "description": "Earned 1,000 total points",
            "icon": "💎",
            "earned_at": datetime.utcnow(),
            "rarity": "uncommon"
        })
    
    # Accuracy badges
    recent_attempts = db.query(ExerciseAttempt).filter(
        ExerciseAttempt.user_id == user_id
    ).order_by(desc(ExerciseAttempt.created_at)).limit(20).all()
    
    if recent_attempts:
        accuracy = sum(1 for a in recent_attempts if a.is_correct) / len(recent_attempts)
        if accuracy >= 0.9:
            badges.append({
                "id": "accuracy_master",
                "title": "Accuracy Master",
                "description": "Achieved 90%+ accuracy in recent exercises",
                "icon": "🎯",
                "earned_at": datetime.utcnow(),
                "rarity": "epic"
            })
    
    return badges

@router.get("/leaderboard/{language}", response_model=List[LeaderboardEntry])
async def get_leaderboard(
    language: str,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get leaderboard for a specific language"""
    
    users = db.query(User).filter(
        User.target_language == language,
        User.is_active == True
    ).order_by(
        desc(User.total_points),
        desc(User.current_streak)
    ).limit(limit).all()
    
    leaderboard = []
    for rank, user in enumerate(users, 1):
        leaderboard.append({
            "username": user.username,
            "total_points": user.total_points,
            "current_streak": user.current_streak,
            "rank": rank
        })
    
    return leaderboard

@router.post("/update/{user_id}")
async def update_user_progress(
    user_id: int,
    progress_data: Dict[str, Any],
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user progress manually"""
    
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Update allowed fields
    if "proficiency_level" in progress_data:
        user.proficiency_level = progress_data["proficiency_level"]
    
    if "target_language" in progress_data:
        user.target_language = progress_data["target_language"]
    
    db.commit()
    
    return {"message": "Progress updated successfully"}

@router.get("/streaks/global")
async def get_global_streaks(
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get global streak leaderboard"""
    
    users = db.query(User).filter(
        User.is_active == True
    ).order_by(desc(User.current_streak)).limit(limit).all()
    
    streaks = []
    for rank, user in enumerate(users, 1):
        streaks.append({
            "username": user.username,
            "current_streak": user.current_streak,
            "longest_streak": user.longest_streak,
            "rank": rank
        })
    
    return {"streaks": streaks}
