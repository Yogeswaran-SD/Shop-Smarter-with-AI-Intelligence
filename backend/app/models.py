from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, Text,
    ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


# ─────────────────────────────────────────────
# USER
# ─────────────────────────────────────────────
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    orders = relationship("Order", back_populates="user")
    cart_items = relationship("CartItem", back_populates="user")
    reviews = relationship("Review", back_populates="user")
    behaviors = relationship("UserBehavior", back_populates="user")
    wishlist = relationship("Wishlist", back_populates="user")


# ─────────────────────────────────────────────
# CATEGORY
# ─────────────────────────────────────────────
class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    slug = Column(String, unique=True, index=True)
    description = Column(Text)
    icon = Column(String)
    image_url = Column(String)
    is_active = Column(Boolean, default=True)

    products = relationship("Product", back_populates="category")


# ─────────────────────────────────────────────
# PRODUCT
# ─────────────────────────────────────────────
class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    slug = Column(String, unique=True, index=True)
    description = Column(Text)
    short_description = Column(String)
    price = Column(Float, nullable=False)
    original_price = Column(Float)
    discount_percent = Column(Float, default=0.0)
    stock = Column(Integer, default=0)
    brand = Column(String, index=True)
    sku = Column(String, unique=True)
    image_url = Column(String)
    images = Column(JSON, default=[])

    # Specs stored as JSON
    specifications = Column(JSON, default={})
    tags = Column(JSON, default=[])
    features = Column(JSON, default=[])

    # Stats
    rating = Column(Float, default=0.0)
    review_count = Column(Integer, default=0)
    view_count = Column(Integer, default=0)
    purchase_count = Column(Integer, default=0)
    cart_add_count = Column(Integer, default=0)
    wishlist_count = Column(Integer, default=0)

    # Hybrid ranking score (pre-computed)
    popularity_score = Column(Float, default=0.0)
    hybrid_score = Column(Float, default=0.0)

    is_active = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)
    is_trending = Column(Boolean, default=False)

    category_id = Column(Integer, ForeignKey("categories.id"))
    category = relationship("Category", back_populates="products")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    order_items = relationship("OrderItem", back_populates="product")
    cart_items = relationship("CartItem", back_populates="product")
    reviews = relationship("Review", back_populates="product")
    behaviors = relationship("UserBehavior", back_populates="product")
    wishlist_items = relationship("Wishlist", back_populates="product")


# ─────────────────────────────────────────────
# ORDER
# ─────────────────────────────────────────────
class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    status = Column(String, default="pending")  # pending, processing, shipped, delivered, cancelled
    total_amount = Column(Float)
    shipping_address = Column(JSON)
    payment_method = Column(String)
    payment_status = Column(String, default="pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity = Column(Integer)
    price = Column(Float)

    order = relationship("Order", back_populates="items")
    product = relationship("Product", back_populates="order_items")


# ─────────────────────────────────────────────
# CART
# ─────────────────────────────────────────────
class CartItem(Base):
    __tablename__ = "cart_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity = Column(Integer, default=1)
    added_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="cart_items")
    product = relationship("Product", back_populates="cart_items")


# ─────────────────────────────────────────────
# REVIEW
# ─────────────────────────────────────────────
class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    rating = Column(Float, nullable=False)
    title = Column(String)
    body = Column(Text)
    is_verified = Column(Boolean, default=False)
    helpful_count = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="reviews")
    product = relationship("Product", back_populates="reviews")


# ─────────────────────────────────────────────
# USER BEHAVIOR (Analytics)
# ─────────────────────────────────────────────
class UserBehavior(Base):
    __tablename__ = "user_behaviors"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    session_id = Column(String, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=True)
    action = Column(String)  # view, cart_add, cart_remove, purchase, wishlist, search
    extra_data = Column("metadata", JSON, default={})
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="behaviors")
    product = relationship("Product", back_populates="behaviors")


# ─────────────────────────────────────────────
# WISHLIST
# ─────────────────────────────────────────────
class Wishlist(Base):
    __tablename__ = "wishlists"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    added_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="wishlist")
    product = relationship("Product", back_populates="wishlist_items")


# ─────────────────────────────────────────────
# CHAT HISTORY
# ─────────────────────────────────────────────
class ChatHistory(Base):
    __tablename__ = "chat_histories"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    role = Column(String)  # user / assistant
    content = Column(Text)
    extra_data = Column("metadata", JSON, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())
