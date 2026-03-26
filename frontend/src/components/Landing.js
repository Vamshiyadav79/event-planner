import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Users, DollarSign, CheckSquare, ArrowRight, Star, Sparkles, LayoutGrid } from 'lucide-react';

const HERO_IMG = "https://static.prod-images.emergentagent.com/jobs/0242958f-8bd0-4219-b549-4730d9c3629a/images/fcc9ffc24863639633685204d1817bf2332385b9f227914c4b524f13dc8a8d44.png";
const CORPORATE_IMG = "https://static.prod-images.emergentagent.com/jobs/0242958f-8bd0-4219-b549-4730d9c3629a/images/bca2443f320d535947a1bbb090b855923c25a014f0f2b4149d332f47fde60cc9.png";
const SOCIAL_IMG = "https://static.prod-images.emergentagent.com/jobs/0242958f-8bd0-4219-b549-4730d9c3629a/images/e8296bd5f80e66e86232e6050f6007bc670dd737039397ac20f516e4d1fc37f5.png";
const TEXTURE_IMG = "https://static.prod-images.emergentagent.com/jobs/0242958f-8bd0-4219-b549-4730d9c3629a/images/de3138e63bf82798ba25216e4cd76e686f16ec6579b65a545d77dc81b57a3c31.png";

const AVATARS = [
  "https://images.unsplash.com/photo-1576558656222-ba66febe3dec?w=80&h=80&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1672527838035-90ae2ad2e813?w=80&h=80&fit=crop&crop=face",
  "https://images.pexels.com/photos/30004323/pexels-photo-30004323.jpeg?auto=compress&w=80&h=80&fit=crop"
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] } })
};

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ background: '#F9F8F6', minHeight: '100vh' }}>
      {/* Navbar */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: 'rgba(249,248,246,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid #E5E1D8' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={22} color="#1B3C35" />
            <span data-testid="brand-logo" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, fontWeight: 700, color: '#1B3C35' }}>EventCraft</span>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button data-testid="nav-login-btn" onClick={() => navigate('/auth')} style={{ background: 'transparent', border: '1px solid #E5E1D8', borderRadius: 999, padding: '8px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer', color: '#1A1A1A', fontFamily: 'Manrope', transition: 'all 0.2s' }}>
              Sign In
            </button>
            <button data-testid="nav-signup-btn" onClick={() => navigate('/auth?mode=register')} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 999, padding: '8px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'Manrope', transition: 'all 0.2s' }}>
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ paddingTop: 140, paddingBottom: 80, maxWidth: 1200, margin: '0 auto', padding: '140px 24px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <p style={{ fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700, color: '#1B3C35', marginBottom: 20 }}>
              Professional Event Planning
            </p>
            <h1 data-testid="hero-heading" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(36px, 5vw, 64px)', lineHeight: 1.05, fontWeight: 500, color: '#1A1A1A', marginBottom: 24 }}>
              Every event,<br />
              <span style={{ color: '#C05A44' }}>flawlessly</span> crafted.
            </h1>
            <p style={{ fontSize: 17, lineHeight: 1.7, color: '#6B6A68', marginBottom: 40, maxWidth: 460 }}>
              From intimate gatherings to grand corporate conferences. Plan, manage, and execute any event with precision and elegance.
            </p>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <button data-testid="hero-cta-btn" onClick={() => navigate('/auth?mode=register')} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 999, padding: '14px 36px', fontWeight: 600, fontSize: 15, cursor: 'pointer', fontFamily: 'Manrope', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.3s' }}>
                Start Planning <ArrowRight size={18} />
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex' }}>
                  {AVATARS.map((a, i) => (
                    <img key={i} src={a} alt="" style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid #F9F8F6', marginLeft: i > 0 ? -8 : 0, objectFit: 'cover' }} />
                  ))}
                </div>
                <span style={{ fontSize: 13, color: '#6B6A68', fontWeight: 500 }}>2,400+ planners</span>
              </div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, duration: 0.7 }}>
            <div style={{ borderRadius: 24, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.12)' }}>
              <img src={HERO_IMG} alt="Elegant event" style={{ width: '100%', height: 420, objectFit: 'cover' }} />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trusted By */}
      <section style={{ padding: '40px 24px 60px', maxWidth: 1200, margin: '0 auto' }}>
        <p style={{ textAlign: 'center', fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#6B6A68', fontWeight: 600, marginBottom: 28 }}>Trusted by leading organizations</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 48, flexWrap: 'wrap', opacity: 0.5 }}>
          {['Meridian Corp', 'Atlas Events', 'Bloom & Co', 'Vertex Group', 'Nova Spaces'].map((name) => (
            <span key={name} style={{ fontSize: 16, fontWeight: 700, color: '#1A1A1A', letterSpacing: '0.03em' }}>{name}</span>
          ))}
        </div>
      </section>

      {/* Features Bento */}
      <section style={{ padding: '80px 24px', maxWidth: 1200, margin: '0 auto' }}>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }}>
          <motion.p variants={fadeUp} custom={0} style={{ fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700, color: '#1B3C35', marginBottom: 12 }}>Everything you need</motion.p>
          <motion.h2 variants={fadeUp} custom={1} style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 500, color: '#1A1A1A', marginBottom: 56 }}>
            One platform for<br />every occasion.
          </motion.h2>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 20 }}>
          {/* Big card */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            style={{ gridColumn: 'span 7', background: 'white', borderRadius: 20, border: '1px solid #E5E1D8', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.3s' }}
            className="card-hover"
          >
            <img src={CORPORATE_IMG} alt="Corporate events" style={{ width: '100%', height: 280, objectFit: 'cover' }} />
            <div style={{ padding: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <LayoutGrid size={20} color="#1B3C35" />
                <span style={{ fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: 700, color: '#1B3C35' }}>Event Dashboard</span>
              </div>
              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 26, fontWeight: 500, marginBottom: 8 }}>Complete event overview</h3>
              <p style={{ fontSize: 14, color: '#6B6A68', lineHeight: 1.6 }}>Track every detail from vendor contracts to guest RSVPs. All your events, beautifully organized in one place.</p>
            </div>
          </motion.div>

          {/* Smaller cards */}
          <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: 20 }}>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
              style={{ flex: 1, background: 'white', borderRadius: 20, border: '1px solid #E5E1D8', padding: 28, cursor: 'pointer', transition: 'all 0.3s' }}
              className="card-hover"
            >
              <DollarSign size={28} color="#C05A44" style={{ marginBottom: 16 }} />
              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, fontWeight: 500, marginBottom: 8 }}>Budget Tracker</h3>
              <p style={{ fontSize: 14, color: '#6B6A68', lineHeight: 1.6 }}>Stay on budget with real-time tracking of estimated vs actual costs across all categories.</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }}
              style={{ flex: 1, background: 'white', borderRadius: 20, border: '1px solid #E5E1D8', padding: 28, cursor: 'pointer', transition: 'all 0.3s' }}
              className="card-hover"
            >
              <Users size={28} color="#C05A44" style={{ marginBottom: 16 }} />
              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, fontWeight: 500, marginBottom: 8 }}>Guest & RSVP</h3>
              <p style={{ fontSize: 14, color: '#6B6A68', lineHeight: 1.6 }}>Manage invitations, track RSVPs, and organize seating with a visual table planner.</p>
            </motion.div>
          </div>

          {/* Bottom row */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.4 }}
            style={{ gridColumn: 'span 4', background: '#1B3C35', borderRadius: 20, padding: 28, color: 'white', cursor: 'pointer', transition: 'all 0.3s' }}
            className="card-hover"
          >
            <Calendar size={28} color="#C05A44" style={{ marginBottom: 16 }} />
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, fontWeight: 500, marginBottom: 8 }}>Timeline</h3>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>Create task checklists with deadlines and priority levels. Never miss a milestone.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.5 }}
            style={{ gridColumn: 'span 4', borderRadius: 20, overflow: 'hidden', position: 'relative', cursor: 'pointer' }}
            className="card-hover"
          >
            <img src={SOCIAL_IMG} alt="Table arrangements" style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: 200 }} />
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 24, background: 'linear-gradient(transparent, rgba(0,0,0,0.7))' }}>
              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, fontWeight: 500, color: 'white' }}>Seating Plans</h3>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.6 }}
            style={{ gridColumn: 'span 4', background: 'white', borderRadius: 20, border: '1px solid #E5E1D8', padding: 28, cursor: 'pointer', transition: 'all 0.3s' }}
            className="card-hover"
          >
            <CheckSquare size={28} color="#C05A44" style={{ marginBottom: 16 }} />
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, fontWeight: 500, marginBottom: 8 }}>Vendors</h3>
            <p style={{ fontSize: 14, color: '#6B6A68', lineHeight: 1.6 }}>Manage caterers, photographers, venues, and all service providers in one hub.</p>
          </motion.div>
        </div>
      </section>

      {/* Event Types */}
      <section style={{ padding: '80px 24px', background: `url(${TEXTURE_IMG}) center/cover`, position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(249,248,246,0.92)' }} />
        <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.p variants={fadeUp} custom={0} style={{ fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700, color: '#1B3C35', marginBottom: 12, textAlign: 'center' }}>For every occasion</motion.p>
            <motion.h2 variants={fadeUp} custom={1} style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 500, color: '#1A1A1A', marginBottom: 48, textAlign: 'center' }}>
              Plan any event, any scale.
            </motion.h2>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
            {[
              { icon: '💒', label: 'Weddings', desc: 'Intimate to grand' },
              { icon: '🏢', label: 'Corporate', desc: 'Conferences & galas' },
              { icon: '🎂', label: 'Birthdays', desc: 'Parties & milestones' },
              { icon: '🎤', label: 'Conferences', desc: 'Seminars & summits' },
              { icon: '🎉', label: 'Social', desc: 'Gatherings & reunions' },
              { icon: '✨', label: 'Custom', desc: 'Your unique event' },
            ].map((t, i) => (
              <motion.div key={t.label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                style={{ background: 'white', borderRadius: 16, padding: 24, textAlign: 'center', border: '1px solid #E5E1D8', cursor: 'pointer', transition: 'all 0.3s' }}
                className="card-hover"
              >
                <div style={{ fontSize: 32, marginBottom: 12 }}>{t.icon}</div>
                <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, fontWeight: 600, marginBottom: 4 }}>{t.label}</h4>
                <p style={{ fontSize: 13, color: '#6B6A68' }}>{t.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '80px 24px', maxWidth: 1200, margin: '0 auto' }}>
        <p style={{ fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700, color: '#1B3C35', marginBottom: 12, textAlign: 'center' }}>Testimonials</p>
        <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 500, color: '#1A1A1A', marginBottom: 48, textAlign: 'center' }}>
          Loved by planners worldwide.
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {[
            { name: 'Sarah Mitchell', role: 'Wedding Planner', text: 'EventCraft transformed how I manage my wedding business. The budget tracker alone saved me hours every week.', avatar: AVATARS[0] },
            { name: 'James Rodriguez', role: 'Corporate Events Manager', text: 'Managing 50+ corporate events a year used to be chaos. Now everything is in one beautiful dashboard.', avatar: AVATARS[1] },
            { name: 'Priya Sharma', role: 'Social Events Coordinator', text: 'The guest management and seating planner is incredible. My clients love the attention to detail.', avatar: AVATARS[2] },
          ].map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              style={{ background: 'white', borderRadius: 20, padding: 32, border: '1px solid #E5E1D8' }}
            >
              <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
                {[1,2,3,4,5].map(s => <Star key={s} size={16} fill="#E2A03F" color="#E2A03F" />)}
              </div>
              <p style={{ fontSize: 15, color: '#1A1A1A', lineHeight: 1.7, marginBottom: 20 }}>"{t.text}"</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img src={t.avatar} alt={t.name} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>{t.name}</p>
                  <p style={{ fontSize: 12, color: '#6B6A68' }}>{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 24px 100px', maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 500, color: '#1A1A1A', marginBottom: 20 }}>
            Ready to craft your<br />next event?
          </h2>
          <p style={{ fontSize: 17, color: '#6B6A68', marginBottom: 36, maxWidth: 480, margin: '0 auto 36px' }}>
            Join thousands of event professionals who trust EventCraft for flawless planning.
          </p>
          <button data-testid="cta-get-started-btn" onClick={() => navigate('/auth?mode=register')} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 999, padding: '16px 48px', fontWeight: 600, fontSize: 16, cursor: 'pointer', fontFamily: 'Manrope', display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            Get Started Free <ArrowRight size={20} />
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid #E5E1D8', padding: '32px 24px', maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={18} color="#1B3C35" />
          <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 18, fontWeight: 700, color: '#1B3C35' }}>EventCraft</span>
        </div>
        <p style={{ fontSize: 13, color: '#6B6A68' }}>2026 EventCraft. All rights reserved.</p>
      </footer>
    </div>
  );
}
