import React, { useState, useRef } from 'react';
import { api } from '../App';
import {
  Link2, Copy, Trash2, Crown, Eye, EyeOff, Lock, Unlock,
  Calendar, Users, DollarSign, CheckSquare, Share2, Mail,
  MessageCircle, Upload, Image, ExternalLink, BarChart3, Shield
} from 'lucide-react';
import toast from 'react-hot-toast';

const API = process.env.REACT_APP_BACKEND_URL;

export default function PortalTab({ eventId, magicLinks, load, isPro, event }) {
  const [mlEmail, setMlEmail] = useState('');
  const [showBudget, setShowBudget] = useState(true);
  const [showGuests, setShowGuests] = useState(true);
  const [showTimeline, setShowTimeline] = useState(true);
  const [password, setPassword] = useState('');
  const [generating, setGenerating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const generateMagicLink = async () => {
    setGenerating(true);
    try {
      await api.post(`/api/events/${eventId}/magic-link`, {
        event_id: eventId, client_email: mlEmail, expires_hours: 72,
        show_budget: showBudget, show_guests: showGuests, show_timeline: showTimeline,
        password: password,
      });
      setMlEmail(''); setPassword(''); load();
      toast.success('Magic link created!');
    } catch (e) { toast.error(e.message); }
    finally { setGenerating(false); }
  };

  const copyPortalLink = (token) => {
    const url = `${window.location.origin}/portal/${token}`;
    navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard!');
  };

  const shareWhatsApp = (token) => {
    const url = `${window.location.origin}/portal/${token}`;
    const text = `Check out our event progress: ${url}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareEmail = (token, clientEmail) => {
    const url = `${window.location.origin}/portal/${token}`;
    const subject = `Event Update: ${event?.title || 'Your Event'}`;
    const body = `Hi,\n\nHere is your client portal link to view the event progress:\n${url}\n\nBest regards`;
    window.open(`mailto:${clientEmail || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  const updateSettings = async (linkId, updates) => {
    try {
      await api.patch(`/api/events/${eventId}/portal-settings/${linkId}`, updates);
      load();
      toast.success('Settings updated');
    } catch (e) { toast.error(e.message); }
  };

  const uploadCoverPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/api/events/${eventId}/cover-photo`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      const { url } = await res.json();
      // Update all magic links for this event with the cover photo
      for (const link of magicLinks) {
        await api.patch(`/api/events/${eventId}/portal-settings/${link.link_id}`, { cover_photo_url: url });
      }
      load();
      toast.success('Cover photo uploaded!');
    } catch (err) { toast.error(err.message); }
    finally { setUploading(false); }
  };

  // Starter gate
  if (!isPro) {
    return (
      <div style={{ position: 'relative' }}>
        <div style={{ filter: 'blur(6px)', pointerEvents: 'none', opacity: 0.5 }}>
          <PortalContent />
        </div>
        <div data-testid="portal-upgrade-overlay" style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 16,
          background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(2px)', borderRadius: 16, zIndex: 5,
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            padding: '3px', borderRadius: 16,
          }}>
            <div style={{
              background: 'var(--surface)', borderRadius: 14, padding: '32px 40px',
              textAlign: 'center', maxWidth: 380,
            }}>
              <Crown size={32} style={{ color: '#f59e0b', marginBottom: 12 }} />
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Upgrade to Pro</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.5 }}>
                Unlock the Client Portal to share beautiful, read-only event summaries with your clients.
              </p>
              <a href="/pricing" className="ec-btn ec-btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                <Crown size={14} /> View Plans
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="portal-tab">
      <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
        Client Portal <span className="ec-badge ec-badge-blue"><Crown size={10} /> Pro</span>
      </h2>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        Generate read-only links for clients to view event progress. Control visibility and security.
      </p>

      {/* ── Create New Link ── */}
      <div className="ec-glass" style={{ padding: 20, marginBottom: 20, borderRadius: 14 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Link2 size={14} style={{ color: 'var(--accent)' }} /> Create New Portal Link
        </h3>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <input data-testid="magic-link-email" className="ec-input" placeholder="Client email (optional)"
            value={mlEmail} onChange={e => setMlEmail(e.target.value)} style={{ flex: 1 }} />
        </div>

        {/* Visibility Toggles */}
        <div style={{ marginBottom: 16 }}>
          <label className="ec-label" style={{ marginBottom: 8 }}>Visibility Controls</label>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <ToggleSwitch data-testid="toggle-budget" label="Budget" icon={<DollarSign size={13} />} checked={showBudget} onChange={setShowBudget} />
            <ToggleSwitch data-testid="toggle-guests" label="Guest List" icon={<Users size={13} />} checked={showGuests} onChange={setShowGuests} />
            <ToggleSwitch data-testid="toggle-timeline" label="Timeline" icon={<CheckSquare size={13} />} checked={showTimeline} onChange={setShowTimeline} />
          </div>
        </div>

        {/* Password */}
        <div style={{ marginBottom: 16 }}>
          <label className="ec-label">Access Password (optional)</label>
          <div style={{ position: 'relative', maxWidth: 320 }}>
            <Lock size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input data-testid="portal-password-input" className="ec-input" type="password" placeholder="Leave empty for no password"
              value={password} onChange={e => setPassword(e.target.value)}
              style={{ paddingLeft: 32 }} />
          </div>
        </div>

        <button data-testid="generate-magic-link-btn" onClick={generateMagicLink}
          disabled={generating}
          className="ec-btn ec-btn-primary" style={{ minWidth: 180 }}>
          {generating ? <span className="ec-loader" style={{ width: 14, height: 14 }} /> : <Link2 size={14} />}
          Generate Link
        </button>
      </div>

      {/* ── Cover Photo Upload ── */}
      <div className="ec-glass" style={{ padding: 20, marginBottom: 20, borderRadius: 14 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Image size={14} style={{ color: 'var(--accent)' }} /> Cover Photo
        </h3>
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>
          Upload a hero image for the client portal background. Max 5MB.
        </p>
        {magicLinks.some(l => l.cover_photo_url) && (
          <div style={{ marginBottom: 12, borderRadius: 10, overflow: 'hidden', maxHeight: 120 }}>
            <img src={`${API}${magicLinks.find(l => l.cover_photo_url)?.cover_photo_url}`}
              alt="Cover" style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 10 }} />
          </div>
        )}
        <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }}
          onChange={uploadCoverPhoto} />
        <button className="ec-btn ec-btn-secondary" onClick={() => fileInputRef.current?.click()} disabled={uploading || magicLinks.length === 0}>
          {uploading ? <span className="ec-loader" style={{ width: 14, height: 14 }} /> : <Upload size={14} />}
          {magicLinks.length === 0 ? 'Generate a link first' : 'Upload Photo'}
        </button>
      </div>

      {/* ── Active Links ── */}
      {magicLinks.length > 0 && (
        <div className="ec-glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              <BarChart3 size={14} style={{ color: 'var(--accent)' }} /> Active Links
            </h3>
            <span className="ec-badge ec-badge-blue">{magicLinks.length} link{magicLinks.length > 1 ? 's' : ''}</span>
          </div>

          {magicLinks.map(l => (
            <LinkCard key={l.link_id} link={l} eventId={eventId}
              copyPortalLink={copyPortalLink} shareWhatsApp={shareWhatsApp}
              shareEmail={shareEmail} updateSettings={updateSettings} load={load} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Toggle Switch ── */
function ToggleSwitch({ label, icon, checked, onChange, ...rest }) {
  return (
    <button {...rest} onClick={() => onChange(!checked)} className="ec-btn" style={{
      padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 500,
      background: checked ? 'var(--accent-soft)' : 'var(--surface-hover)',
      color: checked ? 'var(--accent)' : 'var(--text-muted)',
      border: `1px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
      transition: 'all 0.2s',
    }}>
      {icon} {label} {checked ? <Eye size={12} /> : <EyeOff size={12} />}
    </button>
  );
}

/* ── Link Card (per magic link) ── */
function LinkCard({ link, eventId, copyPortalLink, shareWhatsApp, shareEmail, updateSettings, load }) {
  const isExpired = new Date(link.expires_at) < new Date();

  return (
    <div data-testid={`link-card-${link.link_id}`} style={{
      padding: '16px 18px', borderBottom: '1px solid var(--border-subtle)',
      opacity: isExpired ? 0.5 : 1,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {link.client_email || 'No email'} &middot; Created {new Date(link.created_at).toLocaleDateString()}
          </span>
          {isExpired && <span className="ec-badge ec-badge-red" style={{ marginLeft: 8 }}>Expired</span>}
          {link.has_password && (
            <span className="ec-badge ec-badge-yellow" style={{ marginLeft: 8 }}>
              <Lock size={9} /> Password
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {/* View Count */}
          <div data-testid={`views-${link.link_id}`} style={{
            display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px',
            borderRadius: 6, background: 'var(--accent-soft)', fontSize: 12, fontWeight: 600, color: 'var(--accent)',
          }}>
            <Eye size={12} /> {link.views || 0}
          </div>
        </div>
      </div>

      {/* Toggle Badges */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
        <SettingBadge label="Budget" active={link.show_budget}
          onClick={() => updateSettings(link.link_id, { show_budget: !link.show_budget })} />
        <SettingBadge label="Guests" active={link.show_guests}
          onClick={() => updateSettings(link.link_id, { show_guests: !link.show_guests })} />
        <SettingBadge label="Timeline" active={link.show_timeline}
          onClick={() => updateSettings(link.link_id, { show_timeline: !link.show_timeline })} />
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button data-testid={`copy-link-${link.link_id}`} onClick={() => copyPortalLink(link.token)}
          className="ec-btn ec-btn-secondary" style={{ padding: '5px 10px', fontSize: 11 }}>
          <Copy size={12} /> Copy Link
        </button>
        <button onClick={() => shareWhatsApp(link.token)}
          className="ec-btn ec-btn-secondary" style={{ padding: '5px 10px', fontSize: 11, color: '#25d366' }}>
          <MessageCircle size={12} /> WhatsApp
        </button>
        <button onClick={() => shareEmail(link.token, link.client_email)}
          className="ec-btn ec-btn-secondary" style={{ padding: '5px 10px', fontSize: 11 }}>
          <Mail size={12} /> Email
        </button>
        <button onClick={() => {
          window.open(`/portal/${link.token}`, '_blank');
        }} className="ec-btn ec-btn-ghost" style={{ padding: '5px 10px', fontSize: 11 }}>
          <ExternalLink size={12} /> Preview
        </button>
        <button data-testid={`delete-link-${link.link_id}`}
          onClick={async () => { await api.del(`/api/magic-link/${link.link_id}`); load(); }}
          className="ec-btn ec-btn-ghost" style={{ padding: '5px 10px', fontSize: 11, color: 'var(--error)', marginLeft: 'auto' }}>
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}

/* ── Setting Badge (inline toggle) ── */
function SettingBadge({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: 'pointer',
      border: `1px solid ${active ? 'var(--success)' : 'var(--border)'}`,
      background: active ? '#dcfce7' : 'var(--surface-hover)',
      color: active ? '#16a34a' : 'var(--text-muted)',
      transition: 'all 0.15s',
    }}>
      {active ? <Eye size={10} /> : <EyeOff size={10} />} {label}
    </button>
  );
}

/* ── Blurred placeholder for non-Pro ── */
function PortalContent() {
  return (
    <div>
      <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Client Portal</h2>
      <div className="ec-glass" style={{ padding: 20, borderRadius: 14, marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <div className="ec-input" style={{ height: 36 }} />
          <div className="ec-btn ec-btn-primary" style={{ width: 160, height: 36 }} />
        </div>
      </div>
      <div className="ec-glass" style={{ padding: 20, borderRadius: 14, height: 200 }} />
    </div>
  );
}
