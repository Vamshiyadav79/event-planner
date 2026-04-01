import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Plus, Edit3, Trash2, ChevronRight, UserPlus, X,
  AlertCircle, MessageCircle
} from 'lucide-react';
import { EmptyState, FI, FS } from '../shared/FormHelpers';
import { MealCombo } from '../shared/MealCombo';

const RSVP_OPTIONS = ['pending', 'confirmed', 'declined', 'maybe'];
const RSVP_COLORS = { pending: 'ec-badge-yellow', confirmed: 'ec-badge-green', declined: 'ec-badge-red', maybe: 'ec-badge-blue' };

export default function GuestsTab({ guests, cG, event, editingGuest, setEditingGuest, expandedGuest, setExpandedGuest, patchGuest, onAdd, onDelete }) {
  const depCount = guests.reduce((s, g) => s + (g.dependents?.length || (g.plus_one ? 1 : 0)), 0);
  const totalHeadcount = guests.length + depCount;

  const autoSave = (guestId, field, value) => {
    patchGuest(guestId, { [field]: value });
  };

  const addDependent = (guestId, currentDeps) => {
    const deps = [...(currentDeps || []), { name: '', meal_preference: '', rsvp_status: 'pending' }];
    patchGuest(guestId, { dependents: deps, plus_one: true });
  };

  const updateDependent = (guestId, deps, idx, field, value) => {
    const updated = [...deps];
    updated[idx] = { ...updated[idx], [field]: value };
    patchGuest(guestId, { dependents: updated });
  };

  const removeDependent = (guestId, deps, idx) => {
    const updated = [...deps];
    updated.splice(idx, 1);
    patchGuest(guestId, { dependents: updated, plus_one: updated.length > 0 });
  };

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
                      <td>
                        <select data-testid={`rsvp-select-${g.guest_id}`}
                          className={`ec-badge ${RSVP_COLORS[g.rsvp_status] || 'ec-badge-gray'}`}
                          value={g.rsvp_status}
                          onChange={e => autoSave(g.guest_id, 'rsvp_status', e.target.value)}
                          style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto', paddingRight: 4 }}>
                          {RSVP_OPTIONS.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                        </select>
                      </td>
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

                    {/* Dependents sub-rows */}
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

export function AddGuestModal({ gf, onSubmit, onCancel }) {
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
