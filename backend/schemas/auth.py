"""Auth-related Pydantic schemas."""
from pydantic import BaseModel, EmailStr, Field
from typing import Literal, Optional


class RegisterRequest(BaseModel):
    """Registration request (REQ-1)."""

    email: EmailStr
    password: str = Field(..., min_length=8, max_length=64)
    name: str | None = None
    role: str = "Learner"


class LoginRequest(BaseModel):
    """Login request."""

    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    """JWT token response."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int  # seconds


class RefreshRequest(BaseModel):
    """Refresh token request."""

    refresh_token: str


class UserResponse(BaseModel):
    """User profile response — full learning profile."""

    email: str
    name: str | None
    role: str
    profile_picture: str | None
    # Learning profile fields
    dyslexia_type: Optional[Literal["phonological", "surface", "rapid_naming", "double_deficit", "unspecified"]] = "unspecified"
    learning_capacity: Optional[Literal["beginner", "developing", "proficient", "advanced"]] = "developing"
    preferred_font: Optional[Literal["OpenDyslexic", "Arial", "Calibri", "ComicSans", "Inter"]] = "OpenDyslexic"
    preferred_simplification_level: Optional[Literal["Easy", "Medium", "Hard"]] = "Medium"
    grade: Optional[int] = 5
    weekly_goal_docs: Optional[int] = 3
    weekly_goal_wpm: Optional[int] = 100
    reading_speed_wpm: Optional[int] = None  # words per minute, measured by the app
    streak_days: Optional[int] = 0
    total_documents_read: Optional[int] = 0
    accessibility_zoom: Optional[float] = 1.0
    dark_mode: Optional[bool] = False
    tts_voice: Optional[Literal["female", "male"]] = "female"
    tts_speed: Optional[float] = 1.0
    bio: Optional[str] = None


class UpdateProfileRequest(BaseModel):
    """Update user profile — all fields optional."""

    name: Optional[str] = None
    dyslexia_type: Optional[Literal["phonological", "surface", "rapid_naming", "double_deficit", "unspecified"]] = None
    learning_capacity: Optional[Literal["beginner", "developing", "proficient", "advanced"]] = None
    preferred_font: Optional[Literal["OpenDyslexic", "Arial", "Calibri", "ComicSans", "Inter"]] = None
    preferred_simplification_level: Optional[Literal["Easy", "Medium", "Hard"]] = None
    grade: Optional[int] = None
    weekly_goal_docs: Optional[int] = None
    weekly_goal_wpm: Optional[int] = None
    accessibility_zoom: Optional[float] = None
    dark_mode: Optional[bool] = None
    tts_voice: Optional[Literal["female", "male"]] = None
    tts_speed: Optional[float] = None
    bio: Optional[str] = None
