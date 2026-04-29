"""
Analytics Service
Manages query logging and provides summary statistics
for the admin dashboard.
"""

import json
from datetime import datetime
from pathlib import Path
from typing import List
from collections import Counter

from models.schemas import QueryLog, AnalyticsSummary
from services.escalation_service import get_escalation_logs
from utils.logger import setup_logger

logger   = setup_logger(__name__)
QUERY_LOG_PATH = Path("query_log.json")


def log_query(
    session_id: str,
    query: str,
    answer: str,
    confidence: float,
    escalated: bool,
    language: str,
) -> None:
    """Append a query record to the analytics log."""
    entry = {
        "session_id": session_id,
        "query":      query,
        "answer":     answer[:500],   # Truncate for storage
        "confidence": confidence,
        "escalated":  escalated,
        "language":   language,
        "timestamp":  datetime.utcnow().isoformat(),
    }

    logs = _load_logs()
    logs.append(entry)

    # Keep only the last 10,000 entries to avoid unbounded growth
    if len(logs) > 10_000:
        logs = logs[-10_000:]

    QUERY_LOG_PATH.write_text(json.dumps(logs, indent=2))


def get_analytics_summary(limit: int = 20) -> AnalyticsSummary:
    """
    Compute aggregate analytics from the query log.
    """
    logs = _load_logs()

    if not logs:
        return AnalyticsSummary(
            total_queries=0,
            escalated_queries=0,
            avg_confidence=0.0,
            top_languages={},
            recent_logs=[],
        )

    total      = len(logs)
    escalated  = sum(1 for l in logs if l.get("escalated"))
    avg_conf   = sum(l.get("confidence", 0) for l in logs) / total
    lang_count = Counter(l.get("language", "en") for l in logs)

    recent = [
        QueryLog(**l) for l in logs[-limit:][::-1]   # Most recent first
    ]

    return AnalyticsSummary(
        total_queries=total,
        escalated_queries=escalated,
        avg_confidence=round(avg_conf, 3),
        top_languages=dict(lang_count.most_common(10)),
        recent_logs=recent,
    )


def _load_logs() -> List[dict]:
    if not QUERY_LOG_PATH.exists():
        return []
    try:
        return json.loads(QUERY_LOG_PATH.read_text())
    except Exception:
        return []
