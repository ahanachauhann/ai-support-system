"""
AI Customer Support System - Main FastAPI Application
Entry point for the backend server.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
import uvicorn

from routes.ingest import router as ingest_router
from routes.chat import router as chat_router
from routes.admin import router as admin_router
from utils.logger import setup_logger

logger = setup_logger(__name__)

# ── App Initialization ──────────────────────────────────────────────────────
app = FastAPI(
    title="AI Customer Support System",
    description="RAG-powered chatbot with escalation and analytics",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── Middleware ───────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ──────────────────────────────────────────────────────────────────
app.include_router(ingest_router, prefix="/api/ingest", tags=["Ingestion"])
app.include_router(chat_router,   prefix="/api/chat",   tags=["Chat"])
app.include_router(admin_router,  prefix="/api/admin",  tags=["Admin"])


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "service": "AI Support System"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
