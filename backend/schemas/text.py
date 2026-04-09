"""Text processing schemas."""
from typing import Literal

from pydantic import BaseModel, Field

SimplificationLevel = Literal["Easy", "Medium", "Hard"]


class SimplifyTextRequest(BaseModel):
    """Request for text simplification."""

    text: str | None = None
    level: SimplificationLevel = "Medium"


class SimplifyResponse(BaseModel):
    """Response from text simplification."""

    document_id: str
    original: str
    simplified: str
    readability_metrics: dict
    semantic_score: float
