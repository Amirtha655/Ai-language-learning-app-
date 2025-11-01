from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
import random

router = APIRouter()

class FeedbackRequest(BaseModel):
    user_answer: str
    correct_answer: str
    exercise_type: str = "translation"
    current_difficulty: float = 0.5
    user_id: Optional[str] = None

class DifficultyChange(BaseModel):
    from_level: str
    to_level: str
    from_numeric: int
    to_numeric: int

class FeedbackResponse(BaseModel):
    is_correct: bool
    message: str
    points: int
    encouragement: str
    difficulty_change: Optional[DifficultyChange] = None
    confidence: float
    hints: Optional[list[str]] = None

def calculate_similarity(answer: str, correct: str) -> float:
    """Calculate similarity between user answer and correct answer"""
    answer_lower = answer.lower().strip()
    correct_lower = correct.lower().strip()
    
    if answer_lower == correct_lower:
        return 1.0
    
    # Simple word-based similarity
    answer_words = set(answer_lower.split())
    correct_words = set(correct_lower.split())
    
    if not correct_words:
        return 0.0
    
    intersection = answer_words.intersection(correct_words)
    return len(intersection) / len(correct_words)

def get_difficulty_level(numeric_level: int) -> str:
    """Convert numeric difficulty to string"""
    levels = {
        1: "Beginner", 2: "Beginner", 3: "Elementary",
        4: "Elementary", 5: "Intermediate", 6: "Intermediate",
        7: "Upper-Intermediate", 8: "Advanced", 9: "Advanced", 10: "Expert"
    }
    return levels.get(min(max(numeric_level, 1), 10), "Intermediate")

def generate_encouragement(is_correct: bool, similarity: float) -> str:
    """Generate encouraging message based on performance"""
    if is_correct:
        messages = [
            "Excellent work! You're mastering this language!",
            "Perfect! Your language skills are improving rapidly!",
            "Outstanding! Keep up the great progress!",
            "Fantastic! You're becoming more fluent every day!",
            "Brilliant! Your dedication is paying off!"
        ]
    elif similarity > 0.7:
        messages = [
            "Very close! You're almost there!",
            "Good attempt! Just a small adjustment needed.",
            "Nice try! You're on the right track!",
            "Great effort! You're getting better with each try!"
        ]
    elif similarity > 0.4:
        messages = [
            "Keep practicing! You're making progress!",
            "Don't give up! Learning takes time and patience.",
            "Good effort! Try focusing on the key words.",
            "You're learning! Each mistake helps you improve!"
        ]
    else:
        messages = [
            "Don't worry! Every expert was once a beginner.",
            "Keep going! Language learning is a journey.",
            "Stay positive! You're building your skills step by step.",
            "Practice makes perfect! You're doing great!"
        ]
    
    return random.choice(messages)

def generate_hints(user_answer: str, correct_answer: str, exercise_type: str) -> list[str]:
    """Generate helpful hints for incorrect answers"""
    hints = []
    
    if exercise_type == "translation":
        if len(user_answer.split()) != len(correct_answer.split()):
            hints.append("Check if you have the right number of words")
        
        hints.extend([
            "Pay attention to verb conjugations",
            "Consider the gender of nouns",
            "Check your word order"
        ])
    
    return hints[:2]  # Return max 2 hints

@router.post("/evaluate", response_model=FeedbackResponse)
async def evaluate_answer(request: FeedbackRequest):
    """
    Evaluate user answer and provide real-time feedback with RL-style adaptation
    """
    try:
        # Calculate answer similarity
        similarity = calculate_similarity(request.user_answer, request.correct_answer)
        is_correct = similarity >= 0.9  # 90% similarity threshold
        
        # Calculate points based on performance
        if is_correct:
            points = int(15 * (1 + request.current_difficulty))
        else:
            points = max(1, int(5 * similarity))
        
        # Determine difficulty adjustment
        difficulty_change = None
        new_difficulty = request.current_difficulty
        
        if is_correct and similarity == 1.0:
            # Perfect answer - increase difficulty
            new_difficulty = min(1.0, request.current_difficulty + 0.1)
            if new_difficulty != request.current_difficulty:
                old_level = int(request.current_difficulty * 10) + 1
                new_level = int(new_difficulty * 10) + 1
                difficulty_change = DifficultyChange(
                    from_level=get_difficulty_level(old_level),
                    to_level=get_difficulty_level(new_level),
                    from_numeric=old_level,
                    to_numeric=new_level
                )
        elif not is_correct and similarity < 0.5:
            # Poor answer - decrease difficulty slightly
            new_difficulty = max(0.1, request.current_difficulty - 0.05)
            if new_difficulty != request.current_difficulty:
                old_level = int(request.current_difficulty * 10) + 1
                new_level = int(new_difficulty * 10) + 1
                difficulty_change = DifficultyChange(
                    from_level=get_difficulty_level(old_level),
                    to_level=get_difficulty_level(new_level),
                    from_numeric=old_level,
                    to_numeric=new_level
                )
        
        # Generate feedback message
        if is_correct:
            message = "Perfect translation!"
        else:
            message = f"The correct answer is: '{request.correct_answer}'"
        
        # Generate encouragement
        encouragement = generate_encouragement(is_correct, similarity)
        
        # Generate hints for incorrect answers
        hints = None if is_correct else generate_hints(
            request.user_answer, 
            request.correct_answer, 
            request.exercise_type
        )
        
        return FeedbackResponse(
            is_correct=is_correct,
            message=message,
            points=points,
            encouragement=encouragement,
            difficulty_change=difficulty_change,
            confidence=similarity,
            hints=hints
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Feedback evaluation error: {str(e)}")

@router.post("/batch-evaluate")
async def batch_evaluate(requests: list[FeedbackRequest]):
    """
    Evaluate multiple answers at once
    """
    results = []
    
    for request in requests:
        try:
            result = await evaluate_answer(request)
            results.append(result)
        except Exception as e:
            results.append({
                "error": str(e),
                "is_correct": False,
                "points": 0
            })
    
    return {"evaluations": results}

@router.get("/encouragement")
async def get_random_encouragement():
    """
    Get random encouragement message
    """
    messages = [
        "You're doing great! Keep learning!",
        "Every mistake is a step towards fluency!",
        "Your dedication to learning is inspiring!",
        "Progress, not perfection, is the goal!",
        "You're building amazing language skills!"
    ]
    
    return {"message": random.choice(messages)}
