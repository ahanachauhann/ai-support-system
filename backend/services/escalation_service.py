"""
Escalation Service
Handles low-confidence query escalation:
  - Logs the query to a local JSON file (swap for a DB in production)
  - Optionally sends an email notification to the support team
"""

import json
import smtplib
import os
from datetime import datetime
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pathlib import Path

from config import get_settings
from utils.logger import setup_logger

logger   = setup_logger(__name__)
settings = get_settings()

# Log file path (use a real DB in production)
LOG_PATH = Path("escalation_log.json")


async def escalate_query(
    session_id: str,
    query: str,
    confidence: float,
    reason: str,
) -> None:
    """
    Record an escalated query and notify the support team.
    """
    entry = {
        "session_id": session_id,
        "query":      query,
        "confidence": confidence,
        "reason":     reason,
        "timestamp":  datetime.utcnow().isoformat(),
    }

    # Write to log file
    _append_to_log(entry)

    # Send email notification (non-blocking; errors are logged, not raised)
    try:
        await _send_email_notification(entry)
    except Exception as e:
        logger.warning(f"Email notification failed: {e}")

    logger.info(
        f"Escalated | session={session_id} | "
        f"confidence={confidence:.3f} | reason={reason}"
    )


def _append_to_log(entry: dict) -> None:
    """Append an escalation entry to the JSON log file."""
    log = []
    if LOG_PATH.exists():
        try:
            log = json.loads(LOG_PATH.read_text())
        except json.JSONDecodeError:
            log = []
    log.append(entry)
    LOG_PATH.write_text(json.dumps(log, indent=2))


async def _send_email_notification(entry: dict) -> None:
    """Send an email alert to the support team."""
    if not settings.smtp_user or not settings.smtp_password:
        logger.debug("SMTP credentials not configured — skipping email")
        return

    msg              = MIMEMultipart("alternative")
    msg["Subject"]   = f"[Support Escalation] Low-confidence query — {entry['timestamp']}"
    msg["From"]      = settings.smtp_user
    msg["To"]        = settings.escalation_email

    body = f"""
    <h3>Customer Query Requires Human Review</h3>
    <p><strong>Session ID:</strong> {entry['session_id']}</p>
    <p><strong>Query:</strong> {entry['query']}</p>
    <p><strong>Confidence Score:</strong> {entry['confidence']:.2%}</p>
    <p><strong>Reason:</strong> {entry['reason']}</p>
    <p><strong>Timestamp:</strong> {entry['timestamp']}</p>
    """

    msg.attach(MIMEText(body, "html"))

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
        server.starttls()
        server.login(settings.smtp_user, settings.smtp_password)
        server.sendmail(settings.smtp_user, settings.escalation_email, msg.as_string())

    logger.info(f"Escalation email sent to {settings.escalation_email}")


def get_escalation_logs() -> list:
    """Return all escalation log entries."""
    if not LOG_PATH.exists():
        return []
    try:
        return json.loads(LOG_PATH.read_text())
    except Exception:
        return []
