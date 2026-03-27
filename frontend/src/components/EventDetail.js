import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, useAuth } from '../App';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, LayoutDashboard, Users, DollarSign, CheckSquare,
  Armchair, Plus, Trash2, Edit3, Save, X, Clock, MapPin,
  Link2, Send, Bell, Copy, Crown, Bot
} from 'lucide-react';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={14} /> },
  { id: 'vendors', label: 'Vendors', icon: <Users size={14} /> },
  { id: 'budget', label: 'Budget', icon: <DollarSign size={14} /> },
  { id: 'guests', label: 'Guests', icon: <Users size={14} /> },
  { id: 'timeline', label: 'Timeline', icon: <CheckSquare size={14} /> },
  { id: 'seating', label: 'Seating', icon: <Armchair size={14} /> },
  { id: 'portal', label: 'Client Portal', icon: <Link2 size={14} /> },
  { id: 'nudge', label: 'Smart-Nudge', icon: <Bell size={14} /> },
];

const STATUS_OPTIONS = ['planning', 'in_progress', 'completed', 'cancelled'];
const RSVP_OPTIONS = ['pending', 'confirmed', 'declined', 'maybe'];
const VENDOR_CATS = ['Venue', 'Catering', 'Photography', 'Music/DJ', 'Florist', 'Decor', 'Transportation', 'Security', 'AV Equipment', 'Other'];
const BUDGET_CATS = ['Venue', 'Catering', 'Entertainment', 'Decor', 'Photography', 'Transportation', 'Marketing', 'Staffing', 'Miscellaneous'];
const PRIORITY_OPTIONS = ['low', 'medium', 'high', 'urgent'];

export default function EventDetail() {
  const { eventId } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [vendors, setVendors] = useState([]);
  const [budget, setBudget] = useState([]);
  const [guests, setGuests] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [seating, setSeating] = useState([]);
  const [magicLinks, setMagicLinks] = useState([]);
  const [editEvent, setEditEvent] = useState(false);
  const [ef, setEf] = useState({});

  const [modal, setModal] = useState(null);
  const [vf, setVf] = useState({ name: '', category: 'Venue', contact_email: '', contact_phone: '', cost: 0, status: 'pending', notes: '' });
  const [bf, setBf] = useState({ category: 'Venue', description: '', estimated_cost: 0, actual_cost: 0, paid: false, notes: '' });
  const [gf, setGf] = useState({ name: '', email: '', phone: '', rsvp_status: 'pending', meal_preference: '', plus_one: false, table_number: null, notes: '' });
  const [tf, setTf] = useState({ title: '', description: '', due_date: '', priority: 'medium', status: 'pending', assigned_to: '' });
  const [sf, setSf] = useState({ table_name: '', capacity: 8, guests: [], notes: '' });
  const [mlEmail, setMlEmail] = useState('');
  const [nudgeType, setNudgeType] = useState('rsvp_reminder');
  const [nudgeMsg, setNudgeMsg] = useState('');
  const [nudgeLoading, setNudgeLoading] = useState(false);

  const tier = user?.tier === 'professional_trial' ? 'professional' : (user?.tier || 'starter');
  const isPro = tier === 'professional';

  const load = useCallback(async () => {
    try {
      const [ev, v, b, g, t, s] = await Promise.all([
        api.get(`/api/events/${eventId}`), api.get(`/api/events/${eventId}/vendors`),
        api.get(`/api/events/${eventId}/budget`), api.get(`/api/events/${eventId}/guests`),
        api.get(`/api/events/${eventId}/tasks`), api.get(`/api/events/${eventId}/seating`),
      ]);
      setEvent(ev); setEf(ev); setVendors(v); setBudget(b); setGuests(g); setTasks(t); setSeating(s);
      if (isPro) { try { const ml = await api.get(`/api/events/${eventId}/magic-links`); setMagicLinks(ml); } catch {} }
    } catch { toast.error('Failed to load event'); nav('/dashboard'); }
    finally { setLoading(false); }
  }, [eventId, nav, isPro]);

  useEffect(() => { load(); }, [load]);

  const saveEvent = async () => { try { const u = await api.put(`/api/events/${eventId}`, ef); setEvent(u); setEditEvent(false); toast.success('Updated'); } catch (e) { toast.error(e.message); } };

  const addVendor = async e => { e.preventDefault(); await api.post(`/api/events/${eventId}/vendors`, vf); setModal(null); setVf({ name: '', category: 'Venue', contact_email: '', contact_phone: '', cost: 0, status: 'pending', notes: '' }); load(); toast.success('Vendor added'); };
  const addBudgetItem = async e => { e.preventDefault(); await api.post(`/api/events/${eventId}/budget`, bf); setModal(null); setBf({ category: 'Venue', description: '', estimated_cost: 0, actual_cost: 0, paid: false, notes: '' }); load(); toast.success('Budget item added'); };
  const addGuest = async e => { e.preventDefault(); await api.post(`/api/events/${eventId}/guests`, gf); setModal(null); setGf({ name: '', email: '', phone: '', rsvp_status: 'pending', meal_preference: '', plus_one: false, table_number: null, notes: '' }); load(); toast.success('Guest added'); };
  const addTask = async e => { e.preventDefault(); await api.post(`/api/events/${eventId}/tasks`, tf); setModal(null); setTf({ title: '', description: '', due_date: '', priority: 'medium', status: 'pending', assigned_to: '' }); load(); toast.success('Task added'); };
  const addTable = async e => { e.preventDefault(); await api.post(`/api/events/${eventId}/seating`, sf); setModal(null); setSf({ table_name: '', capacity: 8, guests: [], notes: '' }); load(); toast.success('Table added'); };

  const toggleTask = async task => { await api.put(`/api/events/${eventId}/tasks/${task.task_id}`, { ...task, status: task.status === 'completed' ? 'pending' : 'completed' }); load(); };
  const updateRsvp = async guest => { const next = { pending: 'confirmed', confirmed: 'declined', declined: 'pending', maybe: 'confirmed' }; await api.put(`/api/events/${eventId}/guests/${guest.guest_id}`, { ...guest, rsvp_status: next[guest.rsvp_status] || 'pending' }); load(); };

  const generateMagicLink = async () => {
    try {
      await api.post(`/api/events/${eventId}/magic-link`, { event_id: eventId, client_email: mlEmail, expires_hours: 72 });
      setMlEmail(''); load(); toast.success('Magic link created!');
    } catch (e) { toast.error(e.message); }
  };

  const copyPortalLink = (token) => {
    const url = `${window.location.origin}/portal/${token}`;
    navigator.clipboard.writeText(url); toast.success('Link copied!');
  };

  const sendNudge = async () => {
    setNudgeLoading(true);
    try {
      const res = await api.post(`/api/events/${eventId}/nudge`, { event_id: eventId, nudge_type: nudgeType, message: nudgeMsg });
      toast.success(`Nudge sent to ${res.sent_to} recipients!`); setNudgeMsg('');
    } catch (e) { toast.error(e.message); }
    finally { setNudgeLoading(false); }
  };

  if (loading || !event) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="ec-loader" /></div>;

  const tE = budget.reduce((s, b) => s + (b.estimated_cost || 0), 0);
  const tA = budget.reduce((s, b) => s + (b.actual_cost || 0), 0);
  const cG = guests.filter(g => g.rsvp_status === 'confirmed').length;
  const cT = tasks.filter(t => t.status === 'completed').length;

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid var(--border)', padding: '14px 24px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>
          <button data-testid="back-to-dashboard" onClick={() => nav('/dashboard')} className="ec-btn ec-btn-ghost" style={{ marginBottom: 10, padding: '4px 8px' }}><ArrowLeft size={14} /> Dashboard</button>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 data-testid="event-title" style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>{event.title}</h1>
              <div style={{ display: 'flex', gap: 10, marginTop: 6, fontSize: 12, color: 'var(--text-secondary)', alignItems: 'center' }}>
                <span className={`ec-badge ${event.status === 'completed' ? 'ec-badge-green' : event.status === 'in_progress' ? 'ec-badge-yellow' : 'ec-badge-blue'}`}>{event.status?.replace('_', ' ')}</span>
                {event.date && <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={12} />{new Date(event.date).toLocaleDateString()}</span>}
                {event.location && <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><MapPin size={12} />{event.location}</span>}
              </div>
            </div>
            <button data-testid="edit-event-btn" onClick={() => setEditEvent(!editEvent)} className={`ec-btn ${editEvent ? 'ec-btn-danger' : 'ec-btn-secondary'}`}>
              {editEvent ? <><X size={14} /> Cancel</> : <><Edit3 size={14} /> Edit</>}
            </button>
          </div>
          {editEvent && (
            <div className="ec-card" style={{ marginTop: 14, padding: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                <div><label className="ec-label">Title</label><input className="ec-input" value={ef.title || ''} onChange={e => setEf({...ef, title: e.target.value})} /></div>
                <div><label className="ec-label">Status</label><select className="ec-input" value={ef.status || 'planning'} onChange={e => setEf({...ef, status: e.target.value})}>{STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select></div>
                <div><label className="ec-label">Date</label><input className="ec-input" type="date" value={ef.date || ''} onChange={e => setEf({...ef, date: e.target.value})} /></div>
                <div><label className="ec-label">Location</label><input className="ec-input" value={ef.location || ''} onChange={e => setEf({...ef, location: e.target.value})} /></div>
              </div>
              <button data-testid="save-event-btn" onClick={saveEvent} className="ec-btn ec-btn-primary" style={{ marginTop: 12 }}><Save size={14} /> Save</button>
            </div>
          )}
          <div style={{ display: 'flex', gap: 4, marginTop: 14, overflowX: 'auto' }}>
            {TABS.filter(t => (t.id !== 'portal' && t.id !== 'nudge') || isPro).map(t => (
              <button key={t.id} data-testid={`tab-${t.id}`} className={`ec-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
                {t.icon} {t.label} {(t.id === 'portal' || t.id === 'nudge') && <Crown size={10} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '20px 24px 60px' }}>
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>

          {tab === 'overview' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
                {[
                  { label: 'Vendors', value: vendors.length },
                  { label: 'Budget', value: `$${tA.toLocaleString()} / $${(event.budget_total || tE).toLocaleString()}` },
                  { label: 'Guests', value: `${cG}/${guests.length}` },
                  { label: 'Tasks', value: `${cT}/${tasks.length}` },
                  { label: 'Tables', value: seating.length },
                ].map((s, i) => (
                  <div key={i} className="ec-card" style={{ padding: 14 }}>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500, marginBottom: 2 }}>{s.label}</p>
                    <p style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{s.value}</p>
                  </div>
                ))}
              </div>
              {(event.budget_total > 0 || tE > 0) && (
                <div className="ec-card" style={{ padding: 18, marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 8 }}><span>Budget</span><span>{Math.round((tA / (event.budget_total || tE || 1)) * 100)}%</span></div>
                  <div className="ec-progress"><div className="ec-progress-fill" style={{ width: `${Math.min(100, (tA / (event.budget_total || tE || 1)) * 100)}%`, background: tA > (event.budget_total || tE) ? 'var(--error)' : 'var(--accent)' }} /></div>
                </div>
              )}
              {tasks.length > 0 && (
                <div className="ec-card" style={{ padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 8 }}><span>Tasks</span><span>{Math.round((cT / tasks.length) * 100)}%</span></div>
                  <div className="ec-progress"><div className="ec-progress-fill" style={{ width: `${(cT / tasks.length) * 100}%`, background: 'var(--success)' }} /></div>
                </div>
              )}
            </div>
          )}

          {tab === 'vendors' && <CrudTab title="Vendors" items={vendors} onAdd={() => setModal('vendor')} onDelete={id => { api.del(`/api/events/${eventId}/vendors/${id}`); load(); }}
            cols={['Vendor', 'Category', 'Cost', 'Status']} renderRow={v => [
              <td key="n" style={{ fontWeight: 500 }}>{v.name}</td>, <td key="c">{v.category}</td>,
              <td key="co" style={{ fontFamily: 'var(--font-mono)' }}>${(v.cost || 0).toLocaleString()}</td>,
              <td key="s"><span className={`ec-badge ${v.status === 'confirmed' ? 'ec-badge-green' : 'ec-badge-yellow'}`}>{v.status}</span></td>
            ]} idKey="vendor_id" />}

          {tab === 'budget' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
                {[{ l: 'Estimated', v: tE }, { l: 'Actual', v: tA, warn: tA > tE }, { l: 'Remaining', v: tE - tA, warn: tE - tA < 0 }].map((s, i) => (
                  <div key={i} className="ec-card" style={{ padding: 16 }}>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500, marginBottom: 2 }}>{s.l}</p>
                    <p style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-mono)', color: s.warn ? 'var(--error)' : undefined }}>${s.v.toLocaleString()}</p>
                  </div>
                ))}
              </div>
              <CrudTab title="Budget Items" items={budget} onAdd={() => setModal('budget')} onDelete={id => { api.del(`/api/events/${eventId}/budget/${id}`); load(); }}
                cols={['Category', 'Description', 'Estimated', 'Actual', 'Paid']} renderRow={b => [
                  <td key="c">{b.category}</td>, <td key="d">{b.description}</td>,
                  <td key="e" style={{ fontFamily: 'var(--font-mono)' }}>${(b.estimated_cost || 0).toLocaleString()}</td>,
                  <td key="a" style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>${(b.actual_cost || 0).toLocaleString()}</td>,
                  <td key="p"><span className={`ec-badge ${b.paid ? 'ec-badge-green' : 'ec-badge-yellow'}`}>{b.paid ? 'Paid' : 'Unpaid'}</span></td>
                ]} idKey="item_id" />
            </div>
          )}

          {tab === 'guests' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
                {[{ l: 'Confirmed', v: cG, cls: 'ec-badge-green' }, { l: 'Pending', v: guests.filter(g => g.rsvp_status === 'pending').length, cls: 'ec-badge-yellow' }, { l: 'Declined', v: guests.filter(g => g.rsvp_status === 'declined').length, cls: 'ec-badge-red' }, { l: 'Plus Ones', v: guests.filter(g => g.plus_one).length, cls: 'ec-badge-blue' }].map((s, i) => (
                  <div key={i} className="ec-card" style={{ padding: 16 }}>
                    <p style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{s.v}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.l}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700 }}>Guests ({guests.length})</h2>
                <button data-testid="add-guest-btn" onClick={() => setModal('guest')} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Guest</button>
              </div>
              {guests.length > 0 && (
                <div className="ec-card" style={{ overflow: 'hidden' }}>
                  <table className="ec-table"><thead><tr><th>Name</th><th>Email</th><th>RSVP</th><th>Meal</th><th>+1</th><th></th></tr></thead><tbody>
                    {guests.map(g => <tr key={g.guest_id}>
                      <td style={{ fontWeight: 500 }}>{g.name}</td><td style={{ fontSize: 12 }}>{g.email || '-'}</td>
                      <td><button data-testid={`rsvp-toggle-${g.guest_id}`} onClick={() => updateRsvp(g)} className={`ec-badge ${g.rsvp_status === 'confirmed' ? 'ec-badge-green' : g.rsvp_status === 'declined' ? 'ec-badge-red' : 'ec-badge-yellow'}`} style={{ cursor: 'pointer', border: 'none' }}>{g.rsvp_status}</button></td>
                      <td style={{ fontSize: 12 }}>{g.meal_preference || '-'}</td><td>{g.plus_one ? 'Yes' : '-'}</td>
                      <td><button onClick={() => { api.del(`/api/events/${eventId}/guests/${g.guest_id}`); load(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><Trash2 size={13} /></button></td>
                    </tr>)}
                  </tbody></table>
                </div>
              )}
            </div>
          )}

          {tab === 'timeline' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700 }}>Timeline ({tasks.length})</h2>
                <button data-testid="add-task-btn" onClick={() => setModal('task')} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Task</button>
              </div>
              {tasks.length > 0 && (
                <div className="ec-card" style={{ padding: 14, marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 6 }}><span>{cT}/{tasks.length} done</span><span>{Math.round((cT / tasks.length) * 100)}%</span></div>
                  <div className="ec-progress"><div className="ec-progress-fill" style={{ width: `${(cT / tasks.length) * 100}%`, background: 'var(--success)' }} /></div>
                </div>
              )}
              {tasks.sort((a, b) => { const p = { urgent: 0, high: 1, medium: 2, low: 3 }; return (p[a.priority] || 2) - (p[b.priority] || 2); }).map(t => (
                <div key={t.task_id} className="ec-card" style={{ padding: '12px 16px', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 12, opacity: t.status === 'completed' ? 0.5 : 1 }}>
                  <button data-testid={`toggle-task-${t.task_id}`} onClick={() => toggleTask(t)} style={{ width: 20, height: 20, borderRadius: 5, border: `2px solid ${t.status === 'completed' ? 'var(--success)' : 'var(--border)'}`, background: t.status === 'completed' ? 'var(--success)' : 'transparent', cursor: 'pointer', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 13, fontWeight: 500, textDecoration: t.status === 'completed' ? 'line-through' : 'none' }}>{t.title}</p>
                    {t.due_date && <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{new Date(t.due_date).toLocaleDateString()}</p>}
                  </div>
                  <span className={`ec-badge ${t.priority === 'urgent' ? 'ec-badge-red' : t.priority === 'high' ? 'ec-badge-yellow' : 'ec-badge-gray'}`}>{t.priority}</span>
                  <button onClick={() => { api.del(`/api/events/${eventId}/tasks/${t.task_id}`); load(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          )}

          {tab === 'seating' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700 }}>Seating ({seating.length} tables)</h2>
                <button data-testid="add-table-btn" onClick={() => setModal('seating')} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Table</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                {seating.map(t => (
                  <div key={t.table_id} className="ec-card ec-card-hover" style={{ padding: 18, textAlign: 'center' }}>
                    <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--surface-hover)', border: '2px solid var(--border)', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div><p style={{ fontWeight: 700, fontSize: 14 }}>{t.table_name}</p><p style={{ fontSize: 10, color: 'var(--text-muted)' }}>{t.guests?.length || 0}/{t.capacity}</p></div>
                    </div>
                    {t.guests?.map((g, i) => <span key={i} style={{ display: 'inline-block', background: 'var(--surface-hover)', borderRadius: 4, padding: '2px 8px', fontSize: 11, margin: 2 }}>{g}</span>)}
                    <div style={{ marginTop: 10 }}><button onClick={() => { api.del(`/api/events/${eventId}/seating/${t.table_id}`); load(); }} className="ec-btn ec-btn-ghost" style={{ fontSize: 11, color: 'var(--error)' }}>Remove</button></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'portal' && isPro && (
            <div>
              <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Client Portal <span className="ec-badge ec-badge-blue"><Crown size={10} /> Pro</span></h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>Generate read-only links for clients to view event progress.</p>
              <div className="ec-card" style={{ padding: 18, marginBottom: 20 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input data-testid="magic-link-email" className="ec-input" placeholder="Client email (optional)" value={mlEmail} onChange={e => setMlEmail(e.target.value)} />
                  <button data-testid="generate-magic-link-btn" onClick={generateMagicLink} className="ec-btn ec-btn-primary"><Link2 size={14} /> Generate Link</button>
                </div>
              </div>
              {magicLinks.length > 0 && (
                <div className="ec-card" style={{ overflow: 'hidden' }}>
                  <table className="ec-table"><thead><tr><th>Created</th><th>Client</th><th>Expires</th><th>Views</th><th></th></tr></thead><tbody>
                    {magicLinks.map(l => <tr key={l.link_id}>
                      <td style={{ fontSize: 12 }}>{new Date(l.created_at).toLocaleString()}</td>
                      <td>{l.client_email || '-'}</td>
                      <td style={{ fontSize: 12 }}>{new Date(l.expires_at).toLocaleString()}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{l.used_count}</td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button data-testid={`copy-link-${l.link_id}`} onClick={() => copyPortalLink(l.token)} className="ec-btn ec-btn-ghost" style={{ padding: 4 }}><Copy size={13} /></button>
                        <button onClick={async () => { await api.del(`/api/magic-link/${l.link_id}`); load(); }} className="ec-btn ec-btn-ghost" style={{ padding: 4, color: 'var(--error)' }}><Trash2 size={13} /></button>
                      </td>
                    </tr>)}
                  </tbody></table>
                </div>
              )}
            </div>
          )}

          {tab === 'nudge' && isPro && (
            <div>
              <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Smart-Nudge <span className="ec-badge ec-badge-blue"><Crown size={10} /> Pro</span></h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>Send automated reminders via in-app notifications + email.</p>
              <div className="ec-card" style={{ padding: 18 }}>
                <div style={{ marginBottom: 14 }}>
                  <label className="ec-label">Nudge Type</label>
                  <select data-testid="nudge-type-select" className="ec-input" value={nudgeType} onChange={e => setNudgeType(e.target.value)}>
                    <option value="rsvp_reminder">RSVP Reminder (to pending guests with emails)</option>
                    <option value="vendor_contract">Vendor Contract Reminder (to pending vendors)</option>
                  </select>
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label className="ec-label">Custom Message (optional)</label>
                  <textarea data-testid="nudge-message-input" className="ec-input" rows={3} value={nudgeMsg} onChange={e => setNudgeMsg(e.target.value)} placeholder="Leave blank to use default reminder template..." style={{ resize: 'vertical' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {nudgeType === 'rsvp_reminder' ? `${guests.filter(g => g.rsvp_status === 'pending' && g.email).length} pending guests with email` : `${vendors.filter(v => v.status === 'pending' && v.contact_email).length} pending vendors with email`}
                  </p>
                  <button data-testid="send-nudge-btn" onClick={sendNudge} className="ec-btn ec-btn-primary" disabled={nudgeLoading}>
                    {nudgeLoading ? 'Sending...' : <><Send size={14} /> Send Nudge</>}
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Modals */}
      {modal && (
        <div className="ec-modal-overlay" onClick={() => setModal(null)}>
          <div className="ec-modal" onClick={e => e.stopPropagation()}>
            {modal === 'vendor' && <ModalForm title="Add Vendor" onSubmit={addVendor} onCancel={() => setModal(null)}>
              <FI l="Name" v={vf.name} s={v => setVf({...vf, name: v})} r tid="vendor-name-input" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <FS l="Category" v={vf.category} s={v => setVf({...vf, category: v})} opts={VENDOR_CATS} tid="vendor-category-select" />
                <FI l="Cost ($)" v={vf.cost} s={v => setVf({...vf, cost: parseFloat(v) || 0})} t="number" tid="vendor-cost-input" />
              </div>
              <FI l="Email" v={vf.contact_email} s={v => setVf({...vf, contact_email: v})} />
            </ModalForm>}
            {modal === 'budget' && <ModalForm title="Add Budget Item" onSubmit={addBudgetItem} onCancel={() => setModal(null)}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <FS l="Category" v={bf.category} s={v => setBf({...bf, category: v})} opts={BUDGET_CATS} tid="budget-category-select" />
                <FI l="Description" v={bf.description} s={v => setBf({...bf, description: v})} r tid="budget-description-input" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <FI l="Estimated ($)" v={bf.estimated_cost} s={v => setBf({...bf, estimated_cost: parseFloat(v) || 0})} t="number" tid="budget-estimated-input" />
                <FI l="Actual ($)" v={bf.actual_cost} s={v => setBf({...bf, actual_cost: parseFloat(v) || 0})} t="number" tid="budget-actual-input" />
              </div>
            </ModalForm>}
            {modal === 'guest' && <ModalForm title="Add Guest" onSubmit={addGuest} onCancel={() => setModal(null)}>
              <FI l="Name" v={gf.name} s={v => setGf({...gf, name: v})} r tid="guest-name-input" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <FI l="Email" v={gf.email} s={v => setGf({...gf, email: v})} tid="guest-email-input" />
                <FS l="RSVP" v={gf.rsvp_status} s={v => setGf({...gf, rsvp_status: v})} opts={RSVP_OPTIONS} tid="guest-rsvp-select" />
              </div>
              <FI l="Meal Preference" v={gf.meal_preference} s={v => setGf({...gf, meal_preference: v})} />
            </ModalForm>}
            {modal === 'task' && <ModalForm title="Add Task" onSubmit={addTask} onCancel={() => setModal(null)}>
              <FI l="Title" v={tf.title} s={v => setTf({...tf, title: v})} r tid="task-title-input" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <FI l="Due Date" v={tf.due_date} s={v => setTf({...tf, due_date: v})} t="date" tid="task-due-date-input" />
                <FS l="Priority" v={tf.priority} s={v => setTf({...tf, priority: v})} opts={PRIORITY_OPTIONS} tid="task-priority-select" />
              </div>
              <FI l="Assigned To" v={tf.assigned_to} s={v => setTf({...tf, assigned_to: v})} />
            </ModalForm>}
            {modal === 'seating' && <ModalForm title="Add Table" onSubmit={addTable} onCancel={() => setModal(null)}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <FI l="Table Name" v={sf.table_name} s={v => setSf({...sf, table_name: v})} r tid="table-name-input" />
                <FI l="Capacity" v={sf.capacity} s={v => setSf({...sf, capacity: parseInt(v) || 8})} t="number" tid="table-capacity-input" />
              </div>
              <FI l="Guests (comma-separated)" v="" s={v => setSf({...sf, guests: v.split(',').map(s => s.trim()).filter(Boolean)})} />
            </ModalForm>}
          </div>
        </div>
      )}
    </div>
  );
}

// Helper components
function CrudTab({ title, items, onAdd, onDelete, cols, renderRow, idKey }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700 }}>{title} ({items.length})</h2>
        <button data-testid={`add-${title.toLowerCase().replace(' ', '-')}-btn`} onClick={onAdd} className="ec-btn ec-btn-primary"><Plus size={14} /> Add</button>
      </div>
      {items.length > 0 && (
        <div className="ec-card" style={{ overflow: 'hidden' }}>
          <table className="ec-table"><thead><tr>{cols.map(c => <th key={c}>{c}</th>)}<th></th></tr></thead><tbody>
            {items.map(item => <tr key={item[idKey]}>{renderRow(item)}<td><button onClick={() => { onDelete(item[idKey]); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><Trash2 size={13} /></button></td></tr>)}
          </tbody></table>
        </div>
      )}
    </div>
  );
}

function ModalForm({ title, children, onSubmit, onCancel }) {
  return (<form onSubmit={onSubmit}><h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>{title}</h3><div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div><div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 18 }}><button type="button" onClick={onCancel} className="ec-btn ec-btn-secondary">Cancel</button><button type="submit" className="ec-btn ec-btn-primary">Add</button></div></form>);
}

function FI({ l, v, s, t = 'text', r, tid }) {
  return <div><label className="ec-label">{l}</label><input data-testid={tid} className="ec-input" type={t} value={v} onChange={e => s(e.target.value)} required={r} /></div>;
}

function FS({ l, v, s, opts, tid }) {
  return <div><label className="ec-label">{l}</label><select data-testid={tid} className="ec-input" value={v} onChange={e => s(e.target.value)}>{opts.map(o => <option key={o} value={o}>{typeof o === 'string' ? o.charAt(0).toUpperCase() + o.slice(1) : o}</option>)}</select></div>;
}
