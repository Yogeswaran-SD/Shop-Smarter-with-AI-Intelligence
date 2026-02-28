from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.database import engine
from app import models
from app.routers import auth, products, cart, orders, chat, recommendations

settings = get_settings()

# Create all tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI-Powered Smart E-Commerce Platform",
    description="""
    # 🛒 AI Smart E-Commerce API

    **Developer:** Yogi (Final Year CSE, VRSCET)

    ## Features
    - 🤖 **AI Shopping Assistant** — Intelligent product discovery via local LLM (gemma:2b)
    - 🧠 **Hybrid Recommendations** — Content-Based + Collaborative + Popularity
    - 📊 **Behavioral Analytics** — View, cart, purchase pattern tracking
    - 🔍 **Smart Search** — Multi-filter product discovery
    - 🔐 **JWT Authentication** — Secure user sessions
    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# ── CORS ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── ROUTERS ──
app.include_router(auth.router, prefix="/api/v1")
app.include_router(products.router, prefix="/api/v1")
app.include_router(cart.router, prefix="/api/v1")
app.include_router(orders.router, prefix="/api/v1")
app.include_router(chat.router, prefix="/api/v1")
app.include_router(recommendations.router, prefix="/api/v1")


@app.get("/", tags=["Health"])
def root():
    return {
        "platform": "AI-Powered Smart E-Commerce Platform",
        "developer": "Yogi | Final Year CSE, VRSCET",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy", "llm_model": settings.OLLAMA_MODEL}
