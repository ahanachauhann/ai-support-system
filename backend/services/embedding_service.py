"""
Embedding Service
Uses sentence-transformers locally — completely free, no API needed.
"""

from typing import List
from sentence_transformers import SentenceTransformer # type: ignore
from utils.logger import setup_logger

logger = setup_logger(__name__)

# Load model once at startup (downloads ~90MB first time)
_model = SentenceTransformer("all-MiniLM-L6-v2")
EMBEDDING_DIM = 384  # dimension for this model


async def embed_text(text: str) -> List[float]:
    """Generate a single embedding vector."""
    embedding = _model.encode(text, convert_to_numpy=True)
    return embedding.tolist()


async def embed_batch(texts: List[str]) -> List[List[float]]:
    """Generate embeddings for a batch of texts."""
    embeddings = _model.encode(texts, convert_to_numpy=True)
    logger.debug(f"Generated {len(embeddings)} embeddings")
    return embeddings.tolist()