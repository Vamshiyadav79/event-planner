import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
  Sparkles, Calendar, MapPin, Users, DollarSign, CheckSquare, Clock,
  Lock, Eye, ChevronRight, ArrowRight
} from 'lucide-react';

const API = process.env.REACT_APP_BACKEND_URL;

/* ── Animated Progress Ring ── */
function ProgressRing({ value, max, size = 120, strokeWidth = 8, color = '#3b82f6', label, sublabel }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  const offset = circumference - pct * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
            stroke="rgba(255,255,255,0.1)" strokeWidth={strokeWidth} />
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
            stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)' }} />
        </svg>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ fontSize: size * 0.22, fontWeight: 800, color: '#fff', fontFamily: "'Geist Sans', sans-serif" }}>
            {Math.round(pct * 100)}%
          </span>
        </div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: '#fff', letterSpacing: '-0.01em' }}>{label}</p>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{sublabel}</p>
      </div>
    </div>
  );
}

/* ── Countdown Timer ── */
function CountdownTimer({ targetDate }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const target = new Date(targetDate);
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  const isPast = diff === 0;

  return (
    <div data-testid="countdown-timer" style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
      {[
        { val: days, unit: 'Days' },
        { val: hours, unit: 'Hours' },
        { val: minutes, unit: 'Min' },
        { val: seconds, unit: 'Sec' },
      ].map(({ val, unit }) => (
        <div key={unit} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 16, padding: '16px 20px', minWidth: 80,
        }}>
          <span style={{
            fontSize: 36, fontWeight: 800, color: isPast ? 'rgba(255,255,255,0.3)' : '#fff',
            fontFamily: "'Geist Sans', sans-serif", letterSpacing: '-0.03em', lineHeight: 1,
          }}>
            {String(val).padStart(2, '0')}
          </span>
          <span style={{ fontSize: 10, fontWeight: 500, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 4 }}>
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Currency Formatter ── */
function useFmt(currency) {
  return useMemo(() => {
    const fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 });
    return (v) => fmt.format(v || 0);
  }, [currency]);
}

/* ── Password Gate ── */
function PasswordGate({ token, title, coverUrl, onSuccess }) {
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/api/portal/${token}/verify-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.detail || 'Incorrect password');
      }
      const data = await res.json();
      onSuccess(data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div data-testid="password-gate" style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: coverUrl
        ? `linear-gradient(135deg, rgba(15,23,42,0.92), rgba(30,41,59,0.95)), url(${coverUrl}) center/cover`
        : 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      fontFamily: "'Geist Sans', -apple-system, sans-serif",
    }}>
      <div style={{
        background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(40px)',
        border: '1px solid rgba(255,255,255,0.08)', borderRadius: 24, padding: '48px 40px',
        maxWidth: 400, width: '90%', textAlign: 'center',
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 16, background: 'rgba(59,130,246,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
        }}>
          <Lock size={24} color="#3b82f6" />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 6 }}>Access Required</h2>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 24 }}>
          Enter the password to view<br /><strong style={{ color: 'rgba(255,255,255,0.8)' }}>{title}</strong>
        </p>
        <form onSubmit={submit}>
          <input data-testid="portal-password-unlock" type="password" placeholder="Enter password"
            value={pw} onChange={e => setPw(e.target.value)} autoFocus
            style={{
              width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.12)',
              background: 'rgba(255,255,255,0.06)', color: '#fff', fontSize: 14, outline: 'none',
              fontFamily: "'Geist Sans', sans-serif", marginBottom: error ? 8 : 16,
            }} />
          {error && <p style={{ color: '#f87171', fontSize: 12, marginBottom: 12 }}>{error}</p>}
          <button data-testid="portal-unlock-btn" type="submit" disabled={loading || !pw} style={{
            width: '100%', padding: '12px', borderRadius: 12, border: 'none', cursor: 'pointer',
            background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: '#fff', fontSize: 14,
            fontWeight: 600, fontFamily: "'Geist Sans', sans-serif",
            opacity: loading || !pw ? 0.5 : 1, transition: 'opacity 0.2s',
          }}>
            {loading ? 'Verifying...' : 'Unlock Portal'}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ── Main Public Portal ── */
export default function ClientPortal() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passwordRequired, setPasswordRequired] = useState(false);
  const [passwordMeta, setPasswordMeta] = useState({});

  useEffect(() => {
    fetch(`${API}/api/portal/${token}`).then(r => {
      if (r.status === 410) throw new Error('expired');
      if (!r.ok) throw new Error('invalid');
      return r.json();
    }).then(d => {
      if (d.password_required) {
        setPasswordRequired(true);
        setPasswordMeta(d);
      } else {
        setData(d);
      }
    }).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a, #1e293b)', fontFamily: "'Geist Sans', sans-serif",
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="ec-loader" style={{ width: 40, height: 40, borderColor: 'rgba(255,255,255,0.15)', borderTopColor: '#3b82f6', margin: '0 auto 16px' }} />
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>Loading portal...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: 16,
        background: 'linear-gradient(135deg, #0f172a, #1e293b)', fontFamily: "'Geist Sans', sans-serif",
      }}>
        <Sparkles size={36} color="#3b82f6" />
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#fff' }}>
          {error === 'expired' ? 'Link Expired' : 'Portal Unavailable'}
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
          {error === 'expired'
            ? 'This portal link has expired. Please request a new one from your event planner.'
            : 'This link is invalid or has been revoked.'}
        </p>
      </div>
    );
  }

  if (passwordRequired) {
    return (
      <PasswordGate
        token={token}
        title={passwordMeta.event_title}
        coverUrl={passwordMeta.cover_photo_url ? `${API}${passwordMeta.cover_photo_url}` : null}
        onSuccess={(d) => { setPasswordRequired(false); setData(d); }}
      />
    );
  }

  return <PortalView data={data} />;
}

/* ── The Luxury Portal View ── */
function PortalView({ data }) {
  const { event, vendors = [], budget = [], guests = [], tasks = [],
    planner_name, currency, cover_photo_url,
    show_budget, show_guests, show_timeline } = data;

  const fmt = useFmt(currency);

  const confirmed = guests.filter(g => g.rsvp_status === 'confirmed').length;
  const totalGuests = guests.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const totalTasks = tasks.length;
  const totalEstimated = budget.reduce((s, b) => s + (b.estimated_cost || 0), 0);
  const totalPaid = budget.reduce((s, b) => s + (b.amount_paid || 0), 0);

  const heroUrl = cover_photo_url ? `${API}${cover_photo_url}` : null;

  return (
    <div data-testid="portal-view" style={{
      minHeight: '100vh', fontFamily: "'Geist Sans', -apple-system, sans-serif",
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      color: '#fff',
    }}>
      {/* ── Hero Section ── */}
      <div data-testid="portal-hero" style={{
        position: 'relative', padding: '80px 24px 60px', textAlign: 'center', overflow: 'hidden',
        background: heroUrl
          ? `linear-gradient(to bottom, rgba(15,23,42,0.3), rgba(15,23,42,0.85)), url(${heroUrl}) center/cover no-repeat`
          : undefined,
      }}>
        {/* Decorative orbs */}
        <div style={{
          position: 'absolute', top: -60, left: '20%', width: 300, height: 300, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(59,130,246,0.12), transparent 70%)',
          filter: 'blur(60px)', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: -40, right: '15%', width: 250, height: 250, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.1), transparent 70%)',
          filter: 'blur(60px)', pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 700, margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px',
            borderRadius: 999, background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.25)',
            fontSize: 11, fontWeight: 600, color: '#60a5fa', marginBottom: 20, letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}>
            <Sparkles size={12} /> Client Portal
          </div>

          <h1 data-testid="portal-event-title" style={{
            fontSize: 'clamp(32px, 6vw, 52px)', fontWeight: 800, letterSpacing: '-0.03em',
            lineHeight: 1.1, marginBottom: 16,
            background: 'linear-gradient(135deg, #fff, rgba(255,255,255,0.7))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            {event.title}
          </h1>

          <div style={{
            display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap',
            fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 32,
          }}>
            {event.event_type && (
              <span style={{
                padding: '4px 12px', borderRadius: 8,
                background: 'rgba(59,130,246,0.12)', color: '#60a5fa', fontWeight: 500,
              }}>
                {event.event_type}
              </span>
            )}
            {event.date && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Calendar size={13} /> {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            )}
            {event.location && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={13} /> {event.location}
              </span>
            )}
          </div>

          {/* Countdown */}
          {event.date && new Date(event.date) > new Date() && (
            <CountdownTimer targetDate={event.date} />
          )}
        </div>
      </div>

      {/* ── Progress Gauges ── */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
        <div data-testid="portal-gauges" style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${[show_guests !== false, show_timeline !== false, show_budget !== false].filter(Boolean).length || 1}, 1fr)`,
          gap: 32, marginBottom: 48, justifyItems: 'center',
        }}>
          {show_guests !== false && totalGuests > 0 && (
            <ProgressRing value={confirmed} max={totalGuests} color="#22c55e"
              label="RSVPs Confirmed" sublabel={`${confirmed} of ${totalGuests} guests`} />
          )}
          {show_timeline !== false && totalTasks > 0 && (
            <ProgressRing value={completedTasks} max={totalTasks} color="#3b82f6"
              label="Tasks Complete" sublabel={`${completedTasks} of ${totalTasks} tasks`} />
          )}
          {show_budget !== false && totalEstimated > 0 && (
            <ProgressRing value={totalPaid} max={totalEstimated} color="#f59e0b"
              label="Budget Paid" sublabel={`${fmt(totalPaid)} of ${fmt(totalEstimated)}`} />
          )}
        </div>

        {/* ── Budget Breakdown ── */}
        {show_budget !== false && budget.length > 0 && (
          <PortalSection title="Budget Breakdown" icon={<DollarSign size={16} />}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                <thead>
                  <tr>
                    {['Category', 'Description', 'Estimated', 'Actual', 'Paid', 'Status'].map(h => (
                      <th key={h} style={{
                        textAlign: 'left', padding: '10px 14px', fontSize: 10, fontWeight: 600,
                        textTransform: 'uppercase', letterSpacing: '0.08em',
                        color: 'rgba(255,255,255,0.35)', borderBottom: '1px solid rgba(255,255,255,0.08)',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {budget.map((b, i) => (
                    <tr key={b.item_id || i} style={{ transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={cellStyle}>{b.category}</td>
                      <td style={cellStyle}>{b.description}</td>
                      <td style={{ ...cellStyle, fontFamily: "'Geist Sans', monospace" }}>{fmt(b.estimated_cost)}</td>
                      <td style={{ ...cellStyle, fontWeight: 600 }}>{fmt(b.actual_cost)}</td>
                      <td style={{ ...cellStyle }}>{fmt(b.amount_paid)}</td>
                      <td style={cellStyle}>
                        <StatusPill paid={b.paid || (b.amount_paid >= b.actual_cost && b.actual_cost > 0)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{
              display: 'flex', justifyContent: 'flex-end', gap: 20, padding: '14px',
              borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: 13,
            }}>
              <span style={{ color: 'rgba(255,255,255,0.5)' }}>Total Estimated: <strong style={{ color: '#fff' }}>{fmt(totalEstimated)}</strong></span>
              <span style={{ color: 'rgba(255,255,255,0.5)' }}>Total Paid: <strong style={{ color: '#22c55e' }}>{fmt(totalPaid)}</strong></span>
            </div>
          </PortalSection>
        )}

        {/* ── Guest List ── */}
        {show_guests !== false && guests.length > 0 && (
          <PortalSection title="Guest List" icon={<Users size={16} />}>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 8, padding: 16,
            }}>
              {guests.map((g, i) => (
                <div key={g.guest_id || i} style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                  borderRadius: 10, background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)', transition: 'border-color 0.2s',
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: g.rsvp_status === 'confirmed' ? 'rgba(34,197,94,0.15)' :
                      g.rsvp_status === 'declined' ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.06)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700,
                    color: g.rsvp_status === 'confirmed' ? '#22c55e' :
                      g.rsvp_status === 'declined' ? '#ef4444' : 'rgba(255,255,255,0.4)',
                    flexShrink: 0,
                  }}>
                    {g.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{g.name}</p>
                    <p style={{ fontSize: 10, color: rsvpColor(g.rsvp_status), fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {g.rsvp_status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div style={{
              padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.08)',
              display: 'flex', gap: 16, fontSize: 12, color: 'rgba(255,255,255,0.4)',
            }}>
              <span>Total: <strong style={{ color: '#fff' }}>{totalGuests}</strong></span>
              <span>Confirmed: <strong style={{ color: '#22c55e' }}>{confirmed}</strong></span>
              <span>Pending: <strong style={{ color: '#eab308' }}>{guests.filter(g => g.rsvp_status === 'pending').length}</strong></span>
            </div>
          </PortalSection>
        )}

        {/* ── Timeline ── */}
        {show_timeline !== false && tasks.length > 0 && (
          <PortalSection title="Timeline" icon={<CheckSquare size={16} />}>
            {/* Progress bar */}
            <div style={{ padding: '16px 16px 0' }}>
              <div style={{
                height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.08)', overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%', borderRadius: 3, background: 'linear-gradient(90deg, #3b82f6, #60a5fa)',
                  width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%`,
                  transition: 'width 0.8s ease',
                }} />
              </div>
            </div>
            <div style={{ padding: '12px 16px 16px' }}>
              {tasks.map((t, i) => {
                const isCompleted = t.status === 'completed';
                return (
                  <div key={t.task_id || i} style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
                    borderBottom: i < tasks.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                    opacity: isCompleted ? 0.5 : 1, transition: 'opacity 0.2s',
                  }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                      border: `2px solid ${isCompleted ? '#22c55e' : 'rgba(255,255,255,0.2)'}`,
                      background: isCompleted ? '#22c55e' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {isCompleted && <ChevronRight size={12} color="#fff" />}
                    </div>
                    <span style={{
                      flex: 1, fontSize: 13,
                      textDecoration: isCompleted ? 'line-through' : 'none',
                      color: isCompleted ? 'rgba(255,255,255,0.4)' : '#fff',
                    }}>
                      {t.title}
                    </span>
                    {t.priority && (
                      <span style={{
                        fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 4,
                        textTransform: 'uppercase', letterSpacing: '0.04em',
                        background: priorityBg(t.priority), color: priorityColor(t.priority),
                      }}>
                        {t.priority}
                      </span>
                    )}
                    {t.due_date && (
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', whiteSpace: 'nowrap' }}>
                        {new Date(t.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </PortalSection>
        )}

        {/* ── Vendors (always shown, but sanitized) ── */}
        {vendors.length > 0 && (
          <PortalSection title="Vendor Team" icon={<Users size={16} />}>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: 10, padding: 16,
            }}>
              {vendors.map((v, i) => (
                <div key={v.vendor_id || i} style={{
                  padding: '14px 16px', borderRadius: 10,
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                }}>
                  <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{v.name}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)' }}>{v.category}</span>
                    <StatusDot status={v.status} />
                  </div>
                </div>
              ))}
            </div>
          </PortalSection>
        )}

        {/* ── Footer ── */}
        <div style={{
          textAlign: 'center', padding: '40px 24px 24px',
          borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: 40,
        }}>
          {planner_name && (
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 8 }}>
              Shared by <span style={{ color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>{planner_name}</span>
            </p>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Sparkles size={12} color="#3b82f6" />
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.06em' }}>
              Powered by EventCraft
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Shared Sub-components ── */

function PortalSection({ title, icon, children }) {
  return (
    <div style={{
      marginBottom: 24, borderRadius: 16, overflow: 'hidden',
      background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.07)',
    }}>
      <div style={{
        padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <span style={{ color: '#60a5fa' }}>{icon}</span>
        <h3 style={{ fontSize: 14, fontWeight: 600 }}>{title}</h3>
      </div>
      {children}
    </div>
  );
}

function StatusPill({ paid }) {
  return (
    <span style={{
      display: 'inline-flex', padding: '2px 8px', borderRadius: 6, fontSize: 10, fontWeight: 600,
      background: paid ? 'rgba(34,197,94,0.15)' : 'rgba(234,179,8,0.15)',
      color: paid ? '#22c55e' : '#eab308',
    }}>
      {paid ? 'Paid' : 'Unpaid'}
    </span>
  );
}

function StatusDot({ status }) {
  const c = status === 'booked' || status === 'completed' || status === 'confirmed' ? '#22c55e' :
    status === 'contract_sent' ? '#3b82f6' : status === 'negotiating' ? '#eab308' : 'rgba(255,255,255,0.25)';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      fontSize: 10, fontWeight: 500, color: c, textTransform: 'capitalize',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c }} />
      {status?.replace('_', ' ')}
    </span>
  );
}

const cellStyle = {
  padding: '10px 14px', fontSize: 13,
  borderBottom: '1px solid rgba(255,255,255,0.05)',
  color: 'rgba(255,255,255,0.8)',
};

function rsvpColor(status) {
  return status === 'confirmed' ? '#22c55e' : status === 'declined' ? '#ef4444' : status === 'maybe' ? '#60a5fa' : '#eab308';
}

function priorityBg(p) {
  return p === 'urgent' ? 'rgba(239,68,68,0.15)' : p === 'high' ? 'rgba(249,115,22,0.15)' : p === 'medium' ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.05)';
}
function priorityColor(p) {
  return p === 'urgent' ? '#ef4444' : p === 'high' ? '#f97316' : p === 'medium' ? '#60a5fa' : 'rgba(255,255,255,0.4)';
}
