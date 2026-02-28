from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = "sqlite:///./ecommerce.db"

    # JWT
    SECRET_KEY: str = "yogi-vrscet-secret-key-2025-ecommerce-ai"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # Ollama
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "gemma:2b"

    # ChromaDB
    CHROMA_PERSIST_DIR: str = "./chroma_db"

    # Recommendation weights
    RECOMMENDATION_ALPHA: float = 0.4   # Content-based
    RECOMMENDATION_BETA: float = 0.35   # Collaborative
    RECOMMENDATION_GAMMA: float = 0.25  # Popularity

    # CORS
    FRONTEND_URL: str = "http://localhost:5173"

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
