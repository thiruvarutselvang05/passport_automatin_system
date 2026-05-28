import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import toast from 'react-hot-toast';
import FAQAccordion from '../components/common/FAQAccordion';
import SkeletonLoader from '../components/common/SkeletonLoader';
import StatusBadge from '../components/common/StatusBadge';

const FAQS = [
  { q: 'How do I book an appointment?', a: 'Go to Find Providers, select a doctor, pick an available slot and complete checkout via Razorpay. The whole process takes under 2 minutes.' },
  { q: 'Can I reschedule or cancel?', a: 'Yes. Visit My Appointments, select the appointment and choose Reschedule or Cancel. Free cancellation up to 24 hours before the appointment.' },
  { q: 'How do refunds work?', a: 'Refunds are processed automatically on eligible cancellation. Expect 3–5 business days for the amount to reflect in your account.' },
  { q: 'How do I reset my password?', a: 'On the Login page, click Forgot Password. Enter your registered email to receive an OTP and set a new password.' },
  { q: 'Is my health data secure?', a: 'All data is AES-256 encrypted at rest and in transit. We are fully GDPR-compliant and never share your data with third parties.' },
  { q: 'How do loyalty points work?', a: 'You earn points on every booking. Points can be redeemed for wallet credits (100 pts = ₹100). Your tier unlocks additional discounts.' },
];

const inputStyle = (focusColor = '#00d4ff') => ({
  base: { width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color .2s' },
  focus: { borderColor: focusColor },
  blur:  { borderColor: 'rgba(255,255,255,0.1)' },
});

const SupportPage = () => {
  const [tab, setTab]               = useState('faq');
  const [form, setForm]             = useState({ subject: '', category: 'general', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submitTicket = async () => {
    if (!form.subject.trim() || !form.message.trim()) { toast.error('Fill in subject and message'); return; }
    setSubmitting(true);
    try {
      await api.post('/support/tickets', { subject: form.subject, category: form.category, description: form.message });
      setSubmitted(true);
      toast.success("Support ticket submitted! We'll reply within 24 hours.");
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit ticket');
    } finally { setSubmitting(false); }
  };

  const TABS = [['faq', '❓ FAQ'], ['ticket', '📨 Submit Ticket'], ['tickets', '📋 My Tickets']];

  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#00d4ff,#6366f1)', borderRadius: 2, boxShadow: '0 0 10px rgba(0,212,255,0.5)' }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Help & Support</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>We're here to help you with any questions or issues.</p>
      </div>

      {/* Contact chips */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14, marginBottom: 28 }}>
        {[
          { icon: '📧', title: 'Email Support', desc: 'support@appointmed.in', action: 'Send Email', href: 'mailto:support@appointmed.in', color: '#6366f1' },
          { icon: '💬', title: 'Submit Ticket', desc: 'Response within 24h', action: 'Open Ticket', onClick: () => setTab('ticket'), color: '#00d4ff' },
          { icon: '📞', title: 'Phone', desc: '+91 1800-APPOINT', action: 'Mon–Sat 9AM–6PM', disabled: true, color: '#64748b' },
        ].map(opt => (
          <div key={opt.title}
            style={{ padding: 20, borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(16px)', border: '1px solid ' + (opt.disabled ? 'rgba(255,255,255,0.05)' : opt.color + '20'), textAlign: 'center', opacity: opt.disabled ? 0.5 : 1, transition: 'all .25s' }}
            onMouseEnter={e => { if (!opt.disabled) { e.currentTarget.style.borderColor = opt.color + '45'; e.currentTarget.style.transform = 'translateY(-3px)'; } }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = opt.disabled ? 'rgba(255,255,255,0.05)' : opt.color + '20'; e.currentTarget.style.transform = 'none'; }}>
            <div style={{ fontSize: 32, marginBottom: 10, filter: opt.disabled ? 'none' : 'drop-shadow(0 0 8px ' + opt.color + '50)' }}>{opt.icon}</div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 5 }}>{opt.title}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 14 }}>{opt.desc}</div>
            {opt.href ? (
              <a href={opt.href} style={{ display: 'inline-block', padding: '7px 18px', background: opt.color + '15', border: '1px solid ' + opt.color + '35', borderRadius: 9, color: opt.color, fontWeight: 700, fontSize: 12, textDecoration: 'none', transition: 'background .2s' }}>
                {opt.action}
              </a>
            ) : (
              <button onClick={opt.onClick} disabled={opt.disabled}
                style={{ padding: '7px 18px', background: opt.color + '15', border: '1px solid ' + opt.color + '35', borderRadius: 9, color: opt.color, fontWeight: 700, fontSize: 12, cursor: opt.disabled ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                {opt.action}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 3, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 4, marginBottom: 22, width: 'fit-content', flexWrap: 'wrap' }}>
        {TABS.map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)}
            style={{ padding: '8px 18px', borderRadius: 9, border: tab === v ? '1px solid rgba(0,212,255,0.4)' : '1px solid transparent', cursor: 'pointer', background: tab === v ? 'rgba(0,212,255,0.1)' : 'transparent', color: tab === v ? '#00d4ff' : 'rgba(255,255,255,0.4)', fontWeight: tab === v ? 700 : 500, fontSize: 13, fontFamily: 'inherit', transition: 'all .2s' }}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'faq' && <FAQAccordion faqs={FAQS} />}

      {tab === 'ticket' && (
        submitted ? (
          <div style={{ padding: '56px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(16,185,129,0.3)', backdropFilter: 'blur(16px)', boxShadow: '0 0 40px rgba(16,185,129,0.07)' }}>
            <div style={{ fontSize: 52, marginBottom: 14, filter: 'drop-shadow(0 0 14px rgba(16,185,129,0.5))' }}>✅</div>
            <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>Ticket Submitted!</h3>
            <p style={{ color: 'var(--text-muted)', margin: '0 0 24px', fontSize: 14 }}>Our team will get back to you within 24 hours.</p>
            <button onClick={() => { setSubmitted(false); setForm({ subject: '', category: 'general', message: '' }); }}
              style={{ padding: '11px 28px', background: 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 18px rgba(0,212,255,0.35)' }}>
              Submit Another
            </button>
          </div>
        ) : (
          <div style={{ borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(18px)', overflow: 'hidden' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 3, height: 16, background: '#00d4ff', borderRadius: 2 }} />
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Submit a Support Ticket</h3>
            </div>
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 8 }}>Category</label>
                <select value={form.category} onChange={e => set('category', e.target.value)}
                  style={{ ...inputStyle().base, cursor: 'pointer' }}>
                  {['general', 'billing', 'technical', 'account', 'appointment'].map(c => (
                    <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 8 }}>Subject *</label>
                <input value={form.subject} onChange={e => set('subject', e.target.value)} placeholder="Brief description of your issue"
                  style={inputStyle().base}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 8 }}>Message *</label>
                <textarea rows={5} value={form.message} onChange={e => set('message', e.target.value)} placeholder="Describe your issue in detail..."
                  style={{ ...inputStyle().base, resize: 'vertical' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>
              <button onClick={submitTicket} disabled={submitting}
                style={{ padding: '12px 28px', background: 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 15, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1, boxShadow: '0 4px 18px rgba(0,212,255,0.35)', fontFamily: 'inherit', alignSelf: 'flex-start', transition: 'all .2s' }}
                onMouseEnter={e => { if (!submitting) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => e.currentTarget.style.transform = ''}>
                {submitting ? 'Submitting…' : '📨 Submit Ticket'}
              </button>
            </div>
          </div>
        )
      )}

      {tab === 'tickets' && <MyTickets />}
    </div>
  );
};

const MyTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/support/tickets')
      .then(r => { const d = r.data; setTickets(Array.isArray(d) ? d : (d?.content || [])); })
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonLoader type="row" count={3} />;

  if (tickets.length === 0) return (
    <div style={{ padding: '56px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)' }}>
      <div style={{ fontSize: 44, marginBottom: 12 }}>📋</div>
      <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>No support tickets yet</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {tickets.map(t => (
        <div key={t.id}
          style={{ padding: '16px 20px', borderRadius: 14, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(14px)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap', transition: 'border-color .2s' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(0,212,255,0.2)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 5 }}>{t.subject}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{t.description}</div>
          </div>
          <StatusBadge status={t.status || 'OPEN'} />
        </div>
      ))}
    </div>
  );
};

export default SupportPage;
