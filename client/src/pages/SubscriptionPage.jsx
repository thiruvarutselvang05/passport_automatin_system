import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDate, formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

const PLANS = [
  { id: 'BASIC',  name: 'Basic',  price: 299,  color: '#6366f1', features: ['5 appointments/month', 'Standard slot access', 'Email support', '5% discount on fees'] },
  { id: 'PRO',    name: 'Pro',    price: 699,  color: '#00d4ff', popular: true, features: ['Unlimited appointments', 'Priority slot access', 'Live chat support', '15% discount', 'Free cancellations', 'Loyalty points 2×'] },
  { id: 'FAMILY', name: 'Family', price: 1199, color: '#10b981', features: ['Up to 6 family members', 'Unlimited appointments', 'Dedicated care manager', '20% discount', 'Free group bookings', 'Annual health report'] },
];

const SubscriptionPage = () => {
  const [currentPlan, setCurrentPlan] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [purchasing, setPurchasing]   = useState(null);
  const [billing, setBilling]         = useState([]);

  useEffect(() => {
    Promise.allSettled([
      api.get('/subscriptions/current'),
      api.get('/subscriptions/billing'),
    ]).then(([p, b]) => {
      if (p.status === 'fulfilled') setCurrentPlan(p.value.data);
      if (b.status === 'fulfilled') setBilling(b.value.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const subscribe = async (planId) => {
    setPurchasing(planId);
    try {
      const res = await api.post('/subscriptions/subscribe', { planId });
      setCurrentPlan(res.data);
      toast.success('🎉 Subscribed to ' + PLANS.find(p => p.id === planId)?.name + ' plan!');
    } catch { toast.error('Subscription failed. Try again.'); }
    finally { setPurchasing(null); }
  };

  const cancel = async () => {
    if (!window.confirm('Cancel subscription? Access remains until billing period ends.')) return;
    try {
      await api.post('/subscriptions/cancel');
      setCurrentPlan(prev => ({ ...prev, status: 'CANCELLED' }));
      toast.success('Subscription cancelled. Active until ' + formatDate(currentPlan?.expiresAt));
    } catch { toast.error('Cancellation failed'); }
  };

  return (
    <div className="page-content">
      <BackButton />
      {loading && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10, background: 'rgba(4,8,16,0.6)', backdropFilter: 'blur(4px)' }}><div className="spinner" /></div>}
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#6366f1,#a855f7)', borderRadius: 2, boxShadow: '0 0 10px rgba(99,102,241,0.5)' }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Membership Plans</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>Unlock unlimited appointments and exclusive healthcare benefits.</p>
      </div>

      {/* Active plan banner */}
      {currentPlan?.status === 'ACTIVE' && (
        <div style={{ marginBottom: 24, padding: '16px 22px', borderRadius: 16, background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.35)', backdropFilter: 'blur(12px)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px rgba(16,185,129,0.8)', display: 'inline-block', animation: 'lp 2s ease infinite' }} />
              Active: {currentPlan.planName} Plan
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Renews {formatDate(currentPlan.expiresAt)} · {formatCurrency(currentPlan.price)}/month
            </div>
          </div>
          <button onClick={cancel}
            style={{ padding: '8px 18px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 9, color: '#ef4444', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'background .2s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.16)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}>
            Cancel Plan
          </button>
        </div>
      )}

      {/* Plan cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px,1fr))', gap: 20, marginBottom: 32, alignItems: 'start' }}>
        {PLANS.map(plan => {
          const isActive = currentPlan?.planId === plan.id && currentPlan?.status === 'ACTIVE';
          return (
            <div key={plan.id} style={{
              position: 'relative', borderRadius: 20, overflow: 'hidden',
              background: plan.popular
                ? 'linear-gradient(145deg,rgba(0,212,255,0.07),rgba(99,102,241,0.05))'
                : 'rgba(14,20,32,0.85)',
              backdropFilter: 'blur(18px)',
              border: '1px solid ' + (isActive ? '#10b981' : plan.popular ? plan.color + '50' : 'rgba(255,255,255,0.07)'),
              padding: '36px 28px',
              boxShadow: plan.popular ? '0 0 60px ' + plan.color + '12, 0 20px 50px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.25)',
              transform: plan.popular ? 'scale(1.04)' : 'scale(1)',
              transition: 'all .3s',
            }}>
              {plan.popular && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,' + plan.color + ',transparent)' }} />}
              {plan.popular && !isActive && (
                <div style={{ position: 'absolute', top: 18, right: 18, background: 'linear-gradient(135deg,' + plan.color + ',' + plan.color + '99)', borderRadius: 20, padding: '3px 12px', fontSize: 10, fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: 1 }}>Popular</div>
              )}
              {isActive && (
                <div style={{ position: 'absolute', top: 18, right: 18, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)', borderRadius: 20, padding: '3px 12px', fontSize: 10, fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: 1 }}>Current</div>
              )}
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{ fontSize: 11, color: plan.color, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 10 }}>{plan.name}</div>
                <div style={{ fontSize: 'clamp(2rem,4vw,2.8rem)', fontWeight: 800, color: plan.popular ? plan.color : '#fff', fontFamily: 'monospace', letterSpacing: '-2px', textShadow: plan.popular ? '0 0 20px ' + plan.color + '50' : 'none' }}>
                  ₹{plan.price}
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>per month</div>
              </div>
              <ul style={{ listStyle: 'none', margin: '0 0 28px', padding: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
                {plan.features.map((f, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, color: 'rgba(255,255,255,0.6)' }}>
                    <span style={{ color: plan.color, fontWeight: 800, fontSize: 12, filter: 'drop-shadow(0 0 3px ' + plan.color + ')' }}>✓</span> {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => !isActive && subscribe(plan.id)}
                disabled={isActive || purchasing === plan.id}
                style={{
                  width: '100%', padding: '13px',
                  background: isActive ? 'rgba(16,185,129,0.1)' : plan.popular ? 'linear-gradient(135deg,' + plan.color + ',' + plan.color + '99)' : 'transparent',
                  border: isActive ? '1px solid rgba(16,185,129,0.4)' : plan.popular ? 'none' : '1.5px solid ' + plan.color + '40',
                  borderRadius: 12, color: isActive ? '#10b981' : plan.popular ? '#fff' : plan.color,
                  fontWeight: 700, fontSize: 14, cursor: (isActive || purchasing === plan.id) ? 'not-allowed' : 'pointer',
                  boxShadow: plan.popular && !isActive ? '0 6px 24px ' + plan.color + '40' : 'none',
                  transition: 'all .25s', fontFamily: 'inherit',
                  opacity: purchasing === plan.id ? 0.7 : 1,
                }}
                onMouseEnter={e => { if (!isActive && !purchasing) { e.currentTarget.style.transform = 'translateY(-2px)'; if (!plan.popular) e.currentTarget.style.background = plan.color + '12'; } }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; if (!plan.popular && !isActive) e.currentTarget.style.background = 'transparent'; }}>
                {isActive ? '✓ Active Plan' : purchasing === plan.id ? 'Processing…' : 'Subscribe — ₹' + plan.price + '/mo'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Billing history */}
      {billing.length > 0 && (
        <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 3, height: 16, background: '#6366f1', borderRadius: 2 }} />
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Billing History</h3>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Date', 'Plan', 'Amount', 'Status'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 10, fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: 'rgba(99,102,241,0.6)', borderBottom: '1px solid rgba(99,102,241,0.08)', background: 'rgba(99,102,241,0.025)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {billing.map((b, i) => (
                <tr key={i} style={{ borderBottom: i < billing.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                  <td style={{ padding: '11px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(b.date)}</td>
                  <td style={{ padding: '11px 16px', fontSize: 13, fontWeight: 600 }}>{b.planName}</td>
                  <td style={{ padding: '11px 16px', fontSize: 13, fontWeight: 700, color: '#10b981' }}>{formatCurrency(b.amount)}</td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>Paid</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <style>{`@keyframes lp{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.4)}}`}</style>
    </div>
  );
};

export default SubscriptionPage;
