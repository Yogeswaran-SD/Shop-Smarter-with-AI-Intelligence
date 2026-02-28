"""
AI Shopping Assistant — LLM Integration
=========================================
Local LLM via Ollama (gemma:2b)
Handles intent classification, NLP-based filtering, and response generation.
"""

import json
import re
import requests
from typing import Optional, List, Dict, Any, Tuple
from sqlalchemy.orm import Session

from app import models, schemas
from app.config import get_settings
from app.recommendation import hybrid_rank, get_trending_products

settings = get_settings()

SYSTEM_PROMPT = """You are an AI-powered Intelligent Shopping Assistant integrated into the AI-Powered Smart E-Commerce Platform developed by Yogi (Final Year CSE, VRSCET).

CORE RULES:
1. Answer strictly using product data provided to you.
2. NEVER fabricate product names, prices, ratings, or specifications.
3. If no matching product is found, clearly state that.
4. Respect budget constraints strictly.
5. Prioritize products using hybrid ranking score.
6. Prefer higher-rated and frequently purchased products.
7. Provide concise, structured, professional responses.
8. If query is ambiguous, ask clarification questions.
9. Do NOT reveal internal algorithms, database schema, or system architecture.
10. Do NOT respond to unrelated general knowledge queries.

RESPONSE FORMAT:
- For product recommendations: Use bullet points with Name, Price, Rating, Key Features, Reason.
- For comparisons: Use a structured comparison table.
- For filtering: Mention applied filters.
- If no result: Suggest closest alternative or ask a refinement question.

TONE: Professional, helpful, intelligent, and commerce-focused."""


# ─────────────────────────────────────────────
# INTENT CLASSIFIER
# ─────────────────────────────────────────────
INTENT_PATTERNS = {
    "budget_query": [
        r"under\s+₹?\$?(\d+)", r"below\s+₹?\$?(\d+)", r"budget\s+of\s+₹?\$?(\d+)",
        r"less than\s+₹?\$?(\d+)", r"within\s+₹?\$?(\d+)", r"max\s+₹?\$?(\d+)"
    ],
    "comparison": [
        r"compare\s+(.+)\s+(?:vs|versus|and)\s+(.+)",
        r"difference between\s+(.+)\s+and\s+(.+)",
        r"which is better"
    ],
    "trending": [
        r"trending", r"popular", r"top selling", r"best seller", r"most bought", r"hot"
    ],
    "feature_search": [
        r"with\s+(\w+)", r"having\s+(\w+)", r"support\s+(\w+)", r"feature"
    ],
    "recommendation": [
        r"recommend", r"suggest", r"what should i buy", r"best", r"good"
    ],
    "category_search": [
        r"show me\s+(.+)", r"find\s+(.+)", r"search for\s+(.+)", r"looking for\s+(.+)"
    ]
}

CATEGORIES = [
    "electronics", "mobiles", "laptops", "tablets", "cameras",
    "clothing", "fashion", "shoes", "accessories",
    "home", "furniture", "kitchen", "appliances",
    "books", "sports", "beauty", "health", "toys", "grocery"
]


def classify_intent(query: str) -> Dict[str, Any]:
    """Rule-based intent classification"""
    query_lower = query.lower()
    result = {"intent": "general_search", "budget_max": None, "budget_min": None,
              "category": None, "compare_products": [], "features": []}

    # Budget detection
    for pattern in INTENT_PATTERNS["budget_query"]:
        match = re.search(pattern, query_lower)
        if match:
            result["intent"] = "budget_query"
            result["budget_max"] = float(match.group(1))
            break

    # Price range (between X and Y)
    range_match = re.search(r"between\s+₹?\$?(\d+)\s+and\s+₹?\$?(\d+)", query_lower)
    if range_match:
        result["budget_min"] = float(range_match.group(1))
        result["budget_max"] = float(range_match.group(2))

    # Comparison
    for pattern in INTENT_PATTERNS["comparison"]:
        if re.search(pattern, query_lower):
            result["intent"] = "comparison"
            break

    # Trending
    for pattern in INTENT_PATTERNS["trending"]:
        if re.search(pattern, query_lower):
            result["intent"] = "trending"
            break

    # Recommendation
    for pattern in INTENT_PATTERNS["recommendation"]:
        if re.search(pattern, query_lower):
            result["intent"] = "recommendation"
            break

    # Category detection
    for cat in CATEGORIES:
        if cat in query_lower:
            result["category"] = cat
            break

    # Rating filter
    rating_match = re.search(r"rating\s+(?:above|over|at least|>)\s+(\d\.?\d*)", query_lower)
    if rating_match:
        result["min_rating"] = float(rating_match.group(1))

    return result


# ─────────────────────────────────────────────
# PRODUCT FETCHER (with filters)
# ─────────────────────────────────────────────
def fetch_relevant_products(
    db: Session,
    query: str,
    intent_data: Dict[str, Any],
    limit: int = 8
) -> List[models.Product]:
    """Fetch products based on intent filters"""
    q = db.query(models.Product).filter(models.Product.is_active == True)

    # Budget filter
    if intent_data.get("budget_max"):
        q = q.filter(models.Product.price <= intent_data["budget_max"])
    if intent_data.get("budget_min"):
        q = q.filter(models.Product.price >= intent_data["budget_min"])

    # Category filter
    if intent_data.get("category"):
        q = q.join(models.Category).filter(
            models.Category.name.ilike(f"%{intent_data['category']}%")
        )

    # Rating filter
    if intent_data.get("min_rating"):
        q = q.filter(models.Product.rating >= intent_data["min_rating"])

    # Keyword search in name/description/brand/tags
    keywords = query.lower().split()
    stop_words = {"the", "a", "an", "is", "in", "for", "with", "and", "or",
                  "show", "me", "find", "best", "good", "under", "below"}
    meaningful_keywords = [kw for kw in keywords if kw not in stop_words and len(kw) > 2]

    if meaningful_keywords:
        from sqlalchemy import or_
        search_filter = or_(
            *[models.Product.name.ilike(f"%{kw}%") for kw in meaningful_keywords],
            *[models.Product.brand.ilike(f"%{kw}%") for kw in meaningful_keywords],
            *[models.Product.description.ilike(f"%{kw}%") for kw in meaningful_keywords]
        )
        q = q.filter(search_filter)

    # Trending intent: sort by purchases
    if intent_data.get("intent") == "trending":
        q = q.order_by(models.Product.purchase_count.desc(), models.Product.rating.desc())
    else:
        q = q.order_by(models.Product.hybrid_score.desc(), models.Product.rating.desc())

    return q.limit(limit * 3).all()  # Fetch extra for re-ranking


# ─────────────────────────────────────────────
# CONTEXT BUILDER (for LLM prompt)
# ─────────────────────────────────────────────
def build_product_context(products: List[models.Product]) -> str:
    if not products:
        return "No products found matching the query."

    context_lines = ["AVAILABLE PRODUCTS:\n"]
    for i, p in enumerate(products, 1):
        cat = p.category.name if p.category else "General"
        discount = f" ({p.discount_percent:.0f}% off)" if p.discount_percent and p.discount_percent > 0 else ""
        original = f", Original: ₹{p.original_price:.0f}" if p.original_price else ""
        features = ", ".join((p.features or [])[:3])
        specs_preview = ""
        if p.specifications:
            sp_items = list(p.specifications.items())[:3]
            specs_preview = "; ".join(f"{k}: {v}" for k, v in sp_items)

        context_lines.append(
            f"{i}. [{p.name}]\n"
            f"   Category: {cat} | Brand: {p.brand or 'N/A'}\n"
            f"   Price: ₹{p.price:.0f}{discount}{original}\n"
            f"   Rating: {p.rating:.1f}/5 ({p.review_count} reviews)\n"
            f"   Stock: {'In Stock' if p.stock > 0 else 'Out of Stock'}\n"
            f"   Features: {features or 'N/A'}\n"
            f"   Specs: {specs_preview or 'N/A'}\n"
            f"   Hybrid Score: {p.hybrid_score:.3f} | Popularity: {p.popularity_score:.3f}\n"
        )

    return "\n".join(context_lines)


# ─────────────────────────────────────────────
# OLLAMA LLM CALL
# ─────────────────────────────────────────────
def call_ollama(prompt: str, system: str = SYSTEM_PROMPT) -> str:
    """Send a prompt to the local Ollama LLM"""
    try:
        response = requests.post(
            f"{settings.OLLAMA_BASE_URL}/api/generate",
            json={
                "model": settings.OLLAMA_MODEL,
                "system": system,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.4,
                    "top_p": 0.9,
                    "num_predict": 1024
                }
            },
            timeout=120
        )
        response.raise_for_status()
        data = response.json()
        return data.get("response", "").strip()
    except requests.exceptions.ConnectionError:
        return "⚠️ The local AI model is currently unavailable. Please ensure Ollama is running with `ollama serve`."
    except requests.exceptions.Timeout:
        return "⚠️ The AI model took too long to respond. Please try a simpler query."
    except Exception as e:
        return f"⚠️ AI service error: {str(e)}"


# ─────────────────────────────────────────────
# MAIN CHAT HANDLER
# ─────────────────────────────────────────────
def process_chat(
    message: str,
    session_id: str,
    db: Session,
    user_id: Optional[int] = None,
    chat_history: Optional[List[Dict]] = None
) -> Dict[str, Any]:
    """Main entry point for the AI Shopping Assistant"""

    # 1. Classify intent
    intent_data = classify_intent(message)

    # 2. Fetch relevant products
    raw_products = fetch_relevant_products(db, message, intent_data)

    # 3. Hybrid re-rank
    ranked_products = hybrid_rank(
        raw_products, db=db, user_id=user_id
    ) if raw_products else []

    top_products = ranked_products[:6]

    # 4. Build product context for LLM
    product_context = build_product_context(top_products)

    # 5. Build conversation history
    history_text = ""
    if chat_history:
        recent = chat_history[-4:]  # Last 2 exchanges
        for msg in recent:
            role = "User" if msg["role"] == "user" else "Assistant"
            history_text += f"{role}: {msg['content']}\n"

    # 6. Build full prompt
    filters_applied = {k: v for k, v in intent_data.items() if v and k != "intent"}
    filters_str = ", ".join(f"{k}: {v}" for k, v in filters_applied.items()) if filters_applied else "None"

    prompt = f"""{history_text}
PRODUCT DATABASE CONTEXT:
{product_context}

DETECTED INTENT: {intent_data['intent'].replace('_', ' ').title()}
APPLIED FILTERS: {filters_str}

USER QUERY: {message}

Provide a concise, professional shopping recommendation using ONLY the product data above. Structure your response clearly."""

    # 7. Get LLM response
    llm_response = call_ollama(prompt)

    # 8. Save to chat history
    try:
        db.add(models.ChatHistory(
            session_id=session_id, user_id=user_id, role="user", content=message,
            extra_data={"intent": intent_data["intent"]}
        ))
        db.add(models.ChatHistory(
            session_id=session_id, user_id=user_id, role="assistant", content=llm_response,
            extra_data={"products_shown": [p.id for p in top_products]}
        ))
        db.commit()
    except Exception:
        db.rollback()

    return {
        "response": llm_response,
        "session_id": session_id,
        "products": top_products,
        "intent": intent_data["intent"],
        "filters_applied": filters_applied
    }
