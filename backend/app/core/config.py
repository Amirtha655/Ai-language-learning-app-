from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    # Database - Using SQLite for development without Docker
    DATABASE_URL: str = "sqlite:///./langlearn.db"
    
    # Redis - Disabled for development without Docker
    REDIS_URL: str = "redis://localhost:6379"
    
    # JWT
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # RL Model Settings
    RL_MODEL_PATH: str = "./models"
    RL_UPDATE_FREQUENCY: int = 100  # Update model every N interactions
    
    # Speech Recognition
    SPEECH_API_KEY: Optional[str] = None
    
    # Environment
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    
    class Config:
        env_file = ".env"

settings = Settings()
