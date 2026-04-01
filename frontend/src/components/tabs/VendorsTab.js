import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Plus, Edit3, Save, Trash2, Phone, Mail,
  Search, ChevronDown, ChevronUp, X
} from 'lucide-react';
import toast from 'react-hot-toast';
import { EmptyState, FS } from '../shared/FormHelpers';

const VENDOR_CATS = ['Venue', 'Catering', 'Photography', 'Music/DJ', 'Florist', 'Decor', 'Transportation', 'Security', 'AV Equipment', 'Other'];
const VENDOR_STATUSES = ['inquiry', 'negotiating', 'contract_sent', 'booked', 'completed'];
const VENDOR_STATUS_COLORS = {
  inquiry: 'ec-badge-gray', negotiating: 'ec-badge-yellow', contract_sent: 'ec-badge-blue',
  booked: 'ec-badge-green', completed: 'ec-badge-green',
};
const VENDOR_STATUS_LABELS = {
  inquiry: 'Inquiry', negotiating: 'Negotiating', contract_sent: 'Contract Sent',
  booked: 'Booked', completed: 'Completed',
};
const COUNTRY_CODES = [
  { dial: '+1', code: 'US' }, { dial: '+1', code: 'CA' }, { dial: '+44', code: 'GB' },
  { dial: '+91', code: 'IN' }, { dial: '+971', code: 'AE' }, { dial: '+966', code: 'SA' },
  { dial: '+974', code: 'QA' }, { dial: '+973', code: 'BH' }, { dial: '+968', code: 'OM' },
  { dial: '+965', code: 'KW' }, { dial: '+61', code: 'AU' }, { dial: '+64', code: 'NZ' },
  { dial: '+33', code: 'FR' }, { dial: '+49', code: 'DE' }, { dial: '+39', code: 'IT' },
  { dial: '+34', code: 'ES' }, { dial: '+351', code: 'PT' }, { dial: '+31', code: 'NL' },
  { dial: '+32', code: 'BE' }, { dial: '+41', code: 'CH' }, { dial: '+43', code: 'AT' },
  { dial: '+46', code: 'SE' }, { dial: '+47', code: 'NO' }, { dial: '+45', code: 'DK' },
  { dial: '+358', code: 'FI' }, { dial: '+48', code: 'PL' }, { dial: '+420', code: 'CZ' },
  { dial: '+353', code: 'IE' }, { dial: '+30', code: 'GR' }, { dial: '+90', code: 'TR' },
  { dial: '+7', code: 'RU' }, { dial: '+380', code: 'UA' }, { dial: '+40', code: 'RO' },
  { dial: '+36', code: 'HU' }, { dial: '+86', code: 'CN' }, { dial: '+81', code: 'JP' },
  { dial: '+82', code: 'KR' }, { dial: '+65', code: 'SG' }, { dial: '+60', code: 'MY' },
  { dial: '+66', code: 'TH' }, { dial: '+63', code: 'PH' }, { dial: '+62', code: 'ID' },
  { dial: '+84', code: 'VN' }, { dial: '+852', code: 'HK' }, { dial: '+886', code: 'TW' },
  { dial: '+880', code: 'BD' }, { dial: '+92', code: 'PK' }, { dial: '+94', code: 'LK' },
  { dial: '+977', code: 'NP' }, { dial: '+55', code: 'BR' }, { dial: '+52', code: 'MX' },
  { dial: '+54', code: 'AR' }, { dial: '+57', code: 'CO' }, { dial: '+56', code: 'CL' },
  { dial: '+51', code: 'PE' }, { dial: '+593', code: 'EC' }, { dial: '+27', code: 'ZA' },
  { dial: '+234', code: 'NG' }, { dial: '+254', code: 'KE' }, { dial: '+233', code: 'GH' },
  { dial: '+20', code: 'EG' }, { dial: '+212', code: 'MA' }, { dial: '+216', code: 'TN' },
  { dial: '+255', code: 'TZ' }, { dial: '+256', code: 'UG' }, { dial: '+251', code: 'ET' },
  { dial: '+972', code: 'IL' }, { dial: '+962', code: 'JO' }, { dial: '+961', code: 'LB' },
];

export default function VendorsTab({ vendors, event, editingVendor, setEditingVendor, patchVendor, onAdd, onDelete, fmt }) {
  const statusCounts = VENDOR_STATUSES.reduce((acc, s) => {
    acc[s] = vendors.filter(v => v.status === s).length;
    return acc;
  }, {});
  const totalCost = vendors.reduce((s, v) => s + (v.cost || 0), 0);

  return (
    <div>
      {/* Summary row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, marginBottom: 20 }}>
        {[
          { l: 'Total', v: vendors.length, sub: fmt(totalCost) },
          { l: 'Booked', v: statusCounts.booked || 0, cls: 'ec-badge-green' },
          { l: 'Negotiating', v: statusCounts.negotiating || 0, cls: 'ec-badge-yellow' },
          { l: 'Inquiry', v: statusCounts.inquiry || 0, cls: 'ec-badge-gray' },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="ec-glass" style={{ padding: 14, borderRadius: 14 }}>
            <p style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{s.v}</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.l}</p>
            {s.sub && <p style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>{s.sub}</p>}
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700 }}>Vendors ({vendors.length})</h2>
        <button data-testid="add-vendors-btn" onClick={onAdd} className="ec-btn ec-btn-primary"><Plus size={14} /> Add Vendor</button>
      </div>

      {vendors.length === 0 ? (
        <EmptyState icon={<Users size={32} />} title="No vendors yet" desc="Add your first vendor to start managing your event team." />
      ) : (
        <div className="ec-glass" style={{ overflow: 'hidden', borderRadius: 14 }}>
          <table className="ec-table ec-table-hover">
            <thead>
              <tr><th>Vendor</th><th>Category</th><th>Contact</th><th>Cost</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {vendors.map(v => {
                const isEditing = editingVendor === v.vendor_id;
                const statusKey = v.status || 'inquiry';
                return (
                  <tr key={v.vendor_id} data-testid={`vendor-row-${v.vendor_id}`}>
                    <td style={{ fontWeight: 600 }}>{v.name}</td>
                    <td style={{ fontSize: 12 }}>{v.category}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        {v.contact_email && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span style={{ fontSize: 12, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.contact_email}</span>
                            <a data-testid={`mail-vendor-${v.vendor_id}`}
                              href={`mailto:${v.contact_email}?subject=${encodeURIComponent(`${event?.title || 'Event'} - Inquiry`)}`}
                              title="Send email" style={{ color: 'var(--accent)', lineHeight: 1, flexShrink: 0 }}>
                              <Mail size={12} />
                            </a>
                          </div>
                        )}
                        {isEditing ? (
                          <input data-testid={`vendor-phone-edit-${v.vendor_id}`} className="ec-inline-edit" defaultValue={v.contact_phone || ''} placeholder="Phone"
                            onBlur={e => patchVendor(v.vendor_id, { contact_phone: e.target.value })} style={{ fontSize: 11, width: 130 }} />
                        ) : (
                          <span style={{ fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3 }}
                            onClick={() => setEditingVendor(v.vendor_id)}>
                            <Phone size={10} /> {v.contact_phone || 'Add phone'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      {isEditing ? (
                        <input data-testid={`vendor-cost-edit-${v.vendor_id}`} className="ec-inline-edit" type="number" defaultValue={v.cost || 0}
                          style={{ width: 90, fontFamily: 'var(--font-mono)', fontWeight: 600 }}
                          onBlur={e => patchVendor(v.vendor_id, { cost: parseFloat(e.target.value) || 0 })} />
                      ) : (
                        <span data-testid={`vendor-cost-${v.vendor_id}`}
                          style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
                          onClick={() => setEditingVendor(v.vendor_id)}>
                          {fmt(v.cost || 0)}
                        </span>
                      )}
                    </td>
                    <td>
                      <select data-testid={`vendor-status-${v.vendor_id}`}
                        className={`ec-badge ${VENDOR_STATUS_COLORS[statusKey] || 'ec-badge-gray'}`}
                        value={statusKey}
                        onChange={e => patchVendor(v.vendor_id, { status: e.target.value })}
                        style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto', paddingRight: 4 }}>
                        {VENDOR_STATUSES.map(s => <option key={s} value={s}>{VENDOR_STATUS_LABELS[s]}</option>)}
                      </select>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button data-testid={`edit-vendor-${v.vendor_id}`}
                          onClick={() => setEditingVendor(isEditing ? null : v.vendor_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: isEditing ? 'var(--accent)' : 'var(--text-muted)' }}>
                          {isEditing ? <Save size={13} /> : <Edit3 size={13} />}
                        </button>
                        <button data-testid={`delete-vendor-${v.vendor_id}`} onClick={() => onDelete(v.vendor_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AddVendorModal({ vf, setVf, savedVendors, onSubmit, onCancel }) {
  const nameRef = useRef(null);
  const hasFocused = useRef(false);
  const [local, setLocal] = useState({ ...vf, cost: vf.cost || '' });
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_DIGITS_ONLY = /[^0-9]/g;

  useEffect(() => {
    if (!hasFocused.current) { nameRef.current?.focus(); hasFocused.current = true; }
  }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onCancel]);

  const filtered = savedVendors.filter(sv =>
    sv.name.toLowerCase().includes(searchQuery.toLowerCase()) && sv.name !== local.name
  );

  const selectSaved = (sv) => {
    setLocal(prev => ({
      ...prev,
      name: sv.name,
      category: sv.category || prev.category,
      contact_email: sv.contact_email || prev.contact_email,
      contact_phone: sv.contact_phone || prev.contact_phone,
      cost: sv.cost || prev.cost,
    }));
    setSearchOpen(false);
    setSearchQuery('');
    setEmailError('');
    setPhoneError('');
    toast.success(`Autofilled from ${sv.name}`);
  };

  const formatPhone = (raw, code) => {
    const digits = raw.replace(PHONE_DIGITS_ONLY, '');
    if (code === '+1') {
      if (digits.length <= 3) return digits;
      if (digits.length <= 6) return `(${digits.slice(0,3)}) ${digits.slice(3)}`;
      return `(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6,10)}`;
    }
    if (code === '+91') {
      if (digits.length <= 5) return digits;
      return `${digits.slice(0,5)}-${digits.slice(5,10)}`;
    }
    if (digits.length <= 4) return digits;
    if (digits.length <= 7) return `${digits.slice(0,3)} ${digits.slice(3)}`;
    return `${digits.slice(0,3)} ${digits.slice(3,6)} ${digits.slice(6,10)}`;
  };

  const handlePhoneChange = (raw) => {
    const digits = raw.replace(PHONE_DIGITS_ONLY, '');
    const code = local._phoneCode || '+1';
    const formatted = formatPhone(digits, code);
    setLocal({ ...local, contact_phone: formatted, _phoneDigits: digits });
    if (digits.length > 0 && digits.length < 7) {
      setPhoneError('Phone number too short');
    } else if (digits.length > 15) {
      setPhoneError('Phone number too long');
    } else {
      setPhoneError('');
    }
  };

  const handleEmailChange = (val) => {
    setLocal({ ...local, contact_email: val });
    if (val && !EMAIL_RE.test(val)) {
      setEmailError('Invalid email format');
    } else {
      setEmailError('');
    }
  };

  const isValid = local.name && !emailError && !phoneError;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValid) return;
    const submitData = { ...local, cost: parseFloat(local.cost) || 0 };
    if (submitData._phoneCode) {
      submitData.contact_phone = submitData.contact_phone ? `${submitData._phoneCode} ${submitData.contact_phone}` : '';
    }
    delete submitData._phoneCode;
    delete submitData._phoneDigits;
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && isValid) { e.preventDefault(); handleSubmit(e); } }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
          <Users size={18} />
        </div>
        <div>
          <h3 data-testid="add-vendor-modal-title" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.2 }}>Add Vendor</h3>
          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>New vendor or pick from your saved contacts</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {savedVendors.length > 0 && (
          <div>
            <button type="button" data-testid="search-saved-vendors-btn"
              onClick={() => setSearchOpen(!searchOpen)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, width: '100%', padding: '8px 12px',
                borderRadius: 8, border: '1px dashed var(--accent)', background: 'var(--accent-soft)',
                cursor: 'pointer', fontSize: 12, fontWeight: 500, color: 'var(--accent)', transition: 'all 0.15s'
              }}>
              <Search size={13} /> Search Saved Vendors ({savedVendors.length})
              {searchOpen ? <ChevronUp size={12} style={{ marginLeft: 'auto' }} /> : <ChevronDown size={12} style={{ marginLeft: 'auto' }} />}
            </button>
            {searchOpen && (
              <div style={{ marginTop: 6, border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden', background: 'var(--surface)' }}>
                <div style={{ padding: '6px 10px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <input data-testid="saved-vendor-search-input" className="ec-input" placeholder="Type to filter..."
                    value={searchQuery} onChange={e => setSearchQuery(e.target.value)} autoFocus
                    style={{ fontSize: 12, padding: '5px 8px', border: 'none', background: 'transparent' }} />
                </div>
                <div style={{ maxHeight: 140, overflowY: 'auto' }}>
                  {filtered.length === 0 ? (
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: 12 }}>No matches found</p>
                  ) : filtered.map((sv, i) => (
                    <button key={i} type="button" data-testid={`saved-vendor-option-${i}`}
                      onClick={() => selectSaved(sv)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px',
                        border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12,
                        borderBottom: '1px solid var(--border-subtle)', color: 'var(--text)', textAlign: 'left'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontWeight: 600 }}>{sv.name}</span>
                        <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>{sv.category}</span>
                      </div>
                      {sv.contact_email && <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{sv.contact_email}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          <label className="ec-label">Vendor Name</label>
          <input ref={nameRef} data-testid="vendor-name-input" className="ec-input" value={local.name}
            onChange={e => setLocal({ ...local, name: e.target.value })} required placeholder="e.g. Grand Venue Co." />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <FS l="Category" v={local.category} s={v => setLocal({...local, category: v})} opts={VENDOR_CATS} tid="vendor-category-select" />
          <FS l="Status" v={local.status} s={v => setLocal({...local, status: v})} opts={VENDOR_STATUSES.map(s => s)} tid="vendor-status-select" />
        </div>

        <div>
          <label className="ec-label">Cost</label>
          <input data-testid="vendor-cost-input" className="ec-input" type="number" min="0" step="any"
            placeholder="0"
            value={local.cost}
            onChange={e => setLocal({ ...local, cost: e.target.value })} />
          {(parseFloat(local.cost) || 0) > 0 && (
            <p style={{ fontSize: 10, color: 'var(--accent)', marginTop: 3, fontWeight: 500 }}>
              This will auto-sync a {(parseFloat(local.cost) || 0).toLocaleString()} line item to your Budget
            </p>
          )}
        </div>

        <div>
          <label className="ec-label">Email</label>
          <input data-testid="vendor-email-input" className="ec-input" type="email"
            placeholder="vendor@example.com"
            value={local.contact_email}
            onChange={e => handleEmailChange(e.target.value)}
            style={emailError ? { borderColor: 'var(--error)', boxShadow: '0 0 0 2px rgba(239,68,68,0.15)' } : {}} />
          {emailError && (
            <p data-testid="vendor-email-error" style={{ fontSize: 10, color: 'var(--error)', marginTop: 3, fontWeight: 500 }}>
              {emailError}
            </p>
          )}
        </div>

        <div>
          <label className="ec-label">Phone</label>
          <div style={{ display: 'flex', gap: 0 }}>
            <select data-testid="vendor-phone-code" value={local._phoneCode || '+1'}
              onChange={e => setLocal({ ...local, _phoneCode: e.target.value })}
              style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRight: 'none',
                borderRadius: '8px 0 0 8px', padding: '8px 4px', fontSize: 12, fontWeight: 600,
                color: 'var(--text)', fontFamily: 'var(--font)', outline: 'none', cursor: 'pointer',
                minWidth: 72,
              }}>
              {COUNTRY_CODES.map(c => <option key={c.code + c.dial} value={c.dial}>{c.dial} {c.code}</option>)}
            </select>
            <input data-testid="vendor-phone-input" className="ec-input" type="tel"
              placeholder={local._phoneCode === '+91' ? 'XXXXX-XXXXX' : '(555) 000-0000'}
              value={local.contact_phone}
              onChange={e => handlePhoneChange(e.target.value)}
              style={{
                borderRadius: '0 8px 8px 0', borderLeft: 'none',
                ...(phoneError ? { borderColor: 'var(--error)', boxShadow: '0 0 0 2px rgba(239,68,68,0.15)' } : {}),
              }} />
          </div>
          {phoneError && (
            <p data-testid="vendor-phone-error" style={{ fontSize: 10, color: 'var(--error)', marginTop: 3, fontWeight: 500 }}>
              {phoneError}
            </p>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'center', marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Enter to add · Esc to cancel</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={onCancel} className="ec-btn ec-btn-secondary">Cancel</button>
          <button type="submit" data-testid="modal-submit-btn" className="ec-btn ec-btn-primary"
            disabled={!isValid}
            style={{ opacity: isValid ? 1 : 0.5 }}>
            <Plus size={14} /> Add Vendor
          </button>
        </div>
      </div>
    </form>
  );
}
