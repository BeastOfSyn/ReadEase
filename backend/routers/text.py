"""Text processing router: simplify, PDF, readability (REQ-6 to REQ-10)."""
import asyncio
from datetime import datetime
from functools import partial
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from bson import ObjectId
from pydantic import BaseModel

from core.database import get_db
from dependencies import get_current_user
from services.text_processing import (
    extract_text_from_pdf,
    simplify_text,
    compute_readability,
    compute_bertscore,
)
from core.config import settings

router = APIRouter(prefix="/text", tags=["text"])


class SimplifyJsonRequest(BaseModel):
    text: str
    level: str = "Medium"


async def _do_simplify(raw_text: str, level: str, user: dict, db):
    level_val: Literal["Easy", "Medium", "Hard"] = (
        level if level in ("Easy", "Medium", "Hard") else "Medium"
    )
    # Run blocking LLM call in a thread pool so we don't freeze the event loop
    loop = asyncio.get_event_loop()
    simplified = await loop.run_in_executor(None, partial(simplify_text, raw_text, level_val))
    readability = compute_readability(simplified)
    semantic_score = compute_bertscore(raw_text, simplified)

    doc = {
        "user_id": ObjectId(user["id"]),
        "original": raw_text,
        "simplified": simplified,
        "readability": readability,
        "semantic_score": semantic_score,
        "level": level_val,
        "created_at": datetime.utcnow(),
    }
    result = await db.documents.insert_one(doc)

    return {
        "document_id": str(result.inserted_id),
        "original": raw_text,
        "simplified": simplified,
        "readability_metrics": readability,
        "semantic_score": round(semantic_score, 4),
    }


@router.post("/simplify")
async def simplify(
    text: str | None = Form(None),
    file: UploadFile | None = File(None),
    level: str = Form("Medium"),
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """
    Simplify text or PDF. REQ-6 to REQ-10.
    Accepts either 'text' or 'file' (PDF).
    """
    if not text and not file:
        raise HTTPException(400, "Provide either 'text' or 'file' (PDF)")

    raw_text = ""
    if text:
        raw_text = text.strip()
    elif file:
        if not file.filename or not file.filename.lower().endswith(".pdf"):
            raise HTTPException(400, "Only PDF files allowed")
        content = await file.read()
        if len(content) > settings.MAX_CONTENT_LENGTH:
            raise HTTPException(400, f"File too large. Max {settings.MAX_PDF_SIZE_MB}MB")
        raw_text, _ = extract_text_from_pdf(content)

    if not raw_text or len(raw_text.strip()) < 10:
        raise HTTPException(400, "No extractable text")

    return await _do_simplify(raw_text, level, user, db)


@router.post("/simplify/json")
async def simplify_json(
    body: SimplifyJsonRequest,
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Simplify text via JSON body."""
    raw = body.text.strip()
    if len(raw) < 10:
        raise HTTPException(400, "Text too short")
    return await _do_simplify(raw, body.level, user, db)


@router.get("/documents")
async def list_documents(
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """List user's documents."""
    cursor = db.documents.find(
        {"user_id": ObjectId(user["id"])}
    ).sort("created_at", -1).limit(50)
    docs = []
    async for d in cursor:
        docs.append({
            "id": str(d["_id"]),
            "original_preview": (d.get("original") or "")[:200] + "..." if len(d.get("original", "")) > 200 else d.get("original", ""),
            "created_at": d.get("created_at"),
        })
    return docs


@router.get("/documents/{document_id}")
async def get_document(
    document_id: str,
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Get a single document."""
    doc = await db.documents.find_one({
        "_id": ObjectId(document_id),
        "user_id": ObjectId(user["id"]),
    })
    if not doc:
        raise HTTPException(404, "Document not found")
    return {
        "id": str(doc["_id"]),
        "original": doc.get("original", ""),
        "simplified": doc.get("simplified", ""),
        "readability_metrics": doc.get("readability", {}),
        "semantic_score": doc.get("semantic_score", 1),
        "created_at": doc.get("created_at"),
    }
