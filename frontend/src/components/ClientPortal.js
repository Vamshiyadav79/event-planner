import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Sparkles, Calendar, MapPin, Users, DollarSign, CheckSquare, Clock, UserCheck } from 'lucide-react';

const API = process.env.REACT_APP_BACKEND_URL;

export default function ClientPortal() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/portal/${token}`).then(r => {
      if (!r.ok) throw new Error(r.status === 410 ? 'This link has expired.' : 'Invalid link.');
      return r.json();
    }).then(setData).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [token]);

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="ec-loader" /></div>;
  if (error) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 12 }}>
      <Sparkles size={32} color="var(--accent)" />
      <h2 style={{ fontSize: 20, fontWeight: 700 }}>Portal Unavailable</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{error}</p>
    </div>
  );

  const { event, vendors, budget, guests, tasks, planner_name } = data;
  const totalEstimated = budget.reduce((s, b) => s + (b.estimated_cost || 0), 0);
  const totalActual = budget.reduce((s, b) => s + (b.actual_cost || 0), 0);
  const confirmed = guests.filter(g => g.rsvp_status === 'confirmed').length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <nav style={{ borderBottom: '1px solid var(--border)', padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Sparkles size={16} color="var(--accent)" />
        <span style={{ fontSize: 14, fontWeight: 600 }}>EventCraft</span>
        <span className="ec-badge ec-badge-blue" style={{ marginLeft: 8 }}>Client Portal</span>
        {planner_name && <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>Shared by {planner_name}</span>}
      </nav>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
        <h1 data-testid="portal-event-title" style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>{event.title}</h1>
        <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24, flexWrap: 'wrap' }}>
          <span className="ec-badge ec-badge-blue">{event.event_type}</span>
          {event.date && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={13} /> {new Date(event.date).toLocaleDateString()}</span>}
          {event.location && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={13} /> {event.location}</span>}
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28 }}>
          {[
            { icon: <Users size={16} />, label: 'Guests', value: `${confirmed}/${guests.length}` },
            { icon: <DollarSign size={16} />, label: 'Budget', value: `$${totalActual.toLocaleString()} / $${totalEstimated.toLocaleString()}` },
            { icon: <CheckSquare size={16} />, label: 'Tasks', value: `${completedTasks}/${tasks.length}` },
            { icon: <UserCheck size={16} />, label: 'Vendors', value: vendors.length },
          ].map((s, i) => (
            <div key={i} className="ec-card" style={{ padding: 16 }}>
              <div style={{ color: 'var(--accent)', marginBottom: 8 }}>{s.icon}</div>
              <p style={{ fontSize: 18, fontWeight: 700 }}>{s.value}</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Budget */}
        {budget.length > 0 && (
          <div className="ec-card" style={{ padding: 20, marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Budget Breakdown</h3>
            <table className="ec-table"><thead><tr><th>Category</th><th>Description</th><th>Estimated</th><th>Actual</th><th>Status</th></tr></thead><tbody>
              {budget.map(b => <tr key={b.item_id}><td>{b.category}</td><td>{b.description}</td><td>${b.estimated_cost?.toLocaleString()}</td><td style={{ fontWeight: 600 }}>${b.actual_cost?.toLocaleString()}</td><td><span className={`ec-badge ${b.paid ? 'ec-badge-green' : 'ec-badge-yellow'}`}>{b.paid ? 'Paid' : 'Unpaid'}</span></td></tr>)}
            </tbody></table>
          </div>
        )}

        {/* Vendors */}
        {vendors.length > 0 && (
          <div className="ec-card" style={{ padding: 20, marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Vendors</h3>
            <table className="ec-table"><thead><tr><th>Vendor</th><th>Category</th><th>Cost</th><th>Status</th></tr></thead><tbody>
              {vendors.map(v => <tr key={v.vendor_id}><td style={{ fontWeight: 500 }}>{v.name}</td><td>{v.category}</td><td>${v.cost?.toLocaleString()}</td><td><span className={`ec-badge ${v.status === 'confirmed' ? 'ec-badge-green' : 'ec-badge-yellow'}`}>{v.status}</span></td></tr>)}
            </tbody></table>
          </div>
        )}

        {/* Timeline */}
        {tasks.length > 0 && (
          <div className="ec-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Timeline</h3>
            <div className="ec-progress" style={{ marginBottom: 12 }}><div className="ec-progress-fill" style={{ width: `${(completedTasks / tasks.length) * 100}%`, background: 'var(--accent)' }} /></div>
            {tasks.map(t => (
              <div key={t.task_id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border-subtle)', opacity: t.status === 'completed' ? 0.5 : 1 }}>
                <div style={{ width: 18, height: 18, borderRadius: 4, border: `2px solid ${t.status === 'completed' ? 'var(--success)' : 'var(--border)'}`, background: t.status === 'completed' ? 'var(--success)' : 'transparent', flexShrink: 0 }} />
                <span style={{ fontSize: 13, textDecoration: t.status === 'completed' ? 'line-through' : 'none', flex: 1 }}>{t.title}</span>
                {t.due_date && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(t.due_date).toLocaleDateString()}</span>}
              </div>
            ))}
          </div>
        )}

        <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', marginTop: 40, paddingBottom: 20 }}>
          This is a read-only view shared via EventCraft Client Portal.
        </p>
      </div>
    </div>
  );
}
