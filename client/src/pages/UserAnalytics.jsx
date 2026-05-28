import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatCurrency } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6'];

const UserAnalytics = () => {
  const [, setData] = useState(null);
  const [, setLoading] = useState(true);

  useEffect(() => {
    api.get('/user/analytics').catch(() => ({ data: null })).then(r => {
      setData(r.data);
    }).finally(() => setLoading(false));
  }, []);

  const MONTHLY = [
    { month: 'Oct', appointments: 3, spend: 2400 },
    { month: 'Nov', appointments: 2, spend: 1600 },
    { month: 'Dec', appointments: 4, spend: 3200 },
    { month: 'Jan', appointments: 2, spend: 1800 },
    { month: 'Feb', appointments: 5, spend: 4500 },
    { month: 'Mar', appointments: 3, spend: 2700 },
  ];

  const SPEC_SPEND = [
    { name: 'Cardiology', value: 35 },
    { name: 'Dermatology', value: 25 },
    { name: 'General', value: 20 },
    { name: 'Others', value: 20 },
  ];

  const HEALTH_METRICS = [
    { month: 'Oct', score: 72 }, { month: 'Nov', score: 75 },
    { month: 'Dec', score: 68 }, { month: 'Jan', score: 78 },
    { month: 'Feb', score: 82 }, { month: 'Mar', score: 85 },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', fontSize: 13 }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>{label}</div>
        {payload.map(p => <div key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></div>)}
      </div>
    );
  };

  return (
    <div className="page-content">
      <BackButton />
      <div style={{ marginBottom: 26 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
          <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#6366f1,#a855f7)', borderRadius:2, boxShadow:'0 0 10px rgba(99,102,241,0.5)' }} />
          <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>Health Analytics</h1>
        </div>
        <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>Your healthcare usage and spending insights</p>
      </div>

      {/* Summary */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(170px,1fr))', gap:14, marginBottom:24 }}>
        {[
          { icon:'📅', label:'Total Visits',    value:'19',                   color:'#6366f1' },
          { icon:'💰', label:'Total Spent',     value:formatCurrency(16200),  color:'#10b981' },
          { icon:'👨‍⚕️', label:'Providers Seen', value:'7',                    color:'#8b5cf6' },
          { icon:'🔄', label:'Avg / Month',     value:'3.2',                  color:'#f59e0b' },
        ].map(s => (
          <div key={s.label}
            style={{ padding:20, borderRadius:16, position:'relative', overflow:'hidden', background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid ' + s.color + '20', transition:'all .28s', boxShadow:'0 0 16px ' + s.color + '10' }}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 0 28px ' + s.color + '20, 0 12px 28px rgba(0,0,0,0.35)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 0 16px ' + s.color + '10'; }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(90deg,transparent,' + s.color + ',transparent)' }} />
            <div style={{ position:'absolute', bottom:-10, right:-8, fontSize:48, opacity:0.05 }}>{s.icon}</div>
            <div style={{ fontSize:11, color:'rgba(255,255,255,0.35)', fontWeight:700, textTransform:'uppercase', letterSpacing:'.8px', marginBottom:10 }}>{s.label}</div>
            <div style={{ fontSize:'1.6rem', fontWeight:800, color:s.color, textShadow:'0 0 12px ' + s.color + '50' }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid rgba(255,255,255,0.07)', padding:20, overflow:'hidden' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>📅 Appointments per Month</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MONTHLY}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0)" tick={{ fontSize:11, fill:'rgba(255,255,255,0.4)' }} fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0)" tick={{ fontSize:11, fill:'rgba(255,255,255,0.4)' }} fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="appointments" name="Appointments" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid rgba(255,255,255,0.07)', padding:20, overflow:'hidden' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>💰 Monthly Spending</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={MONTHLY}>
              <defs>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0)" tick={{ fontSize:11, fill:'rgba(255,255,255,0.4)' }} fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0)" tick={{ fontSize:11, fill:'rgba(255,255,255,0.4)' }} fontSize={12} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => formatCurrency(v)} contentStyle={{ background:'rgba(4,8,20,0.97)', border:'1px solid rgba(99,102,241,0.2)', borderRadius:10, fontSize:12 }} />
              <Area type="monotone" dataKey="spend" name="Spend" stroke="#10b981" fill="url(#spendGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid rgba(255,255,255,0.07)', padding:20, overflow:'hidden' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>🩺 Spend by Specialization</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <PieChart width={150} height={150}>
              <Pie data={SPEC_SPEND} cx={70} cy={70} innerRadius={40} outerRadius={70} dataKey="value">
                {SPEC_SPEND.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={v => `${v}%`} />
            </PieChart>
            <div>
              {SPEC_SPEND.map((s, i) => (
                <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 13 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i], flexShrink: 0 }} />
                  <span style={{ color: 'var(--text-muted)' }}>{s.name}</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 700 }}>{s.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid rgba(255,255,255,0.07)', padding:20, overflow:'hidden' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>💚 Health Score Trend</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={HEALTH_METRICS}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0)" tick={{ fontSize:11, fill:'rgba(255,255,255,0.4)' }} fontSize={12} />
              <YAxis domain={[50, 100]} stroke="rgba(255,255,255,0)" tick={{ fontSize:11, fill:'rgba(255,255,255,0.4)' }} fontSize={12} />
              <Tooltip contentStyle={{ background:'rgba(4,8,20,0.97)', border:'1px solid rgba(99,102,241,0.2)', borderRadius:10, fontSize:12 }} />
              <Line type="monotone" dataKey="score" name="Health Score" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', marginTop: 8, fontSize: 13, color: 'var(--text-muted)' }}>
            Current score: <strong style={{ color: '#10b981', fontSize: 18 }}>85 / 100</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
export default UserAnalytics;
