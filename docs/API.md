# API Documentation

## Base URL
- Development: `http://localhost:8000`
- Production: `https://your-domain.com`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### Authentication

#### POST /api/auth/register
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "native_language": "english",
  "target_language": "spanish"
}
```

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "username",
  "native_language": "english",
  "target_language": "spanish",
  "proficiency_level": "beginner",
  "total_points": 0,
  "current_streak": 0,
  "longest_streak": 0
}
```

#### POST /api/auth/login
Login user and get JWT token.

**Request Body:**
```json
{
  "username": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer"
}
```

#### GET /api/auth/profile
Get current user profile (requires authentication).

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "username",
  "native_language": "english",
  "target_language": "spanish",
  "proficiency_level": "intermediate",
  "total_points": 1250,
  "current_streak": 7,
  "longest_streak": 15
}
```

### Exercises

#### GET /api/exercises
Get exercises based on filters.

**Query Parameters:**
- `language` (required): Target language
- `difficulty` (optional): Difficulty level (0.0-1.0)
- `type` (optional): Exercise type (translation, multiple_choice, speaking, listening)
- `limit` (optional): Number of exercises (default: 10, max: 50)

**Response:**
```json
[
  {
    "id": 1,
    "type": "translation",
    "language": "spanish",
    "difficulty_level": 0.5,
    "content": {
      "sentence": "Hello, how are you?"
    },
    "tags": ["greetings", "basic"]
  }
]
```

#### GET /api/exercises/{exercise_id}
Get a specific exercise by ID.

**Response:**
```json
{
  "id": 1,
  "type": "translation",
  "language": "spanish",
  "difficulty_level": 0.5,
  "content": {
    "sentence": "Hello, how are you?"
  },
  "tags": ["greetings", "basic"]
}
```

### Reinforcement Learning

#### POST /api/rl/process-response
Process user response and get RL decision.

**Request Body:**
```json
{
  "user_id": 1,
  "exercise_id": 1,
  "session_id": 1,
  "user_answer": {"translation": "Hola, ¿cómo estás?"},
  "is_correct": true,
  "response_time": 15.5,
  "mistake_context": {
    "type": "grammar",
    "skill": "translation"
  }
}
```

**Response:**
```json
{
  "action": "increase_difficulty",
  "new_difficulty": 0.6,
  "feedback": {
    "type": "encouragement",
    "content": "Great job! You're making excellent progress!",
    "animation": "celebration"
  },
  "reward": 1.2
}
```

#### GET /api/rl/user-state/{user_id}
Get current learning state for a user.

**Response:**
```json
{
  "user_id": 1,
  "current_difficulty": 0.6,
  "recent_accuracy": 0.85,
  "response_time_avg": 18.3,
  "streak_count": 7,
  "mistake_pattern": {
    "grammar": 2,
    "vocabulary": 1,
    "pronunciation": 0,
    "listening": 1
  },
  "session_progress": 0.4,
  "fatigue_level": 0.2
}
```

#### POST /api/rl/start-session/{user_id}
Start a new learning session.

**Response:**
```json
{
  "session_id": 123,
  "initial_difficulty": 0.5
}
```

#### POST /api/rl/end-session/{session_id}
End a learning session.

**Response:**
```json
{
  "session_summary": {
    "total_exercises": 10,
    "accuracy": 0.8,
    "difficulty_change": 0.1,
    "points_earned": 85
  }
}
```

#### GET /api/rl/recommendations/{user_id}
Get personalized learning recommendations.

**Response:**
```json
{
  "recommendations": [
    {
      "type": "focus_area",
      "title": "Grammar Practice",
      "description": "Focus on grammar exercises to improve accuracy",
      "priority": "high"
    },
    {
      "type": "difficulty",
      "title": "Ready for Challenge",
      "description": "You're doing great! Try some harder exercises",
      "priority": "low"
    }
  ]
}
```

### Progress

#### GET /api/progress/user/{user_id}
Get user progress analytics.

**Query Parameters:**
- `days` (optional): Number of days to analyze (default: 7)

**Response:**
```json
{
  "total_exercises": 150,
  "accuracy": 0.82,
  "avg_difficulty": 0.65,
  "time_spent": 320.5,
  "progress_trend": [
    {
      "date": "2024-01-01",
      "accuracy": 0.8,
      "exercises": 10
    }
  ],
  "weak_areas": {
    "grammar": 5,
    "vocabulary": 2,
    "pronunciation": 1,
    "listening": 3
  }
}
```

#### GET /api/progress/badges/{user_id}
Get user's earned badges.

**Response:**
```json
[
  {
    "id": "week_streak",
    "title": "Week Warrior",
    "description": "Maintained a 7-day learning streak",
    "icon": "🔥",
    "earned_at": "2024-01-07T10:00:00Z",
    "rarity": "common"
  }
]
```

#### GET /api/progress/leaderboard/{language}
Get leaderboard for a specific language.

**Query Parameters:**
- `limit` (optional): Number of entries (default: 10)

**Response:**
```json
[
  {
    "username": "learner123",
    "total_points": 2500,
    "current_streak": 15,
    "rank": 1
  }
]
```

## WebSocket Events

### Connection
Connect to: `ws://localhost:8000/ws/{user_id}`

### Events

#### rl_feedback
Real-time RL feedback.
```json
{
  "type": "rl_feedback",
  "timestamp": 1704628800,
  "data": {
    "type": "hint",
    "content": "Try focusing on the verb conjugation rule.",
    "visual_cue": "highlight_error"
  }
}
```

#### difficulty_update
Difficulty level change notification.
```json
{
  "type": "difficulty_update",
  "old_difficulty": 0.5,
  "new_difficulty": 0.6,
  "change": 0.1
}
```

#### achievement
Achievement/badge notification.
```json
{
  "type": "achievement",
  "achievement": {
    "title": "Week Warrior",
    "description": "7-day streak achieved!",
    "icon": "🔥"
  },
  "animation": "celebration"
}
```

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Invalid request data"
}
```

### 401 Unauthorized
```json
{
  "detail": "Could not validate credentials"
}
```

### 403 Forbidden
```json
{
  "detail": "Access denied"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found"
}
```

### 422 Validation Error
```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error"
}
```

## Rate Limiting

- Authentication endpoints: 5 requests per minute
- Exercise endpoints: 100 requests per minute
- RL endpoints: 50 requests per minute
- Progress endpoints: 20 requests per minute

## SDK Examples

### JavaScript/TypeScript
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// Get exercises
const exercises = await api.get('/exercises', {
  params: { language: 'spanish', difficulty: 0.5 }
});

// Process response
const rlDecision = await api.post('/rl/process-response', {
  user_id: 1,
  exercise_id: 1,
  session_id: 1,
  user_answer: { translation: 'Hola' },
  is_correct: true,
  response_time: 10.5
});
```

### Python
```python
import requests

headers = {'Authorization': f'Bearer {token}'}

# Get exercises
response = requests.get(
    'http://localhost:8000/api/exercises',
    params={'language': 'spanish', 'difficulty': 0.5},
    headers=headers
)

# Process response
rl_response = requests.post(
    'http://localhost:8000/api/rl/process-response',
    json={
        'user_id': 1,
        'exercise_id': 1,
        'session_id': 1,
        'user_answer': {'translation': 'Hola'},
        'is_correct': True,
        'response_time': 10.5
    },
    headers=headers
)
```
