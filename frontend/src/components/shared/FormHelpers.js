import React from 'react';
import { Plus, Trash2, Package } from 'lucide-react';

export function EmptyState({ icon, title, desc }) {
  return (
    <div className="ec-glass" style={{ borderRadius: 20, padding: '48px 24px', textAlign: 'center' }}>
      <div style={{ color: 'var(--text-muted)', opacity: 0.4, marginBottom: 14 }}>{icon}</div>
      <p style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{title}</p>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{desc}</p>
    </div>
  );
}

export function FI({ l, v, s, t = 'text', r, tid }) {
  return <div><label className="ec-label">{l}</label><input data-testid={tid} className="ec-input" type={t} value={v} onChange={e => s(e.target.value)} required={r} /></div>;
}

export function FS({ l, v, s, opts, tid }) {
  return <div><label className="ec-label">{l}</label><select data-testid={tid} className="ec-input" value={v} onChange={e => s(e.target.value)}>{opts.map(o => <option key={o} value={o}>{typeof o === 'string' ? (o || 'None') : o}</option>)}</select></div>;
}

export function CrudTab({ title, items, onAdd, onDelete, cols, renderRow, idKey }) {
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

export function ModalForm({ title, children, onSubmit, onCancel }) {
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
