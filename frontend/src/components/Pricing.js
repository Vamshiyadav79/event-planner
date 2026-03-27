import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Check, ArrowLeft, Sun, Moon } from 'lucide-react';
import { useTheme } from '../App';

export default function Pricing() {
  const nav = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const tiers = [
    { name: 'Starter', price: 9, desc: 'For individuals planning occasional events.', features: ['Up to 5 events', 'Vendor management', 'Budget tracker', 'Guest list & RSVP', 'Timeline & checklist', 'Seating arrangements'] },
    { name: 'Professional', price: 24, popular: true, desc: 'For planners who need the full toolkit.', features: ['Unlimited events', 'Everything in Starter', 'AI Event Assistant (Gemini)', 'Client Portal (Magic Links)', 'Smart-Nudge email reminders', 'Priority support'] },
  ];

  return (
    <div style={{ minHeight: '100vh' }}>
      <nav style={{ borderBottom: '1px solid var(--border)', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1120, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => nav('/')} className="ec-btn ec-btn-ghost"><ArrowLeft size={16} /></button>
          <Sparkles size={16} color="var(--accent)" />
          <span style={{ fontSize: 15, fontWeight: 700 }}>EventCraft</span>
        </div>
        <button onClick={toggleTheme} className="ec-btn ec-btn-ghost">{theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}</button>
      </nav>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '60px 24px', textAlign: 'center' }}>
        <span className="ec-trial-badge" data-testid="pricing-trial-badge" style={{ marginBottom: 20, display: 'inline-flex' }}>
          14-Day Free Trial — No Credit Card Required
        </span>
        <h1 data-testid="pricing-heading" style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 8 }}>Choose your plan</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 48 }}>Every new account starts with 14 days of Professional access. Free.</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {tiers.map(t => (
            <div key={t.name} data-testid={`tier-${t.name.toLowerCase()}`} className="ec-card" style={{ padding: 32, textAlign: 'left', border: t.popular ? '2px solid var(--accent)' : undefined, position: 'relative' }}>
              {t.popular && <span className="ec-badge ec-badge-blue" style={{ position: 'absolute', top: 20, right: 20 }}>Recommended</span>}
              <p style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{t.name}</p>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>{t.desc}</p>
              <p style={{ fontSize: 42, fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 4 }}>${t.price}<span style={{ fontSize: 15, fontWeight: 400, color: 'var(--text-secondary)' }}>/month</span></p>
              <ul style={{ listStyle: 'none', padding: 0, margin: '20px 0 24px' }}>
                {t.features.map(f => (
                  <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
                    <Check size={15} color="var(--accent)" style={{ flexShrink: 0 }} />{f}
                  </li>
                ))}
              </ul>
              <button data-testid={`select-${t.name.toLowerCase()}`} onClick={() => nav('/auth?mode=register')} className={`ec-btn ${t.popular ? 'ec-btn-primary' : 'ec-btn-secondary'}`} style={{ width: '100%', justifyContent: 'center', padding: '12px 0', fontSize: 14 }}>
                Start Free Trial
              </button>
            </div>
          ))}
        </div>

        {/* Privacy & Rights Footer */}
        <div style={{ marginTop: 48, borderTop: '1px solid var(--border)', paddingTop: 32, textAlign: 'left' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
            <div>
              <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Privacy Policy</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                EventCraft is committed to protecting your privacy. We collect only essential information needed to provide our services. Your event data, guest lists, and financial information are encrypted and never shared with third parties. We use industry-standard security practices including TLS encryption and secure database storage. You may request deletion of your data at any time by contacting our support team.
              </p>
            </div>
            <div>
              <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Ownership & Rights</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                All content you create on EventCraft — including events, budgets, guest lists, and vendor records — remains your intellectual property. EventCraft does not claim ownership over any user-generated content. Our platform, brand, and software are the property of EventCraft Inc. By using our services, you agree to our Terms of Service. All rights reserved.
              </p>
            </div>
          </div>
          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={14} color="var(--accent)" />
              <span style={{ fontSize: 13, fontWeight: 600 }}>EventCraft</span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>© 2026 EventCraft Inc. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
