"""
Ingestion Service
Handles ingestion of:
  - PDF files (via PyMuPDF)
  - Plain text files
  - Web pages (via requests + BeautifulSoup)

Pipeline:
  extract → clean → chunk → embed → upsert to Pinecone
"""

import io
import requests
from typing import Tuple
from bs4 import BeautifulSoup
import fitz  # PyMuPDF

from services.embedding_service import embed_batch
from services.vector_store import upsert_vectors
from utils.text_processing import clean_text, chunk_text, extract_text_from_txt
from utils.logger import setup_logger

logger = setup_logger(__name__)


# ── PDF Ingestion ─────────────────────────────────────────────────────────────

async def ingest_pdf(content: bytes, source_name: str) -> Tuple[int, str]:
    """
    Extract text from a PDF, chunk, embed, and index it.
    Returns (chunks_indexed, source_name).
    """
    logger.info(f"Ingesting PDF: {source_name}")

    # Extract text from all pages
    doc  = fitz.open(stream=content, filetype="pdf")
    pages_text = []
    for page in doc:
        pages_text.append(page.get_text())
    raw_text = "\n\n".join(pages_text)
    doc.close()

    return await _process_and_index(raw_text, source_name)


# ── Text Ingestion ────────────────────────────────────────────────────────────

async def ingest_text(content: bytes, source_name: str) -> Tuple[int, str]:
    """
    Ingest a plain text file.
    Returns (chunks_indexed, source_name).
    """
    logger.info(f"Ingesting text file: {source_name}")
    raw_text = extract_text_from_txt(content)
    return await _process_and_index(raw_text, source_name)


# ── URL / Web Page Ingestion ──────────────────────────────────────────────────

async def ingest_url(url: str, source_name: str = None) -> Tuple[int, str]:
    """
    Scrape a web page, extract visible text, and index it.
    Returns (chunks_indexed, source_name).
    """
    source_name = source_name or url
    logger.info(f"Ingesting URL: {url}")

    headers = {"User-Agent": "Mozilla/5.0 (compatible; SupportBot/1.0)"}
    resp    = requests.get(url, headers=headers, timeout=15)
    resp.raise_for_status()

    soup     = BeautifulSoup(resp.text, "html.parser")
    # Remove script/style noise
    for tag in soup(["script", "style", "nav", "footer", "header"]):
        tag.decompose()

    raw_text = soup.get_text(separator="\n")
    return await _process_and_index(raw_text, source_name)


# ── Shared Pipeline ───────────────────────────────────────────────────────────

async def _process_and_index(raw_text: str, source_name: str) -> Tuple[int, str]:
    """
    Shared pipeline: clean → chunk → embed → upsert.
    """
    # 1. Clean
    cleaned = clean_text(raw_text)
    if not cleaned:
        raise ValueError(f"No text content extracted from '{source_name}'")

    # 2. Chunk
    chunks = chunk_text(cleaned)           # [(text, chunk_id), ...]
    texts    = [c[0] for c in chunks]
    chunk_ids = [c[1] for c in chunks]

    # 3. Embed (batch for efficiency)
    embeddings = await embed_batch(texts)

    # 4. Upsert into Pinecone
    count = await upsert_vectors(
        vectors=embeddings,
        chunk_ids=chunk_ids,
        texts=texts,
        source_name=source_name,
    )

    logger.info(f"Ingestion complete: {count} chunks indexed for '{source_name}'")
    return count, source_name
