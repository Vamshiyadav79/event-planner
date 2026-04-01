import React, { useState, useEffect, useRef } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { motion } from 'framer-motion';
import {
  Plus, Edit3, Save, Trash2, X, Search, UserPlus, GripVertical,
  Armchair, Circle, RectangleHorizontal, Hash, Users, AlertTriangle
} from 'lucide-react';
import { EmptyState } from '../shared/FormHelpers';

const TABLE_SHAPES = ['round', 'rectangle', 'square', 'oval'];

export default function SeatingTab({ seating, guests, unassignedGuests, editingTable, setEditingTable, assigningTable, setAssigningTable,
  seatAssignSearch, setSeatAssignSearch, patchTable, assignGuest, unassignGuest, onAdd, onDelete }) {

  const [poolSearch, setPoolSearch] = useState('');
  const [dragOverTable, setDragOverTable] = useState(null);

  const filteredPool = unassignedGuests.filter(g =>
    g.name.toLowerCase().includes(poolSearch.toLowerCase())
  );

  const filteredAssign = unassignedGuests.filter(g =>
    g.name.toLowerCase().includes(seatAssignSearch.toLowerCase())
  );

  const totalSeats = seating.reduce((s, t) => s + (t.capacity || 0), 0);
  const totalSeated = seating.reduce((s, t) => s + (t.guests?.length || 0), 0);
  const seatPct = totalSeats > 0 ? Math.round((totalSeated / totalSeats) * 100) : 0;

  const onDragEnd = (result) => {
    setDragOverTable(null);
    const { source, destination, draggableId } = result;
    if (!destination) return;

    const srcId = source.droppableId;
    const destId = destination.droppableId;
    if (srcId === destId) return;

    const guestName = draggableId.replace('guest-', '');

    // From pool → table
    if (srcId === 'guest-pool' && destId.startsWith('table-')) {
      const tableId = destId.replace('table-', '');
      const table = seating.find(t => t.table_id === tableId);
      if (table && (table.guests?.length || 0) >= table.capacity) return;
      assignGuest(tableId, guestName);
      return;
    }

    // From table → pool
    if (srcId.startsWith('table-') && destId === 'guest-pool') {
      const tableId = srcId.replace('table-', '');
      unassignGuest(tableId, guestName);
      return;
    }

    // From table → table
    if (srcId.startsWith('table-') && destId.startsWith('table-')) {
      const fromTableId = srcId.replace('table-', '');
      const toTableId = destId.replace('table-', '');
      const toTable = seating.find(t => t.table_id === toTableId);
      if (toTable && (toTable.guests?.length || 0) >= toTable.capacity) return;
      unassignGuest(fromTableId, guestName);
      setTimeout(() => assignGuest(toTableId, guestName), 150);
    }
  };

  const onDragUpdate = (update) => {
    if (update.destination?.droppableId?.startsWith('table-')) {
      setDragOverTable(update.destination.droppableId.replace('table-', ''));
    } else {
      setDragOverTable(null);
    }
  };

  return (
    <div>
      {/* Summary bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>Seating Plan</h2>
          <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
            <span className="ec-badge ec-badge-blue" data-testid="seating-table-count">{seating.length} tables</span>
            <span className="ec-badge ec-badge-green" data-testid="seating-seated-count">{totalSeated}/{totalSeats} seated</span>
            <span className="ec-badge ec-badge-yellow" data-testid="seating-unassigned-count">{unassignedGuests.length} unassigned</span>
          </div>
        </div>
        <button data-testid="add-table-btn" onClick={onAdd} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Table</button>
      </div>

      {seating.length === 0 && unassignedGuests.length === 0 ? (
        <EmptyState icon={<Armchair size={32} />} title="No tables yet" desc="Create seating tables and assign guests to them." />
      ) : (
        <DragDropContext onDragEnd={onDragEnd} onDragUpdate={onDragUpdate}>
          <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20, minHeight: 400 }}>

            {/* LEFT: Unassigned Guest Pool */}
            <div className="ec-glass" data-testid="guest-pool-panel" style={{ borderRadius: 16, padding: 0, overflow: 'hidden', alignSelf: 'start', position: 'sticky', top: 20 }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={14} color="var(--accent)" />
                <span style={{ fontSize: 13, fontWeight: 700, flex: 1 }}>Unassigned ({unassignedGuests.length})</span>
              </div>

              <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={12} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input data-testid="pool-search-input" className="ec-input" placeholder="Filter guests..."
                    value={poolSearch} onChange={e => setPoolSearch(e.target.value)}
                    style={{ paddingLeft: 28, fontSize: 11, padding: '6px 8px 6px 28px' }} />
                </div>
              </div>

              <Droppable droppableId="guest-pool">
                {(provided, snapshot) => (
                  <div ref={provided.innerRef} {...provided.droppableProps}
                    data-testid="guest-pool-droppable"
                    style={{
                      minHeight: 100, maxHeight: 500, overflowY: 'auto', padding: '8px 8px',
                      background: snapshot.isDraggingOver ? 'var(--accent-soft)' : 'transparent',
                      transition: 'background 0.2s'
                    }}>
                    {filteredPool.length === 0 ? (
                      <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>
                        {unassignedGuests.length === 0 ? 'All guests are seated!' : 'No matches'}
                      </p>
                    ) : filteredPool.map((g, index) => (
                      <Draggable key={g.guest_id} draggableId={`guest-${g.name}`} index={index}>
                        {(dragProvided, dragSnapshot) => (
                          <div ref={dragProvided.innerRef} {...dragProvided.draggableProps}
                            data-testid={`pool-guest-${g.guest_id}`}
                            style={{
                              ...dragProvided.draggableProps.style,
                              display: 'flex', alignItems: 'center', gap: 8,
                              padding: '8px 10px', marginBottom: 4, borderRadius: 8,
                              background: dragSnapshot.isDragging ? 'var(--accent)' : 'var(--surface-hover)',
                              color: dragSnapshot.isDragging ? 'white' : 'var(--text)',
                              border: `1px solid ${dragSnapshot.isDragging ? 'var(--accent)' : 'transparent'}`,
                              boxShadow: dragSnapshot.isDragging ? '0 8px 24px rgba(0,0,0,0.25)' : 'none',
                              transition: 'background 0.15s, box-shadow 0.15s',
                              cursor: 'grab',
                              userSelect: 'none',
                            }}>
                            <div {...dragProvided.dragHandleProps} style={{ color: dragSnapshot.isDragging ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)', flexShrink: 0 }}>
                              <GripVertical size={12} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.name}</p>
                              <p style={{ fontSize: 10, color: dragSnapshot.isDragging ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)' }}>
                                {g.rsvp_status} {g.meal_preference ? `· ${g.meal_preference}` : ''}
                              </p>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>

            {/* RIGHT: Table Grid */}
            <div>
              {seating.length === 0 ? (
                <div className="ec-glass" style={{ padding: 40, textAlign: 'center', borderRadius: 16 }}>
                  <Armchair size={28} style={{ color: 'var(--text-muted)', margin: '0 auto 10px' }} />
                  <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>No tables created yet</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Add tables, then drag guests from the left panel</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 16 }}>
                  {seating.map(t => {
                    const isEditing = editingTable === t.table_id;
                    const isAssigning = assigningTable === t.table_id;
                    const occupancy = (t.guests?.length || 0) / (t.capacity || 1);
                    const isFull = (t.guests?.length || 0) >= t.capacity;
                    const isOver = dragOverTable === t.table_id;
                    const shapeClass = t.shape === 'round' || t.shape === 'oval' ? 'ec-table-round' : 'ec-table-rect';

                    return (
                      <Droppable key={t.table_id} droppableId={`table-${t.table_id}`}>
                        {(provided, snapshot) => (
                          <motion.div ref={provided.innerRef} {...provided.droppableProps}
                            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                            data-testid={`seating-card-${t.table_id}`}
                            className="ec-glass" style={{
                              borderRadius: 16, overflow: 'hidden',
                              border: snapshot.isDraggingOver
                                ? (isFull ? '2px solid var(--error)' : '2px solid var(--accent)')
                                : '2px solid transparent',
                              boxShadow: snapshot.isDraggingOver && !isFull ? '0 0 0 3px var(--accent-soft)' : 'none',
                              transition: 'border 0.2s, box-shadow 0.2s',
                            }}>

                            {/* Table header */}
                            <div style={{ padding: '16px 20px', textAlign: 'center', borderBottom: '1px solid var(--border-subtle)', position: 'relative' }}>
                              {isFull && snapshot.isDraggingOver && (
                                <div data-testid={`table-full-warning-${t.table_id}`} style={{
                                  position: 'absolute', top: 6, right: 8, display: 'flex', alignItems: 'center', gap: 4,
                                  background: 'var(--error)', color: 'white', borderRadius: 6, padding: '2px 8px', fontSize: 10, fontWeight: 600
                                }}>
                                  <AlertTriangle size={10} /> Full
                                </div>
                              )}
                              <div className={shapeClass} style={{
                                width: t.shape === 'rectangle' ? 100 : 72, height: 72,
                                background: `linear-gradient(135deg, var(--accent-soft), var(--surface-hover))`,
                                border: `2px solid ${occupancy >= 1 ? 'var(--success)' : occupancy > 0.5 ? 'var(--warning)' : 'var(--border)'}`,
                                margin: '0 auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'
                              }}>
                                {isEditing ? (
                                  <input className="ec-inline-edit" defaultValue={t.table_name} autoFocus
                                    style={{ textAlign: 'center', fontWeight: 700, fontSize: 12, background: 'transparent', width: '90%' }}
                                    onBlur={e => { patchTable(t.table_id, { table_name: e.target.value }); setEditingTable(null); }} />
                                ) : (
                                  <p style={{ fontWeight: 700, fontSize: 13 }}>{t.table_name}</p>
                                )}
                                <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>{t.guests?.length || 0}/{t.capacity}</p>
                              </div>

                              {/* Capacity bar */}
                              <div style={{ height: 4, borderRadius: 2, background: 'var(--border)', overflow: 'hidden', marginTop: 6 }}>
                                <div style={{
                                  height: '100%', borderRadius: 2, transition: 'width 0.3s',
                                  width: `${Math.min(100, occupancy * 100)}%`,
                                  background: occupancy >= 1 ? 'var(--success)' : occupancy > 0.75 ? 'var(--warning)' : 'var(--accent)',
                                }} />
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

                            {/* Seated guests (draggable out) */}
                            <div style={{ padding: '10px 14px', minHeight: 60 }}>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                                {(t.guests || []).map((g, i) => (
                                  <Draggable key={`${t.table_id}-${g}`} draggableId={`guest-${g}`} index={i}>
                                    {(dragProv, dragSnap) => (
                                      <span ref={dragProv.innerRef} {...dragProv.draggableProps} {...dragProv.dragHandleProps}
                                        data-testid={`seated-guest-${t.table_id}-${i}`}
                                        style={{
                                          ...dragProv.draggableProps.style,
                                          display: 'inline-flex', alignItems: 'center', gap: 4,
                                          background: dragSnap.isDragging ? 'var(--accent)' : 'var(--surface-hover)',
                                          color: dragSnap.isDragging ? 'white' : 'var(--text)',
                                          borderRadius: 6, padding: '4px 8px', fontSize: 11,
                                          cursor: 'grab', userSelect: 'none',
                                          boxShadow: dragSnap.isDragging ? '0 4px 16px rgba(0,0,0,0.2)' : 'none',
                                        }}>
                                        <GripVertical size={9} style={{ opacity: 0.5 }} />
                                        {g}
                                        <button data-testid={`unassign-${t.table_id}-${i}`}
                                          onClick={(e) => { e.stopPropagation(); unassignGuest(t.table_id, g); }}
                                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: dragSnap.isDragging ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)', padding: 0, lineHeight: 1 }}>
                                          <X size={10} />
                                        </button>
                                      </span>
                                    )}
                                  </Draggable>
                                ))}
                                {(!t.guests || t.guests.length === 0) && (
                                  <span style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic', padding: '4px 0' }}>
                                    Drop guests here
                                  </span>
                                )}
                              </div>
                              {provided.placeholder}

                              {/* Inline assign search */}
                              {isAssigning && (
                                <div style={{ marginBottom: 8 }}>
                                  <div style={{ position: 'relative', marginBottom: 6 }}>
                                    <Search size={12} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input data-testid={`seat-search-${t.table_id}`}
                                      className="ec-input" placeholder="Search guests..."
                                      value={seatAssignSearch} onChange={e => setSeatAssignSearch(e.target.value)}
                                      style={{ paddingLeft: 26, fontSize: 11, padding: '5px 8px 5px 26px' }} autoFocus />
                                  </div>
                                  <div style={{ maxHeight: 120, overflowY: 'auto' }}>
                                    {filteredAssign.length === 0 ? (
                                      <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: 8 }}>No unassigned guests found</p>
                                    ) : filteredAssign.map(g => (
                                      <button key={g.guest_id} data-testid={`assign-guest-${g.guest_id}-to-${t.table_id}`}
                                        onClick={() => assignGuest(t.table_id, g.name)}
                                        style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', padding: '5px 8px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12, borderRadius: 4, color: 'var(--text)' }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <UserPlus size={12} color="var(--accent)" /> {g.name}
                                        <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto' }}>{g.rsvp_status}</span>
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}

                              <div style={{ display: 'flex', gap: 6, justifyContent: 'center', paddingTop: 4, borderTop: '1px solid var(--border-subtle)' }}>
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
                                <button data-testid={`delete-table-${t.table_id}`} onClick={() => onDelete(t.table_id)}
                                  className="ec-btn ec-btn-ghost" style={{ fontSize: 11, padding: '4px 10px', color: 'var(--error)' }}>
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </Droppable>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </DragDropContext>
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

  const shapes = [
    { id: 'round', icon: <Circle size={18} />, label: 'Round' },
    { id: 'rectangle', icon: <RectangleHorizontal size={18} />, label: 'Rectangular' },
  ];

  const previewNames = qty > 1
    ? Array.from({ length: Math.min(qty, 4) }, (_, i) => `${local.table_name || 'Table'} ${i + 1}`).join(', ') + (qty > 4 ? `, ... +${qty - 4} more` : '')
    : null;

  return (
    <form onSubmit={handleSubmit} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}>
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
