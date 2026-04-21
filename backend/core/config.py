"""Application configuration from environment variables."""
import os
from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings."""

    # App
    APP_NAME: str = "ReadEase Dyslexic Assistance"
    DEBUG: bool = False
    SECRET_KEY: str = "dev-secret-change-in-production"
    GEMINI_API_KEY: Optional[str] = None
    GROQ_API_KEY: Optional[str] = None

    # Database
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "readease_db"

    # JWT
    JWT_ALGORITHM: str = "RS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 24 * 60  # 24 hours
    JWT_REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    JWT_PRIVATE_KEY: Optional[str] = None
    JWT_PUBLIC_KEY: Optional[str] = None

    # Argon2id (SRS 5.3: 1GB memory, 3 iterations, 4 parallelism)
    # Use 64MB for dev to avoid slow hashing; set 1024*1024 for production
    ARGON2_MEMORY_COST: int = 64 * 1024  # 64MB dev; 1GB for production
    ARGON2_TIME_COST: int = 3
    ARGON2_PARALLELISM: int = 4

    # Google OAuth
    GOOGLE_CLIENT_ID: Optional[str] = None
    GOOGLE_CLIENT_SECRET: Optional[str] = None
    GOOGLE_REDIRECT_URI: str = "http://localhost:8000/api/auth/google/callback"
    FRONTEND_URL: str = "http://localhost:3000"

    # Rate limiting (SRS: 100 req/min per IP)
    RATE_LIMIT_PER_MINUTE: int = 100

    # Security
    ACCOUNT_LOCKOUT_ATTEMPTS: int = 5
    ACCOUNT_LOCKOUT_MINUTES: int = 15
    SESSION_TIMEOUT_MINUTES: int = 15

    # File upload
    MAX_PDF_SIZE_MB: int = 50
    MAX_CONTENT_LENGTH: int = 50 * 1024 * 1024  # 50MB

    # CORS
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
