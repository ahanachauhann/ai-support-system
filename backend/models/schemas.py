"""
Pydantic models for all API request/response schemas.
"""

from __future__ import annotations
from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field
from enum import Enum


# ── Enums ────────────────────────────────────────────────────────────────────

class MessageRole(str, Enum):
    USER      = "user"
    ASSISTANT = "assistant"
    SYSTEM    = "system"


class EscalationReason(str, Enum):
    LOW_CONFIDENCE = "low_confidence"
    EXPLICIT_REQUEST = "explicit_request"
    ERROR = "error"


# ── Chat Models ───────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: MessageRole
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class ChatRequest(BaseModel):
    session_id: str = Field(..., description="Unique session identifier")
    message: str    = Field(..., min_length=1, max_length=2000)
    language: str   = Field(default="en", description="ISO 639-1 language code")
    history: List[ChatMessage] = Field(default_factory=list)


class SourceChunk(BaseModel):
    text: str
    source: str
    score: float
    chunk_id: str


class ChatResponse(BaseModel):
    session_id: str
    answer: str
    confidence: float
    escalated: bool
    escalation_reason: Optional[EscalationReason] = None
    sources: List[SourceChunk] = []
    language: str = "en"
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# ── Ingestion Models ──────────────────────────────────────────────────────────

class IngestResponse(BaseModel):
    success: bool
    message: str
    chunks_indexed: int
    source_name: str


class URLIngestRequest(BaseModel):
    url: str = Field(..., description="Website URL to scrape and ingest")
    source_name: Optional[str] = None


# ── Admin / Analytics Models ──────────────────────────────────────────────────

class QueryLog(BaseModel):
    session_id: str
    query: str
    answer: str
    confidence: float
    escalated: bool
    language: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class AnalyticsSummary(BaseModel):
    total_queries: int
    escalated_queries: int
    avg_confidence: float
    top_languages: dict
    recent_logs: List[QueryLog]
