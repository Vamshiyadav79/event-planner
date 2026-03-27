import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useTheme, api } from '../App';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, LayoutDashboard, Calendar, Users, DollarSign,
  LogOut, Plus, Search, Clock, MapPin, Trash2, Sun, Moon,
  CheckSquare, Bell, X, Send, Bot, Crown, ArrowUpRight, ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';

const EVENT_TYPES = ['wedding', 'corporate', 'birthday', 'conference', 'social', 'custom'];
const EVENT_ICONS = { wedding: '💒', corporate: '🏢', birthday: '🎂', conference: '🎤', social: '🎉', custom: '✨' };
const STATUS_MAP = { planning: { label: 'Planning', cls: 'ec-badge-blue' }, in_progress: { label: 'In Progress', cls: 'ec-badge-yellow' }, completed: { label: 'Completed', cls: 'ec-badge-green' }, cancelled: { label: 'Cancelled', cls: 'ec-badge-red' } };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const nav = useNavigate();
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAI, setShowAI] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const aiEndRef = useRef(null);

  const [form, setForm] = useState({ title: '', event_type: 'wedding', date: '', end_date: '', location: '', description: '', budget_total: 0, guest_count_estimate: 0 });

  const tier = user?.tier === 'professional_trial' ? 'professional' : (user?.tier || 'starter');
  const isPro = tier === 'professional';

  useEffect(() => { loadData(); }, []);
  useEffect(() => { aiEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [aiMessages]);

  const loadData = async () => {
    try {
      const [evts, st] = await Promise.all([api.get('/api/events'), api.get('/api/dashboard/stats')]);
      setEvents(evts); setStats(st); setNotifs(st.notifications || []);
    } catch (err) { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  const createEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/events', form);
      toast.success('Event created!');
      setShowModal(false);
      setForm({ title: '', event_type: 'wedding', date: '', end_date: '', location: '', description: '', budget_total: 0, guest_count_estimate: 0 });
      loadData();
    } catch (err) { toast.error(err.message); }
  };

  const deleteEvent = async (eventId, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this event?')) return;
    try { await api.del(`/api/events/${eventId}`); toast.success('Event deleted'); loadData(); }
    catch (err) { toast.error(err.message); }
  };

  const sendAI = async () => {
    if (!aiInput.trim() || aiLoading) return;
    const msg = aiInput.trim();
    setAiInput('');
    setAiMessages(prev => [...prev, { role: 'user', text: msg }]);
    setAiLoading(true);
    try {
      const res = await api.post('/api/ai/chat', { message: msg });
      setAiMessages(prev => [...prev, { role: 'ai', text: res.response }]);
    } catch (err) {
      setAiMessages(prev => [...prev, { role: 'ai', text: `Error: ${err.message}` }]);
    } finally { setAiLoading(false); }
  };

  const markNotifsRead = async () => {
    try { await api.put('/api/notifications/read', {}); setNotifs([]); } catch {}
  };

  const filtered = events.filter(ev => {
    if (filter !== 'all' && ev.event_type !== filter) return false;
    if (search && !ev.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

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
          {isPro && (
            <button data-testid="ai-toggle-btn" onClick={() => setShowAI(!showAI)} className="ec-btn ec-btn-ghost" title="AI Assistant">
              <Bot size={16} />
            </button>
          )}
          <div style={{ position: 'relative' }}>
            <button data-testid="notif-btn" onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs && notifs.length) markNotifsRead(); }} className="ec-btn ec-btn-ghost">
              <Bell size={16} />
              {notifs.length > 0 && <span style={{ position: 'absolute', top: 4, right: 4, width: 8, height: 8, borderRadius: '50%', background: 'var(--error)' }} />}
            </button>
            {showNotifs && (
              <div className="ec-card" style={{ position: 'absolute', top: '100%', right: 0, width: 300, padding: 12, zIndex: 20, maxHeight: 300, overflowY: 'auto' }}>
                <p style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Notifications</p>
                {notifs.length === 0 ? <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>No new notifications</p> : notifs.map((n, i) => (
                  <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 12, color: 'var(--text-secondary)' }}>{n.message}</div>
                ))}
              </div>
            )}
          </div>
          <button onClick={toggleTheme} className="ec-btn ec-btn-ghost">{theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}</button>
          <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 700 }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <span data-testid="user-name" style={{ fontSize: 13, fontWeight: 500 }}>{user?.name}</span>
          </div>
          <button data-testid="logout-btn" onClick={() => { logout(); nav('/'); }} className="ec-btn ec-btn-ghost"><LogOut size={14} /></button>
        </div>
      </nav>

      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '24px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 data-testid="dashboard-heading" style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>Dashboard</h1>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          </div>
          <button data-testid="create-event-btn" onClick={() => setShowModal(true)} className="ec-btn ec-btn-primary" style={{ padding: '10px 20px' }}>
            <Plus size={16} /> New Event
          </button>
        </div>

        {/* Stats */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 24 }}>
            {[
              { icon: <LayoutDashboard size={16} />, label: 'Events', value: stats.total_events },
              { icon: <Calendar size={16} />, label: 'Active', value: stats.active_events },
              { icon: <Users size={16} />, label: 'Guests', value: `${stats.confirmed_guests}/${stats.total_guests}` },
              { icon: <DollarSign size={16} />, label: 'Spent', value: `$${(stats.total_actual_budget || 0).toLocaleString()}` },
              { icon: <CheckSquare size={16} />, label: 'Tasks', value: `${stats.completed_tasks}/${stats.total_tasks}` },
            ].map((s, i) => (
              <div key={i} data-testid={`stat-card-${i}`} className="ec-card" style={{ padding: 16 }}>
                <div style={{ color: 'var(--accent)', marginBottom: 8 }}>{s.icon}</div>
                <p style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{s.value}</p>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <button className={`ec-tab ${filter === 'all' ? 'active' : ''}`} data-testid="filter-all" onClick={() => setFilter('all')}>All</button>
            {EVENT_TYPES.map(t => <button key={t} className={`ec-tab ${filter === t ? 'active' : ''}`} data-testid={`filter-${t}`} onClick={() => setFilter(t)}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>)}
          </div>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input data-testid="search-events" className="ec-input" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 32, width: 200 }} />
          </div>
        </div>

        {/* Events */}
        {filtered.length === 0 ? (
          <div className="ec-card" style={{ textAlign: 'center', padding: '56px 24px' }}>
            <Calendar size={32} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <p style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>No events yet</p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>Create your first event to get started.</p>
            <button data-testid="empty-create-event-btn" onClick={() => setShowModal(true)} className="ec-btn ec-btn-primary"><Plus size={14} /> Create Event</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 12 }}>
            {filtered.map((ev, i) => (
              <motion.div key={ev.event_id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                data-testid={`event-card-${ev.event_id}`} onClick={() => nav(`/event/${ev.event_id}`)}
                className="ec-card ec-card-hover" style={{ padding: 18, cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 20 }}>{EVENT_ICONS[ev.event_type] || '✨'}</span>
                    <span className={`ec-badge ${STATUS_MAP[ev.status]?.cls || 'ec-badge-gray'}`}>{STATUS_MAP[ev.status]?.label || ev.status}</span>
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

      {/* Create Event Modal */}
      {showModal && (
        <div className="ec-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="ec-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
            <h2 data-testid="create-event-heading" style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Create New Event</h2>
            <form onSubmit={createEvent}>
              <div style={{ marginBottom: 14 }}><label className="ec-label">Title</label><input data-testid="event-title-input" className="ec-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div><label className="ec-label">Type</label><select data-testid="event-type-select" className="ec-input" value={form.event_type} onChange={e => setForm({...form, event_type: e.target.value})}>{EVENT_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}</select></div>
                <div><label className="ec-label">Start Date</label><input data-testid="event-date-input" className="ec-input" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required /></div>
              </div>
              <div style={{ marginBottom: 14 }}><label className="ec-label">Location</label><input data-testid="event-location-input" className="ec-input" value={form.location} onChange={e => setForm({...form, location: e.target.value})} /></div>
              <div style={{ marginBottom: 14 }}><label className="ec-label">Description</label><textarea data-testid="event-description-input" className="ec-input" rows={2} value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ resize: 'vertical' }} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                <div><label className="ec-label">Budget ($)</label><input data-testid="event-budget-input" className="ec-input" type="number" value={form.budget_total} onChange={e => setForm({...form, budget_total: parseFloat(e.target.value) || 0})} /></div>
                <div><label className="ec-label">Est. Guests</label><input data-testid="event-guests-input" className="ec-input" type="number" value={form.guest_count_estimate} onChange={e => setForm({...form, guest_count_estimate: parseInt(e.target.value) || 0})} /></div>
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" data-testid="cancel-create-btn" onClick={() => setShowModal(false)} className="ec-btn ec-btn-secondary">Cancel</button>
                <button type="submit" data-testid="submit-create-event-btn" className="ec-btn ec-btn-primary">Create Event</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Assistant Panel */}
      <AnimatePresence>
        {showAI && (
          <motion.div initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }} transition={{ type: 'spring', damping: 25 }} className="ec-ai-panel" data-testid="ai-panel">
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bot size={16} color="var(--accent)" />
                <span style={{ fontSize: 14, fontWeight: 600 }}>Event Assistant</span>
                <span className="ec-badge ec-badge-blue" style={{ fontSize: 9 }}>AI</span>
              </div>
              <button data-testid="close-ai-btn" onClick={() => setShowAI(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={16} /></button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 18 }}>
              {aiMessages.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                  <Bot size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                  <p style={{ fontSize: 13, marginBottom: 16 }}>Ask me about event planning, vendor suggestions, budget tips, or anything else.</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {['Help me plan a corporate retreat', 'Suggest a budget breakdown for 100 guests', 'What vendors do I need for a wedding?'].map(q => (
                      <button key={q} onClick={() => { setAiInput(q); }} className="ec-btn ec-btn-secondary" style={{ fontSize: 12, justifyContent: 'flex-start' }}>{q}</button>
                    ))}
                  </div>
                </div>
              )}
              {aiMessages.map((m, i) => (
                <div key={i} style={{ marginBottom: 14, display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{ maxWidth: '85%', padding: '10px 14px', borderRadius: m.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px', background: m.role === 'user' ? 'var(--accent)' : 'var(--surface-hover)', color: m.role === 'user' ? 'white' : 'var(--text)', fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                    {m.text}
                  </div>
                </div>
              ))}
              {aiLoading && <div style={{ display: 'flex', gap: 4, padding: '8px 14px' }}><div className="ec-loader" style={{ width: 16, height: 16 }} /></div>}
              <div ref={aiEndRef} />
            </div>
            <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <input data-testid="ai-input" className="ec-input" placeholder="Ask about event planning..." value={aiInput} onChange={e => setAiInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendAI()} />
              <button data-testid="ai-send-btn" onClick={sendAI} className="ec-btn ec-btn-primary" disabled={aiLoading}><Send size={14} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
