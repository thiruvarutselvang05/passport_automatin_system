import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
         PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import api from '../api/axios';
import SkeletonLoader from '../components/common/SkeletonLoader';

const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];

const ChartCard = ({ title, children, accent = '#6366f1' }) => (
  <div style={{
    borderRadius: 16, background: 'rgba(14,20,32,0.85)',
    backdropFilter: 'blur(18px)',
    border: '1px solid rgba(255,255,255,0.07)',
    overflow: 'hidden',
  }}>
    <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 3, height: 16, background: accent, borderRadius: 2, boxShadow: '0 0 8px ' + accent + '70' }} />
      <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{title}</h3>
    </div>
    <div style={{ padding: 20 }}>{children}</div>
  </div>
);

const tooltipStyle = {
  contentStyle: { background: 'rgba(8,12,24,0.97)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 10, fontSize: 12 },
  labelStyle: { color: '#00d4ff', fontWeight: 700 },
  itemStyle: { color: 'rgba(255,255,255,0.7)' },
};

const ProviderAnalytics = () => {
  const [loading, setLoading]           = useState(true);
  const [stats, setStats]               = useState({});
  const [appointments, setAppointments] = useState([]);
  const [earnings, setEarnings]         = useState({});
  const [period, setPeriod]             = useState('month');

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [sR, aR, eR] = await Promise.allSettled([
          api.get('/provider/stats'),
          api.get('/appointments/provider?filter=all'),
          api.get('/provider/earnings'),
        ]);
        if (sR.status === 'fulfilled') setStats(sR.value.data || {});
        if (aR.status === 'fulfilled') {
          const d = aR.value.data;
          setAppointments(Array.isArray(d) ? d : (d?.content || []));
        }
        if (eR.status === 'fulfilled') setEarnings(eR.value.data || {});
      } finally { setLoading(false); }
    })();
  }, []);

  const bookingData = (() => {
    if (!appointments.length) return [];
    const byWeek = {};
    appointments.forEach(a => {
      if (!a.createdAt) return;
      const wk = 'W' + Math.ceil(new Date(a.createdAt).getDate() / 7);
      byWeek[wk] = byWeek[wk] || { week: wk, bookings: 0, cancellations: 0, completed: 0 };
      if (a.status === 'CANCELLED') byWeek[wk].cancellations++;
      else if (a.status === 'COMPLETED') byWeek[wk].completed++;
      else byWeek[wk].bookings++;
    });
    return Object.values(byWeek).slice(-8);
  })();

  const statusData = (() => {
    const m = {};
    appointments.forEach(a => { m[a.status] = (m[a.status] || 0) + 1; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  })();

  const completedCount  = appointments.filter(a => a.status === 'COMPLETED').length;
  const cancelledCount  = appointments.filter(a => a.status === 'CANCELLED').length;
  const completionRate  = appointments.length ? ((completedCount / appointments.length) * 100).toFixed(0) : 0;

  const kpi = [
    { label: 'Total Appointments', value: stats.totalAppointments || appointments.length, icon: '📅', color: '#6366f1' },
    { label: 'Completed',          value: completedCount,                                  icon: '✅', color: '#10b981' },
    { label: 'Completion Rate',    value: completionRate + '%',                            icon: '📈', color: '#00d4ff' },
    { label: 'Total Earnings',     value: '₹' + (earnings.total || 0).toLocaleString(),   icon: '💰', color: '#f59e0b' },
  ];

  if (loading) return (
    <div className="page-content">
      <BackButton /><SkeletonLoader count={4} /></div>
  );

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#10b981,#06b6d4)', borderRadius: 2, boxShadow: '0 0 10px rgba(16,185,129,0.5)' }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Practice Analytics</h1>
        </div>
        <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, padding: 4 }}>
          {['week', 'month', 'year'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              style={{ padding: '7px 16px', borderRadius: 7, border: period === p ? '1px solid rgba(16,185,129,0.4)' : '1px solid transparent', background: period === p ? 'rgba(16,185,129,0.12)' : 'transparent', color: period === p ? '#10b981' : 'rgba(255,255,255,0.4)', fontWeight: period === p ? 700 : 500, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s', textTransform: 'capitalize' }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 14, marginBottom: 24 }}>
        {kpi.map(k => (
          <div key={k.label}
            style={{ padding: 20, borderRadius: 16, position: 'relative', overflow: 'hidden', background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid ' + k.color + '20', transition: 'all .28s', boxShadow: '0 0 18px ' + k.color + '10' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 0 30px ' + k.color + '22, 0 12px 28px rgba(0,0,0,0.35)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 0 18px ' + k.color + '10'; }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,' + k.color + ',transparent)' }} />
            <div style={{ position: 'absolute', bottom: -10, right: -8, fontSize: 48, opacity: 0.05 }}>{k.icon}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 10 }}>{k.label}</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: k.color, textShadow: '0 0 14px ' + k.color + '50' }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        <ChartCard title="Bookings Over Time" accent="#6366f1">
          {bookingData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={bookingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="bookings"      fill="#6366f1" radius={[4,4,0,0]} name="Booked" />
                <Bar dataKey="completed"     fill="#10b981" radius={[4,4,0,0]} name="Completed" />
                <Bar dataKey="cancellations" fill="#ef4444" radius={[4,4,0,0]} name="Cancelled" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10, color: 'var(--text-muted)' }}>
              <span style={{ fontSize: 36 }}>📊</span>
              <span style={{ fontSize: 13 }}>No appointment data yet</span>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Status Breakdown" accent="#10b981">
          {statusData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={70}>
                    {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle.contentStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
                {statusData.map((s, i) => (
                  <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-muted)', flex: 1 }}>{s.name}</span>
                    <span style={{ fontWeight: 700, color: COLORS[i % COLORS.length] }}>{s.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No data yet</div>
          )}
        </ChartCard>
      </div>

      {/* Earnings chart */}
      {earnings.byMonth && Object.keys(earnings.byMonth || {}).length > 0 && (
        <ChartCard title="Monthly Earnings (₹)" accent="#f59e0b">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={Object.entries(earnings.byMonth).map(([k, v]) => ({ month: k, amount: v }))}>
              <defs>
                <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} formatter={v => ['₹' + v, 'Earnings']} />
              <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} fill="url(#earnGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* Completion rate bar */}
      <div style={{ marginTop: 20, padding: '18px 22px', borderRadius: 16, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 3, height: 14, background: '#00d4ff', borderRadius: 2 }} />
            <span style={{ fontSize: 14, fontWeight: 700 }}>Performance Overview</span>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{appointments.length} total appointments</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14 }}>
          {[
            { label: 'Completion Rate', value: completionRate, color: '#10b981', count: completedCount },
            { label: 'Cancellation Rate', value: appointments.length ? ((cancelledCount / appointments.length) * 100).toFixed(0) : 0, color: '#ef4444', count: cancelledCount },
            { label: 'Rating', value: ((stats.rating || 0) / 5 * 100).toFixed(0), color: '#f59e0b', count: (stats.rating || 0).toFixed(1) + ' / 5.0' },
          ].map(m => (
            <div key={m.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{m.label}</span>
                <span style={{ color: m.color, fontWeight: 700 }}>{m.count}</span>
              </div>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: m.value + '%', background: m.color, borderRadius: 4, boxShadow: '0 0 8px ' + m.color + '60', transition: 'width 1s ease' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProviderAnalytics;
