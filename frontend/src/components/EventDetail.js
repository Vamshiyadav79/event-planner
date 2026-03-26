import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, useAuth } from '../App';
import { motion } from 'framer-motion';
import {
  ArrowLeft, LayoutDashboard, Users, DollarSign, CheckSquare,
  Armchair, Plus, Trash2, Edit3, Save, X, Clock, MapPin,
  UserCheck, UserX, UserMinus, ChevronDown
} from 'lucide-react';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
  { id: 'vendors', label: 'Vendors', icon: <Users size={16} /> },
  { id: 'budget', label: 'Budget', icon: <DollarSign size={16} /> },
  { id: 'guests', label: 'Guests & RSVP', icon: <Users size={16} /> },
  { id: 'timeline', label: 'Timeline', icon: <CheckSquare size={16} /> },
  { id: 'seating', label: 'Seating', icon: <Armchair size={16} /> },
];

const STATUS_OPTIONS = ['planning', 'in_progress', 'completed', 'cancelled'];
const PRIORITY_OPTIONS = ['low', 'medium', 'high', 'urgent'];
const RSVP_OPTIONS = ['pending', 'confirmed', 'declined', 'maybe'];
const VENDOR_CATEGORIES = ['Venue', 'Catering', 'Photography', 'Music/DJ', 'Florist', 'Decor', 'Transportation', 'Security', 'AV Equipment', 'Other'];
const BUDGET_CATEGORIES = ['Venue', 'Catering', 'Entertainment', 'Decor', 'Photography', 'Transportation', 'Marketing', 'Staffing', 'Miscellaneous'];

export default function EventDetail() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [vendors, setVendors] = useState([]);
  const [budget, setBudget] = useState([]);
  const [guests, setGuests] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [seating, setSeating] = useState([]);
  const [editEvent, setEditEvent] = useState(false);
  const [eventForm, setEventForm] = useState({});

  // Modal states
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showSeatingModal, setShowSeatingModal] = useState(false);

  // Form states
  const [vendorForm, setVendorForm] = useState({ name: '', category: 'Venue', contact_email: '', contact_phone: '', cost: 0, status: 'pending', notes: '' });
  const [budgetForm, setBudgetForm] = useState({ category: 'Venue', description: '', estimated_cost: 0, actual_cost: 0, paid: false, notes: '' });
  const [guestForm, setGuestForm] = useState({ name: '', email: '', phone: '', rsvp_status: 'pending', meal_preference: '', plus_one: false, table_number: null, notes: '' });
  const [taskForm, setTaskForm] = useState({ title: '', description: '', due_date: '', priority: 'medium', status: 'pending', assigned_to: '' });
  const [seatingForm, setSeatingForm] = useState({ table_name: '', capacity: 8, guests: [], notes: '' });

  const loadAll = useCallback(async () => {
    try {
      const [ev, v, b, g, t, s] = await Promise.all([
        api.get(`/api/events/${eventId}`),
        api.get(`/api/events/${eventId}/vendors`),
        api.get(`/api/events/${eventId}/budget`),
        api.get(`/api/events/${eventId}/guests`),
        api.get(`/api/events/${eventId}/tasks`),
        api.get(`/api/events/${eventId}/seating`),
      ]);
      setEvent(ev);
      setEventForm(ev);
      setVendors(v);
      setBudget(b);
      setGuests(g);
      setTasks(t);
      setSeating(s);
    } catch (err) {
      toast.error('Failed to load event');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [eventId, navigate]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const saveEvent = async () => {
    try {
      const updated = await api.put(`/api/events/${eventId}`, eventForm);
      setEvent(updated);
      setEditEvent(false);
      toast.success('Event updated');
    } catch (err) { toast.error(err.message); }
  };

  // CRUD helpers
  const addVendor = async (e) => { e.preventDefault(); await api.post(`/api/events/${eventId}/vendors`, vendorForm); setShowVendorModal(false); setVendorForm({ name: '', category: 'Venue', contact_email: '', contact_phone: '', cost: 0, status: 'pending', notes: '' }); loadAll(); toast.success('Vendor added'); };
  const deleteVendor = async (id) => { await api.del(`/api/events/${eventId}/vendors/${id}`); loadAll(); toast.success('Vendor removed'); };
  const addBudgetItem = async (e) => { e.preventDefault(); await api.post(`/api/events/${eventId}/budget`, budgetForm); setShowBudgetModal(false); setBudgetForm({ category: 'Venue', description: '', estimated_cost: 0, actual_cost: 0, paid: false, notes: '' }); loadAll(); toast.success('Budget item added'); };
  const deleteBudgetItem = async (id) => { await api.del(`/api/events/${eventId}/budget/${id}`); loadAll(); toast.success('Item removed'); };
  const addGuest = async (e) => { e.preventDefault(); await api.post(`/api/events/${eventId}/guests`, guestForm); setShowGuestModal(false); setGuestForm({ name: '', email: '', phone: '', rsvp_status: 'pending', meal_preference: '', plus_one: false, table_number: null, notes: '' }); loadAll(); toast.success('Guest added'); };
  const deleteGuest = async (id) => { await api.del(`/api/events/${eventId}/guests/${id}`); loadAll(); toast.success('Guest removed'); };
  const updateGuestRsvp = async (guest) => {
    const next = { pending: 'confirmed', confirmed: 'declined', declined: 'pending', maybe: 'confirmed' };
    await api.put(`/api/events/${eventId}/guests/${guest.guest_id}`, { ...guest, rsvp_status: next[guest.rsvp_status] || 'pending' });
    loadAll();
  };
  const addTask = async (e) => { e.preventDefault(); await api.post(`/api/events/${eventId}/tasks`, taskForm); setShowTaskModal(false); setTaskForm({ title: '', description: '', due_date: '', priority: 'medium', status: 'pending', assigned_to: '' }); loadAll(); toast.success('Task added'); };
  const deleteTask = async (id) => { await api.del(`/api/events/${eventId}/tasks/${id}`); loadAll(); toast.success('Task removed'); };
  const toggleTask = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    await api.put(`/api/events/${eventId}/tasks/${task.task_id}`, { ...task, status: newStatus });
    loadAll();
  };
  const addTable = async (e) => { e.preventDefault(); await api.post(`/api/events/${eventId}/seating`, seatingForm); setShowSeatingModal(false); setSeatingForm({ table_name: '', capacity: 8, guests: [], notes: '' }); loadAll(); toast.success('Table added'); };
  const deleteTable = async (id) => { await api.del(`/api/events/${eventId}/seating/${id}`); loadAll(); toast.success('Table removed'); };

  if (loading || !event) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#F9F8F6' }}><div className="loader" /></div>;
  }

  const totalEstimated = budget.reduce((s, b) => s + (b.estimated_cost || 0), 0);
  const totalActual = budget.reduce((s, b) => s + (b.actual_cost || 0), 0);
  const confirmedGuests = guests.filter(g => g.rsvp_status === 'confirmed').length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const seatedGuests = seating.reduce((s, t) => s + (t.guests?.length || 0), 0);

  return (
    <div style={{ minHeight: '100vh', background: '#F9F8F6' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #E5E1D8', padding: '16px 32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <button data-testid="back-to-dashboard" onClick={() => navigate('/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#6B6A68', fontFamily: 'Manrope', fontSize: 13, fontWeight: 500, marginBottom: 12 }}>
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 data-testid="event-title" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, fontWeight: 500 }}>{event.title}</h1>
              <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 13, color: '#6B6A68', alignItems: 'center' }}>
                <span className={`badge badge-${event.status}`}>{event.status?.replace('_', ' ')}</span>
                {event.date && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={13} /> {new Date(event.date).toLocaleDateString()}</span>}
                {event.location && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={13} /> {event.location}</span>}
              </div>
            </div>
            <button data-testid="edit-event-btn" onClick={() => setEditEvent(!editEvent)} style={{ background: editEvent ? '#B84B4B' : '#F3F0EA', color: editEvent ? 'white' : '#1A1A1A', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope', display: 'flex', alignItems: 'center', gap: 6 }}>
              {editEvent ? <><X size={15} /> Cancel</> : <><Edit3 size={15} /> Edit Event</>}
            </button>
          </div>

          {/* Edit Form */}
          {editEvent && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginTop: 20, padding: 24, background: '#F9F8F6', borderRadius: 16, border: '1px solid #E5E1D8' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                <div><label className="form-label">Title</label><input className="form-input" value={eventForm.title || ''} onChange={e => setEventForm({...eventForm, title: e.target.value})} /></div>
                <div><label className="form-label">Status</label><select className="form-input" value={eventForm.status || 'planning'} onChange={e => setEventForm({...eventForm, status: e.target.value})}>{STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select></div>
                <div><label className="form-label">Date</label><input className="form-input" type="date" value={eventForm.date || ''} onChange={e => setEventForm({...eventForm, date: e.target.value})} /></div>
                <div><label className="form-label">Location</label><input className="form-input" value={eventForm.location || ''} onChange={e => setEventForm({...eventForm, location: e.target.value})} /></div>
                <div><label className="form-label">Budget</label><input className="form-input" type="number" value={eventForm.budget_total || 0} onChange={e => setEventForm({...eventForm, budget_total: parseFloat(e.target.value) || 0})} /></div>
                <div><label className="form-label">Est. Guests</label><input className="form-input" type="number" value={eventForm.guest_count_estimate || 0} onChange={e => setEventForm({...eventForm, guest_count_estimate: parseInt(e.target.value) || 0})} /></div>
              </div>
              <div style={{ marginTop: 16 }}><label className="form-label">Description</label><textarea className="form-input" rows={2} value={eventForm.description || ''} onChange={e => setEventForm({...eventForm, description: e.target.value})} /></div>
              <button data-testid="save-event-btn" onClick={saveEvent} style={{ marginTop: 16, background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '10px 24px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Save size={15} /> Save Changes
              </button>
            </motion.div>
          )}

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 6, marginTop: 20, overflowX: 'auto' }}>
            {TABS.map(t => (
              <button key={t.id} data-testid={`tab-${t.id}`} className={`tab-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 24px 80px' }}>
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          
          {/* Overview Tab */}
          {tab === 'overview' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
                {[
                  { label: 'Vendors', value: vendors.length, sub: `${vendors.filter(v => v.status === 'confirmed').length} confirmed` },
                  { label: 'Budget', value: `$${totalActual.toLocaleString()}`, sub: `of $${(event.budget_total || totalEstimated).toLocaleString()}` },
                  { label: 'Guests', value: guests.length, sub: `${confirmedGuests} confirmed` },
                  { label: 'Tasks', value: `${completedTasks}/${tasks.length}`, sub: 'completed' },
                  { label: 'Tables', value: seating.length, sub: `${seatedGuests} seated` },
                ].map((s, i) => (
                  <div key={i} style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #E5E1D8' }}>
                    <p style={{ fontSize: 12, color: '#6B6A68', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{s.label}</p>
                    <p style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Cormorant Garamond, serif' }}>{s.value}</p>
                    <p style={{ fontSize: 12, color: '#6B6A68' }}>{s.sub}</p>
                  </div>
                ))}
              </div>
              {/* Budget Progress */}
              {(event.budget_total > 0 || totalEstimated > 0) && (
                <div style={{ background: 'white', borderRadius: 16, padding: 24, border: '1px solid #E5E1D8', marginBottom: 24 }}>
                  <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, marginBottom: 16 }}>Budget Progress</h3>
                  <div className="progress-bar" style={{ marginBottom: 8 }}>
                    <div className="progress-fill" style={{ width: `${Math.min(100, (totalActual / (event.budget_total || totalEstimated || 1)) * 100)}%`, background: totalActual > (event.budget_total || totalEstimated) ? '#B84B4B' : '#1B3C35' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#6B6A68' }}>
                    <span>Spent: ${totalActual.toLocaleString()}</span>
                    <span>Budget: ${(event.budget_total || totalEstimated).toLocaleString()}</span>
                  </div>
                </div>
              )}
              {/* Task Progress */}
              {tasks.length > 0 && (
                <div style={{ background: 'white', borderRadius: 16, padding: 24, border: '1px solid #E5E1D8' }}>
                  <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, marginBottom: 16 }}>Task Progress</h3>
                  <div className="progress-bar" style={{ marginBottom: 8 }}>
                    <div className="progress-fill" style={{ width: `${(completedTasks / tasks.length) * 100}%`, background: '#3A6351' }} />
                  </div>
                  <p style={{ fontSize: 13, color: '#6B6A68' }}>{completedTasks} of {tasks.length} tasks completed</p>
                </div>
              )}
            </div>
          )}

          {/* Vendors Tab */}
          {tab === 'vendors' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24 }}>Vendors ({vendors.length})</h2>
                <button data-testid="add-vendor-btn" onClick={() => setShowVendorModal(true)} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope', display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> Add Vendor</button>
              </div>
              {vendors.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 60, color: '#6B6A68', background: 'white', borderRadius: 16, border: '1px solid #E5E1D8' }}>
                  <p>No vendors added yet. Start by adding your first vendor.</p>
                </div>
              ) : (
                <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E5E1D8', overflow: 'hidden' }}>
                  <table className="data-table">
                    <thead><tr><th>Vendor</th><th>Category</th><th>Contact</th><th>Cost</th><th>Status</th><th></th></tr></thead>
                    <tbody>
                      {vendors.map(v => (
                        <tr key={v.vendor_id}>
                          <td style={{ fontWeight: 600 }}>{v.name}</td>
                          <td>{v.category}</td>
                          <td style={{ fontSize: 13 }}>{v.contact_email || v.contact_phone || '-'}</td>
                          <td style={{ fontWeight: 600 }}>${(v.cost || 0).toLocaleString()}</td>
                          <td><span className={`badge badge-${v.status}`}>{v.status}</span></td>
                          <td><button data-testid={`delete-vendor-${v.vendor_id}`} onClick={() => deleteVendor(v.vendor_id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#B84B4B' }}><Trash2 size={15} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', fontSize: 14, fontWeight: 600 }}>
                Total Vendor Costs: <span style={{ color: '#1B3C35', marginLeft: 8 }}>${vendors.reduce((s, v) => s + (v.cost || 0), 0).toLocaleString()}</span>
              </div>
            </div>
          )}

          {/* Budget Tab */}
          {tab === 'budget' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24 }}>Budget Tracker</h2>
                <button data-testid="add-budget-btn" onClick={() => setShowBudgetModal(true)} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope', display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> Add Item</button>
              </div>
              {/* Summary cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
                <div style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #E5E1D8' }}>
                  <p style={{ fontSize: 12, color: '#6B6A68', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Estimated</p>
                  <p style={{ fontSize: 24, fontWeight: 700, fontFamily: 'Cormorant Garamond, serif' }}>${totalEstimated.toLocaleString()}</p>
                </div>
                <div style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #E5E1D8' }}>
                  <p style={{ fontSize: 12, color: '#6B6A68', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Actual Spent</p>
                  <p style={{ fontSize: 24, fontWeight: 700, fontFamily: 'Cormorant Garamond, serif', color: totalActual > totalEstimated ? '#B84B4B' : '#1A1A1A' }}>${totalActual.toLocaleString()}</p>
                </div>
                <div style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #E5E1D8' }}>
                  <p style={{ fontSize: 12, color: '#6B6A68', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Remaining</p>
                  <p style={{ fontSize: 24, fontWeight: 700, fontFamily: 'Cormorant Garamond, serif', color: (totalEstimated - totalActual) < 0 ? '#B84B4B' : '#3A6351' }}>${(totalEstimated - totalActual).toLocaleString()}</p>
                </div>
              </div>
              {budget.length > 0 && (
                <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E5E1D8', overflow: 'hidden' }}>
                  <table className="data-table">
                    <thead><tr><th>Category</th><th>Description</th><th>Estimated</th><th>Actual</th><th>Paid</th><th></th></tr></thead>
                    <tbody>
                      {budget.map(b => (
                        <tr key={b.item_id}>
                          <td><span style={{ fontWeight: 600 }}>{b.category}</span></td>
                          <td>{b.description}</td>
                          <td>${(b.estimated_cost || 0).toLocaleString()}</td>
                          <td style={{ fontWeight: 600 }}>${(b.actual_cost || 0).toLocaleString()}</td>
                          <td><span className={`badge ${b.paid ? 'badge-completed' : 'badge-pending'}`}>{b.paid ? 'Paid' : 'Unpaid'}</span></td>
                          <td><button data-testid={`delete-budget-${b.item_id}`} onClick={() => deleteBudgetItem(b.item_id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#B84B4B' }}><Trash2 size={15} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Guests Tab */}
          {tab === 'guests' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24 }}>Guest List ({guests.length})</h2>
                <button data-testid="add-guest-btn" onClick={() => setShowGuestModal(true)} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope', display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> Add Guest</button>
              </div>
              {/* RSVP Summary */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                {[
                  { label: 'Confirmed', count: guests.filter(g => g.rsvp_status === 'confirmed').length, icon: <UserCheck size={18} />, color: '#3A6351' },
                  { label: 'Pending', count: guests.filter(g => g.rsvp_status === 'pending').length, icon: <Clock size={18} />, color: '#E2A03F' },
                  { label: 'Declined', count: guests.filter(g => g.rsvp_status === 'declined').length, icon: <UserX size={18} />, color: '#B84B4B' },
                  { label: 'Plus Ones', count: guests.filter(g => g.plus_one).length, icon: <Users size={18} />, color: '#1B3C35' },
                ].map((s, i) => (
                  <div key={i} style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #E5E1D8' }}>
                    <div style={{ color: s.color, marginBottom: 8 }}>{s.icon}</div>
                    <p style={{ fontSize: 24, fontWeight: 700, fontFamily: 'Cormorant Garamond, serif' }}>{s.count}</p>
                    <p style={{ fontSize: 12, color: '#6B6A68', fontWeight: 600 }}>{s.label}</p>
                  </div>
                ))}
              </div>
              {guests.length > 0 && (
                <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E5E1D8', overflow: 'hidden' }}>
                  <table className="data-table">
                    <thead><tr><th>Name</th><th>Email</th><th>RSVP</th><th>Meal</th><th>Plus One</th><th>Table</th><th></th></tr></thead>
                    <tbody>
                      {guests.map(g => (
                        <tr key={g.guest_id}>
                          <td style={{ fontWeight: 600 }}>{g.name}</td>
                          <td style={{ fontSize: 13 }}>{g.email || '-'}</td>
                          <td>
                            <button data-testid={`rsvp-toggle-${g.guest_id}`} onClick={() => updateGuestRsvp(g)} className={`badge badge-${g.rsvp_status}`} style={{ border: 'none', cursor: 'pointer' }}>
                              {g.rsvp_status}
                            </button>
                          </td>
                          <td style={{ fontSize: 13 }}>{g.meal_preference || '-'}</td>
                          <td>{g.plus_one ? 'Yes' : 'No'}</td>
                          <td>{g.table_number || '-'}</td>
                          <td><button data-testid={`delete-guest-${g.guest_id}`} onClick={() => deleteGuest(g.guest_id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#B84B4B' }}><Trash2 size={15} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Timeline Tab */}
          {tab === 'timeline' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24 }}>Timeline & Checklist</h2>
                <button data-testid="add-task-btn" onClick={() => setShowTaskModal(true)} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope', display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> Add Task</button>
              </div>
              {/* Progress */}
              {tasks.length > 0 && (
                <div style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #E5E1D8', marginBottom: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13, fontWeight: 600 }}>
                    <span>{completedTasks} of {tasks.length} completed</span>
                    <span>{Math.round((completedTasks / tasks.length) * 100)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${(completedTasks / tasks.length) * 100}%`, background: '#3A6351' }} />
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {tasks.sort((a, b) => {
                  const pOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
                  return (pOrder[a.priority] || 2) - (pOrder[b.priority] || 2);
                }).map(t => (
                  <div key={t.task_id} style={{ background: 'white', borderRadius: 14, padding: '16px 20px', border: '1px solid #E5E1D8', display: 'flex', alignItems: 'center', gap: 16, opacity: t.status === 'completed' ? 0.6 : 1 }}>
                    <button data-testid={`toggle-task-${t.task_id}`} onClick={() => toggleTask(t)} style={{ width: 24, height: 24, borderRadius: 6, border: `2px solid ${t.status === 'completed' ? '#3A6351' : '#E5E1D8'}`, background: t.status === 'completed' ? '#3A6351' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
                      {t.status === 'completed' && <CheckSquare size={14} />}
                    </button>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: 14, textDecoration: t.status === 'completed' ? 'line-through' : 'none' }}>{t.title}</p>
                      {t.description && <p style={{ fontSize: 12, color: '#6B6A68', marginTop: 2 }}>{t.description}</p>}
                      <div style={{ display: 'flex', gap: 12, marginTop: 6, fontSize: 12, color: '#6B6A68' }}>
                        {t.due_date && <span><Clock size={11} /> {new Date(t.due_date).toLocaleDateString()}</span>}
                        {t.assigned_to && <span>Assigned: {t.assigned_to}</span>}
                      </div>
                    </div>
                    <span className={`badge`} style={{
                      background: t.priority === 'urgent' ? '#FFEBEE' : t.priority === 'high' ? '#FFF3E0' : t.priority === 'low' ? '#F3F0EA' : '#EBF0EE',
                      color: t.priority === 'urgent' ? '#B84B4B' : t.priority === 'high' ? '#E2A03F' : t.priority === 'low' ? '#6B6A68' : '#1B3C35'
                    }}>{t.priority}</span>
                    <button data-testid={`delete-task-${t.task_id}`} onClick={() => deleteTask(t.task_id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#B84B4B' }}><Trash2 size={15} /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Seating Tab */}
          {tab === 'seating' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24 }}>Seating Arrangements</h2>
                <button data-testid="add-table-btn" onClick={() => setShowSeatingModal(true)} style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope', display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> Add Table</button>
              </div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 24, fontSize: 14, color: '#6B6A68' }}>
                <span>{seating.length} tables</span> · <span>{seatedGuests} guests seated</span> · <span>{guests.length - seatedGuests} unseated</span>
              </div>
              {seating.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 60, color: '#6B6A68', background: 'white', borderRadius: 16, border: '1px solid #E5E1D8' }}>
                  <Armchair size={40} color="#E5E1D8" style={{ margin: '0 auto 12px' }} />
                  <p>No tables created yet. Add your first table to start arranging seats.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
                  {seating.map(table => (
                    <div key={table.table_id} style={{ background: 'white', borderRadius: 20, padding: 24, border: '1px solid #E5E1D8', textAlign: 'center', transition: 'all 0.3s' }} className="card-hover">
                      <div className="seating-table" style={{ margin: '0 auto 16px' }}>
                        <div>
                          <p style={{ fontWeight: 700, fontSize: 16, color: '#1B3C35' }}>{table.table_name}</p>
                          <p style={{ fontSize: 11, color: '#6B6A68' }}>{table.guests?.length || 0}/{table.capacity}</p>
                        </div>
                      </div>
                      {table.guests?.length > 0 && (
                        <div style={{ marginTop: 8 }}>
                          {table.guests.map((gName, i) => (
                            <span key={i} style={{ display: 'inline-block', background: '#F3F0EA', borderRadius: 999, padding: '4px 12px', fontSize: 12, margin: 2, fontWeight: 500 }}>{gName}</span>
                          ))}
                        </div>
                      )}
                      {table.notes && <p style={{ fontSize: 12, color: '#6B6A68', marginTop: 8 }}>{table.notes}</p>}
                      <button data-testid={`delete-table-${table.table_id}`} onClick={() => deleteTable(table.table_id)} style={{ marginTop: 12, background: 'none', border: '1px solid #FFEBEE', borderRadius: 8, padding: '4px 12px', cursor: 'pointer', color: '#B84B4B', fontSize: 12, fontFamily: 'Manrope' }}>Remove</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Modals */}
      {showVendorModal && (
        <div className="modal-backdrop" onClick={() => setShowVendorModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, marginBottom: 20 }}>Add Vendor</h3>
            <form onSubmit={addVendor}>
              <div style={{ marginBottom: 14 }}><label className="form-label">Vendor Name *</label><input data-testid="vendor-name-input" className="form-input" value={vendorForm.name} onChange={e => setVendorForm({...vendorForm, name: e.target.value})} required /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div><label className="form-label">Category</label><select data-testid="vendor-category-select" className="form-input" value={vendorForm.category} onChange={e => setVendorForm({...vendorForm, category: e.target.value})}>{VENDOR_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                <div><label className="form-label">Cost ($)</label><input data-testid="vendor-cost-input" className="form-input" type="number" value={vendorForm.cost} onChange={e => setVendorForm({...vendorForm, cost: parseFloat(e.target.value) || 0})} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div><label className="form-label">Email</label><input className="form-input" value={vendorForm.contact_email} onChange={e => setVendorForm({...vendorForm, contact_email: e.target.value})} /></div>
                <div><label className="form-label">Phone</label><input className="form-input" value={vendorForm.contact_phone} onChange={e => setVendorForm({...vendorForm, contact_phone: e.target.value})} /></div>
              </div>
              <div style={{ marginBottom: 14 }}><label className="form-label">Notes</label><textarea className="form-input" rows={2} value={vendorForm.notes} onChange={e => setVendorForm({...vendorForm, notes: e.target.value})} /></div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowVendorModal(false)} style={{ background: '#F3F0EA', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope' }}>Cancel</button>
                <button data-testid="submit-vendor-btn" type="submit" style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope' }}>Add Vendor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showBudgetModal && (
        <div className="modal-backdrop" onClick={() => setShowBudgetModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, marginBottom: 20 }}>Add Budget Item</h3>
            <form onSubmit={addBudgetItem}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div><label className="form-label">Category</label><select data-testid="budget-category-select" className="form-input" value={budgetForm.category} onChange={e => setBudgetForm({...budgetForm, category: e.target.value})}>{BUDGET_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                <div><label className="form-label">Description</label><input data-testid="budget-description-input" className="form-input" value={budgetForm.description} onChange={e => setBudgetForm({...budgetForm, description: e.target.value})} required /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div><label className="form-label">Estimated Cost ($)</label><input data-testid="budget-estimated-input" className="form-input" type="number" value={budgetForm.estimated_cost} onChange={e => setBudgetForm({...budgetForm, estimated_cost: parseFloat(e.target.value) || 0})} /></div>
                <div><label className="form-label">Actual Cost ($)</label><input data-testid="budget-actual-input" className="form-input" type="number" value={budgetForm.actual_cost} onChange={e => setBudgetForm({...budgetForm, actual_cost: parseFloat(e.target.value) || 0})} /></div>
              </div>
              <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={budgetForm.paid} onChange={e => setBudgetForm({...budgetForm, paid: e.target.checked})} />
                <label className="form-label" style={{ marginBottom: 0 }}>Mark as Paid</label>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowBudgetModal(false)} style={{ background: '#F3F0EA', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope' }}>Cancel</button>
                <button data-testid="submit-budget-btn" type="submit" style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope' }}>Add Item</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showGuestModal && (
        <div className="modal-backdrop" onClick={() => setShowGuestModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, marginBottom: 20 }}>Add Guest</h3>
            <form onSubmit={addGuest}>
              <div style={{ marginBottom: 14 }}><label className="form-label">Guest Name *</label><input data-testid="guest-name-input" className="form-input" value={guestForm.name} onChange={e => setGuestForm({...guestForm, name: e.target.value})} required /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div><label className="form-label">Email</label><input data-testid="guest-email-input" className="form-input" type="email" value={guestForm.email} onChange={e => setGuestForm({...guestForm, email: e.target.value})} /></div>
                <div><label className="form-label">Phone</label><input className="form-input" value={guestForm.phone} onChange={e => setGuestForm({...guestForm, phone: e.target.value})} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div><label className="form-label">RSVP Status</label><select data-testid="guest-rsvp-select" className="form-input" value={guestForm.rsvp_status} onChange={e => setGuestForm({...guestForm, rsvp_status: e.target.value})}>{RSVP_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                <div><label className="form-label">Meal Preference</label><input className="form-input" value={guestForm.meal_preference} onChange={e => setGuestForm({...guestForm, meal_preference: e.target.value})} placeholder="Vegetarian, Vegan..." /></div>
              </div>
              <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={guestForm.plus_one} onChange={e => setGuestForm({...guestForm, plus_one: e.target.checked})} />
                <label className="form-label" style={{ marginBottom: 0 }}>Has Plus One</label>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowGuestModal(false)} style={{ background: '#F3F0EA', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope' }}>Cancel</button>
                <button data-testid="submit-guest-btn" type="submit" style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope' }}>Add Guest</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTaskModal && (
        <div className="modal-backdrop" onClick={() => setShowTaskModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, marginBottom: 20 }}>Add Task</h3>
            <form onSubmit={addTask}>
              <div style={{ marginBottom: 14 }}><label className="form-label">Task Title *</label><input data-testid="task-title-input" className="form-input" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} required /></div>
              <div style={{ marginBottom: 14 }}><label className="form-label">Description</label><textarea className="form-input" rows={2} value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div><label className="form-label">Due Date</label><input data-testid="task-due-date-input" className="form-input" type="date" value={taskForm.due_date} onChange={e => setTaskForm({...taskForm, due_date: e.target.value})} /></div>
                <div><label className="form-label">Priority</label><select data-testid="task-priority-select" className="form-input" value={taskForm.priority} onChange={e => setTaskForm({...taskForm, priority: e.target.value})}>{PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}</select></div>
              </div>
              <div style={{ marginBottom: 14 }}><label className="form-label">Assigned To</label><input className="form-input" value={taskForm.assigned_to} onChange={e => setTaskForm({...taskForm, assigned_to: e.target.value})} placeholder="Team member name" /></div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowTaskModal(false)} style={{ background: '#F3F0EA', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope' }}>Cancel</button>
                <button data-testid="submit-task-btn" type="submit" style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope' }}>Add Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSeatingModal && (
        <div className="modal-backdrop" onClick={() => setShowSeatingModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, marginBottom: 20 }}>Add Table</h3>
            <form onSubmit={addTable}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div><label className="form-label">Table Name *</label><input data-testid="table-name-input" className="form-input" value={seatingForm.table_name} onChange={e => setSeatingForm({...seatingForm, table_name: e.target.value})} placeholder="Table 1" required /></div>
                <div><label className="form-label">Capacity</label><input data-testid="table-capacity-input" className="form-input" type="number" value={seatingForm.capacity} onChange={e => setSeatingForm({...seatingForm, capacity: parseInt(e.target.value) || 8})} /></div>
              </div>
              <div style={{ marginBottom: 14 }}>
                <label className="form-label">Assign Guests (comma-separated names)</label>
                <input className="form-input" placeholder="John Doe, Jane Smith" onChange={e => setSeatingForm({...seatingForm, guests: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})} />
              </div>
              <div style={{ marginBottom: 14 }}><label className="form-label">Notes</label><textarea className="form-input" rows={2} value={seatingForm.notes} onChange={e => setSeatingForm({...seatingForm, notes: e.target.value})} /></div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowSeatingModal(false)} style={{ background: '#F3F0EA', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope' }}>Cancel</button>
                <button data-testid="submit-table-btn" type="submit" style={{ background: '#1B3C35', color: 'white', border: 'none', borderRadius: 12, padding: '8px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Manrope' }}>Add Table</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
