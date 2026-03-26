import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, api } from '../App';
import { motion } from 'framer-motion';
import { 
  Sparkles, LayoutDashboard, Calendar, Users, DollarSign, 
  LogOut, Plus, Search, ChevronRight, Clock, MapPin, Trash2,
  TrendingUp, CheckSquare, Armchair, ArrowUpRight
} from 'lucide-react';
import toast from 'react-hot-toast';

const F = 'Playfair Display, serif';
const B = 'DM Sans, sans-serif';
const EVENT_TYPES = ['wedding', 'corporate', 'birthday', 'conference', 'social', 'custom'];
const EVENT_TYPE_ICONS = {
  wedding: '💒', corporate: '🏢', birthday: '🎂',
  conference: '🎤', social: '🎉', custom: '✨'
};
const EVENT_TYPE_COLORS = {
  wedding: '#C05A44', corporate: '#1B3C35', birthday: '#E2A03F',
  conference: '#3A6351', social: '#7C5CBF', custom: '#6B6A68'
};
const STATUS_LABELS = { planning: 'Planning', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };

const WELCOME_IMAGES = [
  "https://images.pexels.com/photos/35985211/pexels-photo-35985211.jpeg?auto=compress&cs=tinysrgb&w=400",
  "https://images.unsplash.com/photo-1766944695286-8e7c18f0fda9?w=400&fit=crop",
  "https://images.pexels.com/photos/36151430/pexels-photo-36151430.jpeg?auto=compress&cs=tinysrgb&w=400",
];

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

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [evts, st] = await Promise.all([api.get('/api/events'), api.get('/api/dashboard/stats')]);
      setEvents(evts);
      setStats(st);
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
    if (!window.confirm('Delete this event and all its data?')) return;
    try { await api.del(`/api/events/${eventId}`); toast.success('Event deleted'); loadData(); }
    catch (err) { toast.error(err.message); }
  };

  const filtered = events.filter(ev => {
    if (filter !== 'all' && ev.event_type !== filter) return false;
    if (search && !ev.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const taskProgress = stats ? (stats.completed_tasks / (stats.total_tasks || 1)) * 100 : 0;
  const budgetUsage = stats ? (stats.total_actual_budget / (stats.total_estimated_budget || 1)) * 100 : 0;

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#F9F8F6' }}><div className="loader" /></div>;

  return (
    <div style={{ minHeight: '100vh', background: '#F9F8F6' }}>
      {/* Top Nav */}
      <nav style={{ background: 'white', borderBottom: '1px solid #E5E1D8', padding: '10px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 30 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: '#1B3C35', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={16} color="#C05A44" />
          </div>
          <span data-testid="dashboard-brand" style={{ fontFamily: F, fontSize: 18, fontWeight: 700, color: '#1B3C35' }}>EventCraft</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button data-testid="create-event-btn" onClick={() => setShowModal(true)} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 10, padding: '8px 18px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: B, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Plus size={16} /> New Event
          </button>
          <div style={{ width: 1, height: 24, background: '#E5E1D8' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #1B3C35, #2C5545)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 13, fontWeight: 700 }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <p data-testid="user-name" style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.2 }}>{user?.name}</p>
              <p style={{ fontSize: 11, color: '#6B6A68' }}>{user?.email}</p>
            </div>
          </div>
          <button data-testid="logout-btn" onClick={() => { logout(); navigate('/'); }} style={{ background: 'none', border: '1px solid #E5E1D8', borderRadius: 9, padding: '6px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 500, color: '#6B6A68', fontFamily: B }}>
            <LogOut size={14} />
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '28px 28px' }}>
        {/* Welcome Banner */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ background: '#1B3C35', borderRadius: 24, padding: '32px 36px', marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', overflow: 'hidden', position: 'relative' }}>
          <div style={{ position: 'absolute', top: -30, right: 100, width: 120, height: 120, borderRadius: '50%', background: '#C05A4420' }} />
          <div style={{ position: 'absolute', bottom: -20, right: 40, width: 80, height: 80, borderRadius: '50%', background: '#C05A4410' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={{ fontSize: 13, color: '#C05A44', fontWeight: 600, marginBottom: 6 }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <h1 data-testid="dashboard-heading" style={{ fontFamily: F, fontSize: 30, fontWeight: 700, color: 'white', marginBottom: 6 }}>
              Welcome back, {user?.name?.split(' ')[0]}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>
              {events.length > 0 ? `You have ${stats?.active_events || 0} active event${stats?.active_events !== 1 ? 's' : ''} to manage.` : 'Ready to plan your next amazing event?'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, position: 'relative', zIndex: 1 }}>
            {WELCOME_IMAGES.map((img, i) => (
              <div key={i} style={{ width: 72, height: 72, borderRadius: 14, overflow: 'hidden', border: '2px solid rgba(255,255,255,0.2)', opacity: 0.8 + i * 0.1 }}>
                <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Stats Grid */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 28 }}>
            {[
              { icon: <LayoutDashboard size={18} />, label: 'Total Events', value: stats.total_events, color: '#1B3C35', bg: '#1B3C3510' },
              { icon: <Calendar size={18} />, label: 'Active', value: stats.active_events, color: '#C05A44', bg: '#C05A4410' },
              { icon: <Users size={18} />, label: 'Guests', value: `${stats.confirmed_guests}/${stats.total_guests}`, color: '#3A6351', bg: '#3A635110' },
              { icon: <DollarSign size={18} />, label: 'Spent', value: `$${(stats.total_actual_budget || 0).toLocaleString()}`, color: '#E2A03F', bg: '#E2A03F10' },
              { icon: <CheckSquare size={18} />, label: 'Tasks', value: `${stats.completed_tasks}/${stats.total_tasks}`, color: '#7C5CBF', bg: '#7C5CBF10' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                data-testid={`stat-card-${i}`}
                style={{ background: 'white', borderRadius: 18, padding: '18px 20px', border: '1px solid #E5E1D8' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color }}>{s.icon}</div>
                  <ArrowUpRight size={14} color="#E5E1D8" />
                </div>
                <p style={{ fontSize: 26, fontWeight: 700, fontFamily: F, color: '#1A1A1A', marginBottom: 2 }}>{s.value}</p>
                <p style={{ fontSize: 12, color: '#6B6A68', fontWeight: 500 }}>{s.label}</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* Progress Cards Row */}
        {stats && (stats.total_tasks > 0 || stats.total_estimated_budget > 0) && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 28 }}>
            {stats.total_tasks > 0 && (
              <div style={{ background: 'white', borderRadius: 18, padding: '22px 24px', border: '1px solid #E5E1D8' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h3 style={{ fontFamily: F, fontSize: 17, fontWeight: 600 }}>Task Progress</h3>
                  <span style={{ fontSize: 22, fontWeight: 700, fontFamily: F, color: '#3A6351' }}>{Math.round(taskProgress)}%</span>
                </div>
                <div className="progress-bar" style={{ height: 10, marginBottom: 8 }}>
                  <div className="progress-fill" style={{ width: `${taskProgress}%`, background: 'linear-gradient(90deg, #3A6351, #4A7A65)' }} />
                </div>
                <p style={{ fontSize: 12, color: '#6B6A68' }}>{stats.completed_tasks} of {stats.total_tasks} tasks completed across all events</p>
              </div>
            )}
            {stats.total_estimated_budget > 0 && (
              <div style={{ background: 'white', borderRadius: 18, padding: '22px 24px', border: '1px solid #E5E1D8' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h3 style={{ fontFamily: F, fontSize: 17, fontWeight: 600 }}>Budget Usage</h3>
                  <span style={{ fontSize: 22, fontWeight: 700, fontFamily: F, color: budgetUsage > 100 ? '#B84B4B' : '#E2A03F' }}>{Math.round(budgetUsage)}%</span>
                </div>
                <div className="progress-bar" style={{ height: 10, marginBottom: 8 }}>
                  <div className="progress-fill" style={{ width: `${Math.min(100, budgetUsage)}%`, background: budgetUsage > 100 ? 'linear-gradient(90deg, #B84B4B, #D35555)' : 'linear-gradient(90deg, #E2A03F, #F0B44F)' }} />
                </div>
                <p style={{ fontSize: 12, color: '#6B6A68' }}>${stats.total_actual_budget.toLocaleString()} spent of ${stats.total_estimated_budget.toLocaleString()} estimated</p>
              </div>
            )}
          </div>
        )}

        {/* Filter & Search Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <h2 style={{ fontFamily: F, fontSize: 22, fontWeight: 700, marginRight: 12 }}>My Events</h2>
            <button className={`tab-btn ${filter === 'all' ? 'active' : ''}`} data-testid="filter-all" onClick={() => setFilter('all')}>All</button>
            {EVENT_TYPES.map(t => (
              <button key={t} className={`tab-btn ${filter === t ? 'active' : ''}`} data-testid={`filter-${t}`} onClick={() => setFilter(t)}>
                {EVENT_TYPE_ICONS[t]} {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#6B6A68' }} />
            <input data-testid="search-events" className="form-input" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 36, width: 240, borderRadius: 10 }} />
          </div>
        </div>

        {/* Events Grid */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: '#6B6A68', background: 'white', borderRadius: 24, border: '1px solid #E5E1D8' }}>
            <div style={{ width: 80, height: 80, borderRadius: 20, background: '#F3F0EA', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <Calendar size={32} color="#E5E1D8" />
            </div>
            <p style={{ fontFamily: F, fontSize: 20, fontWeight: 600, marginBottom: 8, color: '#1A1A1A' }}>No events yet</p>
            <p style={{ fontSize: 14, marginBottom: 24 }}>Create your first event to get started planning.</p>
            <button data-testid="empty-create-event-btn" onClick={() => setShowModal(true)} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '12px 32px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: B, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Plus size={18} /> Create Your First Event
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
            {filtered.map((ev, i) => (
              <motion.div key={ev.event_id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                data-testid={`event-card-${ev.event_id}`} onClick={() => navigate(`/event/${ev.event_id}`)}
                style={{ background: 'white', borderRadius: 20, border: '1px solid #E5E1D8', cursor: 'pointer', transition: 'all 0.3s', overflow: 'hidden' }}
                className="card-hover"
              >
                {/* Color bar */}
                <div style={{ height: 4, background: EVENT_TYPE_COLORS[ev.event_type] || '#1B3C35' }} />
                <div style={{ padding: '20px 22px 22px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: `${EVENT_TYPE_COLORS[ev.event_type]}10`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                        {EVENT_TYPE_ICONS[ev.event_type] || '✨'}
                      </div>
                      <div>
                        <span className={`badge badge-${ev.status}`} style={{ fontSize: 11 }}>{STATUS_LABELS[ev.status] || ev.status}</span>
                        <p style={{ fontSize: 11, color: '#6B6A68', marginTop: 2 }}>{ev.event_type?.charAt(0).toUpperCase() + ev.event_type?.slice(1)}</p>
                      </div>
                    </div>
                    <button data-testid={`delete-event-${ev.event_id}`} onClick={(e) => deleteEvent(ev.event_id, e)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#B84B4B', opacity: 0.4, padding: 4 }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <h3 style={{ fontFamily: F, fontSize: 20, fontWeight: 600, marginBottom: 6, color: '#1A1A1A' }}>{ev.title}</h3>
                  {ev.description && <p style={{ fontSize: 13, color: '#6B6A68', marginBottom: 12, lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.description}</p>}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12, color: '#6B6A68', paddingTop: 12, borderTop: '1px solid #F3F0EA' }}>
                    {ev.date && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={13} /> {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                    {ev.location && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={13} /> {ev.location}</span>}
                    {ev.guest_count_estimate > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Users size={13} /> {ev.guest_count_estimate}</span>}
                    {ev.budget_total > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><DollarSign size={13} /> {ev.budget_total.toLocaleString()}</span>}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 580 }}>
            <h2 data-testid="create-event-heading" style={{ fontFamily: F, fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Create New Event</h2>
            <p style={{ fontSize: 14, color: '#6B6A68', marginBottom: 24 }}>Fill in the details to start planning your event.</p>
            <form onSubmit={createEvent}>
              <div style={{ marginBottom: 16 }}>
                <label className="form-label">Event Title *</label>
                <input data-testid="event-title-input" className="form-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Annual Company Gala" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                <div>
                  <label className="form-label">Event Type</label>
                  <select data-testid="event-type-select" className="form-input" value={form.event_type} onChange={e => setForm({...form, event_type: e.target.value})}>
                    {EVENT_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select className="form-input" value="planning" disabled><option value="planning">Planning</option></select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                <div><label className="form-label">Start Date *</label><input data-testid="event-date-input" className="form-input" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required /></div>
                <div><label className="form-label">End Date</label><input data-testid="event-end-date-input" className="form-input" type="date" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} /></div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label className="form-label">Location</label>
                <input data-testid="event-location-input" className="form-input" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Grand Ballroom, Downtown" />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label className="form-label">Description</label>
                <textarea data-testid="event-description-input" className="form-input" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Brief description of your event..." style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 24 }}>
                <div><label className="form-label">Budget ($)</label><input data-testid="event-budget-input" className="form-input" type="number" value={form.budget_total} onChange={e => setForm({...form, budget_total: parseFloat(e.target.value) || 0})} /></div>
                <div><label className="form-label">Est. Guests</label><input data-testid="event-guests-input" className="form-input" type="number" value={form.guest_count_estimate} onChange={e => setForm({...form, guest_count_estimate: parseInt(e.target.value) || 0})} /></div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" data-testid="cancel-create-btn" onClick={() => setShowModal(false)} style={{ background: '#F3F0EA', color: '#1A1A1A', border: 'none', borderRadius: 12, padding: '10px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: B }}>Cancel</button>
                <button type="submit" data-testid="submit-create-event-btn" style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '10px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: B }}>Create Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
