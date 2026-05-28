/**    
 * LandingPage.jsx — AppointMed Premium Landing
 * Cinematic, scroll-driven storytelling with pinned horizontal sections
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    const h = () => setY(window.scrollY);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);
  return y;
}

function useInView(ref, threshold = 0.15) {
  const [iv, setIv] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setIv(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref, threshold]);
  return iv;
}

function useCounter(target, dur = 2200, start = false) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!start) return;
    let s = 0; const step = target / (dur / 16);
    const t = setInterval(() => { s = Math.min(s + step, target); setV(Math.floor(s)); if (s >= target) clearInterval(t); }, 16);
    return () => clearInterval(t);
  }, [target, dur, start]);
  return v;
}

function useMouse() {
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  useEffect(() => {
    const h = e => setPos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    window.addEventListener('mousemove', h, { passive: true });
    return () => window.removeEventListener('mousemove', h);
  }, []);
  return pos;
}

function ParticleField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth, H = canvas.height = window.innerHeight;
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    window.addEventListener('resize', resize);
    const particles = Array.from({ length: 90 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.45 + 0.07,
      color: ['#00d4ff', '#6366f1', '#a855f7'][Math.floor(Math.random() * 3)],
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
      });
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 110) {
            ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = 'rgba(0,212,255,' + ((1 - d / 110) * 0.09) + ')'; ctx.lineWidth = 0.6; ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return React.createElement('canvas', { ref: canvasRef, style: { position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 } });
}

function ArcReactor({ size = 100, style: extStyle = {} }) {
  return (
    <div style={{ width: size, height: size, flexShrink: 0, ...extStyle }}>
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(0,212,255,0.35)" strokeWidth="1" style={{ animation: 'arcRot 10s linear infinite', transformOrigin: '60px 60px' }} />
        <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(99,102,241,0.25)" strokeWidth="1.5" strokeDasharray="22 11" style={{ animation: 'arcRot 7s linear infinite reverse', transformOrigin: '60px 60px' }} />
        <circle cx="60" cy="60" r="32" fill="none" stroke="rgba(168,85,247,0.2)" strokeWidth="1" strokeDasharray="8 8" style={{ animation: 'arcRot 4s linear infinite', transformOrigin: '60px 60px' }} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
          <line key={i} x1="60" y1="60" x2={60 + 28 * Math.cos(a * Math.PI / 180)} y2={60 + 28 * Math.sin(a * Math.PI / 180)} stroke="rgba(0,212,255,0.15)" strokeWidth="0.8" />
        ))}
        <polygon points="60,32 83,46 83,74 60,88 37,74 37,46" fill="rgba(0,212,255,0.04)" stroke="rgba(0,212,255,0.3)" strokeWidth="1" />
        <circle cx="60" cy="60" r="18" fill="rgba(0,212,255,0.05)" stroke="rgba(0,212,255,0.45)" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="8" fill="#00d4ff" style={{ filter: 'drop-shadow(0 0 10px #00d4ff)', animation: 'arcPulse 2s ease-in-out infinite' }} />
      </svg>
    </div>
  );
}

function HoloCard({ children, color = '#00d4ff', style: extStyle = {}, onClick, noHover }) {
  const [hover, setHover] = useState(false);
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 });
  const ref = useRef(null);
  const onMove = useCallback(e => {
    const r = ref.current ? ref.current.getBoundingClientRect() : null; if (!r) return;
    setMouse({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  }, []);
  const tX = hover ? (mouse.y - 0.5) * 12 : 0, tY = hover ? (mouse.x - 0.5) * -12 : 0;
  return (
    <div ref={ref} onClick={onClick}
      onMouseEnter={() => !noHover && setHover(true)}
      onMouseLeave={() => { setHover(false); setMouse({ x: 0.5, y: 0.5 }); }}
      onMouseMove={onMove}
      style={{
        position: 'relative', borderRadius: 20, overflow: 'hidden',
        border: '1px solid ' + (hover ? color + '55' : 'rgba(255,255,255,0.07)'),
        background: hover
          ? 'radial-gradient(circle at ' + (mouse.x * 100) + '% ' + (mouse.y * 100) + '%, ' + color + '15 0%, rgba(8,12,20,0.92) 60%)'
          : 'rgba(8,12,20,0.75)',
        backdropFilter: 'blur(20px)',
        transform: hover ? 'perspective(700px) rotateX(' + tX + 'deg) rotateY(' + tY + 'deg) scale(1.02)' : 'scale(1)',
        transition: 'transform .35s ease, border-color .3s, background .3s, box-shadow .3s',
        boxShadow: hover
          ? '0 24px 70px rgba(0,0,0,0.5), 0 0 35px ' + color + '22, inset 0 1px 0 ' + color + '20'
          : '0 4px 24px rgba(0,0,0,0.3)',
        cursor: onClick ? 'pointer' : 'default', ...extStyle,
      }}>
      {hover && !noHover && (
        <>
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(circle at ' + (mouse.x * 100) + '% ' + (mouse.y * 100) + '%, ' + color + '0a 0%, transparent 65%)' }} />
          {['tl', 'tr', 'bl', 'br'].map(c => (
            <div key={c} style={{ position: 'absolute', width: 14, height: 14, top: c[0] === 't' ? 10 : 'auto', bottom: c[0] === 'b' ? 10 : 'auto', left: c[1] === 'l' ? 10 : 'auto', right: c[1] === 'r' ? 10 : 'auto', borderTop: c[0] === 't' ? '1.5px solid ' + color : 'none', borderBottom: c[0] === 'b' ? '1.5px solid ' + color : 'none', borderLeft: c[1] === 'l' ? '1.5px solid ' + color : 'none', borderRight: c[1] === 'r' ? '1.5px solid ' + color : 'none', opacity: 0.8 }} />
          ))}
        </>
      )}
      {children}
    </div>
  );
}

function PinnedScroll({ children, id }) {
  return (
    <div id={id} style={{ display: 'flex', flexDirection: 'column' }}>
      {children}
    </div>
  );
}

function Reveal({ children, delay = 0, dir = 'up', style: extStyle = {} }) {
  const ref = useRef(null);
  const visible = useInView(ref);
  const transforms = { up: 'translateY(40px)', down: 'translateY(-40px)', left: 'translateX(50px)', right: 'translateX(-50px)' };
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'none' : transforms[dir],
      transition: 'opacity .7s ease ' + delay + 's, transform .7s ease ' + delay + 's',
      ...extStyle,
    }}>
      {children}
    </div>
  );
}

const FEATURES = [
  { icon: '🔬', title: 'Smart Booking', desc: 'Real-time slot availability with instant AI-powered confirmations and intelligent waitlist management.', color: '#00d4ff' },
  { icon: '⚡', title: 'Intelligent Reminders', desc: '7-day, 24h, 1h automated multi-channel notifications via email, SMS and push alerts.', color: '#a855f7' },
  { icon: '💳', title: 'Razorpay Payments', desc: 'Card, UPI, Net Banking. Auto-invoices, instant refunds and split payment support.', color: '#10b981' },
  { icon: '📊', title: 'Health Analytics', desc: 'Interactive dashboards tracking your complete health journey with trend analysis and insights.', color: '#f59e0b' },
  { icon: '💬', title: 'Real-time Chat', desc: 'Secure encrypted messaging with voice notes, emoji reactions and read receipts.', color: '#ec4899' },
  { icon: '📹', title: 'Video Consultations', desc: 'HD virtual appointments from anywhere. Integrated with scheduling, notes and prescriptions.', color: '#06b6d4' },
  { icon: '🏆', title: 'Loyalty Rewards', desc: 'Earn points on every booking. Referral bonuses, coupon codes and tiered perks.', color: '#fbbf24' },
  { icon: '🔐', title: 'Bank-Grade Security', desc: 'OTP 2FA, end-to-end encryption, HIPAA-ready compliance and comprehensive audit logs.', color: '#34d399' },
];

const PORTALS = [
  { icon: '👤', title: 'Patient Portal', desc: 'Your personal healthcare command center. Book instantly, track health records, pay securely.', color: '#6366f1', badge: 'PATIENT HQ', features: ['Instant slot booking & waitlist', 'Smart reminders & notifications', 'Health records & document vault', 'Razorpay secure payments', 'Loyalty points & referral rewards'], cta: 'Open Patient Portal' },
  { icon: '👨‍⚕️', title: 'Provider Hub', desc: 'Run your entire practice from one intelligent dashboard built for modern healthcare professionals.', color: '#00d4ff', badge: 'PROVIDER HQ', features: ['Drag-and-drop slot management', 'Patient appointment tracking', 'Earnings, wallet & withdrawals', 'Video consultations built-in', 'Practice analytics & reports'], cta: 'Open Provider Hub' },
  { icon: '🛡️', title: 'Admin Center', desc: 'Full-platform oversight with enterprise-grade control, visibility and system configuration.', color: '#f59e0b', badge: 'COMMAND CENTER', features: ['Live platform dashboard', 'User & provider management', 'Full audit trail & logs', 'Revenue & growth analytics', 'System config & announcements'], cta: 'Access Admin Center' },
];

const WORKFLOW = [
  { step: '01', title: 'Create Account', desc: 'Sign up in 60 seconds with Google OAuth or email. No credit card required to get started.', icon: '🚀', color: '#6366f1' },
  { step: '02', title: 'Find Your Doctor', desc: 'Search by specialty, location or name. Filter by ratings, availability, fees and insurance.', icon: '🔍', color: '#00d4ff' },
  { step: '03', title: 'Book & Pay', desc: 'Select your preferred slot and pay securely via Razorpay. Get instant email confirmation.', icon: '📅', color: '#10b981' },
  { step: '04', title: 'Attend & Track', desc: 'Attend your appointment. Track records, prescriptions, follow-ups and health journey.', icon: '✅', color: '#f59e0b' },
];

const TESTIMONIALS = [
  { name: 'Dr. Priya Sharma', role: 'Cardiologist, Apollo Hospitals', avatar: '👩‍⚕️', rating: 5, text: 'The earnings dashboard and slot management save me over 3 hours every week. The analytics show me exactly when my peak hours are and help me plan better. Best platform I have used.' },
  { name: 'Rahul Mehta', role: 'Patient, Mumbai', avatar: '👨', rating: 5, text: 'Booked my first appointment in under 2 minutes. The Razorpay integration is flawless, and the automated reminders mean I have never missed an appointment since joining AppointMed.' },
  { name: 'Ananya Krishnan', role: 'Healthcare Administrator', avatar: '👩', rating: 5, text: 'Managing 50+ providers on one platform used to be chaotic. AppointMed gives me complete visibility. The audit logs alone saved us during our last compliance review.' },
];

const PLANS = [
  { name: 'Free', price: 0, color: '#6366f1', features: ['5 appointments/month', 'Email reminders only', 'Basic health profile', 'Payment history view'], cta: 'Start Free', highlight: false },
  { name: 'Pro', price: 299, color: '#00d4ff', features: ['Unlimited appointments', 'SMS + Push + Email alerts', 'AI provider matching', 'Document vault 10GB', 'HD video consultations', 'Priority 24/7 support'], cta: 'Go Pro', highlight: true },
  { name: 'Family', price: 599, color: '#10b981', features: ['Everything in Pro', 'Up to 5 family members', 'Shared health records', 'Family dashboard view', 'Emergency contact alerts'], cta: 'Family Plan', highlight: false },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const scrollY = useScrollY();
  const mouse = useMouse();
  const statsRef = useRef(null);
  const statsVisible = useInView(statsRef, 0.2);
  const s0 = useCounter(50000, 2500, statsVisible);
  const s1 = useCounter(2000, 2000, statsVisible);
  const s2 = useCounter(200000, 2800, statsVisible);
  const s3 = useCounter(49, 1800, statsVisible);
  const statVals = [s0, s1, s2, s3];
  const navOpaque = scrollY > 80;

  const STATS = [
    { label: 'Patients Served', suffix: '+', color: '#00d4ff', icon: '👥' },
    { label: 'Healthcare Providers', suffix: '+', color: '#6366f1', icon: '🏥' },
    { label: 'Appointments Booked', suffix: '+', color: '#10b981', icon: '📅' },
    { label: '4.9 / 5 Rating', suffix: '', color: '#f59e0b', icon: '⭐' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#040810', color: '#e2e8f0', overflowX: 'hidden', fontFamily: "'DM Sans', sans-serif" }}>

      {/* NAVBAR */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 999, height: 64,
        background: navOpaque ? 'rgba(4,8,16,0.97)' : 'transparent',
        borderBottom: navOpaque ? '1px solid rgba(0,212,255,0.12)' : 'none',
        backdropFilter: navOpaque ? 'blur(24px)' : 'none',
        transition: 'all .45s cubic-bezier(.4,0,.2,1)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 clamp(20px,4vw,56px)',
        boxShadow: navOpaque ? '0 2px 30px rgba(0,0,0,0.4)' : 'none',
      }}>
        <div onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <ArcReactor size={34} />
          <span style={{ fontWeight: 800, fontSize: 19, background: 'linear-gradient(135deg,#00d4ff,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.3px' }}>AppointMed</span>
        </div>
        <div style={{ display: 'flex', gap: 36, alignItems: 'center' }}>
          {[['Features', 'features'], ['Portals', 'portals'], ['Workflow', 'workflow'], ['Pricing', 'pricing']].map(([label, id]) => (
            <button key={id} onClick={() => document.getElementById(id) && document.getElementById(id).scrollIntoView({ behavior: 'smooth' })}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', fontSize: 14, fontWeight: 500, transition: 'color .2s', padding: '4px 0' }}
              onMouseEnter={e => { e.currentTarget.style.color = '#00d4ff'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
            >{label}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button onClick={toggleTheme} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '7px 10px', cursor: 'pointer', color: '#00d4ff', fontSize: 15 }}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button onClick={() => navigate('/login')}
            style={{ background: 'transparent', border: '1px solid rgba(0,212,255,0.35)', borderRadius: 10, padding: '8px 20px', cursor: 'pointer', color: '#00d4ff', fontWeight: 600, fontSize: 14, transition: 'all .2s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,212,255,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
            Sign In
          </button>
          <button onClick={() => navigate('/register')}
            style={{ background: 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 10, padding: '9px 22px', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: 14, boxShadow: '0 4px 22px rgba(0,212,255,0.4)', transition: 'all .25s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,212,255,0.55)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 22px rgba(0,212,255,0.4)'; }}>
            Get Started →
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', overflow: 'hidden', padding: '100px 40px 80px',
        background: 'radial-gradient(ellipse 80% 60% at 20% 40%, rgba(0,212,255,0.07) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 20%, rgba(99,102,241,0.08) 0%, transparent 55%)',
      }}>
        <ParticleField />
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: 'linear-gradient(rgba(0,212,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,1) 1px,transparent 1px)', backgroundSize: '80px 80px', opacity: .018 }} />
        <div style={{ position: 'absolute', width: 800, height: 800, top: '50%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none' }}>
          {[[0, 22, 0.1], [60, 15, 0.07], [160, 10, 0.05]].map(([inset, dur, op], i) => (
            <div key={i} style={{ position: 'absolute', inset, border: i === 1 ? '1px dashed rgba(0,212,255,0.4)' : '1px solid rgba(0,212,255,0.3)', borderRadius: '50%', animation: 'arcRot ' + dur + 's linear ' + (i % 2 === 1 ? 'reverse' : '') + ' infinite', opacity: op }} />
          ))}
        </div>
        <div style={{ position: 'fixed', width: 600, height: 600, borderRadius: '50%', pointerEvents: 'none', zIndex: 0, background: 'radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 70%)', left: mouse.x * window.innerWidth - 300, top: mouse.y * window.innerHeight - 300, transition: 'left .12s linear, top .12s linear' }} />
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,rgba(0,212,255,0.4),transparent)', animation: 'scanDown 5s ease-in-out infinite', boxShadow: '0 0 20px rgba(0,212,255,0.25)' }} />
        </div>

        <div style={{ position: 'relative', zIndex: 2, maxWidth: 800, textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.22)', borderRadius: 30, padding: '7px 20px', marginBottom: 32, backdropFilter: 'blur(10px)', animation: 'fadeSlideDown .6s ease both' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', display: 'block', boxShadow: '0 0 8px rgba(16,185,129,0.9)', animation: 'arcPulse 1.5s ease infinite' }} />
            <span style={{ fontSize: 11, color: '#00d4ff', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>All Systems Online · Razorpay + Google OAuth Active</span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.8rem,6vw,5rem)', lineHeight: 1.06, margin: '0 0 24px', fontFamily: "'DM Serif Display', serif", fontWeight: 400, animation: 'fadeSlideUp .8s ease .1s both', letterSpacing: '-1px' }}>
            <span style={{ color: 'rgba(255,255,255,0.92)' }}>The Future of </span>
            <span style={{ background: 'linear-gradient(135deg,#00d4ff 0%,#6366f1 50%,#a855f7 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundSize: '200% 200%', animation: 'gradientFlow 4s ease infinite', filter: 'drop-shadow(0 0 30px rgba(0,212,255,0.35))' }}>Healthcare</span>
            <br /><span style={{ color: 'rgba(255,255,255,0.92)' }}>Intelligence</span>
          </h1>

          <p style={{ fontSize: 'clamp(15px,2vw,19px)', color: 'rgba(255,255,255,0.48)', maxWidth: 540, margin: '0 auto 40px', lineHeight: 1.85, animation: 'fadeSlideUp .8s ease .2s both' }}>
            AI-powered booking. Real-time consultations. Razorpay payments. Built for patients, providers, and admins — a next-generation healthcare operating system.
          </p>

          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', animation: 'fadeSlideUp .8s ease .3s both' }}>
            <button onClick={() => navigate('/register')}
              style={{ background: 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 13, padding: '16px 36px', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: 16, boxShadow: '0 6px 32px rgba(0,212,255,0.4)', transition: 'all .3s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'; e.currentTarget.style.boxShadow = '0 14px 48px rgba(0,212,255,0.6)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 6px 32px rgba(0,212,255,0.4)'; }}>
              ⚡ Initialize System Free
            </button>
            <button onClick={() => navigate('/login')}
              style={{ background: 'rgba(255,255,255,0.04)', border: '1.5px solid rgba(255,255,255,0.15)', borderRadius: 13, padding: '15px 36px', cursor: 'pointer', color: 'rgba(255,255,255,0.8)', fontWeight: 600, fontSize: 16, backdropFilter: 'blur(8px)', transition: 'all .25s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#00d4ff'; e.currentTarget.style.color = '#00d4ff'; e.currentTarget.style.background = 'rgba(0,212,255,0.06)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'rgba(255,255,255,0.8)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}>
              Access Portal
            </button>
          </div>

          <div style={{ display: 'flex', gap: 28, marginTop: 48, flexWrap: 'wrap', justifyContent: 'center', animation: 'fadeSlideUp .8s ease .4s both' }}>
            {[['🔐', 'HIPAA Ready'], ['⚡', 'Real-time Sync'], ['💳', 'Razorpay'], ['🤖', 'AI-Powered'], ['📱', 'Mobile First']].map(([icon, label]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'rgba(255,255,255,0.28)', fontSize: 12, fontWeight: 600, letterSpacing: '.4px' }}>
                <span style={{ fontSize: 13 }}>{icon}</span> {label}
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 36, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: scrollY > 50 ? 0 : 0.5, transition: 'opacity .4s', pointerEvents: 'none' }}>
          <span style={{ fontSize: 10, letterSpacing: 3, textTransform: 'uppercase', color: 'rgba(0,212,255,0.6)', fontWeight: 600 }}>Scroll</span>
          <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, rgba(0,212,255,0.6), transparent)', animation: 'scrollPulse 2s ease-in-out infinite' }} />
        </div>
      </section>

      {/* HEALTH METRICS */}
      <section style={{ padding: '40px clamp(20px,4vw,56px) 0', overflow: 'hidden' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
          {[
            { color: '#ec4899', label: 'Heart Rate', sub: '72 bpm', value: 72, icon: '❤️' },
            { color: '#00d4ff', label: 'Blood Oxygen', sub: '98%', value: 98, icon: '🫁' },
            { color: '#10b981', label: 'Health Score', sub: '94/100', value: 94, icon: '🏆' },
            { color: '#a855f7', label: 'Appointments', sub: 'All clear', value: 88, icon: '📅' },
            { color: '#f59e0b', label: 'Loyalty Points', sub: '2,840 pts', value: 71, icon: '⭐' },
          ].map((m, i) => (
            <Reveal key={m.label} delay={i * 0.06}>
              <HoloCard color={m.color} noHover style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <span style={{ fontSize: 22, filter: 'drop-shadow(0 0 6px ' + m.color + ')' }}>{m.icon}</span>
                  <div>
                    <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}>{m.label}</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: m.color, fontFamily: 'monospace' }}>{m.sub}</div>
                  </div>
                </div>
                <div style={{ height: 4, borderRadius: 4, background: m.color + '18', overflow: 'hidden' }}>
                  <div style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg, ' + m.color + ', ' + m.color + '99)', width: m.value + '%', boxShadow: '0 0 8px ' + m.color + '60', animation: 'barFill 1.5s cubic-bezier(0.4,0,0.2,1) forwards' }} />
                </div>
              </HoloCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* STATS */}
      <section ref={statsRef} style={{ padding: 'clamp(60px,8vh,100px) clamp(20px,4vw,56px)', background: 'linear-gradient(180deg, rgba(4,8,16,1), rgba(0,212,255,0.025) 50%, rgba(4,8,16,1))' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, textAlign: 'center' }}>
          {STATS.map(({ label, suffix, color, icon }, i) => (
            <Reveal key={label} delay={i * 0.1}>
              <div style={{ padding: '30px 20px', background: color + '06', border: '1px solid ' + color + '18', borderRadius: 18, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, ' + color + ', transparent)' }} />
                <div style={{ fontSize: 34, marginBottom: 10, filter: 'drop-shadow(0 0 8px ' + color + '70)' }}>{icon}</div>
                <div style={{ fontSize: 'clamp(1.8rem,3vw,2.6rem)', fontWeight: 800, color, fontFamily: 'monospace', textShadow: '0 0 20px ' + color + '40', letterSpacing: '-1px' }}>
                  {statVals[i].toLocaleString()}{suffix}
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 8, fontWeight: 500 }}>{label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* PORTALS - PINNED HORIZONTAL */}
      <PinnedScroll id="portals" panelCount={3}>
        {PORTALS.map((portal, i) => (
          <div key={portal.title} style={{
            width: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 'clamp(60px,8vh,100px) clamp(20px,5vw,80px)',
            background: i === 0
              ? 'radial-gradient(ellipse 70% 60% at 30% 50%, rgba(99,102,241,0.1) 0%, transparent 60%)'
              : i === 1
                ? 'radial-gradient(ellipse 70% 60% at 70% 50%, rgba(0,212,255,0.09) 0%, transparent 60%)'
                : 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(245,158,11,0.08) 0%, transparent 60%)',
          }}>
            <div style={{ maxWidth: 960, width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
              <div>
                {i === 0 && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 24, padding: '5px 16px', marginBottom: 20, fontSize: 11, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2 }}>
                    ◆ Three Command Portals
                  </div>
                )}
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: portal.color + '12', border: '1px solid ' + portal.color + '28', borderRadius: 20, padding: '4px 14px', marginBottom: 20, fontSize: 10, color: portal.color, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1.5 }}>
                  {portal.badge}
                </div>
                <div style={{ fontSize: 64, marginBottom: 20, filter: 'drop-shadow(0 0 20px ' + portal.color + '80)' }}>{portal.icon}</div>
                <h2 style={{ fontSize: 'clamp(2rem,3.5vw,3rem)', fontFamily: "'DM Serif Display', serif", fontWeight: 400, color: '#fff', marginBottom: 16, letterSpacing: '-0.5px' }}>{portal.title}</h2>
                <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.5)', lineHeight: 1.8, marginBottom: 32 }}>{portal.desc}</p>
                <button onClick={() => navigate('/register')}
                  style={{ background: 'linear-gradient(135deg, ' + portal.color + ', ' + portal.color + '99)', border: 'none', borderRadius: 12, padding: '14px 30px', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: 15, boxShadow: '0 6px 28px ' + portal.color + '35', transition: 'all .3s' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 40px ' + portal.color + '55'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 6px 28px ' + portal.color + '35'; }}>
                  {portal.cta} →
                </button>
              </div>
              <HoloCard color={portal.color} style={{ padding: '36px 32px' }}>
                <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid ' + portal.color + '20' }}>
                  <div style={{ fontSize: 11, color: portal.color + 'aa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5 }}>Key Features</div>
                </div>
                {portal.features.map((f, j) => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: j < portal.features.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: portal.color + '15', border: '1px solid ' + portal.color + '25', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ color: portal.color, fontSize: 10, fontWeight: 900 }}>✓</span>
                    </div>
                    <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', fontWeight: 500 }}>{f}</span>
                  </div>
                ))}
              </HoloCard>
            </div>
          </div>
        ))}
      </PinnedScroll>

      {/* WORKFLOW */}
      <section id="workflow" style={{ padding: 'clamp(80px,10vh,120px) clamp(20px,4vw,56px)', background: 'rgba(4,8,16,1)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 72 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 24, padding: '5px 18px', marginBottom: 18, fontSize: 11, color: '#10b981', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2 }}>◆ How It Works</div>
              <h2 style={{ fontSize: 'clamp(2rem,4vw,3rem)', fontFamily: "'DM Serif Display', serif", fontWeight: 400, color: '#fff', letterSpacing: '-0.5px', margin: 0 }}>From Zero to Booked in Minutes</h2>
            </div>
          </Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 22 }}>
            {WORKFLOW.map((step, i) => (
              <Reveal key={step.step} delay={i * 0.12}>
                <HoloCard color={step.color} style={{ padding: '32px 24px', textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: step.color + '15', border: '2px solid ' + step.color + '40', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 26, filter: 'drop-shadow(0 0 10px ' + step.color + '50)' }}>
                    {step.icon}
                  </div>
                  <div style={{ fontSize: 11, color: step.color, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>Step {step.step}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 12 }}>{step.title}</h3>
                  <p style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.45)', lineHeight: 1.75, margin: 0 }}>{step.desc}</p>
                </HoloCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES - PINNED HORIZONTAL */}
      <PinnedScroll id="features" panelCount={4}>
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(80px,10vh,120px) clamp(20px,5vw,80px) 40px', background: 'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(99,102,241,0.07) 0%, transparent 60%)' }}>
          <div style={{ textAlign: 'center', maxWidth: 700 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(0,212,255,0.07)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 24, padding: '5px 18px', marginBottom: 24, fontSize: 11, color: '#00d4ff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2 }}>◆ Mission-Critical Features</div>
            <h2 style={{ fontSize: 'clamp(2.2rem,5vw,4rem)', fontFamily: "'DM Serif Display', serif", fontWeight: 400, letterSpacing: '-1px', color: '#fff', marginBottom: 20 }}>Every Tool<br /><span style={{ background: 'linear-gradient(135deg,#00d4ff,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>You Need</span></h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.45)', lineHeight: 1.8, marginBottom: 40 }}>8 battle-tested features engineered for peak healthcare performance</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              {FEATURES.map(f => (
                <div key={f.title} style={{ background: f.color + '12', border: '1px solid ' + f.color + '25', borderRadius: 20, padding: '5px 14px', fontSize: 12, color: f.color, fontWeight: 600 }}>{f.icon} {f.title}</div>
              ))}
            </div>
          </div>
        </div>
        {[0, 2, 4, 6].map(startIdx => (
          <div key={startIdx} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(20px,4vh,40px) clamp(20px,5vw,80px)' }}>
            <div style={{ maxWidth: 920, width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {FEATURES.slice(startIdx, startIdx + 2).map(f => (
                <HoloCard key={f.title} color={f.color} style={{ padding: '36px 32px' }}>
                  <div style={{ width: 60, height: 60, borderRadius: 16, background: f.color + '14', border: '1px solid ' + f.color + '28', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, marginBottom: 20 }}>{f.icon}</div>
                  <h3 style={{ fontSize: 22, fontWeight: 700, color: f.color, marginBottom: 14 }}>{f.title}</h3>
                  <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.5)', lineHeight: 1.8, margin: '0 0 24px' }}>{f.desc}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: f.color, fontSize: 13, fontWeight: 700 }}>
                    <span style={{ width: 20, height: 1.5, background: f.color, borderRadius: 2, display: 'block' }} />Explore feature
                  </div>
                </HoloCard>
              ))}
            </div>
          </div>
        ))}
      </PinnedScroll>

      {/* TESTIMONIALS */}
      <section style={{ padding: 'clamp(80px,10vh,120px) clamp(20px,4vw,56px)', background: 'rgba(4,8,16,1)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 72 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(236,72,153,0.08)', border: '1px solid rgba(236,72,153,0.2)', borderRadius: 24, padding: '5px 18px', marginBottom: 18, fontSize: 11, color: '#ec4899', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2 }}>◆ Pilot Reports</div>
              <h2 style={{ fontSize: 'clamp(2rem,4vw,3rem)', fontFamily: "'DM Serif Display', serif", fontWeight: 400, color: '#fff', letterSpacing: '-0.5px', margin: 0 }}>Real Users, Real Results</h2>
            </div>
          </Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 22 }}>
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.12}>
                <HoloCard color="#ec4899" style={{ padding: '34px 28px', height: '100%' }}>
                  <div style={{ display: 'flex', gap: 3, marginBottom: 18 }}>
                    {[...Array(t.rating)].map((_, j) => <span key={j} style={{ color: '#f59e0b', fontSize: 16, filter: 'drop-shadow(0 0 4px rgba(245,158,11,0.5))' }}>★</span>)}
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 15, lineHeight: 1.85, marginBottom: 28, fontStyle: 'italic' }}>"{t.text}"</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingTop: 20, borderTop: '1px solid rgba(236,72,153,0.1)' }}>
                    <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg,rgba(236,72,153,0.2),rgba(99,102,241,0.2))', border: '1.5px solid rgba(236,72,153,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{t.avatar}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: 'rgba(255,255,255,0.9)' }}>{t.name}</div>
                      <div style={{ fontSize: 12, color: '#ec4899', fontWeight: 600, marginTop: 2 }}>{t.role}</div>
                    </div>
                  </div>
                </HoloCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" style={{ padding: 'clamp(80px,10vh,120px) clamp(20px,4vw,56px)', background: 'linear-gradient(180deg, rgba(4,8,16,1), rgba(0,4,14,1))' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 72 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 24, padding: '5px 18px', marginBottom: 18, fontSize: 11, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2 }}>◆ Pricing</div>
              <h2 style={{ fontSize: 'clamp(2rem,4vw,3rem)', fontFamily: "'DM Serif Display', serif", fontWeight: 400, color: '#fff', letterSpacing: '-0.5px', margin: '0 0 14px' }}>Choose Your Plan</h2>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 17, margin: 0 }}>Start free. Upgrade when you need more firepower.</p>
            </div>
          </Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 22, alignItems: 'start' }}>
            {PLANS.map((plan, i) => (
              <Reveal key={plan.name} delay={i * 0.1}>
                <div style={{
                  position: 'relative', borderRadius: 22, overflow: 'hidden',
                  background: plan.highlight ? 'linear-gradient(145deg,rgba(0,212,255,0.07),rgba(99,102,241,0.06))' : 'rgba(255,255,255,0.025)',
                  border: plan.highlight ? '1.5px solid rgba(0,212,255,0.45)' : '1px solid rgba(255,255,255,0.07)',
                  padding: '40px 30px',
                  boxShadow: plan.highlight ? '0 0 70px rgba(0,212,255,0.1), 0 24px 60px rgba(0,0,0,0.4)' : 'none',
                  transform: plan.highlight ? 'scale(1.04)' : 'scale(1)',
                }}>
                  {plan.highlight && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#00d4ff,#6366f1,transparent)' }} />}
                  {plan.highlight && <div style={{ position: 'absolute', top: 20, right: 20, background: 'linear-gradient(135deg,#00d4ff,#6366f1)', borderRadius: 20, padding: '3px 14px', fontSize: 10, fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: 1 }}>Most Popular</div>}
                  <div style={{ fontSize: 11, color: plan.color, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 14 }}>{plan.name}</div>
                  <div style={{ marginBottom: 28 }}>
                    <span style={{ fontSize: '3rem', fontWeight: 800, color: plan.highlight ? '#00d4ff' : '#fff', fontFamily: 'monospace', letterSpacing: '-2px' }}>{plan.price === 0 ? 'FREE' : '₹' + plan.price}</span>
                    {plan.price > 0 && <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 15 }}> / month</span>}
                  </div>
                  <ul style={{ listStyle: 'none', margin: '0 0 32px', display: 'flex', flexDirection: 'column', gap: 13, padding: 0 }}>
                    {plan.features.map(f => (
                      <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'rgba(255,255,255,0.55)' }}>
                        <span style={{ color: plan.highlight ? '#00d4ff' : plan.color, fontWeight: 800, fontSize: 13 }}>✓</span> {f}
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => navigate('/register')}
                    style={{ width: '100%', padding: '14px', background: plan.highlight ? 'linear-gradient(135deg,#00d4ff,#6366f1)' : 'transparent', border: plan.highlight ? 'none' : '1.5px solid ' + plan.color + '40', borderRadius: 12, cursor: 'pointer', color: plan.highlight ? '#fff' : plan.color, fontWeight: 700, fontSize: 14, boxShadow: plan.highlight ? '0 6px 24px rgba(0,212,255,0.35)' : 'none', transition: 'all .25s' }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; if (!plan.highlight) e.currentTarget.style.background = plan.color + '12'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ''; if (!plan.highlight) e.currentTarget.style.background = 'transparent'; }}>
                    {plan.cta}
                  </button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: 'clamp(100px,12vh,150px) clamp(20px,4vw,56px)', textAlign: 'center', background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0,212,255,0.1) 0%, rgba(4,8,16,1) 65%)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,212,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,1) 1px,transparent 1px)', backgroundSize: '80px 80px', opacity: .015, pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 660, margin: '0 auto' }}>
          <Reveal>
            <ArcReactor size={110} extStyle={{ margin: '0 auto 36px' }} />
            <h2 style={{ fontSize: 'clamp(2.2rem,5vw,4rem)', color: '#fff', marginBottom: 20, fontFamily: "'DM Serif Display', serif", fontWeight: 400, textShadow: '0 0 50px rgba(0,212,255,0.25)', lineHeight: 1.12, letterSpacing: '-1px' }}>
              Ready to Power Up<br /><span style={{ background: 'linear-gradient(135deg,#00d4ff,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Your Healthcare?</span>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 18, marginBottom: 48, lineHeight: 1.8 }}>
              Join 50,000+ users who trust AppointMed. Free to start — no credit card required.
            </p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => navigate('/register')}
                style={{ background: 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 14, padding: '18px 52px', color: '#fff', fontWeight: 700, fontSize: 18, cursor: 'pointer', boxShadow: '0 8px 40px rgba(0,212,255,0.45)', transition: 'all .3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'; e.currentTarget.style.boxShadow = '0 18px 60px rgba(0,212,255,0.6)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 40px rgba(0,212,255,0.45)'; }}>
                ⚡ Launch AppointMed Free
              </button>
              <button onClick={() => navigate('/login')}
                style={{ background: 'rgba(255,255,255,0.04)', border: '1.5px solid rgba(255,255,255,0.15)', borderRadius: 14, padding: '17px 36px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontWeight: 600, fontSize: 18, transition: 'all .25s', backdropFilter: 'blur(8px)' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.color = '#6366f1'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}>
                Sign In
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: 'rgba(2,4,10,0.98)', borderTop: '1px solid rgba(0,212,255,0.1)', padding: '36px clamp(20px,4vw,56px)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ArcReactor size={30} />
            <span style={{ fontWeight: 800, fontSize: 16, background: 'linear-gradient(135deg,#00d4ff,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AppointMed</span>
            <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 13 }}>· Next-Gen Healthcare Intelligence</span>
          </div>
          <div style={{ display: 'flex', gap: 28 }}>
            {['Privacy', 'Terms', 'Contact', 'Support'].map(l => (
              <button key={l} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.25)', fontSize: 13, fontWeight: 500, transition: 'color .2s' }}
                onMouseEnter={e => { e.currentTarget.style.color = '#00d4ff'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.25)'; }}>{l}</button>
            ))}
          </div>
          <div style={{ color: 'rgba(255,255,255,0.18)', fontSize: 12 }}>© 2026 AppointMed · HIPAA Compliant · Built with Razorpay</div>
        </div>
      </footer>

      <style>{`
        @keyframes arcRot    { to { transform: rotate(360deg); } }
        @keyframes arcPulse  { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.2)} }
        @keyframes scanDown  { 0%{top:-2px;opacity:0} 15%{opacity:1} 85%{opacity:0.8} 100%{top:100%;opacity:0} }
        @keyframes gradientFlow { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes fadeSlideUp   { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:none} }
        @keyframes fadeSlideDown { from{opacity:0;transform:translateY(-18px)} to{opacity:1;transform:none} }
        @keyframes barFill   { from{width:0} }
        @keyframes scrollPulse { 0%,100%{opacity:.5} 50%{opacity:.9} }
      `}</style>
    </div>
  );
};

export default LandingPage;  