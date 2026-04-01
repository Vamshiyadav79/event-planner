import React, { useState } from 'react';
import { api } from '../../App';
import { motion } from 'framer-motion';
import {
  DollarSign, Plus, Edit3, Save, Trash2, Target,
  CircleDollarSign, Wallet, CreditCard, Package,
  MapPin, UtensilsCrossed, Music, Flower2, Camera, Truck, Users,
  FileText, ChevronDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import { EmptyState, FI, FS } from '../shared/FormHelpers';

const BUDGET_CATS = ['Venue', 'Catering', 'Entertainment', 'Decor', 'Photography', 'Transportation', 'Marketing', 'Staffing', 'Miscellaneous'];
const BUDGET_ICONS = {
  Venue: <MapPin size={14} />, Catering: <UtensilsCrossed size={14} />, Entertainment: <Music size={14} />,
  Decor: <Flower2 size={14} />, Photography: <Camera size={14} />, Transportation: <Truck size={14} />,
  Marketing: <CircleDollarSign size={14} />, Staffing: <Users size={14} />, Miscellaneous: <Package size={14} />,
};
const PAYMENT_METHODS = ['', 'Credit Card', 'Bank Transfer', 'Cash', 'Check', 'PayPal', 'Venmo', 'Other'];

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

export default function BudgetTab({ budget, tE, tA, tPaid, event, editingBudget, setEditingBudget, patchBudget, onAdd, onDelete, fmt, eventId, load }) {
  const remaining = tA - tPaid;
  const budgetCap = event.budget_total || tE || 1;
  const [editingTotal, setEditingTotal] = useState(false);
  const [totalValue, setTotalValue] = useState('');
  const [templateOpen, setTemplateOpen] = useState(false);
  const [templateLoading, setTemplateLoading] = useState(false);

  const saveTotalBudget = async () => {
    const val = parseFloat(totalValue);
    if (isNaN(val) || val < 0) return;
    try {
      await api.put(`/api/events/${eventId}`, { budget_total: val });
      load(); setEditingTotal(false);
      toast.success('Total budget updated');
    } catch (e) { toast.error(e.message); }
  };

  const applyTemplate = async (eventType) => {
    setTemplateLoading(true);
    try {
      const result = await api.post(`/api/events/${eventId}/apply-template`, { event_type: eventType });
      load();
      setTemplateOpen(false);
      toast.success(`Template applied: ${result.budget_added} budget items added (${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.total_estimated)} estimated)`);
    } catch (e) { toast.error(e.message); }
    finally { setTemplateLoading(false); }
  };

  const getBadgeColor = (item) => {
    const status = item.payment_status;
    if (status === 'paid') return 'ec-badge-green';
    if (status === 'partial') return 'ec-badge-yellow';
    if (status === 'unpaid') return 'ec-badge-red';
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
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* Apply Template Dropdown */}
          <div style={{ position: 'relative' }}>
            <button data-testid="apply-template-btn" onClick={() => setTemplateOpen(!templateOpen)}
              className="ec-btn ec-btn-secondary" disabled={templateLoading}
              style={{ display: 'flex', alignItems: 'center', gap: 5, opacity: templateLoading ? 0.6 : 1 }}>
              <FileText size={13} /> Template <ChevronDown size={11} style={{ transition: 'transform 0.15s', transform: templateOpen ? 'rotate(180deg)' : 'none' }} />
            </button>
            {templateOpen && (
              <div data-testid="template-dropdown" style={{
                position: 'absolute', right: 0, top: '100%', marginTop: 4, zIndex: 50,
                background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10,
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)', overflow: 'hidden', minWidth: 180,
              }}>
                <p style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', padding: '8px 12px 4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quick-Add by Event Type</p>
                {[
                  { type: 'wedding', label: 'Wedding', items: '8 items' },
                  { type: 'corporate', label: 'Corporate', items: '7 items' },
                  { type: 'birthday', label: 'Birthday', items: '6 items' },
                  { type: 'conference', label: 'Conference', items: '7 items' },
                  { type: 'social', label: 'Social', items: '5 items' },
                  { type: 'custom', label: 'Custom / Basic', items: '3 items' },
                ].map(t => (
                  <button key={t.type} data-testid={`template-option-${t.type}`}
                    onClick={() => applyTemplate(t.type)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                      width: '100%', padding: '8px 12px', border: 'none', background: 'transparent',
                      cursor: 'pointer', fontSize: 12, color: 'var(--text)', textAlign: 'left',
                      fontFamily: 'var(--font)', transition: 'background 0.1s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <span style={{ fontWeight: 500 }}>{t.label}</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{t.items}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button data-testid="add-budget-btn" onClick={onAdd} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Item</button>
        </div>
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

export function AddBudgetModal({ bf, onSubmit, onCancel }) {
  const [local, setLocal] = useState({ ...bf });
  React.useEffect(() => {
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
