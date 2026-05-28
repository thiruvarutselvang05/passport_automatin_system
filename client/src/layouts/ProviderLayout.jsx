import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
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
      { to:'/provider',              icon:'🏠', label:'Dashboard',      end:true },
      { to:'/provider/appointments', icon:'📅', label:'Appointments'          },
      { to:'/provider/slots',        icon:'⏱️', label:'Manage Slots'          },
      { to:'/provider/chat',         icon:'💬', label:'Messages'              },
    ],
  },
  {
    label: 'Practice',
    items: [
      { to:'/provider/services',     icon:'📋', label:'My Services'           },
      { to:'/provider/blackout',     icon:'🏖️', label:'Time Off'              },
      { to:'/provider/analytics',    icon:'📊', label:'Analytics'             },
      { to:'/provider/earnings',     icon:'💰', label:'Earnings'              },
    ]
  },
  {
    label: 'Account',
    items: [
      { to:'/provider/profile',      icon:'👤', label:'Profile'               },
      { to:'/provider/settings',     icon:'⚙️', label:'Settings'              },
    ]
  }
];

const ProviderLayout = () => {
  const { user, logout }       = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unreadCount }        = useNotifications();
  const navigate               = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen,   setNotifOpen]   = useState(false);

  const handleGo = (to) => {
    setProfileOpen(false);
    if (to === '__logout__') { logout(); navigate('/login'); }
    else navigate(to);
  };

  return (
    <div style={{ minHeight:'100vh', background:'transparent', position:'relative' }}>
      <GlobalBackground />

      {/* NAVBAR */}
      <nav style={{
        position:'fixed', top:0, left:0, right:0, height:60, zIndex:100,
        background:'rgba(4,14,8,0.92)',
        borderBottom:'1px solid rgba(16,185,129,0.18)',
        backdropFilter:'blur(20px)',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'0 18px',
        boxShadow:'0 1px 0 rgba(16,185,129,0.08), 0 4px 20px rgba(0,0,0,0.3)',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          {/* Hamburger button */}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            style={{
              width:44, height:44, borderRadius:12, flexShrink:0,
              background: sidebarOpen ? 'rgba(16,185,129,0.14)' : 'rgba(255,255,255,0.05)',
              border:`1px solid ${sidebarOpen ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.1)'}`,
              cursor:'pointer', display:'flex', flexDirection:'column',
              alignItems:'center', justifyContent:'center', gap:5, padding:0,
              transition:'all 0.25s',
              boxShadow: sidebarOpen ? '0 0 16px rgba(16,185,129,0.35)' : 'none',
            }}
          >
            {[0,1,2].map(i => (
              <span key={i} style={{
                width:18, height:2, borderRadius:2,
                background: sidebarOpen ? '#10b981' : 'rgba(255,255,255,0.6)',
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
          <div style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer' }} onClick={() => navigate('/provider')}>
            <span style={{ fontSize:22 }}>🏥</span>
            <span style={{
              fontWeight:800, fontSize:17,
              background:'linear-gradient(135deg,#10b981,#06b6d4)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
            }}>AppointMed</span>
            <span style={{ fontSize:10, background:'rgba(16,185,129,0.15)', color:'#10b981', border:'1px solid rgba(16,185,129,0.3)', borderRadius:8, padding:'2px 7px', fontWeight:700, letterSpacing:.5 }}>
              PROVIDER
            </span>
          </div>
        </div>

        {/* Right actions */}
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <button onClick={toggleTheme} style={{
            width:34, height:34, borderRadius:8,
            background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)',
            cursor:'pointer', fontSize:15,
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <button onClick={() => setNotifOpen(true)} style={{
            width:34, height:34, borderRadius:8, position:'relative',
            background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)',
            cursor:'pointer', fontSize:16,
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            🔔
            {unreadCount > 0 && (
              <span style={{ position:'absolute',top:-4,right:-4,background:'#ef4444',color:'#fff',borderRadius:'50%',minWidth:18,height:18,fontSize:10,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',padding:'0 3px' }}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setProfileOpen(true)}
            style={{
              display:'flex', alignItems:'center', gap:7,
              padding:'4px 10px', borderRadius:9,
              background:'rgba(16,185,129,0.06)', border:'1px solid rgba(16,185,129,0.2)',
              cursor:'pointer', transition:'all 0.2s',
            }}
          >
            <AvatarInitials name={user?.firstName ? `${user.firstName} ${user.lastName||''}` : user?.email} photo={user?.photo} size={26} />
            <span style={{ fontSize:12, fontWeight:600, color:'rgba(255,255,255,0.75)', maxWidth:80, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.firstName || 'Provider'}
            </span>
          </button>
        </div>
      </nav>

      {/* SIDEBAR OVERLAY */}
      <div
        onClick={() => setSidebarOpen(false)}
        style={{
          position:'fixed', inset:0, zIndex:200,
          background:'rgba(0,0,0,0.55)', backdropFilter:'blur(3px)',
          opacity: sidebarOpen ? 1 : 0,
          pointerEvents: sidebarOpen ? 'auto' : 'none',
          transition:'opacity 0.3s ease',
        }}
      />

      {/* SIDEBAR PANEL */}
      <aside style={{
        position:'fixed', top:0, left:0, bottom:0, width:280, zIndex:201,
        background:'linear-gradient(180deg,rgba(2,12,8,0.99) 0%,rgba(2,14,10,0.99) 100%)',
        borderRight:'1px solid rgba(16,185,129,0.18)',
        boxShadow: sidebarOpen ? '4px 0 50px rgba(16,185,129,0.12), 4px 0 20px rgba(0,0,0,0.5)' : 'none',
        transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition:'transform 0.32s cubic-bezier(0.4,0,0.2,1)',
        display:'flex', flexDirection:'column', overflow:'hidden',
      }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(90deg,transparent,#10b981,#06b6d4,transparent)' }} />
        <div style={{ position:'absolute', inset:0, pointerEvents:'none', backgroundImage:'linear-gradient(rgba(16,185,129,1) 1px,transparent 1px),linear-gradient(90deg,rgba(16,185,129,1) 1px,transparent 1px)', backgroundSize:'30px 30px', opacity:.01 }} />

        {/* Sidebar header */}
        <div style={{ position:'relative', zIndex:1, padding:'14px 16px', borderBottom:'1px solid rgba(16,185,129,0.1)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:9 }}>
            <span style={{ fontSize:22 }}>👨‍⚕️</span>
            <div>
              <div style={{ fontWeight:800, fontSize:15, color:'#10b981' }}>Provider Portal</div>
              <div style={{ fontSize:9, color:'rgba(16,185,129,0.55)', fontWeight:700, letterSpacing:1.2, textTransform:'uppercase' }}>Medical Dashboard</div>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} style={{ width:26, height:26, borderRadius:'50%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', cursor:'pointer', color:'rgba(255,255,255,0.4)', fontSize:13, display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.12)'; e.currentTarget.style.color='#ef4444'; }}
            onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.05)'; e.currentTarget.style.color='rgba(255,255,255,0.4)'; }}
          >✕</button>
        </div>

        {/* User card */}
        <div style={{ position:'relative', zIndex:1, margin:'10px 12px', padding:'10px 12px', background:'linear-gradient(135deg,rgba(16,185,129,0.07),rgba(6,182,212,0.05))', border:'1px solid rgba(16,185,129,0.15)', borderRadius:11, display:'flex', alignItems:'center', gap:10 }}>
          <AvatarInitials name={user?.firstName ? `${user.firstName} ${user.lastName||''}` : user?.email} photo={user?.photo} size={34} />
          <div style={{ overflow:'hidden', flex:1 }}>
            <div style={{ fontWeight:700, fontSize:12, color:'rgba(255,255,255,0.85)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>Dr. {user?.firstName} {user?.lastName}</div>
            <div style={{ fontSize:10, color:'#10b981', fontWeight:600 }}>Provider</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, overflowY:'auto', padding:'4px 10px 12px', position:'relative', zIndex:1, scrollbarWidth:'none' }}>
          {GROUPS.map((group, gi) => (
            <div key={group.label}>
              <div style={{ fontSize:9, fontWeight:800, letterSpacing:1.8, textTransform:'uppercase', color:'rgba(16,185,129,0.5)', padding:'12px 12px 4px', borderTop: gi > 0 ? '1px solid rgba(16,185,129,0.1)' : 'none', marginTop: gi > 0 ? 4 : 0 }}>
                {group.label}
              </div>
              {group.items.map(({ to, icon, label, end }) => (
                <NavLink key={to} to={to} end={end} onClick={() => setSidebarOpen(false)}
                  style={({ isActive }) => ({
                    width:'100%', display:'flex', alignItems:'center', gap:10,
                    padding:'10px 12px', borderRadius:9,
                    background: isActive ? 'linear-gradient(135deg,rgba(16,185,129,0.14),rgba(6,182,212,0.1))' : 'transparent',
                    border: isActive ? '1px solid rgba(16,185,129,0.32)' : '1px solid transparent',
                    cursor:'pointer', color: isActive ? '#10b981' : 'rgba(255,255,255,0.5)',
                    fontWeight: isActive ? 700 : 500, fontSize:13,
                    transition:'all 0.2s', textAlign:'left', marginBottom:2,
                    boxShadow: isActive ? 'inset 3px 0 0 #10b981' : 'none',
                    textDecoration:'none',
                  })}
                >
                  <span style={{ fontSize:15, width:22, textAlign:'center', flexShrink:0 }}>{icon}</span>
                  <span style={{ flex:1 }}>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Sign out */}
        <div style={{ position:'relative', zIndex:1, padding:'10px 12px', borderTop:'1px solid rgba(16,185,129,0.08)' }}>
          <button onClick={() => { setSidebarOpen(false); logout(); navigate('/login'); }}
            style={{ width:'100%', padding:'9px 12px', background:'rgba(239,68,68,0.05)', border:'1px solid rgba(239,68,68,0.18)', borderRadius:9, cursor:'pointer', color:'#ef4444', fontWeight:700, fontSize:12, transition:'all 0.2s', display:'flex', alignItems:'center', gap:7 }}
            onMouseEnter={e => e.currentTarget.style.background='rgba(239,68,68,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background='rgba(239,68,68,0.05)'}
          >🚪 <span>Sign Out</span></button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ paddingTop:60, minHeight:'100vh', position:'relative', zIndex:1, background:'transparent' }}>
        <Outlet />
      </main>

      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />

      {/* PROFILE MODAL */}
      {profileOpen && (
        <>
          <div onClick={() => setProfileOpen(false)} style={{ position:'fixed', inset:0, zIndex:500, background:'rgba(0,0,0,0.6)', backdropFilter:'blur(5px)', animation:'fadeIn .18s ease' }} />
          <div style={{ position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', zIndex:501, width:'min(95vw,420px)', background:'linear-gradient(180deg,rgba(2,12,8,0.99),rgba(1,8,5,0.99))', border:'1px solid rgba(16,185,129,0.22)', borderRadius:20, boxShadow:'0 32px 80px rgba(0,0,0,0.6),0 0 40px rgba(16,185,129,0.08)', overflow:'hidden', animation:'profilePop .22s cubic-bezier(.34,1.56,.64,1)' }}>
            <div style={{ height:2, background:'linear-gradient(90deg,transparent,#10b981,#06b6d4,transparent)' }} />
            <div style={{ padding:'22px 22px 18px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}>
                <AvatarInitials name={user?.firstName ? `${user.firstName} ${user.lastName||''}` : user?.email} photo={user?.photo} size={52} />
                <div>
                  <div style={{ fontWeight:800, fontSize:15, color:'rgba(255,255,255,0.9)' }}>Dr. {user?.firstName} {user?.lastName}</div>
                  <div style={{ fontSize:11, color:'rgba(16,185,129,0.65)' }}>{user?.email}</div>
                  <div style={{ fontSize:10, color:'#10b981', fontWeight:600, marginTop:2 }}>👨‍⚕️ Provider</div>
                </div>
                <button onClick={() => setProfileOpen(false)} style={{ marginLeft:'auto', width:26, height:26, borderRadius:'50%', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', cursor:'pointer', color:'rgba(255,255,255,0.4)', fontSize:13, display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:5, marginBottom:12 }}>
                {[
                  { icon:'👤', label:'My Profile',  to:'/provider/profile' },
                  { icon:'⚙️', label:'Settings',    to:'/provider/settings' },
                  { icon:'💰', label:'Earnings',    to:'/provider/earnings' },
                  { icon:'📊', label:'Analytics',   to:'/provider/analytics' },
                ].map(({ icon, label, to }) => (
                  <button key={label} onClick={() => handleGo(to)} style={{ display:'flex', alignItems:'center', gap:9, padding:'8px 11px', borderRadius:8, background:'none', border:'1px solid rgba(255,255,255,0.05)', cursor:'pointer', color:'rgba(255,255,255,0.55)', fontSize:12.5, fontWeight:500, transition:'all .15s', textAlign:'left', width:'100%' }}
                    onMouseEnter={e => { e.currentTarget.style.background='rgba(16,185,129,0.07)'; e.currentTarget.style.borderColor='rgba(16,185,129,0.25)'; e.currentTarget.style.color='#10b981'; }}
                    onMouseLeave={e => { e.currentTarget.style.background='none'; e.currentTarget.style.borderColor='rgba(255,255,255,0.05)'; e.currentTarget.style.color='rgba(255,255,255,0.55)'; }}
                  >
                    <span style={{ fontSize:15 }}>{icon}</span>{label}
                    <span style={{ marginLeft:'auto', color:'rgba(255,255,255,0.2)', fontSize:11 }}>→</span>
                  </button>
                ))}
              </div>

              <button onClick={() => handleGo('__logout__')} style={{ width:'100%', padding:'10px', background:'rgba(239,68,68,0.06)', border:'1px solid rgba(239,68,68,0.18)', borderRadius:9, cursor:'pointer', color:'#ef4444', fontWeight:700, fontSize:12.5, transition:'all .2s' }}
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
export default ProviderLayout;
