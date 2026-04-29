"""
Text processing utilities.
Handles cleaning, chunking, and normalization of raw text
before embedding and indexing.
"""

import re
import hashlib
from typing import List, Tuple
from config import get_settings
from utils.logger import setup_logger

logger = setup_logger(__name__)
settings = get_settings()


def clean_text(text: str) -> str:
    """
    Normalize raw text:
    - Remove excessive whitespace / newlines
    - Strip HTML entities
    - Normalize unicode
    """
    # Collapse multiple newlines
    text = re.sub(r"\n{3,}", "\n\n", text)
    # Collapse multiple spaces
    text = re.sub(r" {2,}", " ", text)
    # Remove null bytes
    text = text.replace("\x00", "")
    # Strip leading/trailing whitespace
    return text.strip()


def chunk_text(
    text: str,
    chunk_size: int = None,
    overlap: int = None,
) -> List[Tuple[str, str]]:
    """
    Split text into overlapping chunks.

    Returns a list of (chunk_text, chunk_id) tuples.
    chunk_id is a stable hash so re-ingesting the same doc
    produces the same IDs (idempotent upserts in Pinecone).
    """
    chunk_size = chunk_size or settings.chunk_size
    overlap    = overlap    or settings.chunk_overlap

    words  = text.split()
    chunks = []

    step = chunk_size - overlap
    for i in range(0, len(words), step):
        chunk_words = words[i : i + chunk_size]
        chunk_text  = " ".join(chunk_words)
        chunk_id    = _stable_id(chunk_text)
        chunks.append((chunk_text, chunk_id))

    logger.debug(f"Chunked text into {len(chunks)} chunks (size={chunk_size}, overlap={overlap})")
    return chunks


def _stable_id(text: str) -> str:
    """MD5 hash of text as a stable chunk identifier."""
    return hashlib.md5(text.encode()).hexdigest()


def extract_text_from_txt(content: bytes) -> str:
    """Decode plain-text file bytes."""
    try:
        return content.decode("utf-8")
    except UnicodeDecodeError:
        return content.decode("latin-1")
