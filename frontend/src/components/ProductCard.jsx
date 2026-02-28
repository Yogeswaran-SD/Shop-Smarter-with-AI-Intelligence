import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Star } from 'lucide-react';
import { useCartStore, useAuthStore } from '../store';
import toast from 'react-hot-toast';

function StarRating({ rating }) {
  return (
    <div className="stars">
      {[1,2,3,4,5].map(i => (
        <span key={i} className={i <= Math.round(rating) ? 'star' : 'star star-empty'}>★</span>
      ))}
    </div>
  );
}

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please sign in to add to cart');
      navigate('/login');
      return;
    }
    try {
      await addItem(product.id, 1);
      toast.success(`${product.name} added to cart!`);
    } catch {
      toast.error('Failed to add to cart');
    }
  };

  const discount = product.discount_percent > 0 ? product.discount_percent : null;

  return (
    <div
      className="product-card fade-in"
      onClick={() => navigate(`/products/${product.id}`)}
      id={`product-card-${product.id}`}
    >
      {/* Discount Badge */}
      {discount && (
        <div className="product-card-badge">
          <span className="badge badge-accent">-{discount.toFixed(0)}%</span>
        </div>
      )}

      {/* Wishlist */}
      <button className="product-card-wish" onClick={e => e.stopPropagation()} aria-label="Add to wishlist">
        <Heart size={15} />
      </button>

      {/* Image */}
      <img
        className="product-card-img"
        src={product.image_url || 'https://placehold.co/400x400/13162A/6C63FF?text=No+Image'}
        alt={product.name}
        onError={e => { e.target.src = 'https://placehold.co/400x400/13162A/6C63FF?text=No+Image'; }}
        loading="lazy"
      />

      {/* Body */}
      <div className="product-card-body">
        <div className="product-card-brand">{product.brand || 'Unknown'}</div>
        <div className="product-card-name">{product.name}</div>

        <div className="product-card-rating">
          <StarRating rating={product.rating} />
          <span>{product.rating.toFixed(1)}</span>
          <span style={{color:'var(--text-dim)'}}>({product.review_count.toLocaleString()})</span>
        </div>

        <div className="product-card-prices">
          <span className="price-current">₹{product.price.toLocaleString()}</span>
          {product.original_price && product.original_price > product.price && (
            <span className="price-original">₹{product.original_price.toLocaleString()}</span>
          )}
          {discount && <span className="price-discount">{discount.toFixed(0)}% off</span>}
        </div>

        {product.is_trending && (
          <span className="badge badge-warning" style={{width:'fit-content'}}>🔥 Trending</span>
        )}
      </div>

      {/* Actions */}
      <div className="product-card-actions">
        <button
          className="btn btn-primary btn-sm"
          onClick={handleAddToCart}
          id={`add-cart-${product.id}`}
        >
          <ShoppingCart size={14} /> Add to Cart
        </button>
        <button
          className="btn btn-ghost btn-sm"
          onClick={e => { e.stopPropagation(); navigate(`/products/${product.id}`); }}
        >
          View
        </button>
      </div>
    </div>
  );
}

export { StarRating };
