from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Dict, List, Optional
import numpy as np
from datetime import datetime, timedelta

from ..models.user import User
from ..models.exercise import ExerciseAttempt, LearningSession
from ..rl.rl_agent import RLAgent, RLState, AdaptiveDifficultyManager, FeedbackGenerator

class RLService:
    """Service class for RL operations"""
    
    def __init__(self, db: Session):
        self.db = db
        self.agent = RLAgent()
        self.difficulty_manager = AdaptiveDifficultyManager()
        self.feedback_generator = FeedbackGenerator()
    
    async def get_user_state(self, user_id: int) -> RLState:
        """Get current learning state for a user"""
        
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise ValueError(f"User {user_id} not found")
        
        # Get recent attempts (last 20)
        recent_attempts = self.db.query(ExerciseAttempt).filter(
            ExerciseAttempt.user_id == user_id
        ).order_by(desc(ExerciseAttempt.created_at)).limit(20).all()
        
        # Calculate recent accuracy
        if recent_attempts:
            recent_accuracy = sum(1 for attempt in recent_attempts if attempt.is_correct) / len(recent_attempts)
            avg_response_time = np.mean([attempt.response_time or 30 for attempt in recent_attempts])
        else:
            recent_accuracy = 0.5  # Default
            avg_response_time = 30.0
        
        # Analyze mistake patterns
        mistake_pattern = self._analyze_mistake_patterns(recent_attempts)
        
        # Get current session progress
        current_session = self.db.query(LearningSession).filter(
            LearningSession.user_id == user_id,
            LearningSession.end_time.is_(None)
        ).first()
        
        session_progress = 0.0
        if current_session:
            session_attempts = len([a for a in recent_attempts if a.session_id == current_session.id])
            session_progress = min(session_attempts / 10.0, 1.0)  # Normalize to 10 exercises per session
        
        # Estimate fatigue level based on session duration and performance
        fatigue_level = self._estimate_fatigue_level(user_id, current_session)
        
        return RLState(
            user_id=user_id,
            current_difficulty=user.current_difficulty,
            recent_accuracy=recent_accuracy,
            response_time_avg=avg_response_time,
            streak_count=user.current_streak,
            mistake_pattern=mistake_pattern,
            session_progress=session_progress,
            fatigue_level=fatigue_level
        )
    
    def _analyze_mistake_patterns(self, attempts: List[ExerciseAttempt]) -> Dict[str, int]:
        """Analyze patterns in user mistakes"""
        
        patterns = {
            "grammar": 0,
            "vocabulary": 0,
            "pronunciation": 0,
            "listening": 0
        }
        
        for attempt in attempts:
            if not attempt.is_correct and attempt.feedback_content:
                feedback_type = attempt.feedback_content.get("type", "")
                if "grammar" in feedback_type.lower():
                    patterns["grammar"] += 1
                elif "vocabulary" in feedback_type.lower():
                    patterns["vocabulary"] += 1
                elif "pronunciation" in feedback_type.lower():
                    patterns["pronunciation"] += 1
                elif "listening" in feedback_type.lower():
                    patterns["listening"] += 1
        
        return patterns
    
    def _estimate_fatigue_level(self, user_id: int, current_session: Optional[LearningSession]) -> float:
        """Estimate user fatigue based on session duration and performance trends"""
        
        if not current_session:
            return 0.0
        
        # Calculate session duration
        session_duration = (datetime.utcnow() - current_session.start_time).total_seconds() / 60.0  # minutes
        
        # Get performance trend within session
        session_attempts = self.db.query(ExerciseAttempt).filter(
            ExerciseAttempt.session_id == current_session.id
        ).order_by(ExerciseAttempt.created_at).all()
        
        if len(session_attempts) < 3:
            return min(session_duration / 30.0, 1.0)  # Base fatigue on duration only
        
        # Calculate performance decline
        first_half = session_attempts[:len(session_attempts)//2]
        second_half = session_attempts[len(session_attempts)//2:]
        
        first_accuracy = sum(1 for a in first_half if a.is_correct) / len(first_half)
        second_accuracy = sum(1 for a in second_half if a.is_correct) / len(second_half)
        
        performance_decline = max(0, first_accuracy - second_accuracy)
        
        # Combine duration and performance factors
        duration_fatigue = min(session_duration / 30.0, 1.0)  # 30 minutes = full fatigue
        performance_fatigue = performance_decline * 2  # Scale performance decline
        
        return min(duration_fatigue + performance_fatigue, 1.0)
    
    def get_user_analytics(self, user_id: int, days: int = 7) -> Dict:
        """Get user learning analytics for the past N days"""
        
        start_date = datetime.utcnow() - timedelta(days=days)
        
        attempts = self.db.query(ExerciseAttempt).filter(
            ExerciseAttempt.user_id == user_id,
            ExerciseAttempt.created_at >= start_date
        ).all()
        
        if not attempts:
            return {
                "total_exercises": 0,
                "accuracy": 0,
                "avg_difficulty": 0,
                "time_spent": 0,
                "progress_trend": []
            }
        
        # Calculate metrics
        total_exercises = len(attempts)
        accuracy = sum(1 for a in attempts if a.is_correct) / total_exercises
        avg_difficulty = np.mean([a.difficulty_at_attempt for a in attempts])
        total_time = sum(a.response_time or 0 for a in attempts) / 60.0  # minutes
        
        # Calculate daily progress trend
        daily_progress = {}
        for attempt in attempts:
            date_key = attempt.created_at.date()
            if date_key not in daily_progress:
                daily_progress[date_key] = {"correct": 0, "total": 0}
            
            daily_progress[date_key]["total"] += 1
            if attempt.is_correct:
                daily_progress[date_key]["correct"] += 1
        
        progress_trend = [
            {
                "date": str(date),
                "accuracy": data["correct"] / data["total"] if data["total"] > 0 else 0,
                "exercises": data["total"]
            }
            for date, data in sorted(daily_progress.items())
        ]
        
        return {
            "total_exercises": total_exercises,
            "accuracy": accuracy,
            "avg_difficulty": avg_difficulty,
            "time_spent": total_time,
            "progress_trend": progress_trend,
            "weak_areas": self._analyze_mistake_patterns(attempts)
        }
