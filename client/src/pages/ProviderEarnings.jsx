import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDateTime, formatCurrency } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { exportCSV } from '../utils/exportHelpers';
import StatusBadge from '../components/common/StatusBadge';

const tt = {
  contentStyle: { background: 'rgba(4,8,20,0.97)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 10, fontSize: 12 },
  labelStyle:   { color: '#10b981', fontWeight: 700 },
  itemStyle:    { color: 'rgba(255,255,255,0.7)' },
};

const ProviderEarnings = () => {
  const [earnings, setEarnings] = useState([]);
  const [summary, setSummary]   = useState({ total: 0, thisMonth: 0, lastMonth: 0, pending: 0 });
  const [monthly, setMonthly]   = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.allSettled([
      api.get('/provider/earnings'),
      api.get('/provider/earnings/summary'),
      api.get('/provider/earnings/monthly'),
    ]).then(([e, s, m]) => {
      if (e.status === 'fulfilled') {
        const data = e.value.data;
        // Backend returns { total, thisMonth, walletBalance, transactions: [] }
        // Handle both array and object with transactions
        const txs = Array.isArray(data) ? data : (data?.transactions || []);
        setEarnings(txs);
      }
      if (s.status === 'fulfilled') {
        const data = s.value.data;
        // Backend returns { totalEarnings, walletBalance, pendingPayout, totalAppointments }
        // Map to frontend expected fields
        setSummary(prev => ({
          ...prev,
          total: data?.totalEarnings || data?.total || 0,
          thisMonth: data?.thisMonth || 0,
          lastMonth: data?.lastMonth || 0,
          pending: data?.pendingPayout || data?.pending || 0,
        }));
      }
      if (m.status === 'fulfilled') {
        const d = m.value.data;
        // Backend returns { "2026-03": 500.0 } object, convert to array
        if (Array.isArray(d)) {
          setMonthly(d);
        } else if (d && typeof d === 'object') {
          setMonthly(Object.entries(d || {}).map(([k, v]) => ({ month: k, gross: v, net: v * 0.9, commission: v * 0.1 })));
        } else {
          setMonthly([]);
        }
      }
    }).finally(() => setLoading(false));
  }, []);

  const STATS = [
    { label: 'Total Earnings',   value: formatCurrency(summary.total     || 0), color: '#10b981', icon: '💰' },
    { label: 'This Month',       value: formatCurrency(summary.thisMonth  || 0), color: '#6366f1', icon: '📅' },
    { label: 'Last Month',       value: formatCurrency(summary.lastMonth  || 0), color: '#8b5cf6', icon: '📆' },
    { label: 'Pending Payout',   value: formatCurrency(summary.pending    || 0), color: '#f59e0b', icon: '⏳' },
  ];

  const lastM = monthly[monthly.length - 1] || {};

  if (loading) return (
    <div className="page-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
      <BackButton />
      <div className="spinner" />
    </div>
  );

  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#10b981,#06b6d4)', borderRadius: 2, boxShadow: '0 0 10px rgba(16,185,129,0.5)' }} />
            <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Earnings & Revenue</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>Track your income, payouts and commission breakdown</p>
        </div>
        <button onClick={() => exportCSV(earnings, 'earnings.csv')}
          style={{ padding: '9px 20px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, color: '#10b981', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(16,185,129,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(16,185,129,0.1)'}>
          ⬇ Export CSV
        </button>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14, marginBottom: 24 }}>
        {STATS.map(s => (
          <div key={s.label}
            style={{ padding: 20, borderRadius: 16, position: 'relative', overflow: 'hidden', background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid ' + s.color + '20', transition: 'all .28s', boxShadow: '0 0 16px ' + s.color + '10' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 0 28px ' + s.color + '20, 0 12px 28px rgba(0,0,0,0.35)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 0 16px ' + s.color + '10'; }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,' + s.color + ',transparent)' }} />
            <div style={{ position: 'absolute', bottom: -10, right: -8, fontSize: 48, opacity: 0.05 }}>{s.icon}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 10 }}>{s.label}</div>
            <div style={{ fontSize: 'clamp(1.2rem,2vw,1.6rem)', fontWeight: 800, color: s.color, letterSpacing: '-0.5px', textShadow: '0 0 12px ' + s.color + '50' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 3, height: 16, background: '#10b981', borderRadius: 2 }} />
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Monthly Revenue</h3>
          </div>
          <div style={{ padding: 16 }}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} axisLine={false} tickLine={false} tickFormatter={v => '₹' + (v / 1000).toFixed(0) + 'k'} />
                <Tooltip {...tt} formatter={v => [formatCurrency(v)]} />
                <Bar dataKey="gross" name="Gross" fill="#10b981" radius={[4,4,0,0]} />
                <Bar dataKey="net"   name="Net"   fill="#6366f1" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 3, height: 16, background: '#6366f1', borderRadius: 2 }} />
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Net Earnings Trend</h3>
          </div>
          <div style={{ padding: 16 }}>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} axisLine={false} tickLine={false} tickFormatter={v => '₹' + (v / 1000).toFixed(0) + 'k'} />
                <Tooltip {...tt} formatter={v => [formatCurrency(v), 'Net']} />
                <Area type="monotone" dataKey="net" stroke="#10b981" strokeWidth={2} fill="url(#netGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Commission breakdown */}
      {lastM.gross && (
        <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', overflow: 'hidden', marginBottom: 20 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 3, height: 16, background: '#f59e0b', borderRadius: 2 }} />
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>This Month Commission Breakdown</h3>
          </div>
          <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 14 }}>
            {[
              { label: 'Gross Revenue',     value: formatCurrency(lastM.gross || 0),      note: 'Before platform fee',    color: '#e2e8f0' },
              { label: 'Platform Fee (10%)', value: '-' + formatCurrency(lastM.commission || 0), note: 'AppointMed service fee', color: '#ef4444' },
              { label: 'Net Payout',        value: formatCurrency(lastM.net || 0),        note: 'Your actual earnings',   color: '#10b981' },
            ].map(item => (
              <div key={item.label} style={{ padding: '14px 16px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12 }}>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 6 }}>{item.label}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: item.color, textShadow: item.color !== '#e2e8f0' ? '0 0 10px ' + item.color + '40' : 'none' }}>{item.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{item.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transactions table */}
      <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 3, height: 16, background: '#10b981', borderRadius: 2 }} />
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Recent Transactions</h3>
        </div>
        {earnings.length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>💰</div>
            <div style={{ fontSize: 14 }}>No transactions yet</div>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Patient', 'Date', 'Gross', 'Commission', 'Net', 'Status'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 10, fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: 'rgba(16,185,129,0.6)', borderBottom: '1px solid rgba(16,185,129,0.08)', background: 'rgba(16,185,129,0.025)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {earnings.map((e, i) => (
                <tr key={e.id}
                  style={{ borderBottom: i < earnings.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', transition: 'background .15s' }}
                  onMouseEnter={el => el.currentTarget.style.background = 'rgba(16,185,129,0.025)'}
                  onMouseLeave={el => el.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px 16px', fontWeight: 600, fontSize: 13 }}>{e.patientName || '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{formatDateTime(e.createdAt)}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13 }}>{formatCurrency(e.gross || e.amount || 0)}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#ef4444' }}>-{formatCurrency(e.commission || 0)}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: '#10b981' }}>{formatCurrency(e.net || e.amount || 0)}</td>
                  <td style={{ padding: '12px 16px' }}><StatusBadge status="PAID" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ProviderEarnings;
