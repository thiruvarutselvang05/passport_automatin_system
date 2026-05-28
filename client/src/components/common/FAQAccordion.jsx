import React, { useState } from 'react';

const FAQAccordion = ({ items = [], faqs }) => {
  const [open, setOpen] = useState(null);

  const data = faqs || items.length ? (faqs || items) : [
    { q: 'How do I book an appointment?', a: 'Go to Find Providers, select a provider, pick an available slot, and confirm your booking.' },
    { q: 'Can I reschedule?', a: 'Yes — visit My Appointments and click Reschedule up to 24 hours before your appointment.' },
    { q: 'How do I cancel?', a: 'Open your appointment and click Cancel. Cancellations 24h+ in advance are fully refunded.' },
    { q: 'How do payments work?', a: 'We support cards, UPI, and wallets via Razorpay. Your payment is held until appointment is completed.' },
    { q: 'What is the waitlist?', a: "If a slot is full, join the waitlist. You'll be notified automatically when a spot opens up." },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {data.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={i}
            style={{ borderRadius: 14, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(16px)', border: `1px solid ${isOpen ? 'rgba(0,212,255,0.3)' : 'rgba(255,255,255,0.07)'}`, overflow: 'hidden', transition: 'border-color .25s', boxShadow: isOpen ? '0 4px 24px rgba(0,0,0,0.3), 0 0 16px rgba(0,212,255,0.06)' : 'none' }}>
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '16px 20px', background: isOpen ? 'rgba(0,212,255,0.04)' : 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', transition: 'background .2s' }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: isOpen ? '#00d4ff' : 'rgba(255,255,255,0.85)', transition: 'color .2s', lineHeight: 1.4 }}>
                {item.q}
              </span>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: isOpen ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.06)', border: `1px solid ${isOpen ? 'rgba(0,212,255,0.3)' : 'rgba(255,255,255,0.1)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all .25s', transform: isOpen ? 'rotate(180deg)' : 'none' }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={isOpen ? '#00d4ff' : 'rgba(255,255,255,0.4)'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </span>
            </button>
            <div style={{ maxHeight: isOpen ? 300 : 0, overflow: 'hidden', transition: 'max-height .35s cubic-bezier(.4,0,.2,1)' }}>
              <div style={{ padding: '0 20px 18px', borderTop: '1px solid rgba(0,212,255,0.08)' }}>
                <p style={{ margin: '14px 0 0', color: 'rgba(255,255,255,0.55)', fontSize: 14, lineHeight: 1.75 }}>{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FAQAccordion;
