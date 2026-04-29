"""
Vector Store Service
Manages all interactions with Pinecone:
  - Index initialization
  - Upserting vectors
  - Semantic similarity search
"""

from typing import List, Dict, Any, Optional
from pinecone import Pinecone, ServerlessSpec
from config import get_settings
from utils.logger import setup_logger

logger   = setup_logger(__name__)
settings = get_settings()

# ── Pinecone Client (module-level singleton) ──────────────────────────────────
_pc    = Pinecone(api_key=settings.pinecone_api_key)
_index = None  # lazy-initialized


def _get_index():
    """Lazy-initialize Pinecone index, creating it if it doesn't exist."""
    global _index
    if _index is not None:
        return _index

    existing = [i.name for i in _pc.list_indexes()]

    if settings.pinecone_index_name not in existing:
        logger.info(f"Creating Pinecone index '{settings.pinecone_index_name}'...")
        _pc.create_index(
            name=settings.pinecone_index_name,
            dimension=384,          # text-embedding-3-small dimension
            metric="cosine",
            spec=ServerlessSpec(
                cloud="aws",
                region=settings.pinecone_environment,
            ),
        )

    _index = _pc.Index(settings.pinecone_index_name)
    logger.info(f"Connected to Pinecone index '{settings.pinecone_index_name}'")
    return _index


# ── Public API ────────────────────────────────────────────────────────────────

async def upsert_vectors(
    vectors: List[List[float]],
    chunk_ids: List[str],
    texts: List[str],
    source_name: str,
    batch_size: int = 100,
) -> int:
    """
    Upsert a list of embeddings into Pinecone with metadata.
    Processes in batches to respect Pinecone limits.
    Returns the number of vectors upserted.
    """
    index = _get_index()

    records = [
        {
            "id":     chunk_id,
            "values": vector,
            "metadata": {
                "text":   text[:1000],   # Pinecone metadata limit
                "source": source_name,
                "chunk_id": chunk_id,
            },
        }
        for chunk_id, vector, text in zip(chunk_ids, vectors, texts)
    ]

    total = 0
    for i in range(0, len(records), batch_size):
        batch = records[i : i + batch_size]
        index.upsert(vectors=batch)
        total += len(batch)
        logger.debug(f"Upserted batch {i // batch_size + 1} ({len(batch)} vectors)")

    logger.info(f"Total vectors upserted: {total}")
    return total


async def similarity_search(
    query_vector: List[float],
    top_k: int = None,
    filter: Optional[Dict[str, Any]] = None,
) -> List[Dict[str, Any]]:
    """
    Query Pinecone for the most similar vectors.
    Returns a list of match dicts with id, score, and metadata.
    """
    index = _get_index()
    top_k = top_k or settings.top_k_results

    result = index.query(
        vector=query_vector,
        top_k=top_k,
        include_metadata=True,
        filter=filter,
    )

    matches = result.get("matches", [])
    logger.debug(f"Retrieved {len(matches)} matches from Pinecone")
    return matches


async def delete_by_source(source_name: str) -> None:
    """
    Delete all vectors associated with a given source document.
    Useful for re-ingestion / updates.
    """
    index = _get_index()
    index.delete(filter={"source": {"$eq": source_name}})
    logger.info(f"Deleted vectors for source: {source_name}")


async def get_index_stats() -> Dict[str, Any]:
    """Return index statistics for the admin dashboard."""
    index = _get_index()
    stats = index.describe_index_stats()
    return {
        "total_vectors": stats.total_vector_count,
        "dimension": stats.dimension,
        "index_name": settings.pinecone_index_name,
    }
