"""Phonics assessment module (REQ-16 to REQ-20)."""
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query
from bson import ObjectId
from pydantic import BaseModel

from core.database import get_db
from dependencies import get_current_user, require_educator

router = APIRouter(prefix="/phonics", tags=["phonics"])

# 5 CEFR-aligned levels with sample exercises (REQ-16)
# In production, load from DB or JSON
PHONICS_LEVELS = {
    1: {"name": "Beginner", "exercises": [
        {"id": "1-1", "prompt": "c-a-t", "expected": "cat"},
        {"id": "1-2", "prompt": "d-o-g", "expected": "dog"},
        {"id": "1-3", "prompt": "b-a-t", "expected": "bat"},
        {"id": "1-4", "prompt": "r-u-n", "expected": "run"},
        {"id": "1-5", "prompt": "s-i-t", "expected": "sit"},
    ]},
    2: {"name": "Elementary", "exercises": [
        {"id": "2-1", "prompt": "sh-ee-p", "expected": "sheep"},
        {"id": "2-2", "prompt": "ch-ee-se", "expected": "cheese"},
        {"id": "2-3", "prompt": "th-i-n", "expected": "thin"},
        {"id": "2-4", "prompt": "wh-a-t", "expected": "what"},
        {"id": "2-5", "prompt": "ph-o-ne", "expected": "phone"},
    ]},
    3: {"name": "Intermediate", "exercises": [
        {"id": "3-1", "prompt": "str-ee-t", "expected": "street"},
        {"id": "3-2", "prompt": "spl-a-sh", "expected": "splash"},
        {"id": "3-3", "prompt": "thr-ee", "expected": "three"},
        {"id": "3-4", "prompt": "scr-ee-n", "expected": "screen"},
        {"id": "3-5", "prompt": "spr-i-ng", "expected": "spring"},
    ]},
    4: {"name": "Upper", "exercises": [
        {"id": "4-1", "prompt": "com-pre-hen-sion", "expected": "comprehension"},
        {"id": "4-2", "prompt": "pho-no-lo-gy", "expected": "phonology"},
        {"id": "4-3", "prompt": "syn-the-sis", "expected": "synthesis"},
        {"id": "4-4", "prompt": "au-to-ma-tic", "expected": "automatic"},
        {"id": "4-5", "prompt": "re-cog-ni-tion", "expected": "recognition"},
    ]},
    5: {"name": "Advanced", "exercises": [
        {"id": "5-1", "prompt": "pho-ne-mic", "expected": "phonemic"},
        {"id": "5-2", "prompt": "mor-pheme", "expected": "morpheme"},
        {"id": "5-3", "prompt": "lex-i-cal", "expected": "lexical"},
        {"id": "5-4", "prompt": "syn-tac-tic", "expected": "syntactic"},
        {"id": "5-5", "prompt": "de-cod-ing", "expected": "decoding"},
    ]},
}

ACCURACY_THRESHOLD = 0.8  # REQ-18: 80% to advance
SESSION_LIMIT_PER_DAY = 3  # REQ-5.2: 3x15min daily
SESSION_DURATION_MIN = 15


class SubmitPhonicsRequest(BaseModel):
    exercise_id: str
    level: int
    transcript: str  # from Web Speech API
    expected: str


@router.get("/levels")
async def get_levels(user: dict = Depends(get_current_user)):
    """Get available phonics levels."""
    return [
        {"level": k, "name": v["name"], "count": len(v["exercises"])}
        for k, v in PHONICS_LEVELS.items()
    ]


@router.get("/exercises")
async def get_exercises(
    level: int = Query(..., ge=1, le=5),
    user: dict = Depends(get_current_user),
):
    """Get exercises for a level."""
    if level not in PHONICS_LEVELS:
        raise HTTPException(404, "Level not found")
    return PHONICS_LEVELS[level]["exercises"]


@router.get("/progress")
async def get_progress(
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Get user's phonics progress and badges."""
    cursor = db.phonics_sessions.find(
        {"user_id": ObjectId(user["id"])}
    ).sort("created_at", -1).limit(100)
    sessions = []
    async for s in cursor:
        sessions.append({
            "level": s.get("level"),
            "score": s.get("score"),
            "accuracy": s.get("accuracy"),
            "created_at": s.get("created_at"),
        })
    # Compute current level and badges (REQ-19)
    max_level = max((s.get("level", 0) for s in sessions), default=1)
    badges = [f"Level {i} Complete" for i in range(1, min(max_level + 1, 6))]
    return {"current_level": max_level, "sessions": sessions[:20], "badges": badges}


def _score_accuracy(transcript: str, expected: str) -> float:
    """Score pronunciation accuracy (REQ-17). Simple normalized match."""
    t = transcript.strip().lower()
    e = expected.strip().lower()
    if not e:
        return 1.0
    if t == e:
        return 1.0
    # Levenshtein-like: count matching chars / expected len
    matches = sum(1 for a, b in zip(t, e) if a == b)
    return min(1.0, matches / len(e) + (0.2 if t in e or e in t else 0))


@router.post("/submit")
async def submit_exercise(
    body: SubmitPhonicsRequest,
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Submit phonics exercise result. REQ-17, REQ-18."""
    # Check session limit (REQ-5.2: 3x15min daily)
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    count = await db.phonics_sessions.count_documents({
        "user_id": ObjectId(user["id"]),
        "created_at": {"$gte": today},
    })
    if count >= SESSION_LIMIT_PER_DAY:
        raise HTTPException(429, "Daily session limit reached (3 sessions). Try again tomorrow.")

    accuracy = _score_accuracy(body.transcript, body.expected)
    score = 100 if accuracy >= ACCURACY_THRESHOLD else int(accuracy * 100)

    session_doc = {
        "user_id": ObjectId(user["id"]),
        "level": body.level,
        "exercise_id": body.exercise_id,
        "transcript": body.transcript,
        "expected": body.expected,
        "accuracy": accuracy,
        "score": score,
        "created_at": datetime.utcnow(),
    }
    await db.phonics_sessions.insert_one(session_doc)

    return {
        "accuracy": round(accuracy, 2),
        "score": score,
        "passed": accuracy >= ACCURACY_THRESHOLD,
        "sessions_remaining": max(0, SESSION_LIMIT_PER_DAY - count - 1),
    }


@router.get("/weekly-report")
async def weekly_report(
    user: dict = Depends(require_educator),
    db=Depends(get_db),
):
    """REQ-20: Weekly phonics progress for educators."""
    week_ago = datetime.utcnow() - timedelta(days=7)
    pipeline = [
        {"$match": {"created_at": {"$gte": week_ago}}},
        {"$group": {
            "_id": "$user_id",
            "total_sessions": {"$sum": 1},
            "avg_accuracy": {"$avg": "$accuracy"},
            "max_level": {"$max": "$level"},
        }},
    ]
    cursor = db.phonics_sessions.aggregate(pipeline)
    report = []
    async for r in cursor:
        report.append({
            "user_id": str(r["_id"]),
            "total_sessions": r["total_sessions"],
            "avg_accuracy": round(r["avg_accuracy"] or 0, 2),
            "max_level": r["max_level"],
        })
    return report
