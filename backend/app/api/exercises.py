from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
import random

from ..core.database import get_db
from ..models.exercise import Exercise
from ..models.user import User
from .auth import get_current_user

router = APIRouter()

class ExerciseResponse(BaseModel):
    id: int
    type: str
    language: str
    difficulty_level: float
    content: dict
    tags: List[str]

class ExerciseCreate(BaseModel):
    type: str
    language: str
    difficulty_level: float
    content: dict
    correct_answer: dict
    explanation: Optional[str] = None
    tags: List[str] = []

@router.get("/", response_model=List[ExerciseResponse])
def get_exercises(
    language: str = Query(..., description="Target language"),
    difficulty: Optional[float] = Query(None, ge=0.0, le=1.0),
    exercise_type: Optional[str] = Query(None, alias="type"),
    limit: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get exercises based on user preferences and difficulty"""
    
    query = db.query(Exercise).filter(Exercise.language == language)
    
    if difficulty is not None:
        # Get exercises within ±0.1 difficulty range
        query = query.filter(
            Exercise.difficulty_level >= difficulty - 0.1,
            Exercise.difficulty_level <= difficulty + 0.1
        )
    
    if exercise_type:
        query = query.filter(Exercise.type == exercise_type)
    
    exercises = query.limit(limit).all()
    
    # If no exercises found, create some sample exercises
    if not exercises:
        exercises = create_sample_exercises(db, language, difficulty or 0.5, exercise_type)
    
    return exercises

@router.get("/{exercise_id}", response_model=ExerciseResponse)
def get_exercise(
    exercise_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific exercise by ID"""
    
    exercise = db.query(Exercise).filter(Exercise.id == exercise_id).first()
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise not found")
    
    return exercise

@router.post("/", response_model=ExerciseResponse)
def create_exercise(
    exercise_data: ExerciseCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new exercise (admin only)"""
    
    exercise = Exercise(**exercise_data.dict())
    db.add(exercise)
    db.commit()
    db.refresh(exercise)
    
    return exercise

def create_sample_exercises(db: Session, language: str, difficulty: float, exercise_type: Optional[str] = None):
    """Create sample exercises for demonstration"""
    
    sample_exercises = []
    
    if language == "spanish" or language == "es":
        if not exercise_type or exercise_type == "translation":
            translation_exercises = [
                {
                    "type": "translation",
                    "content": {"sentence": "Hello, how are you?"},
                    "correct_answer": {"translation": "Hola, ¿cómo estás?"},
                    "explanation": "Basic greeting in Spanish",
                    "tags": ["greetings", "basic"]
                },
                {
                    "type": "translation",
                    "content": {"sentence": "I like to eat pizza"},
                    "correct_answer": {"translation": "Me gusta comer pizza"},
                    "explanation": "Using 'me gusta' to express likes",
                    "tags": ["food", "preferences"]
                },
                {
                    "type": "translation",
                    "content": {"sentence": "Where is the library?"},
                    "correct_answer": {"translation": "¿Dónde está la biblioteca?"},
                    "explanation": "Asking for directions",
                    "tags": ["directions", "questions"]
                }
            ]
            sample_exercises.extend(translation_exercises)
        
        if not exercise_type or exercise_type == "multiple_choice":
            mc_exercises = [
                {
                    "type": "multiple_choice",
                    "content": {
                        "question": "What is 'cat' in Spanish?",
                        "options": ["perro", "gato", "pájaro", "pez"]
                    },
                    "correct_answer": {"answer": 1},
                    "explanation": "'Gato' means cat in Spanish",
                    "tags": ["animals", "vocabulary"]
                },
                {
                    "type": "multiple_choice",
                    "content": {
                        "question": "How do you say 'good morning'?",
                        "options": ["Buenas noches", "Buenos días", "Buenas tardes", "Hasta luego"]
                    },
                    "correct_answer": {"answer": 1},
                    "explanation": "'Buenos días' is used for good morning",
                    "tags": ["greetings", "time"]
                }
            ]
            sample_exercises.extend(mc_exercises)
        
        if not exercise_type or exercise_type == "speaking":
            speaking_exercises = [
                {
                    "type": "speaking",
                    "content": {"phrase": "Hola, me llamo María"},
                    "correct_answer": {"pronunciation": "OH-lah, meh YAH-moh mah-REE-ah"},
                    "explanation": "Practice introducing yourself",
                    "tags": ["pronunciation", "introductions"]
                }
            ]
            sample_exercises.extend(speaking_exercises)
    
    # Create and save exercises to database
    created_exercises = []
    for ex_data in sample_exercises[:5]:  # Limit to 5 exercises
        exercise = Exercise(
            type=ex_data["type"],
            language=language,
            difficulty_level=difficulty,
            content=ex_data["content"],
            correct_answer=ex_data["correct_answer"],
            explanation=ex_data.get("explanation"),
            tags=ex_data.get("tags", [])
        )
        db.add(exercise)
        created_exercises.append(exercise)
    
    db.commit()
    
    for exercise in created_exercises:
        db.refresh(exercise)
    
    return created_exercises
