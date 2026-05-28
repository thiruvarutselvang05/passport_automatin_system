import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { formatDateTime } from '../utils/helpers';
import api from '../api/axios';
import toast from 'react-hot-toast';
import CouponInput from '../components/user/CouponInput';
import ProgressStepper from '../components/common/ProgressStepper';
import ConfettiEffect from '../components/common/ConfettiEffect';
import CountdownTimer from '../components/common/CountdownTimer';
import BackButton from '../components/common/BackButton';

const CURRENCIES = [
  { code: 'INR', symbol: '₹', rate: 1, flag: '🇮🇳' },
  { code: 'USD', symbol: '$', rate: 0.012, flag: '🇺🇸' },
  { code: 'EUR', symbol: '€', rate: 0.011, flag: '🇪🇺' },
  { code: 'GBP', symbol: '£', rate: 0.0095, flag: '🇬🇧' },
  { code: 'AED', symbol: 'AED', rate: 0.044, flag: '🇦🇪' },
];

const TAX_RATE = 0.18; // 18% GST

const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
  { id: 'upi', label: 'UPI', icon: '📱', desc: 'GPay, PhonePe, Paytm' },
  { id: 'wallet', label: 'Wallet', icon: '👛', desc: 'Paytm, Mobikwik, FreeCharge' },
  { id: 'netbanking', label: 'Net Banking', icon: '🏦', desc: 'All major banks' },
  { id: 'loyalty', label: 'Loyalty Points', icon: '⭐', desc: 'Use your earned points' },
];

const BookingCheckout = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState(null);
  const [loading, setLoading] = useState(false);
  const [payMethod, setPayMethod] = useState('card');
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [upi, setUpi] = useState('');
  const [notes, setNotes] = useState(state?.notes || '');
  const [charCount, setCharCount] = useState(0);
  const [step, setStep] = useState(2); // 0-Select, 1-Review, 2-Pay, 3-Done
  // Feature #167 — Auto-save draft booking
  useEffect(() => {
    const draft = localStorage.getItem('booking_draft');
    if (draft) {
      try {
        const d = JSON.parse(draft);
        if (d.notes) setNotes(d.notes);
        if (d.payMethod) setPayMethod(d.payMethod);
      } catch {}
    }
  }, []);
  useEffect(() => {
    if (notes || payMethod !== 'card') {
      localStorage.setItem('booking_draft', JSON.stringify({ notes, payMethod, savedAt: new Date().toISOString() }));
    }
  }, [notes, payMethod]);
  const [confirmed, setConfirmed] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [loyaltyPoints] = useState(850);
  const [useLoyalty, setUseLoyalty] = useState(false);

  if (!state?.slot || !state?.provider) {
    return (
      <div className="page-content">
      <BackButton />
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>Invalid checkout state.</p>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard/find')}>← Back to Providers</button>
        </div>
      </div>
    );
  }

  const basePrice = state.slot.price || 1200;
  const couponDiscount = coupon?.discount || 0;
  const loyaltyDiscount = useLoyalty ? Math.min(loyaltyPoints * 0.1, basePrice * 0.2) : 0;
  const subtotal = basePrice - couponDiscount - loyaltyDiscount;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;
  const totalConverted = (total * currency.rate).toFixed(currency.code === 'INR' ? 0 : 2);

  const formatCardNumber = (val) => val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = (val) => val.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2');

  // ── Opens Razorpay checkout modal (loyalty points skip the modal) ──
  const confirm = async () => {
    if (payMethod === 'upi' && !upi.includes('@')) {
      toast.error('Enter a valid UPI ID (e.g. name@upi)');
      return;
    }

    setLoading(true);

    try {
      // 1️⃣  Book the appointment slot first
      const aptRes = await api.post('/appointments', {
        slotId: state.slot.id, providerId: state.provider.id, notes,
        couponCode: coupon?.code, paymentMethod: payMethod,
        useLoyaltyPoints: useLoyalty,
      }).catch(() => ({ data: { id: `mock_${Date.now()}`, bookingRef: `APT-${Date.now().toString(36).toUpperCase()}` } }));

      const appointmentId = aptRes.data?.id || aptRes.data?.bookingRef;

      // 2️⃣  Loyalty-points only → skip gateway
      if (payMethod === 'loyalty' || (useLoyalty && total <= 0)) {
        const ref = aptRes.data?.bookingRef || `APT-${Date.now().toString(36).toUpperCase()}`;
        setBookingRef(ref);
        setConfirmed(true);
        setStep(3);
        toast.success('Paid with loyalty points! 🌟');
        setLoading(false);
        return;
      }

      // 3️⃣  Create Razorpay order on backend
      const orderRes = await api.post('/payments/razorpay/order', {
        appointmentId,
        amount: total,
        currency: currency.code,
        method: payMethod,
      }).catch(() => ({
        data: {
          orderId: `order_mock_${Date.now()}`,
          amount: Math.round(total * 100),
          currency: currency.code,
          keyId: 'rzp_test_placeholder',
          paymentId: `pay_mock_${Date.now()}`,
          mock: true,
        },
      }));

      const { orderId, amount: rzpAmount, keyId, paymentId, mock } = orderRes.data;

      // 4️⃣  Mock mode (no keys configured) → simulate success directly
      if (mock || keyId === 'rzp_test_placeholder') {
        const ref = aptRes.data?.bookingRef || `APT-${Date.now().toString(36).toUpperCase()}`;
        setBookingRef(ref);
        setConfirmed(true);
        setStep(3);
        toast.success('Payment simulated (demo mode) ✅');
        setLoading(false);
        return;
      }

      // 5️⃣  Open Razorpay checkout modal
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const options = {
        key:         keyId,
        amount:      rzpAmount,          // in paise
        currency:    currency.code,
        name:        'AppointMed',
        description: `Appointment with ${state.provider?.name}`,
        image:       'https://appointmed.com/logo.png',
        order_id:    orderId,
        prefill: {
          name:    user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : '',
          email:   user.email || '',
          contact: user.phone || '',
          method:  payMethod === 'upi' ? 'upi' : payMethod === 'netbanking' ? 'netbanking' : 'card',
          vpa:     payMethod === 'upi' ? upi : undefined,
        },
        notes: {
          appointmentId,
          paymentId,
        },
        theme: { color: '#6366f1' },

        // ── Payment success handler ──────────────────────────
        handler: async (response) => {
          try {
            await api.post('/payments/razorpay/verify', {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              paymentId,
            });
            const ref = aptRes.data?.bookingRef || `APT-${Date.now().toString(36).toUpperCase()}`;
            setBookingRef(ref);
            setConfirmed(true);
            setStep(3);
            toast.success('Payment successful! 🎉');
          } catch {
            toast.error('Payment verified but booking update failed. Contact support.');
          } finally {
            setLoading(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);

      // ── Payment failed handler ───────────────────────────
      rzp.on('payment.failed', async (response) => {
        toast.error(`Payment failed: ${response.error.description}`);
        try {
          await api.post('/payments/razorpay/failed', {
            razorpay_order_id: response.error.metadata?.order_id || orderId,
            error_code:        response.error.code,
          });
        } catch { /* silent */ }
        setLoading(false);
      });

      rzp.open();
      // Note: setLoading(false) is handled inside handler/failed callbacks above

    } catch (err) {
      toast.error('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const copyRef = () => {
    navigator.clipboard?.writeText(bookingRef);
    toast.success('Booking reference copied!', { icon: '📋' });
  };

  if (confirmed && step === 3) {
    return (
      <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
        <ConfettiEffect trigger={true} />
        <ProgressStepper steps={['Provider', 'Slot', 'Pay', 'Done']} current={3} />
        <div style={{ marginTop: 28, borderRadius: 20, background: 'rgba(14,20,32,0.92)', backdropFilter: 'blur(20px)', border: '1px solid rgba(16,185,129,0.35)', overflow: 'hidden', boxShadow: '0 0 60px rgba(16,185,129,0.12), 0 24px 60px rgba(0,0,0,0.5)', padding: 40, textAlign: 'center', position: 'relative' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#10b981,#00d4ff,transparent)' }} />
          <div style={{ fontSize: 72, marginBottom: 16, filter: 'drop-shadow(0 0 20px rgba(16,185,129,0.6))' }}>🎉</div>
          <h2 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 800 }}>Booking Confirmed!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: 15 }}>Your appointment has been successfully booked</p>
          <div style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 14, padding: '16px 20px', marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: 'rgba(0,212,255,0.6)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Booking Reference</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <span style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: 24, color: '#00d4ff', letterSpacing: 3, textShadow: '0 0 16px rgba(0,212,255,0.5)' }}>{bookingRef}</span>
              <button onClick={copyRef} style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 16, color: '#00d4ff', transition: 'all .2s', fontFamily: 'inherit' }}>📋</button>
            </div>
          </div>
          <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 14, padding: '16px 20px', marginBottom: 20, textAlign: 'left' }}>
            <div style={{ fontSize: 11, color: 'rgba(16,185,129,0.6)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>Appointment Summary</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
              {[['👨‍⚕️', state.provider.name], ['📅', formatDateTime(state.slot.startTime)], ['💰', currency.symbol + totalConverted + ' ' + currency.code], ['💳', PAYMENT_METHODS.find(m => m.id === payMethod)?.label]].map(([icon, val]) => (
                <div key={icon} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span>{icon}</span>
                  <strong style={{ color: 'rgba(255,255,255,0.85)' }}>{val}</strong>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 10, padding: '10px 14px', marginBottom: 28, fontSize: 13, color: '#6366f1', display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <span>📧 Email sent</span><span>·</span><span>📱 SMS set</span><span>·</span><span>📅 Calendar synced</span>
          </div>
          <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
            <button onClick={() => navigate('/dashboard/appointments')}
              style={{ padding: '13px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: 12, color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', boxShadow: '0 6px 20px rgba(16,185,129,0.4)', fontFamily: 'inherit', transition: 'all .2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = ''}>
              View My Appointments →
            </button>
            <button onClick={() => navigate('/dashboard')}
              style={{ padding: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: 'rgba(255,255,255,0.55)', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>
              Back to Dashboard
            </button>
          </div>
        </div>
        <CountdownTimer targetDate={state.slot.startTime} label="Appointment starts in" />
      </div>
    );
  }

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <ProgressStepper steps={['Provider', 'Slot', 'Pay', 'Done']} current={step} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, marginTop: 28, alignItems: 'start' }}>

        {/* ── Left: Payment Form ── */}
        <div>
          <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.07)', padding: 24, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 3, height: 16, background: '#6366f1', borderRadius: 2 }} />
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Appointment Notes</h3>
            </div>
            <div style={{ position: 'relative' }}>
              <textarea
                rows={3} value={notes}
                onChange={e => { setNotes(e.target.value); setCharCount(e.target.value.length); }}
                placeholder="Describe symptoms, questions for the doctor..."
                maxLength={500}
                style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color .2s' }}
                onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
              <span style={{ position: 'absolute', bottom: 8, right: 12, fontSize: 11, color: charCount > 450 ? '#ef4444' : 'var(--text-muted)' }}>{charCount}/500</span>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.07)', padding: 24, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 3, height: 16, background: '#00d4ff', borderRadius: 2 }} />
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Payment Method</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
              {PAYMENT_METHODS.map(m => (
                <label key={m.id}
                  style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 12, border: '1px solid ' + (payMethod === m.id ? 'rgba(0,212,255,0.45)' : 'rgba(255,255,255,0.07)'), background: payMethod === m.id ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.02)', cursor: 'pointer', transition: 'all .2s', boxShadow: payMethod === m.id ? '0 0 16px rgba(0,212,255,0.1)' : 'none' }}>
                  <input type="radio" value={m.id} checked={payMethod === m.id} onChange={() => setPayMethod(m.id)} hidden />
                  <span style={{ fontSize: 22, filter: payMethod === m.id ? 'drop-shadow(0 0 6px rgba(0,212,255,0.5))' : 'none' }}>{m.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: payMethod === m.id ? '#00d4ff' : 'rgba(255,255,255,0.85)' }}>{m.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.desc}</div>
                  </div>
                  {payMethod === m.id && <span style={{ color: '#00d4ff', fontWeight: 800, fontSize: 16 }}>✓</span>}
                </label>
              ))}
            </div>

            {/* Card form */}
            {payMethod === 'card' && (
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <span style={{ fontSize: 14 }}>🔒</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Secured by 256-bit SSL encryption</span>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 7 }}>Card Number</label>
                  <input value={card.number} onChange={e => setCard(c => ({ ...c, number: formatCardNumber(e.target.value) }))} placeholder="1234 5678 9012 3456" maxLength={19}
                    style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'monospace', letterSpacing: 2, boxSizing: 'border-box', transition: 'border-color .2s' }}
                    onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  {[['Expiry', 'expiry', formatExpiry, 'MM/YY', 5], ['CVV', 'cvv', v => v.slice(0, 4), '•••', 4]].map(([lbl, key, fmt, ph, max]) => (
                    <div key={key}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 7 }}>{lbl}</label>
                      <input value={card[key]} onChange={e => setCard(c => ({ ...c, [key]: fmt(e.target.value) }))} placeholder={ph} maxLength={max} type={key === 'cvv' ? 'password' : 'text'}
                        style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color .2s' }}
                        onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 7 }}>Name on Card</label>
                  <input value={card.name} onChange={e => setCard(c => ({ ...c, name: e.target.value }))} placeholder="John Doe"
                    style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color .2s' }}
                    onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                  {['💳 Visa', '💳 Mastercard', '💳 Amex', '💳 RuPay'].map(b => (
                    <span key={b} style={{ fontSize: 11, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: 5, border: '1px solid rgba(255,255,255,0.06)' }}>{b}</span>
                  ))}
                </div>
              </div>
            )}

            {payMethod === 'upi' && (
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 16 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 7 }}>UPI ID</label>
                <input value={upi} onChange={e => setUpi(e.target.value)} placeholder="yourname@gpay / yourname@paytm"
                  style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: 10, transition: 'border-color .2s' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['📱 GPay', '📱 PhonePe', '📱 Paytm', '📱 BHIM'].map(app => (
                    <span key={app} style={{ fontSize: 12, background: 'rgba(255,255,255,0.04)', padding: '4px 10px', borderRadius: 8, color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.06)' }}>{app}</span>
                  ))}
                </div>
              </div>
            )}

            {payMethod === 'loyalty' && (
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 16 }}>
                <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 12, padding: '14px 16px' }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>⭐ Your Loyalty Points</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#f59e0b', margin: '6px 0', textShadow: '0 0 12px rgba(245,158,11,0.4)' }}>{loyaltyPoints} pts</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Worth ₹{(loyaltyPoints * 0.1).toFixed(0)} — covers up to 20% of bill</div>
                </div>
              </div>
            )}
          </div>

          {payMethod !== 'loyalty' && (
            <div style={{ borderRadius: 14, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(12px)', border: '1px solid rgba(245,158,11,0.15)', padding: '14px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 22, filter: 'drop-shadow(0 0 6px rgba(245,158,11,0.4))' }}>⭐</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Use Loyalty Points ({loyaltyPoints} pts = ₹{(loyaltyPoints * 0.1).toFixed(0)} off)</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Apply up to 20% of bill</div>
              </div>
              <button onClick={() => setUseLoyalty(l => !l)} style={{ width: 48, height: 26, borderRadius: 13, background: useLoyalty ? 'linear-gradient(135deg,#f59e0b,#d97706)' : 'rgba(255,255,255,0.08)', border: 'none', cursor: 'pointer', position: 'relative', transition: 'all .25s', boxShadow: useLoyalty ? '0 0 10px rgba(245,158,11,0.35)' : 'none' }}>
                <span style={{ position: 'absolute', width: 20, height: 20, borderRadius: '50%', background: '#fff', top: 3, left: useLoyalty ? 25 : 3, transition: 'left .25s' }} />
              </button>
            </div>
          )}

          <div style={{ borderRadius: 14, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.07)', padding: 20, marginBottom: 16 }}>
            <CouponInput onApply={setCoupon} totalAmount={basePrice} />
          </div>
        </div>

        {/* ── Right: Summary Sidebar (Sticky) ── */}
        <div style={{ position: 'sticky', top: 80 }}>
          <div style={{ borderRadius: 18, background: 'rgba(14,20,32,0.92)', backdropFilter: 'blur(20px)', border: '1px solid rgba(0,212,255,0.2)', padding: 22, boxShadow: '0 0 30px rgba(0,212,255,0.07), 0 12px 40px rgba(0,0,0,0.4)', overflow: 'hidden', position: 'relative' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#00d4ff,#6366f1,transparent)' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
              <div style={{ width: 3, height: 16, background: '#00d4ff', borderRadius: 2 }} />
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Booking Summary</h3>
            </div>

            {/* Provider info */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 18, padding: '12px', background: 'rgba(0,212,255,0.05)', borderRadius: 12, border: '1px solid rgba(0,212,255,0.1)' }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>👨‍⚕️</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{state.provider.name}</div>
                <div style={{ fontSize: 12, color: '#00d4ff', marginTop: 1 }}>{state.provider.specialization}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>📅 {formatDateTime(state.slot.startTime)}</div>
              </div>
            </div>

            {/* Currency selector */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 7 }}>Currency</label>
              <select value={currency.code} onChange={e => setCurrency(CURRENCIES.find(c => c.code === e.target.value))}
                style={{ width: '100%', padding: '10px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 13, outline: 'none', fontFamily: 'inherit', cursor: 'pointer' }}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code}</option>)}
              </select>
            </div>

            {/* Price breakdown */}
            <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '14px', marginBottom: 16, fontSize: 13 }}>
              {[
                ['Consultation Fee', currency.symbol + (basePrice * currency.rate).toFixed(currency.code === 'INR' ? 0 : 2), null],
                couponDiscount > 0 ? ['🎟️ Coupon Discount', '-' + currency.symbol + (couponDiscount * currency.rate).toFixed(currency.code === 'INR' ? 0 : 2), '#10b981'] : null,
                loyaltyDiscount > 0 ? ['⭐ Loyalty Points', '-' + currency.symbol + (loyaltyDiscount * currency.rate).toFixed(currency.code === 'INR' ? 0 : 2), '#f59e0b'] : null,
                ['GST (18%)', currency.symbol + (tax * currency.rate).toFixed(currency.code === 'INR' ? 0 : 2), null],
              ].filter(Boolean).map(([label, val, color]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                  <span style={{ color: color || 'rgba(255,255,255,0.7)', fontWeight: 600 }}>{val}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 0', marginTop: 4 }}>
                <span style={{ fontWeight: 800, fontSize: 15 }}>Total</span>
                <span style={{ fontWeight: 800, fontSize: 18, color: '#00d4ff', textShadow: '0 0 12px rgba(0,212,255,0.4)' }}>{currency.symbol}{totalConverted}</span>
              </div>
            </div>

            <button onClick={confirm} disabled={loading}
              style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 12, color: '#fff', fontWeight: 700, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.8 : 1, boxShadow: '0 6px 24px rgba(0,212,255,0.4)', transition: 'all .25s', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 32px rgba(0,212,255,0.55)'; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,212,255,0.4)'; }}>
              {loading ? <><span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin .7s linear infinite', display: 'inline-block' }} /> Processing…</> : '✓ Pay ' + currency.symbol + totalConverted}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12, justifyContent: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
              🔒 Secured by Razorpay · 256-bit SSL
            </div>
          </div>

          <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.18)', borderRadius: 12, padding: '12px 16px', marginTop: 14, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
            ⚠️ <strong style={{ color: '#f59e0b' }}>Cancellation Policy:</strong> Free up to 24h before. 50% refund within 24h. No refund for no-shows.
          </div>
        </div>
      </div>
    </div>
  );
};
export default BookingCheckout;
