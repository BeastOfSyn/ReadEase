"""Reading analytics (REQ-21 to REQ-25)."""
from datetime import datetime, timedelta
from pydantic import BaseModel
import io
import csv

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from bson import ObjectId

from core.database import get_db
from dependencies import get_current_user, require_educator

router = APIRouter(prefix="/analytics", tags=["analytics"])


class ReadingSessionRequest(BaseModel):
    document_id: str
    word_count: int
    duration_seconds: float


@router.post("/reading-session")
async def record_reading_session(
    body: ReadingSessionRequest,
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Record a reading session. REQ-21: WPM with 95% precision."""
    if body.duration_seconds <= 0 or body.word_count < 0:
        raise HTTPException(400, "Invalid session data")
    wpm = (body.word_count / body.duration_seconds) * 60 if body.duration_seconds > 0 else 0
    doc = {
        "user_id": ObjectId(user["id"]),
        "document_id": ObjectId(body.document_id),
        "word_count": body.word_count,
        "duration_seconds": body.duration_seconds,
        "wpm": round(wpm, 2),
        "created_at": datetime.utcnow(),
    }
    await db.reading_sessions.insert_one(doc)
    return {"wpm": doc["wpm"]}


@router.get("/recent")
async def get_recent_sessions(
    limit: int = Query(5, ge=1, le=20),
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Get the most recent reading sessions with document titles."""
    cursor = db.reading_sessions.find({"user_id": ObjectId(user["id"])}).sort("created_at", -1).limit(limit)
    sessions = []
    async for s in cursor:
        doc_id = s.get("document_id")
        doc_name = "Unknown Document"
        if doc_id:
            doc = await db.documents.find_one({"_id": doc_id})
            if doc:
                doc_name = doc.get("title", "Untitled")
        
        sessions.append({
            "id": str(s["_id"]),
            "document_name": doc_name,
            "wpm": s.get("wpm"),
            "word_count": s.get("word_count"),
            "duration": s.get("duration_seconds"),
            "created_at": s.get("created_at"),
        })
    return sessions


@router.get("/trends")
async def get_trends(
    days: int = Query(30, ge=1, le=90),
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """REQ-22: 30/90-day reading trend data."""
    since = datetime.utcnow() - timedelta(days=days)
    pipeline = [
        {"$match": {"user_id": ObjectId(user["id"]), "created_at": {"$gte": since}}},
        {"$group": {
            "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$created_at"}},
            "total_wpm": {"$avg": "$wpm"},
            "sessions": {"$sum": 1},
            "total_words": {"$sum": "$word_count"},
        }},
        {"$sort": {"_id": 1}},
    ]
    cursor = db.reading_sessions.aggregate(pipeline)
    data = []
    async for r in cursor:
        data.append({
            "date": r["_id"],
            "avg_wpm": round(r["total_wpm"] or 0, 2),
            "sessions": r["sessions"],
            "total_words": r["total_words"],
        })
    return data


@router.get("/benchmark")
async def get_benchmark(
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """REQ-23: Age-appropriate performance benchmarking."""
    # Get user's grade/age if stored
    user_doc = await db.users.find_one({"_id": ObjectId(user["id"])})
    grade = user_doc.get("grade") or 5  # default
    since = datetime.utcnow() - timedelta(days=30)
    pipeline = [
        {"$match": {"user_id": ObjectId(user["id"]), "created_at": {"$gte": since}}},
        {"$group": {"_id": None, "avg_wpm": {"$avg": "$wpm"}}},
    ]
    cursor = db.reading_sessions.aggregate(pipeline)
    avg_wpm = 0
    async for r in cursor:
        avg_wpm = r.get("avg_wpm") or 0
        break
    # Normative WPM by grade (approx)
    norms = {1: 60, 2: 80, 3: 100, 4: 120, 5: 140, 6: 160, 7: 170, 8: 180}
    target = norms.get(grade, 140)
    return {
        "user_wpm": round(avg_wpm, 2),
        "grade_level": grade,
        "target_wpm": target,
        "within_range": abs(avg_wpm - target) <= 20,
    }


@router.get("/recommendations")
async def get_recommendations(
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """REQ-25: Content difficulty recommendations from reading history."""
    since = datetime.utcnow() - timedelta(days=30)
    pipeline = [
        {"$match": {"user_id": ObjectId(user["id"]), "created_at": {"$gte": since}}},
        {"$group": {"_id": None, "avg_wpm": {"$avg": "$wpm"}}},
    ]
    cursor = db.reading_sessions.aggregate(pipeline)
    avg_wpm = 100
    async for r in cursor:
        avg_wpm = r.get("avg_wpm") or 100
        break
    if avg_wpm < 80:
        level = "Easy"
    elif avg_wpm < 120:
        level = "Medium"
    else:
        level = "Hard"
    return {"recommended_level": level, "based_on_wpm": round(avg_wpm, 2)}


@router.get("/export/csv")
async def export_csv(
    user: dict = Depends(require_educator),
    db=Depends(get_db),
    days: int = Query(30, ge=1, le=90),
):
    """REQ-24: Educator export CSV."""
    since = datetime.utcnow() - timedelta(days=days)
    cursor = db.reading_sessions.find({"created_at": {"$gte": since}}).sort("created_at", -1)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["user_id", "document_id", "wpm", "word_count", "duration_seconds", "created_at"])
    async for r in cursor:
        writer.writerow([
            str(r.get("user_id", "")),
            str(r.get("document_id", "")),
            r.get("wpm", 0),
            r.get("word_count", 0),
            r.get("duration_seconds", 0),
            r.get("created_at", ""),
        ])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=reading_report.csv"},
    )
