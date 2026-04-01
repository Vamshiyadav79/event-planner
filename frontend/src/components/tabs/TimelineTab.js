import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Edit3, Trash2, CheckSquare, Clock, CalendarDays,
  X, Zap, Target, Bell, Users, ChevronDown
} from 'lucide-react';
import { EmptyState } from '../shared/FormHelpers';

const PRIORITY_OPTIONS = ['low', 'medium', 'high', 'urgent'];

function CalendarNavPopover({ calYear, calMo, setCalViewDate, isCurrentMonth }) {
  const [showPicker, setShowPicker] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setShowPicker(null); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const yearRange = Array.from({ length: 21 }, (_, i) => currentYear - 5 + i);

  return (
    <div ref={ref} style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, justifyContent: 'center', position: 'relative' }}>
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

export default function TimelineTab({ tasks, cT, event, toggleTask, patchTask, onAdd, onAddWithDate, onDelete }) {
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

  const todoCount = tasks.length - cT;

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

                      <div style={{ flex: 1, minWidth: 0 }}>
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

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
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

                          {t.ai_reminder && (
                            <span style={{ fontSize: 10, display: 'flex', alignItems: 'center', gap: 3, color: '#8b5cf6', background: '#8b5cf620', borderRadius: 5, padding: '2px 6px', fontWeight: 600 }}>
                              <Bell size={9} /> AI Reminder
                            </span>
                          )}
                        </div>
                      </div>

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

        {/* RIGHT: Planning Insights Sidebar */}
        <div className="ec-glass" data-testid="sidebar-container" style={{ borderRadius: 18, padding: 0, overflow: 'hidden' }}>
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

          <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0 16px' }} />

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

          {tasks.length > 0 && <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0 16px' }} />}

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

export function AddTaskModal({ tf, setTf, onSubmit, onCancel }) {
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
