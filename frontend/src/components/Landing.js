import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Users, DollarSign, CheckSquare, ArrowRight, Star, Sparkles, LayoutGrid, X, Armchair, ChevronRight, Clock, TrendingUp, Target, UserCheck } from 'lucide-react';

const IMAGES = {
  hero: "https://images.pexels.com/photos/35985211/pexels-photo-35985211.jpeg?auto=compress&cs=tinysrgb&w=1200",
  corporate: "https://images.pexels.com/photos/36151430/pexels-photo-36151430.jpeg?auto=compress&cs=tinysrgb&w=800",
  wedding: "https://images.unsplash.com/photo-1767986012138-d02276728368?w=800&fit=crop",
  social: "https://images.unsplash.com/photo-1768508950918-c87e2f544573?w=800&fit=crop",
  venue: "https://images.unsplash.com/photo-1766164416026-1a823688d106?w=800&fit=crop",
  decor: "https://images.unsplash.com/photo-1769812344096-8993973bd233?w=800&fit=crop",
  floral: "https://images.unsplash.com/photo-1766944695286-8e7c18f0fda9?w=800&fit=crop",
};

const F = 'Playfair Display, serif';
const B = 'DM Sans, sans-serif';

const FEATURES = [
  {
    id: 'dashboard',
    icon: <LayoutGrid size={24} />,
    title: 'Event Dashboard',
    short: 'Your command center for every event detail.',
    image: IMAGES.corporate,
    details: {
      heading: 'Your Event Command Center',
      description: 'Get a bird\'s-eye view of every event you\'re managing. Track progress at a glance with real-time statistics, upcoming milestones, and quick-action shortcuts.',
      highlights: [
        { icon: <TrendingUp size={18} />, text: 'Real-time stats: total events, active events, confirmed guests, budget spend' },
        { icon: <Target size={18} />, text: 'Quick filters by event type: Wedding, Corporate, Birthday, Conference, Social' },
        { icon: <Clock size={18} />, text: 'Upcoming events timeline with countdown to next milestone' },
        { icon: <ChevronRight size={18} />, text: 'One-click navigation to any event\'s detailed management view' },
      ]
    }
  },
  {
    id: 'budget',
    icon: <DollarSign size={24} />,
    title: 'Budget Tracker',
    short: 'Never go over budget again.',
    image: IMAGES.venue,
    details: {
      heading: 'Track Every Dollar',
      description: 'Stay financially in control with detailed budget tracking. Compare estimated vs actual costs, mark items as paid, and see where your money is going across categories.',
      highlights: [
        { icon: <DollarSign size={18} />, text: 'Estimated vs actual cost comparison with visual progress bars' },
        { icon: <Target size={18} />, text: 'Category-based tracking: Venue, Catering, Decor, Photography, and more' },
        { icon: <CheckSquare size={18} />, text: 'Mark items as paid/unpaid with running totals' },
        { icon: <TrendingUp size={18} />, text: 'Remaining budget indicator with over-budget warnings' },
      ]
    }
  },
  {
    id: 'guests',
    icon: <Users size={24} />,
    title: 'Guest & RSVP',
    short: 'Manage every guest with precision.',
    image: IMAGES.social,
    details: {
      heading: 'Effortless Guest Management',
      description: 'Track every guest from invitation to attendance. Manage RSVPs, meal preferences, plus-ones, and table assignments all in one beautiful interface.',
      highlights: [
        { icon: <UserCheck size={18} />, text: 'RSVP tracking: Confirmed, Pending, Declined with one-click status toggle' },
        { icon: <Users size={18} />, text: 'Plus-one tracking and meal preference management' },
        { icon: <Armchair size={18} />, text: 'Direct table number assignment for seating coordination' },
        { icon: <Target size={18} />, text: 'Summary cards showing confirmed, pending, declined, and plus-one counts' },
      ]
    }
  },
  {
    id: 'timeline',
    icon: <CheckSquare size={24} />,
    title: 'Timeline & Checklist',
    short: 'Never miss a milestone.',
    image: IMAGES.floral,
    details: {
      heading: 'Stay on Track, Always',
      description: 'Create comprehensive task checklists with due dates, priorities, and assignments. Watch your progress grow as you check off each milestone on the road to a perfect event.',
      highlights: [
        { icon: <CheckSquare size={18} />, text: 'Visual progress bar showing completion percentage' },
        { icon: <Clock size={18} />, text: 'Due dates, priority levels (Low, Medium, High, Urgent)' },
        { icon: <Users size={18} />, text: 'Task assignment to team members' },
        { icon: <Target size={18} />, text: 'One-click toggle between pending and completed status' },
      ]
    }
  },
  {
    id: 'seating',
    icon: <Armchair size={24} />,
    title: 'Seating Plans',
    short: 'Design the perfect arrangement.',
    image: IMAGES.wedding,
    details: {
      heading: 'Visual Seating Designer',
      description: 'Create and manage table arrangements with a visual editor. Assign guests to tables, set capacities, and ensure everyone has the perfect seat for your event.',
      highlights: [
        { icon: <Armchair size={18} />, text: 'Visual circular table representations with capacity indicators' },
        { icon: <Users size={18} />, text: 'Drag-and-drop guest assignment to tables' },
        { icon: <Target size={18} />, text: 'Seated vs unseated guest tracking at a glance' },
        { icon: <ChevronRight size={18} />, text: 'Table notes for special arrangements or preferences' },
      ]
    }
  },
  {
    id: 'vendors',
    icon: <Star size={24} />,
    title: 'Vendor Management',
    short: 'All your providers, organized.',
    image: IMAGES.decor,
    details: {
      heading: 'Manage Every Vendor',
      description: 'Keep track of all your service providers in one place. From caterers to photographers, manage contacts, costs, and confirmation status effortlessly.',
      highlights: [
        { icon: <Star size={18} />, text: '10+ vendor categories: Venue, Catering, Photography, Music, Florist, and more' },
        { icon: <DollarSign size={18} />, text: 'Cost tracking with total vendor spend calculation' },
        { icon: <UserCheck size={18} />, text: 'Confirmation status tracking: Pending, Confirmed, Cancelled' },
        { icon: <Target size={18} />, text: 'Contact information management (email, phone, notes)' },
      ]
    }
  },
];

const AVATARS = [
  "https://images.unsplash.com/photo-1576558656222-ba66febe3dec?w=80&h=80&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1672527838035-90ae2ad2e813?w=80&h=80&fit=crop&crop=face",
  "https://images.pexels.com/photos/30004323/pexels-photo-30004323.jpeg?auto=compress&w=80&h=80&fit=crop"
];

export default function Landing() {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState(null);

  return (
    <div style={{ background: '#F9F8F6', minHeight: '100vh' }}>
      {/* Navbar */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: 'rgba(249,248,246,0.88)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(229,225,216,0.6)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#1B3C35', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={18} color="#C05A44" />
            </div>
            <span data-testid="brand-logo" style={{ fontFamily: F, fontSize: 22, fontWeight: 700, color: '#1B3C35', letterSpacing: '-0.01em' }}>EventCraft</span>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button data-testid="nav-login-btn" onClick={() => navigate('/auth')} style={{ background: 'transparent', border: '1.5px solid #E5E1D8', borderRadius: 10, padding: '9px 22px', fontWeight: 600, fontSize: 13, cursor: 'pointer', color: '#1A1A1A', fontFamily: B }}>
              Sign In
            </button>
            <button data-testid="nav-signup-btn" onClick={() => navigate('/auth?mode=register')} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 10, padding: '9px 22px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: B }}>
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ paddingTop: 100, position: 'relative', overflow: 'hidden' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '60px 32px 0' }}>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} style={{ textAlign: 'center', maxWidth: 800, margin: '0 auto' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#1B3C3510', border: '1px solid #1B3C3520', borderRadius: 999, padding: '6px 16px', marginBottom: 28 }}>
              <Sparkles size={14} color="#1B3C35" />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#1B3C35', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Professional Event Planning Platform</span>
            </div>
            <h1 data-testid="hero-heading" style={{ fontFamily: F, fontSize: 'clamp(40px, 6vw, 72px)', lineHeight: 1.05, fontWeight: 700, color: '#1A1A1A', marginBottom: 24, letterSpacing: '-0.02em' }}>
              Every event,<br />
              <span style={{ fontStyle: 'italic', color: '#C05A44', fontWeight: 500 }}>flawlessly</span> crafted.
            </h1>
            <p style={{ fontSize: 18, lineHeight: 1.7, color: '#6B6A68', marginBottom: 40, maxWidth: 560, margin: '0 auto 40px' }}>
              From intimate gatherings to grand corporate conferences. Plan, manage, and execute any event with precision and elegance.
            </p>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
              <button data-testid="hero-cta-btn" onClick={() => navigate('/auth?mode=register')} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '16px 40px', fontWeight: 600, fontSize: 16, cursor: 'pointer', fontFamily: B, display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 20px rgba(27,60,53,0.3)' }}>
                Start Planning <ArrowRight size={20} />
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex' }}>
                  {AVATARS.map((a, i) => (
                    <img key={i} src={a} alt="" style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid #F9F8F6', marginLeft: i > 0 ? -10 : 0, objectFit: 'cover' }} />
                  ))}
                </div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#1A1A1A' }}>2,400+</p>
                  <p style={{ fontSize: 11, color: '#6B6A68' }}>Event planners</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
        {/* Hero Image Mosaic */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }} style={{ maxWidth: 1280, margin: '48px auto 0', padding: '0 32px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, height: 380, borderRadius: 24, overflow: 'hidden' }}>
            <div style={{ borderRadius: 20, overflow: 'hidden', position: 'relative' }}>
              <img src={IMAGES.hero} alt="Event" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '40px 24px 24px', background: 'linear-gradient(transparent, rgba(0,0,0,0.6))' }}>
                <span style={{ background: 'white', borderRadius: 8, padding: '4px 12px', fontSize: 11, fontWeight: 700, letterSpacing: '0.05em' }}>FEATURED</span>
                <h3 style={{ fontFamily: F, fontSize: 20, color: 'white', marginTop: 8 }}>Wedding Receptions</h3>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ flex: 1, borderRadius: 20, overflow: 'hidden', position: 'relative' }}>
                <img src={IMAGES.corporate} alt="Corporate" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', bottom: 12, left: 12 }}>
                  <span style={{ background: 'rgba(0,0,0,0.6)', color: 'white', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 600 }}>Corporate</span>
                </div>
              </div>
              <div style={{ flex: 1, borderRadius: 20, overflow: 'hidden', position: 'relative' }}>
                <img src={IMAGES.decor} alt="Decor" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', bottom: 12, left: 12 }}>
                  <span style={{ background: 'rgba(0,0,0,0.6)', color: 'white', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 600 }}>Garden Events</span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ flex: 1, borderRadius: 20, overflow: 'hidden', position: 'relative' }}>
                <img src={IMAGES.floral} alt="Floral" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', bottom: 12, left: 12 }}>
                  <span style={{ background: 'rgba(0,0,0,0.6)', color: 'white', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 600 }}>Decorations</span>
                </div>
              </div>
              <div style={{ flex: 1, borderRadius: 20, overflow: 'hidden', position: 'relative' }}>
                <img src={IMAGES.venue} alt="Venue" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', bottom: 12, left: 12 }}>
                  <span style={{ background: 'rgba(0,0,0,0.6)', color: 'white', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 600 }}>Fine Dining</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <section style={{ padding: '56px 32px', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: '#E5E1D8', borderRadius: 20, overflow: 'hidden' }}>
          {[
            { num: '2,400+', label: 'Active Planners' },
            { num: '12,000+', label: 'Events Created' },
            { num: '$8.5M', label: 'Budgets Managed' },
            { num: '98%', label: 'Satisfaction Rate' },
          ].map((s, i) => (
            <div key={i} style={{ background: 'white', padding: '32px 24px', textAlign: 'center' }}>
              <p style={{ fontFamily: F, fontSize: 32, fontWeight: 700, color: '#1B3C35', marginBottom: 4 }}>{s.num}</p>
              <p style={{ fontSize: 13, color: '#6B6A68', fontWeight: 500 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features - Clickable Cards */}
      <section style={{ padding: '40px 32px 80px', maxWidth: 1280, margin: '0 auto' }}>
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <p style={{ fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700, color: '#C05A44', marginBottom: 12 }}>Everything you need</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 48, flexWrap: 'wrap', gap: 16 }}>
            <h2 style={{ fontFamily: F, fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 700, color: '#1A1A1A', letterSpacing: '-0.02em', maxWidth: 500 }}>
              One platform for<br />every occasion.
            </h2>
            <p style={{ fontSize: 15, color: '#6B6A68', maxWidth: 400, lineHeight: 1.7 }}>
              Click on any feature below to explore how EventCraft handles every aspect of event planning.
            </p>
          </div>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.id}
              data-testid={`feature-card-${f.id}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              onClick={() => setActiveFeature(f)}
              style={{ background: 'white', borderRadius: 20, border: '1px solid #E5E1D8', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.3s' }}
              className="card-hover"
            >
              <div style={{ height: 180, overflow: 'hidden', position: 'relative' }}>
                <img src={f.image} alt={f.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} />
                <div style={{ position: 'absolute', top: 12, left: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1B3C35', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    {f.icon}
                  </div>
                </div>
                <div style={{ position: 'absolute', top: 12, right: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowRight size={16} color="#1B3C35" />
                  </div>
                </div>
              </div>
              <div style={{ padding: '20px 22px 24px' }}>
                <h3 style={{ fontFamily: F, fontSize: 20, fontWeight: 600, marginBottom: 8, color: '#1A1A1A' }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: '#6B6A68', lineHeight: 1.6 }}>{f.short}</p>
                <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 6, color: '#1B3C35', fontSize: 13, fontWeight: 600 }}>
                  Learn more <ChevronRight size={14} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Feature Detail Modal */}
      <AnimatePresence>
        {activeFeature && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-backdrop"
            onClick={() => setActiveFeature(null)}
            style={{ zIndex: 100 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={e => e.stopPropagation()}
              data-testid={`feature-detail-${activeFeature.id}`}
              style={{ background: 'white', borderRadius: 24, maxWidth: 720, width: '92%', maxHeight: '88vh', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.2)' }}
            >
              {/* Modal Image */}
              <div style={{ height: 240, position: 'relative', overflow: 'hidden' }}>
                <img src={activeFeature.image} alt={activeFeature.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 40%, rgba(0,0,0,0.6))' }} />
                <button data-testid="close-feature-modal" onClick={() => setActiveFeature(null)} style={{ position: 'absolute', top: 16, right: 16, width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.9)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={18} />
                </button>
                <div style={{ position: 'absolute', bottom: 20, left: 24, right: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 14, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1B3C35' }}>
                      {activeFeature.icon}
                    </div>
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{activeFeature.title}</span>
                  </div>
                  <h2 style={{ fontFamily: F, fontSize: 28, color: 'white', fontWeight: 700 }}>{activeFeature.details.heading}</h2>
                </div>
              </div>
              {/* Modal Content */}
              <div style={{ padding: '28px 28px 32px', overflowY: 'auto', maxHeight: 'calc(88vh - 240px)' }}>
                <p style={{ fontSize: 15, color: '#4A4A48', lineHeight: 1.8, marginBottom: 28 }}>{activeFeature.details.description}</p>
                <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#1B3C35', marginBottom: 16 }}>Key Capabilities</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {activeFeature.details.highlights.map((h, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '14px 16px', background: '#F9F8F6', borderRadius: 14, border: '1px solid #F3F0EA' }}
                    >
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: '#1B3C3512', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1B3C35', flexShrink: 0 }}>
                        {h.icon}
                      </div>
                      <p style={{ fontSize: 14, color: '#1A1A1A', lineHeight: 1.5, paddingTop: 6 }}>{h.text}</p>
                    </motion.div>
                  ))}
                </div>
                <button
                  data-testid="feature-cta-btn"
                  onClick={() => { setActiveFeature(null); navigate('/auth?mode=register'); }}
                  style={{ marginTop: 28, width: '100%', background: '#1B3C35', color: 'white', border: 'none', borderRadius: 14, padding: '14px 24px', fontWeight: 600, fontSize: 15, cursor: 'pointer', fontFamily: B, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                >
                  Try {activeFeature.title} Free <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Event Types */}
      <section style={{ padding: '80px 32px', background: '#1B3C35', position: 'relative' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <p style={{ fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700, color: '#C05A44', marginBottom: 12 }}>For every occasion</p>
            <h2 style={{ fontFamily: F, fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, color: 'white', letterSpacing: '-0.02em' }}>
              Plan any event, any scale.
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
            {[
              { icon: '💒', label: 'Weddings', desc: 'Intimate to grand celebrations', img: IMAGES.wedding },
              { icon: '🏢', label: 'Corporate', desc: 'Conferences, galas & retreats', img: IMAGES.corporate },
              { icon: '🎂', label: 'Birthdays', desc: 'Parties & milestone events', img: IMAGES.floral },
              { icon: '🎤', label: 'Conferences', desc: 'Seminars & summits', img: IMAGES.venue },
              { icon: '🎉', label: 'Social', desc: 'Gatherings & reunions', img: IMAGES.social },
              { icon: '✨', label: 'Custom', desc: 'Your unique occasion', img: IMAGES.decor },
            ].map((t, i) => (
              <motion.div key={t.label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 18, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', transition: 'all 0.3s' }}
                className="card-hover"
              >
                <div style={{ height: 100, overflow: 'hidden' }}>
                  <img src={t.img} alt={t.label} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
                </div>
                <div style={{ padding: '16px 18px 20px' }}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>{t.icon}</div>
                  <h4 style={{ fontFamily: F, fontSize: 18, fontWeight: 600, color: 'white', marginBottom: 4 }}>{t.label}</h4>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{t.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '80px 32px', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{ fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700, color: '#C05A44', marginBottom: 12 }}>Testimonials</p>
          <h2 style={{ fontFamily: F, fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, color: '#1A1A1A', letterSpacing: '-0.02em' }}>
            Loved by planners worldwide.
          </h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {[
            { name: 'Sarah Mitchell', role: 'Wedding Planner', text: 'EventCraft transformed how I manage my wedding business. The budget tracker alone saved me hours every week. I can\'t imagine going back.', avatar: AVATARS[0] },
            { name: 'James Rodriguez', role: 'Corporate Events Manager', text: 'Managing 50+ corporate events a year used to be chaos. Now everything is in one beautiful dashboard. My team is 3x more productive.', avatar: AVATARS[1] },
            { name: 'Priya Sharma', role: 'Social Events Coordinator', text: 'The guest management and seating planner is incredible. My clients love the attention to detail and I love how organized everything is.', avatar: AVATARS[2] },
          ].map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              style={{ background: 'white', borderRadius: 24, padding: '32px 28px', border: '1px solid #E5E1D8' }}
            >
              <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
                {[1,2,3,4,5].map(s => <Star key={s} size={16} fill="#E2A03F" color="#E2A03F" />)}
              </div>
              <p style={{ fontSize: 15, color: '#1A1A1A', lineHeight: 1.75, marginBottom: 24, fontStyle: 'italic' }}>"{t.text}"</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, borderTop: '1px solid #F3F0EA', paddingTop: 20 }}>
                <img src={t.avatar} alt={t.name} style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <p style={{ fontWeight: 700, fontSize: 14 }}>{t.name}</p>
                  <p style={{ fontSize: 13, color: '#6B6A68' }}>{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '0 32px 100px', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ background: '#1B3C35', borderRadius: 28, padding: '64px 40px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: '#C05A4420' }} />
          <div style={{ position: 'absolute', bottom: -40, left: -40, width: 160, height: 160, borderRadius: '50%', background: '#C05A4415' }} />
          <div style={{ position: 'relative' }}>
            <h2 style={{ fontFamily: F, fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, color: 'white', marginBottom: 16, letterSpacing: '-0.02em' }}>
              Ready to craft your next event?
            </h2>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', marginBottom: 36, maxWidth: 480, margin: '0 auto 36px' }}>
              Join thousands of event professionals who trust EventCraft for flawless planning.
            </p>
            <button data-testid="cta-get-started-btn" onClick={() => navigate('/auth?mode=register')} style={{ background: 'white', color: '#1B3C35', border: 'none', borderRadius: 14, padding: '16px 48px', fontWeight: 700, fontSize: 16, cursor: 'pointer', fontFamily: B, display: 'inline-flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
              Get Started Free <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid #E5E1D8', padding: '32px', maxWidth: 1280, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: '#1B3C35', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={14} color="#C05A44" />
          </div>
          <span style={{ fontFamily: F, fontSize: 16, fontWeight: 700, color: '#1B3C35' }}>EventCraft</span>
        </div>
        <p style={{ fontSize: 13, color: '#6B6A68' }}>2026 EventCraft. All rights reserved.</p>
      </footer>
    </div>
  );
}
