import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCartStore, useAuthStore } from '../store';
import toast from 'react-hot-toast';

export default function Cart() {
  const navigate = useNavigate();
  const { cart, fetchCart, removeItem, updateItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    fetchCart();
  }, [isAuthenticated]);

  if (!cart) {
    return (
      <div className="page flex-center" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  const handleRemove = async (itemId, name) => {
    await removeItem(itemId);
    toast.success(`${name} removed`);
  };

  const handleQty = async (itemId, qty) => {
    if (qty < 1) return;
    await updateItem(itemId, qty);
  };

  const handleCheckout = () => navigate('/checkout');

  if (cart.items.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state" style={{ marginTop: 60 }}>
            <div className="empty-state-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p style={{ marginBottom: 24 }}>Discover amazing products and add them to your cart!</p>
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/products')}>
              <ShoppingBag size={18} /> Start Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  const savings = cart.items.reduce((acc, item) => {
    if (item.product.original_price > item.product.price) {
      return acc + (item.product.original_price - item.product.price) * item.quantity;
    }
    return acc;
  }, 0);

  return (
    <div className="page cart-page">
      <div className="container">
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>
          <ShoppingBag size={24} style={{ verticalAlign: 'middle', marginRight: 10 }} />
          Shopping Cart
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 32 }}>{cart.total_items} item{cart.total_items > 1 ? 's' : ''}</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32, alignItems: 'start' }}>
          {/* Cart Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {cart.items.map(item => (
              <div key={item.id} className="cart-item fade-in">
                <img
                  className="cart-item-img"
                  src={item.product.image_url || 'https://placehold.co/90x90/1E2340/6C63FF?text=Product'}
                  alt={item.product.name}
                  onError={e => { e.target.src = 'https://placehold.co/90x90/1E2340/6C63FF?text=Product'; }}
                  onClick={() => navigate(`/products/${item.product.id}`)}
                  style={{ cursor: 'pointer' }}
                />
                <div className="cart-item-info">
                  <div
                    className="cart-item-name"
                    onClick={() => navigate(`/products/${item.product.id}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    {item.product.name}
                  </div>
                  <div className="cart-item-brand">{item.product.brand}</div>
                  <div className="cart-qty">
                    <button className="qty-btn" onClick={() => handleQty(item.id, item.quantity - 1)}>−</button>
                    <span className="qty-val">{item.quantity}</span>
                    <button className="qty-btn" onClick={() => handleQty(item.id, item.quantity + 1)}>+</button>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                  <span className="price-current">₹{(item.product.price * item.quantity).toLocaleString()}</span>
                  {item.quantity > 1 && (
                    <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>₹{item.product.price.toLocaleString()} each</span>
                  )}
                  <button
                    style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}
                    onClick={() => handleRemove(item.id, item.product.name)}
                    id={`remove-cart-item-${item.id}`}
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="cart-summary">
            <h3 style={{ fontSize: 18, marginBottom: 20 }}>Order Summary</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
              <div className="flex-between">
                <span style={{ color: 'var(--text-muted)' }}>Subtotal ({cart.total_items} items)</span>
                <span>₹{cart.total_price.toLocaleString()}</span>
              </div>
              {savings > 0 && (
                <div className="flex-between">
                  <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}><Tag size={13} /> Total Savings</span>
                  <span style={{ color: 'var(--success)' }}>-₹{savings.toLocaleString()}</span>
                </div>
              )}
              <div className="flex-between">
                <span style={{ color: 'var(--text-muted)' }}>Delivery</span>
                <span style={{ color: 'var(--success)' }}>FREE</span>
              </div>
            </div>

            <div className="divider" />

            <div className="flex-between" style={{ marginBottom: 20 }}>
              <span style={{ fontWeight: 700, fontSize: 17 }}>Total</span>
              <span style={{ fontWeight: 800, fontSize: 22 }}>₹{cart.total_price.toLocaleString()}</span>
            </div>

            {savings > 0 && (
              <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--success)', textAlign: 'center' }}>
                🎉 You save ₹{savings.toLocaleString()} on this order!
              </div>
            )}

            <button
              className="btn btn-primary btn-lg"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={handleCheckout}
              id="proceed-to-checkout"
            >
              Proceed to Checkout <ArrowRight size={18} />
            </button>

            <button
              className="btn btn-ghost"
              style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
              onClick={() => navigate('/products')}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
