import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { handleApiError } from '../utils/helpers';
import { shake } from '../utils/animations';
import toast from 'react-hot-toast';
import VJBackground from '../components/common/VJBackground';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';
const OAUTH_URLS = {
  google:   `${API_BASE}/auth/oauth2/authorize/google`,
  facebook: `${API_BASE}/auth/oauth2/authorize/facebook`,
};

const ROLES = [
  {
    key: 'USER', label: 'Patient', icon: '👤', color: '#6366f1',
    gradient: 'linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%)',
    desc: 'Book appointments & manage your health',
    demo: { email: 'patient@demo.com', password: 'Demo@1234' },
    features: ['📅 Book appointments instantly','🔔 Smart reminders & alerts','💊 Health records vault','💳 Secure online payments'],
  },
  {
    key: 'PROVIDER', label: 'Provider', icon: '👨‍⚕️', color: '#10b981',
    gradient: 'linear-gradient(135deg,#10b981 0%,#059669 100%)',
    desc: 'Manage your practice & serve patients',
    demo: { email: 'provider@demo.com', password: 'Demo@1234' },
    features: ['🗓️ Flexible slot management','👥 Patient appointment tracking','💰 Revenue & earnings dashboard','📊 Practice analytics'],
  },
  {
    key: 'ADMIN', label: 'Admin', icon: '🛡️', color: '#f59e0b',
    gradient: 'linear-gradient(135deg,#f59e0b 0%,#d97706 100%)',
    desc: 'Platform oversight & administration',
    demo: { email: 'admin@demo.com', password: 'Demo@1234' },
    features: ['📈 Live platform dashboard','⚙️ System configuration','👁️ Full audit logs','🚀 Provider management'],
  },
];

/* ── OTP 6-box input ───────────────────────────────────────────────────────── */
const OtpBoxes = ({ otp, onChange }) => (
  <div style={{ display: 'flex', gap: 10, justifyContent: 'center', margin: '24px 0' }}>
    {otp.map((digit, i) => (
      <input
        key={i}
        id={`lotp-${i}`}
        type="text"
        inputMode="numeric"
        maxLength={1}
        value={digit}
        onChange={e => {
          const v = e.target.value.replace(/\D/, '');
          onChange(i, v);
          if (v && i < 5) document.getElementById(`lotp-${i + 1}`)?.focus();
        }}
        onKeyDown={e => {
          if (e.key === 'Backspace' && !digit && i > 0)
            document.getElementById(`lotp-${i - 1}`)?.focus();
        }}
        onFocus={e => (e.target.style.borderColor = '#6366f1')}
        onBlur={e => { if (!e.target.value) e.target.style.borderColor = 'var(--border,#e2e8f0)'; }}
        style={{
          width: 52, height: 60, textAlign: 'center',
          fontSize: 24, fontWeight: 800, fontFamily: 'monospace',
          borderRadius: 12,
          border: `2px solid ${digit ? '#6366f1' : 'var(--border,#e2e8f0)'}`,
          background: 'var(--surface-2,#f8fafc)',
          color: 'var(--text,#1e293b)',
          outline: 'none', transition: 'border-color 0.2s',
        }}
      />
    ))}
  </div>
);

/* ── Main component ────────────────────────────────────────────────────────── */
const LoginPage = () => {
  const { login, verifyLoginOtp, resendLoginOtp } = useAuth();
  const navigate = useNavigate();
  const formRef  = useRef(null);

  /* screen: 'login' | 'otp' */
  const [screen, setScreen]         = useState('login');
  const [pendingEmail, setPending]  = useState('');

  /* login form */
  const [activeRole, setActiveRole] = useState(0);
  const [form, setForm]             = useState({ email: '', password: '' });
  const [showPw, setShowPw]         = useState(false);
  const [errors, setErrors]         = useState({});
  const [loading, setLoading]       = useState(false);
  const [lockout, setLockout]       = useState(0);
  const [attempts, setAttempts]     = useState(0);
  const [fading, setFading]         = useState(false);
  const [oauthLoading, setOAuth]    = useState(null);

  /* otp screen */
  const [otp, setOtp]               = useState(['','','','','','']);
  const [otpLoading, setOtpLoading] = useState(false);
  const [cooldown, setCooldown]     = useState(0);

  const role = ROLES[activeRole];

  useEffect(() => {
    if (lockout <= 0) return;
    const t = setTimeout(() => setLockout(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [lockout]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const switchRole = idx => {
    if (idx === activeRole) return;
    setFading(true);
    setTimeout(() => { setActiveRole(idx); setForm({ email:'', password:'' }); setErrors({}); setFading(false); }, 180);
  };

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    setErrors(e);
    return !Object.keys(e).length;
  };

  /* ── Submit credentials ── */
  const submitLogin = async e => {
    e.preventDefault();
    if (lockout > 0) return;
    if (!validate()) { shake(formRef.current); return; }
    setLoading(true);
    try {
      const result = await login(form.email, form.password);

      if (result?.requiresVerification) {
        /* Email not verified → switch to OTP screen */
        setPending(result.pendingEmail || form.email);
        setOtp(['','','','','','']);
        setScreen('otp');
        setCooldown(60);
        toast('📧 Verification code sent to your email.', { duration: 4000 });
        return;
      }

      setAttempts(0);
      toast.success('Welcome back! 👋', { duration: 2500 });
      navigate(
        result.role === 'ADMIN'    ? '/admin'    :
        result.role === 'PROVIDER' ? '/provider' : '/dashboard',
        { replace: true }
      );
    } catch (err) {
      const next = attempts + 1;
      setAttempts(next);
      if (next >= 5) {
        setLockout(30); setAttempts(0);
        toast.error('Too many failed attempts. Locked for 30 seconds.', { duration: 5000, icon: '🔒' });
      } else {
        toast.error(handleApiError(err));
        shake(formRef.current);
        if (next >= 3) toast(`⚠️ ${5 - next} attempt(s) before lockout`, { duration: 3000 });
      }
    } finally { setLoading(false); }
  };

  /* ── Submit OTP ── */
  const submitOtp = async () => {
    const code = otp.join('');
    if (code.length < 6) { shake(formRef.current); toast.error('Enter the full 6-digit code.'); return; }
    setOtpLoading(true);
    try {
      const user = await verifyLoginOtp(pendingEmail, code);
      if (!user) throw new Error('Verification failed. Please try again.');
      toast.success('Email verified! Welcome back 🎉', { duration: 2500 });
      const dest = user.role === 'ADMIN'    ? '/admin'    :
                   user.role === 'PROVIDER' ? '/provider' : '/dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      shake(formRef.current);
      const msg = err?.response?.data?.error || err?.message || 'Invalid or expired code.';
      toast.error(msg);
      setOtp(['','','','','','']);
      setTimeout(() => document.getElementById('lotp-0')?.focus(), 80);
    } finally { setOtpLoading(false); }
  };

  /* ── Resend OTP ── */
  const resendOtp = async () => {
    if (cooldown > 0) return;
    try {
      await resendLoginOtp(pendingEmail);
      setCooldown(60);
      setOtp(['','','','','','']);
      toast.success('New code sent!', { icon: '📧' });
      setTimeout(() => document.getElementById('lotp-0')?.focus(), 80);
    } catch (err) { toast.error(handleApiError(err) || 'Could not resend code.'); }
  };

  const handleOAuth = provider => {
    setOAuth(provider);
    sessionStorage.setItem('oauth_intended_role', role.key);
    window.location.href = OAUTH_URLS[provider];
  };

  // Google Identity Services — sends ID token to backend, falls back to redirect
  const handleGoogleCredential = React.useCallback((response) => {
    if (!response?.credential) return;
    setLoading(true);
    fetch((process.env.REACT_APP_API_URL || 'http://localhost:8080/api') + '/auth/google/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: response.credential }),
    })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        if (data.accessToken || data.token) {
          localStorage.setItem('accessToken', data.accessToken || data.token);
          if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
          toast.success('Signed in with Google! 🎉');
          const r = data.user?.role || 'USER';
          navigate(r === 'ADMIN' ? '/admin' : r === 'PROVIDER' ? '/provider' : '/dashboard', { replace: true });
        } else { handleOAuth('google'); }
      })
      .catch(() => handleOAuth('google'))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line

  // Render GSI button when login screen mounts
  React.useEffect(() => {
    if (screen !== 'login') return;
    const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google?.accounts?.id) return;
    try {
      window.google.accounts.id.initialize({ client_id: clientId, callback: handleGoogleCredential, auto_select: false });
      window.google.accounts.id.renderButton(
        document.getElementById('gsi-btn'),
        { theme: 'outline', size: 'large', width: 320, text: 'signin_with', shape: 'rectangular', logo_alignment: 'left' }
      );
    } catch (_) { /* GSI not ready — redirect flow handles it */ }
  }, [screen, handleGoogleCredential]);

  /* ════════════════════════════════════════════════════════
     OTP VERIFICATION SCREEN
  ════════════════════════════════════════════════════════ */
  if (screen === 'otp') {
    const codeComplete = otp.join('').length === 6;
    return (
      <div className="auth-page" style={{ overflow:'hidden', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'100vh', padding:'20px' }}>
      <VJBackground />
        <div className="auth-right" style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', width:'100%' }}>
          <div className="auth-card" ref={formRef} style={{ maxWidth:520, width:'100%' }}>

            {/* Header */}
            <div style={{ textAlign:'center', marginBottom:20 }}>
              <div style={{ fontSize:56, marginBottom:10 }}>📧</div>
              <h2 style={{ margin:'0 0 8px', fontSize:'1.8rem' }}>Verify Your Email</h2>
              <p style={{ color:'var(--text-muted)', fontSize:14, margin:0, lineHeight:1.6 }}>
                We sent a 6-digit verification code to<br />
                <strong style={{ color:'var(--text)' }}>{pendingEmail}</strong>
              </p>
            </div>

            {/* Info banner */}
            <div style={{ background:'rgba(99,102,241,0.08)', border:'1.5px solid rgba(99,102,241,0.25)',
              borderRadius:10, padding:'10px 14px', display:'flex', alignItems:'flex-start', gap:10, marginBottom:4 }}>
              <span style={{ fontSize:18, flexShrink:0 }}>🔐</span>
              <p style={{ fontSize:13, color:'var(--text-muted)', margin:0, lineHeight:1.5 }}>
                Your account requires email verification before first sign-in.
                The code expires in <strong>10 minutes</strong>.
              </p>
            </div>

            {/* OTP boxes */}
            <OtpBoxes otp={otp} onChange={(i, val) => {
              const next = [...otp]; next[i] = val; setOtp(next);
            }} />

            {/* Verify button */}
            <button
              onClick={submitOtp}
              disabled={otpLoading || !codeComplete}
              style={{
                width:'100%', padding:'13px 20px', borderRadius:11, border:'none',
                background: codeComplete ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'var(--surface-2)',
                color: codeComplete ? '#fff' : 'var(--text-muted)',
                fontWeight:700, fontSize:15,
                cursor: otpLoading || !codeComplete ? 'not-allowed' : 'pointer',
                display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                boxShadow: codeComplete ? '0 4px 20px rgba(99,102,241,0.35)' : 'none',
                transition:'all 0.2s',
              }}>
              {otpLoading ? <><span className="spinner-sm" /> Verifying…</> : '✅ Verify & Sign In'}
            </button>

            {/* Resend */}
            <div style={{ textAlign:'center', marginTop:18 }}>
              {cooldown > 0
                ? <p style={{ fontSize:13, color:'var(--text-muted)', margin:0 }}>
                    Resend in <strong style={{ color:'#6366f1' }}>{cooldown}s</strong>
                  </p>
                : <button onClick={resendOtp} style={{ background:'none', border:'none', cursor:'pointer',
                    color:'#6366f1', fontSize:13, fontWeight:600, textDecoration:'underline' }}>
                    Didn't receive it? Resend code
                  </button>
              }
            </div>

            {/* Back */}
            <div style={{ textAlign:'center', marginTop:14 }}>
              <button onClick={() => { setScreen('login'); setOtp(['','','','','','']); }}
                style={{ background:'none', border:'none', cursor:'pointer',
                  color:'var(--text-muted)', fontSize:13, display:'inline-flex', alignItems:'center', gap:4 }}>
                ← Back to login
              </button>
            </div>

            {/* Dev hint */}
            <div style={{ marginTop:20, background:'rgba(245,158,11,0.08)',
              border:'1px solid rgba(245,158,11,0.25)', borderRadius:10, padding:'10px 14px',
              fontSize:12, color:'#b45309', textAlign:'center', lineHeight:1.5 }}>
              💡 <strong>Dev mode:</strong> if Gmail isn't configured, the OTP prints to the
              <strong> server console</strong> — look for the ╔══ OTP GENERATED ══╗ block.
            </div>
          </div>
        </div>
        <style>{`@keyframes floatBlob{0%,100%{transform:translateY(0) scale(1);opacity:.7}50%{transform:translateY(-18px) scale(1.06);opacity:1}}`}</style>
      </div>
    );
  }

  /* ════════════════════════════════════════════════════════
     LOGIN FORM SCREEN (default)
  ════════════════════════════════════════════════════════ */
  return (
    <div className="auth-page" style={{ overflow:'hidden', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'100vh', padding:'20px' }}>
      <div className="auth-right" style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', width:'100%' }}>
        <div className="auth-card" style={{ maxWidth:520, width:'100%' }}>

          {/* Role tabs */}
          <div style={{ marginBottom:26 }}>
            <p style={{ textAlign:'center', fontSize:11, color:'var(--text-muted)', fontWeight:700,
              letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:10 }}>I am a</p>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:6,
              background:'var(--surface-2)', borderRadius:14, padding:5 }}>
              {ROLES.map((r,i) => (
                <button key={r.key} onClick={() => switchRole(i)} style={{
                  padding:'11px 6px', borderRadius:10, border:'none', cursor:'pointer',
                  display:'flex', flexDirection:'column', alignItems:'center', gap:5,
                  background: activeRole===i ? 'var(--surface)' : 'transparent',
                  boxShadow: activeRole===i ? '0 2px 10px rgba(0,0,0,0.15)' : 'none',
                  transition:'all 0.25s ease', transform: activeRole===i ? 'translateY(-1px)' : 'none' }}>
                  <span style={{ fontSize:22 }}>{r.icon}</span>
                  <span style={{ fontSize:12, fontWeight:700, lineHeight:1,
                    color: activeRole===i ? r.color : 'var(--text-muted)' }}>{r.label}</span>
                  {activeRole===i && <div style={{ width:20, height:2.5, borderRadius:2, background:r.color }} />}
                </button>
              ))}
            </div>
          </div>

          {/* Heading */}
          <div style={{ marginBottom:22, opacity:fading?0:1, transition:'opacity 0.18s' }}>
            <h2 style={{ margin:'0 0 4px', fontSize:'1.85rem' }}>Welcome Back {role.icon}</h2>
            <p style={{ color:'var(--text-muted)', margin:0, fontSize:14 }}>
              Sign in to your <span style={{ color:role.color, fontWeight:700 }}>{role.label}</span> account
            </p>
          </div>

          {/* Demo banner */}
          <div onClick={() => { setForm({ email:role.demo.email, password:role.demo.password }); toast.success(`Demo filled for ${role.label}!`,{icon:'⚡'}); }}
            style={{ background:`${role.color}12`, border:`1.5px dashed ${role.color}40`,
              borderRadius:11, padding:'11px 14px', marginBottom:20, cursor:'pointer',
              display:'flex', alignItems:'center', gap:10, transition:'all 0.2s', userSelect:'none' }}
            onMouseEnter={e=>{e.currentTarget.style.background=`${role.color}1e`;e.currentTarget.style.borderStyle='solid';}}
            onMouseLeave={e=>{e.currentTarget.style.background=`${role.color}12`;e.currentTarget.style.borderStyle='dashed';}}>
            <span style={{ fontSize:20 }}>⚡</span>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:11, fontWeight:800, color:role.color, textTransform:'uppercase', letterSpacing:'0.5px' }}>Demo Login — Click to autofill</div>
              <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:1 }}>{role.demo.email} · {role.demo.password}</div>
            </div>
            <span style={{ fontSize:18, color:role.color }}>→</span>
          </div>

          {/* Lockout alert */}
          {lockout > 0 && (
            <div style={{ background:'rgba(239,68,68,0.09)', border:'1px solid rgba(239,68,68,0.3)',
              borderRadius:10, padding:'10px 14px', marginBottom:16,
              display:'flex', alignItems:'center', gap:10, color:'#ef4444', fontSize:14 }}>
              <span style={{ fontSize:18 }}>🔒</span>
              <span>Account locked. Retry in <strong>{lockout}s</strong></span>
            </div>
          )}

          {/* Login form */}
          <form ref={formRef} onSubmit={submitLogin} style={{ opacity:fading?0:1, transition:'opacity 0.18s' }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className={`form-input${errors.email?' error':''}`}
                value={form.email} placeholder="you@example.com" autoComplete="email" disabled={lockout>0}
                onChange={e=>{setForm(f=>({...f,email:e.target.value}));setErrors(v=>({...v,email:''}));}} />
              {errors.email && <span className="form-error">⚠ {errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span>Password</span>
                <Link to="/forgot-password" style={{ fontSize:12, color:role.color, textDecoration:'none', fontWeight:600, textTransform:'none', letterSpacing:0 }}>
                  Forgot password?
                </Link>
              </label>
              <div style={{ position:'relative' }}>
                <input type={showPw?'text':'password'} className={`form-input${errors.password?' error':''}`}
                  value={form.password} placeholder="••••••••" style={{ paddingRight:48 }}
                  autoComplete="current-password" disabled={lockout>0}
                  onChange={e=>{setForm(f=>({...f,password:e.target.value}));setErrors(v=>({...v,password:''}));}} />
                <button type="button" onClick={()=>setShowPw(p=>!p)} style={{
                  position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
                  background:'none', border:'none', cursor:'pointer', fontSize:17, opacity:0.7, padding:'2px 4px' }}>
                  {showPw?'🙈':'👁️'}
                </button>
              </div>
              {errors.password && <span className="form-error">⚠ {errors.password}</span>}
            </div>

            {/* Attempt meter */}
            {attempts > 0 && attempts < 5 && (
              <div style={{ marginBottom:14 }}>
                <div style={{ display:'flex', gap:4, marginBottom:4 }}>
                  {[...Array(5)].map((_,i) => (
                    <div key={i} style={{ flex:1, height:3, borderRadius:3,
                      background: i<attempts ? '#ef4444' : 'var(--border)', transition:'background 0.3s' }} />
                  ))}
                </div>
                <span style={{ fontSize:11, color:'#ef4444' }}>
                  {attempts} failed attempt{attempts>1?'s':''} — {5-attempts} remaining before lockout
                </span>
              </div>
            )}

            <button type="submit" disabled={loading||lockout>0} style={{
              width:'100%', padding:'13px 20px', marginTop:4, borderRadius:11, border:'none',
              background: lockout>0 ? 'var(--surface-2)' : role.gradient,
              color: lockout>0 ? 'var(--text-muted)' : '#fff',
              fontWeight:700, fontSize:15,
              cursor: loading||lockout>0 ? 'not-allowed' : 'pointer',
              display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              transition:'all 0.2s',
              boxShadow: lockout>0 ? 'none' : `0 4px 20px ${role.color}35` }}
              onMouseEnter={e=>{if(!loading&&!lockout)e.currentTarget.style.transform='translateY(-2px)';}}
              onMouseLeave={e=>{e.currentTarget.style.transform='none';}}>
              {loading ? <><span className="spinner-sm" /> Signing in…</>
               : lockout>0 ? <>🔒 Locked ({lockout}s)</>
               : <>{role.icon} Sign in as {role.label} →</>}
            </button>
          </form>

          <div className="auth-divider" style={{ margin:'20px 0' }}><span>OR</span></div>

          {/* Google Sign-In — uses GSI button if REACT_APP_GOOGLE_CLIENT_ID is set,
              otherwise falls back to Spring OAuth2 redirect */}
          <div style={{ marginBottom: 16 }}>
            {/* GSI renders here when client ID is configured */}
            <div id="gsi-btn" style={{ display: 'flex', justifyContent: 'center', minHeight: 0 }} />
            {/* Fallback button — always visible, acts as redirect trigger */}
            <button
              className="btn btn-outline"
              onClick={() => handleOAuth('google')}
              disabled={!!oauthLoading}
              style={{
                width: '100%', fontSize: 14, gap: 10, padding: '10px 16px',
                display: document.getElementById('gsi-btn')?.childElementCount > 0 ? 'none' : 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              {oauthLoading === 'google' ? 'Redirecting…' : 'Sign in with Google'}
            </button>
          </div>

          {/* Facebook OAuth */}
          <button
            className="btn btn-outline"
            onClick={() => handleOAuth('facebook')}
            disabled={!!oauthLoading}
            style={{ width: '100%', fontSize: 14, gap: 10, padding: '10px 16px', marginBottom: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <span style={{ fontSize: 18, color: '#1877F2' }}>📘</span>
            {oauthLoading === 'facebook' ? 'Redirecting…' : 'Sign in with Facebook'}
          </button>

          <p style={{ textAlign:'center', fontSize:14, color:'var(--text-muted)', marginBottom:10 }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color:role.color, fontWeight:700, textDecoration:'none' }}>Sign up free →</Link>
          </p>
          <p style={{ textAlign:'center', fontSize:12, color:'var(--text-muted)', margin:0 }}>
            🔐 Two-factor authentication available after login
          </p>
        </div>
      </div>
      <style>{`@keyframes floatBlob{0%,100%{transform:translateY(0) scale(1);opacity:.7}50%{transform:translateY(-18px) scale(1.06);opacity:1}}`}</style>
    </div>
  );
};

export default LoginPage;
