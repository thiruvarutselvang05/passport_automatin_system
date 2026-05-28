import React, { useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const CouponInput = ({ onApply, totalAmount }) => {
  const [code, setCode]       = useState('');
  const [loading, setLoading] = useState(false);
  const [applied, setApplied] = useState(null);

  const apply = async () => {
    if (!code.trim()) return;
    setLoading(true);
    try {
      const res = await api.post('/coupons/validate', { code, amount: totalAmount });
      setApplied(res.data);
      onApply?.(res.data);
      toast.success(`Coupon applied! Saved ₹${res.data.discount}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired coupon');
    } finally { setLoading(false); }
  };

  const remove = () => { setApplied(null); setCode(''); onApply?.(null); };

  if (applied) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 12, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 18, filter: 'drop-shadow(0 0 6px rgba(16,185,129,0.6))' }}>🎉</span>
        <div>
          <span style={{ fontWeight: 800, color: '#10b981', fontFamily: 'monospace', letterSpacing: 1 }}>{applied.code}</span>
          <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, marginLeft: 8 }}>— Saved ₹{applied.discount}</span>
        </div>
      </div>
      <button onClick={remove}
        style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)', borderRadius: 8, color: '#ef4444', fontWeight: 700, fontSize: 12, cursor: 'pointer', padding: '4px 12px', fontFamily: 'inherit', transition: 'background .2s' }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.18)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}>
        Remove
      </button>
    </div>
  );

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <input
        type="text"
        value={code}
        onChange={e => setCode(e.target.value.toUpperCase())}
        onKeyDown={e => e.key === 'Enter' && apply()}
        placeholder="Enter coupon code"
        style={{ flex: 1, padding: '11px 16px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 11, color: 'var(--text)', fontSize: 14, fontWeight: 700, letterSpacing: 1, outline: 'none', fontFamily: 'monospace', transition: 'border-color .2s' }}
        onFocus={e => e.target.style.borderColor = 'rgba(16,185,129,0.55)'}
        onBlur={e  => e.target.style.borderColor = 'rgba(16,185,129,0.2)'}
      />
      <button onClick={apply} disabled={loading || !code.trim()}
        style={{ padding: '11px 20px', background: code.trim() ? 'linear-gradient(135deg,#10b981,#059669)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 11, color: code.trim() ? '#fff' : 'rgba(255,255,255,0.25)', fontWeight: 700, fontSize: 13, cursor: (!code.trim() || loading) ? 'not-allowed' : 'pointer', transition: 'all .2s', fontFamily: 'inherit', boxShadow: code.trim() ? '0 4px 14px rgba(16,185,129,0.35)' : 'none', whiteSpace: 'nowrap' }}>
        {loading ? '…' : 'Apply'}
      </button>
    </div>
  );
};

export default CouponInput;
