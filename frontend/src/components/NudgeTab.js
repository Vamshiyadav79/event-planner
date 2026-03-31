import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../App';
import {
  Bell, Send, Crown, Sparkles, Users, Clock, Zap, Mail,
  RefreshCw, Square, Trash2, CheckCircle2, AlertCircle, Eye
} from 'lucide-react';
import toast from 'react-hot-toast';

const RECURRENCE = [
  { value: 'once', label: 'Send Once', desc: 'One-time nudge' },
  { value: 'every_3_days', label: 'Every 3 Days', desc: 'Repeats until response' },
  { value: 'weekly_until_response', label: 'Weekly until Response', desc: 'Repeats weekly' },
];

export default function NudgeTab({ eventId, guests, vendors, event }) {
  const [nudgeType, setNudgeType] = useState('rsvp_reminder');
  const [nudgeMsg, setNudgeMsg] = useState('');
  const [recurrence, setRecurrence] = useState('once');
  const [nudgeLoading, setNudgeLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedTargets, setSelectedTargets] = useState([]);
  const [nudgeHistory, setNudgeHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Load nudge history
  useEffect(() => {
    loadHistory();
  }, [eventId]);

  const loadHistory = async () => {
    try {
      const data = await api.get(`/api/events/${eventId}/nudges`);
      setNudgeHistory(data);
    } catch {} finally { setHistoryLoading(false); }
  };

  // Target audience (pending guests/vendors with emails)
  const targets = useMemo(() => {
    if (nudgeType === 'rsvp_reminder') {
      return guests.filter(g => g.rsvp_status === 'pending' && g.email);
    }
    return vendors.filter(v => v.status === 'pending' && v.contact_email);
  }, [nudgeType, guests, vendors]);

  // Toggle target selection
  const toggleTarget = (id) => {
    setSelectedTargets(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };
  const toggleAll = () => {
    if (selectedTargets.length === targets.length) setSelectedTargets([]);
    else setSelectedTargets(targets.map(t => nudgeType === 'rsvp_reminder' ? t.guest_id : t.vendor_id));
  };

  // AI Personalize
  const generateAIMessage = async () => {
    setAiLoading(true);
    try {
      const res = await api.post(`/api/events/${eventId}/nudge/generate-message`, {
        event_id: eventId, nudge_type: nudgeType,
      });
      setNudgeMsg(res.message);
      toast.success('AI message generated!');
    } catch (e) { toast.error(e.message || 'Failed to generate message'); }
    finally { setAiLoading(false); }
  };

  // Send nudge
  const sendNudge = async () => {
    if (targets.length === 0) { toast.error('No pending recipients found'); return; }
    setNudgeLoading(true);
    try {
      const targetIds = selectedTargets.length > 0 ? selectedTargets : [];
      const res = await api.post(`/api/events/${eventId}/nudge`, {
        event_id: eventId, nudge_type: nudgeType, message: nudgeMsg,
        target_ids: targetIds, recurrence,
      });
      toast.success(`Nudge sent to ${res.sent_to} recipient${res.sent_to !== 1 ? 's' : ''}!`);
      setNudgeMsg('');
      setSelectedTargets([]);
      loadHistory();
    } catch (e) { toast.error(e.message); }
    finally { setNudgeLoading(false); }
  };

  // Cancel recurring nudge
  const cancelNudge = async (nudgeId) => {
    try {
      await api.del(`/api/nudge/${nudgeId}`);
      toast.success('Recurring nudge cancelled');
      loadHistory();
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div data-testid="nudge-tab">
      <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
        Smart-Nudge
        <span className="ec-badge" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#fff', fontSize: 10, padding: '2px 8px' }}>
          <Crown size={10} /> Pro
        </span>
      </h2>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        Automated, AI-powered nudge reminders via email &amp; in-app notifications.
      </p>

      {/* ── Compose Section ── */}
      <div className="ec-glass" style={{ padding: 22, borderRadius: 16, marginBottom: 20, border: '1px solid var(--border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
          {/* Nudge Type */}
          <div>
            <label className="ec-label">Nudge Type</label>
            <select data-testid="nudge-type-select" className="ec-input" value={nudgeType}
              onChange={e => { setNudgeType(e.target.value); setSelectedTargets([]); }}>
              <option value="rsvp_reminder">RSVP Reminder</option>
              <option value="vendor_contract">Vendor Contract Reminder</option>
            </select>
          </div>
          {/* Recurrence */}
          <div>
            <label className="ec-label">Recurrence Rule</label>
            <select data-testid="nudge-recurrence-select" className="ec-input" value={recurrence}
              onChange={e => setRecurrence(e.target.value)}>
              {RECURRENCE.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>
              {RECURRENCE.find(r => r.value === recurrence)?.desc}
              {recurrence !== 'once' && ' — auto-stops when recipient responds'}
            </p>
          </div>
        </div>

        {/* Message + AI */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <label className="ec-label" style={{ marginBottom: 0 }}>Message</label>
            <button data-testid="ai-personalize-btn" onClick={generateAIMessage} disabled={aiLoading}
              style={{
                display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px',
                borderRadius: 8, border: '1px solid #f59e0b40', cursor: 'pointer',
                background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(217,119,6,0.06))',
                color: '#d97706', fontSize: 11, fontWeight: 600, fontFamily: 'var(--font)',
                transition: 'all 0.2s',
              }}>
              {aiLoading ? <RefreshCw size={12} className="ec-spin" /> : <Sparkles size={12} />}
              {aiLoading ? 'Generating...' : 'AI Personalize'}
              <span style={{
                fontSize: 9, padding: '1px 5px', borderRadius: 4,
                background: 'rgba(245,158,11,0.15)', color: '#b45309',
              }}>Pro</span>
            </button>
          </div>
          <textarea data-testid="nudge-message-input" className="ec-input" rows={3} value={nudgeMsg}
            onChange={e => setNudgeMsg(e.target.value)}
            placeholder="Leave blank for default template, or use AI Personalize..."
            style={{ resize: 'vertical' }} />
        </div>

        {/* Target Audience Preview */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <label className="ec-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={13} style={{ color: 'var(--accent)' }} />
              Target Audience
              <span className="ec-badge ec-badge-blue" style={{ fontSize: 10 }}>
                {targets.length} recipient{targets.length !== 1 ? 's' : ''}
              </span>
            </label>
            {targets.length > 0 && (
              <button onClick={toggleAll} className="ec-btn ec-btn-ghost" style={{ fontSize: 11, padding: '3px 8px' }}>
                {selectedTargets.length === targets.length ? 'Deselect All' : 'Select All'}
              </button>
            )}
          </div>

          {targets.length === 0 ? (
            <div style={{
              padding: '16px', borderRadius: 10, background: 'var(--surface-hover)',
              textAlign: 'center', color: 'var(--text-muted)', fontSize: 12,
            }}>
              <CheckCircle2 size={18} style={{ margin: '0 auto 6px', color: 'var(--success)' }} />
              {nudgeType === 'rsvp_reminder' ? 'All guests have responded or lack email addresses.' : 'All vendors have been contacted or lack emails.'}
            </div>
          ) : (
            <div data-testid="target-audience-list" style={{
              maxHeight: 180, overflowY: 'auto', borderRadius: 10,
              border: '1px solid var(--border)', background: 'var(--surface)',
            }}>
              {targets.map((t, i) => {
                const id = nudgeType === 'rsvp_reminder' ? t.guest_id : t.vendor_id;
                const isSelected = selectedTargets.length === 0 || selectedTargets.includes(id);
                return (
                  <div key={id} onClick={() => toggleTarget(id)} data-testid={`target-${id}`} style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px',
                    borderBottom: i < targets.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    cursor: 'pointer', transition: 'background 0.15s',
                    background: isSelected ? 'var(--accent-soft)' : 'transparent',
                    opacity: selectedTargets.length > 0 && !selectedTargets.includes(id) ? 0.4 : 1,
                  }}>
                    <div style={{
                      width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                      border: `2px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                      background: isSelected ? 'var(--accent)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {isSelected && <CheckCircle2 size={10} color="#fff" />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 12, fontWeight: 500 }}>{t.name}</p>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
                      {nudgeType === 'rsvp_reminder' ? t.email : t.contact_email}
                    </span>
                    <span className="ec-badge ec-badge-yellow" style={{ fontSize: 9 }}>
                      {nudgeType === 'rsvp_reminder' ? t.rsvp_status : t.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Send Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12 }}>
          {recurrence !== 'once' && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <RefreshCw size={11} /> Recurring — auto-stops on response
            </span>
          )}
          <button data-testid="send-nudge-btn" onClick={sendNudge}
            disabled={nudgeLoading || targets.length === 0}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '10px 24px',
              borderRadius: 10, border: 'none', cursor: 'pointer',
              background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
              color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'var(--font)',
              opacity: nudgeLoading || targets.length === 0 ? 0.5 : 1,
              transition: 'all 0.2s', boxShadow: '0 2px 12px rgba(37,99,235,0.25)',
            }}>
            {nudgeLoading ? <RefreshCw size={14} className="ec-spin" /> : <Send size={14} />}
            {nudgeLoading ? 'Sending...' : `Send Nudge${selectedTargets.length > 0 ? ` (${selectedTargets.length})` : ''}`}
          </button>
        </div>
      </div>

      {/* ── Nudge History & Analytics ── */}
      <div className="ec-glass" style={{ borderRadius: 16, overflow: 'hidden' }}>
        <div style={{
          padding: '14px 18px', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={14} style={{ color: 'var(--accent)' }} /> Nudge History
          </h3>
          <span className="ec-badge ec-badge-blue">{nudgeHistory.length} sent</span>
        </div>

        {historyLoading ? (
          <div style={{ padding: 24, textAlign: 'center' }}>
            <div className="ec-loader" style={{ width: 20, height: 20, margin: '0 auto' }} />
          </div>
        ) : nudgeHistory.length === 0 ? (
          <div style={{ padding: '32px 24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            <Bell size={20} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
            No nudges sent yet. Compose your first one above.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="ec-table" style={{ fontSize: 12 }}>
              <thead>
                <tr>
                  <th style={{ padding: '10px 14px', textAlign: 'left' }}>Recipient</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left' }}>Type</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left' }}>Date Sent</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left' }}>Recurrence</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left' }}>Status</th>
                  <th style={{ padding: '10px 14px' }}></th>
                </tr>
              </thead>
              <tbody>
                {nudgeHistory.flatMap(n =>
                  (n.targets || []).map((t, i) => {
                    // Determine if recipient has since responded (for RSVP)
                    const responded = n.nudge_type === 'rsvp_reminder'
                      ? guests.some(g => g.guest_id === t.id && g.rsvp_status !== 'pending')
                      : vendors.some(v => v.vendor_id === t.id && v.status !== 'pending');
                    return (
                      <tr key={`${n.nudge_id}-${i}`}>
                        <td style={{ padding: '10px 14px', fontWeight: 500 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{
                              width: 24, height: 24, borderRadius: 6,
                              background: responded ? 'rgba(34,197,94,0.12)' : 'var(--accent-soft)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 10, fontWeight: 700, color: responded ? 'var(--success)' : 'var(--accent)',
                            }}>
                              {t.name?.charAt(0)?.toUpperCase()}
                            </div>
                            {t.name}
                          </div>
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          <span className={`ec-badge ${n.nudge_type === 'rsvp_reminder' ? 'ec-badge-blue' : 'ec-badge-yellow'}`} style={{ fontSize: 10 }}>
                            {n.nudge_type === 'rsvp_reminder' ? 'RSVP' : 'Contract'}
                          </span>
                        </td>
                        <td style={{ padding: '10px 14px', color: 'var(--text-secondary)', fontSize: 11 }}>
                          {new Date(n.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          {n.recurrence === 'once' ? (
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Once</span>
                          ) : (
                            <span style={{
                              display: 'flex', alignItems: 'center', gap: 4, fontSize: 11,
                              color: n.active && !responded ? '#d97706' : 'var(--text-muted)',
                            }}>
                              <RefreshCw size={10} />
                              {n.recurrence === 'every_3_days' ? 'Every 3 days' : 'Weekly'}
                              {responded && <span style={{ color: 'var(--success)', fontWeight: 600 }}> (stopped)</span>}
                              {n.active && !responded && <span style={{ color: '#d97706', fontWeight: 600 }}> (active)</span>}
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          {responded ? (
                            <span className="ec-badge" style={{ background: 'rgba(34,197,94,0.12)', color: '#16a34a', fontSize: 10 }}>
                              <CheckCircle2 size={9} /> Responded
                            </span>
                          ) : (
                            <span className="ec-badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', fontSize: 10 }}>
                              <Mail size={9} /> Sent
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          {n.active && !responded && n.recurrence !== 'once' && i === 0 && (
                            <button onClick={() => cancelNudge(n.nudge_id)}
                              className="ec-btn ec-btn-ghost" style={{ padding: 4, color: 'var(--error)' }}>
                              <Square size={12} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
