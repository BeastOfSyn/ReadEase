"""Annotations router: notes with full-text search (SRS 3.3)."""
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from bson import ObjectId
from pydantic import BaseModel

from core.database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/annotations", tags=["annotations"])


class CreateAnnotationRequest(BaseModel):
    document_id: str | None = None  # optional for general notes
    note_name: str
    note_content: str
    position: dict | None = None  # e.g. { start: int, end: int } for text range


class UpdateAnnotationRequest(BaseModel):
    note_name: str | None = None
    note_content: str | None = None


@router.get("")
async def list_annotations(
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
    search: str | None = Query(None),
):
    """List user annotations. Full-text search when search param provided."""
    query = {"user_id": ObjectId(user["id"])}
    if search and search.strip():
        query["$text"] = {"$search": search}
    cursor = db.annotations.find(query).sort("created_at", -1).limit(50)
    items = []
    async for d in cursor:
        items.append({
            "id": str(d["_id"]),
            "document_id": str(d.get("document_id", "")),
            "note_name": d.get("note_name", ""),
            "note_content": d.get("note_content", ""),
            "position": d.get("position"),
            "created_at": d.get("created_at"),
        })
    return items


@router.post("")
async def create_annotation(
    body: CreateAnnotationRequest,
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Create annotation."""
    doc_id = ObjectId(body.document_id) if body.document_id else None
    doc = {
        "user_id": ObjectId(user["id"]),
        "document_id": doc_id,
        "note_name": body.note_name,
        "note_content": body.note_content,
        "position": body.position,
        "content": f"{body.note_name} {body.note_content}".strip(),  # for text index
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }
    result = await db.annotations.insert_one(doc)
    return {"id": str(result.inserted_id)}


@router.get("/{annotation_id}")
async def get_annotation(
    annotation_id: str,
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Get single annotation."""
    doc = await db.annotations.find_one({
        "_id": ObjectId(annotation_id),
        "user_id": ObjectId(user["id"]),
    })
    if not doc:
        raise HTTPException(404, "Not found")
    return {
        "id": str(doc["_id"]),
        "document_id": str(doc.get("document_id", "")),
        "note_name": doc.get("note_name", ""),
        "note_content": doc.get("note_content", ""),
        "position": doc.get("position"),
        "created_at": doc.get("created_at"),
    }


@router.put("/{annotation_id}")
async def update_annotation(
    annotation_id: str,
    body: UpdateAnnotationRequest,
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Update annotation."""
    update = {"updated_at": datetime.utcnow()}
    if body.note_name is not None:
        update["note_name"] = body.note_name
    if body.note_content is not None:
        update["note_content"] = body.note_content
    if update.get("note_name") or update.get("note_content"):
        parts = [update.get("note_name", ""), update.get("note_content", "")]
        update["content"] = " ".join(p for p in parts if p)
    result = await db.annotations.update_one(
        {"_id": ObjectId(annotation_id), "user_id": ObjectId(user["id"])},
        {"$set": update},
    )
    if result.modified_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}


@router.delete("/{annotation_id}")
async def delete_annotation(
    annotation_id: str,
    user: dict = Depends(get_current_user),
    db=Depends(get_db),
):
    """Delete annotation."""
    result = await db.annotations.delete_one({
        "_id": ObjectId(annotation_id),
        "user_id": ObjectId(user["id"]),
    })
    if result.deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}
