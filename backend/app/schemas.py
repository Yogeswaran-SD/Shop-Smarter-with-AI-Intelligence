from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime


# ─────────────────────────────────────────────
# AUTH SCHEMAS
# ─────────────────────────────────────────────
class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    username: str
    full_name: Optional[str]
    is_active: bool
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ─────────────────────────────────────────────
# CATEGORY SCHEMAS
# ─────────────────────────────────────────────
class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str]
    icon: Optional[str]
    image_url: Optional[str]

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# PRODUCT SCHEMAS
# ─────────────────────────────────────────────
class ProductBase(BaseModel):
    name: str
    description: Optional[str]
    short_description: Optional[str]
    price: float
    original_price: Optional[float]
    discount_percent: Optional[float] = 0.0
    stock: Optional[int] = 0
    brand: Optional[str]
    image_url: Optional[str]
    images: Optional[List[str]] = []
    specifications: Optional[Dict[str, Any]] = {}
    tags: Optional[List[str]] = []
    features: Optional[List[str]] = []
    category_id: Optional[int]


class ProductCreate(ProductBase):
    slug: str
    sku: str


class ProductOut(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str]
    short_description: Optional[str]
    price: float
    original_price: Optional[float]
    discount_percent: Optional[float]
    stock: int
    brand: Optional[str]
    sku: Optional[str]
    image_url: Optional[str]
    images: Optional[List[str]]
    specifications: Optional[Dict[str, Any]]
    tags: Optional[List[str]]
    features: Optional[List[str]]
    rating: float
    review_count: int
    view_count: int
    purchase_count: int
    popularity_score: float
    hybrid_score: float
    is_featured: bool
    is_trending: bool
    category: Optional[CategoryOut]
    created_at: datetime

    class Config:
        from_attributes = True


class ProductListOut(BaseModel):
    products: List[ProductOut]
    total: int
    page: int
    page_size: int
    total_pages: int


# ─────────────────────────────────────────────
# CART SCHEMAS
# ─────────────────────────────────────────────
class CartItemAdd(BaseModel):
    product_id: int
    quantity: int = 1


class CartItemOut(BaseModel):
    id: int
    product: ProductOut
    quantity: int
    added_at: datetime

    class Config:
        from_attributes = True


class CartOut(BaseModel):
    items: List[CartItemOut]
    total_items: int
    total_price: float


# ─────────────────────────────────────────────
# ORDER SCHEMAS
# ─────────────────────────────────────────────
class OrderCreate(BaseModel):
    shipping_address: Dict[str, Any]
    payment_method: str


class OrderItemOut(BaseModel):
    id: int
    product: ProductOut
    quantity: int
    price: float

    class Config:
        from_attributes = True


class OrderOut(BaseModel):
    id: int
    status: str
    total_amount: float
    shipping_address: Dict[str, Any]
    payment_method: str
    payment_status: str
    items: List[OrderItemOut]
    created_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# REVIEW SCHEMAS
# ─────────────────────────────────────────────
class ReviewCreate(BaseModel):
    product_id: int
    rating: float
    title: Optional[str]
    body: Optional[str]

    @field_validator("rating")
    @classmethod
    def validate_rating(cls, v):
        if not 1.0 <= v <= 5.0:
            raise ValueError("Rating must be between 1.0 and 5.0")
        return v


class ReviewOut(BaseModel):
    id: int
    rating: float
    title: Optional[str]
    body: Optional[str]
    is_verified: bool
    helpful_count: int
    user: UserOut
    created_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# CHAT SCHEMAS
# ─────────────────────────────────────────────
class ChatMessage(BaseModel):
    message: str
    session_id: str
    user_id: Optional[int] = None


class ChatResponse(BaseModel):
    response: str
    session_id: str
    products: Optional[List[ProductOut]] = []
    intent: Optional[str] = None
    filters_applied: Optional[Dict[str, Any]] = {}


# ─────────────────────────────────────────────
# RECOMMENDATION SCHEMAS
# ─────────────────────────────────────────────
class RecommendationRequest(BaseModel):
    user_id: Optional[int] = None
    session_id: Optional[str] = None
    product_id: Optional[int] = None
    category: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    limit: int = 10


class SearchRequest(BaseModel):
    query: str
    category: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    min_rating: Optional[float] = None
    brand: Optional[str] = None
    sort_by: Optional[str] = "relevance"
    page: int = 1
    page_size: int = 20
