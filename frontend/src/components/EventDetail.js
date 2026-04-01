import React, { useState, useEffect, useCallback, useRef } from 'react';
import ReactDOM from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { api, useAuth } from '../App';
import { useCurrency, CURRENCIES } from './CurrencyContext';
import { motion, AnimatePresence } from 'framer-motion';
import PortalTab from './PortalTab';
import NudgeTab from './NudgeTab';
import {
  ArrowLeft, LayoutDashboard, Users, DollarSign, CheckSquare,
  Armchair, Plus, Trash2, Edit3, Save, X, Clock, MapPin,
  Link2, Send, Bell, Copy, Crown, Search, ChevronDown, ChevronUp,
  UserPlus, CreditCard, Banknote, Wallet, CircleDollarSign,
  UtensilsCrossed, Music, Camera, Flower2, Truck, Shield, Monitor, Package,
  Circle, RectangleHorizontal, Hash, Mail, Phone, MessageCircle, ChevronRight, AlertCircle,
  Timer, CalendarDays, Zap, TrendingUp, Target, Activity, ArrowRight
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
const RSVP_COLORS = { pending: 'ec-badge-yellow', confirmed: 'ec-badge-green', declined: 'ec-badge-red', maybe: 'ec-badge-blue' };
const MEAL_OPTIONS = ['Beef', 'Chicken', 'Fish', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Halal', 'Kosher', 'Kids Meal'];
const VENDOR_CATS = ['Venue', 'Catering', 'Photography', 'Music/DJ', 'Florist', 'Decor', 'Transportation', 'Security', 'AV Equipment', 'Other'];
const VENDOR_STATUSES = ['inquiry', 'negotiating', 'contract_sent', 'booked', 'completed'];
const VENDOR_STATUS_COLORS = {
  inquiry: 'ec-badge-gray', negotiating: 'ec-badge-yellow', contract_sent: 'ec-badge-blue',
  booked: 'ec-badge-green', completed: 'ec-badge-green',
};
const VENDOR_STATUS_LABELS = {
  inquiry: 'Inquiry', negotiating: 'Negotiating', contract_sent: 'Contract Sent',
  booked: 'Booked', completed: 'Completed',
};
const BUDGET_CATS = ['Venue', 'Catering', 'Entertainment', 'Decor', 'Photography', 'Transportation', 'Marketing', 'Staffing', 'Miscellaneous'];
const BUDGET_ICONS = {
  Venue: <MapPin size={14} />, Catering: <UtensilsCrossed size={14} />, Entertainment: <Music size={14} />,
  Decor: <Flower2 size={14} />, Photography: <Camera size={14} />, Transportation: <Truck size={14} />,
  Marketing: <CircleDollarSign size={14} />, Staffing: <Users size={14} />, Miscellaneous: <Package size={14} />,
};
const PAYMENT_METHODS = ['', 'Credit Card', 'Bank Transfer', 'Cash', 'Check', 'PayPal', 'Venmo', 'Other'];
const COUNTRY_CODES = [
  { dial: '+1', code: 'US' }, { dial: '+1', code: 'CA' }, { dial: '+44', code: 'GB' },
  { dial: '+91', code: 'IN' }, { dial: '+971', code: 'AE' }, { dial: '+966', code: 'SA' },
  { dial: '+974', code: 'QA' }, { dial: '+973', code: 'BH' }, { dial: '+968', code: 'OM' },
  { dial: '+965', code: 'KW' }, { dial: '+61', code: 'AU' }, { dial: '+64', code: 'NZ' },
  { dial: '+33', code: 'FR' }, { dial: '+49', code: 'DE' }, { dial: '+39', code: 'IT' },
  { dial: '+34', code: 'ES' }, { dial: '+351', code: 'PT' }, { dial: '+31', code: 'NL' },
  { dial: '+32', code: 'BE' }, { dial: '+41', code: 'CH' }, { dial: '+43', code: 'AT' },
  { dial: '+46', code: 'SE' }, { dial: '+47', code: 'NO' }, { dial: '+45', code: 'DK' },
  { dial: '+358', code: 'FI' }, { dial: '+48', code: 'PL' }, { dial: '+420', code: 'CZ' },
  { dial: '+353', code: 'IE' }, { dial: '+30', code: 'GR' }, { dial: '+90', code: 'TR' },
  { dial: '+7', code: 'RU' }, { dial: '+380', code: 'UA' }, { dial: '+40', code: 'RO' },
  { dial: '+36', code: 'HU' }, { dial: '+86', code: 'CN' }, { dial: '+81', code: 'JP' },
  { dial: '+82', code: 'KR' }, { dial: '+65', code: 'SG' }, { dial: '+60', code: 'MY' },
  { dial: '+66', code: 'TH' }, { dial: '+63', code: 'PH' }, { dial: '+62', code: 'ID' },
  { dial: '+84', code: 'VN' }, { dial: '+852', code: 'HK' }, { dial: '+886', code: 'TW' },
  { dial: '+880', code: 'BD' }, { dial: '+92', code: 'PK' }, { dial: '+94', code: 'LK' },
  { dial: '+977', code: 'NP' }, { dial: '+55', code: 'BR' }, { dial: '+52', code: 'MX' },
  { dial: '+54', code: 'AR' }, { dial: '+57', code: 'CO' }, { dial: '+56', code: 'CL' },
  { dial: '+51', code: 'PE' }, { dial: '+593', code: 'EC' }, { dial: '+27', code: 'ZA' },
  { dial: '+234', code: 'NG' }, { dial: '+254', code: 'KE' }, { dial: '+233', code: 'GH' },
  { dial: '+20', code: 'EG' }, { dial: '+212', code: 'MA' }, { dial: '+216', code: 'TN' },
  { dial: '+255', code: 'TZ' }, { dial: '+256', code: 'UG' }, { dial: '+251', code: 'ET' },
  { dial: '+972', code: 'IL' }, { dial: '+962', code: 'JO' }, { dial: '+961', code: 'LB' },
];
const PRIORITY_OPTIONS = ['low', 'medium', 'high', 'urgent'];
const TABLE_SHAPES = ['round', 'rectangle', 'square', 'oval'];

export default function EventDetail() {
  const { eventId } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const { fmt: globalFmt, getSymbol, currency } = useCurrency();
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
  const [vf, setVf] = useState({ name: '', category: 'Venue', contact_email: '', contact_phone: '', cost: '', status: 'inquiry', notes: '' });
  const [bf, setBf] = useState({ category: 'Venue', description: '', estimated_cost: 0, actual_cost: 0, amount_paid: 0, payment_method: '', notes: '' });
  const [gf, setGf] = useState({ name: '', email: '', phone: '', rsvp_status: 'pending', meal_preference: '', dependents: [], notes: '' });
  const [tf, setTf] = useState({ title: '', description: '', due_date: '', priority: 'medium', status: 'pending', assigned_to: '', ai_reminder: false });
  const [sf, setSf] = useState({ table_name: '', capacity: 8, shape: 'round', quantity: 1, guests: [], notes: '' });
  const loadSavedVendors = async () => {
    try { const sv = await api.get('/api/vendors/saved'); setSavedVendors(sv); } catch {}
  };
  // Inline editing states
  const [editingGuest, setEditingGuest] = useState(null);
  const [editingBudget, setEditingBudget] = useState(null);
  const [editingTable, setEditingTable] = useState(null);
  const [editingVendor, setEditingVendor] = useState(null);
  const [expandedGuest, setExpandedGuest] = useState(null);
  const [seatAssignSearch, setSeatAssignSearch] = useState('');
  const [assigningTable, setAssigningTable] = useState(null);
  const [savedVendors, setSavedVendors] = useState([]);

  const tier = user?.tier === 'professional_trial' ? 'professional' : (user?.tier || 'starter');
  const isPro = tier === 'professional';

  // Per-event currency formatter
  const fmt = useCallback((amount) => globalFmt(amount, event?.event_currency), [globalFmt, event?.event_currency]);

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

  const saveEvent = async () => {
    try { const u = await api.put(`/api/events/${eventId}`, ef); setEvent(u); setEditEvent(false); toast.success('Updated'); }
    catch (e) { toast.error(e.message); }
  };

  // CRUD handlers
  const addVendor = async (data) => {
    try {
      await api.post(`/api/events/${eventId}/vendors`, data);
      if (data.cost > 0) {
        await api.post(`/api/events/${eventId}/budget`, {
          category: data.category, description: `Vendor: ${data.name}`,
          estimated_cost: data.cost, actual_cost: data.cost, amount_paid: 0, payment_method: '', notes: `Auto-synced from vendor ${data.name}`
        });
      }
      setModal(null);
      setVf({ name: '', category: 'Venue', contact_email: '', contact_phone: '', cost: '', status: 'inquiry', notes: '' });
      load();
      toast.success('Vendor added');
    } catch (err) { toast.error(err.message); }
  };

  // Inline patch for vendors (+ budget sync on cost change)
  const patchVendor = async (vendorId, updates) => {
    try {
      const result = await api.patch(`/api/events/${eventId}/vendors/${vendorId}`, updates);
      // Budget sync: if cost changed, find matching budget item and update
      if (updates.cost !== undefined) {
        const vendorName = result.name;
        const matchingBudget = budget.find(b => b.description === `Vendor: ${vendorName}`);
        if (matchingBudget) {
          await api.patch(`/api/events/${eventId}/budget/${matchingBudget.item_id}`, {
            estimated_cost: updates.cost, actual_cost: updates.cost
          });
        } else if (updates.cost > 0) {
          await api.post(`/api/events/${eventId}/budget`, {
            category: result.category, description: `Vendor: ${vendorName}`,
            estimated_cost: updates.cost, actual_cost: updates.cost, amount_paid: 0, payment_method: '', notes: `Auto-synced from vendor ${vendorName}`
          });
        }
      }
      load();
    } catch (e) { toast.error(e.message); }
  };
  const addBudgetItem = async (data) => { await api.post(`/api/events/${eventId}/budget`, data); setModal(null); setBf({ category: 'Venue', description: '', estimated_cost: 0, actual_cost: 0, amount_paid: 0, payment_method: '', notes: '' }); load(); toast.success('Budget item added'); };
  const addGuest = async (data) => { await api.post(`/api/events/${eventId}/guests`, { ...data, plus_one: data.dependents.length > 0 }); setModal(null); setGf({ name: '', email: '', phone: '', rsvp_status: 'pending', meal_preference: '', dependents: [], notes: '' }); load(); toast.success('Guest added'); };
  const addTask = async (data) => { await api.post(`/api/events/${eventId}/tasks`, data); setModal(null); setTf({ title: '', description: '', due_date: '', priority: 'medium', status: 'pending', assigned_to: '', ai_reminder: false }); load(); toast.success('Task added'); };
  const addTable = async (data) => {
    const qty = Math.max(1, Math.min(data.quantity || 1, 50));
    try {
      const promises = [];
      for (let i = 0; i < qty; i++) {
        const name = qty > 1 ? `${data.table_name} ${i + 1}` : data.table_name;
        promises.push(api.post(`/api/events/${eventId}/seating`, { table_name: name, capacity: data.capacity, shape: data.shape, guests: [], notes: '' }));
      }
      const results = await Promise.all(promises);
      setSeating(prev => [...prev, ...results]);
      setModal(null);
      setSf({ table_name: '', capacity: 8, shape: 'round', quantity: 1, guests: [], notes: '' });
      toast.success(qty > 1 ? `${qty} tables added` : 'Table added');
    } catch (err) { toast.error(err.message); }
  };

  const toggleTask = async task => {
    await api.put(`/api/events/${eventId}/tasks/${task.task_id}`, { ...task, status: task.status === 'completed' ? 'pending' : 'completed' });
    load();
  };

  // Inline patch for tasks
  const patchTask = async (taskId, updates) => {
    try {
      await api.patch(`/api/events/${eventId}/tasks/${taskId}`, updates);
      load();
    } catch (e) { toast.error(e.message); }
  };

  // Inline patch for guests
  const patchGuest = async (guestId, updates) => {
    try {
      await api.patch(`/api/events/${eventId}/guests/${guestId}`, updates);
      load();
    } catch (e) { toast.error(e.message); }
  };

  // Inline patch for budget
  const patchBudget = async (itemId, updates) => {
    try {
      await api.patch(`/api/events/${eventId}/budget/${itemId}`, updates);
      load();
    } catch (e) { toast.error(e.message); }
  };

  // Inline patch for seating table
  const patchTable = async (tableId, updates) => {
    try {
      await api.patch(`/api/events/${eventId}/seating/${tableId}`, updates);
      load();
    } catch (e) { toast.error(e.message); }
  };

  // Assign guest to table
  const assignGuest = async (tableId, guestName) => {
    try {
      await api.post(`/api/events/${eventId}/seating/${tableId}/assign`, { guest_name: guestName });
      setSeatAssignSearch('');
      load();
      toast.success(`${guestName} assigned`);
    } catch (e) { toast.error(e.message); }
  };

  // Unassign guest from table
  const unassignGuest = async (tableId, guestName) => {
    try {
      await api.post(`/api/events/${eventId}/seating/${tableId}/unassign`, { guest_name: guestName });
      load();
    } catch (e) { toast.error(e.message); }
  };

  const generateMagicLink = async () => {
    try {
      await api.post(`/api/events/${eventId}/magic-link`, { event_id: eventId, client_email: '', expires_hours: 72 });
      load(); toast.success('Magic link created!');
    } catch (e) { toast.error(e.message); }
  };

  const copyPortalLink = (token) => {
    const url = `${window.location.origin}/portal/${token}`;
    navigator.clipboard.writeText(url); toast.success('Link copied!');
  };

  if (loading || !event) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="ec-loader" /></div>;

  const tE = budget.reduce((s, b) => s + (b.estimated_cost || 0), 0);
  const tA = budget.reduce((s, b) => s + (b.actual_cost || 0), 0);
  const tPaid = budget.reduce((s, b) => s + (b.amount_paid || 0), 0);
  const cG = guests.filter(g => g.rsvp_status === 'confirmed').length;
  const cT = tasks.filter(t => t.status === 'completed').length;

  // Get all assigned guest names across all tables
  const assignedGuests = new Set(seating.flatMap(t => t.guests || []));
  const unassignedGuests = guests.filter(g => !assignedGuests.has(g.name));

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid var(--border)', padding: '14px 24px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>
          <button data-testid="back-to-dashboard" onClick={() => nav('/dashboard')} className="ec-btn ec-btn-ghost" style={{ marginBottom: 10, padding: '4px 8px' }}>
            <ArrowLeft size={14} /> Dashboard
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 data-testid="event-title" style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>{event.title}</h1>
              <div style={{ display: 'flex', gap: 10, marginTop: 6, fontSize: 12, color: 'var(--text-secondary)', alignItems: 'center' }}>
                <span className={`ec-badge ${event.status === 'completed' ? 'ec-badge-green' : event.status === 'in_progress' ? 'ec-badge-yellow' : 'ec-badge-blue'}`}>
                  {event.status?.replace('_', ' ')}
                </span>
                {event.date && <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={12} />{new Date(event.date).toLocaleDateString()}</span>}
                {event.location && <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><MapPin size={12} />{event.location}</span>}
              </div>
            </div>
            <button data-testid="edit-event-btn" onClick={() => setEditEvent(!editEvent)} className={`ec-btn ${editEvent ? 'ec-btn-danger' : 'ec-btn-secondary'}`}>
              {editEvent ? <><X size={14} /> Cancel</> : <><Edit3 size={14} /> Edit</>}
            </button>
          </div>
          {editEvent && (
            <div className="ec-glass" style={{ marginTop: 14, padding: 18, borderRadius: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                <div><label className="ec-label">Title</label><input className="ec-input" value={ef.title || ''} onChange={e => setEf({...ef, title: e.target.value})} /></div>
                <div><label className="ec-label">Status</label><select className="ec-input" value={ef.status || 'planning'} onChange={e => setEf({...ef, status: e.target.value})}>{STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select></div>
                <div><label className="ec-label">Date</label><input className="ec-input" type="date" value={ef.date || ''} onChange={e => setEf({...ef, date: e.target.value})} /></div>
                <div><label className="ec-label">Location</label><input className="ec-input" value={ef.location || ''} onChange={e => setEf({...ef, location: e.target.value})} /></div>
                <div>
                  <label className="ec-label">Total Budget</label>
                  <div style={{ display: 'flex', gap: 0 }}>
                    <select className="ec-input" value={ef.event_currency || 'USD'}
                      onChange={e => setEf({...ef, event_currency: e.target.value})}
                      style={{ borderRadius: '8px 0 0 8px', borderRight: 'none', maxWidth: 80, fontSize: 12, fontWeight: 600, padding: '8px 4px' }}>
                      {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.symbol}</option>)}
                    </select>
                    <input className="ec-input" type="number" min="0" step="any" placeholder="0"
                      value={ef.budget_total === 0 ? '' : ef.budget_total || ''}
                      onChange={e => setEf({...ef, budget_total: e.target.value === '' ? '' : parseFloat(e.target.value)})}
                      style={{ borderRadius: '0 8px 8px 0', borderLeft: 'none' }} />
                  </div>
                </div>
              </div>
              <button data-testid="save-event-btn" onClick={saveEvent} className="ec-btn ec-btn-primary" style={{ marginTop: 12 }}><Save size={14} /> Save</button>
            </div>
          )}
          <div style={{ display: 'flex', gap: 4, marginTop: 14, overflowX: 'auto' }}>
            {TABS.filter(t => t.id !== 'nudge' || isPro).map(t => (
              <button key={t.id} data-testid={`tab-${t.id}`} className={`ec-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
                {t.icon} {t.label} {(t.id === 'portal' || t.id === 'nudge') && <Crown size={10} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '20px 24px 60px' }}>
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>

          {/* ── OVERVIEW ── */}
          {tab === 'overview' && <OverviewTab event={event} vendors={vendors} budget={budget} guests={guests} tasks={tasks} seating={seating} tE={tE} tA={tA} tPaid={tPaid} cG={cG} cT={cT} setTab={setTab} setModal={setModal} fmt={fmt} eventId={eventId} load={load} />}

          {/* ── VENDORS (Interactive) ── */}
          {tab === 'vendors' && (
            <VendorsTab
              vendors={vendors} event={event}
              editingVendor={editingVendor} setEditingVendor={setEditingVendor}
              patchVendor={patchVendor}
              onAdd={() => { loadSavedVendors(); setModal('vendor'); }}
              onDelete={id => { api.del(`/api/events/${eventId}/vendors/${id}`); load(); }}
              fmt={fmt}
            />
          )}

          {/* ── BUDGET (Interactive) ── */}
          {tab === 'budget' && (
            <BudgetTab
              budget={budget} tE={tE} tA={tA} tPaid={tPaid} event={event}
              editingBudget={editingBudget} setEditingBudget={setEditingBudget}
              patchBudget={patchBudget} onAdd={() => setModal('budget')}
              onDelete={id => { api.del(`/api/events/${eventId}/budget/${id}`); load(); }}
              fmt={fmt} eventId={eventId} load={load}
            />
          )}

          {/* ── GUESTS (Interactive) ── */}
          {tab === 'guests' && (
            <GuestsTab
              guests={guests} cG={cG} event={event}
              editingGuest={editingGuest} setEditingGuest={setEditingGuest}
              expandedGuest={expandedGuest} setExpandedGuest={setExpandedGuest}
              patchGuest={patchGuest} onAdd={() => setModal('guest')}
              onDelete={id => { api.del(`/api/events/${eventId}/guests/${id}`); load(); }}
              eventId={eventId} load={load}
            />
          )}

          {/* ── TIMELINE ── */}
          {tab === 'timeline' && (
            <TimelineTab tasks={tasks} cT={cT} event={event} toggleTask={toggleTask} patchTask={patchTask}
              onAdd={() => setModal('task')}
              onAddWithDate={(date) => { setTf(prev => ({ ...prev, due_date: date })); setModal('task'); }}
              onDelete={id => { api.del(`/api/events/${eventId}/tasks/${id}`); load(); }} />
          )}

          {/* ── SEATING (Interactive) ── */}
          {tab === 'seating' && (
            <SeatingTab
              seating={seating} guests={guests} unassignedGuests={unassignedGuests}
              editingTable={editingTable} setEditingTable={setEditingTable}
              assigningTable={assigningTable} setAssigningTable={setAssigningTable}
              seatAssignSearch={seatAssignSearch} setSeatAssignSearch={setSeatAssignSearch}
              patchTable={patchTable} assignGuest={assignGuest} unassignGuest={unassignGuest}
              onAdd={() => setModal('seating')}
              onDelete={id => { api.del(`/api/events/${eventId}/seating/${id}`); load(); }}
            />
          )}

          {/* ── CLIENT PORTAL ── */}
          {tab === 'portal' && (
            <PortalTab eventId={eventId} magicLinks={magicLinks} load={load} isPro={isPro} event={event} />
          )}

          {/* ── SMART NUDGE ── */}
          {tab === 'nudge' && isPro && (
            <NudgeTab eventId={eventId} guests={guests} vendors={vendors} event={event} />
          )}
        </motion.div>
      </div>

      {/* Modals */}
      {modal && (
        <div className="ec-modal-overlay" onClick={() => setModal(null)}>
          <div className={modal === 'seating' ? 'ec-modal ec-glass ec-modal-glow' : 'ec-modal'} onClick={e => e.stopPropagation()} style={modal === 'seating' ? { maxWidth: 440 } : undefined}>
            {modal === 'vendor' && (
              <AddVendorModal vf={vf} setVf={setVf} savedVendors={savedVendors} onSubmit={addVendor} onCancel={() => setModal(null)} />
            )}
            {modal === 'budget' && <AddBudgetModal bf={bf} onSubmit={addBudgetItem} onCancel={() => setModal(null)} />}
            {modal === 'guest' && <AddGuestModal gf={gf} onSubmit={addGuest} onCancel={() => setModal(null)} />}
            {modal === 'task' && (
              <AddTaskModal tf={tf} setTf={setTf} onSubmit={addTask} onCancel={() => setModal(null)} />
            )}
            {modal === 'seating' && (
              <AddTableModal sf={sf} setSf={setSf} onSubmit={addTable} onCancel={() => setModal(null)} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   VENDORS TAB (Interactive with inline editing, status dropdown, budget sync)
   ═══════════════════════════════════════════════════ */
function VendorsTab({ vendors, event, editingVendor, setEditingVendor, patchVendor, onAdd, onDelete, fmt }) {
  const statusCounts = VENDOR_STATUSES.reduce((acc, s) => {
    acc[s] = vendors.filter(v => v.status === s).length;
    return acc;
  }, {});
  const totalCost = vendors.reduce((s, v) => s + (v.cost || 0), 0);

  return (
    <div>
      {/* Summary row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, marginBottom: 20 }}>
        {[
          { l: 'Total', v: vendors.length, sub: fmt(totalCost) },
          { l: 'Booked', v: statusCounts.booked || 0, cls: 'ec-badge-green' },
          { l: 'Negotiating', v: statusCounts.negotiating || 0, cls: 'ec-badge-yellow' },
          { l: 'Inquiry', v: statusCounts.inquiry || 0, cls: 'ec-badge-gray' },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="ec-glass" style={{ padding: 14, borderRadius: 14 }}>
            <p style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{s.v}</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.l}</p>
            {s.sub && <p style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>{s.sub}</p>}
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700 }}>Vendors ({vendors.length})</h2>
        <button data-testid="add-vendors-btn" onClick={onAdd} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Vendor</button>
      </div>

      {vendors.length === 0 ? (
        <EmptyState icon={<Users size={32} />} title="No vendors yet" desc="Add your first vendor to start managing your event team." />
      ) : (
        <div className="ec-glass" style={{ overflow: 'hidden', borderRadius: 14 }}>
          <table className="ec-table ec-table-hover">
            <thead>
              <tr><th>Vendor</th><th>Category</th><th>Contact</th><th>Cost</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {vendors.map(v => {
                const isEditing = editingVendor === v.vendor_id;
                const statusKey = v.status || 'inquiry';
                return (
                  <tr key={v.vendor_id} data-testid={`vendor-row-${v.vendor_id}`}>
                    <td style={{ fontWeight: 600 }}>{v.name}</td>
                    <td style={{ fontSize: 12 }}>{v.category}</td>

                    {/* Contact: email with mail icon + inline-editable phone */}
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        {v.contact_email && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span style={{ fontSize: 12, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.contact_email}</span>
                            <a data-testid={`mail-vendor-${v.vendor_id}`}
                              href={`mailto:${v.contact_email}?subject=${encodeURIComponent(`${event?.title || 'Event'} - Inquiry`)}`}
                              title="Send email" style={{ color: 'var(--accent)', lineHeight: 1, flexShrink: 0 }}>
                              <Mail size={12} />
                            </a>
                          </div>
                        )}
                        {isEditing ? (
                          <input data-testid={`vendor-phone-edit-${v.vendor_id}`} className="ec-inline-edit" defaultValue={v.contact_phone || ''} placeholder="Phone"
                            onBlur={e => patchVendor(v.vendor_id, { contact_phone: e.target.value })} style={{ fontSize: 11, width: 130 }} />
                        ) : (
                          <span style={{ fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3 }}
                            onClick={() => setEditingVendor(v.vendor_id)}>
                            <Phone size={10} /> {v.contact_phone || 'Add phone'}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Inline-editable cost */}
                    <td>
                      {isEditing ? (
                        <input data-testid={`vendor-cost-edit-${v.vendor_id}`} className="ec-inline-edit" type="number" defaultValue={v.cost || 0}
                          style={{ width: 90, fontFamily: 'var(--font-mono)', fontWeight: 600 }}
                          onBlur={e => patchVendor(v.vendor_id, { cost: parseFloat(e.target.value) || 0 })} />
                      ) : (
                        <span data-testid={`vendor-cost-${v.vendor_id}`}
                          style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
                          onClick={() => setEditingVendor(v.vendor_id)}>
                          {fmt(v.cost || 0)}
                        </span>
                      )}
                    </td>

                    {/* Status dropdown */}
                    <td>
                      <select data-testid={`vendor-status-${v.vendor_id}`}
                        className={`ec-badge ${VENDOR_STATUS_COLORS[statusKey] || 'ec-badge-gray'}`}
                        value={statusKey}
                        onChange={e => patchVendor(v.vendor_id, { status: e.target.value })}
                        style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto', paddingRight: 4 }}>
                        {VENDOR_STATUSES.map(s => <option key={s} value={s}>{VENDOR_STATUS_LABELS[s]}</option>)}
                      </select>
                    </td>

                    {/* Actions */}
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button data-testid={`edit-vendor-${v.vendor_id}`}
                          onClick={() => setEditingVendor(isEditing ? null : v.vendor_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: isEditing ? 'var(--accent)' : 'var(--text-muted)' }}>
                          {isEditing ? <Save size={13} /> : <Edit3 size={13} />}
                        </button>
                        <button data-testid={`delete-vendor-${v.vendor_id}`} onClick={() => onDelete(v.vendor_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   ADD VENDOR MODAL (with Search Saved Vendors autofill)
   ═══════════════════════════════════════════════════ */
function AddVendorModal({ vf, setVf, savedVendors, onSubmit, onCancel }) {
  const nameRef = useRef(null);
  const hasFocused = useRef(false);
  const [local, setLocal] = useState({ ...vf, cost: vf.cost || '' });
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_DIGITS_ONLY = /[^0-9]/g;

  useEffect(() => {
    if (!hasFocused.current) { nameRef.current?.focus(); hasFocused.current = true; }
  }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onCancel]);

  const filtered = savedVendors.filter(sv =>
    sv.name.toLowerCase().includes(searchQuery.toLowerCase()) && sv.name !== local.name
  );

  const selectSaved = (sv) => {
    setLocal(prev => ({
      ...prev,
      name: sv.name,
      category: sv.category || prev.category,
      contact_email: sv.contact_email || prev.contact_email,
      contact_phone: sv.contact_phone || prev.contact_phone,
      cost: sv.cost || prev.cost,
    }));
    setSearchOpen(false);
    setSearchQuery('');
    setEmailError('');
    setPhoneError('');
    toast.success(`Autofilled from ${sv.name}`);
  };

  // Phone formatting
  const formatPhone = (raw, code) => {
    const digits = raw.replace(PHONE_DIGITS_ONLY, '');
    if (code === '+1') {
      if (digits.length <= 3) return digits;
      if (digits.length <= 6) return `(${digits.slice(0,3)}) ${digits.slice(3)}`;
      return `(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6,10)}`;
    }
    if (code === '+91') {
      if (digits.length <= 5) return digits;
      return `${digits.slice(0,5)}-${digits.slice(5,10)}`;
    }
    // Generic: group in chunks of 3-4
    if (digits.length <= 4) return digits;
    if (digits.length <= 7) return `${digits.slice(0,3)} ${digits.slice(3)}`;
    return `${digits.slice(0,3)} ${digits.slice(3,6)} ${digits.slice(6,10)}`;
  };

  const handlePhoneChange = (raw) => {
    const digits = raw.replace(PHONE_DIGITS_ONLY, '');
    const code = local._phoneCode || '+1';
    const formatted = formatPhone(digits, code);
    setLocal({ ...local, contact_phone: formatted, _phoneDigits: digits });
    if (digits.length > 0 && digits.length < 7) {
      setPhoneError('Phone number too short');
    } else if (digits.length > 15) {
      setPhoneError('Phone number too long');
    } else {
      setPhoneError('');
    }
  };

  const handleEmailChange = (val) => {
    setLocal({ ...local, contact_email: val });
    if (val && !EMAIL_RE.test(val)) {
      setEmailError('Invalid email format');
    } else {
      setEmailError('');
    }
  };

  const isValid = local.name && !emailError && !phoneError;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValid) return;
    const submitData = { ...local, cost: parseFloat(local.cost) || 0 };
    if (submitData._phoneCode) {
      submitData.contact_phone = submitData.contact_phone ? `${submitData._phoneCode} ${submitData.contact_phone}` : '';
    }
    delete submitData._phoneCode;
    delete submitData._phoneDigits;
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && isValid) { e.preventDefault(); handleSubmit(e); } }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
          <Users size={18} />
        </div>
        <div>
          <h3 data-testid="add-vendor-modal-title" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.2 }}>Add Vendor</h3>
          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>New vendor or pick from your saved contacts</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Saved vendor search */}
        {savedVendors.length > 0 && (
          <div>
            <button type="button" data-testid="search-saved-vendors-btn"
              onClick={() => setSearchOpen(!searchOpen)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, width: '100%', padding: '8px 12px',
                borderRadius: 8, border: '1px dashed var(--accent)', background: 'var(--accent-soft)',
                cursor: 'pointer', fontSize: 12, fontWeight: 500, color: 'var(--accent)', transition: 'all 0.15s'
              }}>
              <Search size={13} /> Search Saved Vendors ({savedVendors.length})
              {searchOpen ? <ChevronUp size={12} style={{ marginLeft: 'auto' }} /> : <ChevronDown size={12} style={{ marginLeft: 'auto' }} />}
            </button>
            {searchOpen && (
              <div style={{ marginTop: 6, border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden', background: 'var(--surface)' }}>
                <div style={{ padding: '6px 10px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <input data-testid="saved-vendor-search-input" className="ec-input" placeholder="Type to filter..."
                    value={searchQuery} onChange={e => setSearchQuery(e.target.value)} autoFocus
                    style={{ fontSize: 12, padding: '5px 8px', border: 'none', background: 'transparent' }} />
                </div>
                <div style={{ maxHeight: 140, overflowY: 'auto' }}>
                  {filtered.length === 0 ? (
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: 12 }}>No matches found</p>
                  ) : filtered.map((sv, i) => (
                    <button key={i} type="button" data-testid={`saved-vendor-option-${i}`}
                      onClick={() => selectSaved(sv)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px',
                        border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12,
                        borderBottom: '1px solid var(--border-subtle)', color: 'var(--text)', textAlign: 'left'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontWeight: 600 }}>{sv.name}</span>
                        <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>{sv.category}</span>
                      </div>
                      {sv.contact_email && <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{sv.contact_email}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Name */}
        <div>
          <label className="ec-label">Vendor Name</label>
          <input ref={nameRef} data-testid="vendor-name-input" className="ec-input" value={local.name}
            onChange={e => setLocal({ ...local, name: e.target.value })} required placeholder="e.g. Grand Venue Co." />
        </div>

        {/* Category + Status */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <FS l="Category" v={local.category} s={v => setLocal({...local, category: v})} opts={VENDOR_CATS} tid="vendor-category-select" />
          <FS l="Status" v={local.status} s={v => setLocal({...local, status: v})} opts={VENDOR_STATUSES.map(s => s)} tid="vendor-status-select" />
        </div>

        {/* Cost */}
        <div>
          <label className="ec-label">Cost</label>
          <input data-testid="vendor-cost-input" className="ec-input" type="number" min="0" step="any"
            placeholder="0"
            value={local.cost}
            onChange={e => setLocal({ ...local, cost: e.target.value })} />
          {(parseFloat(local.cost) || 0) > 0 && (
            <p style={{ fontSize: 10, color: 'var(--accent)', marginTop: 3, fontWeight: 500 }}>
              This will auto-sync a {(parseFloat(local.cost) || 0).toLocaleString()} line item to your Budget
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="ec-label">Email</label>
          <input data-testid="vendor-email-input" className="ec-input" type="email"
            placeholder="vendor@example.com"
            value={local.contact_email}
            onChange={e => handleEmailChange(e.target.value)}
            style={emailError ? { borderColor: 'var(--error)', boxShadow: '0 0 0 2px rgba(239,68,68,0.15)' } : {}} />
          {emailError && (
            <p data-testid="vendor-email-error" style={{ fontSize: 10, color: 'var(--error)', marginTop: 3, fontWeight: 500 }}>
              {emailError}
            </p>
          )}
        </div>

        {/* Phone with country code */}
        <div>
          <label className="ec-label">Phone</label>
          <div style={{ display: 'flex', gap: 0 }}>
            <select data-testid="vendor-phone-code" value={local._phoneCode || '+1'}
              onChange={e => setLocal({ ...local, _phoneCode: e.target.value })}
              style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRight: 'none',
                borderRadius: '8px 0 0 8px', padding: '8px 4px', fontSize: 12, fontWeight: 600,
                color: 'var(--text)', fontFamily: 'var(--font)', outline: 'none', cursor: 'pointer',
                minWidth: 72,
              }}>
              {COUNTRY_CODES.map(c => <option key={c.code + c.dial} value={c.dial}>{c.dial} {c.code}</option>)}
            </select>
            <input data-testid="vendor-phone-input" className="ec-input" type="tel"
              placeholder={local._phoneCode === '+91' ? 'XXXXX-XXXXX' : '(555) 000-0000'}
              value={local.contact_phone}
              onChange={e => handlePhoneChange(e.target.value)}
              style={{
                borderRadius: '0 8px 8px 0', borderLeft: 'none',
                ...(phoneError ? { borderColor: 'var(--error)', boxShadow: '0 0 0 2px rgba(239,68,68,0.15)' } : {}),
              }} />
          </div>
          {phoneError && (
            <p data-testid="vendor-phone-error" style={{ fontSize: 10, color: 'var(--error)', marginTop: 3, fontWeight: 500 }}>
              {phoneError}
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'center', marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Enter to add · Esc to cancel</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={onCancel} className="ec-btn ec-btn-secondary">Cancel</button>
          <button type="submit" data-testid="modal-submit-btn" className="ec-btn ec-btn-primary"
            disabled={!isValid}
            style={{ opacity: isValid ? 1 : 0.5 }}>
            <Plus size={14} /> Add Vendor
          </button>
        </div>
      </div>
    </form>
  );
}

/* ═══════════════════════════════════════════════════
   OVERVIEW TAB — Command Center
   ═══════════════════════════════════════════════════ */
function OverviewTab({ event, vendors, budget, guests, tasks, seating, tE, tA, tPaid, cG, cT, setTab, setModal, fmt, eventId, load }) {
  const [editingBudgetCap, setEditingBudgetCap] = useState(false);
  const [budgetCapValue, setBudgetCapValue] = useState('');
  const budgetCap = event.budget_total || tE || 1;
  const budgetPct = Math.min(100, Math.round((tA / budgetCap) * 100));
  const guestPct = guests.length > 0 ? Math.round((cG / guests.length) * 100) : 0;
  const taskPct = tasks.length > 0 ? Math.round((cT / tasks.length) * 100) : 0;
  const seatFill = seating.length > 0 ? Math.round((seating.reduce((s, t) => s + (t.guests?.length || 0), 0) / seating.reduce((s, t) => s + (t.capacity || 1), 0)) * 100) : 0;

  const saveBudgetCap = async () => {
    const val = parseFloat(budgetCapValue);
    if (isNaN(val) || val < 0) return;
    try {
      await api.put(`/api/events/${eventId}`, { budget_total: val });
      load(); setEditingBudgetCap(false);
      toast.success('Budget updated');
    } catch (e) { toast.error(e.message); }
  };

  // Budget donut data
  const categoryTotals = {};
  budget.forEach(b => {
    const cat = b.category || 'Other';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + (b.actual_cost || 0);
  });
  const donutColors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444', '#22c55e', '#ec4899', '#f97316', '#6366f1'];
  const donutData = Object.entries(categoryTotals).map(([cat, val], i) => ({
    cat, val, pct: tA > 0 ? Math.round((val / tA) * 100) : 0, color: donutColors[i % donutColors.length]
  })).sort((a, b) => b.val - a.val);

  // Countdown
  const eventDate = event.date ? new Date(event.date) : null;
  const now = new Date();
  const daysUntil = eventDate ? Math.ceil((eventDate - now) / 86400000) : null;
  const hoursUntil = eventDate ? Math.ceil(((eventDate - now) % 86400000) / 3600000) : null;

  // Next 3 milestones (upcoming tasks sorted by due date)
  const milestones = tasks
    .filter(t => t.status !== 'completed' && t.due_date)
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .slice(0, 3);

  // Activity feed (mock from real data)
  const feed = [];
  guests.filter(g => g.rsvp_status === 'confirmed').slice(0, 3).forEach(g => {
    feed.push({ type: 'rsvp', text: `${g.name} confirmed attendance`, icon: <Users size={12} />, color: 'var(--success)' });
  });
  guests.filter(g => g.rsvp_status === 'declined').slice(0, 2).forEach(g => {
    feed.push({ type: 'rsvp', text: `${g.name} declined invitation`, icon: <Users size={12} />, color: 'var(--error)' });
  });
  vendors.filter(v => v.status === 'booked').slice(0, 2).forEach(v => {
    feed.push({ type: 'vendor', text: `${v.name} marked as booked`, icon: <CheckSquare size={12} />, color: 'var(--accent)' });
  });
  vendors.filter(v => v.status === 'negotiating').slice(0, 1).forEach(v => {
    feed.push({ type: 'vendor', text: `${v.name} in negotiation`, icon: <Activity size={12} />, color: 'var(--warning)' });
  });
  tasks.filter(t => t.status === 'completed').slice(0, 2).forEach(t => {
    feed.push({ type: 'task', text: `Completed: ${t.title}`, icon: <CheckSquare size={12} />, color: 'var(--success)' });
  });

  return (
    <div>
      {/* Countdown Banner */}
      {eventDate && daysUntil !== null && daysUntil > 0 && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} data-testid="countdown-banner"
          className="ec-glass" style={{ borderRadius: 16, padding: '20px 24px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', overflow: 'hidden', position: 'relative' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, var(--accent-soft) 0%, transparent 60%)', opacity: 0.5 }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Timer size={16} color="var(--accent)" />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Countdown to Event</span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{eventDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: 16, alignItems: 'center' }}>
            {[
              { v: daysUntil, l: 'days' },
              { v: Math.max(0, hoursUntil), l: 'hours' },
            ].map((u, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <p data-testid={`countdown-${u.l}`} style={{ fontSize: 32, fontWeight: 800, fontFamily: 'var(--font-mono)', lineHeight: 1, color: 'var(--accent)' }}>{u.v}</p>
                <p style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{u.l}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Main Grid: KPIs + Activity Feed */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20, marginBottom: 20 }}>

        {/* Left: KPI Cards */}
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 20 }}>
            {[
              { label: 'Budget Spent', value: fmt(tA), sub: `of ${fmt(budgetCap)}`, pct: budgetPct, color: budgetPct > 90 ? 'var(--error)' : 'var(--accent)', icon: <DollarSign size={16} />, editable: true },
              { label: 'Guests Confirmed', value: cG, sub: `of ${guests.length} invited`, pct: guestPct, color: 'var(--success)', icon: <Users size={16} /> },
              { label: 'Tasks Done', value: cT, sub: `of ${tasks.length} total`, pct: taskPct, color: 'var(--accent)', icon: <CheckSquare size={16} /> },
              { label: 'Seats Filled', value: `${seatFill}%`, sub: `${seating.length} tables`, pct: seatFill, color: '#8b5cf6', icon: <Armchair size={16} /> },
            ].map((kpi, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                data-testid={`kpi-card-${i}`} className="ec-glass" style={{ borderRadius: 16, padding: 20, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', right: 16, top: 16 }}>
                  <ProgressRing pct={kpi.pct} color={kpi.color} size={52} />
                </div>
                <div style={{ color: kpi.color, opacity: 0.7, marginBottom: 8 }}>{kpi.icon}</div>
                <p style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-mono)', lineHeight: 1 }}>{kpi.value}</p>
                {kpi.editable ? (
                  editingBudgetCap ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>of</span>
                      <input data-testid="inline-budget-input" type="number" min="0" step="any" autoFocus
                        className="ec-inline-edit" value={budgetCapValue}
                        onChange={e => setBudgetCapValue(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') saveBudgetCap(); if (e.key === 'Escape') setEditingBudgetCap(false); }}
                        onBlur={saveBudgetCap}
                        style={{ width: 100, fontSize: 11, padding: '2px 4px' }} />
                    </div>
                  ) : (
                    <p data-testid="budget-cap-editable" onClick={() => { setBudgetCapValue(event.budget_total || tE || ''); setEditingBudgetCap(true); }}
                      style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                      className="group">
                      {kpi.sub} <Edit3 size={10} style={{ opacity: 0.4 }} />
                    </p>
                  )
                ) : (
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{kpi.sub}</p>
                )}
                <p style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{kpi.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Budget Donut Chart */}
          {budget.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              data-testid="budget-donut-card" className="ec-glass" style={{ borderRadius: 16, padding: 24, marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <TrendingUp size={14} color="var(--accent)" />
                <h3 style={{ fontSize: 14, fontWeight: 700 }}>Budget Breakdown</h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
                {/* SVG Donut */}
                <div style={{ position: 'relative', width: 140, height: 140, flexShrink: 0 }}>
                  <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                    <circle cx="50" cy="50" r="38" fill="none" stroke="var(--border)" strokeWidth="10" opacity="0.3" />
                    {(() => {
                      let offset = 0;
                      return donutData.map((d, i) => {
                        const circ = 2 * Math.PI * 38;
                        const segLen = (d.pct / 100) * circ;
                        const seg = (
                          <circle key={i} cx="50" cy="50" r="38" fill="none"
                            stroke={d.color} strokeWidth="10" strokeLinecap="round"
                            strokeDasharray={`${segLen} ${circ - segLen}`}
                            strokeDashoffset={-offset}
                            style={{ transition: 'all 0.8s ease' }} />
                        );
                        offset += segLen;
                        return seg;
                      });
                    })()}
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <p style={{ fontSize: 18, fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{fmt(tA)}</p>
                    <p style={{ fontSize: 9, color: 'var(--text-muted)' }}>Total Actual</p>
                  </div>
                </div>
                {/* Legend */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {donutData.map((d, i) => (
                    <div key={i} data-testid={`donut-legend-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: d.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 12, flex: 1 }}>{d.cat}</span>
                      <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{fmt(d.val)}</span>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', width: 32, textAlign: 'right' }}>{d.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Milestones Bar */}
          {milestones.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              data-testid="milestones-bar" className="ec-glass" style={{ borderRadius: 16, padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Target size={14} color="var(--accent)" />
                <h3 style={{ fontSize: 14, fontWeight: 700 }}>Next Milestones</h3>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                {milestones.map((m, i) => {
                  const due = new Date(m.due_date);
                  const daysTo = Math.ceil((due - now) / 86400000);
                  return (
                    <div key={m.task_id} data-testid={`milestone-${i}`} style={{ flex: 1, padding: '12px 14px', background: 'var(--bg)', borderRadius: 12, border: '1px solid var(--border-subtle)', position: 'relative' }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: m.priority === 'urgent' ? 'var(--error)' : m.priority === 'high' ? 'var(--warning)' : 'var(--accent)', position: 'absolute', top: 14, right: 14 }} />
                      <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, paddingRight: 16 }}>{m.title}</p>
                      <p style={{ fontSize: 10, color: daysTo < 7 ? 'var(--error)' : 'var(--text-muted)' }}>
                        {daysTo > 0 ? `In ${daysTo} day${daysTo !== 1 ? 's' : ''}` : daysTo === 0 ? 'Today' : 'Overdue'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right: Activity Feed */}
        <div>
          <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            data-testid="activity-feed" className="ec-glass" style={{ borderRadius: 16, padding: 18, height: 'fit-content', position: 'sticky', top: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Activity size={14} color="var(--accent)" />
              <h3 style={{ fontSize: 14, fontWeight: 700 }}>Recent Activity</h3>
            </div>
            {feed.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No recent activity</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {feed.slice(0, 8).map((item, i) => (
                  <div key={i} data-testid={`feed-item-${i}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 0', borderBottom: i < feed.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                    <div style={{ width: 24, height: 24, borderRadius: 6, background: `${item.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color, flexShrink: 0, marginTop: 1 }}>
                      {item.icon}
                    </div>
                    <p style={{ fontSize: 12, lineHeight: 1.4 }}>{item.text}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        data-testid="quick-actions" style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        {[
          { label: 'Invite Guests', icon: <UserPlus size={16} />, action: () => { setTab('guests'); setTimeout(() => setModal('guest'), 100); }, color: 'var(--accent)' },
          { label: 'Log Expense', icon: <CircleDollarSign size={16} />, action: () => { setTab('budget'); setTimeout(() => setModal('budget'), 100); }, color: '#8b5cf6' },
          { label: 'Message Vendor', icon: <Send size={16} />, action: () => setTab('vendors'), color: '#06b6d4' },
        ].map((qa, i) => (
          <button key={i} data-testid={`quick-action-${i}`} onClick={qa.action}
            className="ec-glass" style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', borderRadius: 12,
              border: 'none', cursor: 'pointer', color: 'var(--text)', fontSize: 13, fontWeight: 600,
              fontFamily: 'var(--font)', transition: 'all 0.2s'
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 0 0 1px ${qa.color}, 0 4px 20px ${qa.color}25`; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}>
            <div style={{ color: qa.color }}>{qa.icon}</div>
            {qa.label}
            <ArrowRight size={12} color="var(--text-muted)" />
          </button>
        ))}
      </motion.div>
    </div>
  );
}

/* ── Progress Ring SVG Component ── */
function ProgressRing({ pct, color, size = 52 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth="4" opacity="0.3" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 1s ease' }} />
      <text x={size / 2} y={size / 2} textAnchor="middle" dominantBaseline="central"
        style={{ fontSize: size * 0.22, fontWeight: 700, fontFamily: 'var(--font-mono)', fill: 'var(--text)' }}>
        {pct}%
      </text>
    </svg>
  );
}

/* ═══════════════════════════════════════════════════
   BUDGET TAB (Interactive with inline editing)
   ═══════════════════════════════════════════════════ */
function BudgetTab({ budget, tE, tA, tPaid, event, editingBudget, setEditingBudget, patchBudget, onAdd, onDelete, fmt, eventId, load }) {
  const remaining = tA - tPaid;
  const budgetCap = event.budget_total || tE || 1;
  const [editingTotal, setEditingTotal] = useState(false);
  const [totalValue, setTotalValue] = useState('');

  const saveTotalBudget = async () => {
    const val = parseFloat(totalValue);
    if (isNaN(val) || val < 0) return;
    try {
      await api.put(`/api/events/${eventId}`, { budget_total: val });
      load(); setEditingTotal(false);
      toast.success('Total budget updated');
    } catch (e) { toast.error(e.message); }
  };

  const getBadgeColor = (item) => {
    const status = item.payment_status;
    if (status === 'paid') return 'ec-badge-green';
    if (status === 'partial') return 'ec-badge-yellow';
    if (status === 'unpaid') return 'ec-badge-red';
    // Computed fallback
    const paid = item.amount_paid || 0;
    const actual = item.actual_cost || 0;
    if (actual === 0) return 'ec-badge-gray';
    if (paid >= actual) return 'ec-badge-green';
    if (paid > 0) return 'ec-badge-yellow';
    return 'ec-badge-red';
  };

  const getBadgeLabel = (item) => {
    const status = item.payment_status;
    if (status === 'paid') return 'Paid';
    if (status === 'partial') return 'Partial';
    if (status === 'unpaid') return 'Unpaid';
    // Computed fallback
    const paid = item.amount_paid || 0;
    const actual = item.actual_cost || 0;
    if (actual === 0) return 'N/A';
    if (paid >= actual) return 'Paid';
    if (paid > 0) return 'Partial';
    return 'Unpaid';
  };

  return (
    <div>
      {/* Total Budget Header */}
      <div className="ec-glass" style={{ padding: '14px 18px', borderRadius: 14, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Target size={16} style={{ color: 'var(--accent)' }} />
          <span style={{ fontSize: 13, fontWeight: 600 }}>Total Budget</span>
        </div>
        {editingTotal ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input data-testid="budget-total-inline" type="number" min="0" step="any" autoFocus
              className="ec-inline-edit" value={totalValue}
              onChange={e => setTotalValue(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') saveTotalBudget(); if (e.key === 'Escape') setEditingTotal(false); }}
              onBlur={saveTotalBudget}
              style={{ width: 140, fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-mono)', textAlign: 'right', padding: '4px 8px' }} />
          </div>
        ) : (
          <p data-testid="budget-total-display" onClick={() => { setTotalValue(event.budget_total || ''); setEditingTotal(true); }}
            style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
            {fmt(budgetCap)} <Edit3 size={12} style={{ opacity: 0.3 }} />
          </p>
        )}
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { l: 'Estimated', v: tE, icon: <CircleDollarSign size={16} /> },
          { l: 'Actual', v: tA, warn: tA > budgetCap, icon: <DollarSign size={16} /> },
          { l: 'Total Paid', v: tPaid, icon: <Wallet size={16} /> },
          { l: 'Remaining Owed', v: remaining, warn: remaining > 0, icon: <CreditCard size={16} /> },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="ec-glass" style={{ padding: 16, borderRadius: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <div style={{ color: s.warn ? 'var(--error)' : 'var(--accent)', opacity: 0.7 }}>{s.icon}</div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>{s.l}</p>
            </div>
            <p data-testid={`budget-summary-${s.l.toLowerCase().replace(/ /g, '-')}`}
              style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-mono)', color: s.warn ? 'var(--error)' : undefined }}>
              {fmt(s.v)}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Budget Items Table */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700 }}>Budget Items ({budget.length})</h2>
        <button data-testid="add-budget-btn" onClick={onAdd} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Item</button>
      </div>
      {budget.length === 0 ? (
        <EmptyState icon={<DollarSign size={32} />} title="No budget items yet" desc="Add your first budget item to start tracking costs." />
      ) : (
        <div className="ec-glass" style={{ borderRadius: 14 }}>
          <table className="ec-table">
            <thead>
              <tr>
                <th style={{ width: 30 }}></th>
                <th>Category</th>
                <th>Description</th>
                <th>Estimated</th>
                <th>Actual</th>
                <th>Paid</th>
                <th>Remaining</th>
                <th>Method</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {budget.map(item => {
                const isEditing = editingBudget === item.item_id;
                const itemRemaining = (item.actual_cost || 0) - (item.amount_paid || 0);
                return (
                  <tr key={item.item_id} data-testid={`budget-row-${item.item_id}`}>
                    <td>
                      <div className="ec-cat-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                        {BUDGET_ICONS[item.category] || <Package size={14} />}
                      </div>
                    </td>
                    <td style={{ fontSize: 12, fontWeight: 500 }}>{item.category}</td>
                    <td>{isEditing ? (
                      <input className="ec-inline-edit" defaultValue={item.description}
                        onBlur={e => patchBudget(item.item_id, { description: e.target.value })} autoFocus />
                    ) : <span style={{ cursor: 'pointer' }} onClick={() => setEditingBudget(item.item_id)}>{item.description || '-'}</span>}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{fmt(item.estimated_cost || 0)}</td>
                    <td>{isEditing ? (
                      <input className="ec-inline-edit" type="number" defaultValue={item.actual_cost || 0} style={{ width: 90 }}
                        onBlur={e => patchBudget(item.item_id, { actual_cost: parseFloat(e.target.value) || 0 })} />
                    ) : <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
                        onClick={() => setEditingBudget(item.item_id)}>{fmt(item.actual_cost || 0)}</span>}</td>
                    <td>
                      <PaidCell item={item} patchBudget={patchBudget} fmt={fmt} />
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: itemRemaining > 0 ? 'var(--error)' : 'var(--success)' }}>
                      {fmt(itemRemaining)}
                    </td>
                    <td>{isEditing ? (
                      <select className="ec-inline-edit" defaultValue={item.payment_method || ''} style={{ width: 100 }}
                        onChange={e => patchBudget(item.item_id, { payment_method: e.target.value })}>
                        {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m || 'None'}</option>)}
                      </select>
                    ) : <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.payment_method || '-'}</span>}</td>
                    <td><span data-testid={`budget-status-${item.item_id}`}
                      className={`ec-badge ${getBadgeColor(item)}`}
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                      title="Click to cycle status"
                      onClick={() => {
                        const label = getBadgeLabel(item);
                        const next = label === 'Unpaid' ? 'partial' : label === 'Partial' ? 'paid' : 'unpaid';
                        patchBudget(item.item_id, { payment_status: next });
                      }}>{getBadgeLabel(item)}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button data-testid={`edit-budget-${item.item_id}`}
                          onClick={() => setEditingBudget(isEditing ? null : item.item_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: isEditing ? 'var(--accent)' : 'var(--text-muted)' }}>
                          {isEditing ? <Save size={13} /> : <Edit3 size={13} />}
                        </button>
                        <button onClick={() => onDelete(item.item_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ── Inline Paid Cell with Overpayment Protection ── */
function PaidCell({ item, patchBudget, fmt }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const actual = item.actual_cost || 0;

  const startEdit = () => { setValue(item.amount_paid || 0); setError(false); setEditing(true); };

  const save = () => {
    const num = parseFloat(value) || 0;
    if (num > actual && actual > 0) { setError(true); return; }
    patchBudget(item.item_id, { amount_paid: Math.max(0, num) });
    setEditing(false); setError(false);
  };

  if (editing) {
    return (
      <div style={{ position: 'relative' }}>
        {error && (
          <div data-testid={`paid-error-${item.item_id}`} style={{
            position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)',
            marginBottom: 6, zIndex: 50, pointerEvents: 'none',
            background: 'var(--error)', borderRadius: 8,
            padding: '6px 12px', fontSize: 11, color: '#fff', whiteSpace: 'nowrap',
            fontWeight: 600, boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          }}>
            Cannot exceed actual cost
            <div style={{
              position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)',
              width: 0, height: 0, borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent', borderTop: '5px solid var(--error)',
            }} />
          </div>
        )}
        <input data-testid={`paid-input-${item.item_id}`}
          className="ec-inline-edit" type="number" min="0" step="any" autoFocus
          value={value} onChange={e => { setValue(e.target.value); setError(parseFloat(e.target.value) > actual && actual > 0); }}
          onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { setEditing(false); setError(false); } }}
          onBlur={save}
          style={{
            width: 100, fontFamily: 'var(--font-mono)', fontSize: 13,
            borderColor: error ? 'var(--error)' : undefined,
            boxShadow: error ? '0 0 0 2px rgba(239,68,68,0.3)' : undefined,
          }} />
      </div>
    );
  }

  return (
    <span data-testid={`paid-display-${item.item_id}`}
      style={{ fontFamily: 'var(--font-mono)', fontSize: 13, cursor: 'pointer' }}
      onClick={startEdit}>{fmt(item.amount_paid || 0)}</span>
  );
}


/* ═══════════════════════════════════════════════════
   GUESTS TAB (Unlimited dependents, meal dropdown, phone, auto-save, chevron expand)
   ═══════════════════════════════════════════════════ */
function GuestsTab({ guests, cG, event, editingGuest, setEditingGuest, expandedGuest, setExpandedGuest, patchGuest, onAdd, onDelete }) {
  const depCount = guests.reduce((s, g) => s + (g.dependents?.length || (g.plus_one ? 1 : 0)), 0);
  const totalHeadcount = guests.length + depCount;

  // Auto-save helper: patches on blur, no save button needed
  const autoSave = (guestId, field, value) => {
    patchGuest(guestId, { [field]: value });
  };

  // Add a new dependent to a guest
  const addDependent = (guestId, currentDeps) => {
    const deps = [...(currentDeps || []), { name: '', meal_preference: '', rsvp_status: 'pending' }];
    patchGuest(guestId, { dependents: deps, plus_one: true });
  };

  // Update a dependent field
  const updateDependent = (guestId, deps, idx, field, value) => {
    const updated = [...deps];
    updated[idx] = { ...updated[idx], [field]: value };
    patchGuest(guestId, { dependents: updated });
  };

  // Remove a dependent
  const removeDependent = (guestId, deps, idx) => {
    const updated = [...deps];
    updated.splice(idx, 1);
    patchGuest(guestId, { dependents: updated, plus_one: updated.length > 0 });
  };

  // Get dependents: support both old (plus_one_name) and new (dependents array) format
  const getDeps = (g) => {
    if (g.dependents && g.dependents.length > 0) return g.dependents;
    if (g.plus_one && g.plus_one_name) return [{ name: g.plus_one_name, meal_preference: g.plus_one_meal || '' }];
    return [];
  };

  const hasDeps = (g) => getDeps(g).length > 0;

  return (
    <div>
      {/* RSVP Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 20 }}>
        {[
          { l: 'Total Headcount', v: totalHeadcount },
          { l: 'Confirmed', v: cG },
          { l: 'Pending', v: guests.filter(g => g.rsvp_status === 'pending').length },
          { l: 'Declined', v: guests.filter(g => g.rsvp_status === 'declined').length },
          { l: 'Households w/ Guests', v: guests.filter(g => hasDeps(g)).length },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="ec-glass" style={{ padding: 14, borderRadius: 14 }}>
            <p style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{s.v}</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.l}</p>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700 }}>Guests ({guests.length})</h2>
        <button data-testid="add-guest-btn" onClick={onAdd} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Guest</button>
      </div>

      {guests.length === 0 ? (
        <EmptyState icon={<Users size={32} />} title="No guests yet" desc="Add your first guest to start tracking RSVPs." />
      ) : (
        <div className="ec-glass" style={{ overflow: 'hidden', borderRadius: 14 }}>
          <table className="ec-table ec-table-hover">
            <thead><tr><th style={{ width: 28 }}></th><th>Name</th><th>Contact</th><th>RSVP</th><th>Meal</th><th>Notes</th><th></th></tr></thead>
            <tbody>
              {guests.map(g => {
                const isEditing = editingGuest === g.guest_id;
                const isExpanded = expandedGuest === g.guest_id;
                const deps = getDeps(g);
                const hasAnyDeps = deps.length > 0;

                return (
                  <React.Fragment key={g.guest_id}>
                    <tr data-testid={`guest-row-${g.guest_id}`}
                      style={isEditing ? { background: 'var(--accent-soft)', boxShadow: 'inset 3px 0 0 var(--accent)' } : undefined}>

                      {/* Expand chevron */}
                      <td style={{ width: 28, padding: '8px 4px' }}>
                        {hasAnyDeps ? (
                          <button data-testid={`expand-guest-${g.guest_id}`}
                            onClick={() => setExpandedGuest(isExpanded ? null : g.guest_id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0, transition: 'transform 0.2s', transform: isExpanded ? 'rotate(90deg)' : 'rotate(0)' }}>
                            <ChevronRight size={14} />
                          </button>
                        ) : (
                          <span style={{ width: 14, display: 'inline-block' }} />
                        )}
                      </td>

                      {/* Name (auto-save on blur) */}
                      <td>
                        {isEditing ? (
                          <input data-testid={`guest-name-edit-${g.guest_id}`} className="ec-inline-edit" defaultValue={g.name} autoFocus
                            onBlur={e => autoSave(g.guest_id, 'name', e.target.value)} style={{ fontWeight: 600 }} />
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontWeight: 600, cursor: 'pointer' }} onClick={() => setEditingGuest(g.guest_id)}>{g.name}</span>
                            {hasAnyDeps && <span style={{ fontSize: 10, color: 'var(--text-muted)', background: 'var(--surface-hover)', borderRadius: 4, padding: '1px 5px' }}>+{deps.length}</span>}
                          </div>
                        )}
                      </td>

                      {/* Contact: email + phone + message icon */}
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          {isEditing ? (
                            <>
                              <input className="ec-inline-edit" defaultValue={g.email || ''} placeholder="Email" style={{ fontSize: 11, marginBottom: 2 }}
                                onBlur={e => autoSave(g.guest_id, 'email', e.target.value)} />
                              <input className="ec-inline-edit" defaultValue={g.phone || ''} placeholder="Phone" style={{ fontSize: 11 }}
                                onBlur={e => autoSave(g.guest_id, 'phone', e.target.value)} />
                            </>
                          ) : (
                            <>
                              {g.email && <span style={{ fontSize: 11 }}>{g.email}</span>}
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <span style={{ fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => setEditingGuest(g.guest_id)}>
                                  {g.phone || 'Add phone'}
                                </span>
                                {g.phone && (
                                  <button data-testid={`msg-guest-${g.guest_id}`}
                                    onClick={() => window.open(`https://api.whatsapp.com/send?phone=${g.phone.replace(/\D/g, '')}&text=${encodeURIComponent(`Hi ${g.name}, regarding ${event?.title || 'our event'}...`)}`, '_blank')}
                                    title="Send WhatsApp message" style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#25D366', lineHeight: 1, flexShrink: 0 }}>
                                    <MessageCircle size={12} />
                                  </button>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </td>

                      {/* RSVP dropdown (always active, auto-saves) */}
                      <td>
                        <select data-testid={`rsvp-select-${g.guest_id}`}
                          className={`ec-badge ${RSVP_COLORS[g.rsvp_status] || 'ec-badge-gray'}`}
                          value={g.rsvp_status}
                          onChange={e => autoSave(g.guest_id, 'rsvp_status', e.target.value)}
                          style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto', paddingRight: 4 }}>
                          {RSVP_OPTIONS.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                        </select>
                      </td>

                      {/* Meal dropdown (auto-save) */}
                      <td>
                        {isEditing ? (
                          <MealCombo testId={`meal-select-${g.guest_id}`} value={g.meal_preference || ''}
                            onChange={v => autoSave(g.guest_id, 'meal_preference', v)} />
                        ) : (
                          <span style={{ fontSize: 12, cursor: 'pointer' }} onClick={() => setEditingGuest(g.guest_id)}>
                            {g.meal_preference || '-'}
                          </span>
                        )}
                      </td>

                      {/* Notes / Allergies */}
                      <td>
                        {isEditing ? (
                          <input className="ec-inline-edit" defaultValue={g.notes || ''} placeholder="Allergies / notes" style={{ fontSize: 11 }}
                            onBlur={e => autoSave(g.guest_id, 'notes', e.target.value)} />
                        ) : (
                          <span style={{ fontSize: 11, color: g.notes ? 'var(--warning)' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3 }}
                            onClick={() => setEditingGuest(g.guest_id)}>
                            {g.notes ? <><AlertCircle size={10} /> {g.notes}</> : '-'}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td>
                        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                          <button data-testid={`add-dep-${g.guest_id}`}
                            onClick={() => addDependent(g.guest_id, deps)}
                            title="Add guest to household"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', padding: 0 }}>
                            <UserPlus size={13} />
                          </button>
                          <button data-testid={`edit-guest-${g.guest_id}`}
                            onClick={() => setEditingGuest(isEditing ? null : g.guest_id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: isEditing ? 'var(--accent)' : 'var(--text-muted)' }}>
                            <Edit3 size={13} />
                          </button>
                          <button data-testid={`delete-guest-${g.guest_id}`} onClick={() => onDelete(g.guest_id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Dependents sub-rows (only when expanded via chevron) */}
                    {isExpanded && deps.map((dep, idx) => (
                      <tr key={`dep-${g.guest_id}-${idx}`} data-testid={`dep-row-${g.guest_id}-${idx}`}
                        style={{ background: 'transparent' }}>
                        <td></td>
                        <td style={{ paddingLeft: 20 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <UserPlus size={11} color="var(--accent)" />
                            <input className="ec-inline-edit" defaultValue={dep.name || ''} placeholder="Guest name"
                              style={{ fontSize: 12, fontWeight: 500 }}
                              onBlur={e => updateDependent(g.guest_id, deps, idx, 'name', e.target.value)} />
                          </div>
                        </td>
                        <td style={{ fontSize: 11, color: 'var(--text-secondary)' }}>+{idx + 1} of {g.name}</td>
                        <td>
                          <select data-testid={`dep-rsvp-${g.guest_id}-${idx}`}
                            className={`ec-badge ${RSVP_COLORS[dep.rsvp_status] || 'ec-badge-gray'}`}
                            value={dep.rsvp_status || 'pending'}
                            onChange={e => updateDependent(g.guest_id, deps, idx, 'rsvp_status', e.target.value)}
                            style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto', paddingRight: 4 }}>
                            {RSVP_OPTIONS.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                          </select>
                        </td>
                        <td>
                          <MealCombo value={dep.meal_preference || ''}
                            onChange={v => updateDependent(g.guest_id, deps, idx, 'meal_preference', v)} />
                        </td>
                        <td></td>
                        <td>
                          <button data-testid={`remove-dep-${g.guest_id}-${idx}`}
                            onClick={() => removeDependent(g.guest_id, deps, idx)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)', fontSize: 11 }}>
                            <X size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   TIMELINE TAB (2-column: task list + planning sidebar)
   ═══════════════════════════════════════════════════ */
function TimelineTab({ tasks, cT, event, toggleTask, patchTask, onAdd, onAddWithDate, onDelete }) {
  const [editingTask, setEditingTask] = useState(null);
  const [filterDate, setFilterDate] = useState(null);
  const [calViewDate, setCalViewDate] = useState(() => {
    return event?.date ? new Date(event.date) : new Date();
  });
  const now = new Date();
  const pct = tasks.length > 0 ? Math.round((cT / tasks.length) * 100) : 0;

  const sorted = [...tasks].sort((a, b) => {
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    const p = { urgent: 0, high: 1, medium: 2, low: 3 };
    return (p[a.priority] || 2) - (p[b.priority] || 2);
  });

  // Filter by selected calendar date
  const displayedTasks = filterDate
    ? sorted.filter(t => t.due_date && t.due_date.split('T')[0] === filterDate)
    : sorted;

  const priorityConfig = {
    urgent: { color: 'var(--error)', bg: '#ef444420', label: 'Urgent' },
    high: { color: '#f59e0b', bg: '#f59e0b20', label: 'High' },
    medium: { color: 'var(--accent)', bg: 'var(--accent-soft)', label: 'Medium' },
    low: { color: 'var(--text-muted)', bg: 'var(--surface-hover)', label: 'Low' },
  };

  const cyclePriority = (taskId, current) => {
    const order = ['low', 'medium', 'high', 'urgent'];
    const next = order[(order.indexOf(current) + 1) % order.length];
    patchTask(taskId, { priority: next });
  };

  // Focus tasks: due in next 48 hours (urgent/high priority first)
  const focusTasks = tasks.filter(t => {
    if (t.status === 'completed' || !t.due_date) return false;
    const due = new Date(t.due_date);
    const hoursLeft = (due - now) / 3600000;
    return hoursLeft > -24 && hoursLeft < 48;
  }).sort((a, b) => {
    const p = { urgent: 0, high: 1, medium: 2, low: 3 };
    const pDiff = (p[a.priority] || 2) - (p[b.priority] || 2);
    if (pDiff !== 0) return pDiff;
    return new Date(a.due_date) - new Date(b.due_date);
  }).slice(0, 3);

  // Donut: completed vs pending
  const todoCount = tasks.length - cT;

  // Calendar: build a map of dates -> task priorities for colored dots
  const taskDateMap = {};
  tasks.filter(t => t.due_date).forEach(t => {
    const ds = t.due_date.split('T')[0];
    if (!taskDateMap[ds]) taskDateMap[ds] = [];
    taskDateMap[ds].push(t.priority || 'medium');
  });
  const taskDates = new Set(Object.keys(taskDateMap));
  const calYear = calViewDate.getFullYear();
  const calMo = calViewDate.getMonth();
  const daysInMonth = new Date(calYear, calMo + 1, 0).getDate();
  const firstDay = new Date(calYear, calMo, 1).getDay();
  const isCurrentMonth = now.getFullYear() === calYear && now.getMonth() === calMo;

  // Priority dot colors
  const dotColor = { urgent: 'var(--error)', high: '#f59e0b', medium: 'var(--accent)', low: 'var(--text-muted)' };
  const getTopPriority = (priorities) => {
    const order = ['urgent', 'high', 'medium', 'low'];
    for (const p of order) { if (priorities.includes(p)) return p; }
    return 'medium';
  };

  return (
    <div>
      {/* Progress Bar */}
      {tasks.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
          className="ec-glass" style={{ padding: '16px 20px', marginBottom: 20, borderRadius: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>{cT} of {tasks.length} tasks complete</span>
            <span data-testid="task-pct" style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{pct}%</span>
          </div>
          <div style={{ height: 10, borderRadius: 5, background: 'var(--border)', overflow: 'hidden', position: 'relative' }}>
            <motion.div
              initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{ height: '100%', borderRadius: 5, background: 'linear-gradient(90deg, #3b82f6, #06b6d4)', boxShadow: '0 0 12px rgba(59,130,246,0.5)' }} />
          </div>
        </motion.div>
      )}

      {/* 2-Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>

        {/* LEFT: Task List */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>Tasks</h2>
              {filterDate && (
                <span data-testid="filter-date-label" style={{
                  fontSize: 11, fontWeight: 600, color: 'var(--accent)', background: 'var(--accent-soft)',
                  padding: '3px 10px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 4
                }}>
                  <CalendarDays size={10} />
                  {new Date(filterDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {filterDate && (
                <button data-testid="reset-filter-btn" onClick={() => setFilterDate(null)}
                  className="ec-btn ec-btn-secondary" style={{ fontSize: 11, padding: '5px 12px' }}>
                  <X size={12} /> Show All
                </button>
              )}
              <button data-testid="add-task-btn" onClick={onAdd} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Task</button>
            </div>
          </div>

          {displayedTasks.length === 0 ? (
            filterDate ? (
              <div className="ec-glass" style={{ padding: 32, textAlign: 'center', borderRadius: 14 }}>
                <CalendarDays size={28} style={{ color: 'var(--text-muted)', margin: '0 auto 10px' }} />
                <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>No tasks on this date</p>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>Select another date or show all tasks</p>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                  <button onClick={() => setFilterDate(null)} className="ec-btn ec-btn-secondary" style={{ fontSize: 11 }}>
                    Show All Tasks
                  </button>
                  <button data-testid="quick-add-task-btn"
                    onClick={() => onAddWithDate(filterDate)}
                    className="ec-btn ec-btn-primary" style={{ fontSize: 11 }}>
                    <Plus size={12} /> Add Task for {new Date(filterDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </button>
                </div>
              </div>
            ) : (
              <EmptyState icon={<CheckSquare size={32} />} title="No tasks yet" desc="Add tasks to build your event timeline." />
            )
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {displayedTasks.map(t => {
                const isEditing = editingTask === t.task_id;
                const pc = priorityConfig[t.priority] || priorityConfig.medium;
                const due = t.due_date ? new Date(t.due_date) : null;
                const daysLeft = due ? Math.ceil((due - now) / 86400000) : null;
                const overdue = daysLeft !== null && daysLeft < 0 && t.status !== 'completed';

                return (
                  <motion.div key={t.task_id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                    data-testid={`task-card-${t.task_id}`}
                    className="ec-glass" style={{
                      padding: '14px 18px', borderRadius: 14, opacity: t.status === 'completed' ? 0.55 : 1,
                      borderLeft: `3px solid ${t.status === 'completed' ? 'var(--success)' : pc.color}`,
                      background: isEditing ? 'var(--accent-soft)' : undefined,
                      transition: 'all 0.15s'
                    }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      {/* Checkbox */}
                      <button data-testid={`toggle-task-${t.task_id}`} onClick={() => toggleTask(t)}
                        style={{
                          width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: 1, cursor: 'pointer',
                          border: `2px solid ${t.status === 'completed' ? 'var(--success)' : 'var(--border)'}`,
                          background: t.status === 'completed' ? 'var(--success)' : 'transparent',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
                          transition: 'all 0.2s'
                        }}>
                        {t.status === 'completed' && <CheckSquare size={12} />}
                      </button>

                      {/* Content */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        {/* Title: inline-editable */}
                        {isEditing ? (
                          <input data-testid={`task-title-edit-${t.task_id}`}
                            className="ec-inline-edit" defaultValue={t.title} autoFocus
                            style={{ fontSize: 14, fontWeight: 600 }}
                            onBlur={e => { patchTask(t.task_id, { title: e.target.value }); setEditingTask(null); }} />
                        ) : (
                          <p style={{ fontSize: 14, fontWeight: 600, cursor: 'pointer', textDecoration: t.status === 'completed' ? 'line-through' : 'none' }}
                            onClick={() => setEditingTask(t.task_id)}>
                            {t.title}
                          </p>
                        )}

                        {/* Meta row */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
                          {/* Due date: inline-editable */}
                          {isEditing ? (
                            <input className="ec-inline-edit" type="date" defaultValue={t.due_date || ''}
                              style={{ fontSize: 11 }}
                              onBlur={e => patchTask(t.task_id, { due_date: e.target.value })} />
                          ) : due ? (
                            <span data-testid={`task-due-${t.task_id}`}
                              style={{ fontSize: 11, color: overdue ? 'var(--error)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3, cursor: 'pointer' }}
                              onClick={() => setEditingTask(t.task_id)}>
                              <Clock size={10} />
                              {due.toLocaleDateString()}
                              {overdue && <span style={{ fontWeight: 600 }}> (overdue)</span>}
                              {daysLeft !== null && daysLeft >= 0 && daysLeft <= 3 && !overdue && (
                                <span style={{ color: 'var(--warning)', fontWeight: 600 }}> ({daysLeft}d left)</span>
                              )}
                            </span>
                          ) : null}

                          {/* Assigned To badge - with truncation */}
                          {t.assigned_to && (
                            <span data-testid={`task-assigned-${t.task_id}`}
                              title={t.assigned_to}
                              style={{
                                fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4,
                                background: 'var(--surface-hover)', borderRadius: 6, padding: '2px 8px', fontWeight: 500,
                                maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                              }}>
                              <Users size={10} color="var(--accent)" style={{ flexShrink: 0 }} />
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.assigned_to}</span>
                            </span>
                          )}

                          {/* AI reminder badge */}
                          {t.ai_reminder && (
                            <span style={{ fontSize: 10, display: 'flex', alignItems: 'center', gap: 3, color: '#8b5cf6', background: '#8b5cf620', borderRadius: 5, padding: '2px 6px', fontWeight: 600 }}>
                              <Bell size={9} /> AI Reminder
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right: priority badge + actions */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        <button data-testid={`task-priority-${t.task_id}`}
                          onClick={() => cyclePriority(t.task_id, t.priority)}
                          title="Click to change priority"
                          style={{
                            display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 20,
                            background: pc.bg, color: pc.color, border: 'none', cursor: 'pointer',
                            fontSize: 11, fontWeight: 600, transition: 'all 0.15s'
                          }}>
                          {pc.label}
                        </button>
                        <button data-testid={`edit-task-${t.task_id}`}
                          onClick={() => setEditingTask(isEditing ? null : t.task_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: isEditing ? 'var(--accent)' : 'var(--text-muted)' }}>
                          <Edit3 size={13} />
                        </button>
                        <button onClick={() => onDelete(t.task_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: Planning Insights Sidebar - Unified Glassmorphism Container */}
        <div className="ec-glass" data-testid="sidebar-container" style={{ borderRadius: 18, padding: 0, overflow: 'hidden' }}>
          {/* Mini Calendar - Interactive with Month Navigation */}
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10 }}>
              <CalendarDays size={14} color="var(--accent)" />
              <button data-testid="cal-prev-month"
                onClick={() => setCalViewDate(new Date(calYear, calMo - 1, 1))}
                title="Previous month"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 6,
                  color: 'var(--text-muted)', display: 'flex', alignItems: 'center', transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-soft)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}>
                <ChevronDown size={14} style={{ transform: 'rotate(90deg)' }} />
              </button>
              <CalendarNavPopover calYear={calYear} calMo={calMo} setCalViewDate={setCalViewDate} isCurrentMonth={isCurrentMonth} />
              <button data-testid="cal-next-month"
                onClick={() => setCalViewDate(new Date(calYear, calMo + 1, 1))}
                title="Next month"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 6,
                  color: 'var(--text-muted)', display: 'flex', alignItems: 'center', transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-soft)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}>
                <ChevronDown size={14} style={{ transform: 'rotate(-90deg)' }} />
              </button>
              {filterDate && (
                <button data-testid="cal-reset-btn" onClick={() => setFilterDate(null)}
                  title="Clear date filter"
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--accent)', fontSize: 10, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3
                  }}>
                  <X size={10} /> Reset
                </button>
              )}
            </div>
            {/* Today shortcut - only show when not viewing current month */}
            {!isCurrentMonth && (
              <button data-testid="cal-today-btn"
                onClick={() => setCalViewDate(new Date())}
                style={{
                  width: '100%', fontSize: 10, fontWeight: 600, padding: '4px 0', marginBottom: 8,
                  borderRadius: 6, border: '1px solid var(--border)', background: 'transparent',
                  color: 'var(--accent)', cursor: 'pointer', transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-soft)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                Back to Today
              </button>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, textAlign: 'center' }}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                <span key={d} style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 600, padding: 3 }}>{d}</span>
              ))}
              {Array.from({ length: firstDay }, (_, i) => <span key={`e-${i}`} />)}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const dateStr = `${calYear}-${String(calMo + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const hasTask = taskDates.has(dateStr);
                const isToday = now.getFullYear() === calYear && now.getMonth() === calMo && now.getDate() === day;
                const isSelected = filterDate === dateStr;
                const priorities = taskDateMap[dateStr] || [];
                const topPriority = hasTask ? getTopPriority(priorities) : null;
                return (
                  <button key={day} data-testid={`cal-day-${day}`}
                    onClick={() => setFilterDate(isSelected ? null : dateStr)}
                    style={{
                      fontSize: 11, padding: '4px 0', borderRadius: 6, fontWeight: hasTask || isToday ? 700 : 400,
                      background: isSelected ? 'var(--accent)' : isToday ? 'var(--accent)' : 'transparent',
                      color: isSelected || isToday ? 'white' : hasTask ? 'var(--accent)' : 'var(--text)',
                      border: isSelected && !isToday ? '1.5px solid var(--accent)' : 'none',
                      cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1,
                      transition: 'all 0.15s', position: 'relative',
                      boxShadow: isSelected ? '0 0 8px rgba(59,130,246,0.4)' : 'none',
                    }}>
                    <span>{day}</span>
                    {hasTask && (
                      <div style={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                        {priorities.length <= 3 ? priorities.slice(0, 3).map((pr, idx) => (
                          <span key={idx} style={{
                            width: 4, height: 4, borderRadius: '50%',
                            background: isSelected || isToday ? 'rgba(255,255,255,0.8)' : (dotColor[pr] || 'var(--accent)')
                          }} />
                        )) : (
                          <>
                            <span style={{ width: 4, height: 4, borderRadius: '50%', background: isSelected || isToday ? 'rgba(255,255,255,0.8)' : (dotColor[topPriority] || 'var(--accent)') }} />
                            <span style={{ fontSize: 7, color: isSelected || isToday ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)', lineHeight: 1 }}>+{priorities.length - 1}</span>
                          </>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Separator */}
          <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0 16px' }} />

          {/* Task Status Donut */}
          {tasks.length > 0 && (
            <div style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                <Target size={14} color="var(--accent)" />
                <h3 style={{ fontSize: 13, fontWeight: 700 }}>Task Status</h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ position: 'relative', width: 80, height: 80, flexShrink: 0 }}>
                  <svg viewBox="0 0 80 80" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                    <circle cx="40" cy="40" r="30" fill="none" stroke="var(--border)" strokeWidth="8" opacity="0.3" />
                    <circle cx="40" cy="40" r="30" fill="none" stroke="var(--success)" strokeWidth="8" strokeLinecap="round"
                      strokeDasharray={`${(cT / tasks.length) * 188.5} 188.5`}
                      style={{ transition: 'all 0.6s ease' }} />
                    {todoCount > 0 && (
                      <circle cx="40" cy="40" r="30" fill="none" stroke="var(--warning)" strokeWidth="8" strokeLinecap="round"
                        strokeDasharray={`${(todoCount / tasks.length) * 188.5} 188.5`}
                        strokeDashoffset={-(cT / tasks.length) * 188.5}
                        style={{ transition: 'all 0.6s ease' }} />
                    )}
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: 16, fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{pct}%</span>
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--success)' }} />
                    <span style={{ fontSize: 12 }}>Done ({cT})</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--warning)' }} />
                    <span style={{ fontSize: 12 }}>To Do ({todoCount})</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Separator */}
          {tasks.length > 0 && <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0 16px' }} />}

          {/* Focus Mode */}
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
              <Zap size={14} color="#f59e0b" />
              <h3 style={{ fontSize: 13, fontWeight: 700 }}>Focus Mode</h3>
              <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto' }}>Next 48h</span>
            </div>
            {focusTasks.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: 12 }}>No urgent tasks due soon</p>
            ) : focusTasks.map((t, i) => {
              const due = new Date(t.due_date);
              const hoursLeft = Math.max(0, Math.round((due - now) / 3600000));
              return (
                <div key={t.task_id} data-testid={`focus-task-${i}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < focusTasks.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: priorityConfig[t.priority]?.color || 'var(--accent)', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</p>
                    <p style={{ fontSize: 10, color: hoursLeft < 12 ? 'var(--error)' : 'var(--text-muted)' }}>
                      {hoursLeft < 1 ? 'Due now' : `${hoursLeft}h left`}
                    </p>
                  </div>
                  {t.assigned_to && (
                    <span title={t.assigned_to} style={{
                      fontSize: 10, color: 'var(--text-muted)', maxWidth: 80,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                    }}>{t.assigned_to}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   ADD TASK MODAL (Premium with auto-focus + AI Reminder toggle)
   ═══════════════════════════════════════════════════ */
function CalendarNavPopover({ calYear, calMo, setCalViewDate, isCurrentMonth }) {
  const [showPicker, setShowPicker] = useState(null); // 'month' | 'year' | null
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setShowPicker(null); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const yearRange = Array.from({ length: 21 }, (_, i) => currentYear - 5 + i); // -5 to +15

  return (
    <div ref={ref} style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, justifyContent: 'center', position: 'relative' }}>
      {/* Month Button */}
      <button data-testid="cal-month-btn" type="button"
        onClick={() => setShowPicker(showPicker === 'month' ? null : 'month')}
        style={{
          background: showPicker === 'month' ? 'var(--accent-soft)' : 'transparent',
          border: 'none', cursor: 'pointer', padding: '3px 8px', borderRadius: 6,
          fontSize: 13, fontWeight: 700, color: showPicker === 'month' ? 'var(--accent)' : 'var(--text)',
          transition: 'all 0.15s'
        }}
        onMouseEnter={e => { if (showPicker !== 'month') e.currentTarget.style.color = 'var(--accent)'; }}
        onMouseLeave={e => { if (showPicker !== 'month') e.currentTarget.style.color = 'var(--text)'; }}>
        {months[calMo]}
      </button>
      {/* Year Button */}
      <button data-testid="cal-year-btn" type="button"
        onClick={() => setShowPicker(showPicker === 'year' ? null : 'year')}
        style={{
          background: showPicker === 'year' ? 'var(--accent-soft)' : 'transparent',
          border: 'none', cursor: 'pointer', padding: '3px 8px', borderRadius: 6,
          fontSize: 13, fontWeight: 700, color: showPicker === 'year' ? 'var(--accent)' : 'var(--text)',
          transition: 'all 0.15s'
        }}
        onMouseEnter={e => { if (showPicker !== 'year') e.currentTarget.style.color = 'var(--accent)'; }}
        onMouseLeave={e => { if (showPicker !== 'year') e.currentTarget.style.color = 'var(--text)'; }}>
        {calYear}
      </button>

      {/* Month Grid Popover (3x4) */}
      {showPicker === 'month' && (
        <div data-testid="month-grid-popover" style={{
          position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)',
          marginTop: 6, zIndex: 100, padding: 10, borderRadius: 12,
          background: 'var(--surface)', border: '1px solid var(--border)',
          backdropFilter: 'blur(20px)', boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
          minWidth: 180
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
            {months.map((m, i) => {
              const isActive = calMo === i;
              const isCurrent = currentMonth === i && calYear === currentYear;
              return (
                <button key={m} data-testid={`month-opt-${i}`} type="button"
                  onClick={() => { setCalViewDate(new Date(calYear, i, 1)); setShowPicker(null); }}
                  style={{
                    padding: '7px 4px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontSize: 11, fontWeight: isActive || isCurrent ? 700 : 500,
                    background: isActive ? 'var(--accent)' : isCurrent ? 'var(--accent-soft)' : 'transparent',
                    color: isActive ? 'white' : isCurrent ? 'var(--accent)' : 'var(--text)',
                    transition: 'all 0.12s',
                    boxShadow: isActive ? '0 0 8px rgba(59,130,246,0.4)' : 'none',
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--surface-hover)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = isCurrent ? 'var(--accent-soft)' : 'transparent'; }}>
                  {m}
                </button>
              );
            })}
          </div>
          {!isCurrentMonth && (
            <button type="button" data-testid="month-today-shortcut"
              onClick={() => { setCalViewDate(new Date()); setShowPicker(null); }}
              style={{
                width: '100%', marginTop: 6, padding: '5px 0', borderRadius: 6,
                border: '1px solid var(--border)', background: 'transparent',
                color: 'var(--accent)', fontSize: 10, fontWeight: 600, cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-soft)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              Jump to Today
            </button>
          )}
        </div>
      )}

      {/* Year Picker Popover */}
      {showPicker === 'year' && (
        <div data-testid="year-grid-popover" style={{
          position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)',
          marginTop: 6, zIndex: 100, padding: 10, borderRadius: 12,
          background: 'var(--surface)', border: '1px solid var(--border)',
          backdropFilter: 'blur(20px)', boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
          minWidth: 180, maxHeight: 220, overflowY: 'auto'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
            {yearRange.map(y => {
              const isActive = calYear === y;
              const isCurrent = currentYear === y;
              return (
                <button key={y} data-testid={`year-opt-${y}`} type="button"
                  onClick={() => { setCalViewDate(new Date(y, calMo, 1)); setShowPicker(null); }}
                  style={{
                    padding: '7px 4px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontSize: 11, fontWeight: isActive || isCurrent ? 700 : 500,
                    background: isActive ? 'var(--accent)' : isCurrent ? 'var(--accent-soft)' : 'transparent',
                    color: isActive ? 'white' : isCurrent ? 'var(--accent)' : 'var(--text)',
                    transition: 'all 0.12s',
                    boxShadow: isActive ? '0 0 8px rgba(59,130,246,0.4)' : 'none',
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--surface-hover)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = isCurrent ? 'var(--accent-soft)' : 'transparent'; }}>
                  {y}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function DatePickerDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    if (value) return new Date(value + 'T00:00:00');
    return new Date();
  });
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const today = new Date();

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const selectDay = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    onChange(dateStr);
    setOpen(false);
  };

  const displayText = value
    ? new Date(value + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Select date';

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" data-testid="task-due-date-input" onClick={() => setOpen(!open)}
        className="ec-input" style={{
          width: '100%', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', color: value ? 'var(--text)' : 'var(--text-muted)',
          paddingRight: 36, position: 'relative'
        }}>
        <span>{displayText}</span>
        <CalendarDays size={15} style={{
          position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
          color: '#3B82F6', cursor: 'pointer', transition: 'all 0.2s',
          filter: 'drop-shadow(0 0 3px rgba(59,130,246,0.3))'
        }}
        onMouseEnter={e => e.currentTarget.style.filter = 'drop-shadow(0 0 8px rgba(59,130,246,0.6))'}
        onMouseLeave={e => e.currentTarget.style.filter = 'drop-shadow(0 0 3px rgba(59,130,246,0.3))'} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, zIndex: 999,
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12,
          boxShadow: '0 12px 32px rgba(0,0,0,0.4)', padding: 12, backdropFilter: 'blur(16px)',
          minWidth: 240
        }}>
          {/* Month nav */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <button type="button" onClick={prevMonth}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
              <ChevronDown size={14} style={{ transform: 'rotate(90deg)' }} />
            </button>
            <span style={{ fontSize: 12, fontWeight: 700 }}>
              {new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <button type="button" onClick={nextMonth}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
              <ChevronDown size={14} style={{ transform: 'rotate(-90deg)' }} />
            </button>
          </div>
          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, textAlign: 'center' }}>
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
              <span key={d} style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 600, padding: 3 }}>{d}</span>
            ))}
            {Array.from({ length: firstDay }, (_, i) => <span key={`e-${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = value === dateStr;
              const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
              return (
                <button key={day} type="button" onClick={() => selectDay(day)}
                  style={{
                    fontSize: 11, padding: '5px 0', borderRadius: 6, border: 'none', cursor: 'pointer',
                    fontWeight: isSelected || isToday ? 700 : 400,
                    background: isSelected ? 'var(--accent)' : isToday ? 'var(--accent-soft)' : 'transparent',
                    color: isSelected ? 'white' : isToday ? 'var(--accent)' : 'var(--text)',
                    transition: 'all 0.12s'
                  }}>{day}</button>
              );
            })}
          </div>
          {/* Clear + Today shortcuts */}
          <div style={{ display: 'flex', gap: 6, marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
            <button type="button" onClick={() => { const t = new Date(); selectDay(t.getDate()); setViewDate(t); }}
              style={{ flex: 1, fontSize: 10, fontWeight: 600, padding: '5px 0', borderRadius: 6, border: '1px solid var(--border)', background: 'transparent', color: 'var(--accent)', cursor: 'pointer' }}>
              Today
            </button>
            {value && (
              <button type="button" onClick={() => { onChange(''); setOpen(false); }}
                style={{ flex: 1, fontSize: 10, fontWeight: 600, padding: '5px 0', borderRadius: 6, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}>
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function AddTaskModal({ tf, setTf, onSubmit, onCancel }) {
  const titleRef = useRef(null);
  const [local, setLocal] = useState({ ...tf });
  const hasFocused = useRef(false);

  useEffect(() => {
    if (!hasFocused.current) { titleRef.current?.focus(); hasFocused.current = true; }
  }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onCancel]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(local);
  };

  return (
    <form onSubmit={handleSubmit} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); handleSubmit(e); } }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
          <CheckSquare size={18} />
        </div>
        <div>
          <h3 data-testid="add-task-modal-title" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.2 }}>Add Task</h3>
          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Create a new milestone for your event</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <label className="ec-label">Title</label>
          <input ref={titleRef} data-testid="task-title-input" className="ec-input" value={local.title}
            onChange={e => setLocal({...local, title: e.target.value})} required placeholder="e.g. Finalize seating chart" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label className="ec-label">Due Date</label>
            <DatePickerDropdown value={local.due_date} onChange={(d) => setLocal({...local, due_date: d})} />
          </div>
          <div>
            <label className="ec-label">Priority</label>
            <div style={{ display: 'flex', gap: 4 }}>
              {PRIORITY_OPTIONS.map(p => {
                const active = local.priority === p;
                const colors = { urgent: 'var(--error)', high: '#f59e0b', medium: 'var(--accent)', low: 'var(--text-muted)' };
                return (
                  <button key={p} type="button" data-testid={`priority-btn-${p}`}
                    onClick={() => setLocal({...local, priority: p})}
                    style={{
                      flex: 1, padding: '6px 0', borderRadius: 8, fontSize: 10, fontWeight: 600, cursor: 'pointer',
                      textTransform: 'capitalize', border: `1.5px solid ${active ? colors[p] : 'var(--border)'}`,
                      background: active ? `${colors[p]}18` : 'transparent', color: active ? colors[p] : 'var(--text-muted)',
                      transition: 'all 0.15s'
                    }}>{p}</button>
                );
              })}
            </div>
          </div>
        </div>
        <div>
          <label className="ec-label">Assigned To</label>
          <input data-testid="task-assigned-input" className="ec-input" value={local.assigned_to}
            onChange={e => setLocal({...local, assigned_to: e.target.value})} placeholder="e.g. Vamshi" />
        </div>

        {/* AI Reminder Toggle */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-subtle)',
          background: local.ai_reminder ? '#8b5cf615' : 'transparent', transition: 'all 0.15s'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bell size={14} color={local.ai_reminder ? '#8b5cf6' : 'var(--text-muted)'} />
            <div>
              <p style={{ fontSize: 12, fontWeight: 600 }}>AI Reminder</p>
              <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>Email reminder 24h before deadline</p>
            </div>
          </div>
          <button type="button" data-testid="ai-reminder-toggle"
            onClick={() => setLocal({...local, ai_reminder: !local.ai_reminder})}
            style={{
              width: 40, height: 22, borderRadius: 11, border: 'none', cursor: 'pointer', position: 'relative',
              background: local.ai_reminder ? '#8b5cf6' : 'var(--border)', transition: 'background 0.2s'
            }}>
            <div style={{
              width: 16, height: 16, borderRadius: '50%', background: 'white', position: 'absolute', top: 3,
              left: local.ai_reminder ? 21 : 3, transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
            }} />
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'center', marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Enter to add · Esc to cancel</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={onCancel} className="ec-btn ec-btn-secondary">Cancel</button>
          <button type="submit" data-testid="modal-submit-btn" className="ec-btn ec-btn-primary"><Plus size={14} /> Add Task</button>
        </div>
      </div>
    </form>
  );
}

/* ═══════════════════════════════════════════════════
   SEATING TAB (Interactive with edit modal, search & assign)
   ═══════════════════════════════════════════════════ */
function SeatingTab({ seating, guests, unassignedGuests, editingTable, setEditingTable, assigningTable, setAssigningTable,
  seatAssignSearch, setSeatAssignSearch, patchTable, assignGuest, unassignGuest, onAdd, onDelete }) {

  const filteredGuests = unassignedGuests.filter(g =>
    g.name.toLowerCase().includes(seatAssignSearch.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700 }}>Seating Plan ({seating.length} tables)</h2>
        <button data-testid="add-table-btn" onClick={onAdd} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Table</button>
      </div>

      {seating.length === 0 ? (
        <EmptyState icon={<Armchair size={32} />} title="No tables yet" desc="Create seating tables and assign guests to them." />
      ) : (
        <div className="ec-floor-plan">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
            {seating.map(t => {
              const isEditing = editingTable === t.table_id;
              const isAssigning = assigningTable === t.table_id;
              const occupancy = (t.guests?.length || 0) / (t.capacity || 1);
              const shapeClass = t.shape === 'round' || t.shape === 'oval' ? 'ec-table-round' : 'ec-table-rect';

              return (
                <motion.div key={t.table_id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  data-testid={`seating-card-${t.table_id}`}
                  className="ec-glass" style={{ borderRadius: 16, overflow: 'hidden' }}>

                  {/* Table visual */}
                  <div style={{ padding: 20, textAlign: 'center', borderBottom: '1px solid var(--border-subtle)' }}>
                    <div className={shapeClass} style={{
                      width: t.shape === 'rectangle' ? 100 : 80, height: 80,
                      background: `linear-gradient(135deg, var(--accent-soft), var(--surface-hover))`,
                      border: `2px solid ${occupancy >= 1 ? 'var(--success)' : occupancy > 0.5 ? 'var(--warning)' : 'var(--border)'}`,
                      margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'
                    }}>
                      {isEditing ? (
                        <input className="ec-inline-edit" defaultValue={t.table_name} autoFocus
                          style={{ textAlign: 'center', fontWeight: 700, fontSize: 13, background: 'transparent', width: '90%' }}
                          onBlur={e => { patchTable(t.table_id, { table_name: e.target.value }); setEditingTable(null); }} />
                      ) : (
                        <p style={{ fontWeight: 700, fontSize: 14 }}>{t.table_name}</p>
                      )}
                      <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>{t.guests?.length || 0}/{t.capacity}</p>
                    </div>

                    {/* Shape & capacity editing */}
                    {isEditing && (
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
                        <select className="ec-inline-edit" defaultValue={t.shape} style={{ width: 90, textAlign: 'center', fontSize: 11 }}
                          onChange={e => patchTable(t.table_id, { shape: e.target.value })}>
                          {TABLE_SHAPES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <input className="ec-inline-edit" type="number" defaultValue={t.capacity} style={{ width: 50, textAlign: 'center', fontSize: 11 }}
                          onBlur={e => patchTable(t.table_id, { capacity: parseInt(e.target.value) || 8 })} />
                      </div>
                    )}
                  </div>

                  {/* Assigned guests */}
                  <div style={{ padding: 14 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
                      {(t.guests || []).map((g, i) => (
                        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'var(--surface-hover)', borderRadius: 6, padding: '3px 8px', fontSize: 11 }}>
                          {g}
                          <button data-testid={`unassign-${t.table_id}-${i}`} onClick={() => unassignGuest(t.table_id, g)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0, lineHeight: 1 }}>
                            <X size={10} />
                          </button>
                        </span>
                      ))}
                      {(!t.guests || t.guests.length === 0) && <span style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic' }}>No guests assigned</span>}
                    </div>

                    {/* Search & assign */}
                    {isAssigning && (
                      <div style={{ marginBottom: 10 }}>
                        <div style={{ position: 'relative', marginBottom: 6 }}>
                          <Search size={12} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                          <input data-testid={`seat-search-${t.table_id}`}
                            className="ec-input" placeholder="Search guests..."
                            value={seatAssignSearch} onChange={e => setSeatAssignSearch(e.target.value)}
                            style={{ paddingLeft: 26, fontSize: 11, padding: '5px 8px 5px 26px' }} autoFocus />
                        </div>
                        <div style={{ maxHeight: 120, overflowY: 'auto' }}>
                          {filteredGuests.length === 0 ? (
                            <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: 8 }}>No unassigned guests found</p>
                          ) : filteredGuests.map(g => (
                            <button key={g.guest_id} data-testid={`assign-guest-${g.guest_id}-to-${t.table_id}`}
                              onClick={() => assignGuest(t.table_id, g.name)}
                              style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', padding: '5px 8px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12, borderRadius: 4, color: 'var(--text)' }}
                              onMouseEnter={e => e.target.style.background = 'var(--surface-hover)'}
                              onMouseLeave={e => e.target.style.background = 'transparent'}>
                              <UserPlus size={12} color="var(--accent)" /> {g.name}
                              <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto' }}>{g.rsvp_status}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                      <button data-testid={`assign-btn-${t.table_id}`}
                        onClick={() => { setAssigningTable(isAssigning ? null : t.table_id); setSeatAssignSearch(''); }}
                        className="ec-btn ec-btn-ghost" style={{ fontSize: 11, padding: '4px 10px' }}>
                        {isAssigning ? <><X size={11} /> Close</> : <><UserPlus size={11} /> Assign</>}
                      </button>
                      <button data-testid={`edit-table-${t.table_id}`}
                        onClick={() => setEditingTable(isEditing ? null : t.table_id)}
                        className="ec-btn ec-btn-ghost" style={{ fontSize: 11, padding: '4px 10px' }}>
                        {isEditing ? <><Save size={11} /> Done</> : <><Edit3 size={11} /> Edit</>}
                      </button>
                      <button onClick={() => onDelete(t.table_id)}
                        className="ec-btn ec-btn-ghost" style={{ fontSize: 11, padding: '4px 10px', color: 'var(--error)' }}>
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   ADD TABLE MODAL (Premium)
   ═══════════════════════════════════════════════════ */
function AddTableModal({ sf, setSf, onSubmit, onCancel }) {
  const nameRef = useRef(null);
  const hasFocused = useRef(false);
  const [local, setLocal] = useState({ ...sf });
  const qty = local.quantity || 1;

  useEffect(() => {
    if (!hasFocused.current) { nameRef.current?.focus(); hasFocused.current = true; }
  }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onCancel]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(local);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const shapes = [
    { id: 'round', icon: <Circle size={18} />, label: 'Round' },
    { id: 'rectangle', icon: <RectangleHorizontal size={18} />, label: 'Rectangular' },
  ];

  const previewNames = qty > 1
    ? Array.from({ length: Math.min(qty, 4) }, (_, i) => `${local.table_name || 'Table'} ${i + 1}`).join(', ') + (qty > 4 ? `, ... +${qty - 4} more` : '')
    : null;

  return (
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
          <Armchair size={18} />
        </div>
        <div>
          <h3 data-testid="add-table-modal-title" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.2 }}>Add Table{qty > 1 ? 's' : ''}</h3>
          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Configure and add to your floor plan</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Name + Quantity */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: 10 }}>
          <div>
            <label className="ec-label">Table Name</label>
            <input ref={nameRef} data-testid="table-name-input" className="ec-input" value={local.table_name}
              onChange={e => setLocal({ ...local, table_name: e.target.value })} required placeholder="e.g. Head Table" />
          </div>
          <div>
            <label className="ec-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Hash size={10} /> Qty</label>
            <input data-testid="table-quantity-input" className="ec-input" type="number" min={1} max={50}
              value={local.quantity} onChange={e => setLocal({ ...local, quantity: Math.max(1, parseInt(e.target.value) || 1) })}
              style={{ textAlign: 'center' }} />
          </div>
        </div>

        {/* Batch preview */}
        {previewNames && (
          <div data-testid="batch-preview" style={{ background: 'var(--accent-soft)', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: 'var(--accent)', fontWeight: 500 }}>
            Creates: {previewNames}
          </div>
        )}

        {/* Shape Toggles */}
        <div>
          <label className="ec-label">Shape</label>
          <div data-testid="shape-toggle-group" style={{ display: 'flex', gap: 8 }}>
            {shapes.map(s => {
              const active = local.shape === s.id;
              return (
                <button key={s.id} type="button" data-testid={`shape-toggle-${s.id}`}
                  onClick={() => setLocal({ ...local, shape: s.id })}
                  style={{
                    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                    padding: '14px 12px', borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s',
                    background: active ? 'var(--accent-soft)' : 'var(--bg)',
                    border: `2px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                    color: active ? 'var(--accent)' : 'var(--text-muted)',
                    boxShadow: active ? '0 0 0 3px var(--accent-soft)' : 'none',
                  }}>
                  {s.icon}
                  <span style={{ fontSize: 11, fontWeight: active ? 600 : 400 }}>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Capacity */}
        <div>
          <label className="ec-label">Seats per Table</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" onClick={() => setLocal({ ...local, capacity: Math.max(1, local.capacity - 1) })}
              className="ec-btn ec-btn-secondary" style={{ width: 36, height: 36, padding: 0, justifyContent: 'center', borderRadius: 10, fontSize: 16, fontWeight: 700 }}>−</button>
            <input data-testid="table-capacity-input" className="ec-input" type="number" min={1}
              value={local.capacity} onChange={e => setLocal({ ...local, capacity: Math.max(1, parseInt(e.target.value) || 8) })}
              style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 700, flex: 1 }} />
            <button type="button" onClick={() => setLocal({ ...local, capacity: local.capacity + 1 })}
              className="ec-btn ec-btn-secondary" style={{ width: 36, height: 36, padding: 0, justifyContent: 'center', borderRadius: 10, fontSize: 16, fontWeight: 700 }}>+</button>
          </div>
          <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, textAlign: 'center' }}>Industry standard: 8 seats</p>
        </div>

        {/* Mini preview */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0' }}>
          <div style={{
            width: local.shape === 'rectangle' ? 72 : 56, height: 56,
            borderRadius: local.shape === 'round' ? '50%' : 10,
            background: 'var(--accent-soft)', border: '2px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
            transition: 'all 0.3s ease',
          }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>{local.table_name || '...'}</span>
            <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>0/{local.capacity}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'center', marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Enter to add · Esc to cancel</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={onCancel} className="ec-btn ec-btn-secondary">Cancel</button>
          <button type="submit" data-testid="modal-submit-btn" className="ec-btn ec-btn-primary">
            <Plus size={14} /> Add {qty > 1 ? `${qty} Tables` : 'Table'}
          </button>
        </div>
      </div>
    </form>
  );
}

/* ═══════════════════════════════════════════════════
   MEAL COMBO INPUT (preset options + custom typing)
   ═══════════════════════════════════════════════════ */
function MealCombo({ value, onChange, style, testId, className }) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState('');
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef(null);
  const dropRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target) && dropRef.current && !dropRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = () => {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const dropUp = rect.bottom + 220 > window.innerHeight;
      setPos({
        top: dropUp ? rect.top - 4 : rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 170),
        dropUp
      });
    }
    setOpen(!open);
  };

  const isCustom = value && !MEAL_OPTIONS.includes(value);

  return (
    <div style={{ position: 'relative', ...style }}>
      <div ref={triggerRef} data-testid={testId}
        onClick={toggle}
        className={className || 'ec-inline-edit'}
        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4, minWidth: 100, fontSize: 12, padding: '4px 8px' }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {value || 'Select meal'}
        </span>
        <ChevronDown size={10} style={{ flexShrink: 0, color: 'var(--text-muted)', transition: 'transform 0.15s', transform: open ? 'rotate(180deg)' : 'none' }} />
      </div>
      {open && ReactDOM.createPortal(
        <div ref={dropRef} style={{
          position: 'fixed', zIndex: 9999,
          top: pos.dropUp ? undefined : pos.top,
          bottom: pos.dropUp ? (window.innerHeight - pos.top) : undefined,
          left: pos.left, width: pos.width,
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10,
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)', overflow: 'hidden'
        }}>
          <div style={{ padding: '6px 8px', borderBottom: '1px solid var(--border-subtle)' }}>
            <input data-testid={testId ? `${testId}-custom` : undefined}
              placeholder="Type custom meal..."
              value={custom} onChange={e => setCustom(e.target.value)} autoFocus
              onKeyDown={e => { if (e.key === 'Enter' && custom.trim()) { onChange(custom.trim()); setCustom(''); setOpen(false); } if (e.key === 'Escape') setOpen(false); }}
              style={{ fontSize: 12, padding: '5px 8px', border: 'none', background: 'transparent', width: '100%', outline: 'none', color: 'var(--text)', fontFamily: 'var(--font)' }} />
          </div>
          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            <button type="button" onClick={() => { onChange(''); setOpen(false); }}
              style={{ display: 'block', width: '100%', padding: '7px 12px', border: 'none', background: !value ? 'var(--accent-soft)' : 'transparent', cursor: 'pointer', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontFamily: 'var(--font)' }}>
              No preference
            </button>
            {MEAL_OPTIONS.map(m => (
              <button type="button" key={m} onClick={() => { onChange(m); setOpen(false); }}
                style={{ display: 'block', width: '100%', padding: '7px 12px', border: 'none', background: value === m ? 'var(--accent-soft)' : 'transparent', cursor: 'pointer', fontSize: 12, textAlign: 'left', color: 'var(--text)', fontWeight: value === m ? 600 : 400, fontFamily: 'var(--font)' }}
                onMouseEnter={e => { if (value !== m) e.currentTarget.style.background = 'var(--surface-hover)'; }}
                onMouseLeave={e => { if (value !== m) e.currentTarget.style.background = 'transparent'; }}>
                {m}
              </button>
            ))}
          </div>
          {isCustom && (
            <div style={{ padding: '5px 12px', borderTop: '1px solid var(--border-subtle)', background: 'var(--accent-soft)' }}>
              <span style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>Custom: {value}</span>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   HELPER COMPONENTS
   ═══════════════════════════════════════════════════ */
function CrudTab({ title, items, onAdd, onDelete, cols, renderRow, idKey }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700 }}>{title} ({items.length})</h2>
        <button data-testid={`add-${title.toLowerCase().replace(' ', '-')}-btn`} onClick={onAdd} className="ec-btn ec-btn-primary"><Plus size={14} /> Add</button>
      </div>
      {items.length === 0 ? (
        <EmptyState icon={<Package size={32} />} title={`No ${title.toLowerCase()} yet`} desc={`Add your first ${title.toLowerCase().slice(0, -1)} to get started.`} />
      ) : (
        <div className="ec-glass" style={{ overflow: 'hidden', borderRadius: 14 }}>
          <table className="ec-table"><thead><tr>{cols.map(c => <th key={c}>{c}</th>)}<th></th></tr></thead><tbody>
            {items.map(item => <tr key={item[idKey]}>{renderRow(item)}<td><button onClick={() => onDelete(item[idKey])} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><Trash2 size={13} /></button></td></tr>)}
          </tbody></table>
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon, title, desc }) {
  return (
    <div className="ec-glass" style={{ borderRadius: 20, padding: '48px 24px', textAlign: 'center' }}>
      <div style={{ color: 'var(--text-muted)', opacity: 0.4, marginBottom: 14 }}>{icon}</div>
      <p style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{title}</p>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{desc}</p>
    </div>
  );
}

function ModalForm({ title, children, onSubmit, onCancel }) {
  return (
    <form onSubmit={onSubmit}>
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>{title}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 18 }}>
        <button type="button" onClick={onCancel} className="ec-btn ec-btn-secondary">Cancel</button>
        <button type="submit" data-testid="modal-submit-btn" className="ec-btn ec-btn-primary">Add</button>
      </div>
    </form>
  );
}

function FI({ l, v, s, t = 'text', r, tid }) {
  return <div><label className="ec-label">{l}</label><input data-testid={tid} className="ec-input" type={t} value={v} onChange={e => s(e.target.value)} required={r} /></div>;
}

function FS({ l, v, s, opts, tid }) {
  return <div><label className="ec-label">{l}</label><select data-testid={tid} className="ec-input" value={v} onChange={e => s(e.target.value)}>{opts.map(o => <option key={o} value={o}>{typeof o === 'string' ? (o || 'None') : o}</option>)}</select></div>;
}


function AddBudgetModal({ bf, onSubmit, onCancel }) {
  const [local, setLocal] = useState({ ...bf });
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onCancel]);
  const handleSubmit = (e) => { e.preventDefault(); onSubmit(local); };
  return (
    <form onSubmit={handleSubmit}>
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Add Budget Item</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <FS l="Category" v={local.category} s={v => setLocal({...local, category: v})} opts={BUDGET_CATS} tid="budget-category-select" />
          <FI l="Description" v={local.description} s={v => setLocal({...local, description: v})} r tid="budget-description-input" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <FI l="Estimated" v={local.estimated_cost} s={v => setLocal({...local, estimated_cost: parseFloat(v) || 0})} t="number" tid="budget-estimated-input" />
          <FI l="Actual" v={local.actual_cost} s={v => setLocal({...local, actual_cost: parseFloat(v) || 0})} t="number" tid="budget-actual-input" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <FI l="Amount Paid" v={local.amount_paid} s={v => setLocal({...local, amount_paid: parseFloat(v) || 0})} t="number" tid="budget-paid-input" />
          <FS l="Payment Method" v={local.payment_method} s={v => setLocal({...local, payment_method: v})} opts={PAYMENT_METHODS} tid="budget-payment-method-select" />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 18 }}>
        <button type="button" onClick={onCancel} className="ec-btn ec-btn-secondary">Cancel</button>
        <button type="submit" data-testid="modal-submit-btn" className="ec-btn ec-btn-primary">Add</button>
      </div>
    </form>
  );
}

function AddGuestModal({ gf, onSubmit, onCancel }) {
  const [local, setLocal] = useState({ ...gf });
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onCancel]);
  const handleSubmit = (e) => { e.preventDefault(); onSubmit(local); };
  return (
    <form onSubmit={handleSubmit}>
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Add Guest</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <FI l="Name" v={local.name} s={v => setLocal({...local, name: v})} r tid="guest-name-input" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <FI l="Email" v={local.email} s={v => setLocal({...local, email: v})} tid="guest-email-input" />
          <FI l="Phone" v={local.phone} s={v => setLocal({...local, phone: v})} tid="guest-phone-input" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <FS l="RSVP" v={local.rsvp_status} s={v => setLocal({...local, rsvp_status: v})} opts={RSVP_OPTIONS} tid="guest-rsvp-select" />
          <div>
            <label className="ec-label">Meal</label>
            <MealCombo testId="guest-meal-select" value={local.meal_preference} onChange={v => setLocal({...local, meal_preference: v})} className="ec-input" />
          </div>
        </div>
        <FI l="Notes / Allergies" v={local.notes} s={v => setLocal({...local, notes: v})} tid="guest-notes-input" />
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <label className="ec-label" style={{ margin: 0 }}>Additional Guests</label>
            <button type="button" data-testid="add-dependent-btn"
              onClick={() => setLocal({...local, dependents: [...local.dependents, { name: '', meal_preference: '', rsvp_status: 'pending' }]})}
              style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: '1px dashed var(--accent)', borderRadius: 6, padding: '3px 10px', fontSize: 11, color: 'var(--accent)', cursor: 'pointer' }}>
              <UserPlus size={11} /> Add Guest
            </button>
          </div>
          {local.dependents.map((dep, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 28px', gap: 8, paddingLeft: 14, borderLeft: '2px solid var(--accent-soft)', marginBottom: 6 }}>
              <input data-testid={`dependent-name-${i}`} className="ec-input" placeholder="Guest name" value={dep.name}
                onChange={e => { const d = [...local.dependents]; d[i] = {...d[i], name: e.target.value}; setLocal({...local, dependents: d}); }} />
              <MealCombo testId={`dependent-meal-${i}`} value={dep.meal_preference || ''}
                onChange={v => { const d = [...local.dependents]; d[i] = {...d[i], meal_preference: v}; setLocal({...local, dependents: d}); }}
                className="ec-input" />
              <button type="button" onClick={() => { const d = [...local.dependents]; d.splice(i, 1); setLocal({...local, dependents: d}); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)', padding: 0 }}><X size={14} /></button>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 18 }}>
        <button type="button" onClick={onCancel} className="ec-btn ec-btn-secondary">Cancel</button>
        <button type="submit" data-testid="modal-submit-btn" className="ec-btn ec-btn-primary">Add</button>
      </div>
    </form>
  );
}
