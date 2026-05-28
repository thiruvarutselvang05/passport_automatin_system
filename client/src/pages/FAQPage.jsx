import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../components/common/BackButton';

const CATEGORIES = ['All', 'Booking', 'Payments', 'Account', 'Providers', 'Technical'];

const FAQS = [
  { cat: 'Booking', q: 'How do I book an appointment?', a: 'Go to Find Providers, search by specialization or name, select a provider, pick an available slot and complete the checkout. The entire process takes under 2 minutes.' },
  { cat: 'Booking', q: 'Can I reschedule or cancel my appointment?', a: 'Yes. Go to My Appointments, select the appointment and choose Reschedule or Cancel. Free cancellation is available up to 24 hours before. Late cancellations incur a 20% fee.' },
  { cat: 'Booking', q: 'What is a waitlist?', a: 'If a provider\'s slot is full, you can join the waitlist. You\'ll be instantly notified if a spot opens up.' },
  { cat: 'Booking', q: 'How do recurring appointments work?', a: 'In the booking wizard, select "Recurring" and choose weekly, bi-weekly or monthly. The system will auto-book future slots at the same time.' },
  { cat: 'Payments', q: 'What payment methods are accepted?', a: 'We accept Credit/Debit Cards (Visa, Mastercard, RuPay), UPI (GPay, PhonePe, Paytm), digital wallets and net banking. All payments are processed via Stripe.' },
  { cat: 'Payments', q: 'How do refunds work?', a: 'Refunds are processed automatically when you cancel within the free cancellation window. For late cancellations, a partial refund (80%) is issued. Refunds take 3-5 business days.' },
  { cat: 'Payments', q: 'Can I use promo codes or loyalty points?', a: 'Yes! Enter promo codes at checkout. Loyalty points are automatically applied (10 pts = ₹1). You earn points on every booking.' },
  { cat: 'Account', q: 'How do I change my password?', a: 'Go to Settings → Change Password. Enter your current password and a new one. Your password must be at least 8 characters with uppercase, numbers and symbols.' },
  { cat: 'Account', q: 'How do I enable Two-Factor Authentication?', a: 'Go to Settings → Two-Factor Authentication. Choose email or SMS OTP. 2FA adds extra security — each login requires a 6-digit code.' },
  { cat: 'Account', q: 'How do I delete my account (GDPR)?', a: 'Go to Settings → Danger Zone → Delete Account. Type DELETE to confirm. All personal data, appointments and medical records will be permanently removed per GDPR Article 17.' },
  { cat: 'Providers', q: 'How do providers get verified?', a: 'Providers must submit credentials and professional documents. Our admin team reviews and approves/rejects within 2-3 business days. Only verified providers appear on the platform.' },
  { cat: 'Providers', q: 'Can I see a provider\'s reviews before booking?', a: 'Yes. Each provider profile shows verified patient reviews, star ratings and sentiment analysis. You can filter providers by rating.' },
  { cat: 'Technical', q: 'Is AppointMed available as a mobile app?', a: 'AppointMed is a Progressive Web App (PWA). On mobile, tap "Add to Home Screen" in your browser to install it as an app with full offline support.' },
  { cat: 'Technical', q: 'Does AppointMed support dark mode?', a: 'Yes! Toggle between light and dark mode using the moon/sun icon in the top navbar, or go to Settings → Appearance.' },
  { cat: 'Technical', q: 'Is my health data secure?', a: 'All health data is AES-256 encrypted at rest and in transit. We are HIPAA-compliant and GDPR-compliant. We never sell your data to third parties.' },
];

const FAQPage = () => {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [openId, setOpenId] = useState(null);
  const navigate = useNavigate();

  const filtered = FAQS.filter(f =>
    (cat === 'All' || f.cat === cat) &&
    (!search || f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="page-content" style={{ maxWidth: '100%' }}>
      <BackButton />
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>❓</div>
        <h1 style={{ margin: '0 0 8px' }}>Frequently Asked Questions</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Find answers to common questions about AppointMed</p>
      </div>

      <div style={{ position: 'relative', marginBottom: 20 }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 18, opacity: 0.6 }}>🔍</span>
        <input className="form-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search questions..." style={{ paddingLeft: 44, fontSize: 15 }} />
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCat(c)} style={{ padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: `2px solid ${cat === c ? 'var(--primary)' : 'var(--border)'}`, background: cat === c ? 'var(--primary)' : 'transparent', color: cat === c ? '#fff' : 'var(--text-muted)', transition: 'all 0.2s' }}>{c}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
          <div>No matching questions found. <button onClick={() => navigate('/dashboard/support')} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}>Contact Support</button></div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map((f, i) => (
            <div key={i} className="card" style={{ padding: 0, overflow: 'hidden', border: openId === i ? '1.5px solid var(--primary)' : '1px solid var(--border)' }}>
              <button onClick={() => setOpenId(openId === i ? null : i)} style={{ width: '100%', padding: '16px 18px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, textAlign: 'left' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)', background: 'var(--primary-light)', padding: '2px 8px', borderRadius: 20, flexShrink: 0 }}>{f.cat}</span>
                  <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text)' }}>{f.q}</span>
                </div>
                <span style={{ fontSize: 18, color: 'var(--text-muted)', transition: 'transform 0.2s', transform: openId === i ? 'rotate(180deg)' : 'none', flexShrink: 0 }}>▾</span>
              </button>
              {openId === i && (
                <div style={{ padding: '0 18px 18px', borderTop: '1px solid var(--border)' }}>
                  <p style={{ margin: '14px 0 0', color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.7 }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ padding: 24, marginTop: 24, textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 10 }}>💬</div>
        <h3 style={{ margin: '0 0 8px' }}>Still have questions?</h3>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 16px', fontSize: 14 }}>Our support team is available 24/7 to help you</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button onClick={() => navigate('/dashboard/support')} className="btn btn-primary">Contact Support</button>
          <button onClick={() => navigate('/dashboard/chat')} className="btn btn-outline">💬 Live Chat</button>
        </div>
      </div>
    </div>
  );
};
export default FAQPage;
