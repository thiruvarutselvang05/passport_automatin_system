import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { validateEmail } from '../utils/validators';
import toast from 'react-hot-toast';
import { shake } from '../utils/animations';
import VJBackground from '../components/common/VJBackground';

const iStyle = {
  width: '100%', padding: '13px 16px',
  background: 'rgba(8,14,28,0.85)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 12, color: '#e2e8f0', fontSize: 15,
  outline: 'none', fontFamily: 'inherit',
  boxSizing: 'border-box', transition: 'all .2s',
};
const iFocus = color => e => { e.target.style.borderColor = color; e.target.style.boxShadow = `0 0 0 3px ${color}20`; };
const iBlur  = e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; };

const Lbl = ({ children }) => (
  <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 8 }}>
    {children}
  </label>
);

const PrimaryBtn = ({ onClick, disabled, children, color = '#6366f1' }) => (
  <button onClick={onClick} disabled={disabled}
    style={{ width: '100%', padding: '14px', background: `linear-gradient(135deg,${color},${color}cc)`, border: 'none', borderRadius: 12, color: '#fff', fontWeight: 700, fontSize: 15, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.7 : 1, boxShadow: `0 4px 20px ${color}40`, fontFamily: 'inherit', transition: 'all .25s' }}
    onMouseEnter={e => { if (!disabled) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 28px ${color}55`; }}}
    onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = `0 4px 20px ${color}40`; }}>
    {children}
  </button>
);

const STEPS_META = [
  { label: 'Email',    color: '#6366f1' },
  { label: 'OTP',      color: '#00d4ff' },
  { label: 'Password', color: '#10b981' },
];

const ForgotPasswordPage = () => {
  const formRef  = useRef(null);
  const navigate = useNavigate();
  const [step, setStep]           = useState(1);
  const [email, setEmail]         = useState('');
  const [otp, setOtp]             = useState(['', '', '', '', '', '']);
  const [pw, setPw]               = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [loading, setLoading]     = useState(false);
  const [showPw, setShowPw]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const sendOtp = async () => {
    if (!validateEmail(email)) { shake(formRef.current); toast.error('Enter a valid email address'); return; }
    setLoading(true);
    try { await api.post('/auth/forgot-password', { email }); toast.success('OTP sent to your email!'); setStep(2); }
    catch (err) { toast.error(err?.response?.data?.error || 'Email not found or server error'); }
    finally { setLoading(false); }
  };

  const verifyOtp = async () => {
    const code = otp.join('');
    if (code.length < 6) { shake(formRef.current); toast.error('Enter 6-digit OTP'); return; }
    setLoading(true);
    try { await api.post('/auth/verify-otp', { email, otp: code, purpose: 'reset' }); setStep(3); }
    catch (err) { toast.error(err?.response?.data?.error || 'Invalid or expired OTP'); }
    finally { setLoading(false); }
  };

  const resetPw = async () => {
    if (pw.length < 8) { shake(formRef.current); toast.error('Minimum 8 characters'); return; }
    if (pw !== confirmPw) { shake(formRef.current); toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, otp: otp.join(''), newPassword: pw });
      toast.success('Password reset successfully! Please login.');
      navigate('/login');
    }
    catch (err) { toast.error(err?.response?.data?.error || 'Reset failed — please request a new OTP.'); }
    finally { setLoading(false); }
  };

  const handleOtpInput = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp]; next[i] = val; setOtp(next);
    if (val && i < 5) document.getElementById(`fp-otp-${i + 1}`)?.focus();
  };

  const curMeta = STEPS_META[step - 1];

  return (
    <div ref={formRef} style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', padding: '20px' }}>
      <VJBackground />

      {/* Card */}
      <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: 460, animation: 'authPop .3s cubic-bezier(.34,1.56,.64,1)' }}>
        {/* Step indicator */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 28 }}>
          {STEPS_META.map((s, i) => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: step > i + 1 ? s.color : step === i + 1 ? s.color + '20' : 'rgba(255,255,255,0.05)', border: `2px solid ${step >= i + 1 ? s.color : 'rgba(255,255,255,0.1)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: step > i + 1 ? '#fff' : step === i + 1 ? s.color : 'rgba(255,255,255,0.25)', transition: 'all .3s' }}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: 12, color: step === i + 1 ? s.color : 'rgba(255,255,255,0.3)', fontWeight: step === i + 1 ? 700 : 400 }}>{s.label}</span>
              {i < 2 && <div style={{ width: 24, height: 1, background: step > i + 1 ? s.color : 'rgba(255,255,255,0.1)', transition: 'background .3s' }} />}
            </div>
          ))}
        </div>

        {/* Main card */}
        <div style={{ borderRadius: 22, background: 'rgba(6,10,22,0.96)', backdropFilter: 'blur(24px)', border: `1px solid ${curMeta.color}25`, overflow: 'hidden', boxShadow: `0 32px 80px rgba(0,0,0,0.6), 0 0 40px ${curMeta.color}10` }}>
          <div style={{ height: 2, background: `linear-gradient(90deg,transparent,${curMeta.color},transparent)` }} />
          <div style={{ padding: '32px 32px 28px' }}>

            {/* Step 1 — Email */}
            {step === 1 && (
              <>
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                  <div style={{ fontSize: 44, marginBottom: 12, filter: `drop-shadow(0 0 16px ${curMeta.color}60)` }}>🔑</div>
                  <h2 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>Forgot Password?</h2>
                  <p style={{ color: 'rgba(255,255,255,0.45)', margin: 0, fontSize: 14 }}>Enter your email to receive a 6-digit OTP</p>
                </div>
                <div style={{ marginBottom: 20 }}>
                  <Lbl>Email Address</Lbl>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={iStyle}
                    onFocus={iFocus(curMeta.color)} onBlur={iBlur}
                    onKeyDown={e => e.key === 'Enter' && sendOtp()} />
                </div>
                <PrimaryBtn onClick={sendOtp} disabled={loading} color={curMeta.color}>
                  {loading ? 'Sending…' : 'Send OTP →'}
                </PrimaryBtn>
                <p style={{ textAlign: 'center', marginTop: 18, fontSize: 14, color: 'rgba(255,255,255,0.4)' }}>
                  Remember it?{' '}
                  <Link to="/login" style={{ color: curMeta.color, fontWeight: 700, textDecoration: 'none' }}>Back to login</Link>
                </p>
              </>
            )}

            {/* Step 2 — OTP */}
            {step === 2 && (
              <>
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                  <div style={{ fontSize: 44, marginBottom: 12, filter: `drop-shadow(0 0 16px ${curMeta.color}60)` }}>📱</div>
                  <h2 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>Check Your Email</h2>
                  <p style={{ color: 'rgba(255,255,255,0.45)', margin: 0, fontSize: 14 }}>
                    6-digit code sent to <strong style={{ color: curMeta.color }}>{email}</strong>
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 28 }}>
                  {otp.map((d, i) => (
                    <input key={i} id={`fp-otp-${i}`} type="text" maxLength={1} value={d}
                      onChange={e => handleOtpInput(i, e.target.value)}
                      onKeyDown={e => e.key === 'Backspace' && !d && i > 0 && document.getElementById(`fp-otp-${i - 1}`)?.focus()}
                      style={{ width: 50, height: 60, textAlign: 'center', fontSize: 24, fontWeight: 800, fontFamily: 'monospace', background: d ? `${curMeta.color}12` : 'rgba(8,14,28,0.85)', border: `2px solid ${d ? curMeta.color : 'rgba(255,255,255,0.1)'}`, borderRadius: 12, color: d ? curMeta.color : '#e2e8f0', outline: 'none', transition: 'all .2s', boxShadow: d ? `0 0 12px ${curMeta.color}30` : 'none' }}
                      onFocus={e => { e.target.style.borderColor = curMeta.color; e.target.style.boxShadow = `0 0 0 3px ${curMeta.color}25`; }}
                      onBlur={e => { if (!e.target.value) { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; } }}
                    />
                  ))}
                </div>
                <PrimaryBtn onClick={verifyOtp} disabled={loading} color={curMeta.color}>
                  {loading ? 'Verifying…' : 'Verify OTP'}
                </PrimaryBtn>
                <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>
                  Didn't get it?{' '}
                  <button onClick={sendOtp} style={{ background: 'none', border: 'none', cursor: 'pointer', color: curMeta.color, fontWeight: 700, fontSize: 13, fontFamily: 'inherit' }}>
                    Resend OTP
                  </button>
                </p>
              </>
            )}

            {/* Step 3 — New Password */}
            {step === 3 && (
              <>
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                  <div style={{ fontSize: 44, marginBottom: 12, filter: `drop-shadow(0 0 16px ${curMeta.color}60)` }}>🔒</div>
                  <h2 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>Set New Password</h2>
                  <p style={{ color: 'rgba(255,255,255,0.45)', margin: 0, fontSize: 14 }}>Choose a strong password — minimum 8 characters</p>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <Lbl>New Password</Lbl>
                  <div style={{ position: 'relative' }}>
                    <input type={showPw ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)} placeholder="Min 8 characters" style={{ ...iStyle, paddingRight: 48 }}
                      onFocus={iFocus(curMeta.color)} onBlur={iBlur} />
                    <button type="button" onClick={() => setShowPw(p => !p)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'rgba(255,255,255,0.4)' }}>
                      {showPw ? '🙈' : '👁️'}
                    </button>
                  </div>
                  {pw.length > 0 && (
                    <div style={{ marginTop: 8, height: 4, borderRadius: 4, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: 4, transition: 'all .3s', width: pw.length < 6 ? '25%' : pw.length < 10 ? '55%' : pw.length < 14 ? '75%' : '100%', background: pw.length < 6 ? '#ef4444' : pw.length < 10 ? '#f59e0b' : '#10b981' }} />
                    </div>
                  )}
                </div>
                <div style={{ marginBottom: 22 }}>
                  <Lbl>Confirm Password</Lbl>
                  <div style={{ position: 'relative' }}>
                    <input type={showConfirm ? 'text' : 'password'} value={confirmPw} onChange={e => setConfirmPw(e.target.value)} placeholder="Repeat password" style={{ ...iStyle, paddingRight: 48, borderColor: confirmPw && pw !== confirmPw ? '#ef4444' : undefined, boxShadow: confirmPw && pw !== confirmPw ? '0 0 0 3px rgba(239,68,68,0.15)' : undefined }}
                      onFocus={iFocus(curMeta.color)} onBlur={iBlur} />
                    <button type="button" onClick={() => setShowConfirm(p => !p)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'rgba(255,255,255,0.4)' }}>
                      {showConfirm ? '🙈' : '👁️'}
                    </button>
                  </div>
                  {confirmPw && pw !== confirmPw && <p style={{ color: '#ef4444', fontSize: 12, margin: '6px 0 0', fontWeight: 600 }}>⚠ Passwords do not match</p>}
                </div>
                <PrimaryBtn onClick={resetPw} disabled={loading || !pw || pw !== confirmPw} color={curMeta.color}>
                  {loading ? 'Resetting…' : '✓ Reset Password'}
                </PrimaryBtn>
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`@keyframes authPop{from{opacity:0;transform:translateY(20px) scale(.97)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
};

export default ForgotPasswordPage;
