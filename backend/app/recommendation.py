"""
Hybrid Recommendation Engine
============================
Combines:
  α — Content-Based Filtering (cosine similarity on product embeddings)
  β — Collaborative Filtering  (user behavior matrix)
  γ — Popularity Score         (views, purchases, cart adds, rating)

Final Score = α * content_score + β * collab_score + γ * popularity_score
"""

import numpy as np
from typing import List, Optional, Dict
from sqlalchemy.orm import Session
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler

from app import models
from app.config import get_settings

settings = get_settings()

ALPHA = settings.RECOMMENDATION_ALPHA   # Content-based weight
BETA = settings.RECOMMENDATION_BETA    # Collaborative weight
GAMMA = settings.RECOMMENDATION_GAMMA  # Popularity weight


# ─────────────────────────────────────────────
# POPULARITY SCORE COMPUTATION
# ─────────────────────────────────────────────
def compute_popularity_score(product: models.Product) -> float:
    """Weighted popularity: purchases > cart_adds > views > rating"""
    score = (
        product.purchase_count * 5.0
        + product.cart_add_count * 2.0
        + product.view_count * 0.5
        + (product.rating / 5.0) * product.review_count * 1.5
    )
    return float(score)


def update_all_popularity_scores(db: Session):
    """Recompute and persist popularity scores for all products"""
    products = db.query(models.Product).all()
    scores = [compute_popularity_score(p) for p in products]

    if not scores or max(scores) == 0:
        return

    max_score = max(scores)
    for product, score in zip(products, scores):
        product.popularity_score = round(score / max_score, 4)
    db.commit()


# ─────────────────────────────────────────────
# CONTENT-BASED FILTERING
# ─────────────────────────────────────────────
def build_product_feature_vector(product: models.Product) -> np.ndarray:
    """Build a numerical feature vector for a product"""
    features = []

    # Price (normalized 0-1 proxy — use as-is; caller normalizes)
    features.append(product.price)

    # Rating
    features.append(product.rating)

    # Category one-hot placeholder (integer id)
    features.append(float(product.category_id or 0))

    # Discount
    features.append(product.discount_percent or 0.0)

    # Popularity
    features.append(product.popularity_score or 0.0)

    return np.array(features, dtype=np.float32)


def content_based_scores(
    target_product: models.Product,
    candidate_products: List[models.Product]
) -> np.ndarray:
    """Return cosine similarity scores between target and candidates"""
    if not candidate_products:
        return np.array([])

    all_products = [target_product] + candidate_products
    vectors = np.array([build_product_feature_vector(p) for p in all_products])

    # Normalize
    scaler = MinMaxScaler()
    vectors = scaler.fit_transform(vectors)

    target_vec = vectors[0:1]
    candidate_vecs = vectors[1:]

    similarities = cosine_similarity(target_vec, candidate_vecs)[0]
    return similarities


# ─────────────────────────────────────────────
# COLLABORATIVE FILTERING (Simple User-Item Matrix)
# ─────────────────────────────────────────────
def build_user_item_matrix(db: Session) -> Dict:
    """Build a lightweight user-item interaction matrix from behavior logs"""
    behaviors = db.query(models.UserBehavior).filter(
        models.UserBehavior.user_id.isnot(None),
        models.UserBehavior.product_id.isnot(None)
    ).all()

    # Action weights
    action_weights = {
        "purchase": 5,
        "cart_add": 3,
        "wishlist": 2,
        "view": 1,
    }

    matrix: Dict[int, Dict[int, float]] = {}
    for b in behaviors:
        uid = b.user_id
        pid = b.product_id
        weight = action_weights.get(b.action, 0.5)
        if uid not in matrix:
            matrix[uid] = {}
        matrix[uid][pid] = matrix[uid].get(pid, 0) + weight

    return matrix


def collaborative_scores(
    user_id: int,
    candidate_products: List[models.Product],
    db: Session
) -> np.ndarray:
    """Score candidates using collaborative signal for the user"""
    if not candidate_products:
        return np.array([])

    matrix = build_user_item_matrix(db)
    all_user_ids = list(matrix.keys())

    if user_id not in matrix or len(all_user_ids) < 2:
        # Fall back to product popularity for cold users
        return np.array([p.popularity_score or 0.0 for p in candidate_products])

    product_ids = list({pid for row in matrix.values() for pid in row})
    pid_idx = {pid: i for i, pid in enumerate(product_ids)}
    uid_idx = {uid: i for i, uid in enumerate(all_user_ids)}

    # Build dense matrix
    dense = np.zeros((len(all_user_ids), len(product_ids)), dtype=np.float32)
    for uid, prods in matrix.items():
        for pid, val in prods.items():
            if pid in pid_idx and uid in uid_idx:
                dense[uid_idx[uid], pid_idx[pid]] = val

    # User similarity
    target_row = dense[uid_idx[user_id]:uid_idx[user_id] + 1]
    similarities = cosine_similarity(target_row, dense)[0]

    # Weighted sum of similar users' interactions for each candidate
    scores = []
    for p in candidate_products:
        pid = p.id
        if pid not in pid_idx:
            scores.append(0.0)
            continue
        col = dense[:, pid_idx[pid]]
        score = float(np.dot(similarities, col))
        scores.append(score)

    arr = np.array(scores, dtype=np.float32)
    max_val = arr.max()
    return arr / max_val if max_val > 0 else arr


# ─────────────────────────────────────────────
# HYBRID RANKING
# ─────────────────────────────────────────────
def hybrid_rank(
    candidates: List[models.Product],
    db: Session,
    user_id: Optional[int] = None,
    reference_product: Optional[models.Product] = None,
) -> List[models.Product]:
    """
    Rank candidates using hybrid score:
    final = α * content + β * collab + γ * popularity
    """
    if not candidates:
        return []

    n = len(candidates)

    # Content-based
    if reference_product is not None:
        cb_scores = content_based_scores(reference_product, candidates)
    else:
        cb_scores = np.array([p.popularity_score or 0.0 for p in candidates])

    # Collaborative
    if user_id is not None:
        cf_scores = collaborative_scores(user_id, candidates, db)
    else:
        cf_scores = np.array([p.popularity_score or 0.0 for p in candidates])

    # Popularity
    pop_scores = np.array([p.popularity_score or 0.0 for p in candidates])

    # Normalize all to [0, 1]
    def safe_normalize(arr: np.ndarray) -> np.ndarray:
        mx = arr.max()
        return arr / mx if mx > 0 else arr

    cb_scores = safe_normalize(cb_scores)
    cf_scores = safe_normalize(cf_scores)
    pop_scores = safe_normalize(pop_scores)

    # Hybrid
    hybrid = ALPHA * cb_scores + BETA * cf_scores + GAMMA * pop_scores

    # Update stored scores and sort
    for i, product in enumerate(candidates):
        product.hybrid_score = round(float(hybrid[i]), 4)

    ranked = sorted(candidates, key=lambda p: p.hybrid_score, reverse=True)
    return ranked


# ─────────────────────────────────────────────
# TRENDING & POPULAR
# ─────────────────────────────────────────────
def get_trending_products(db: Session, limit: int = 10) -> List[models.Product]:
    return (
        db.query(models.Product)
        .filter(models.Product.is_active == True)
        .order_by(models.Product.purchase_count.desc(), models.Product.rating.desc())
        .limit(limit)
        .all()
    )


def get_popular_products(db: Session, limit: int = 10) -> List[models.Product]:
    return (
        db.query(models.Product)
        .filter(models.Product.is_active == True)
        .order_by(models.Product.popularity_score.desc())
        .limit(limit)
        .all()
    )
