import React, { useState } from 'react';
import { api } from '../../App';
import { motion } from 'framer-motion';
import {
  DollarSign, Users, CheckSquare, Armchair, CircleDollarSign,
  UserPlus, Send, ArrowRight, Timer, TrendingUp, Target, Activity, Edit3
} from 'lucide-react';
import toast from 'react-hot-toast';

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

export default function OverviewTab({ event, vendors, budget, guests, tasks, seating, tE, tA, tPaid, cG, cT, setTab, setModal, fmt, eventId, load }) {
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

  const categoryTotals = {};
  budget.forEach(b => {
    const cat = b.category || 'Other';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + (b.actual_cost || 0);
  });
  const donutColors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444', '#22c55e', '#ec4899', '#f97316', '#6366f1'];
  const donutData = Object.entries(categoryTotals).map(([cat, val], i) => ({
    cat, val, pct: tA > 0 ? Math.round((val / tA) * 100) : 0, color: donutColors[i % donutColors.length]
  })).sort((a, b) => b.val - a.val);

  const eventDate = event.date ? new Date(event.date) : null;
  const now = new Date();
  const daysUntil = eventDate ? Math.ceil((eventDate - now) / 86400000) : null;
  const hoursUntil = eventDate ? Math.ceil(((eventDate - now) % 86400000) / 3600000) : null;

  const milestones = tasks
    .filter(t => t.status !== 'completed' && t.due_date)
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .slice(0, 3);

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
