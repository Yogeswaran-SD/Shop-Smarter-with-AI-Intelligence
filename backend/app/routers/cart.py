from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List

from app import models, schemas, auth
from app.database import get_db

router = APIRouter(prefix="/cart", tags=["Cart"])


@router.get("/", response_model=schemas.CartOut)
def get_cart(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    items = (
        db.query(models.CartItem)
        .options(joinedload(models.CartItem.product).joinedload(models.Product.category))
        .filter(models.CartItem.user_id == current_user.id)
        .all()
    )
    total_price = sum(item.product.price * item.quantity for item in items)
    return schemas.CartOut(
        items=items,
        total_items=sum(i.quantity for i in items),
        total_price=round(total_price, 2)
    )


@router.post("/add", response_model=schemas.CartOut)
def add_to_cart(
    item_data: schemas.CartItemAdd,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    product = db.query(models.Product).filter(
        models.Product.id == item_data.product_id,
        models.Product.is_active == True
    ).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.stock < item_data.quantity:
        raise HTTPException(status_code=400, detail=f"Only {product.stock} items in stock")

    # Check if already in cart
    existing = db.query(models.CartItem).filter(
        models.CartItem.user_id == current_user.id,
        models.CartItem.product_id == item_data.product_id
    ).first()

    if existing:
        existing.quantity += item_data.quantity
    else:
        cart_item = models.CartItem(
            user_id=current_user.id,
            product_id=item_data.product_id,
            quantity=item_data.quantity
        )
        db.add(cart_item)

    # Track behaviour
    product.cart_add_count += 1
    db.add(models.UserBehavior(
        user_id=current_user.id, product_id=item_data.product_id, action="cart_add"
    ))
    db.commit()

    return get_cart(db=db, current_user=current_user)


@router.put("/update/{item_id}")
def update_cart_item(
    item_id: int,
    quantity: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    item = db.query(models.CartItem).filter(
        models.CartItem.id == item_id,
        models.CartItem.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    if quantity <= 0:
        db.delete(item)
    else:
        item.quantity = quantity
    db.commit()
    return {"message": "Cart updated"}


@router.delete("/remove/{item_id}")
def remove_from_cart(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    item = db.query(models.CartItem).filter(
        models.CartItem.id == item_id,
        models.CartItem.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    db.delete(item)
    db.commit()
    return {"message": "Item removed from cart"}


@router.delete("/clear")
def clear_cart(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    db.query(models.CartItem).filter(models.CartItem.user_id == current_user.id).delete()
    db.commit()
    return {"message": "Cart cleared"}
