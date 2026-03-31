import React, { useState, useEffect, useRef } from 'react';
import { useAuth, api } from '../App';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, DollarSign, CheckSquare, Mail, Users, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AIAssistant() {
  const { user } = useAuth();
  const [open, setOpen] = useState(() => {
    try { return sessionStorage.getItem('ec_ai_open') === 'true'; } catch { return false; }
  });
  const [messages, setMessages] = useState(() => {
    try { const s = sessionStorage.getItem('ec_ai_msgs'); return s ? JSON.parse(s) : []; } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [eventId, setEventId] = useState(() => {
    try { return sessionStorage.getItem('ec_ai_event') || null; } catch { return null; }
  });
  const [events, setEvents] = useState([]);
  const endRef = useRef(null);

  const tier = user?.tier === 'professional_trial' ? 'professional' : (user?.tier || 'starter');
  const isPro = tier === 'professional';

  // Persist state
  useEffect(() => { try { sessionStorage.setItem('ec_ai_open', open); } catch {} }, [open]);
  useEffect(() => { try { sessionStorage.setItem('ec_ai_msgs', JSON.stringify(messages)); } catch {} }, [messages]);
  useEffect(() => { try { sessionStorage.setItem('ec_ai_event', eventId || ''); } catch {} }, [eventId]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // Load events list when panel opens
  useEffect(() => {
    if (open && events.length === 0) {
      api.get('/api/events').then(setEvents).catch(() => {});
    }
  }, [open, events.length]);

  const send = async (overrideMsg) => {
    const msg = (overrideMsg || input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(p => [...p, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      const payload = { message: msg };
      if (eventId) payload.event_id = eventId;
      const r = await api.post('/api/ai/chat', payload);
      setMessages(p => [...p, { role: 'ai', text: r.response }]);
    } catch (err) {
      setMessages(p => [...p, { role: 'ai', text: `Error: ${err.message}` }]);
    } finally { setLoading(false); }
  };

  if (!user) return null;

  return (
    <>
      {/* Floating Toggle Button */}
      {!open && (
        <button data-testid="ai-fab" onClick={() => {
          if (!isPro) { toast.error('AI Assistant is a Pro feature. Upgrade to unlock!'); return; }
          setOpen(true);
        }}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9998,
          width: 52, height: 52, borderRadius: 16, border: 'none', cursor: 'pointer',
          background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
          boxShadow: '0 4px 20px rgba(59,130,246,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.08)'; e.currentTarget.style.boxShadow = '0 6px 28px rgba(59,130,246,0.55)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(59,130,246,0.4)'; }}>
          <Bot size={22} color="white" />
          {!isPro && <span style={{ position: 'absolute', top: -3, right: -3, fontSize: 7, fontWeight: 800, background: '#f59e0b', color: 'white', borderRadius: 4, padding: '2px 4px', lineHeight: 1 }}>PRO</span>}
          {messages.length > 0 && (
            <span style={{ position: 'absolute', top: -4, left: -4, width: 18, height: 18, borderRadius: '50%', background: 'var(--error)', color: 'white', fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--bg)' }}>
              {messages.filter(m => m.role === 'ai').length}
            </span>
          )}
        </button>
      )}

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            data-testid="ai-panel"
            style={{
              position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
              width: 380, height: 540, maxHeight: 'calc(100vh - 48px)',
              borderRadius: 18, overflow: 'hidden',
              background: 'var(--surface)', border: '1px solid var(--border)',
              boxShadow: '0 16px 48px rgba(0,0,0,0.25)',
              backdropFilter: 'blur(20px)',
              display: 'flex', flexDirection: 'column',
            }}>
            {/* Header */}
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: '#3B82F618', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={15} color="#3B82F6" />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700 }}>Event Assistant</span>
                <span style={{ fontSize: 8, fontWeight: 700, background: '#3B82F620', color: '#3B82F6', borderRadius: 4, padding: '2px 5px' }}>AI</span>
              </div>
              <button data-testid="close-ai-btn" onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}><X size={16} /></button>
            </div>

            {/* Event Selector */}
            {events.length > 0 && (
              <div style={{ padding: '6px 16px', borderBottom: '1px solid var(--border-subtle)', flexShrink: 0 }}>
                <select data-testid="ai-event-selector" value={eventId || ''} onChange={e => { setEventId(e.target.value || null); setMessages([]); }}
                  style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 11, padding: '5px 8px', cursor: 'pointer', fontWeight: 600 }}>
                  <option value="">General (no event context)</option>
                  {events.map(ev => <option key={ev.event_id} value={ev.event_id}>{ev.title}</option>)}
                </select>
              </div>
            )}

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', padding: '16px 0', color: 'var(--text-muted)' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: '#3B82F610', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                    <Bot size={20} color="#3B82F6" style={{ opacity: 0.5 }} />
                  </div>
                  <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 3 }}>
                    {eventId ? 'Ask about this event' : 'Select an event for context'}
                  </p>
                  <p style={{ fontSize: 10, marginBottom: 14, color: 'var(--text-muted)' }}>
                    Full access to budget, guests, vendors & tasks.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {[
                      { text: 'How is my budget?', icon: <DollarSign size={11} /> },
                      { text: 'Show my next tasks', icon: <CheckSquare size={11} /> },
                      { text: 'Draft a vendor email', icon: <Mail size={11} /> },
                      { text: 'Guest RSVP summary', icon: <Users size={11} /> },
                    ].map(q => (
                      <button key={q.text} data-testid={`ai-quick-${q.text.replace(/\s+/g, '-').toLowerCase()}`}
                        onClick={() => send(q.text)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 7, width: '100%', padding: '8px 12px',
                          borderRadius: 8, border: '1px solid var(--border)', background: 'transparent',
                          cursor: 'pointer', fontSize: 11, fontWeight: 500, color: 'var(--text)', textAlign: 'left',
                          transition: 'all 0.15s'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-soft)'; e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text)'; }}>
                        <span style={{ color: '#3B82F6', flexShrink: 0 }}>{q.icon}</span>
                        {q.text}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} data-testid={`ai-msg-${i}`} style={{ marginBottom: 12, display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  {m.role === 'ai' && (
                    <div style={{ width: 22, height: 22, borderRadius: 6, background: '#3B82F615', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginRight: 6, marginTop: 2 }}>
                      <Bot size={11} color="#3B82F6" />
                    </div>
                  )}
                  <div style={{
                    maxWidth: '80%', padding: '9px 13px', fontSize: 12, lineHeight: 1.6, whiteSpace: 'pre-wrap',
                    borderRadius: m.role === 'user' ? '12px 12px 3px 12px' : '12px 12px 12px 3px',
                    background: m.role === 'user' ? 'linear-gradient(135deg, #3B82F6, #2563EB)' : 'var(--bg)',
                    color: m.role === 'user' ? 'white' : 'var(--text)',
                    border: m.role === 'ai' ? '1px solid var(--border)' : 'none',
                    backdropFilter: m.role === 'ai' ? 'blur(12px)' : 'none',
                    boxShadow: m.role === 'user' ? '0 2px 8px rgba(59,130,246,0.3)' : '0 1px 3px rgba(0,0,0,0.08)',
                  }}>{m.text}</div>
                </div>
              ))}
              {loading && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 0' }}>
                  <div style={{ width: 22, height: 22, borderRadius: 6, background: '#3B82F615', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={11} color="#3B82F6" />
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[0, 1, 2].map(d => (
                      <div key={d} style={{ width: 5, height: 5, borderRadius: '50%', background: '#3B82F6', animation: `pulse 1.2s ease-in-out ${d * 0.2}s infinite` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: 6, flexShrink: 0 }}>
              <input data-testid="ai-input" className="ec-input" placeholder={eventId ? "Ask about your event..." : "Ask about event planning..."} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} style={{ fontSize: 12 }} />
              <button data-testid="ai-send-btn" onClick={() => send()} className="ec-btn ec-btn-primary" disabled={loading} style={{ padding: '7px 10px' }}><Send size={13} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
