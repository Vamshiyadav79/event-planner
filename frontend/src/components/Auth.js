import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, useTheme } from '../App';
import { Sparkles, Eye, EyeOff, ArrowLeft, Sun, Moon } from 'lucide-react';
import toast from 'react-hot-toast';

const API = process.env.REACT_APP_BACKEND_URL;

export default function Auth() {
  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get('mode') === 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const body = isRegister ? { name, email, password } : { email, password };
      const res = await fetch(`${API}${endpoint}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Something went wrong');
      login(data.token, data.user);
      toast.success(isRegister ? 'Welcome! Your 14-day Pro trial has started.' : 'Welcome back!');
      nav('/dashboard');
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ position: 'fixed', top: 16, right: 16 }}>
        <button onClick={toggleTheme} className="ec-btn ec-btn-ghost">{theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}</button>
      </div>
      <div style={{ width: '100%', maxWidth: 400 }} className="animate-fade-up">
        <button data-testid="back-to-home-btn" onClick={() => nav('/')} className="ec-btn ec-btn-ghost" style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back
        </button>
        <div className="ec-card" style={{ padding: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <Sparkles size={18} color="var(--accent)" />
            <span style={{ fontSize: 15, fontWeight: 700 }}>EventCraft</span>
          </div>
          <h2 data-testid="auth-heading" style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 4 }}>
            {isRegister ? 'Create your account' : 'Welcome back'}
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>
            {isRegister ? 'Start your 14-day free Professional trial.' : 'Sign in to continue planning.'}
          </p>
          {isRegister && (
            <div style={{ marginBottom: 16 }}>
              <span className="ec-trial-badge" data-testid="signup-trial-badge">14-Day Free Trial — No Credit Card Required</span>
            </div>
          )}
          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div style={{ marginBottom: 16 }}>
                <label className="ec-label">Full Name</label>
                <input data-testid="name-input" className="ec-input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required />
              </div>
            )}
            <div style={{ marginBottom: 16 }}>
              <label className="ec-label">Email</label>
              <input data-testid="email-input" className="ec-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label className="ec-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input data-testid="password-input" className="ec-input" type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 characters" required minLength={6} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button data-testid="auth-submit-btn" type="submit" disabled={loading} className="ec-btn ec-btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px 0', fontSize: 14, opacity: loading ? 0.6 : 1 }}>
              {loading ? 'Please wait...' : isRegister ? 'Start Free Trial' : 'Sign In'}
            </button>
          </form>
          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 20 }}>
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button data-testid="toggle-auth-mode-btn" onClick={() => setIsRegister(!isRegister)} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
              {isRegister ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
