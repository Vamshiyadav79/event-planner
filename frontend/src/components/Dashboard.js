import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useTheme, api } from '../App';
import { useCurrency, CURRENCIES } from './CurrencyContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Calendar, Users, DollarSign, LogOut, Plus, Search, Clock, MapPin, Trash2, Sun, Moon,
  CheckSquare, Bell, X, Send, Bot, Crown, ChevronRight, Zap, Building2, PartyPopper, LayoutDashboard, Mail
} from 'lucide-react';
import toast from 'react-hot-toast';

const TYPES = ['wedding', 'corporate', 'birthday', 'conference', 'social', 'custom'];
const ICONS = { wedding: '💒', corporate: '🏢', birthday: '🎂', conference: '🎤', social: '🎉', custom: '✨' };
const STATUS = { planning: { l: 'Planning', c: 'ec-badge-blue' }, in_progress: { l: 'In Progress', c: 'ec-badge-yellow' }, completed: { l: 'Completed', c: 'ec-badge-green' }, cancelled: { l: 'Cancelled', c: 'ec-badge-red' } };

function ProgressRing({ value, max, size = 56, stroke = 4, color = 'var(--accent)' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  return (
    <div className="ec-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle className="ec-ring-track" cx={size/2} cy={size/2} r={r} strokeWidth={stroke} />
        <circle className="ec-ring-fill" cx={size/2} cy={size/2} r={r} strokeWidth={stroke} stroke={color}
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)} />
      </svg>
      <span className="ec-ring-text">{max > 0 ? Math.round(pct * 100) : 0}%</span>
    </div>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { fmt, currency, setCurrency, CURRENCIES: currencyList } = useCurrency();
  const nav = useNavigate();
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAI, setShowAI] = useState(() => {
    try { return sessionStorage.getItem('ec_ai_open') === 'true'; } catch { return false; }
  });
  const [notifs, setNotifs] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [aiMessages, setAiMessages] = useState(() => {
    try { const s = sessionStorage.getItem('ec_ai_msgs'); return s ? JSON.parse(s) : []; } catch { return []; }
  });
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedEventForAI, setSelectedEventForAI] = useState(() => {
    try { return sessionStorage.getItem('ec_ai_event') || null; } catch { return null; }
  });
  const aiRef = useRef(null);

  // Persist AI state to sessionStorage
  useEffect(() => { try { sessionStorage.setItem('ec_ai_open', showAI); } catch {} }, [showAI]);
  useEffect(() => { try { sessionStorage.setItem('ec_ai_msgs', JSON.stringify(aiMessages)); } catch {} }, [aiMessages]);
  useEffect(() => { try { sessionStorage.setItem('ec_ai_event', selectedEventForAI || ''); } catch {} }, [selectedEventForAI]);
  const [form, setForm] = useState({ title: '', event_type: 'wedding', date: '', end_date: '', location: '', description: '', budget_total: 0, guest_count_estimate: 0 });

  const tier = user?.tier === 'professional_trial' ? 'professional' : (user?.tier || 'starter');
  const isPro = tier === 'professional';

  useEffect(() => { loadData(); }, []);
  useEffect(() => { aiRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [aiMessages]);

  const loadData = async () => {
    try {
      const [evts, st] = await Promise.all([api.get('/api/events'), api.get('/api/dashboard/stats')]);
      setEvents(evts); setStats(st); setNotifs(st.notifications || []);
    } catch (err) { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  const createEvent = async (e) => {
    e.preventDefault();
    try { await api.post('/api/events', form); toast.success('Event created!'); setShowModal(false); setForm({ title: '', event_type: 'wedding', date: '', end_date: '', location: '', description: '', budget_total: 0, guest_count_estimate: 0 }); loadData(); }
    catch (err) { toast.error(err.message); }
  };

  const deleteEvent = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this event?')) return;
    try { await api.del(`/api/events/${id}`); toast.success('Deleted'); loadData(); } catch (err) { toast.error(err.message); }
  };

  const sendAI = async (overrideMsg) => {
    const msg = (overrideMsg || aiInput).trim();
    if (!msg || aiLoading) return;
    setAiInput('');
    setAiMessages(p => [...p, { role: 'user', text: msg }]); setAiLoading(true);
    try {
      const payload = { message: msg };
      if (selectedEventForAI) payload.event_id = selectedEventForAI;
      const r = await api.post('/api/ai/chat', payload);
      setAiMessages(p => [...p, { role: 'ai', text: r.response }]);
    }
    catch (err) { setAiMessages(p => [...p, { role: 'ai', text: `Error: ${err.message}` }]); }
    finally { setAiLoading(false); }
  };

  const filtered = events.filter(ev => {
    if (filter !== 'all' && ev.event_type !== filter) return false;
    if (search && !ev.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const upcoming = stats?.upcoming_events?.slice(0, 3) || [];

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="ec-loader" /></div>;

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Nav */}
      <nav style={{ borderBottom: '1px solid var(--border)', padding: '8px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 30, background: 'var(--bg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={16} color="var(--accent)" />
          <span data-testid="dashboard-brand" style={{ fontSize: 15, fontWeight: 700 }}>EventCraft</span>
          {isPro && <span className="ec-badge ec-badge-blue" style={{ fontSize: 10 }}><Crown size={10} /> Pro</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button data-testid="ai-toggle-btn" onClick={() => {
            if (!isPro) { toast.error('AI Assistant is a Pro feature. Upgrade to unlock!'); return; }
            setShowAI(!showAI);
          }} className="ec-btn ec-btn-ghost" title="AI Assistant" style={{ position: 'relative' }}>
            <Bot size={16} />
            {!isPro && <span style={{ position: 'absolute', top: -2, right: -2, fontSize: 7, fontWeight: 800, background: '#3B82F6', color: 'white', borderRadius: 4, padding: '1px 3px', lineHeight: 1 }}>PRO</span>}
          </button>
          <div style={{ position: 'relative' }}>
            <button data-testid="notif-btn" onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs && notifs.length) api.put('/api/notifications/read', {}).then(() => setNotifs([])); }} className="ec-btn ec-btn-ghost">
              <Bell size={16} />
              {notifs.length > 0 && <span style={{ position: 'absolute', top: 4, right: 4, width: 7, height: 7, borderRadius: '50%', background: 'var(--error)' }} />}
            </button>
            {showNotifs && (
              <div className="ec-card" style={{ position: 'absolute', top: '100%', right: 0, width: 280, padding: 12, zIndex: 20 }}>
                <p style={{ fontSize: 11, fontWeight: 700, marginBottom: 6, color: 'var(--text-muted)' }}>NOTIFICATIONS</p>
                {notifs.length === 0 ? <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>All caught up</p> : notifs.map((n, i) => <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 12, color: 'var(--text-secondary)' }}>{n.message}</div>)}
              </div>
            )}
          </div>
          <button onClick={toggleTheme} className="ec-btn ec-btn-ghost">{theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}</button>
          <select data-testid="currency-selector" value={currency} onChange={e => setCurrency(e.target.value)}
            style={{
              background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8,
              color: 'var(--text)', fontSize: 12, fontWeight: 600, padding: '4px 8px', cursor: 'pointer',
              fontFamily: 'var(--font-mono)', outline: 'none'
            }}>
            {currencyList.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
          </select>
          <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 700 }}>{user?.name?.charAt(0)?.toUpperCase()}</div>
            <span data-testid="user-name" style={{ fontSize: 13, fontWeight: 500 }}>{user?.name}</span>
          </div>
          <button data-testid="logout-btn" onClick={() => { logout(); nav('/'); }} className="ec-btn ec-btn-ghost"><LogOut size={14} /></button>
        </div>
      </nav>

      {/* Trial Banner */}
      {user?.tier === 'professional_trial' && user?.trial_ends_at && (() => {
        const daysLeft = Math.max(0, Math.ceil((new Date(user.trial_ends_at) - new Date()) / 86400000));
        return daysLeft <= 7 ? (
          <div data-testid="trial-banner" className="ec-trial-badge" style={{ display: 'flex', justifyContent: 'center', padding: '10px 24px', borderRadius: 0, width: '100%', gap: 10, fontSize: 13 }}
            onClick={() => nav('/pricing')}>
            <Crown size={14} /> Pro trial ends in {daysLeft} day{daysLeft !== 1 ? 's' : ''} — Upgrade now to keep all features
          </div>
        ) : null;
      })()}

      <div style={{ display: 'grid', gridTemplateColumns: upcoming.length > 0 ? '1fr 280px' : '1fr', maxWidth: 1200, margin: '0 auto', padding: '24px', gap: 24 }}>
        {/* Main content */}
        <div>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <h1 data-testid="dashboard-heading" style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>Dashboard</h1>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            </div>
            <button data-testid="create-event-btn" onClick={() => setShowModal(true)} className="ec-btn ec-btn-primary" style={{ padding: '10px 20px' }}><Plus size={16} /> New Event</button>
          </div>

          {/* Glass KPI Cards with Progress Rings */}
          {stats && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
              {[
                { icon: <LayoutDashboard size={16} />, label: 'Events', value: stats.total_events, max: Math.max(stats.total_events, 10), color: 'var(--accent)' },
                { icon: <Users size={16} />, label: 'Guests Confirmed', value: stats.confirmed_guests, max: stats.total_guests || 1, color: 'var(--success)' },
                { icon: <DollarSign size={16} />, label: 'Budget Spent', value: stats.total_actual_budget || 0, max: stats.total_estimated_budget || 1, color: stats.total_actual_budget > stats.total_estimated_budget ? 'var(--error)' : 'var(--warning)' },
                { icon: <CheckSquare size={16} />, label: 'Tasks Done', value: stats.completed_tasks, max: stats.total_tasks || 1, color: 'var(--success)' },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  data-testid={`stat-card-${i}`} className="ec-glass" style={{ borderRadius: 16, padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
                  <ProgressRing value={s.value} max={s.max} color={s.color} />
                  <div>
                    <p style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-mono)', lineHeight: 1.2 }}>
                      {typeof s.value === 'number' && s.label.includes('Budget') ? fmt(s.value) : s.value}
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>{s.label}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Filters */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <div className="ec-tabs">
              <button className={`ec-tab-pill ${filter === 'all' ? 'active' : ''}`} data-testid="filter-all" onClick={() => setFilter('all')}>All</button>
              {TYPES.map(t => <button key={t} className={`ec-tab-pill ${filter === t ? 'active' : ''}`} data-testid={`filter-${t}`} onClick={() => setFilter(t)}>{ICONS[t]} {t.charAt(0).toUpperCase() + t.slice(1)}</button>)}
            </div>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input data-testid="search-events" className="ec-input" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 32, width: 200 }} />
            </div>
          </div>

          {/* Events Grid or Empty State */}
          {filtered.length === 0 ? (
            <div>
              <div className="ec-glass" style={{ borderRadius: 20, padding: '48px 24px', textAlign: 'center', marginBottom: 20 }}>
                <Calendar size={36} color="var(--text-muted)" style={{ margin: '0 auto 14px', opacity: 0.4 }} />
                <p style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>No events yet</p>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>Get started with a quick-start template.</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
                {[
                  { type: 'wedding', icon: '💒', title: 'Wedding', desc: 'Elegant ceremony & reception planning', gradient: 'linear-gradient(135deg, #fce4ec, #f3e5f5)' },
                  { type: 'corporate', icon: '🏢', title: 'Corporate Conference', desc: 'Professional event management', gradient: 'linear-gradient(135deg, #e3f2fd, #e8eaf6)' },
                  { type: 'birthday', icon: '🎉', title: 'Private Party', desc: 'Unforgettable celebrations', gradient: 'linear-gradient(135deg, #fff8e1, #fff3e0)' },
                ].map(t => (
                  <motion.div key={t.type} whileHover={{ y: -4, scale: 1.02 }} transition={{ type: 'spring', stiffness: 300 }}
                    data-testid={`quickstart-${t.type}`}
                    onClick={() => { setForm({ ...form, event_type: t.type, title: '' }); setShowModal(true); }}
                    className="ec-card ec-card-hover" style={{ padding: 24, cursor: 'pointer', background: theme === 'dark' ? 'var(--surface)' : undefined }}>
                    <div style={{ fontSize: 36, marginBottom: 12 }}>{t.icon}</div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{t.title}</h3>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{t.desc}</p>
                    <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: 'var(--accent)' }}>
                      <Zap size={12} /> Quick Start <ChevronRight size={12} />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
              {filtered.map((ev, i) => (
                <motion.div key={ev.event_id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  data-testid={`event-card-${ev.event_id}`} onClick={() => nav(`/event/${ev.event_id}`)}
                  className="ec-glass ec-card-hover" style={{ borderRadius: 16, padding: 18, cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 20 }}>{ICONS[ev.event_type] || '✨'}</span>
                      <span className={`ec-badge ${STATUS[ev.status]?.c || 'ec-badge-gray'}`}>{STATUS[ev.status]?.l || ev.status}</span>
                    </div>
                    <button data-testid={`delete-event-${ev.event_id}`} onClick={e => deleteEvent(ev.event_id, e)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }}><Trash2 size={14} /></button>
                  </div>
                  <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{ev.title}</h3>
                  {ev.description && <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.description}</p>}
                  <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--text-muted)', paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                    {ev.date && <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={11} />{new Date(ev.date).toLocaleDateString()}</span>}
                    {ev.location && <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><MapPin size={11} />{ev.location}</span>}
                    <ChevronRight size={13} style={{ marginLeft: 'auto' }} />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar - Milestones */}
        {upcoming.length > 0 && (
          <div>
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Upcoming Milestones</h3>
            <div className="ec-glass" style={{ borderRadius: 16, padding: 18 }}>
              {upcoming.map((ev, i) => {
                const days = Math.max(0, Math.ceil((new Date(ev.date) - new Date()) / 86400000));
                return (
                  <div key={ev.event_id} onClick={() => nav(`/event/${ev.event_id}`)} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: i < upcoming.length - 1 ? '1px solid var(--border-subtle)' : 'none', cursor: 'pointer' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)', border: '2px solid var(--bg)', zIndex: 1 }} />
                      {i < upcoming.length - 1 && <div style={{ width: 2, flex: 1, background: 'var(--border)', marginTop: 2 }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{ev.title}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{days === 0 ? 'Today' : `${days}d away`} · {new Date(ev.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {showModal && (
        <div className="ec-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="ec-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
            <h2 data-testid="create-event-heading" style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Create New Event</h2>
            <form onSubmit={createEvent}>
              <div style={{ marginBottom: 14 }}><label className="ec-label">Title</label><input data-testid="event-title-input" className="ec-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div><label className="ec-label">Type</label><select data-testid="event-type-select" className="ec-input" value={form.event_type} onChange={e => setForm({...form, event_type: e.target.value})}>{TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}</select></div>
                <div><label className="ec-label">Start Date</label><input data-testid="event-date-input" className="ec-input" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required /></div>
              </div>
              <div style={{ marginBottom: 14 }}><label className="ec-label">Location</label><input data-testid="event-location-input" className="ec-input" value={form.location} onChange={e => setForm({...form, location: e.target.value})} /></div>
              <div style={{ marginBottom: 14 }}><label className="ec-label">Description</label><textarea data-testid="event-description-input" className="ec-input" rows={2} value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ resize: 'vertical' }} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                <div><label className="ec-label">Budget</label><input data-testid="event-budget-input" className="ec-input" type="number" value={form.budget_total} onChange={e => setForm({...form, budget_total: parseFloat(e.target.value) || 0})} /></div>
                <div><label className="ec-label">Est. Guests</label><input data-testid="event-guests-input" className="ec-input" type="number" value={form.guest_count_estimate} onChange={e => setForm({...form, guest_count_estimate: parseInt(e.target.value) || 0})} /></div>
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowModal(false)} className="ec-btn ec-btn-secondary">Cancel</button>
                <button type="submit" data-testid="submit-create-event-btn" className="ec-btn ec-btn-primary">Create Event</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Panel — Glassmorphism Upgrade */}
      <AnimatePresence>
        {showAI && (
          <motion.div initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }} transition={{ type: 'spring', damping: 25 }} className="ec-ai-panel" data-testid="ai-panel"
            style={{ display: 'flex', flexDirection: 'column', backdropFilter: 'blur(20px)' }}>
            {/* Header */}
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: '#3B82F618', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={15} color="#3B82F6" />
                </div>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>Event Assistant</span>
                  <span className="ec-badge ec-badge-blue" style={{ fontSize: 8, marginLeft: 6 }}>AI</span>
                </div>
              </div>
              <button data-testid="close-ai-btn" onClick={() => setShowAI(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={16} /></button>
            </div>

            {/* Event Selector */}
            {events.length > 0 && (
              <div style={{ padding: '8px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
                <select data-testid="ai-event-selector" value={selectedEventForAI || ''} onChange={e => { setSelectedEventForAI(e.target.value || null); setAiMessages([]); }}
                  style={{
                    width: '100%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8,
                    color: 'var(--text)', fontSize: 11, padding: '6px 10px', cursor: 'pointer', fontWeight: 600
                  }}>
                  <option value="">General (no event context)</option>
                  {events.map(ev => <option key={ev.event_id} value={ev.event_id}>{ev.title}</option>)}
                </select>
              </div>
            )}

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 18 }}>
              {aiMessages.length === 0 && (
                <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 14, background: '#3B82F610',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px'
                  }}>
                    <Bot size={24} color="#3B82F6" style={{ opacity: 0.5 }} />
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                    {selectedEventForAI ? 'Ask about this event' : 'Select an event for context'}
                  </p>
                  <p style={{ fontSize: 11, marginBottom: 16, color: 'var(--text-muted)' }}>
                    I have full access to your budget, guests, vendors & tasks.
                  </p>
                  {/* Quick Suggestions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {[
                      { text: 'How is my budget?', icon: <DollarSign size={12} /> },
                      { text: 'Show my next tasks', icon: <CheckSquare size={12} /> },
                      { text: 'Draft a vendor follow-up email', icon: <Mail size={12} /> },
                      { text: 'Guest RSVP summary', icon: <Users size={12} /> },
                    ].map(q => (
                      <button key={q.text} data-testid={`ai-quick-${q.text.replace(/\s+/g, '-').toLowerCase()}`}
                        onClick={() => sendAI(q.text)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '9px 14px',
                          borderRadius: 10, border: '1px solid var(--border)', background: 'transparent',
                          cursor: 'pointer', fontSize: 12, fontWeight: 500, color: 'var(--text)', textAlign: 'left',
                          transition: 'all 0.15s'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-soft)'; e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text)'; }}>
                        <span style={{ color: '#3B82F6', flexShrink: 0 }}>{q.icon}</span>
                        {q.text}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {aiMessages.map((m, i) => (
                <div key={i} data-testid={`ai-msg-${i}`} style={{ marginBottom: 14, display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  {m.role === 'ai' && (
                    <div style={{ width: 24, height: 24, borderRadius: 7, background: '#3B82F615', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginRight: 8, marginTop: 2 }}>
                      <Bot size={12} color="#3B82F6" />
                    </div>
                  )}
                  <div style={{
                    maxWidth: '82%', padding: '10px 14px', fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap',
                    borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                    background: m.role === 'user' ? 'linear-gradient(135deg, #3B82F6, #2563EB)' : 'var(--surface)',
                    color: m.role === 'user' ? 'white' : 'var(--text)',
                    border: m.role === 'ai' ? '1px solid var(--border)' : 'none',
                    backdropFilter: m.role === 'ai' ? 'blur(12px)' : 'none',
                    boxShadow: m.role === 'user' ? '0 2px 8px rgba(59,130,246,0.3)' : '0 1px 4px rgba(0,0,0,0.1)',
                  }}>{m.text}</div>
                </div>
              ))}
              {aiLoading && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0' }}>
                  <div style={{ width: 24, height: 24, borderRadius: 7, background: '#3B82F615', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={12} color="#3B82F6" />
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[0, 1, 2].map(d => (
                      <div key={d} style={{
                        width: 6, height: 6, borderRadius: '50%', background: '#3B82F6',
                        animation: `pulse 1.2s ease-in-out ${d * 0.2}s infinite`
                      }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={aiRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <input data-testid="ai-input" className="ec-input" placeholder={selectedEventForAI ? "Ask about your event..." : "Ask about event planning..."} value={aiInput} onChange={e => setAiInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendAI()} style={{ fontSize: 13 }} />
              <button data-testid="ai-send-btn" onClick={() => sendAI()} className="ec-btn ec-btn-primary" disabled={aiLoading} style={{ padding: '8px 12px' }}><Send size={14} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
