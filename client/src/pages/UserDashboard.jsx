import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import SkeletonLoader from '../components/common/SkeletonLoader';
import AppointmentCard from '../components/user/AppointmentCard';
import QuickRebook from '../components/user/QuickRebook';
import ProviderCard from '../components/user/ProviderCard';
import VideoLinkCard from '../components/user/VideoLinkCard';

function Counter({ value }) {
  const [live, setLive] = useState(0);
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current || !value) return;
    ran.current = true;
    let v = 0;
    const step = value / 40;
    const t = setInterval(() => { v = Math.min(v + step, value); setLive(Math.floor(v)); if (v >= value) clearInterval(t); }, 16);
    return () => clearInterval(t);
  }, [value]);
  return live;
}

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ total: 0, upcoming: 0, completed: 0, cancelled: 0 });
  const [featuredProviders, setFeaturedProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [apptRes, statsRes, provRes] = await Promise.allSettled([
          api.get('/user/appointments?filter=upcoming&size=3'),
          api.get('/user/stats'),
          api.get('/providers?size=2')
        ]);
        if (apptRes.status === 'fulfilled') {
          const d = apptRes.value.data;
          setAppointments(Array.isArray(d) ? d.slice(0, 3) : (d?.content || []).slice(0, 3));
        }
        if (statsRes.status === 'fulfilled') setStats(statsRes.value.data || {});
        if (provRes && provRes.status === 'fulfilled') {
          const d = provRes.value.data;
          setFeaturedProviders(Array.isArray(d) ? d.slice(0, 2) : (d?.content || []).slice(0, 2));
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const statCards = [
    { icon: '📅', label: 'Total', value: stats.total || 0, color: '#6366f1', path: '/dashboard/appointments' },
    { icon: '⏰', label: 'Upcoming', value: stats.upcoming || 0, color: '#f59e0b', path: '/dashboard/appointments?filter=upcoming' },
    { icon: '✅', label: 'Completed', value: stats.completed || 0, color: '#10b981', path: '/dashboard/appointments?filter=completed' },
    { icon: '❌', label: 'Cancelled', value: stats.cancelled || 0, color: '#ef4444', path: '/dashboard/appointments?filter=cancelled' },
  ];

  return (
    <div className="page-content" style={{ padding: '24px 32px', maxWidth: '100%' }}>
      {/* Header */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <div style={{ width: 3, height: 22, background: 'linear-gradient(to bottom,#00d4ff,#6366f1)', borderRadius: 2, boxShadow: '0 0 8px rgba(0,212,255,0.5)', flexShrink: 0 }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.2rem,2vw,1.6rem)', fontWeight: 800, lineHeight: 1.2 }}>
            Welcome back, <span style={{ background: 'linear-gradient(135deg,#00d4ff,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user?.firstName || 'User'}</span> 👋
          </h1>
        </div>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 0 15px', fontSize: 13 }}>
          Here's your health overview
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        {statCards.map(s => (
          <div key={s.label} onClick={() => navigate(s.path)}
            style={{ padding: '18px 20px', borderRadius: 14, cursor: 'pointer', position: 'relative', overflow: 'hidden', background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.07)', transition: 'all .2s', boxShadow: '0 2px 12px rgba(0,0,0,0.25)' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = s.color + '40'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,' + s.color + ',transparent)' }} />
            <div style={{ fontSize: 20, marginBottom: 6, filter: 'drop-shadow(0 0 4px ' + s.color + '60)' }}>{s.icon}</div>
            {loading
              ? <div className="skeleton" style={{ height: 24, width: '50%', marginBottom: 4 }} />
              : <div style={{ fontSize: 22, fontWeight: 800, color: s.color, letterSpacing: '-0.5px' }}><Counter value={s.value} /></div>}
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 20, marginBottom: 20 }}>
        {/* Left Column */}
        <div style={{ minWidth: 0 }}>
          {appointments.length > 0 && (
            <div style={{ marginBottom: 12 }}>
               <VideoLinkCard link={appointments[0].videoLink || appointments[0].meetingLink || null} platform="zoom" appointmentTime={appointments[0].appointmentDate} />
            </div>
          )}
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 2, height: 14, background: '#6366f1', borderRadius: 2 }} />
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Upcoming Appointments</h3>
            </div>
            <button className="btn-link" onClick={() => navigate('/dashboard/appointments')} style={{ fontSize: 12 }}>View all →</button>
          </div>
          {loading ? <SkeletonLoader count={2} /> : appointments.length === 0 ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', borderRadius: 10, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>📭</div>
              <p style={{ color: 'var(--text-muted)', margin: '0 0 12px', fontSize: 13 }}>No upcoming appointments</p>
              <button onClick={() => navigate('/dashboard/find')}
                style={{ padding: '8px 16px', background: 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 8, color: '#fff', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>
                Find a Doctor →
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {appointments.map(a => (
                <AppointmentCard key={a.id} appointment={a} onCancel={() => setAppointments(prev => prev.filter(x => x.id !== a.id))} />
              ))}
              <button onClick={() => navigate('/dashboard/find')}
                style={{ padding: '10px', background: 'rgba(0,212,255,0.06)', border: '1px dashed rgba(0,212,255,0.25)', borderRadius: 10, color: '#00d4ff', fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all .2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,212,255,0.06)'}>
                + Book New Appointment
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Rebook, Profile, Notifications */}
        <div style={{ minWidth: 0 }}>
          <QuickRebook />
          
          {featuredProviders.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <div style={{ width: 2, height: 14, background: '#10b981', borderRadius: 2 }} />
                <h3 style={{ margin: 0, fontSize: 13, fontWeight: 700 }}>Featured Specialists</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {featuredProviders.map(p => <ProviderCard key={p.id} provider={p} />)}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes fadeSlideUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
};

export default UserDashboard;
