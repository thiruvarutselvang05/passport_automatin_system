import React, { useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const iBase = { width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color .2s' };
const iFocus = e => (e.target.style.borderColor = 'rgba(0,212,255,0.45)');
const iBlur  = e => (e.target.style.borderColor = 'rgba(255,255,255,0.1)');
const Lbl = ({ c }) => <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 7 }}>{c}</label>;

const SupportTicket = ({ onClose }) => {
  const [form, setForm] = useState({ subject: '', category: 'GENERAL', message: '' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.subject.trim() || !form.message.trim()) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      await api.post('/support/tickets', form);
      toast.success("Ticket submitted! We'll respond within 24 hours.");
      onClose?.();
    } catch { toast.error('Failed to submit ticket'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ borderRadius: 18, background: 'rgba(14,20,32,0.92)', backdropFilter: 'blur(18px)', border: '1px solid rgba(0,212,255,0.2)', overflow: 'hidden' }}>
      <div style={{ padding: '14px 22px', borderBottom: '1px solid rgba(0,212,255,0.08)', display: 'flex', alignItems: 'center', gap: 9 }}>
        <div style={{ width: 3, height: 16, background: '#00d4ff', borderRadius: 2 }} />
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>📬 Submit Support Ticket</h3>
      </div>
      <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <Lbl c="Category" />
          <select value={form.category} onChange={e => set('category', e.target.value)}
            style={{ ...iBase, cursor: 'pointer' }} onFocus={iFocus} onBlur={iBlur}>
            {[['GENERAL','General'],['BOOKING','Booking Issue'],['PAYMENT','Payment'],['ACCOUNT','Account'],['TECHNICAL','Technical']].map(([v,l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <Lbl c="Subject" />
          <input value={form.subject} onChange={e => set('subject', e.target.value)} placeholder="Brief description of your issue" style={iBase} onFocus={iFocus} onBlur={iBlur} />
        </div>
        <div>
          <Lbl c="Message" />
          <textarea rows={4} value={form.message} onChange={e => set('message', e.target.value)} placeholder="Describe your issue in detail…" style={{ ...iBase, resize: 'vertical', lineHeight: 1.6 }} onFocus={iFocus} onBlur={iBlur} />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {onClose && (
            <button onClick={onClose}
              style={{ padding: '11px 20px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 11, color: 'rgba(255,255,255,0.55)', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}>
              Cancel
            </button>
          )}
          <button onClick={submit} disabled={loading}
            style={{ flex: 1, padding: '11px', background: 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: loading ? 0.7 : 1, boxShadow: '0 4px 16px rgba(0,212,255,0.3)', transition: 'all .2s' }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => e.currentTarget.style.transform = ''}>
            {loading ? 'Submitting…' : 'Submit Ticket'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SupportTicket;
