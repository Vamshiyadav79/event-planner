import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Edit3, Save, Trash2, X, Search, UserPlus,
  Armchair, Circle, RectangleHorizontal, Hash
} from 'lucide-react';
import { EmptyState } from '../shared/FormHelpers';

const TABLE_SHAPES = ['round', 'rectangle', 'square', 'oval'];

export default function SeatingTab({ seating, guests, unassignedGuests, editingTable, setEditingTable, assigningTable, setAssigningTable,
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

export function AddTableModal({ sf, setSf, onSubmit, onCancel }) {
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

        {previewNames && (
          <div data-testid="batch-preview" style={{ background: 'var(--accent-soft)', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: 'var(--accent)', fontWeight: 500 }}>
            Creates: {previewNames}
          </div>
        )}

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

        <div>
          <label className="ec-label">Seats per Table</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" onClick={() => setLocal({ ...local, capacity: Math.max(1, local.capacity - 1) })}
              className="ec-btn ec-btn-secondary" style={{ width: 36, height: 36, padding: 0, justifyContent: 'center', borderRadius: 10, fontSize: 16, fontWeight: 700 }}>-</button>
            <input data-testid="table-capacity-input" className="ec-input" type="number" min={1}
              value={local.capacity} onChange={e => setLocal({ ...local, capacity: Math.max(1, parseInt(e.target.value) || 8) })}
              style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 700, flex: 1 }} />
            <button type="button" onClick={() => setLocal({ ...local, capacity: local.capacity + 1 })}
              className="ec-btn ec-btn-secondary" style={{ width: 36, height: 36, padding: 0, justifyContent: 'center', borderRadius: 10, fontSize: 16, fontWeight: 700 }}>+</button>
          </div>
          <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, textAlign: 'center' }}>Industry standard: 8 seats</p>
        </div>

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
