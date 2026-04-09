"""FastAPI dependencies for auth and DB."""
from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer, OAuth2PasswordBearer

from core.database import get_db
from core.security import decode_token
from models.user import Role

security = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(security)],
):
    """Extract and validate JWT, return user from DB."""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_token(credentials.credentials)
    if not payload or payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    from bson import ObjectId
    try:
        oid = ObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid user id")

    from core.database import Database
    db = Database.db
    if db is None:
        raise HTTPException(status_code=503, detail="Database not available")
    user = await db.users.find_one({"_id": oid})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    # Check lockout
    if user.get("locked_until"):
        from datetime import datetime
        if datetime.utcnow() < user["locked_until"]:
            raise HTTPException(
                status_code=403,
                detail="Account temporarily locked. Try again later.",
            )

    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "name": user.get("name"),
        "role": user.get("role", "Learner"),
        "profile_picture": user.get("profile_picture"),
    }


def require_role(*allowed: Role) -> callable:
    """Dependency that checks user has one of the allowed roles."""

    async def role_checker(user: dict = Depends(get_current_user)):
        if user["role"] not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return user

    return role_checker


require_admin = require_role("Admin")
require_educator = require_role("Educator", "Admin")
require_learner = require_role("Learner", "Educator", "Admin")
