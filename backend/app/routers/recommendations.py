from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional

from app import models, schemas, auth
from app.database import get_db
from app.recommendation import hybrid_rank, get_trending_products, get_popular_products

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.get("/for-you", response_model=List[schemas.ProductOut])
def personalized_recommendations(
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Personalized recommendations based on user behavior"""
    # Get user's recently viewed/purchased product IDs
    behaviors = (
        db.query(models.UserBehavior)
        .filter(models.UserBehavior.user_id == current_user.id)
        .order_by(models.UserBehavior.timestamp.desc())
        .limit(20)
        .all()
    )

    viewed_ids = {b.product_id for b in behaviors if b.product_id}
    purchased_ids = {b.product_id for b in behaviors if b.action == "purchase"}

    # Candidates: NOT already purchased
    candidates = (
        db.query(models.Product)
        .options(joinedload(models.Product.category))
        .filter(
            models.Product.is_active == True,
            ~models.Product.id.in_(purchased_ids)
        )
        .limit(60)
        .all()
    )

    ranked = hybrid_rank(candidates, db=db, user_id=current_user.id)
    return ranked[:limit]


@router.get("/similar/{product_id}", response_model=List[schemas.ProductOut])
def similar_products(
    product_id: int,
    limit: int = 8,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(auth.get_optional_user)
):
    """Find similar products using content-based filtering"""
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        return []

    candidates = (
        db.query(models.Product)
        .options(joinedload(models.Product.category))
        .filter(
            models.Product.is_active == True,
            models.Product.id != product_id
        )
        .limit(50)
        .all()
    )

    ranked = hybrid_rank(
        candidates, db=db,
        user_id=current_user.id if current_user else None,
        reference_product=product
    )
    return ranked[:limit]


@router.get("/trending", response_model=List[schemas.ProductOut])
def trending(limit: int = 10, db: Session = Depends(get_db)):
    return get_trending_products(db, limit)


@router.get("/popular", response_model=List[schemas.ProductOut])
def popular(limit: int = 10, db: Session = Depends(get_db)):
    return get_popular_products(db, limit)
