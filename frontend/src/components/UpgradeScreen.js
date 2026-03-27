import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useTheme } from '../App';
import { Crown, Clock, ArrowRight, Sparkles, Check, Zap } from 'lucide-react';

export default function UpgradeScreen() {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const nav = useNavigate();

  const trialEnded = user?.trial_ends_at && new Date(user.trial_ends_at) < new Date();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ maxWidth: 520, width: '100%', textAlign: 'center' }}>
        <div className="ec-glass" style={{ borderRadius: 24, padding: '48px 36px' }}>
          {/* Icon */}
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent), #7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px', boxShadow: '0 8px 32px rgba(37, 99, 235, 0.3)'
          }}>
            <Crown size={32} color="white" />
          </div>

          {/* Title */}
          <h1 data-testid="upgrade-heading" style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 8 }}>
            {trialEnded ? 'Your Pro Trial Has Ended' : 'Upgrade to Professional'}
          </h1>

          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 32, maxWidth: 380, margin: '0 auto 32px' }}>
            {trialEnded
              ? 'Your 14-day Professional trial has expired. Upgrade now to continue using AI Assistant, Magic Links, Smart-Nudge, and unlimited events.'
              : 'Unlock the full power of EventCraft with a Professional plan.'}
          </p>

          {/* Trial info */}
          {trialEnded && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center',
              background: 'var(--error)', color: 'white', borderRadius: 10, padding: '10px 20px',
              marginBottom: 24, fontSize: 13, fontWeight: 600
            }}>
              <Clock size={14} /> Trial expired on {new Date(user.trial_ends_at).toLocaleDateString()}
            </div>
          )}

          {/* Features */}
          <div style={{ textAlign: 'left', marginBottom: 32 }}>
            {[
              'Unlimited events',
              'AI Event Assistant (Gemini)',
              'Client Portal with Magic Links',
              'Smart-Nudge email reminders',
              'Priority support',
            ].map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ width: 20, height: 20, borderRadius: 5, background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={12} color="var(--accent)" />
                </div>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{f}</span>
              </div>
            ))}
          </div>

          {/* Price */}
          <div style={{ marginBottom: 28 }}>
            <span style={{ fontSize: 40, fontWeight: 800, fontFamily: 'var(--font-mono)' }}>$24</span>
            <span style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500 }}>/month</span>
          </div>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button data-testid="upgrade-btn" onClick={() => nav('/pricing')} className="ec-btn ec-btn-primary"
              style={{ width: '100%', padding: '14px 24px', fontSize: 15, fontWeight: 600, justifyContent: 'center', borderRadius: 12 }}>
              <Zap size={16} /> Upgrade Now <ArrowRight size={16} />
            </button>

            {!trialEnded && (
              <button data-testid="continue-free-btn" onClick={() => nav('/dashboard')} className="ec-btn ec-btn-secondary"
                style={{ width: '100%', padding: '12px 24px', fontSize: 13, justifyContent: 'center', borderRadius: 12 }}>
                Continue with Starter (Limited)
              </button>
            )}

            {trialEnded && (
              <button data-testid="continue-starter-btn" onClick={() => nav('/dashboard')} className="ec-btn ec-btn-ghost"
                style={{ width: '100%', padding: '12px 24px', fontSize: 12, justifyContent: 'center' }}>
                Continue with Starter plan (limited features)
              </button>
            )}
          </div>

          {/* Logout */}
          <button onClick={() => { logout(); nav('/'); }}
            style={{ marginTop: 20, background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 12, cursor: 'pointer' }}>
            Sign out
          </button>
        </div>

        {/* Powered by */}
        <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Sparkles size={12} color="var(--text-muted)" />
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>EventCraft Professional</span>
        </div>
      </div>
    </div>
  );
}
