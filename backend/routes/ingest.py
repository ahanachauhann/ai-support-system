"""
Ingestion Routes
POST /api/ingest/file  — Upload PDF or TXT document
POST /api/ingest/url   — Ingest a website URL
"""

from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import JSONResponse

from models.schemas import IngestResponse, URLIngestRequest
from services.ingestion_service import ingest_pdf, ingest_text, ingest_url
from utils.logger import setup_logger

logger = setup_logger(__name__)
router = APIRouter()


@router.post("/file", response_model=IngestResponse)
async def ingest_file(
    file: UploadFile = File(...),
    source_name: str = Form(None),
):
    """
    Upload a PDF or plain text file for indexing.
    The file is chunked, embedded, and stored in Pinecone.
    """
    source = source_name or file.filename
    content = await file.read()

    if not content:
        raise HTTPException(status_code=400, detail="Empty file uploaded")

    content_type = file.content_type or ""

    try:
        if "pdf" in content_type or file.filename.endswith(".pdf"):
            count, name = await ingest_pdf(content, source)
        elif "text" in content_type or file.filename.endswith(".txt"):
            count, name = await ingest_text(content, source)
        else:
            raise HTTPException(
                status_code=415,
                detail=f"Unsupported file type: {content_type}. Upload PDF or TXT.",
            )
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Ingestion failed for {source}: {e}")
        raise HTTPException(status_code=500, detail="Ingestion failed. Check server logs.")

    return IngestResponse(
        success=True,
        message=f"Successfully indexed '{name}'",
        chunks_indexed=count,
        source_name=name,
    )


@router.post("/url", response_model=IngestResponse)
async def ingest_website(body: URLIngestRequest):
    """
    Scrape a webpage and index its content.
    """
    try:
        count, name = await ingest_url(body.url, body.source_name)
    except Exception as e:
        logger.error(f"URL ingestion failed for {body.url}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to ingest URL: {str(e)}")

    return IngestResponse(
        success=True,
        message=f"Successfully indexed '{name}'",
        chunks_indexed=count,
        source_name=name,
    )
