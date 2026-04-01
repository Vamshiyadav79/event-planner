import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { ChevronDown } from 'lucide-react';

export const MEAL_OPTIONS = ['Beef', 'Chicken', 'Fish', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Halal', 'Kosher', 'Kids Meal'];

export function MealCombo({ value, onChange, style, testId, className }) {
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
