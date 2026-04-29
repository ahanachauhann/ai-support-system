"""
Chat Routes
POST /api/chat  — Main chat endpoint (RAG + escalation)
"""

from fastapi import APIRouter, HTTPException

from models.schemas import ChatRequest, ChatResponse, EscalationReason
from services.retrieval_service import retrieve_relevant_chunks, build_context_string
from services.llm_service import generate_response, translate_query
from services.escalation_service import escalate_query
from services.analytics_service import log_query
from config import get_settings
from utils.logger import setup_logger

logger   = setup_logger(__name__)
settings = get_settings()
router   = APIRouter()

# Fallback message when confidence is too low
ESCALATION_MESSAGE = (
    "I'm sorry, I don't have enough information to confidently answer your question. "
    "I've flagged this for our human support team, who will follow up with you shortly. "
    "Is there anything else I can help you with in the meantime?"
)


@router.post("", response_model=ChatResponse)
async def chat(body: ChatRequest):
    """
    Main chat endpoint.

    Pipeline:
      1. Translate query to English (if needed) for consistent embedding
      2. Retrieve relevant chunks from Pinecone
      3. Check confidence threshold — escalate if below
      4. Generate LLM response grounded in retrieved context
      5. Log query for analytics
    """
    query      = body.message
    session_id = body.session_id
    language   = body.language or "en"

    try:
        # Step 1: Translate to English for embedding consistency
        english_query = await translate_query(query, language)

        # Step 2: Retrieve relevant chunks
        chunks, confidence = await retrieve_relevant_chunks(english_query)

        # Step 3: Confidence check → escalate if needed
        if confidence < settings.confidence_threshold or not chunks:
            await escalate_query(
                session_id=session_id,
                query=query,
                confidence=confidence,
                reason=EscalationReason.LOW_CONFIDENCE,
            )
            log_query(
                session_id=session_id,
                query=query,
                answer=ESCALATION_MESSAGE,
                confidence=confidence,
                escalated=True,
                language=language,
            )
            return ChatResponse(
                session_id=session_id,
                answer=ESCALATION_MESSAGE,
                confidence=confidence,
                escalated=True,
                escalation_reason=EscalationReason.LOW_CONFIDENCE,
                sources=[],
                language=language,
            )

        # Step 4: Build context and generate response
        context = build_context_string(chunks)
        history = [{"role": m.role, "content": m.content} for m in body.history]

        answer = await generate_response(
            query=query,           # Use original (non-translated) for natural response
            context=context,
            history=history,
            language=language,
        )

        # Step 5: Log to analytics
        log_query(
            session_id=session_id,
            query=query,
            answer=answer,
            confidence=confidence,
            escalated=False,
            language=language,
        )

        return ChatResponse(
            session_id=session_id,
            answer=answer,
            confidence=confidence,
            escalated=False,
            sources=chunks,
            language=language,
        )

    except Exception as e:
        logger.error(f"Chat error for session {session_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="An error occurred processing your request.")
