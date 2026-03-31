import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, useTheme } from '../App';
import { Sparkles, Eye, EyeOff, ArrowLeft, Sun, Moon, Mail, KeyRound, CheckCircle2, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';

const API = process.env.REACT_APP_BACKEND_URL;

export default function Auth() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') || 'login';
  const resetToken = searchParams.get('token') || '';

  const [view, setView] = useState(
    initialMode === 'reset' ? 'reset-password' :
    initialMode === 'magic' ? 'magic-verify' :
    initialMode === 'register' ? 'register' : 'login'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [sentEmail, setSentEmail] = useState('');
  const nav = useNavigate();
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Auto-verify magic link on mount
  useEffect(() => {
    if (view === 'magic-verify' && resetToken) {
      verifyMagicLink();
    }
  }, []); // eslint-disable-line

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = view === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body = view === 'register' ? { name, email, password } : { email, password };
      const res = await fetch(`${API}${endpoint}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Something went wrong');
      login(data.token, data.user);
      toast.success(view === 'register' ? 'Welcome! Your 14-day Pro trial has started.' : 'Welcome back!');
      nav('/dashboard');
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/forgot-password`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Request failed');
      setSentEmail(email);
      setSuccessMessage(`Check your inbox! We sent a recovery link to ${email}`);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/reset-password`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: resetToken, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Reset failed');
      setSuccessMessage('Password updated! You can now sign in with your new password.');
      setTimeout(() => { setView('login'); setSuccessMessage(''); }, 3000);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const handleMagicLink = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/magic-link`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Request failed');
      setSentEmail(email);
      setSuccessMessage(`Magic link sent! Check your inbox at ${email}`);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const verifyMagicLink = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/verify-magic`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: resetToken }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Invalid magic link');
      login(data.token, data.user);
      toast.success('Signed in via magic link!');
      nav('/dashboard');
    } catch (err) {
      toast.error(err.message);
      setView('login');
    }
    finally { setLoading(false); }
  };

  const linkStyle = {
    background: 'none', border: 'none', color: '#3B82F6', fontWeight: 600,
    cursor: 'pointer', fontSize: 12, padding: 0, transition: 'all 0.15s',
    textDecoration: 'none',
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

          {/* ── Success State ── */}
          {successMessage ? (
            <div data-testid="success-state" style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%', background: '#3B82F620',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
              }}>
                <CheckCircle2 size={28} color="#3B82F6" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Check your inbox</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
                {successMessage}
              </p>
              <button data-testid="back-to-signin-btn"
                onClick={() => { setSuccessMessage(''); setSentEmail(''); setView('login'); }}
                className="ec-btn ec-btn-secondary" style={{ fontSize: 12 }}>
                <ArrowLeft size={14} /> Back to Sign In
              </button>
            </div>
          ) : view === 'login' || view === 'register' ? (
            <>
              {/* ── Sign In / Register ── */}
              <h2 data-testid="auth-heading" style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 4 }}>
                {view === 'register' ? 'Create your account' : 'Welcome back'}
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>
                {view === 'register' ? 'Start your 14-day free Professional trial.' : 'Sign in to continue planning.'}
              </p>
              {view === 'register' && (
                <div style={{ marginBottom: 16 }}>
                  <span className="ec-trial-badge" data-testid="signup-trial-badge">14-Day Free Trial — No Credit Card Required</span>
                </div>
              )}
              <form onSubmit={handleLogin}>
                {view === 'register' && (
                  <div style={{ marginBottom: 16 }}>
                    <label className="ec-label">Full Name</label>
                    <input data-testid="name-input" className="ec-input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required />
                  </div>
                )}
                <div style={{ marginBottom: 16 }}>
                  <label className="ec-label">Email</label>
                  <input data-testid="email-input" className="ec-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
                </div>
                <div style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="ec-label" style={{ margin: 0 }}>Password</label>
                    {view === 'login' && (
                      <button type="button" data-testid="forgot-password-link"
                        onClick={() => { setView('forgot'); setSuccessMessage(''); }}
                        style={{ ...linkStyle }}
                        onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                        onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div style={{ position: 'relative', marginTop: 6 }}>
                    <input data-testid="password-input" className="ec-input" type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 characters" required minLength={6} />
                    <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div style={{ marginBottom: 20 }} />
                <button data-testid="auth-submit-btn" type="submit" disabled={loading} className="ec-btn ec-btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px 0', fontSize: 14, opacity: loading ? 0.6 : 1 }}>
                  {loading ? 'Please wait...' : view === 'register' ? 'Start Free Trial' : 'Sign In'}
                </button>
              </form>

              {/* Magic Link Option */}
              {view === 'login' && (
                <div style={{ marginTop: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                    <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>or</span>
                    <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                  </div>
                  <button data-testid="magic-link-btn"
                    onClick={() => { setView('magic'); setSuccessMessage(''); }}
                    className="ec-btn ec-btn-secondary"
                    style={{
                      width: '100%', justifyContent: 'center', padding: '10px 0', fontSize: 13,
                      gap: 8, border: '1px solid var(--border)',
                    }}>
                    <Wand2 size={15} color="#3B82F6" /> Sign in with Magic Link
                  </button>
                </div>
              )}

              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 20 }}>
                {view === 'register' ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button data-testid="toggle-auth-mode-btn" onClick={() => setView(view === 'register' ? 'login' : 'register')} style={{ ...linkStyle, fontSize: 13 }}
                  onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                  onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
                  {view === 'register' ? 'Sign In' : 'Sign Up'}
                </button>
              </p>
            </>
          ) : view === 'forgot' ? (
            <>
              {/* ── Forgot Password ── */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, background: '#3B82F615',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Mail size={18} color="#3B82F6" />
                </div>
                <div>
                  <h2 data-testid="forgot-heading" style={{ fontSize: 18, fontWeight: 700 }}>Reset your password</h2>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>We'll send a recovery link to your email</p>
                </div>
              </div>
              <form onSubmit={handleForgotPassword}>
                <div style={{ marginBottom: 20 }}>
                  <label className="ec-label">Email address</label>
                  <input data-testid="forgot-email-input" className="ec-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoFocus />
                </div>
                <button data-testid="send-reset-btn" type="submit" disabled={loading} className="ec-btn ec-btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px 0', fontSize: 14, opacity: loading ? 0.6 : 1 }}>
                  {loading ? 'Sending...' : 'Send Recovery Link'}
                </button>
              </form>
              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 16 }}>
                <button data-testid="back-to-login-from-forgot"
                  onClick={() => setView('login')} style={{ ...linkStyle, fontSize: 13 }}
                  onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                  onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
                  <ArrowLeft size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />Back to Sign In
                </button>
              </p>
            </>
          ) : view === 'magic' ? (
            <>
              {/* ── Magic Link ── */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, background: '#3B82F615',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Wand2 size={18} color="#3B82F6" />
                </div>
                <div>
                  <h2 data-testid="magic-heading" style={{ fontSize: 18, fontWeight: 700 }}>Passwordless sign in</h2>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Get a secure link sent to your email</p>
                </div>
              </div>
              <form onSubmit={handleMagicLink}>
                <div style={{ marginBottom: 20 }}>
                  <label className="ec-label">Email address</label>
                  <input data-testid="magic-email-input" className="ec-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoFocus />
                </div>
                <button data-testid="send-magic-btn" type="submit" disabled={loading} className="ec-btn ec-btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px 0', fontSize: 14, opacity: loading ? 0.6 : 1 }}>
                  {loading ? 'Sending...' : 'Send Magic Link'}
                </button>
              </form>
              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 16 }}>
                <button data-testid="back-to-login-from-magic"
                  onClick={() => setView('login')} style={{ ...linkStyle, fontSize: 13 }}
                  onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                  onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
                  <ArrowLeft size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />Back to Sign In
                </button>
              </p>
            </>
          ) : view === 'reset-password' ? (
            <>
              {/* ── Reset Password (from email link) ── */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, background: '#3B82F615',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <KeyRound size={18} color="#3B82F6" />
                </div>
                <div>
                  <h2 data-testid="reset-heading" style={{ fontSize: 18, fontWeight: 700 }}>Set new password</h2>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Choose a strong password for your account</p>
                </div>
              </div>
              <form onSubmit={handleResetPassword}>
                <div style={{ marginBottom: 16 }}>
                  <label className="ec-label">New Password</label>
                  <div style={{ position: 'relative' }}>
                    <input data-testid="new-password-input" className="ec-input" type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 characters" required minLength={6} autoFocus />
                    <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label className="ec-label">Confirm Password</label>
                  <input data-testid="confirm-password-input" className="ec-input" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter password" required minLength={6} />
                </div>
                <button data-testid="update-password-btn" type="submit" disabled={loading} className="ec-btn ec-btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px 0', fontSize: 14, opacity: loading ? 0.6 : 1 }}>
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </>
          ) : view === 'magic-verify' ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div className="ec-spinner" style={{ margin: '0 auto 16px' }} />
              <p style={{ fontSize: 14, fontWeight: 600 }}>Verifying your magic link...</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>You'll be redirected automatically</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
