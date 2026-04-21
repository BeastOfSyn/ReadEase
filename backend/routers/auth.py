"""Authentication router: register, login, JWT, Google OAuth (REQ-1 to REQ-5)."""
import re
import secrets
from datetime import datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status, Request
from bson import ObjectId

from core.config import settings
from core.database import get_db
from core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_refresh_token_id,
)
from dependencies import get_current_user
from models.user import user_document
from schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    RefreshRequest,
    UserResponse,
    UpdateProfileRequest,
)

router = APIRouter(prefix="/auth", tags=["auth"])

# Email validation regex
EMAIL_REGEX = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")


@router.post("/register", response_model=TokenResponse)
async def register(
    request: Request,
    data: RegisterRequest,
    db=Depends(get_db),
):
    """REQ-1: Email/password registration with validation."""
    email = data.email.lower()
    if not EMAIL_REGEX.match(email):
        raise HTTPException(400, "Invalid email format")

    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")

    password_hash = hash_password(data.password)
    role = data.role if data.role in ("Learner", "Educator", "Admin") else "Learner"

    user_doc = user_document(
        email=email,
        password_hash=password_hash,
        role=role,
        name=data.name,
    )
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)

    access_token = create_access_token(user_id, role)
    refresh_id = generate_refresh_token_id()
    refresh_token = create_refresh_token(user_id)

    await db.users.update_one(
        {"_id": result.inserted_id},
        {"$push": {"refresh_tokens": {"id": refresh_id, "token": refresh_token}}},
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.post("/login", response_model=TokenResponse)
async def login(
    request: Request,
    data: LoginRequest,
    db=Depends(get_db),
):
    """Login with email/password. REQ-5: Account lockout after 5 failed attempts."""
    email = data.email.lower()
    user = await db.users.find_one({"email": email})

    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")

    # Check lockout (REQ-5.3)
    if user.get("locked_until"):
        if datetime.utcnow() < user["locked_until"]:
            raise HTTPException(
                status.HTTP_403_FORBIDDEN,
                "Account locked. Try again in 15 minutes.",
            )
        await db.users.update_one(
            {"_id": user["_id"]},
            {"$unset": {"locked_until": ""}, "$set": {"failed_attempts": 0}},
        )

    if not verify_password(data.password, user["password_hash"]):
        failed = (user.get("failed_attempts") or 0) + 1
        update = {"$set": {"failed_attempts": failed, "updated_at": datetime.utcnow()}}
        if failed >= settings.ACCOUNT_LOCKOUT_ATTEMPTS:
            update["$set"]["locked_until"] = datetime.utcnow() + timedelta(
                minutes=settings.ACCOUNT_LOCKOUT_MINUTES
            )
        await db.users.update_one({"_id": user["_id"]}, update)
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")

    # Reset failed attempts on success
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"failed_attempts": 0, "updated_at": datetime.utcnow()}},
    )

    user_id = str(user["_id"])
    role = user.get("role", "Learner")
    access_token = create_access_token(user_id, role)
    refresh_token = create_refresh_token(user_id)
    refresh_id = generate_refresh_token_id()

    await db.users.update_one(
        {"_id": user["_id"]},
        {"$push": {"refresh_tokens": {"id": refresh_id, "token": refresh_token}}},
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    data: RefreshRequest,
    db=Depends(get_db),
):
    """Refresh access token using refresh token."""
    payload = decode_token(data.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid refresh token")

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid token")

    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "User not found")

    # Verify refresh token is in stored list (optional: could use token rotation)
    tokens = user.get("refresh_tokens", [])
    if not any(t.get("token") == data.refresh_token for t in tokens):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Refresh token revoked")

    role = user.get("role", "Learner")
    access_token = create_access_token(user_id, role)
    new_refresh = create_refresh_token(user_id)

    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh,
        expires_in=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.get("/me", response_model=UserResponse)
async def get_me(user: dict = Depends(get_current_user)):
    """Get current user profile."""
    return UserResponse(
        email=user["email"],
        name=user.get("name"),
        role=user["role"],
        profile_picture=user.get("profile_picture"),
        dyslexia_type=user.get("dyslexia_type", "unspecified"),
        learning_capacity=user.get("learning_capacity", "developing"),
        preferred_font=user.get("preferred_font", "OpenDyslexic"),
        preferred_simplification_level=user.get("preferred_simplification_level", "Medium"),
        grade=user.get("grade", 5),
        weekly_goal_docs=user.get("weekly_goal_docs", 3),
        weekly_goal_wpm=user.get("weekly_goal_wpm", 100),
        reading_speed_wpm=user.get("reading_speed_wpm"),
        streak_days=user.get("streak_days", 0),
        total_documents_read=user.get("total_documents_read", 0),
        accessibility_zoom=user.get("accessibility_zoom", 1.0),
        dark_mode=user.get("dark_mode", False),
        tts_voice=user.get("tts_voice", "female"),
        tts_speed=user.get("tts_speed", 1.0),
        bio=user.get("bio"),
    )


@router.put("/profile", response_model=UserResponse)
async def update_profile(
    data: UpdateProfileRequest,
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Update the current user's learning profile."""
    updates = {k: v for k, v in data.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(400, "No fields to update")
    updates["updated_at"] = datetime.utcnow()
    await db.users.update_one(
        {"_id": ObjectId(user["id"])},
        {"$set": updates},
    )
    updated_user = await db.users.find_one({"_id": ObjectId(user["id"])})
    return UserResponse(
        email=updated_user["email"],
        name=updated_user.get("name"),
        role=updated_user["role"],
        profile_picture=updated_user.get("profile_picture"),
        dyslexia_type=updated_user.get("dyslexia_type", "unspecified"),
        learning_capacity=updated_user.get("learning_capacity", "developing"),
        preferred_font=updated_user.get("preferred_font", "OpenDyslexic"),
        preferred_simplification_level=updated_user.get("preferred_simplification_level", "Medium"),
        grade=updated_user.get("grade", 5),
        weekly_goal_docs=updated_user.get("weekly_goal_docs", 3),
        weekly_goal_wpm=updated_user.get("weekly_goal_wpm", 100),
        reading_speed_wpm=updated_user.get("reading_speed_wpm"),
        streak_days=updated_user.get("streak_days", 0),
        total_documents_read=updated_user.get("total_documents_read", 0),
        accessibility_zoom=updated_user.get("accessibility_zoom", 1.0),
        dark_mode=updated_user.get("dark_mode", False),
        tts_voice=updated_user.get("tts_voice", "female"),
        tts_speed=updated_user.get("tts_speed", 1.0),
        bio=updated_user.get("bio"),
    )


@router.post("/logout")
async def logout():
    """Logout. Client should discard tokens."""
    return {"message": "Logged out successfully"}


# Google OAuth (REQ-3) - account auto-merging when email matches
def _get_oauth():
    """Create OAuth client for Google."""
    from authlib.integrations.starlette_client import OAuth
    oauth = OAuth()
    oauth.register(
        name="google",
        client_id=settings.GOOGLE_CLIENT_ID or "",
        client_secret=settings.GOOGLE_CLIENT_SECRET or "",
        server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
        client_kwargs={"scope": "openid email profile"},
    )
    return oauth


@router.get("/google")
async def google_login(request: Request):
    """Redirect to Google OAuth."""
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(501, "Google OAuth not configured")
    oauth = _get_oauth()
    redirect_uri = settings.GOOGLE_REDIRECT_URI
    return await oauth.google.authorize_redirect(request, redirect_uri)


@router.get("/google/callback")
async def google_callback(
    request: Request,
    db=Depends(get_db),
):
    """Handle Google OAuth callback. Create or merge user, redirect with tokens."""
    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
        raise HTTPException(501, "Google OAuth not configured")

    oauth = _get_oauth()
    token = await oauth.google.authorize_access_token(request)
    userinfo = token.get("userinfo") or {}
    email = (userinfo.get("email") or "").lower()
    google_id = userinfo.get("sub")
    name = userinfo.get("name")
    picture = userinfo.get("picture")

    if not email:
        raise HTTPException(400, "Email not provided by Google")

    existing = await db.users.find_one({"$or": [{"email": email}, {"google_id": google_id}]})
    if existing:
        if existing.get("google_id") != google_id:
            await db.users.update_one(
                {"_id": existing["_id"]},
                {
                    "$set": {
                        "google_id": google_id,
                        "profile_picture": picture or existing.get("profile_picture"),
                        "updated_at": datetime.utcnow(),
                    }
                },
            )
        user_id = str(existing["_id"])
        role = existing.get("role", "Learner")
    else:
        password_hash = hash_password(secrets.token_urlsafe(32))
        user_doc = user_document(
            email=email,
            password_hash=password_hash,
            role="Learner",
            google_id=google_id,
            name=name,
            profile_picture=picture,
        )
        result = await db.users.insert_one(user_doc)
        user_id = str(result.inserted_id)
        role = "Learner"

    access_token = create_access_token(user_id, role)
    refresh_token = create_refresh_token(user_id)
    redirect_url = f"{settings.FRONTEND_URL}/auth/callback?access_token={access_token}&refresh_token={refresh_token}"
    from fastapi.responses import RedirectResponse
    return RedirectResponse(url=redirect_url)
