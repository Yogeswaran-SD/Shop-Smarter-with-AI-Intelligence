from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
import math

from app import models, schemas, auth
from app.database import get_db
from app.recommendation import (
    hybrid_rank, get_trending_products, get_popular_products,
    update_all_popularity_scores
)

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("/", response_model=schemas.ProductListOut)
def list_products(
    q: Optional[str] = None,
    category: Optional[str] = None,
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    min_rating: Optional[float] = None,
    is_featured: Optional[bool] = None,
    is_trending: Optional[bool] = None,
    sort_by: str = Query("hybrid_score", enum=["price_asc", "price_desc", "rating", "hybrid_score", "newest"]),
    page: int = 1,
    page_size: int = 20,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(auth.get_optional_user)
):
    query = db.query(models.Product).options(joinedload(models.Product.category)).filter(
        models.Product.is_active == True
    )

    if q:
        query = query.filter(or_(
            models.Product.name.ilike(f"%{q}%"),
            models.Product.brand.ilike(f"%{q}%"),
            models.Product.description.ilike(f"%{q}%")
        ))
    if category:
        query = query.join(models.Category).filter(models.Category.slug.ilike(f"%{category}%"))
    if brand:
        query = query.filter(models.Product.brand.ilike(f"%{brand}%"))
    if min_price is not None:
        query = query.filter(models.Product.price >= min_price)
    if max_price is not None:
        query = query.filter(models.Product.price <= max_price)
    if min_rating is not None:
        query = query.filter(models.Product.rating >= min_rating)
    if is_featured is not None:
        query = query.filter(models.Product.is_featured == is_featured)
    if is_trending is not None:
        query = query.filter(models.Product.is_trending == is_trending)

    # Sorting
    sort_map = {
        "price_asc": models.Product.price.asc(),
        "price_desc": models.Product.price.desc(),
        "rating": models.Product.rating.desc(),
        "hybrid_score": models.Product.hybrid_score.desc(),
        "newest": models.Product.created_at.desc()
    }
    query = query.order_by(sort_map.get(sort_by, models.Product.hybrid_score.desc()))

    total = query.count()
    total_pages = math.ceil(total / page_size) if total else 1
    products = query.offset((page - 1) * page_size).limit(page_size).all()

    return schemas.ProductListOut(
        products=products,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get("/trending", response_model=List[schemas.ProductOut])
def trending_products(limit: int = 10, db: Session = Depends(get_db)):
    return get_trending_products(db, limit)


@router.get("/popular", response_model=List[schemas.ProductOut])
def popular_products(limit: int = 10, db: Session = Depends(get_db)):
    return get_popular_products(db, limit)


@router.get("/featured", response_model=List[schemas.ProductOut])
def featured_products(limit: int = 12, db: Session = Depends(get_db)):
    return (
        db.query(models.Product)
        .options(joinedload(models.Product.category))
        .filter(models.Product.is_active == True, models.Product.is_featured == True)
        .order_by(models.Product.hybrid_score.desc())
        .limit(limit)
        .all()
    )


@router.get("/{product_id}", response_model=schemas.ProductOut)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(auth.get_optional_user)
):
    product = db.query(models.Product).options(joinedload(models.Product.category)).filter(
        models.Product.id == product_id,
        models.Product.is_active == True
    ).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Record view behavior
    product.view_count += 1
    behavior = models.UserBehavior(
        user_id=current_user.id if current_user else None,
        product_id=product_id,
        action="view"
    )
    db.add(behavior)
    db.commit()
    db.refresh(product)

    return product


@router.get("/{product_id}/related", response_model=List[schemas.ProductOut])
def related_products(
    product_id: int,
    limit: int = 8,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(auth.get_optional_user)
):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    candidates = (
        db.query(models.Product)
        .options(joinedload(models.Product.category))
        .filter(
            models.Product.is_active == True,
            models.Product.id != product_id,
            models.Product.category_id == product.category_id
        )
        .limit(30)
        .all()
    )

    ranked = hybrid_rank(
        candidates, db=db,
        user_id=current_user.id if current_user else None,
        reference_product=product
    )
    return ranked[:limit]
