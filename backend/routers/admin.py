"""Admin console (REQ-26 to REQ-30)."""
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from bson import ObjectId
from pydantic import BaseModel

from core.database import get_db
from dependencies import require_admin, require_educator

router = APIRouter(prefix="/admin", tags=["admin"])


async def log_audit(admin_id: str, action: str, details: dict, db):
    """REQ-30: Audit logging."""
    try:
        await db.audit_log.insert_one({
            "admin_id": admin_id,
            "action": action,
            "details": details,
            "created_at": datetime.utcnow(),
        })
    except Exception:
        pass


# REQ-26: User CRUD
class CreateUserRequest(BaseModel):
    email: str
    password: str
    name: str | None = None
    role: str = "Learner"


class UpdateUserRequest(BaseModel):
    name: str | None = None
    role: str | None = None


@router.get("/students")
async def list_students(
    user: dict = Depends(require_educator),
    db=Depends(get_db),
):
    """List all students (Learners). Educator+ access."""
    cursor = db.users.find({"role": "Learner"}).sort("name", 1)
    students = []
    async for u in cursor:
        students.append({
            "id": str(u["_id"]),
            "email": u.get("email", ""),
            "name": u.get("name"),
            "learning_capacity": u.get("learning_capacity", "developing"),
            "grade": u.get("grade", 5),
            "total_documents_read": u.get("total_documents_read", 0),
            "reading_speed_wpm": u.get("reading_speed_wpm"),
            "created_at": u.get("created_at"),
        })
    return students


@router.get("/users")
async def list_users(
    user: dict = Depends(require_admin),
    db=Depends(get_db),
):
    """List all users."""
    cursor = db.users.find({}).sort("created_at", -1).limit(100)
    users = []
    async for u in cursor:
        users.append({
            "id": str(u["_id"]),
            "email": u.get("email", ""),
            "name": u.get("name"),
            "role": u.get("role", "Learner"),
            "created_at": u.get("created_at"),
        })
    return users


@router.post("/users")
async def create_user(
    body: CreateUserRequest,
    user: dict = Depends(require_admin),
    db=Depends(get_db),
):
    """Create user."""
    from core.security import hash_password
    from models.user import user_document
    existing = await db.users.find_one({"email": body.email.lower()})
    if existing:
        raise HTTPException(409, "Email exists")
    doc = user_document(
        email=body.email.lower(),
        password_hash=hash_password(body.password),
        role=body.role if body.role in ("Learner", "Educator", "Admin") else "Learner",
        name=body.name,
    )
    result = await db.users.insert_one(doc)
    await log_audit(user["id"], "user_create", {"email": body.email}, db)
    return {"id": str(result.inserted_id)}


@router.put("/users/{user_id}")
async def update_user(
    user_id: str,
    body: UpdateUserRequest,
    user: dict = Depends(require_admin),
    db=Depends(get_db),
):
    """Update user."""
    update = {"updated_at": datetime.utcnow()}
    if body.name is not None:
        update["name"] = body.name
    if body.role is not None and body.role in ("Learner", "Educator", "Admin"):
        update["role"] = body.role
    result = await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": update},
    )
    if result.matched_count == 0:
        raise HTTPException(404, "User not found")
    await log_audit(user["id"], "user_update", {"user_id": user_id}, db)
    return {"ok": True}


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: str,
    user: dict = Depends(require_admin),
    db=Depends(get_db),
):
    """Delete user."""
    if user_id == user["id"]:
        raise HTTPException(400, "Cannot delete self")
    result = await db.users.delete_one({"_id": ObjectId(user_id)})
    if result.deleted_count == 0:
        raise HTTPException(404, "User not found")
    await log_audit(user["id"], "user_delete", {"user_id": user_id}, db)
    return {"ok": True}


# REQ-27: System health
@router.get("/health")
async def health_check(user: dict = Depends(require_admin)):
    """System health status."""
    from core.database import Database
    db = Database.db
    db_ok = False
    try:
        if db is not None:
            await db.command("ping")
            db_ok = True
    except Exception:
        pass
    return {"database": "ok" if db_ok else "error", "timestamp": datetime.utcnow().isoformat()}


# REQ-28: Usage analytics
@router.get("/usage")
async def usage_analytics(
    user: dict = Depends(require_admin),
    db=Depends(get_db),
):
    """Usage analytics."""
    users_count = await db.users.count_documents({})
    docs_count = await db.documents.count_documents({})
    sessions_count = await db.reading_sessions.count_documents({})
    since = datetime.utcnow() - timedelta(days=7)
    active = await db.reading_sessions.distinct("user_id", {"created_at": {"$gte": since}})
    return {
        "total_users": users_count,
        "total_documents": docs_count,
        "total_reading_sessions": sessions_count,
        "active_users_7d": len(active),
    }


# REQ-29: Bulk content
@router.post("/bulk/simplify")
async def bulk_simplify(
    file: UploadFile = File(...),
    level: str = "Medium",
    user: dict = Depends(require_admin),
    db=Depends(get_db),
):
    """Bulk simplify - process multiple texts from file (one per line)."""
    from services.text_processing import simplify_text, compute_readability, compute_bertscore
    content = (await file.read()).decode("utf-8", errors="ignore")
    lines = [l.strip() for l in content.split("\n") if len(l.strip()) > 20]
    results = []
    for i, text in enumerate(lines[:50]):  # max 50
        simplified = simplify_text(text, level if level in ("Easy", "Medium", "Hard") else "Medium")
        readability = compute_readability(simplified)
        results.append({"original": text[:100], "simplified": simplified[:100]})
    await log_audit(user["id"], "bulk_simplify", {"count": len(results)}, db)
    return {"processed": len(results), "results": results}


# REQ-30: Audit log
@router.get("/audit-log")
async def get_audit_log(
    user: dict = Depends(require_admin),
    db=Depends(get_db),
    limit: int = 100,
):
    """Get audit log."""
    cursor = db.audit_log.find({}).sort("created_at", -1).limit(limit)
    logs = []
    async for l in cursor:
        logs.append({
            "admin_id": str(l.get("admin_id", "")),
            "action": l.get("action", ""),
            "details": l.get("details", {}),
            "created_at": l.get("created_at"),
        })
    return logs
