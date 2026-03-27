import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Sun, Moon, Check } from 'lucide-react';
import { useTheme } from '../App';

const IMAGES = {
  hero: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&h=700&fit=crop",
  corporate: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=400&fit=crop",
  wedding: "https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=400&fit=crop",
  birthday: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop",
  conference: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=600&h=400&fit=crop",
  social: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop",
  custom: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop",
};

const fade = { hidden: { opacity: 0, y: 20 }, visible: i => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }) };

export default function Landing() {
  const nav = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const features = [
    { title: 'Event Dashboard', desc: 'Bird\'s-eye view of every event with real-time stats and quick actions.' },
    { title: 'Budget Tracker', desc: 'Compare estimated vs actual costs across categories in real time.' },
    { title: 'Guest & RSVP', desc: 'Track invitations, RSVPs, meal preferences and plus-ones.' },
    { title: 'Timeline & Tasks', desc: 'Priority-based checklists with due dates and team assignments.' },
    { title: 'Seating Plans', desc: 'Visual table designer with drag-and-drop guest assignment.' },
    { title: 'Vendor Hub', desc: 'Manage all service providers, costs and contracts in one place.' },
  ];

  const eventTypes = [
    { name: 'Weddings', img: IMAGES.wedding },
    { name: 'Corporate', img: IMAGES.corporate },
    { name: 'Birthdays', img: IMAGES.birthday },
    { name: 'Conferences', img: IMAGES.conference },
    { name: 'Social', img: IMAGES.social },
    { name: 'Custom', img: IMAGES.custom },
  ];

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Nav */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: 'var(--bg)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={18} color="var(--accent)" />
            <span data-testid="brand-logo" style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.02em' }}>EventCraft</span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button data-testid="theme-toggle" onClick={toggleTheme} className="ec-btn ec-btn-ghost" style={{ padding: 8 }}>
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <button data-testid="nav-pricing-btn" onClick={() => nav('/pricing')} className="ec-btn ec-btn-ghost">Pricing</button>
            <button data-testid="nav-login-btn" onClick={() => nav('/auth')} className="ec-btn ec-btn-secondary">Sign In</button>
            <button data-testid="nav-signup-btn" onClick={() => nav('/auth?mode=register')} className="ec-btn ec-btn-primary">Get Started</button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ paddingTop: 100, maxWidth: 1120, margin: '0 auto', padding: '120px 24px 60px' }}>
        <motion.div initial="hidden" animate="visible" style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto' }}>
          <motion.div variants={fade} custom={0}>
            <span className="ec-trial-badge" data-testid="trial-badge" style={{ marginBottom: 20, display: 'inline-flex' }}>
              14-Day Free Trial — No Credit Card Required
            </span>
          </motion.div>
          <motion.h1 variants={fade} custom={1} data-testid="hero-heading" style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 20 }}>
            Every event,{' '}<span style={{ color: 'var(--accent)' }}>flawlessly</span>{' '}crafted.
          </motion.h1>
          <motion.p variants={fade} custom={2} style={{ fontSize: 17, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 32, maxWidth: 520, margin: '0 auto 32px' }}>
            From intimate gatherings to grand corporate conferences. Plan, manage, and execute any event with precision.
          </motion.p>
          <motion.div variants={fade} custom={3} style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button data-testid="hero-cta-btn" onClick={() => nav('/auth?mode=register')} className="ec-btn ec-btn-primary" style={{ padding: '12px 28px', fontSize: 14 }}>
              Start Free Trial <ArrowRight size={16} />
            </button>
            <button onClick={() => nav('/pricing')} className="ec-btn ec-btn-secondary" style={{ padding: '12px 28px', fontSize: 14 }}>
              View Pricing
            </button>
          </motion.div>
        </motion.div>

        {/* Hero Image */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} style={{ marginTop: 56 }}>
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,0.1)' }}>
            <img src={IMAGES.hero} alt="Event planning" style={{ width: '100%', height: 420, objectFit: 'cover', objectPosition: 'center', display: 'block' }} />
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 24px', maxWidth: 1120, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 8 }}>Features</p>
          <h2 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em' }}>Everything you need to plan.</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
          {features.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
              className="ec-card ec-card-hover" style={{ padding: 24, cursor: 'default' }}
            >
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Event Types */}
      <section style={{ padding: '60px 24px 80px', maxWidth: 1120, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 8 }}>For every occasion</p>
          <h2 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em' }}>Plan any event, any scale.</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {eventTypes.map((t, i) => (
            <motion.div key={t.name} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
              className="ec-card ec-card-hover" style={{ overflow: 'hidden', cursor: 'default' }}
            >
              <div style={{ height: 160, overflow: 'hidden' }}>
                <img src={t.img} alt={t.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }} />
              </div>
              <div style={{ padding: '14px 18px' }}>
                <h3 style={{ fontSize: 14, fontWeight: 600 }}>{t.name}</h3>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing Preview */}
      <section style={{ padding: '60px 24px 80px', background: 'var(--bg-secondary)' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 8 }}>Pricing</p>
          <h2 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 8 }}>Simple, transparent pricing.</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 40, fontSize: 15 }}>Start with a 14-day free trial of Professional. No credit card needed.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, maxWidth: 700, margin: '0 auto' }}>
            {[
              { name: 'Starter', price: '$9', features: ['Up to 5 events', 'Vendor management', 'Budget tracker', 'Guest list & RSVP', 'Timeline & checklist'] },
              { name: 'Professional', price: '$24', popular: true, features: ['Unlimited events', 'Everything in Starter', 'AI Event Assistant', 'Client Portal (Magic Links)', 'Smart-Nudge reminders'] },
            ].map(p => (
              <div key={p.name} className="ec-card" style={{ padding: 28, textAlign: 'left', position: 'relative', border: p.popular ? '2px solid var(--accent)' : undefined }}>
                {p.popular && <span className="ec-badge ec-badge-blue" style={{ position: 'absolute', top: 16, right: 16 }}>Popular</span>}
                <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{p.name}</p>
                <p style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 4 }}>{p.price}<span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-secondary)' }}>/mo</span></p>
                <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 20px' }}>
                  {p.features.map(f => <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}><Check size={14} color="var(--accent)" />{f}</li>)}
                </ul>
                <button onClick={() => nav('/auth?mode=register')} className={`ec-btn ${p.popular ? 'ec-btn-primary' : 'ec-btn-secondary'}`} style={{ width: '100%', justifyContent: 'center', padding: '10px 0' }}>
                  Start Free Trial
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 24px', maxWidth: 1120, margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 12 }}>Ready to start planning?</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 28, fontSize: 15 }}>Join event professionals who trust EventCraft.</p>
        <button data-testid="cta-get-started-btn" onClick={() => nav('/auth?mode=register')} className="ec-btn ec-btn-primary" style={{ padding: '14px 36px', fontSize: 15 }}>
          Get Started Free <ArrowRight size={18} />
        </button>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '24px', maxWidth: 1120, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={14} color="var(--accent)" />
          <span style={{ fontSize: 13, fontWeight: 600 }}>EventCraft</span>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>2026 EventCraft. All rights reserved.</p>
      </footer>
    </div>
  );
}
