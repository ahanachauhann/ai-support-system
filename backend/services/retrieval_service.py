"""
Retrieval Service
Orchestrates the RAG retrieval pipeline:
  1. Embed the user query
  2. Search Pinecone for relevant chunks
  3. Return ranked results with confidence score
"""

from typing import List, Tuple
from models.schemas import SourceChunk
from services.embedding_service import embed_text
from services.vector_store import similarity_search
from config import get_settings
from utils.logger import setup_logger

logger   = setup_logger(__name__)
settings = get_settings()


async def retrieve_relevant_chunks(
    query: str,
    top_k: int = None,
) -> Tuple[List[SourceChunk], float]:
    """
    Retrieve the most relevant document chunks for a query.

    Returns:
        chunks    — list of SourceChunk objects (text + metadata + score)
        confidence — max cosine similarity score (0.0–1.0)
    """
    top_k = top_k or settings.top_k_results

    # Step 1: Embed the query
    query_vector = await embed_text(query)

    # Step 2: Search Pinecone
    matches = await similarity_search(query_vector, top_k=top_k)

    if not matches:
        logger.warning("No matches returned from vector store")
        return [], 0.0

    # Step 3: Build SourceChunk list
    chunks = []
    for match in matches:
        meta = match.get("metadata", {})
        chunks.append(
            SourceChunk(
                text=meta.get("text", ""),
                source=meta.get("source", "unknown"),
                score=round(float(match.get("score", 0.0)), 4),
                chunk_id=match.get("id", ""),
            )
        )

    # Confidence = highest similarity score among retrieved chunks
    confidence = chunks[0].score if chunks else 0.0

    logger.info(
        f"Retrieved {len(chunks)} chunks | "
        f"top score={confidence:.3f} | query='{query[:60]}...'"
    )
    return chunks, confidence


def build_context_string(chunks: List[SourceChunk]) -> str:
    """
    Concatenate chunk texts into a single context block for the LLM prompt.
    Adds source attribution markers.
    """
    parts = []
    for i, chunk in enumerate(chunks, 1):
        parts.append(f"[Source {i}: {chunk.source}]\n{chunk.text}")
    return "\n\n---\n\n".join(parts)
