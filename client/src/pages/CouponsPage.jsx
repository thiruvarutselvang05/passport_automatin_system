import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import toast from 'react-hot-toast';
import SkeletonLoader from '../components/common/SkeletonLoader';

const CouponsPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput]     = useState('');
  const [applying, setApplying] = useState(false);
  const [applied, setApplied]   = useState(null);

  useEffect(() => {
    // Load available coupons from admin endpoint (public listing)
    api.get('/admin/coupons')
      .then(r => {
        const d = r.data;
        setCoupons(Array.isArray(d) ? d : (d?.content || []));
      })
      .catch(() => setCoupons([]))
      .finally(() => setLoading(false));
  }, []);

  // Accepts an optional directCode so "Apply This Coupon" doesn't read stale input state
  const apply = async (directCode) => {
    const code = (directCode || input).trim().toUpperCase();
    if (!code) { toast.error('Enter a coupon code'); return; }
    setApplying(true);
    try {
      const res = await api.post('/coupons/validate', { code });
      setApplied(res.data);
      toast.success(`🎉 Coupon applied! ${res.data.discountType === 'PERCENTAGE'
        ? res.data.discountValue + '% off'
        : '₹' + res.data.discountValue + ' off'}`);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error;
      toast.error(msg || 'Invalid or expired coupon code');
    } finally { setApplying(false); }
  };

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    toast.success(`Code "${code}" copied!`, { icon: '📋' });
  };

  const fmt = (dt) => dt ? new Date(dt).toLocaleDateString('en-IN') : '';

  return (
    <div className="page-content">
      <BackButton />
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 5 }}>
          <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#10b981,#06b6d4)', borderRadius: 2, boxShadow: '0 0 10px rgba(16,185,129,0.5)' }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Coupons & Offers</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>Apply discount codes to save on appointments</p>
      </div>

      {/* Apply coupon box */}
      <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid rgba(16,185,129,0.3)', padding: 20, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <div style={{ width: 3, height: 16, background: '#10b981', borderRadius: 2 }} />
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Have a Coupon Code?</h3>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && apply()}
            placeholder="Enter code e.g. WELCOME20"
            style={{ flex: 1, padding: '12px 16px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 11, color: 'var(--text)', fontSize: 15, outline: 'none', fontFamily: 'inherit', transition: 'border-color .2s', fontWeight: 600, letterSpacing: 1 }}
            onFocus={e => e.target.style.borderColor = 'rgba(16,185,129,0.6)'}
            onBlur={e => e.target.style.borderColor = 'rgba(16,185,129,0.25)'}
          />
          <button onClick={() => apply()} disabled={applying}
            style={{ padding: '12px 24px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 14, cursor: applying ? 'not-allowed' : 'pointer', opacity: applying ? 0.7 : 1, fontFamily: 'inherit', boxShadow: '0 4px 14px rgba(16,185,129,0.35)', whiteSpace: 'nowrap' }}>
            {applying ? 'Applying...' : 'Apply'}
          </button>
        </div>
        {applied && (
          <div style={{ marginTop: 12, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, padding: '12px 16px', color: '#10b981', fontWeight: 700, fontSize: 14 }}>
            ✅ {applied.code} applied — {applied.discountType === 'PERCENTAGE'
              ? applied.discountValue + '% discount'
              : '₹' + applied.discountValue + ' off'} at checkout
          </div>
        )}
      </div>

      {/* Available coupons */}
      <h3 style={{ margin: '0 0 14px' }}>Available Coupons</h3>
      {loading ? <SkeletonLoader count={3} /> : coupons.length === 0 ? (
        <div style={{ padding: '56px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: 48, marginBottom: 12, filter: 'drop-shadow(0 0 10px rgba(16,185,129,0.3))' }}>🎟️</div>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>No coupons available right now. Check back soon!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 14 }}>
          {coupons.filter(c => c.active !== false).map(c => (
            <div key={c.id} style={{ padding: 20, borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(16px)', border: '2px dashed rgba(16,185,129,0.25)', opacity: c.active === false ? 0.5 : 1, position: 'relative', overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div style={{ fontFamily: 'monospace', fontWeight: 900, fontSize: 18, color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '4px 12px', borderRadius: 8, border: '1px solid rgba(16,185,129,0.3)', letterSpacing: 2 }}>
                  {c.code}
                </div>
                <button onClick={() => copyCode(c.code)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }} title="Copy code">📋</button>
              </div>
              <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
                {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% Off` : `₹${c.discountValue} Off`}
              </div>
              {c.description && (
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>{c.description}</div>
              )}
              {c.minOrderAmount > 0 && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Min. order: ₹{c.minOrderAmount}</div>
              )}
              {c.expiryDate && (
                <div style={{ fontSize: 12, color: '#f59e0b', marginTop: 4 }}>Expires: {fmt(c.expiryDate)}</div>
              )}
              {/* Pass code directly to avoid reading stale input state */}
              <button onClick={() => apply(c.code)}
                style={{ width: '100%', marginTop: 12, padding: '9px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 9, color: '#10b981', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'background .2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(16,185,129,0.18)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(16,185,129,0.08)'}>
                Apply This Coupon
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CouponsPage;
