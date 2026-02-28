import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Star, Zap, Shield, Truck, RefreshCw } from 'lucide-react';
import { productsAPI } from '../api';
import ProductCard from '../components/ProductCard';

const HERO_FEATURES = [
  { icon: <Zap size={18} />, text: 'AI-Powered Recommendations' },
  { icon: <Shield size={18} />, text: 'Secure Payments' },
  { icon: <Truck size={18} />, text: 'Fast Delivery' },
  { icon: <RefreshCw size={18} />, text: 'Easy Returns' },
];

const CATEGORIES = [
  { name: 'Mobiles', icon: '📱', slug: 'mobiles' },
  { name: 'Laptops', icon: '💻', slug: 'laptops' },
  { name: 'Audio', icon: '🎧', slug: 'audio' },
  { name: 'Cameras', icon: '📷', slug: 'cameras' },
  { name: 'Clothing', icon: '👕', slug: 'clothing' },
  { name: 'Home & Kitchen', icon: '🏠', slug: 'home-kitchen' },
  { name: 'Books', icon: '📚', slug: 'books' },
  { name: 'Sports', icon: '⚽', slug: 'sports' },
];

export default function Home() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [featRes, trendRes] = await Promise.all([
          productsAPI.featured(8),
          productsAPI.trending(8),
        ]);
        setFeatured(featRes.data);
        setTrending(trendRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="page">
      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-grid-overlay" />
        <div className="container">
          <div className="hero-content fade-in">
            <div className="hero-label">
              <Zap size={14} />
              AI-Powered Smart E-Commerce Platform
            </div>
            <h1 className="hero-title">
              Shop Smarter with{' '}
              <span className="gradient-text">AI Intelligence</span>
            </h1>
            <p className="hero-sub">
              Discover products tailored to you using our hybrid recommendation engine —
              combining content-based filtering, collaborative intelligence, and real-time
              behavioral analytics.
            </p>
            <div className="hero-actions">
              <button
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/products')}
                id="hero-shop-now"
              >
                Shop Now <ArrowRight size={18} />
              </button>
              <button
                className="btn btn-ghost btn-lg"
                onClick={() => document.getElementById('chat-widget-fab')?.click()}
                id="hero-ask-ai"
              >
                Ask AI Assistant
              </button>
            </div>
            <div className="hero-stats">
              <div>
                <div className="hero-stat-val gradient-text">50K+</div>
                <div className="hero-stat-lbl">Products</div>
              </div>
              <div>
                <div className="hero-stat-val gradient-text">4.8★</div>
                <div className="hero-stat-lbl">Avg Rating</div>
              </div>
              <div>
                <div className="hero-stat-val gradient-text">99%</div>
                <div className="hero-stat-lbl">Satisfied Customers</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ background: 'var(--bg-card)', padding: '20px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap' }}>
            {HERO_FEATURES.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-muted)', fontSize: 14 }}>
                <span style={{ color: 'var(--primary-light)' }}>{f.icon}</span>
                {f.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Browse Categories</h2>
          <p className="section-subtitle">Find exactly what you're looking for</p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => navigate(`/products?category=${cat.slug}`)}
                id={`cat-${cat.slug}`}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  padding: '20px 24px', background: 'var(--bg-card)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                  cursor: 'pointer', transition: 'var(--transition)', minWidth: 100,
                  color: 'inherit'
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-glow)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <span style={{ fontSize: 32 }}>{cat.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED ── */}
      <section className="section">
        <div className="container">
          <div className="flex-between" style={{ marginBottom: 8 }}>
            <h2 className="section-title" style={{ margin: 0 }}>
              <Star size={24} style={{ display: 'inline', verticalAlign: 'middle', color: 'var(--warning)', marginRight: 10 }} />
              Featured Products
            </h2>
            <Link to="/products?is_featured=true" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <p className="section-subtitle">Handpicked best-sellers with outstanding quality</p>

          {loading ? (
            <div className="grid-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', height: 380 }} className="skeleton" />
              ))}
            </div>
          ) : (
            <div className="grid-4">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── TRENDING ── */}
      <section className="section" style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(108,99,255,0.05) 50%, transparent 100%)' }}>
        <div className="container">
          <div className="flex-between" style={{ marginBottom: 8 }}>
            <h2 className="section-title" style={{ margin: 0 }}>
              <TrendingUp size={24} style={{ display: 'inline', verticalAlign: 'middle', color: 'var(--accent)', marginRight: 10 }} />
              Trending Now
            </h2>
            <Link to="/products?is_trending=true" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <p className="section-subtitle">What everyone's buying right now</p>

          {loading ? (
            <div className="scroll-row">
              {[...Array(5)].map((_, i) => (
                <div key={i} style={{ minWidth: 260, height: 380, flexShrink: 0 }} className="skeleton" />
              ))}
            </div>
          ) : (
            <div className="scroll-row">
              {trending.map(p => (
                <div key={p.id} style={{ minWidth: 260, flexShrink: 0 }}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── AI BANNER ── */}
      <section className="section">
        <div className="container">
          <div style={{
            background: 'linear-gradient(135deg, rgba(108,99,255,0.15) 0%, rgba(255,107,107,0.1) 100%)',
            border: '1px solid rgba(108,99,255,0.3)',
            borderRadius: 'var(--radius-lg)',
            padding: '48px 40px',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 0%, rgba(108,99,255,0.2) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'relative' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🤖</div>
              <h2 style={{ fontSize: 'clamp(24px, 4vw, 36px)', marginBottom: 12 }}>
                Meet Your <span className="gradient-text">AI Shopping Assistant</span>
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 560, margin: '0 auto 28px' }}>
                Powered by a local LLM (gemma:2b), our assistant understands your needs,
                respects your budget, and finds the perfect products from our database.
              </p>
              <button
                className="btn btn-primary btn-lg"
                onClick={() => document.getElementById('chat-widget-fab')?.click()}
                id="banner-chat-cta"
              >
                Try AI Assistant Now <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '32px 0', color: 'var(--text-dim)', textAlign: 'center', fontSize: 14 }}>
        <div className="container">
          <p>🛒 <strong style={{color:'var(--text-muted)'}}>ShopSmart AI</strong> — AI-Powered Smart E-Commerce Platform</p>
          <p style={{ marginTop: 4 }}>Developed by <strong style={{color:'var(--primary-light)'}}>Yogi</strong> | Final Year CSE, VRSCET | 2025</p>
        </div>
      </footer>
    </div>
  );
}
