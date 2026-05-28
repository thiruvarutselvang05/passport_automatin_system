import React, { useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { shake } from '../utils/animations';
import VJBackground from '../components/common/VJBackground';

const ResetPasswordPage = () => {
  const formRef  = useRef(null);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token    = params.get('token');
  const [form, setForm]       = useState({ password: '', confirm: '' });
  const [showPw, setShowPw]   = useState({ p: false, c: false });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) { shake(formRef.current); toast.error('Minimum 8 characters'); return; }
    if (form.password !== form.confirm) { shake(formRef.current); toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword: form.password });
      toast.success('Password reset! Please login.');
      navigate('/login');
    } catch (err) { toast.error(err.response?.data?.message || 'Reset failed — link may be expired'); }
    finally { setLoading(false); }
  };

  const strength = form.password.length === 0 ? 0
    : form.password.length < 6 ? 1
    : form.password.length < 8 ? 2
    : /[A-Z]/.test(form.password) && /[0-9]/.test(form.password) ? 4 : 3;
  const strengthMeta = [null,
    { label: 'Weak',   color: '#ef4444' },
    { label: 'Fair',   color: '#f59e0b' },
    { label: 'Good',   color: '#3b82f6' },
    { label: 'Strong', color: '#10b981' },
  ];

  if (!token) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      <VJBackground />
      <div style={{ position: 'relative', zIndex: 2, padding: '40px 32px', borderRadius: 20, background: 'rgba(6,10,22,0.96)', border: '1px solid rgba(239,68,68,0.3)', textAlign: 'center', maxWidth: 380 }}>
        <div style={{ fontSize: 44, marginBottom: 14 }}>⚠️</div>
        <h3 style={{ margin: '0 0 8px' }}>Invalid Reset Link</h3>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 20px', fontSize: 14 }}>This password reset link is invalid or has expired.</p>
        <button onClick={() => navigate('/forgot-password')} style={{ padding: '10px 24px', background: 'linear-gradient(135deg,#6366f1,#a855f7)', border: 'none', borderRadius: 10, color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
          Request New Link
        </button>
      </div>
    </div>
  );

  return (
    <div ref={formRef} style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: 20 }}>
      <VJBackground />
      <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: 420, animation: 'authPop .3s cubic-bezier(.34,1.56,.64,1)' }}>
        <div style={{ borderRadius: 22, background: 'rgba(6,10,22,0.97)', backdropFilter: 'blur(24px)', border: '1px solid rgba(99,102,241,0.25)', overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 40px rgba(99,102,241,0.08)' }}>
          <div style={{ height: 2, background: 'linear-gradient(90deg,transparent,#6366f1,#a855f7,transparent)' }} />
          <div style={{ padding: '36px 32px 32px' }}>
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <div style={{ fontSize: 48, marginBottom: 14, filter: 'drop-shadow(0 0 16px rgba(99,102,241,0.6))' }}>🔒</div>
              <h2 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>Set New Password</h2>
              <p style={{ color: 'rgba(255,255,255,0.45)', margin: 0, fontSize: 14 }}>Choose a strong, unique password</p>
            </div>
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* New Password */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 8 }}>New Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showPw.p ? 'text' : 'password'} value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 8 characters"
                    style={{ width: '100%', padding: '13px 48px 13px 16px', background: 'rgba(8,14,28,0.85)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0', fontSize: 15, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'all .2s' }}
                    onFocus={e => { e.target.style.borderColor = 'rgba(99,102,241,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }} />
                  <button type="button" onClick={() => setShowPw(s => ({ ...s, p: !s.p }))} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'rgba(255,255,255,0.4)' }}>
                    {showPw.p ? '🙈' : '👁️'}
                  </button>
                </div>
                {form.password && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${strength * 25}%`, background: strengthMeta[strength]?.color || '#ef4444', transition: 'all .35s', borderRadius: 4 }} />
                    </div>
                    <small style={{ color: strengthMeta[strength]?.color || '#ef4444', fontWeight: 600, fontSize: 11 }}>
                      {strengthMeta[strength]?.label}
                    </small>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 8 }}>Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showPw.c ? 'text' : 'password'} value={form.confirm}
                    onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} placeholder="Repeat your password"
                    style={{ width: '100%', padding: '13px 48px 13px 16px', background: 'rgba(8,14,28,0.85)', border: `1px solid ${form.confirm && form.confirm !== form.password ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.1)'}`, borderRadius: 12, color: '#e2e8f0', fontSize: 15, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'all .2s' }}
                    onFocus={e => { e.target.style.borderColor = 'rgba(99,102,241,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = form.confirm && form.confirm !== form.password ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }} />
                  <button type="button" onClick={() => setShowPw(s => ({ ...s, c: !s.c }))} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'rgba(255,255,255,0.4)' }}>
                    {showPw.c ? '🙈' : '👁️'}
                  </button>
                </div>
                {form.confirm && form.confirm !== form.password && (
                  <p style={{ color: '#ef4444', fontSize: 12, margin: '6px 0 0', fontWeight: 600 }}>⚠ Passwords do not match</p>
                )}
              </div>

              <button type="submit" disabled={loading || !form.password || form.password !== form.confirm}
                style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg,#6366f1,#a855f7)', border: 'none', borderRadius: 12, color: '#fff', fontWeight: 700, fontSize: 15, cursor: (loading || !form.password || form.password !== form.confirm) ? 'not-allowed' : 'pointer', opacity: (loading || !form.password || form.password !== form.confirm) ? 0.6 : 1, boxShadow: '0 4px 20px rgba(99,102,241,0.4)', fontFamily: 'inherit', transition: 'all .25s' }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => e.currentTarget.style.transform = ''}>
                {loading ? 'Resetting…' : '✓ Reset Password'}
              </button>

              <button type="button" onClick={() => navigate('/login')}
                style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center' }}>
                ← Back to login
              </button>
            </form>
          </div>
        </div>
      </div>
      <style>{`@keyframes authPop{from{opacity:0;transform:translateY(20px) scale(.97)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
};

export default ResetPasswordPage;
