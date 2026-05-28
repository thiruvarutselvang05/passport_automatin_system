import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { handleApiError } from '../utils/helpers';
import ConfettiEffect from '../components/common/ConfettiEffect';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { shake } from '../utils/animations';

const STEPS = ['Account', 'Role', 'Verify'];

const ROLES = [
  {
    key: 'USER', icon: '👤', label: 'Patient', color: '#6366f1',
    gradient: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
    perks: ['Book appointments instantly', 'Smart health reminders', 'Document vault & health records', 'Razorpay secure payments'],
  },
  {
    key: 'PROVIDER', icon: '👨‍⚕️', label: 'Healthcare Provider', color: '#10b981',
    gradient: 'linear-gradient(135deg,#10b981,#059669)',
    perks: ['Manage your slot calendar', 'Appointment & patient tracking', 'Earnings & wallet dashboard', 'Patient messaging & video'],
  },
  {
    key: 'ADMIN', icon: '🛡️', label: 'Administrator', color: '#f59e0b',
    gradient: 'linear-gradient(135deg,#f59e0b,#d97706)',
    perks: ['Full platform oversight', 'User & provider management', 'Analytics & audit logs', 'System configuration'],
    note: '⚠️ Admin accounts require approval by an existing administrator.',
  },
];

/* ── 6-box OTP input ── */
const OtpBoxes = ({ otp, onChange }) => (
  <div style={{ display:'flex', gap:10, justifyContent:'center', margin:'24px 0' }}>
    {otp.map((d, i) => (
      <input
        key={i} id={`rotp-${i}`}
        type="text" inputMode="numeric" maxLength={1} value={d}
        onChange={e => {
          const v = e.target.value.replace(/\D/, '');
          onChange(i, v);
          if (v && i < 5) document.getElementById(`rotp-${i+1}`)?.focus();
        }}
        onKeyDown={e => { if (e.key==='Backspace' && !d && i>0) document.getElementById(`rotp-${i-1}`)?.focus(); }}
        onFocus={e => (e.target.style.borderColor='#6366f1')}
        onBlur={e => { if (!e.target.value) e.target.style.borderColor='var(--border,#1e2d45)'; }}
        style={{
          width:52, height:60, textAlign:'center', fontSize:24, fontWeight:800, fontFamily:'monospace',
          borderRadius:12, border:`2px solid ${d ? '#6366f1' : 'var(--border,#1e2d45)'}`,
          background:'var(--surface-2,#151d2e)', color:'var(--text)', outline:'none',
          transition:'border-color .2s, box-shadow .2s',
          boxShadow: d ? '0 0 10px rgba(99,102,241,0.3)' : 'none',
        }}
      />
    ))}
  </div>
);

const RegisterPage = () => {
  const { register, verifyLoginOtp } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef(null);

  const [step, setStep]       = useState(0);
  const [form, setForm]       = useState({ firstName:'', lastName:'', email:'', password:'', role:'USER', phone:'' });
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed]   = useState(false);
  const [confetti, setConfetti] = useState(false);

  /* OTP step */
  const [otp, setOtp]           = useState(['','','','','','']);
  const [otpLoading, setOtpLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c-1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  /* Password strength */
  const pwStrength = (() => {
    const p = form.password; if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();
  const strengthInfo = [null,
    { label:'Weak',   color:'#ef4444' },
    { label:'Fair',   color:'#f59e0b' },
    { label:'Good',   color:'#3b82f6' },
    { label:'Strong', color:'#10b981' },
  ][pwStrength];

  const step0Valid = form.firstName && form.email && form.password.length >= 8 && pwStrength >= 2;

  const currentRole = ROLES.find(r => r.key === form.role);

  /* ── Step 1 → 2: Register + send OTP ── */
  const submitRole = async () => {
    if (!agreed) { shake(formRef.current); toast.error('Please agree to Terms & Privacy Policy'); return; }
    setLoading(true);
    try {
      await register(form); // server creates user + sends OTP, returns requiresVerification
      // result is { requiresVerification: true, pendingEmail } — no token yet
      setOtp(['','','','','','']);
      setStep(2);
      setCooldown(60);
      toast('📧 Verification code sent to your email.', { duration: 4000 });
      setTimeout(() => document.getElementById('rotp-0')?.focus(), 200);
    } catch (err) {
      shake(formRef.current);
      const msg = err?.response?.data?.error || err?.message || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally { setLoading(false); }
  };

  /* ── Step 2: Verify OTP ── */
  const submitOtp = async () => {
    const code = otp.join('');
    if (code.length < 6) { shake(formRef.current); toast.error('Enter the full 6-digit code.'); return; }
    setOtpLoading(true);
    try {
      // verifyLoginOtp stores the JWT and sets user in context, then returns user
      const user = await verifyLoginOtp(form.email, code);
      if (!user) throw new Error('Verification failed. Please try again.');
      setConfetti(true);
      toast.success('Email verified! Welcome to AppointMed 🎉', { duration: 3000 });
      const dest = user.role === 'ADMIN'    ? '/admin'    :
                   user.role === 'PROVIDER' ? '/provider' : '/dashboard';
      setTimeout(() => navigate(dest, { replace: true }), 1200);
    } catch (err) {
      shake(formRef.current);
      const msg = err?.response?.data?.error || err?.message || 'Invalid or expired code.';
      toast.error(msg);
      setOtp(['','','','','','']);
      setTimeout(() => document.getElementById('rotp-0')?.focus(), 80);
    } finally { setOtpLoading(false); }
  };

  /* ── Resend OTP ── */
  const resendOtp = async () => {
    if (cooldown > 0) return;
    try {
      await api.post('/auth/resend-otp', { email: form.email });
      setCooldown(60);
      setOtp(['','','','','','']);
      toast.success('New code sent!', { icon: '📧' });
      setTimeout(() => document.getElementById('rotp-0')?.focus(), 80);
    } catch (err) { toast.error(handleApiError(err) || 'Could not resend code.'); }
  };

  return (
    <>
      <ConfettiEffect trigger={confetti} />
      <div ref={formRef} className="auth-page" style={{
        minHeight: '100vh',
        display: 'flex',
        position: 'relative',
        zIndex: 1,
      }}>

        {/* ── Left Panel ── */}
        <div className="auth-left" style={{
          background: currentRole?.color === '#10b981'
            ? 'linear-gradient(135deg,#0a2e1f,#064e35)'
            : currentRole?.color === '#f59e0b'
            ? 'linear-gradient(135deg,#2d1a00,#4a2c00)'
            : 'linear-gradient(135deg,#0b0f1a,#1e1b4b)',
          transition: 'background 0.5s',
        }}>
          {/* Animated neon orbs */}
          {[
            { s:200, l:'-5%', t:'5%',  color: currentRole?.color || '#6366f1' },
            { s:150, r:'0%',  t:'30%', color: '#06b6d4' },
            { s:120, l:'35%', b:'8%',  color: currentRole?.color || '#8b5cf6' },
          ].map((b,i) => (
            <div key={i} style={{
              position:'absolute', borderRadius:'50%',
              width:b.s, height:b.s, left:b.l, right:b.r, top:b.t, bottom:b.b,
              background:`radial-gradient(circle, ${b.color}22, transparent 70%)`,
              filter:'blur(30px)', pointerEvents:'none',
              animation:'floatBlob 8s ease-in-out infinite',
              animationDelay: `${i * 2.5}s`,
            }} />
          ))}

          <div className="auth-brand" style={{ position:'relative', zIndex:1 }}>
            <span style={{ fontSize:56, filter:`drop-shadow(0 0 16px ${currentRole?.color || '#6366f1'}90)` }}>🏥</span>
            <h1 style={{ fontSize:'2.6rem', color:'#fff', margin:'10px 0 6px', textShadow:`0 0 24px ${currentRole?.color || '#6366f1'}60` }}>AppointMed</h1>
            <p style={{ color:'rgba(255,255,255,0.7)', fontSize:16 }}>Join the healthcare revolution</p>
          </div>

          {/* Step indicator */}
          <div style={{ position:'relative', zIndex:1, marginBottom:32 }}>
            {STEPS.map((s, i) => (
              <div key={s} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
                <div style={{
                  width:34, height:34, borderRadius:'50%', flexShrink:0,
                  background: i < step ? (currentRole?.color || '#6366f1') : i === step ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)',
                  border: `2px solid ${i <= step ? '#fff' : 'rgba(255,255,255,0.15)'}`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:14, fontWeight:700, color:'#fff',
                  boxShadow: i < step ? `0 0 12px ${currentRole?.color || '#6366f1'}80` : 'none',
                  transition:'all .4s',
                }}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span style={{ color: i <= step ? '#fff' : 'rgba(255,255,255,0.4)', fontWeight: i===step ? 700 : 400, fontSize:15, transition:'color .3s' }}>{s}</span>
                {i === step && <span style={{ marginLeft:'auto', color:'rgba(255,255,255,0.5)', fontSize:11, background:'rgba(255,255,255,0.08)', borderRadius:10, padding:'2px 8px' }}>current</span>}
              </div>
            ))}
          </div>

          {/* Features */}
          <div className="auth-features" style={{ position:'relative', zIndex:1 }}>
            {[['🚀','Free to get started'],['🔒','OTP email verification'],['💳','Razorpay payments'],['🌍','Multi-language'],['🤖','AI-powered']].map(([icon, text]) => (
              <div key={text} className="auth-feature">
                <span style={{ filter:`drop-shadow(0 0 4px ${currentRole?.color || '#6366f1'}80)` }}>{icon}</span>
                <span style={{ color:'rgba(255,255,255,0.8)', fontSize:14 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right Panel ── */}
        <div className="auth-right" style={{ overflowY:"auto", maxHeight:"100vh" }}>
          <div className="auth-card" style={{ maxWidth:480 }}>

            {/* ══ STEP 0: Account Details ══ */}
            {step === 0 && (
              <>
                <BackButton to="/login" label="Back to Login" style={{ marginBottom:18 }} />
                <h2 style={{ margin:'0 0 4px', fontSize:'1.9rem' }}>Create Account 🚀</h2>
                <p style={{ color:'var(--text-muted)', margin:'0 0 24px', fontSize:14 }}>Fill in your details to get started</p>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div className="form-group">
                    <label className="form-label">First Name *</label>
                    <input className="form-input" value={form.firstName} onChange={e => set('firstName', e.target.value)} placeholder="John" autoFocus />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input className="form-input" value={form.lastName} onChange={e => set('lastName', e.target.value)} placeholder="Doe" />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input type="email" className="form-input" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" autoComplete="email" />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" />
                </div>

                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <div style={{ position:'relative' }}>
                    <input type={showPw ? 'text' : 'password'} className="form-input" value={form.password}
                      onChange={e => set('password', e.target.value)} placeholder="Min 8 characters"
                      style={{ paddingRight:46 }} autoComplete="new-password" />
                    <button type="button" onClick={() => setShowPw(p => !p)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:17, opacity:0.7 }}>
                      {showPw ? '🙈' : '👁️'}
                    </button>
                  </div>
                  {form.password && (
                    <div style={{ marginTop:8 }}>
                      <div style={{ display:'flex', gap:4, marginBottom:4 }}>
                        {[1,2,3,4].map(i => (
                          <div key={i} style={{ flex:1, height:4, borderRadius:4, background: i <= pwStrength ? strengthInfo?.color : 'var(--border)', transition:'background .3s', boxShadow: i <= pwStrength ? `0 0 6px ${strengthInfo?.color}60` : 'none' }} />
                        ))}
                      </div>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:12 }}>
                        <span style={{ color:strengthInfo?.color, fontWeight:600 }}>{strengthInfo?.label}</span>
                        <span style={{ color:'var(--text-muted)' }}>Use uppercase, numbers & symbols</span>
                      </div>
                    </div>
                  )}
                </div>

                <button disabled={!step0Valid} onClick={() => setStep(1)} className="btn btn-primary" style={{ width:'100%', marginTop:4 }}>
                  Continue → Choose Role
                </button>

                <p style={{ textAlign:'center', marginTop:18, fontSize:14, color:'var(--text-muted)' }}>
                  Already have an account?{' '}
                  <Link to="/login" style={{ color:'var(--primary)', fontWeight:700, textDecoration:'none' }}>Sign In</Link>
                </p>
              </>
            )}

            {/* ══ STEP 1: Choose Role ══ */}
            {step === 1 && (
              <>
                <h2 style={{ margin:'0 0 4px', fontSize:'1.9rem' }}>I am a... 🎭</h2>
                <p style={{ color:'var(--text-muted)', margin:'0 0 20px', fontSize:14 }}>Select your role — each has a tailored experience</p>

                <div style={{ display:'flex', flexDirection:'column', gap:12, marginBottom:18 }}>
                  {ROLES.map((r) => {
                    const selected = form.role === r.key;
                    return (
                      <label key={r.key} onClick={() => set('role', r.key)} style={{
                        display:'block', padding:'16px 18px', borderRadius:14,
                        border:`2px solid ${selected ? r.color : 'var(--border)'}`,
                        background: selected ? `${r.color}0e` : 'var(--surface-2)',
                        cursor:'pointer', transition:'all .25s',
                        boxShadow: selected ? `0 0 16px ${r.color}25` : 'none',
                      }}>
                        <input type="radio" value={r.key} checked={selected} onChange={() => set('role', r.key)} hidden />
                        <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                          <div style={{ width:46, height:46, borderRadius:11, background: selected ? r.gradient : 'var(--surface)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0, transition:'all .3s', boxShadow: selected ? `0 0 12px ${r.color}50` : 'none' }}>{r.icon}</div>
                          <div style={{ flex:1 }}>
                            <div style={{ fontWeight:700, fontSize:15, color: selected ? r.color : 'var(--text)', marginBottom:4 }}>{r.label}</div>
                            <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
                              {r.perks.map(p => (
                                <div key={p} style={{ fontSize:12, color:'var(--text-muted)', display:'flex', alignItems:'center', gap:5 }}>
                                  <span style={{ color:r.color, filter: selected ? `drop-shadow(0 0 3px ${r.color}80)` : 'none' }}>✓</span> {p}
                                </div>
                              ))}
                              {r.note && selected && (
                                <div style={{ marginTop:6, padding:'6px 10px', background:`${r.color}15`, border:`1px solid ${r.color}30`, borderRadius:8, fontSize:12, color:r.color }}>
                                  {r.note}
                                </div>
                              )}
                            </div>
                          </div>
                          {selected && <span style={{ fontSize:18, color:r.color, filter:`drop-shadow(0 0 6px ${r.color})` }}>✓</span>}
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Terms */}
                <label style={{ display:'flex', alignItems:'flex-start', gap:10, marginBottom:18, cursor:'pointer', fontSize:13 }}>
                  <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} style={{ marginTop:2, flexShrink:0 }} />
                  <span style={{ color:'var(--text-muted)', lineHeight:1.5 }}>
                    I agree to the{' '}
                    <Link to="/terms" style={{ color:'var(--primary)', textDecoration:'none' }}>Terms of Service</Link>
                    {' '}and{' '}
                    <Link to="/privacy" style={{ color:'var(--primary)', textDecoration:'none' }}>Privacy Policy</Link>.
                    {' '}GDPR-compliant. We never sell your data.
                  </span>
                </label>

                <div style={{ display:'flex', gap:10 }}>
                  <button onClick={() => setStep(0)} className="btn btn-outline" style={{ flex:1 }}>← Back</button>
                  <button onClick={submitRole} className="btn btn-primary" style={{
                    flex:2, background: currentRole?.gradient, border:'none',
                    boxShadow:`0 4px 20px ${currentRole?.color}35`,
                  }} disabled={loading || !agreed}>
                    {loading
                      ? <><span className="spinner-sm" /> Creating account…</>
                      : `Continue → Verify Email`
                    }
                  </button>
                </div>
              </>
            )}

            {/* ══ STEP 2: Email OTP Verification ══ */}
            {step === 2 && (
              <>
                <div style={{ textAlign:'center', marginBottom:20 }}>
                  <div style={{ fontSize:54, marginBottom:12, filter:`drop-shadow(0 0 16px ${currentRole?.color || '#6366f1'}90)` }}>📧</div>
                  <h2 style={{ margin:'0 0 8px', fontSize:'1.8rem' }}>Verify Your Email</h2>
                  <p style={{ color:'var(--text-muted)', fontSize:14, margin:0, lineHeight:1.7 }}>
                    We sent a 6-digit verification code to<br />
                    <strong style={{ color: currentRole?.color || 'var(--primary)' }}>{form.email}</strong>
                  </p>
                </div>

                {/* Info banner */}
                <div style={{
                  background:`${currentRole?.color || '#6366f1'}10`,
                  border:`1.5px solid ${currentRole?.color || '#6366f1'}30`,
                  borderRadius:10, padding:'10px 14px',
                  display:'flex', alignItems:'flex-start', gap:10, marginBottom:4,
                }}>
                  <span style={{ fontSize:18, flexShrink:0 }}>🔐</span>
                  <p style={{ fontSize:13, color:'var(--text-muted)', margin:0, lineHeight:1.5 }}>
                    Your <strong style={{ color: currentRole?.color }}>{currentRole?.label}</strong> account has been created.
                    Enter the code to verify your email and access your dashboard.
                    Code expires in <strong>10 minutes</strong>.
                  </p>
                </div>

                <OtpBoxes otp={otp} onChange={(i, val) => {
                  const next = [...otp]; next[i] = val; setOtp(next);
                }} />

                {/* Verify button */}
                <button onClick={submitOtp} disabled={otpLoading || otp.join('').length < 6} style={{
                  width:'100%', padding:'13px 20px', borderRadius:11, border:'none',
                  background: otp.join('').length === 6
                    ? (currentRole?.gradient || 'linear-gradient(135deg,#6366f1,#8b5cf6)')
                    : 'var(--surface-2)',
                  color: otp.join('').length === 6 ? '#fff' : 'var(--text-muted)',
                  fontWeight:700, fontSize:15,
                  cursor: otpLoading || otp.join('').length < 6 ? 'not-allowed' : 'pointer',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                  boxShadow: otp.join('').length === 6 ? `0 4px 20px ${currentRole?.color || '#6366f1'}40` : 'none',
                  transition:'all .25s',
                }}>
                  {otpLoading ? <><span className="spinner-sm" /> Verifying…</> : '✅ Verify & Enter AppointMed'}
                </button>

                {/* Resend */}
                <div style={{ textAlign:'center', marginTop:18 }}>
                  {cooldown > 0
                    ? <p style={{ fontSize:13, color:'var(--text-muted)', margin:0 }}>
                        Resend in <strong style={{ color: currentRole?.color }}>{cooldown}s</strong>
                      </p>
                    : <button onClick={resendOtp} style={{ background:'none', border:'none', cursor:'pointer', color: currentRole?.color || 'var(--primary)', fontSize:13, fontWeight:600, textDecoration:'underline' }}>
                        Didn't receive it? Resend code
                      </button>
                  }
                </div>

                <div style={{ textAlign:'center', marginTop:12 }}>
                  <button onClick={() => { setStep(1); setOtp(['','','','','','']); }} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', fontSize:13 }}>
                    ← Back to role selection
                  </button>
                </div>

                {/* Dev hint */}
                <div style={{ marginTop:18, background:'rgba(245,158,11,0.06)', border:'1px solid rgba(245,158,11,0.2)', borderRadius:10, padding:'10px 14px', fontSize:12, color:'#b45309', textAlign:'center', lineHeight:1.5 }}>
                  💡 <strong>Dev mode:</strong> If Gmail isn't configured, OTP prints to the
                  <strong> server console</strong> — look for the ╔══ OTP GENERATED ══╗ block.
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes floatBlob{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-18px) scale(1.04)}}
      `}</style>
    </>
  );
};

export default RegisterPage;
