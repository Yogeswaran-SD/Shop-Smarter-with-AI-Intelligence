import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Star, ArrowLeft, Truck, Shield, RefreshCw } from 'lucide-react';
import { productsAPI } from '../api';
import { useCartStore, useAuthStore } from '../store';
import ProductCard from '../components/ProductCard';
import { StarRating } from '../components/ProductCard';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [prodRes, relRes] = await Promise.all([
          productsAPI.get(id),
          productsAPI.related(id, 4)
        ]);
        setProduct(prodRes.data);
        setRelated(relRes.data);
        setSelectedImg(0);
      } catch {
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    load();
    window.scrollTo(0, 0);
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error('Please sign in'); navigate('/login'); return; }
    try {
      await addItem(product.id, quantity);
      toast.success(`${product.name} added to cart!`);
    } catch { toast.error('Failed to add to cart'); }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="product-detail">
            <div style={{ height: 500 }} className="skeleton" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[200, 100, 60, 120, 180, 80].map((h, i) => <div key={i} style={{ height: h }} className="skeleton" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const allImages = [product.image_url, ...(product.images || [])].filter(Boolean);
  if (allImages.length === 0) allImages.push('https://placehold.co/600x600/13162A/6C63FF?text=No+Image');

  const discount = product.discount_percent > 0 ? product.discount_percent : null;

  return (
    <div className="page" style={{ paddingBottom: 64 }}>
      <div className="container">
        {/* Back */}
        <button
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: 24 }}
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="product-detail">
          {/* Images */}
          <div className="product-detail-images fade-in">
            <img
              className="product-main-img"
              src={allImages[selectedImg]}
              alt={product.name}
              onError={e => { e.target.src = 'https://placehold.co/600x600/13162A/6C63FF?text=No+Image'; }}
            />
            {allImages.length > 1 && (
              <div className="product-thumbs">
                {allImages.map((img, i) => (
                  <img
                    key={i}
                    className={`product-thumb ${selectedImg === i ? 'active' : ''}`}
                    src={img}
                    alt=""
                    onClick={() => setSelectedImg(i)}
                    onError={e => { e.target.src = 'https://placehold.co/72x72/13162A/6C63FF?text=+'; }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="product-detail-info fade-in">
            <div className="product-detail-brand">{product.brand}</div>
            <h1 className="product-detail-name">{product.name}</h1>

            {/* Rating */}
            <div className="product-detail-rating">
              <StarRating rating={product.rating} />
              <strong>{product.rating.toFixed(1)}</strong>
              <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                ({product.review_count.toLocaleString()} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="product-detail-prices">
              <span className="product-detail-price">₹{product.price.toLocaleString()}</span>
              {product.original_price && product.original_price > product.price && (
                <span className="price-original">₹{product.original_price.toLocaleString()}</span>
              )}
              {discount && (
                <span className="badge badge-success">{discount.toFixed(0)}% off</span>
              )}
            </div>

            {/* Stock */}
            <div style={{ marginBottom: 16 }}>
              {product.stock > 0 ? (
                <span className="badge badge-success">✓ In Stock ({product.stock} units)</span>
              ) : (
                <span className="badge badge-accent">✗ Out of Stock</span>
              )}
            </div>

            {/* Short desc */}
            {product.short_description && (
              <p style={{ color: 'var(--text-muted)', fontSize: 15, marginBottom: 20, lineHeight: 1.6 }}>
                {product.short_description}
              </p>
            )}

            {/* Features */}
            {product.features && product.features.length > 0 && (
              <ul className="product-features">
                {product.features.map((f, i) => (
                  <li key={i} className="product-feature">{f}</li>
                ))}
              </ul>
            )}

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="product-specs">
                <h3 style={{ fontSize: 15, marginBottom: 12, color: 'var(--text-muted)' }}>Specifications</h3>
                {Object.entries(product.specifications).map(([k, v]) => (
                  <div key={k} className="spec-row">
                    <span className="spec-key">{k}</span>
                    <span className="spec-val">{v}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
                {product.tags.map(t => <span key={t} className="tag">#{t}</span>)}
              </div>
            )}

            {/* Quantity */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Quantity:</span>
              <div className="cart-qty">
                <button className="qty-btn" onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                <span className="qty-val">{quantity}</span>
                <button className="qty-btn" onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
            </div>

            {/* Actions */}
            <div className="product-actions">
              <button
                className="btn btn-primary btn-lg"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                id="product-add-to-cart"
              >
                <ShoppingCart size={18} /> Add to Cart
              </button>
              <button
                className="btn btn-accent btn-lg"
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                id="product-buy-now"
              >
                Buy Now
              </button>
              <button className="btn btn-ghost" id="product-wishlist">
                <Heart size={18} />
              </button>
            </div>

            {/* Trust badges */}
            <div style={{ display: 'flex', gap: 20, marginTop: 24, flexWrap: 'wrap' }}>
              {[
                { icon: <Truck size={16} />, t: 'Free Delivery' },
                { icon: <Shield size={16} />, t: '1 Year Warranty' },
                { icon: <RefreshCw size={16} />, t: '10-Day Returns' },
              ].map((b, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                  <span style={{ color: 'var(--success)' }}>{b.icon}</span> {b.t}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="section">
            <h2 className="section-title">Related Products</h2>
            <p className="section-subtitle">Similar items you might like</p>
            <div className="grid-4">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
