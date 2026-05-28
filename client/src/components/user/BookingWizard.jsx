import React, { useState } from 'react';
import ProgressStepper from '../common/ProgressStepper';
import SlotPicker from './SlotPicker';
import CouponInput from './CouponInput';
import { formatDateTime, formatCurrency } from '../../utils/helpers';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const STEPS = ['Select Slot', 'Add Notes', 'Review & Pay', 'Done'];

const BookingWizard = ({ provider, slots, onComplete, onClose }) => {
  const [step, setStep]       = useState(0);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes]     = useState('');
  const [coupon, setCoupon]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [booked, setBooked]   = useState(null);

  const total = selected ? Math.max(0, (selected.price || 0) - (coupon?.discount || 0)) : 0;

  const confirm = async () => {
    setLoading(true);
    try {
      const res = await api.post('/appointments', {
        slotId: selected.id, providerId: provider.id,
        notes, couponCode: coupon?.code,
      });
      setBooked(res.data);
      setStep(3);
      onComplete?.(res.data);
      toast.success('🎉 Appointment booked!');
    } catch (err) { toast.error(err.response?.data?.message || 'Booking failed'); }
    finally { setLoading(false); }
  };

  return (
    <>
      {/* Backdrop */}
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)', zIndex: 1000 }} />

      {/* Modal */}
      <div style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        zIndex: 1001, width: 'min(540px,96vw)',
        maxHeight: '92vh', overflowY: 'auto',
        background: 'linear-gradient(180deg,rgba(6,10,22,0.99),rgba(3,6,16,0.99))',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(0,212,255,0.25)',
        borderRadius: 22, overflow: 'hidden',
        boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 40px rgba(0,212,255,0.08)',
        animation: 'modalPop .28s cubic-bezier(.34,1.56,.64,1)',
      }}>
        <div style={{ height: 2, background: 'linear-gradient(90deg,transparent,#00d4ff,#6366f1,transparent)', flexShrink: 0 }} />

        <div style={{ padding: '24px 26px 26px' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
            <div>
              <div style={{ fontSize: 10, color: '#00d4ff', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>Appointment Booking</div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Book with {provider?.name}</h3>
            </div>
            <button onClick={onClose}
              style={{ width: 34, height: 34, borderRadius: 9, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', fontSize: 18, color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.color = '#ef4444'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}>
              ✕
            </button>
          </div>

          <ProgressStepper steps={STEPS} current={step} />

          {/* Step content */}
          <div>
            {step === 0 && <SlotPicker slots={slots} onSelect={setSelected} selected={selected} />}

            {step === 1 && (
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 9 }}>
                  Notes for Provider (optional)
                </label>
                <textarea rows={4} value={notes} onChange={e => setNotes(e.target.value)}
                  placeholder="Describe your concern, symptoms, or preparation needed…"
                  maxLength={500}
                  style={{ width: '100%', padding: '12px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', resize: 'vertical', transition: 'border-color .2s', lineHeight: 1.65 }}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.45)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                <div style={{ textAlign: 'right', fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 5 }}>{notes.length}/500</div>
              </div>
            )}

            {step === 2 && selected && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Summary card */}
                <div style={{ padding: 16, borderRadius: 14, background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.15)' }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#00d4ff', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>Booking Summary</div>
                  {[
                    ['Provider',   provider.name],
                    ['Date & Time', formatDateTime(selected.startTime)],
                    ['Duration',   `${selected.duration || selected.durationMinutes || 30} min`],
                    ['Price',      formatCurrency(selected.price || 0)],
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 7, paddingBottom: 7, borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <span style={{ color: 'rgba(255,255,255,0.45)' }}>{label}</span>
                      <strong style={{ color: 'rgba(255,255,255,0.85)' }}>{val}</strong>
                    </div>
                  ))}
                </div>
                <CouponInput onApply={setCoupon} totalAmount={selected.price} />
                <div style={{ padding: '14px 18px', background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>Total</span>
                  <span style={{ fontWeight: 800, fontSize: 22, color: '#00d4ff', fontFamily: 'monospace', textShadow: '0 0 14px rgba(0,212,255,0.5)' }}>{formatCurrency(total)}</span>
                </div>
              </div>
            )}

            {step === 3 && (
              <div style={{ textAlign: 'center', padding: '20px 10px' }}>
                <div style={{ fontSize: 64, marginBottom: 16, filter: 'drop-shadow(0 0 20px rgba(16,185,129,0.6))' }}>🎉</div>
                <h3 style={{ margin: '0 0 10px', fontSize: 20 }}>Appointment Confirmed!</h3>
                <p style={{ color: 'rgba(255,255,255,0.45)', margin: '0 0 6px', fontSize: 14 }}>
                  Booking ID: <strong style={{ color: '#00d4ff', fontFamily: 'monospace' }}>{booked?.id?.slice(0, 8)?.toUpperCase()}</strong>
                </p>
                <p style={{ color: 'rgba(255,255,255,0.4)', margin: '0 0 24px', fontSize: 13 }}>A confirmation email has been sent to you.</p>
                <button onClick={onClose}
                  style={{ padding: '12px 36px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: 12, color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 20px rgba(16,185,129,0.45)' }}>
                  Done ✓
                </button>
              </div>
            )}
          </div>

          {/* Navigation */}
          {step < 3 && (
            <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
              {step > 0 && (
                <button onClick={() => setStep(s => s - 1)}
                  style={{ padding: '12px 20px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: 'rgba(255,255,255,0.55)', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}>
                  ← Back
                </button>
              )}
              <button
                disabled={(step === 0 && !selected) || loading}
                onClick={() => step === 2 ? confirm() : setStep(s => s + 1)}
                style={{ flex: 1, padding: '12px', background: (step === 0 && !selected) ? 'rgba(255,255,255,0.06)' : 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 12, color: (step === 0 && !selected) ? 'rgba(255,255,255,0.25)' : '#fff', fontWeight: 700, fontSize: 15, cursor: ((step === 0 && !selected) || loading) ? 'not-allowed' : 'pointer', fontFamily: 'inherit', boxShadow: (step === 0 && !selected) ? 'none' : '0 4px 18px rgba(0,212,255,0.35)', transition: 'all .25s', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Booking…' : step === 2 ? '✓ Confirm Booking' : 'Next →'}
              </button>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes modalPop{from{opacity:0;transform:translate(-50%,-50%) scale(.92)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}`}</style>
    </>
  );
};

export default BookingWizard;
