import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../App';
import {
  Bell, Send, Crown, Sparkles, Users, Clock, Mail,
  RefreshCw, Square, CheckCircle2, AlertCircle, AlertTriangle, Eye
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
  const [previewTarget, setPreviewTarget] = useState(null);

  useEffect(() => { loadHistory(); }, [eventId]);

  const loadHistory = async () => {
    try {
      const data = await api.get(`/api/events/${eventId}/nudges`);
      setNudgeHistory(data);
    } catch {} finally { setHistoryLoading(false); }
  };

  // ALL items shown — not just pending
  const allTargets = useMemo(() => {
    if (nudgeType === 'rsvp_reminder') return guests;
    return vendors;
  }, [nudgeType, guests, vendors]);

  const getId = (t) => nudgeType === 'rsvp_reminder' ? t.guest_id : t.vendor_id;
  const getEmail = (t) => nudgeType === 'rsvp_reminder' ? t.email : t.contact_email;
  const hasEmail = (t) => !!getEmail(t);

  // Sendable = selected + has email
  const sendableTargets = useMemo(() => {
    return allTargets.filter(t => selectedTargets.includes(getId(t)) && hasEmail(t));
  }, [allTargets, selectedTargets, nudgeType]);

  const toggleTarget = (id) => {
    setSelectedTargets(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const selectAllWithEmail = () => {
    const emailIds = allTargets.filter(t => hasEmail(t)).map(t => getId(t));
    if (selectedTargets.length === emailIds.length && emailIds.every(id => selectedTargets.includes(id))) {
      setSelectedTargets([]);
    } else {
      setSelectedTargets(emailIds);
    }
  };

  // Update preview when selection changes
  const firstSelected = useMemo(() => {
    if (selectedTargets.length === 0) return null;
    return allTargets.find(t => getId(t) === selectedTargets[0]);
  }, [selectedTargets, allTargets]);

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

  const sendNudge = async () => {
    if (sendableTargets.length === 0) { toast.error('Select at least one recipient with an email'); return; }
    setNudgeLoading(true);
    try {
      const targetIds = sendableTargets.map(t => getId(t));
      const res = await api.post(`/api/events/${eventId}/nudge`, {
        event_id: eventId, nudge_type: nudgeType, message: nudgeMsg,
        target_ids: targetIds, recurrence,
      });
      toast.success(`Nudge sent to ${res.sent_to} recipient${res.sent_to !== 1 ? 's' : ''}!`);
      setNudgeMsg('');
      setSelectedTargets([]);
      setPreviewTarget(null);
      loadHistory();
    } catch (e) { toast.error(e.message); }
    finally { setNudgeLoading(false); }
  };

  const cancelNudge = async (nudgeId) => {
    try {
      await api.del(`/api/nudge/${nudgeId}`);
      toast.success('Recurring nudge cancelled');
      loadHistory();
    } catch (e) { toast.error(e.message); }
  };

  // Build preview message
  const previewMessage = useMemo(() => {
    const target = previewTarget || firstSelected;
    if (!target || !nudgeMsg) return null;
    const name = target.name || 'Recipient';
    return nudgeMsg.replace(/\{name\}/gi, name).replace(/\{Name\}/g, name);
  }, [nudgeMsg, previewTarget, firstSelected]);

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
          <div>
            <label className="ec-label">Nudge Type</label>
            <select data-testid="nudge-type-select" className="ec-input" value={nudgeType}
              onChange={e => { setNudgeType(e.target.value); setSelectedTargets([]); setPreviewTarget(null); }}>
              <option value="rsvp_reminder">RSVP Reminder</option>
              <option value="vendor_contract">Vendor Contract Reminder</option>
            </select>
          </div>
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
            placeholder="Leave blank for default template, or use AI Personalize... Use {name} for recipient's name."
            style={{ resize: 'vertical' }} />
        </div>

        {/* Draft Preview */}
        {nudgeMsg && (previewTarget || firstSelected) && (
          <div data-testid="nudge-draft-preview" style={{
            marginBottom: 16, padding: '12px 16px', borderRadius: 10,
            background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Eye size={12} style={{ color: 'var(--accent)' }} />
              <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Draft Preview — {(previewTarget || firstSelected)?.name}
              </span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text)', lineHeight: 1.5, fontStyle: 'italic' }}>
              "{previewMessage}"
            </p>
          </div>
        )}

        {/* Target Audience Checklist */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <label className="ec-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={13} style={{ color: 'var(--accent)' }} />
              Target Audience
              {selectedTargets.length > 0 && (
                <span className="ec-badge ec-badge-blue" style={{ fontSize: 10 }}>
                  {sendableTargets.length} sendable
                </span>
              )}
            </label>
            {allTargets.length > 0 && (
              <button onClick={selectAllWithEmail} className="ec-btn ec-btn-ghost" style={{ fontSize: 11, padding: '3px 8px' }}>
                {selectedTargets.length === allTargets.filter(t => hasEmail(t)).length && selectedTargets.length > 0 ? 'Deselect All' : 'Select All'}
              </button>
            )}
          </div>

          {allTargets.length === 0 ? (
            <div style={{
              padding: '16px', borderRadius: 10, background: 'var(--surface-hover)',
              textAlign: 'center', color: 'var(--text-muted)', fontSize: 12,
            }}>
              {nudgeType === 'rsvp_reminder' ? 'No guests added to this event yet.' : 'No vendors added to this event yet.'}
            </div>
          ) : (
            <div data-testid="target-audience-list" style={{
              maxHeight: 240, overflowY: 'auto', borderRadius: 10,
              border: '1px solid var(--border)', background: 'var(--surface)',
            }}>
              {allTargets.map((t, i) => {
                const id = getId(t);
                const email = getEmail(t);
                const noEmail = !email;
                const isSelected = selectedTargets.includes(id);
                const status = nudgeType === 'rsvp_reminder' ? t.rsvp_status : t.status;
                return (
                  <div key={id} data-testid={`target-${id}`}
                    onClick={() => { if (!noEmail) { toggleTarget(id); setPreviewTarget(isSelected ? null : t); } }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px',
                      borderBottom: i < allTargets.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                      cursor: noEmail ? 'not-allowed' : 'pointer', transition: 'background 0.15s',
                      background: isSelected ? 'var(--accent-soft)' : 'transparent',
                      opacity: noEmail ? 0.45 : 1,
                    }}>
                    {/* Checkbox */}
                    <div style={{
                      width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                      border: `2px solid ${noEmail ? 'var(--border)' : isSelected ? 'var(--accent)' : 'var(--border)'}`,
                      background: isSelected ? 'var(--accent)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {isSelected && <CheckCircle2 size={10} color="#fff" />}
                    </div>
                    {/* Name + category */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <p style={{ fontSize: 12, fontWeight: 500 }}>{t.name}</p>
                        {nudgeType === 'vendor_contract' && t.category && (
                          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>({t.category})</span>
                        )}
                      </div>
                    </div>
                    {/* Email or warning */}
                    {noEmail ? (
                      <span data-testid={`no-email-${id}`} style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        fontSize: 10, color: '#ef4444', fontWeight: 500,
                      }}>
                        <AlertTriangle size={11} /> No email found
                      </span>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
                        {email}
                      </span>
                    )}
                    {/* Status badge */}
                    <span className={`ec-badge ${status === 'confirmed' || status === 'booked' ? 'ec-badge-green' : status === 'declined' || status === 'cancelled' ? 'ec-badge-red' : 'ec-badge-yellow'}`}
                      style={{ fontSize: 9, minWidth: 50, textAlign: 'center' }}>
                      {status}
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
            disabled={nudgeLoading || sendableTargets.length === 0}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '10px 24px',
              borderRadius: 10, border: 'none', cursor: 'pointer',
              background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
              color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'var(--font)',
              opacity: nudgeLoading || sendableTargets.length === 0 ? 0.5 : 1,
              transition: 'all 0.2s', boxShadow: '0 2px 12px rgba(37,99,235,0.25)',
            }}>
            {nudgeLoading ? <RefreshCw size={14} className="ec-spin" /> : <Send size={14} />}
            {nudgeLoading ? 'Sending...' : `Send Nudge${sendableTargets.length > 0 ? ` (${sendableTargets.length})` : ''}`}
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
                            {n.nudge_type === 'rsvp_reminder' ? 'RSVP' : 'Vendor Contract'}
                          </span>
                        </td>
                        <td style={{ padding: '10px 14px', color: 'var(--text-secondary)', fontSize: 11 }}>
                          {new Date(n.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          {n.recurrence === 'once' ? (
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Once</span>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <span style={{
                                display: 'flex', alignItems: 'center', gap: 4, fontSize: 11,
                                color: n.active && !responded ? '#d97706' : 'var(--text-muted)',
                              }}>
                                <RefreshCw size={10} />
                                {n.recurrence === 'every_3_days' ? 'Every 3 days' : 'Weekly'}
                                {responded && <span style={{ color: 'var(--success)', fontWeight: 600 }}> (stopped)</span>}
                                {n.active && !responded && <span style={{ color: '#d97706', fontWeight: 600 }}> (active)</span>}
                              </span>
                              {n.active && !responded && n.last_sent_at && (
                                <span data-testid={`next-send-${n.nudge_id}`} style={{ fontSize: 9, color: 'var(--text-muted)' }}>
                                  Next: {(() => {
                                    const last = new Date(n.last_sent_at);
                                    const next = n.recurrence === 'every_3_days'
                                      ? new Date(last.getTime() + 3 * 86400000)
                                      : new Date(last.getTime() + 7 * 86400000);
                                    return next.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                                  })()}
                                  {n.send_count > 1 && ` · Sent ${n.send_count}x`}
                                </span>
                              )}
                            </div>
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
