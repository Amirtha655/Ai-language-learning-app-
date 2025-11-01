from sqlalchemy import Column, Integer, String, DateTime, Float, Boolean, JSON, ForeignKey, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..core.database import Base

class Exercise(Base):
    __tablename__ = "exercises"
    
    id = Column(Integer, primary_key=True, index=True)
    type = Column(String, nullable=False)  # translation, multiple_choice, speaking, listening
    language = Column(String, nullable=False)
    difficulty_level = Column(Float, nullable=False)  # 0.0 to 1.0
    content = Column(JSON, nullable=False)  # Exercise content and options
    correct_answer = Column(JSON, nullable=False)
    explanation = Column(Text)
    tags = Column(JSON, default=list)  # Grammar topics, vocabulary themes
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    attempts = relationship("ExerciseAttempt", back_populates="exercise")

class ExerciseAttempt(Base):
    __tablename__ = "exercise_attempts"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    exercise_id = Column(Integer, ForeignKey("exercises.id"), nullable=False)
    session_id = Column(Integer, ForeignKey("learning_sessions.id"), nullable=False)
    
    user_answer = Column(JSON, nullable=False)
    is_correct = Column(Boolean, nullable=False)
    response_time = Column(Float)  # Time in seconds
    difficulty_at_attempt = Column(Float, nullable=False)
    
    # RL feedback
    reward_received = Column(Float)
    feedback_type = Column(String)  # hint, micro_lesson, drill, encouragement
    feedback_content = Column(JSON)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User")
    exercise = relationship("Exercise", back_populates="attempts")
    session = relationship("LearningSession", back_populates="attempts")

class LearningSession(Base):
    __tablename__ = "learning_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    start_time = Column(DateTime(timezone=True), server_default=func.now())
    end_time = Column(DateTime(timezone=True))
    total_exercises = Column(Integer, default=0)
    correct_answers = Column(Integer, default=0)
    points_earned = Column(Integer, default=0)
    
    # RL state tracking
    initial_difficulty = Column(Float)
    final_difficulty = Column(Float)
    difficulty_adjustments = Column(Integer, default=0)
    
    # Relationships
    user = relationship("User", back_populates="sessions")
    attempts = relationship("ExerciseAttempt", back_populates="session")
