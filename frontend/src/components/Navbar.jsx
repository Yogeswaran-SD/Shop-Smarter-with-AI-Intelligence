import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, User, Zap, LogOut, Package } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore, useCartStore } from '../store';

export default function Navbar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { itemCount } = useCartStore();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/products?q=${encodeURIComponent(query.trim())}`);
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <div className="navbar-logo-icon">🛒</div>
          <span>ShopSmart <span style={{color:'var(--primary-light)'}}>AI</span></span>
        </Link>

        {/* Search */}
        <form className="navbar-search hide-mobile" onSubmit={handleSearch}>
          <Search size={16} className="navbar-search-icon" />
          <input
            className="navbar-search-input"
            placeholder="Search products, brands, categories..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </form>

        {/* Actions */}
        <div className="navbar-actions">
          <Link to="/products" className="navbar-btn" title="Products">
            <Zap size={18} />
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/cart" className="navbar-btn" title="Cart">
                <ShoppingCart size={18} />
                {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
              </Link>
              <Link to="/orders" className="navbar-btn" title="Orders">
                <Package size={18} />
              </Link>
              <div style={{position:'relative'}}>
                <button
                  className="navbar-btn"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  style={{background: showUserMenu ? 'var(--bg-glass-hover)' : undefined}}
                >
                  <User size={18} />
                </button>
                {showUserMenu && (
                  <div style={{
                    position:'absolute', right:0, top:'calc(100% + 8px)',
                    background:'var(--bg-card)', border:'1px solid var(--border)',
                    borderRadius:'var(--radius)', padding:'8px', minWidth:'180px',
                    boxShadow:'var(--shadow)', zIndex:100
                  }}>
                    <div style={{padding:'8px 12px', borderBottom:'1px solid var(--border)', marginBottom:'4px'}}>
                      <div style={{fontSize:'13px', fontWeight:600}}>{user?.full_name || user?.username}</div>
                      <div style={{fontSize:'12px', color:'var(--text-muted)'}}>{user?.email}</div>
                    </div>
                    <Link to="/orders" onClick={() => setShowUserMenu(false)} style={{display:'flex', alignItems:'center', gap:8, padding:'8px 12px', fontSize:'14px', borderRadius:'8px', color:'var(--text-muted)', transition:'var(--transition)'}}>
                      <Package size={14}/> My Orders
                    </Link>
                    <button onClick={handleLogout} style={{display:'flex', alignItems:'center', gap:8, padding:'8px 12px', fontSize:'14px', width:'100%', background:'none', border:'none', color:'var(--danger)', cursor:'pointer', borderRadius:'8px'}}>
                      <LogOut size={14}/> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
