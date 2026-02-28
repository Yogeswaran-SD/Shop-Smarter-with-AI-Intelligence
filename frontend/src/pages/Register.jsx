import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuthStore();
  const [form, setForm] = useState({ email: '', username: '', full_name: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register({ email: form.email, username: form.username, full_name: form.full_name, password: form.password });
      toast.success('Account created! Welcome aboard! 🎉');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="auth-logo">
          <div style={{ width: 56, height: 56, background: 'linear-gradient(135deg, var(--primary), var(--accent))', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 16px' }}>🛒</div>
          <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 22 }}>ShopSmart <span style={{ color: 'var(--primary-light)' }}>AI</span></div>
        </div>

        <h1 className="auth-title">Create Account</h1>
        <p className="auth-sub">Join ShopSmart AI and shop smarter</p>

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="input" type="text" name="full_name" placeholder="Yogi Kumar" value={form.full_name} onChange={handle} id="reg-fullname" />
          </div>
          <div className="form-group">
            <label className="form-label">Username *</label>
            <input className="input" type="text" name="username" placeholder="yogikumar" value={form.username} onChange={handle} required id="reg-username" />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input className="input" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handle} required id="reg-email" />
          </div>
          <div className="form-group">
            <label className="form-label">Password *</label>
            <input className="input" type="password" name="password" placeholder="Min. 6 characters" value={form.password} onChange={handle} required id="reg-password" />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm Password *</label>
            <input className="input" type="password" name="confirm" placeholder="Repeat password" value={form.confirm} onChange={handle} required id="reg-confirm" />
          </div>

          {error && <div className="form-error" style={{ marginBottom: 12, padding: '10px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-sm)' }}>{error}</div>}

          <button className="btn btn-primary btn-lg" type="submit" style={{ width: '100%', justifyContent: 'center' }} disabled={loading} id="reg-submit">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="divider" />
        <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
