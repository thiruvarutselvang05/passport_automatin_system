import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import AvatarInitials from '../components/common/AvatarInitials';
import NotificationDrawer from '../components/common/NotificationDrawer';
import GlobalBackground from '../components/common/GlobalBackground';

const GROUPS = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard',      icon: '🏠', label: 'Dashboard',     end: true },
      { to: '/dashboard/find', icon: '🔍', label: 'Find Providers' },
      { to: '/dashboard/slots', icon: '📅', label: 'Available Slots' },
      { to: '/dashboard/chat', icon: '💬', label: 'Messages' },
    ],
  },
  {
    label: 'Appointments',
    items: [
      { to: '/dashboard/appointments', icon: '📅', label: 'My Appointments' },
      { to: '/dashboard/loyalty',      icon: '⭐', label: 'Loyalty Points' },
      { to: '/dashboard/referral',     icon: '🎁', label: 'Refer & Earn' },
    ],
  },
  {
    label: 'Records',
    items: [
      { to: '/dashboard/payments',              icon: '💳', label: 'Payments' },
      { to: '/dashboard/profile/prescriptions', icon: '💊', label: 'Prescriptions' },
      { to: '/dashboard/profile/documents',     icon: '🗂️', label: 'Documents' },
    ]
  },
  {
    label: 'Account',
    items: [
      { to: '/dashboard/profile',  icon: '👤', label: 'Profile'  },
      { to: '/dashboard/settings', icon: '⚙️', label: 'Settings' },
    ],
  },
];

function SidebarParticles() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = canvas.width = 270;
    let H = canvas.height = window.innerHeight;
    const particles = Array.from({ length: 25 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 0.8 + 0.2,
      vx: (Math.random() - 0.5) * 0.15, vy: (Math.random() - 0.5) * 0.15,
      alpha: Math.random() * 0.35 + 0.05,
      color: Math.random() > 0.5 ? '#00d4ff' : '#6366f1',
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
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', width: '100%', height: '100%' }}
    />
  );
}

function ArcReactorMini({ size = 28, pulse = true }) {
  return (
    <div style={{ width: size, height: size, flexShrink: 0 }}>
      <svg viewBox="0 0 60 60" width={size} height={size}>
        <circle cx="30" cy="30" r="27" fill="none" stroke="rgba(0,212,255,0.4)" strokeWidth="1"
          strokeDasharray="170" strokeDashoffset="0"
          style={{ animation: 'sbArcRot 6s linear infinite', transformOrigin: '30px 30px' }} />
        <circle cx="30" cy="30" r="20" fill="none" stroke="rgba(99,102,241,0.3)" strokeWidth="1"
          strokeDasharray="10 5"
          style={{ animation: 'sbArcRot 4s linear infinite reverse', transformOrigin: '30px 30px' }} />
        <polygon points="30,16 43,23 43,37 30,44 17,37 17,23"
          fill="rgba(0,212,255,0.06)" stroke="rgba(0,212,255,0.35)" strokeWidth="0.8" />
        <circle cx="30" cy="30" r="9" fill="rgba(0,212,255,0.1)" stroke="rgba(0,212,255,0.5)" strokeWidth="1" />
        <circle cx="30" cy="30" r="4" fill="#00d4ff"
          style={{ filter: 'drop-shadow(0 0 5px #00d4ff)', animation: pulse ? 'sbArcPulse 2s ease-in-out infinite' : 'none' }} />
      </svg>
    </div>
  );
}

const UserLayout = () => {
  const { user, logout }         = useAuth();
  const { theme, toggleTheme }   = useTheme();
  const { unreadCount }          = useNotifications();
  const navigate                 = useNavigate();
  const location                 = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen,   setNotifOpen]   = useState(false);

  const handleNav = (to) => { navigate(to); setSidebarOpen(false); };
  const handleGo  = (to) => {
    setProfileOpen(false);
    if (to === '__logout__') { logout(); navigate('/login'); }
    else navigate(to);
  };

  const isActive = (to, end) => end ? location.pathname === to : location.pathname.startsWith(to);

  return (
    <div style={{ minHeight: '100vh', background: 'transparent', position: 'relative' }}>
      <GlobalBackground />

      {/* ══ NAVBAR ══ */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 60, zIndex: 100,
        background: 'rgba(4,8,16,0.92)',
        borderBottom: '1px solid rgba(0,212,255,0.12)',
        backdropFilter: 'blur(20px)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 18px',
        boxShadow: '0 1px 0 rgba(0,212,255,0.08), 0 4px 20px rgba(0,0,0,0.3)',
      }}>
        {/* Left: hamburger + logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Hamburger */}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            style={{
              width: 44, height: 44, borderRadius: 12, flexShrink: 0,
              background: sidebarOpen ? 'rgba(0,212,255,0.12)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${sidebarOpen ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.1)'}`,
              cursor: 'pointer', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 5, padding: 0,
              transition: 'all 0.25s',
              boxShadow: sidebarOpen ? '0 0 14px rgba(0,212,255,0.3)' : 'none',
            }}
          >
            {[0,1,2].map(i => (
              <span key={i} style={{
                width: 18, height: 2, borderRadius: 2,
                background: sidebarOpen ? '#00d4ff' : 'rgba(255,255,255,0.6)',
                display: 'block', transition: 'all 0.3s',
                transform: sidebarOpen
                  ? i===0 ? 'rotate(45deg) translate(4px,4px)'
                  : i===1 ? 'scaleX(0)' : 'rotate(-45deg) translate(4px,-4px)'
                  : 'none',
                opacity: sidebarOpen && i===1 ? 0 : 1,
              }} />
            ))}
          </button>

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
            <ArcReactorMini size={24} pulse={false} />
            <span style={{
              fontWeight: 800, fontSize: 17,
              background: 'linear-gradient(135deg,#00d4ff,#6366f1)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>AppointMed</span>
          </div>
        </div>

        {/* Right: actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 5,
            background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)',
            borderRadius: 20, padding: '3px 10px',
            fontSize: 10, color: '#10b981', fontWeight: 700, letterSpacing: '.5px',
            marginRight: 2,
          }}>
            <span style={{
              width: 5, height: 5, borderRadius: '50%',
              background: '#10b981', boxShadow: '0 0 6px rgba(16,185,129,0.8)',
              display: 'inline-block', animation: 'navPls 2s ease infinite',
            }} />
            ONLINE
          </div>

          <button onClick={toggleTheme} style={{
            width: 34, height: 34, borderRadius: 8,
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            cursor: 'pointer', fontSize: 15,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <button onClick={() => setNotifOpen(true)} style={{
            width: 34, height: 34, borderRadius: 8,
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            cursor: 'pointer', fontSize: 17,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative',
          }}>
            🔔
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: -3, right: -3,
                background: '#ef4444', color: '#fff', borderRadius: '50%',
                minWidth: 15, height: 15, fontSize: 9, fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 6px rgba(239,68,68,0.6)',
              }}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          <button onClick={() => setProfileOpen(true)} style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '4px 10px', borderRadius: 9,
            background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)',
            cursor: 'pointer', transition: 'all 0.2s',
          }}>
            <div style={{ position: 'relative' }}>
              <AvatarInitials
                name={user?.firstName ? `${user.firstName} ${user.lastName||''}` : user?.email}
                photo={user?.photo} size={26}
              />
              <span style={{
                position: 'absolute', bottom: 0, right: 0,
                width: 6, height: 6, borderRadius: '50%',
                background: '#10b981', border: '1.5px solid rgba(4,8,16,0.92)',
              }} />
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.75)', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.firstName || user?.email?.split('@')[0]}
            </span>
          </button>
        </div>
      </nav>

      {/* ══ SIDEBAR OVERLAY ══ */}
      <div
        onClick={() => setSidebarOpen(false)}
        style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(3px)',
          opacity: sidebarOpen ? 1 : 0,
          pointerEvents: sidebarOpen ? 'auto' : 'none',
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* ══ SIDEBAR PANEL ══ */}
      <aside style={{
        position: 'fixed', top: 0, left: 0, bottom: 0, width: 280, zIndex: 201,
        background: 'linear-gradient(180deg, rgba(2,5,14,0.99) 0%, rgba(4,8,20,0.99) 100%)',
        borderRight: '1px solid rgba(0,212,255,0.15)',
        boxShadow: sidebarOpen ? '4px 0 50px rgba(0,212,255,0.1), 4px 0 20px rgba(0,0,0,0.5)' : 'none',
        transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.32s cubic-bezier(0.4,0,0.2,1)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        <SidebarParticles />
        {/* Top beam */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          background: 'linear-gradient(90deg, transparent, #00d4ff, #6366f1, transparent)',
        }} />
        {/* HUD grid pattern */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'linear-gradient(rgba(0,212,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,1) 1px,transparent 1px)',
          backgroundSize: '30px 30px', opacity: .012,
        }} />

        {/* Header */}
        <div style={{
          position: 'relative', zIndex: 1,
          padding: '14px 16px',
          borderBottom: '1px solid rgba(0,212,255,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginTop: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <ArcReactorMini size={30} />
            <div>
              <div style={{
                fontWeight: 800, fontSize: 15,
                background: 'linear-gradient(135deg,#00d4ff,#6366f1)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>AppointMed</div>
              <div style={{ fontSize: 9, color: 'rgba(0,212,255,0.55)', fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase' }}>Patient HQ</div>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} style={{
            width: 26, height: 26, borderRadius: '50%',
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.12)'; e.currentTarget.style.color = '#ef4444'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}
          >✕</button>
        </div>

        {/* User card */}
        <div style={{
          position: 'relative', zIndex: 1,
          margin: '10px 12px',
          padding: '10px 12px',
          background: 'linear-gradient(135deg,rgba(99,102,241,0.07),rgba(0,212,255,0.05))',
          border: '1px solid rgba(0,212,255,0.12)',
          borderRadius: 11,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <AvatarInitials
              name={user?.firstName ? `${user.firstName} ${user.lastName||''}` : user?.email}
              photo={user?.photo} size={34}
            />
            <span style={{
              position: 'absolute', bottom: 1, right: 1,
              width: 7, height: 7, borderRadius: '50%',
              background: '#10b981', border: '1.5px solid rgba(2,5,14,0.99)',
              boxShadow: '0 0 4px rgba(16,185,129,0.8)',
            }} />
          </div>
          <div style={{ overflow: 'hidden', flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 12, color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.firstName} {user?.lastName}
            </div>
            <div style={{ fontSize: 10, color: 'rgba(0,212,255,0.65)', fontWeight: 600 }}>
              ⭐ {user?.loyaltyPoints ?? 0} pts
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{
          flex: 1, overflowY: 'auto', padding: '4px 10px 12px',
          position: 'relative', zIndex: 1,
          scrollbarWidth: 'none',
        }}>
          {GROUPS.map((group, gi) => (
            <div key={group.label}>
              <div style={{
                fontSize: 9, fontWeight: 800, letterSpacing: 1.8,
                textTransform: 'uppercase', color: 'rgba(0,212,255,0.5)',
                padding: '12px 12px 4px',
                borderTop: gi > 0 ? '1px solid rgba(0,212,255,0.1)' : 'none',
                marginTop: gi > 0 ? 4 : 0,
              }}>
                {group.label}
              </div>
              {group.items.map(({ to, icon, label, end }) => {
                const active = isActive(to, end);
                return (
                  <button
                    key={to}
                    onClick={() => handleNav(to)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                      padding: '10px 12px', borderRadius: 9,
                      background: active ? 'linear-gradient(135deg,rgba(0,212,255,0.14),rgba(99,102,241,0.1))' : 'transparent',
                      border: active ? '1px solid rgba(0,212,255,0.32)' : '1px solid transparent',
                      cursor: 'pointer',
                      color: active ? '#00d4ff' : 'rgba(255,255,255,0.5)',
                      fontWeight: active ? 700 : 500, fontSize: 13,
                      transition: 'all 0.2s', textAlign: 'left', marginBottom: 2,
                      boxShadow: active ? 'inset 3px 0 0 #00d4ff' : 'none',
                    }}
                    onMouseEnter={e => {
                      if (!active) {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                        e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (!active) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = 'rgba(255,255,255,0.5)';
                      }
                    }}
                  >
                    <span style={{
                      fontSize: 15, width: 22, textAlign: 'center', flexShrink: 0,
                      filter: active ? 'drop-shadow(0 0 4px rgba(0,212,255,0.7))' : 'none',
                    }}>{icon}</span>
                    <span style={{ flex: 1 }}>{label}</span>
                    {active && (
                      <span style={{
                        width: 4, height: 4, borderRadius: '50%',
                        background: '#00d4ff', boxShadow: '0 0 5px #00d4ff', flexShrink: 0,
                      }} />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer sign out */}
        <div style={{
          position: 'relative', zIndex: 1,
          padding: '10px 12px',
          borderTop: '1px solid rgba(0,212,255,0.07)',
        }}>
          <button
            onClick={() => { setSidebarOpen(false); logout(); navigate('/login'); }}
            style={{
              width: '100%', padding: '9px 12px',
              background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.18)',
              borderRadius: 9, cursor: 'pointer',
              color: '#ef4444', fontWeight: 700, fontSize: 12,
              transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 7,
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.05)'}
          >
            🚪 <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ══ MAIN CONTENT ══ */}
      <main style={{ paddingTop: 60, minHeight: '100vh', position: 'relative', zIndex: 1 }}>
        <Outlet />
      </main>

      {/* Drawers & Modals */}
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />

      {profileOpen && (
        <>
          <div onClick={() => setProfileOpen(false)} style={{
            position: 'fixed', inset: 0, zIndex: 500,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
          }} />
          <div style={{
            position: 'fixed', top: '50%', left: '50%',
            transform: 'translate(-50%,-50%)',
            zIndex: 501, width: 'min(95vw,420px)',
            background: 'linear-gradient(180deg,rgba(6,10,22,0.99),rgba(3,6,16,0.99))',
            border: '1px solid rgba(0,212,255,0.22)',
            borderRadius: 20,
            boxShadow: '0 32px 80px rgba(0,0,0,0.6),0 0 40px rgba(0,212,255,0.08)',
            overflow: 'hidden',
            animation: 'profilePop .22s cubic-bezier(.34,1.56,.64,1)',
          }}>
            <div style={{ height: 2, background: 'linear-gradient(90deg,transparent,#00d4ff,#6366f1,transparent)' }} />
            <div style={{ padding: '22px 22px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                <div style={{ position: 'relative' }}>
                  <AvatarInitials
                    name={user?.firstName ? `${user.firstName} ${user.lastName||''}` : user?.email}
                    photo={user?.photo} size={52}
                  />
                  <span style={{ position: 'absolute', bottom: 2, right: 2, width: 11, height: 11, borderRadius: '50%', background: '#10b981', border: '2px solid rgba(3,6,16,0.99)', boxShadow: '0 0 7px rgba(16,185,129,0.7)' }} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15, color: 'rgba(255,255,255,0.9)' }}>{user?.firstName} {user?.lastName}</div>
                  <div style={{ fontSize: 11, color: 'rgba(0,212,255,0.65)' }}>{user?.email}</div>
                  <div style={{ fontSize: 10, color: '#10b981', fontWeight: 600, marginTop: 2 }}>⭐ {user?.loyaltyPoints ?? 0} Loyalty Points</div>
                </div>
                <button onClick={() => setProfileOpen(false)} style={{ marginLeft: 'auto', width: 26, height: 26, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginBottom: 14 }}>
                {[
                  { label: 'Role', val: user?.role || 'Patient', icon: '🎭' },
                  { label: 'Phone', val: user?.phone || 'Not set', icon: '📞' },
                  { label: 'Status', val: user?.emailVerified ? '✅ Verified' : '❌ Pending', icon: '🔐' },
                  { label: 'Plan', val: 'Pro Plan', icon: '💎' },
                ].map(({ label, val, icon }) => (
                  <div key={label} style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(0,212,255,0.1)', borderRadius: 9, padding: '9px 11px' }}>
                    <div style={{ fontSize: 9, color: 'rgba(0,212,255,0.5)', marginBottom: 3, fontWeight: 700, textTransform: 'uppercase', letterSpacing: .5 }}>{icon} {label}</div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>{val}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 12 }}>
                {[
                  { icon: '👤', label: 'Profile',  to: '/dashboard/profile' },
                  { icon: '⚙️', label: 'Settings', to: '/dashboard/settings' },
                ].map(({ icon, label, to }) => (
                  <button key={label} onClick={() => handleGo(to)} style={{
                    display: 'flex', alignItems: 'center', gap: 9,
                    padding: '8px 11px', borderRadius: 8,
                    background: 'none', border: '1px solid rgba(255,255,255,0.05)',
                    cursor: 'pointer', color: 'rgba(255,255,255,0.55)', fontSize: 12.5, fontWeight: 500,
                    transition: 'all .15s', textAlign: 'left', width: '100%',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,212,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(0,212,255,0.2)'; e.currentTarget.style.color = '#00d4ff'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.55)'; }}
                  >
                    <span style={{ fontSize: 15 }}>{icon}</span>
                    {label}
                    <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.2)', fontSize: 11 }}>→</span>
                  </button>
                ))}
              </div>
              <button onClick={() => handleGo('__logout__')} style={{
                width: '100%', padding: '10px',
                background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.18)',
                borderRadius: 9, cursor: 'pointer', color: '#ef4444', fontWeight: 700, fontSize: 12.5, transition: 'all .2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.12)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.06)'}
              >🚪 Sign Out</button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes sbArcRot  { to { transform: rotate(360deg); } }
        @keyframes sbArcPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.2)} }
        @keyframes navPls { 0%,100%{opacity:1} 50%{opacity:.4} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes profilePop { from{opacity:0;transform:translate(-50%,-50%) scale(.9)} to{opacity:1;transform:translate(-50%,-50%) scale(1)} }
      `}</style>
    </div>
  );
};

export default UserLayout;
