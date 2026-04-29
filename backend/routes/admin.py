"""
Admin Routes
GET /api/admin/analytics  — Aggregated query analytics
GET /api/admin/escalations — All escalated queries
GET /api/admin/index-stats — Pinecone index statistics
"""

from fastapi import APIRouter, HTTPException
from models.schemas import AnalyticsSummary
from services.analytics_service import get_analytics_summary
from services.escalation_service import get_escalation_logs
from services.vector_store import get_index_stats
from utils.logger import setup_logger

logger = setup_logger(__name__)
router = APIRouter()


@router.get("/analytics", response_model=AnalyticsSummary)
async def get_analytics(limit: int = 50):
    """Return aggregated analytics for the admin dashboard."""
    try:
        return get_analytics_summary(limit=limit)
    except Exception as e:
        logger.error(f"Analytics error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch analytics")


@router.get("/escalations")
async def get_escalations():
    """Return all escalated query logs."""
    return {"escalations": get_escalation_logs()}


@router.get("/index-stats")
async def index_statistics():
    """Return Pinecone vector index statistics."""
    try:
        return await get_index_stats()
    except Exception as e:
        logger.error(f"Index stats error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch index stats")
