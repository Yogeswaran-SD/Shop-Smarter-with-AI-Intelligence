import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, MapPin, CheckCircle } from 'lucide-react';
import { ordersAPI } from '../api';
import { useCartStore, useAuthStore } from '../store';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = ['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Cash on Delivery'];

export default function Checkout() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { cart, fetchCart, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Address, 2: Payment, 3: Confirm
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [address, setAddress] = useState({
    name: '', phone: '', street: '', city: '', state: '', pincode: '', country: 'India'
  });
  const [payment, setPayment] = useState('UPI');

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (!cart) fetchCart();
  }, []);

  const handleAddrChange = e => setAddress(a => ({ ...a, [e.target.name]: e.target.value }));

  const placeOrder = async () => {
    setLoading(true);
    try {
      const res = await ordersAPI.create({ shipping_address: address, payment_method: payment });
      setOrderId(res.data.id);
      setSuccess(true);
      clearCart();
      toast.success('Order placed successfully! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="page flex-center" style={{ minHeight: '80vh' }}>
        <div style={{ textAlign: 'center', maxWidth: 480, padding: 40 }}>
          <div style={{ fontSize: 80, marginBottom: 24, animation: 'fadeIn 0.5s ease' }}>🎉</div>
          <CheckCircle size={60} style={{ color: 'var(--success)', marginBottom: 16 }} />
          <h1 style={{ fontSize: 32, marginBottom: 12 }}>Order Confirmed!</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: 8 }}>Your order #{orderId} has been placed successfully.</p>
          <p style={{ color: 'var(--text-muted)', marginBottom: 32, fontSize: 14 }}>You'll receive updates on your order status.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/orders')}>View Orders</button>
            <button className="btn btn-ghost btn-lg" onClick={() => navigate('/products')}>Continue Shopping</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page" style={{ paddingBottom: 64 }}>
      <div className="container">
        <h1 style={{ fontSize: 28, marginBottom: 32 }}>Checkout</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32, alignItems: 'start' }}>
          {/* Steps */}
          <div>
            {/* Step 1: Address */}
            <div className="card" style={{ padding: 28, marginBottom: 20 }}>
              <h3 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                <MapPin size={20} style={{ color: 'var(--primary-light)' }} /> Shipping Address
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[
                  { name: 'name', label: 'Full Name', placeholder: 'Yogi Kumar', full: false },
                  { name: 'phone', label: 'Phone Number', placeholder: '9876543210', full: false },
                  { name: 'street', label: 'Street Address', placeholder: '12, Main Street', full: true },
                  { name: 'city', label: 'City', placeholder: 'Chennai', full: false },
                  { name: 'state', label: 'State', placeholder: 'Tamil Nadu', full: false },
                  { name: 'pincode', label: 'PIN Code', placeholder: '600001', full: false },
                ].map(f => (
                  <div key={f.name} style={{ gridColumn: f.full ? '1 / -1' : 'auto' }}>
                    <label className="form-label">{f.label}</label>
                    <input
                      className="input"
                      name={f.name}
                      placeholder={f.placeholder}
                      value={address[f.name]}
                      onChange={handleAddrChange}
                      id={`addr-${f.name}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Step 2: Payment */}
            <div className="card" style={{ padding: 28 }}>
              <h3 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                <CreditCard size={20} style={{ color: 'var(--primary-light)' }} /> Payment Method
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {PAYMENT_METHODS.map(m => (
                  <label key={m} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: payment === m ? 'rgba(108,99,255,0.1)' : 'var(--bg-input)', border: `1px solid ${payment === m ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'var(--transition)' }}>
                    <input type="radio" name="payment" value={m} checked={payment === m} onChange={() => setPayment(m)} />
                    <span style={{ fontSize: 14, fontWeight: payment === m ? 600 : 400 }}>{m}</span>
                    {payment === m && <CheckCircle size={16} style={{ marginLeft: 'auto', color: 'var(--primary-light)' }} />}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="cart-summary">
            <h3 style={{ fontSize: 18, marginBottom: 20 }}>Order Summary</h3>
            {cart?.items.slice(0, 3).map(item => (
              <div key={item.id} style={{ display: 'flex', gap: 12, marginBottom: 12, fontSize: 13 }}>
                <img
                  src={item.product.image_url || 'https://placehold.co/48x48/1E2340/6C63FF?text=P'}
                  style={{ width: 48, height: 48, objectFit: 'contain', background: 'var(--bg-card-hover)', borderRadius: 8, padding: 4, flexShrink: 0 }}
                  onError={e => { e.target.src = 'https://placehold.co/48x48/1E2340/6C63FF?text=P'; }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, marginBottom: 2, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.product.name}</div>
                  <div style={{ color: 'var(--text-muted)' }}>Qty: {item.quantity}</div>
                </div>
                <div style={{ fontWeight: 700 }}>₹{(item.product.price * item.quantity).toLocaleString()}</div>
              </div>
            ))}
            {cart?.items.length > 3 && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>+{cart.items.length - 3} more items</div>}

            <div className="divider" />
            <div className="flex-between" style={{ fontSize: 14, marginBottom: 8 }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <span>₹{cart?.total_price.toLocaleString()}</span>
            </div>
            <div className="flex-between" style={{ fontSize: 14, marginBottom: 8 }}>
              <span style={{ color: 'var(--text-muted)' }}>Delivery</span>
              <span style={{ color: 'var(--success)' }}>FREE</span>
            </div>
            <div className="divider" />
            <div className="flex-between" style={{ fontWeight: 800, fontSize: 20, marginBottom: 24 }}>
              <span>Total</span>
              <span>₹{cart?.total_price.toLocaleString()}</span>
            </div>

            <button
              className="btn btn-primary btn-lg"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={placeOrder}
              disabled={loading || !address.name || !address.phone || !address.street || !address.city || !address.pincode}
              id="place-order-btn"
            >
              {loading ? 'Placing Order...' : '🛒 Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
