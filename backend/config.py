from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # OpenAI / Groq
    openai_api_key: str
    openai_embedding_model: str = "all-MiniLM-L6-v2"
    openai_chat_model: str = "llama-3.3-70b-versatile"
    openai_base_url: str = "https://api.groq.com/openai/v1"

    # Pinecone
    pinecone_api_key: str
    pinecone_environment: str = "us-east-1"
    pinecone_index_name: str = "ai-support-index"

    # RAG
    chunk_size: int = 512
    chunk_overlap: int = 64
    top_k_results: int = 5
    confidence_threshold: float = 0.60

    # Escalation
    escalation_email: str = "support@yourcompany.com"
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""

    # App
    debug: bool = False
    log_level: str = "INFO"
    secret_key: str = "change-me-in-production"
    max_chat_history: int = 10

    class Config:
        env_file = ".env"
        case_sensitive = False
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()