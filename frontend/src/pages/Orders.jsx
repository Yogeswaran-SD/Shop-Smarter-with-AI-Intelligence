import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ChevronDown, ChevronUp } from 'lucide-react';
import { ordersAPI } from '../api';
import { useAuthStore } from '../store';

const STATUS_COLORS = {
  pending: 'warning', processing: 'primary', shipped: 'info',
  delivered: 'success', cancelled: 'accent'
};
const STATUS_ICONS = {
  pending: '⏳', processing: '⚙️', shipped: '🚚', delivered: '✅', cancelled: '❌'
};

export default function Orders() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    ordersAPI.list().then(res => setOrders(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page flex-center"><div className="spinner" /></div>;

  if (orders.length === 0) return (
    <div className="page">
      <div className="container">
        <div className="empty-state" style={{ marginTop: 80 }}>
          <div className="empty-state-icon"><Package size={64} /></div>
          <h2>No orders yet</h2>
          <p style={{ marginBottom: 24 }}>Your order history will appear here</p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/products')}>Start Shopping</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page" style={{ paddingBottom: 64 }}>
      <div className="container">
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>
          <Package size={24} style={{ verticalAlign: 'middle', marginRight: 10 }} />
          My Orders
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 32 }}>{orders.length} order{orders.length > 1 ? 's' : ''} placed</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map(order => {
            const isOpen = expanded[order.id];
            const statusClass = STATUS_COLORS[order.status] || 'warning';
            return (
              <div key={order.id} className="card fade-in" style={{ overflow: 'visible' }}>
                <div
                  style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer', flexWrap: 'wrap' }}
                  onClick={() => setExpanded(prev => ({ ...prev, [order.id]: !prev[order.id] }))}
                  id={`order-${order.id}`}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>Order #{order.id}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </div>
                  </div>
                  <span className={`badge badge-${statusClass}`}>
                    {STATUS_ICONS[order.status]} {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                  <div style={{ fontWeight: 800, fontSize: 18 }}>₹{order.total_amount.toLocaleString()}</div>
                  {isOpen ? <ChevronUp size={18} color="var(--text-muted)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
                </div>

                {isOpen && (
                  <div style={{ borderTop: '1px solid var(--border)', padding: '20px 24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {order.items.map(item => (
                        <div key={item.id} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                          <img
                            src={item.product.image_url || 'https://placehold.co/64x64/1E2340/6C63FF?text=P'}
                            alt={item.product.name}
                            style={{ width: 64, height: 64, objectFit: 'contain', background: 'var(--bg-card-hover)', borderRadius: 10, padding: 8, cursor: 'pointer', flexShrink: 0 }}
                            onClick={() => navigate(`/products/${item.product.id}`)}
                            onError={e => { e.target.src = 'https://placehold.co/64x64/1E2340/6C63FF?text=P'; }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{item.product.name}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Qty: {item.quantity} × ₹{item.price.toLocaleString()}</div>
                          </div>
                          <div style={{ fontWeight: 700 }}>₹{(item.price * item.quantity).toLocaleString()}</div>
                        </div>
                      ))}
                    </div>

                    <div className="divider" />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Payment: {order.payment_method}</span>
                      <span style={{ color: 'var(--text-muted)' }}>Status: {order.payment_status}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
