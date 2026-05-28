import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

const TIERS = [
  { name: 'Bronze',   min: 0,    max: 499,      color: '#cd7f32', icon: '🥉', perks: ['5% discount on bookings', 'Priority waitlist access'] },
  { name: 'Silver',   min: 500,  max: 1499,     color: '#9ca3af', icon: '🥈', perks: ['10% discount', 'Free reschedule ×2/month', 'Priority support'] },
  { name: 'Gold',     min: 1500, max: 4999,     color: '#f59e0b', icon: '🥇', perks: ['15% discount', 'Free cancellation', 'Dedicated care manager'] },
  { name: 'Platinum', min: 5000, max: Infinity, color: '#6366f1', icon: '💎', perks: ['20% discount', 'Unlimited free reschedule', 'VIP slot access', 'Complimentary health check'] },
];

const LoyaltyPoints = () => {
  const [loyalty, setLoyalty] = useState({ points: 0, totalEarned: 0, history: [] });
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [redeemAmt, setRedeemAmt] = useState(100);

  useEffect(() => {
    api.get('/users/loyalty')
      .then(r => setLoyalty(r.data || {}))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const currentTier     = TIERS.find(t => loyalty.points >= t.min && loyalty.points <= t.max) || TIERS[0];
  const nextTier        = TIERS[TIERS.indexOf(currentTier) + 1];
  const progressToNext  = nextTier ? ((loyalty.points - currentTier.min) / (nextTier.min - currentTier.min)) * 100 : 100;

  const redeem = async () => {
    if (redeemAmt > loyalty.points)  { toast.error('Insufficient points'); return; }
    if (redeemAmt < 100)             { toast.error('Minimum redemption is 100 points'); return; }
    setRedeeming(true);
    try {
      await api.post('/users/loyalty/redeem', { points: redeemAmt });
      setLoyalty(prev => ({ ...prev, points: prev.points - redeemAmt }));
      toast.success(`Redeemed ${redeemAmt} pts = ₹${redeemAmt} wallet credit!`);
    } catch { toast.error('Redemption failed'); }
    finally { setRedeeming(false); }
  };

  if (loading) return (
    <div className="page-content" style={{ maxWidth: '100%' }}>
      <BackButton />
      <div style={{ height: 180, borderRadius: 16, background: 'rgba(14,20,32,0.6)', animation: 'skelShimmer 1.4s ease infinite' }} />
    </div>
  );

  return (
    <div className="page-content" style={{ maxWidth: '100%' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#f59e0b,#fbbf24)', borderRadius: 2, boxShadow: '0 0 10px rgba(245,158,11,0.5)' }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Loyalty Rewards</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>Earn points on every booking. Redeem for discounts and perks.</p>
      </div>

      {/* Hero card */}
      <div style={{
        borderRadius: 20, padding: 32, marginBottom: 20, textAlign: 'center',
        background: 'linear-gradient(135deg,' + currentTier.color + '18,' + currentTier.color + '08)',
        border: '1px solid ' + currentTier.color + '40',
        position: 'relative', overflow: 'hidden',
        boxShadow: '0 0 40px ' + currentTier.color + '12, 0 8px 32px rgba(0,0,0,0.3)',
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,' + currentTier.color + ',transparent)' }} />
        <div style={{ fontSize: 52, marginBottom: 8, filter: 'drop-shadow(0 0 16px ' + currentTier.color + '80)' }}>{currentTier.icon}</div>
        <div style={{ fontSize: 11, color: currentTier.color, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 6 }}>{currentTier.name} Member</div>
        <div style={{ fontSize: 'clamp(2.8rem,6vw,4.5rem)', fontWeight: 800, color: currentTier.color, lineHeight: 1, fontFamily: 'monospace', textShadow: '0 0 24px ' + currentTier.color + '60', letterSpacing: '-2px' }}>
          {(loyalty.points || 0).toLocaleString()}
        </div>
        <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginBottom: 24, fontWeight: 500 }}>points available</div>

        {nextTier && (
          <div style={{ maxWidth: 360, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 7, fontWeight: 600 }}>
              <span>{currentTier.name}</span>
              <span>{Math.max(0, nextTier.min - loyalty.points).toLocaleString()} pts to {nextTier.name} {nextTier.icon}</span>
            </div>
            <div style={{ height: 8, background: 'rgba(255,255,255,0.08)', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: progressToNext + '%', background: 'linear-gradient(90deg,' + currentTier.color + ',' + currentTier.color + 'cc)', borderRadius: 10, boxShadow: '0 0 8px ' + currentTier.color + '60', transition: 'width .8s ease' }} />
            </div>
          </div>
        )}
        {!nextTier && <div style={{ fontSize: 13, color: currentTier.color, fontWeight: 700, marginTop: 4 }}>🏆 Maximum tier reached!</div>}
      </div>

      {/* Tiers grid */}
      <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(18px)', overflow: 'hidden', marginBottom: 20 }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 3, height: 16, background: '#f59e0b', borderRadius: 2 }} />
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Tier Benefits</h3>
        </div>
        <div style={{ padding: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: 10 }}>
          {TIERS.map(t => {
            const isCurrent = t.name === currentTier.name;
            return (
              <div key={t.name} style={{
                padding: '14px 12px', borderRadius: 12,
                border: '1px solid ' + (isCurrent ? t.color + '50' : 'rgba(255,255,255,0.06)'),
                background: isCurrent ? t.color + '10' : 'rgba(255,255,255,0.02)',
                textAlign: 'center',
                boxShadow: isCurrent ? '0 0 18px ' + t.color + '15' : 'none',
                transition: 'all .2s',
              }}>
                <div style={{ fontSize: 28, marginBottom: 6, filter: isCurrent ? 'drop-shadow(0 0 8px ' + t.color + '60)' : 'grayscale(1) opacity(.5)' }}>{t.icon}</div>
                <div style={{ fontWeight: 700, color: isCurrent ? t.color : 'rgba(255,255,255,0.5)', fontSize: 13, marginBottom: 3 }}>{t.name}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginBottom: isCurrent ? 8 : 0 }}>{t.min.toLocaleString()}+ pts</div>
                {isCurrent && <div style={{ fontSize: 9, color: t.color, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', background: t.color + '20', borderRadius: 8, padding: '2px 6px', display: 'inline-block' }}>Current</div>}
              </div>
            );
          })}
        </div>
        <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 7 }}>
          {currentTier.perks.map((perk, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>
              <span style={{ color: currentTier.color, fontSize: 12, filter: 'drop-shadow(0 0 4px ' + currentTier.color + ')' }}>✓</span> {perk}
            </div>
          ))}
        </div>
      </div>

      {/* Redeem */}
      <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(245,158,11,0.2)', backdropFilter: 'blur(18px)', overflow: 'hidden', marginBottom: 20 }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(245,158,11,0.08)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 3, height: 16, background: '#f59e0b', borderRadius: 2 }} />
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Redeem Points</h3>
          <span style={{ marginLeft: 'auto', fontSize: 12, color: 'rgba(245,158,11,0.6)', fontWeight: 600 }}>100 pts = ₹100 wallet credit</span>
        </div>
        <div style={{ padding: 20, display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 8 }}>Points to Redeem (min 100)</label>
            <input type="number" value={redeemAmt} step={100} min={100} max={loyalty.points || 0}
              onChange={e => setRedeemAmt(Math.max(100, Number(e.target.value)))}
              style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color .2s' }}
              onFocus={e => e.target.style.borderColor = 'rgba(245,158,11,0.5)'}
              onBlur={e => e.target.style.borderColor = 'rgba(245,158,11,0.2)'}
            />
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'rgba(245,158,11,0.7)', fontWeight: 700, marginBottom: 8 }}>= ₹{redeemAmt} credit</div>
            <button onClick={redeem} disabled={redeeming || !loyalty.points || redeemAmt > loyalty.points}
              style={{ padding: '11px 24px', background: 'linear-gradient(135deg,#f59e0b,#d97706)', border: 'none', borderRadius: 10, color: '#fff', fontWeight: 700, fontSize: 14, cursor: (redeeming || !loyalty.points || redeemAmt > loyalty.points) ? 'not-allowed' : 'pointer', opacity: (redeeming || !loyalty.points || redeemAmt > loyalty.points) ? 0.6 : 1, boxShadow: '0 4px 16px rgba(245,158,11,0.35)', fontFamily: 'inherit', transition: 'all .2s' }}
              onMouseEnter={e => { if (!redeeming) e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => e.currentTarget.style.transform = ''}>
              {redeeming ? 'Redeeming…' : '⭐ Redeem'}
            </button>
          </div>
        </div>
      </div>

      {/* History */}
      {loyalty.history?.length > 0 && (
        <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 3, height: 16, background: '#6366f1', borderRadius: 2 }} />
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Points History</h3>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Date', 'Description', 'Points'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 10, fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: 'rgba(245,158,11,0.6)', borderBottom: '1px solid rgba(245,158,11,0.08)', background: 'rgba(245,158,11,0.025)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loyalty.history.map((h, i) => (
                <tr key={i} style={{ borderBottom: i < loyalty.history.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '11px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(h.date)}</td>
                  <td style={{ padding: '11px 16px', fontSize: 13 }}>{h.description}</td>
                  <td style={{ padding: '11px 16px', fontWeight: 800, fontSize: 14, color: h.points > 0 ? '#10b981' : '#ef4444', fontFamily: 'monospace' }}>
                    {h.points > 0 ? '+' : ''}{h.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <style>{`@keyframes skelShimmer{0%{background-position:100% 0}100%{background-position:-100% 0}}`}</style>
    </div>
  );
};

export default LoyaltyPoints;
