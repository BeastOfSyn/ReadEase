"""User model and role definitions."""
from datetime import datetime
from typing import Literal

Role = Literal["Learner", "Educator", "Admin"]


def user_document(
    email: str,
    password_hash: str,
    role: Role = "Learner",
    *,
    google_id: str | None = None,
    name: str | None = None,
    profile_picture: str | None = None,
) -> dict:
    """Create user document for MongoDB."""
    doc = {
        "email": email.lower(),
        "password_hash": password_hash,
        "role": role,
        "failed_attempts": 0,
        "locked_until": None,
        "refresh_tokens": [],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        # Default Learning Profile
        "dyslexia_type": "unspecified",
        "learning_capacity": "developing",
        "preferred_font": "OpenDyslexic",
        "preferred_simplification_level": "Medium",
        "grade": 5,
        "weekly_goal_docs": 3,
        "weekly_goal_wpm": 100,
        "reading_speed_wpm": None,
        "streak_days": 0,
        "total_documents_read": 0,
        "accessibility_zoom": 1.0,
        "dark_mode": False,
        "tts_voice": "female",
        "tts_speed": 1.0,
        "bio": None,
    }
    if google_id:
        doc["google_id"] = google_id
    if name:
        doc["name"] = name
    if profile_picture:
        doc["profile_picture"] = profile_picture
    else:
        doc["profile_picture"] = f"https://avatars.dicebear.com/api/initials/{email[:2]}.svg?width=64&height=64"
    return doc
