import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../App';
import { Sparkles, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const API = process.env.REACT_APP_BACKEND_URL;
const F = 'Playfair Display, serif';
const B = 'DM Sans, sans-serif';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get('mode') === 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const body = isRegister ? { name, email, password } : { email, password };
      const res = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Something went wrong');
      login(data.token, data.user);
      toast.success(isRegister ? 'Welcome to EventCraft!' : 'Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F9F8F6', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ width: '100%', maxWidth: 440 }}
      >
        <button data-testid="back-to-home-btn" onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#6B6A68', fontFamily: B, fontSize: 14, fontWeight: 500, marginBottom: 32 }}>
          <ArrowLeft size={18} /> Back to home
        </button>

        <div style={{ background: 'white', borderRadius: 24, padding: 40, border: '1px solid #E5E1D8', boxShadow: '0 8px 30px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#1B3C35', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={18} color="#C05A44" />
            </div>
            <span style={{ fontFamily: F, fontSize: 20, fontWeight: 700, color: '#1B3C35' }}>EventCraft</span>
          </div>
          <h2 data-testid="auth-heading" style={{ fontFamily: F, fontSize: 30, fontWeight: 700, color: '#1A1A1A', marginBottom: 8 }}>
            {isRegister ? 'Create your account' : 'Welcome back'}
          </h2>
          <p style={{ fontSize: 14, color: '#6B6A68', marginBottom: 32 }}>
            {isRegister ? 'Start planning extraordinary events today.' : 'Sign in to continue planning.'}
          </p>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div style={{ marginBottom: 20 }}>
                <label className="form-label">Full Name</label>
                <input
                  data-testid="name-input"
                  className="form-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                />
              </div>
            )}
            <div style={{ marginBottom: 20 }}>
              <label className="form-label">Email</label>
              <input
                data-testid="email-input"
                className="form-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div style={{ marginBottom: 28 }}>
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  data-testid="password-input"
                  className="form-input"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  required
                  minLength={6}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#6B6A68' }}>
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button
              data-testid="auth-submit-btn"
              type="submit"
              disabled={loading}
              style={{ width: '100%', background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '12px 24px', fontWeight: 600, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: B, opacity: loading ? 0.7 : 1, transition: 'all 0.2s' }}
            >
              {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 14, color: '#6B6A68', marginTop: 24 }}>
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              data-testid="toggle-auth-mode-btn"
              onClick={() => setIsRegister(!isRegister)}
              style={{ background: 'none', border: 'none', color: '#1B3C35', fontWeight: 600, cursor: 'pointer', fontFamily: B, fontSize: 14 }}
            >
              {isRegister ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
