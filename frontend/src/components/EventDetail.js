import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, useAuth } from '../App';
import { useCurrency, CURRENCIES } from './CurrencyContext';
import { motion } from 'framer-motion';
import PortalTab from './PortalTab';
import NudgeTab from './NudgeTab';
import OverviewTab from './tabs/OverviewTab';
import VendorsTab, { AddVendorModal } from './tabs/VendorsTab';
import BudgetTab, { AddBudgetModal } from './tabs/BudgetTab';
import GuestsTab, { AddGuestModal } from './tabs/GuestsTab';
import TimelineTab, { AddTaskModal } from './tabs/TimelineTab';
import SeatingTab, { AddTableModal } from './tabs/SeatingTab';
import {
  ArrowLeft, LayoutDashboard, Users, DollarSign, CheckSquare,
  Armchair, Link2, Bell, Crown, Edit3, X, Save, Clock, MapPin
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

export default function EventDetail() {
  const { eventId } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const { fmt: globalFmt } = useCurrency();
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
  const [bf] = useState({ category: 'Venue', description: '', estimated_cost: 0, actual_cost: 0, amount_paid: 0, payment_method: '', notes: '' });
  const [gf] = useState({ name: '', email: '', phone: '', rsvp_status: 'pending', meal_preference: '', dependents: [], notes: '' });
  const [tf, setTf] = useState({ title: '', description: '', due_date: '', priority: 'medium', status: 'pending', assigned_to: '', ai_reminder: false });
  const [sf, setSf] = useState({ table_name: '', capacity: 8, shape: 'round', quantity: 1, guests: [], notes: '' });
  const loadSavedVendors = async () => {
    try { const sv = await api.get('/api/vendors/saved'); setSavedVendors(sv); } catch {}
  };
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

  const patchVendor = async (vendorId, updates) => {
    try {
      const result = await api.patch(`/api/events/${eventId}/vendors/${vendorId}`, updates);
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

  const addBudgetItem = async (data) => { await api.post(`/api/events/${eventId}/budget`, data); setModal(null); load(); toast.success('Budget item added'); };
  const addGuest = async (data) => { await api.post(`/api/events/${eventId}/guests`, { ...data, plus_one: data.dependents.length > 0 }); setModal(null); load(); toast.success('Guest added'); };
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

  const patchTask = async (taskId, updates) => {
    try { await api.patch(`/api/events/${eventId}/tasks/${taskId}`, updates); load(); }
    catch (e) { toast.error(e.message); }
  };

  const patchGuest = async (guestId, updates) => {
    try { await api.patch(`/api/events/${eventId}/guests/${guestId}`, updates); load(); }
    catch (e) { toast.error(e.message); }
  };

  const patchBudget = async (itemId, updates) => {
    try { await api.patch(`/api/events/${eventId}/budget/${itemId}`, updates); load(); }
    catch (e) { toast.error(e.message); }
  };

  const patchTable = async (tableId, updates) => {
    try { await api.patch(`/api/events/${eventId}/seating/${tableId}`, updates); load(); }
    catch (e) { toast.error(e.message); }
  };

  const assignGuest = async (tableId, guestName) => {
    try {
      await api.post(`/api/events/${eventId}/seating/${tableId}/assign`, { guest_name: guestName });
      setSeatAssignSearch('');
      load();
      toast.success(`${guestName} assigned`);
    } catch (e) { toast.error(e.message); }
  };

  const unassignGuest = async (tableId, guestName) => {
    try { await api.post(`/api/events/${eventId}/seating/${tableId}/unassign`, { guest_name: guestName }); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (loading || !event) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="ec-loader" /></div>;

  const tE = budget.reduce((s, b) => s + (b.estimated_cost || 0), 0);
  const tA = budget.reduce((s, b) => s + (b.actual_cost || 0), 0);
  const tPaid = budget.reduce((s, b) => s + (b.amount_paid || 0), 0);
  const cG = guests.filter(g => g.rsvp_status === 'confirmed').length;
  const cT = tasks.filter(t => t.status === 'completed').length;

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

          {tab === 'overview' && <OverviewTab event={event} vendors={vendors} budget={budget} guests={guests} tasks={tasks} seating={seating} tE={tE} tA={tA} tPaid={tPaid} cG={cG} cT={cT} setTab={setTab} setModal={setModal} fmt={fmt} eventId={eventId} load={load} />}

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

          {tab === 'budget' && (
            <BudgetTab
              budget={budget} tE={tE} tA={tA} tPaid={tPaid} event={event}
              editingBudget={editingBudget} setEditingBudget={setEditingBudget}
              patchBudget={patchBudget} onAdd={() => setModal('budget')}
              onDelete={id => { api.del(`/api/events/${eventId}/budget/${id}`); load(); }}
              fmt={fmt} eventId={eventId} load={load}
            />
          )}

          {tab === 'guests' && (
            <GuestsTab
              guests={guests} cG={cG} event={event}
              editingGuest={editingGuest} setEditingGuest={setEditingGuest}
              expandedGuest={expandedGuest} setExpandedGuest={setExpandedGuest}
              patchGuest={patchGuest} onAdd={() => setModal('guest')}
              onDelete={id => { api.del(`/api/events/${eventId}/guests/${id}`); load(); }}
            />
          )}

          {tab === 'timeline' && (
            <TimelineTab tasks={tasks} cT={cT} event={event} toggleTask={toggleTask} patchTask={patchTask}
              onAdd={() => setModal('task')}
              onAddWithDate={(date) => { setTf(prev => ({ ...prev, due_date: date })); setModal('task'); }}
              onDelete={id => { api.del(`/api/events/${eventId}/tasks/${id}`); load(); }} />
          )}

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

          {tab === 'portal' && (
            <PortalTab eventId={eventId} magicLinks={magicLinks} load={load} isPro={isPro} event={event} />
          )}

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
