import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AvatarInitials from '../components/common/AvatarInitials';
import GlobalBackground from '../components/common/GlobalBackground';

const GROUPS = [
  {
    label: 'Overview',
    items: [
      { to:'/admin',           icon:'🏠', label:'Dashboard', end:true },
    ],
  },
  {
    label: 'Management',
    items: [
      { to:'/admin/users',        icon:'👥', label:'Users'        },
      { to:'/admin/providers',    icon:'🏥', label:'Providers'    },
      { to:'/admin/appointments', icon:'📅', label:'Appointments' },
    ],
  },
];

const AdminLayout = () => {
  const { user, logout }       = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate               = useNavigate();
  const location               = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleNav = (to) => { navigate(to); setSidebarOpen(false); };
  const handleGo  = (to) => {
    setProfileOpen(false);
    if (to === '__logout__') { logout(); navigate('/login'); }
    else navigate(to);
  };

  const isActive = (to, end) =>
    end ? location.pathname === to : location.pathname.startsWith(to);

  return (
    <div style={{ minHeight:'100vh', background:'transparent', position:'relative' }}>
      <GlobalBackground />

      {/* ══ NAVBAR ══ */}
      <nav style={{
        position:'fixed', top:0, left:0, right:0, height:60, zIndex:100,
        background:'rgba(4,8,16,0.92)',
        borderBottom:'1px solid rgba(245,158,11,0.18)',
        backdropFilter:'blur(20px)',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'0 18px',
        boxShadow:'0 1px 0 rgba(245,158,11,0.08), 0 4px 20px rgba(0,0,0,0.3)',
      }}>
        {/* Left: hamburger + logo */}
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          {/* Hamburger */}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            style={{
              width:44, height:44, borderRadius:12, flexShrink:0,
              background: sidebarOpen ? 'rgba(245,158,11,0.14)' : 'rgba(255,255,255,0.05)',
              border:`1px solid ${sidebarOpen ? 'rgba(245,158,11,0.5)' : 'rgba(255,255,255,0.1)'}`,
              cursor:'pointer', display:'flex', flexDirection:'column',
              alignItems:'center', justifyContent:'center', gap:5, padding:0,
              transition:'all 0.25s',
              boxShadow: sidebarOpen ? '0 0 16px rgba(245,158,11,0.35)' : 'none',
            }}
          >
            {[0,1,2].map(i => (
              <span key={i} style={{
                width:18, height:2, borderRadius:2,
                background: sidebarOpen ? '#f59e0b' : 'rgba(255,255,255,0.6)',
                display:'block', transition:'all 0.3s',
                transform: sidebarOpen
                  ? i===0 ? 'rotate(45deg) translate(4px,4px)'
                  : i===1 ? 'scaleX(0)' : 'rotate(-45deg) translate(4px,-4px)'
                  : 'none',
                opacity: sidebarOpen && i===1 ? 0 : 1,
              }} />
            ))}
          </button>

          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer' }} onClick={() => navigate('/admin')}>
            <span style={{ fontSize:22 }}>🏥</span>
            <span style={{ fontWeight:800, fontSize:17, background:'linear-gradient(135deg,#f59e0b,#ef4444)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              AppointMed
            </span>
            <span style={{ fontSize:10, background:'rgba(245,158,11,0.15)', color:'#f59e0b', border:'1px solid rgba(245,158,11,0.3)', borderRadius:8, padding:'2px 7px', fontWeight:700, letterSpacing:.5 }}>
              ADMIN
            </span>
          </div>
        </div>

        {/* Right: actions */}
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <button onClick={toggleTheme} style={{
            width:34, height:34, borderRadius:8,
            background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)',
            cursor:'pointer', fontSize:15,
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <button
            onClick={() => setProfileOpen(true)}
            style={{
              display:'flex', alignItems:'center', gap:7,
              padding:'4px 10px', borderRadius:9,
              background:'rgba(245,158,11,0.06)', border:'1px solid rgba(245,158,11,0.2)',
              cursor:'pointer', transition:'all 0.2s',
            }}
          >
            <AvatarInitials
              name={user?.firstName ? `${user.firstName} ${user.lastName||''}` : user?.email}
              photo={user?.photo} size={26}
            />
            <span style={{ fontSize:12, fontWeight:600, color:'rgba(255,255,255,0.75)', maxWidth:80, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.firstName || 'Admin'}
            </span>
          </button>
        </div>
      </nav>

      {/* ══ SIDEBAR OVERLAY ══ */}
      <div
        onClick={() => setSidebarOpen(false)}
        style={{
          position:'fixed', inset:0, zIndex:200,
          background:'rgba(0,0,0,0.55)',
          backdropFilter:'blur(3px)',
          opacity: sidebarOpen ? 1 : 0,
          pointerEvents: sidebarOpen ? 'auto' : 'none',
          transition:'opacity 0.3s ease',
        }}
      />

      {/* ══ SIDEBAR PANEL ══ */}
      <aside style={{
        position:'fixed', top:0, left:0, bottom:0, width:280, zIndex:201,
        background:'linear-gradient(180deg,rgba(12,8,2,0.99) 0%,rgba(20,14,2,0.99) 100%)',
        borderRight:'1px solid rgba(245,158,11,0.18)',
        boxShadow: sidebarOpen ? '4px 0 50px rgba(245,158,11,0.12), 4px 0 20px rgba(0,0,0,0.5)' : 'none',
        transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition:'transform 0.32s cubic-bezier(0.4,0,0.2,1)',
        display:'flex', flexDirection:'column', overflow:'hidden',
      }}>
        {/* Top amber beam */}
        <div style={{
          position:'absolute', top:0, left:0, right:0, height:2,
          background:'linear-gradient(90deg,transparent,#f59e0b,#ef4444,transparent)',
        }} />
        {/* HUD grid pattern */}
        <div style={{
          position:'absolute', inset:0, pointerEvents:'none',
          backgroundImage:'linear-gradient(rgba(245,158,11,1) 1px,transparent 1px),linear-gradient(90deg,rgba(245,158,11,1) 1px,transparent 1px)',
          backgroundSize:'30px 30px', opacity:.01,
        }} />

        {/* Header */}
        <div style={{
          position:'relative', zIndex:1,
          padding:'14px 16px',
          borderBottom:'1px solid rgba(245,158,11,0.1)',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          marginTop:0,
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:9 }}>
            <span style={{ fontSize:22 }}>🛡️</span>
            <div>
              <div style={{ fontWeight:800, fontSize:15, color:'#f59e0b' }}>Admin Panel</div>
              <div style={{ fontSize:9, color:'rgba(245,158,11,0.55)', fontWeight:700, letterSpacing:1.2, textTransform:'uppercase' }}>Command Center</div>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} style={{
            width:26, height:26, borderRadius:'50%',
            background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)',
            cursor:'pointer', color:'rgba(255,255,255,0.4)', fontSize:13,
            display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.12)'; e.currentTarget.style.color='#ef4444'; }}
            onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.05)'; e.currentTarget.style.color='rgba(255,255,255,0.4)'; }}
          >✕</button>
        </div>

        {/* User card */}
        <div style={{
          position:'relative', zIndex:1,
          margin:'10px 12px',
          padding:'10px 12px',
          background:'linear-gradient(135deg,rgba(245,158,11,0.07),rgba(239,68,68,0.05))',
          border:'1px solid rgba(245,158,11,0.15)',
          borderRadius:11,
          display:'flex', alignItems:'center', gap:10,
        }}>
          <AvatarInitials
            name={user?.firstName ? `${user.firstName} ${user.lastName||''}` : user?.email}
            photo={user?.photo} size={34}
          />
          <div style={{ overflow:'hidden', flex:1 }}>
            <div style={{ fontWeight:700, fontSize:12, color:'rgba(255,255,255,0.85)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
              {user?.firstName} {user?.lastName}
            </div>
            <div style={{ fontSize:10, color:'#f59e0b', fontWeight:600 }}>
              Administrator
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{
          flex:1, overflowY:'auto', padding:'2px 8px 10px',
          position:'relative', zIndex:1,
          scrollbarWidth:'none',
        }}>
          {GROUPS.map((group, gi) => (
            <div key={group.label}>
              <div style={{
                fontSize:9, fontWeight:800, letterSpacing:1.8,
                textTransform:'uppercase', color:'rgba(245,158,11,0.55)',
                padding:'12px 12px 4px',
                borderTop: gi > 0 ? '1px solid rgba(245,158,11,0.1)' : 'none',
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
                      width:'100%', display:'flex', alignItems:'center', gap:10,
                      padding:'10px 12px', borderRadius:9,
                      background: active ? 'linear-gradient(135deg,rgba(245,158,11,0.14),rgba(239,68,68,0.1))' : 'transparent',
                      border: active ? '1px solid rgba(245,158,11,0.32)' : '1px solid transparent',
                      cursor:'pointer',
                      color: active ? '#f59e0b' : 'rgba(255,255,255,0.5)',
                      fontWeight: active ? 700 : 500, fontSize:13,
                      transition:'all 0.2s', textAlign:'left', marginBottom:2,
                      boxShadow: active ? 'inset 3px 0 0 #f59e0b' : 'none',
                    }}
                    onMouseEnter={e => {
                      if (!active) {
                        e.currentTarget.style.background='rgba(255,255,255,0.03)';
                        e.currentTarget.style.color='rgba(255,255,255,0.7)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (!active) {
                        e.currentTarget.style.background='transparent';
                        e.currentTarget.style.color='rgba(255,255,255,0.5)';
                      }
                    }}
                  >
                    <span style={{
                      fontSize:15, width:22, textAlign:'center', flexShrink:0,
                      filter: active ? 'drop-shadow(0 0 4px rgba(245,158,11,0.7))' : 'none',
                    }}>{icon}</span>
                    <span style={{ flex:1 }}>{label}</span>
                    {active && (
                      <span style={{
                        width:4, height:4, borderRadius:'50%',
                        background:'#f59e0b', boxShadow:'0 0 5px #f59e0b', flexShrink:0,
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
          position:'relative', zIndex:1,
          padding:'10px 12px',
          borderTop:'1px solid rgba(245,158,11,0.08)',
        }}>
          <button
            onClick={() => { setSidebarOpen(false); logout(); navigate('/login'); }}
            style={{
              width:'100%', padding:'9px 12px',
              background:'rgba(239,68,68,0.05)', border:'1px solid rgba(239,68,68,0.18)',
              borderRadius:9, cursor:'pointer',
              color:'#ef4444', fontWeight:700, fontSize:12,
              transition:'all 0.2s', display:'flex', alignItems:'center', gap:7,
            }}
            onMouseEnter={e => e.currentTarget.style.background='rgba(239,68,68,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background='rgba(239,68,68,0.05)'}
          >
            🚪 <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ══ MAIN CONTENT ══ */}
      <main style={{ paddingTop:60, minHeight:'100vh', position:'relative', zIndex:1, background:'transparent' }}>
        <Outlet />
      </main>

      {/* ══ PROFILE MODAL ══ */}
      {profileOpen && (
        <>
          <div onClick={() => setProfileOpen(false)} style={{
            position:'fixed', inset:0, zIndex:500,
            background:'rgba(0,0,0,0.6)', backdropFilter:'blur(5px)',
          }} />
          <div style={{
            position:'fixed', top:'50%', left:'50%',
            transform:'translate(-50%,-50%)',
            zIndex:501, width:'min(95vw,420px)',
            background:'linear-gradient(180deg,rgba(12,8,2,0.99),rgba(6,4,0,0.99))',
            border:'1px solid rgba(245,158,11,0.22)',
            borderRadius:20,
            boxShadow:'0 32px 80px rgba(0,0,0,0.6),0 0 40px rgba(245,158,11,0.08)',
            overflow:'hidden',
            animation:'profilePop .22s cubic-bezier(.34,1.56,.64,1)',
          }}>
            <div style={{ height:2, background:'linear-gradient(90deg,transparent,#f59e0b,#ef4444,transparent)' }} />
            <div style={{ padding:'22px 22px 18px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}>
                <div style={{ position:'relative' }}>
                  <AvatarInitials
                    name={user?.firstName ? `${user.firstName} ${user.lastName||''}` : user?.email}
                    photo={user?.photo} size={52}
                  />
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:15, color:'rgba(255,255,255,0.9)' }}>{user?.firstName} {user?.lastName}</div>
                  <div style={{ fontSize:11, color:'rgba(245,158,11,0.65)' }}>{user?.email}</div>
                  <div style={{ fontSize:10, color:'#f59e0b', fontWeight:600, marginTop:2 }}>🛡️ Administrator</div>
                </div>
                <button onClick={() => setProfileOpen(false)} style={{ marginLeft:'auto', width:26, height:26, borderRadius:'50%', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', cursor:'pointer', color:'rgba(255,255,255,0.4)', fontSize:13, display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:5, marginBottom:12 }}>
                {[
                  { icon:'👥', label:'Manage Users',  to:'/admin/users' },
                  { icon:'📊', label:'Analytics',      to:'/admin/analytics' },
                  { icon:'📋', label:'Audit Log',      to:'/admin/audit' },
                ].map(({ icon, label, to }) => (
                  <button key={label} onClick={() => handleGo(to)} style={{
                    display:'flex', alignItems:'center', gap:9,
                    padding:'8px 11px', borderRadius:8,
                    background:'none', border:'1px solid rgba(255,255,255,0.05)',
                    cursor:'pointer', color:'rgba(255,255,255,0.55)', fontSize:12.5, fontWeight:500,
                    transition:'all .15s', textAlign:'left', width:'100%',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background='rgba(245,158,11,0.07)'; e.currentTarget.style.borderColor='rgba(245,158,11,0.25)'; e.currentTarget.style.color='#f59e0b'; }}
                    onMouseLeave={e => { e.currentTarget.style.background='none'; e.currentTarget.style.borderColor='rgba(255,255,255,0.05)'; e.currentTarget.style.color='rgba(255,255,255,0.55)'; }}
                  >
                    <span style={{ fontSize:15 }}>{icon}</span>
                    {label}
                    <span style={{ marginLeft:'auto', color:'rgba(255,255,255,0.2)', fontSize:11 }}>→</span>
                  </button>
                ))}
              </div>

              <button onClick={() => handleGo('__logout__')} style={{
                width:'100%', padding:'10px',
                background:'rgba(239,68,68,0.06)', border:'1px solid rgba(239,68,68,0.18)',
                borderRadius:9, cursor:'pointer', color:'#ef4444', fontWeight:700, fontSize:12.5, transition:'all .2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(239,68,68,0.12)'}
                onMouseLeave={e => e.currentTarget.style.background='rgba(239,68,68,0.06)'}
              >🚪 Sign Out</button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes profilePop { from{opacity:0;transform:translate(-50%,-50%) scale(.9)} to{opacity:1;transform:translate(-50%,-50%) scale(1)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
      `}</style>
    </div>
  );
};

export default AdminLayout;
