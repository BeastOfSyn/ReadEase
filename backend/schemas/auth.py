"""Auth-related Pydantic schemas."""
from pydantic import BaseModel, EmailStr, Field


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
    """User profile response."""

    email: str
    name: str | None
    role: str
    profile_picture: str | None
