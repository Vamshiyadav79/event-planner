import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, api } from '../App';
import { motion } from 'framer-motion';
import { 
  Sparkles, LayoutDashboard, Calendar, Users, DollarSign, 
  LogOut, Plus, Search, ChevronRight, Clock, MapPin, Trash2 
} from 'lucide-react';
import toast from 'react-hot-toast';

const EVENT_TYPES = ['wedding', 'corporate', 'birthday', 'conference', 'social', 'custom'];
const EVENT_TYPE_ICONS = {
  wedding: '💒', corporate: '🏢', birthday: '🎂',
  conference: '🎤', social: '🎉', custom: '✨'
};
const STATUS_LABELS = { planning: 'Planning', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: '', event_type: 'wedding', date: '', end_date: '',
    location: '', description: '', budget_total: 0, guest_count_estimate: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [evts, st] = await Promise.all([api.get('/api/events'), api.get('/api/dashboard/stats')]);
      setEvents(evts);
      setStats(st);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const createEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/events', form);
      toast.success('Event created!');
      setShowModal(false);
      setForm({ title: '', event_type: 'wedding', date: '', end_date: '', location: '', description: '', budget_total: 0, guest_count_estimate: 0 });
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteEvent = async (eventId, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this event and all its data?')) return;
    try {
      await api.del(`/api/events/${eventId}`);
      toast.success('Event deleted');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = events.filter(ev => {
    if (filter !== 'all' && ev.event_type !== filter) return false;
    if (search && !ev.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#F9F8F6' }}>
        <div className="loader" />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F9F8F6' }}>
      {/* Top Nav */}
      <nav style={{ background: 'white', borderBottom: '1px solid #E5E1D8', padding: '12px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 30 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Sparkles size={20} color="#1B3C35" />
          <span data-testid="dashboard-brand" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, fontWeight: 700, color: '#1B3C35' }}>EventCraft</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#1B3C35', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 13, fontWeight: 700 }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <span data-testid="user-name" style={{ fontSize: 14, fontWeight: 600 }}>{user?.name}</span>
          </div>
          <button data-testid="logout-btn" onClick={() => { logout(); navigate('/'); }} style={{ background: 'none', border: '1px solid #E5E1D8', borderRadius: 10, padding: '6px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, color: '#6B6A68', fontFamily: 'Manrope' }}>
            <LogOut size={15} /> Logout
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32 }}>
          <h1 data-testid="dashboard-heading" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 36, fontWeight: 500, marginBottom: 4 }}>
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p style={{ color: '#6B6A68', fontSize: 15 }}>Here's an overview of your events.</p>
        </motion.div>

        {/* Stats */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
            {[
              { icon: <LayoutDashboard size={20} />, label: 'Total Events', value: stats.total_events, color: '#1B3C35' },
              { icon: <Calendar size={20} />, label: 'Active Events', value: stats.active_events, color: '#C05A44' },
              { icon: <Users size={20} />, label: 'Total Guests', value: `${stats.confirmed_guests}/${stats.total_guests}`, color: '#3A6351' },
              { icon: <DollarSign size={20} />, label: 'Budget Spent', value: `$${(stats.total_actual_budget || 0).toLocaleString()}`, color: '#E2A03F' },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                data-testid={`stat-card-${i}`}
                style={{ background: 'white', borderRadius: 16, padding: 24, border: '1px solid #E5E1D8', transition: 'all 0.3s' }}
                className="card-hover"
              >
                <div style={{ width: 40, height: 40, borderRadius: 12, background: `${s.color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, marginBottom: 14 }}>
                  {s.icon}
                </div>
                <p style={{ fontSize: 12, color: '#6B6A68', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{s.label}</p>
                <p style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Cormorant Garamond, serif', color: '#1A1A1A' }}>{s.value}</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* Actions Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`tab-btn ${filter === 'all' ? 'active' : ''}`}
              data-testid="filter-all"
              onClick={() => setFilter('all')}
            >All</button>
            {EVENT_TYPES.map(t => (
              <button
                key={t}
                className={`tab-btn ${filter === t ? 'active' : ''}`}
                data-testid={`filter-${t}`}
                onClick={() => setFilter(t)}
              >
                {EVENT_TYPE_ICONS[t]} {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#6B6A68' }} />
              <input
                data-testid="search-events"
                className="form-input"
                placeholder="Search events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: 36, width: 220 }}
              />
            </div>
            <button
              data-testid="create-event-btn"
              onClick={() => setShowModal(true)}
              style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '10px 20px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'Manrope', display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <Plus size={18} /> New Event
            </button>
          </div>
        </div>

        {/* Events Grid */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 80, color: '#6B6A68' }}>
            <Calendar size={48} color="#E5E1D8" style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 16, fontWeight: 500, marginBottom: 8 }}>No events yet</p>
            <p style={{ fontSize: 14, marginBottom: 24 }}>Create your first event to get started.</p>
            <button
              data-testid="empty-create-event-btn"
              onClick={() => setShowModal(true)}
              style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 999, padding: '10px 28px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'Manrope' }}
            >
              Create Event
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {filtered.map((ev, i) => (
              <motion.div
                key={ev.event_id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                data-testid={`event-card-${ev.event_id}`}
                onClick={() => navigate(`/event/${ev.event_id}`)}
                style={{ background: 'white', borderRadius: 20, padding: 24, border: '1px solid #E5E1D8', cursor: 'pointer', transition: 'all 0.3s', position: 'relative' }}
                className="card-hover"
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 28 }}>{EVENT_TYPE_ICONS[ev.event_type] || '✨'}</span>
                    <div>
                      <span className={`badge badge-${ev.status}`}>{STATUS_LABELS[ev.status] || ev.status}</span>
                    </div>
                  </div>
                  <button
                    data-testid={`delete-event-${ev.event_id}`}
                    onClick={(e) => deleteEvent(ev.event_id, e)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#B84B4B', opacity: 0.5, padding: 4 }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, fontWeight: 600, marginBottom: 8, color: '#1A1A1A' }}>
                  {ev.title}
                </h3>
                {ev.description && (
                  <p style={{ fontSize: 13, color: '#6B6A68', marginBottom: 12, lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.description}</p>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 13, color: '#6B6A68' }}>
                  {ev.date && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={14} /> {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  )}
                  {ev.location && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={14} /> {ev.location}
                    </span>
                  )}
                  {ev.guest_count_estimate > 0 && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Users size={14} /> {ev.guest_count_estimate} guests
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
                  <ChevronRight size={18} color="#1B3C35" />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 data-testid="create-event-heading" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 28, fontWeight: 500, marginBottom: 24 }}>Create New Event</h2>
            <form onSubmit={createEvent}>
              <div style={{ marginBottom: 16 }}>
                <label className="form-label">Event Title *</label>
                <input data-testid="event-title-input" className="form-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Annual Company Gala" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label className="form-label">Event Type</label>
                  <select data-testid="event-type-select" className="form-input" value={form.event_type} onChange={e => setForm({...form, event_type: e.target.value})}>
                    {EVENT_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select className="form-input" value="planning" disabled>
                    <option value="planning">Planning</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label className="form-label">Start Date *</label>
                  <input data-testid="event-date-input" className="form-input" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
                </div>
                <div>
                  <label className="form-label">End Date</label>
                  <input data-testid="event-end-date-input" className="form-input" type="date" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} />
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label className="form-label">Location</label>
                <input data-testid="event-location-input" className="form-input" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Grand Ballroom, Downtown" />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label className="form-label">Description</label>
                <textarea data-testid="event-description-input" className="form-input" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Brief description of your event..." style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                <div>
                  <label className="form-label">Budget ($)</label>
                  <input data-testid="event-budget-input" className="form-input" type="number" value={form.budget_total} onChange={e => setForm({...form, budget_total: parseFloat(e.target.value) || 0})} />
                </div>
                <div>
                  <label className="form-label">Est. Guests</label>
                  <input data-testid="event-guests-input" className="form-input" type="number" value={form.guest_count_estimate} onChange={e => setForm({...form, guest_count_estimate: parseInt(e.target.value) || 0})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" data-testid="cancel-create-btn" onClick={() => setShowModal(false)} style={{ background: '#F3F0EA', color: '#1A1A1A', border: 'none', borderRadius: 12, padding: '10px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'Manrope' }}>
                  Cancel
                </button>
                <button type="submit" data-testid="submit-create-event-btn" style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '10px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'Manrope' }}>
                  Create Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
