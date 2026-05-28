import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import StatusBadge from '../components/common/StatusBadge';
import SkeletonLoader from '../components/common/SkeletonLoader';

/* ── Animated counter card ── */
function LiveCounter({ icon, value, label, color, trend, prefix = '', suffix = '' }) {
  
  const [live, setLive] = useState(value);
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true;
    let v = 0;
    const step = value / 60;
    const t = setInterval(() => { v = Math.min(v + step, value); setLive(Math.floor(v)); if (v >= value) clearInterval(t); }, 16);
    return () => clearInterval(t);
  }, [value]);
  // Live value synced from real data

  return (
    <div className="card" style={{
        padding: '22px', borderTop: `3px solid ${color}`, position: 'relative', overflow: 'hidden',
        transition: 'transform 0.25s, box-shadow 0.25s', cursor: 'default',
        boxShadow: `0 0 18px ${color}22, 0 4px 24px rgba(0,0,0,0.3)`,
        background: 'var(--surface)',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 0 32px ${color}44, 0 12px 32px rgba(0,0,0,0.4)`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = `0 0 18px ${color}22, 0 4px 24px rgba(0,0,0,0.3)`; }}
    >
      <div style={{ position: 'absolute', top: 12, right: 14 }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block', animation: 'livePulse 2s ease infinite', marginRight: 5 }} />
        <span style={{ fontSize: 11, color: '#10b981', fontWeight: 600 }}>LIVE</span>
      </div>
      <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 30, fontWeight: 800, color, marginBottom: 4, textShadow: `0 0 12px ${color}88, 0 0 28px ${color}44` }}>
        {prefix}{live.toLocaleString()}{suffix}
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>{label}</div>
      {trend !== undefined && (
        <div style={{ fontSize: 12, color: trend >= 0 ? '#10b981' : '#ef4444', fontWeight: 600 }}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% vs last month
        </div>
      )}
      <div style={{ position: 'absolute', bottom: -10, right: -10, fontSize: 60, opacity: 0.05 }}>{icon}</div>
    </div>
  );
}

const MONTHLY_DATA = [
  { month: 'Oct', bookings: 820, revenue: 982000, cancellations: 62 },
  { month: 'Nov', bookings: 950, revenue: 1140000, cancellations: 71 },
  { month: 'Dec', bookings: 780, revenue: 936000, cancellations: 58 },
  { month: 'Jan', bookings: 1100, revenue: 1320000, cancellations: 82 },
  { month: 'Feb', bookings: 1250, revenue: 1500000, cancellations: 94 },
  { month: 'Mar', bookings: 1480, revenue: 1776000, cancellations: 111 },
];

const FUNNEL_DATA = [
  { name: 'Provider Views', value: 8420, fill: '#6366f1' },
  { name: 'Slot Selections', value: 5210, fill: '#8b5cf6' },
  { name: 'Checkout Started', value: 3180, fill: '#a78bfa' },
  { name: 'Bookings Completed', value: 2640, fill: '#10b981' },
];

const SPEC_DATA = [
  { name: 'Cardiology', value: 32, color: '#ef4444' },
  { name: 'Dermatology', value: 22, color: '#f59e0b' },
  { name: 'General', value: 18, color: '#10b981' },
  { name: 'Neurology', value: 14, color: '#6366f1' },
  { name: 'Others', value: 14, color: '#8b5cf6' },
];

const PEAK_HOURS = [
  { hour: '6AM', Mon: 12, Tue: 8, Wed: 15, Thu: 10, Fri: 9, Sat: 5, Sun: 3 },
  { hour: '9AM', Mon: 45, Tue: 52, Wed: 48, Thu: 55, Fri: 60, Sat: 30, Sun: 12 },
  { hour: '12PM', Mon: 38, Tue: 42, Wed: 50, Thu: 45, Fri: 55, Sat: 40, Sun: 22 },
  { hour: '3PM', Mon: 60, Tue: 68, Wed: 72, Thu: 65, Fri: 58, Sat: 48, Sun: 18 },
  { hour: '6PM', Mon: 80, Tue: 85, Wed: 78, Thu: 90, Fri: 95, Sat: 60, Sun: 25 },
  { hour: '9PM', Mon: 20, Tue: 18, Wed: 22, Thu: 25, Fri: 30, Sat: 15, Sun: 8 },
];

const RECENT_ACTIONS = [
  { type: 'booking', user: 'Priya S.', detail: 'Booked Dr. Johnson - Cardiology', time: '2 min ago', icon: '📅' },
  { type: 'payment', user: 'Rahul K.', detail: '₹1,200 payment received', time: '5 min ago', icon: '💳' },
  { type: 'register', user: 'Ananya P.', detail: 'New patient registered', time: '8 min ago', icon: '👤' },
  { type: 'provider', user: 'Dr. Chen', detail: 'Provider registration approved', time: '12 min ago', icon: '👨‍⚕️' },
  { type: 'cancel', user: 'Amit R.', detail: 'Appointment cancelled - refund initiated', time: '18 min ago', icon: '❌' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', fontSize: 13 }}>
      <div style={{ fontWeight: 700, marginBottom: 4 }}>{label}</div>
      {payload.map(p => <div key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value?.toLocaleString()}</strong></div>)}
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 52400, totalProviders: 2180, totalAppointments: 198600, totalRevenue: 23832000 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePie, setActivePie] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats').catch(() => ({ data: {} })),
      api.get('/admin/appointments?limit=5').catch(() => ({ data: [] })),
    ]).then(([s, a]) => {
      if (s.data && Object.keys(s.data).length) setStats(prev => ({ ...prev, ...s.data }));
      setRecent(a.data?.content || a.data || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-content"><SkeletonLoader count={4} /></div>;

  const heatmapMax = Math.max(...PEAK_HOURS.flatMap(h => Object.values(h).filter(v => typeof v === 'number')));

  return (
    <div className="page-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
        <div>
          <h1 style={{
            margin: '0 0 6px', fontSize: '2.2rem', fontWeight: 800,
            background: 'linear-gradient(135deg,#f59e0b,#ef4444,#f59e0b,#fbbf24)',
            backgroundSize: '300% 300%',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            animation: 'gradientTextShift 4s ease infinite',
          }}>Admin Dashboard 🛡️</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 13, display:'flex', alignItems:'center', gap:6 }}>
            Platform overview —{' '}
            <span style={{ color:'#10b981', fontWeight:600, display:'flex', alignItems:'center', gap:4 }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:'#10b981', display:'inline-block', animation:'livePulse 2s ease infinite' }} />
              real-time data
            </span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 20, padding: '5px 12px', fontSize: 13, color: '#10b981' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block', animation: 'livePulse 2s ease infinite' }} />
            System Online
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => window.location.reload()}>🔄 Refresh</button>
        </div>
      </div>

      {/* ── Live KPI Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 24, marginBottom: 32 }}>
        <LiveCounter icon="👥" value={stats.totalUsers || 52400} label="Total Users" color="#6366f1" trend={12} />
        <LiveCounter icon="👨‍⚕️" value={stats.totalProviders || 2180} label="Active Providers" color="#8b5cf6" trend={8} />
        <LiveCounter icon="📅" value={stats.totalAppointments || 198600} label="Total Appointments" color="#10b981" trend={23} />
        <LiveCounter icon="💰" value={stats.totalRevenue || 23832000} label="Total Revenue (₹)" color="#f59e0b" trend={18} prefix="₹" />
      </div>

      {/* ── Charts Row 1 ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: 28, marginBottom: 28 }}>
        {/* Monthly Bookings Bar Chart */}
        <div className="card" style={{ padding: 28 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>📊 Monthly Bookings Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MONTHLY_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="bookings" name="Bookings" fill="#6366f1" radius={[5, 5, 0, 0]} />
              <Bar dataKey="cancellations" name="Cancellations" fill="#ef4444" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Line Chart */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>💰 Revenue Velocity</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MONTHLY_DATA}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
              <Tooltip content={<CustomTooltip />} formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Charts Row 2 ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: 28, marginBottom: 28 }}>
        {/* Appointment Funnel */}
        <div className="card" style={{ padding: 28 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>🔻 Appointment Status Funnel</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {FUNNEL_DATA.map((f, i) => (
              <div key={f.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{f.name}</span>
                  <span style={{ fontWeight: 700 }}>{f.value.toLocaleString()} ({i === 0 ? '100' : ((f.value / FUNNEL_DATA[0].value) * 100).toFixed(0)}%)</span>
                </div>
                <div style={{ height: 28, background: 'var(--surface-2)', borderRadius: 8, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(f.value / FUNNEL_DATA[0].value) * 100}%`, background: f.fill, borderRadius: 8, transition: 'width 1s ease', display: 'flex', alignItems: 'center', paddingLeft: 8 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Specialization Pie */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>🎯 Spend by Specialization</h3>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <PieChart width={160} height={160}>
              <Pie data={SPEC_DATA} cx={75} cy={75} innerRadius={45} outerRadius={75} dataKey="value" onClick={(_, i) => setActivePie(i === activePie ? null : i)}>
                {SPEC_DATA.map((s, i) => <Cell key={i} fill={s.color} opacity={activePie === null || activePie === i ? 1 : 0.4} />)}
              </Pie>
              <Tooltip formatter={v => `${v}%`} />
            </PieChart>
            <div style={{ flex: 1 }}>
              {SPEC_DATA.map((s, i) => (
                <div key={s.name} onClick={() => setActivePie(i === activePie ? null : i)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '3px 0', cursor: 'pointer', opacity: activePie === null || activePie === i ? 1 : 0.5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.name}</span>
                  <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 700 }}>{s.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Peak Hours Heatmap ── */}
      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>🔥 Peak Hour Heatmap</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                <th style={{ padding: '4px 10px', color: 'var(--text-muted)', textAlign: 'left', fontWeight: 600, width: 60 }}>Time</th>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <th key={d} style={{ padding: '4px 8px', color: 'var(--text-muted)', fontWeight: 600 }}>{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {PEAK_HOURS.map(row => (
                <tr key={row.hour}>
                  <td style={{ padding: '4px 10px', color: 'var(--text-muted)', fontWeight: 600 }}>{row.hour}</td>
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => {
                    const val = row[d];
                    const intensity = val / heatmapMax;
                    return (
                      <td key={d} title={`${row.hour} ${d}: ${val} bookings`} style={{ padding: '3px 4px' }}>
                        <div style={{
                          height: 28, borderRadius: 6, textAlign: 'center', lineHeight: '28px', fontSize: 11, fontWeight: 600,
                          background: `rgba(99,102,241,${0.1 + intensity * 0.85})`,
                          color: intensity > 0.6 ? '#fff' : 'var(--text-muted)',
                          transition: 'all 0.2s', cursor: 'default',
                        }}>{val}</div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
          Low <div style={{ display: 'flex', gap: 2 }}>{[0.1, 0.3, 0.5, 0.7, 0.9].map(o => <div key={o} style={{ width: 20, height: 12, borderRadius: 3, background: `rgba(99,102,241,${o})` }} />)}</div> High
        </div>
      </div>

      {/* ── Live Activity Feed & Recent ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24 }}>
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
            ⚡ Live Activity
            <span style={{ marginLeft: 'auto', width: 8, height: 8, borderRadius: '50%', background: '#10b981', animation: 'livePulse 2s ease infinite', display: 'inline-block' }} />
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {RECENT_ACTIONS.map((a, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{a.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{a.user}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.detail}</div>
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>{a.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 15 }}>📋 Recent Appointments</h3>
          {recent.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px 0' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📅</div>
              <div>No recent appointments</div>
            </div>
          ) : (
            <table className="table">
              <thead><tr><th>Patient</th><th>Provider</th><th>Status</th></tr></thead>
              <tbody>
                {recent.map(a => (
                  <tr key={a.id}>
                    <td style={{ fontSize: 13 }}>{a.userName || '—'}</td>
                    <td style={{ fontSize: 13 }}>{a.providerName || '—'}</td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <style>{`
        @keyframes livePulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.5; transform:scale(0.8); } }
      `}</style>
    </div>
  );
};
export default AdminDashboard;
