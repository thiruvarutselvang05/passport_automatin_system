import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import toast from 'react-hot-toast';
import BackButton from '../components/common/BackButton';

const PALETTE = ['#00d4ff','#6366f1','#10b981','#f59e0b','#ec4899','#a855f7','#34d399','#fb923c'];

/* ── Animated counter ── */
function AnimNum({ value, prefix = '₹', decimals = 0, color }) {
  const [display, setDisplay] = useState(0);
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true;
    let v = 0; const step = value / 60;
    const t = setInterval(() => {
      v = Math.min(v + step, value); setDisplay(v);
      if (v >= value) clearInterval(t);
    }, 16);
    return () => clearInterval(t);
  }, [value]);
  return (
    <span style={{ color, fontWeight: 800, fontFamily: 'monospace',
      textShadow: `0 0 12px ${color}80` }}>
      {prefix}{decimals > 0 ? display.toFixed(decimals) : Math.floor(display).toLocaleString()}
    </span>
  );
}

/* ── Neon progress bar ── */
function NeonProgress({ pct, color }) {
  return (
    <div style={{
      height: 10, background: 'rgba(255,255,255,0.05)',
      borderRadius: 20, overflow: 'hidden', marginBottom: 6,
      border: '1px solid rgba(255,255,255,0.06)',
    }}>
      <div style={{
        height: '100%', width: `${pct}%`,
        background: `linear-gradient(90deg, ${color}, ${color}cc)`,
        borderRadius: 20,
        boxShadow: `0 0 12px ${color}80`,
        transition: 'width 1.2s cubic-bezier(.4,0,.2,1)',
      }} />
    </div>
  );
}

/* ── Metric card ── */
function MetricCard({ label, value, sub, color, icon, delay = 0 }) {
  return (
    <div style={{
      background: 'rgba(6,12,26,0.82)',
      border: `1px solid ${color}30`,
      borderRadius: 16, padding: '22px 24px',
      position: 'relative', overflow: 'hidden',
      backdropFilter: 'blur(14px)',
      boxShadow: `0 0 24px ${color}12`,
      animation: `fadeSlideUp .5s ease ${delay}s both`,
      transition: 'box-shadow .25s, border-color .25s, transform .2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = color + '60'; e.currentTarget.style.boxShadow = `0 0 32px ${color}25`; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = color + '30'; e.currentTarget.style.boxShadow = `0 0 24px ${color}12`; e.currentTarget.style.transform = ''; }}
    >
      {/* Top accent */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>{label}</div>
          <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'monospace', color, textShadow: `0 0 16px ${color}60` }}>
            {value}
          </div>
          {sub && <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>{sub}</div>}
        </div>
        <div style={{ fontSize: 32, filter: `drop-shadow(0 0 8px ${color}80)` }}>{icon}</div>
      </div>
    </div>
  );
}

const BudgetTracker = () => {
  const [data, setData]             = useState({ monthly: [], bySpecialization: [], total: 0 });
  const [budget, setBudget]         = useState('');
  const [savedBudget, setSavedBudget] = useState(0);
  const [loading, setLoading]       = useState(true);
  const [activeSlice, setActiveSlice] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/payments/analytics').catch(() => ({ data: {} })),
      api.get('/user/budget').catch(() => ({ data: { amount: 0 } })),
    ]).then(([a, b]) => {
      setData(a.data || {});
      setSavedBudget(b.data?.amount || 0);
      setBudget(b.data?.amount || '');
    }).finally(() => setLoading(false));
  }, []);

  const saveBudget = async () => {
    try {
      await api.put('/user/budget', { amount: Number(budget) });
      setSavedBudget(Number(budget));
      toast.success('Budget saved! 💾', { style: { background: 'rgba(6,12,26,0.95)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.2)' } });
    } catch { toast.error('Failed to save budget'); }
  };

  const spent      = data.total || 0;
  const remaining  = Math.max(0, savedBudget - spent);
  const pct        = savedBudget > 0 ? Math.min(100, (spent / savedBudget) * 100) : 0;
  const overBudget = spent > savedBudget && savedBudget > 0;
  const progressColor = overBudget ? '#ef4444' : pct > 75 ? '#f59e0b' : '#10b981';

  // Mock-enrich monthly data for demo
  const monthlyData = data.monthly?.length > 0 ? data.monthly : [
    { month: 'Oct', amount: 3200 }, { month: 'Nov', amount: 4800 },
    { month: 'Dec', amount: 2900 }, { month: 'Jan', amount: 5100 },
    { month: 'Feb', amount: 3700 }, { month: 'Mar', amount: spent || 4200 },
  ];

  const tooltipStyle = {
    background: 'rgba(4,8,20,0.97)',
    border: '1px solid rgba(0,212,255,0.2)',
    borderRadius: 10,
    color: '#e2e8f0',
    fontSize: 13,
  };

  if (loading) {
    return (
      <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, border: '3px solid rgba(0,212,255,0.2)', borderTop: '3px solid #00d4ff', borderRadius: '50%', animation: 'spin .7s linear infinite', margin: '0 auto 16px', boxShadow: '0 0 16px rgba(0,212,255,0.3)' }} />
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>Loading budget data…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton />

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{
            margin: '0 0 4px', fontSize: '1.9rem',
            background: 'linear-gradient(135deg,#00d4ff,#6366f1)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Healthcare Budget Tracker 💰
          </h1>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.45)', fontSize: 14 }}>
            Monitor and control your healthcare spending
          </p>
        </div>

        {/* Budget set widget */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'rgba(6,12,26,0.82)', border: '1px solid rgba(0,212,255,0.18)',
          borderRadius: 12, padding: '10px 14px', backdropFilter: 'blur(12px)',
        }}>
          <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: 600 }}>Monthly Budget</span>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#00d4ff', fontWeight: 700, fontSize: 14 }}>₹</span>
            <input
              type="number"
              value={budget}
              onChange={e => setBudget(e.target.value)}
              placeholder="5000"
              style={{
                width: 120, padding: '8px 10px 8px 24px',
                background: 'rgba(0,212,255,0.05)', border: '1.5px solid rgba(0,212,255,0.2)',
                borderRadius: 8, color: '#e2e8f0', fontSize: 14, outline: 'none',
                fontFamily: 'monospace',
              }}
              onKeyDown={e => e.key === 'Enter' && saveBudget()}
            />
          </div>
          <button onClick={saveBudget} style={{
            background: 'linear-gradient(135deg,#00d4ff,#6366f1)',
            border: 'none', borderRadius: 8, padding: '8px 16px',
            color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0,212,255,0.3)',
            transition: 'all .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
            onMouseLeave={e => e.currentTarget.style.transform = ''}
          >Save</button>
        </div>
      </div>

      {/* ── Metric Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16, marginBottom: 24 }}>
        <MetricCard
          label="Total Spent" icon="💸" color="#00d4ff" delay={0}
          value={<AnimNum value={spent} color="#00d4ff" />}
          sub="This month"
        />
        <MetricCard
          label="Monthly Budget" icon="🎯" color="#6366f1" delay={0.08}
          value={<AnimNum value={savedBudget} color="#6366f1" />}
          sub={savedBudget > 0 ? 'Set target' : 'Not set yet'}
        />
        <MetricCard
          label="Remaining" icon={overBudget ? '⚠️' : '✅'} color={progressColor} delay={0.16}
          value={<AnimNum value={remaining} color={progressColor} />}
          sub={overBudget ? `Over by ₹${(spent - savedBudget).toLocaleString()}` : `${(100 - pct).toFixed(0)}% left`}
        />
        <MetricCard
          label="Avg Per Month" icon="📊" color="#a855f7" delay={0.24}
          value={<AnimNum value={monthlyData.length > 0 ? monthlyData.reduce((s, m) => s + m.amount, 0) / monthlyData.length : 0} color="#a855f7" />}
          sub="6-month average"
        />
      </div>

      {/* ── Budget Progress ── */}
      {savedBudget > 0 && (
        <div style={{
          background: 'rgba(6,12,26,0.82)', border: `1px solid ${progressColor}30`,
          borderRadius: 16, padding: '20px 24px', marginBottom: 24,
          backdropFilter: 'blur(14px)',
          animation: 'fadeSlideUp .4s ease .3s both',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 15, color: 'rgba(255,255,255,0.8)' }}>
              Budget Usage — {pct.toFixed(1)}%
            </span>
            <span style={{
              fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
              background: overBudget ? 'rgba(239,68,68,0.12)' : pct > 75 ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.12)',
              color: progressColor,
              border: `1px solid ${progressColor}30`,
            }}>
              {overBudget ? '🔴 OVER BUDGET' : pct > 75 ? '🟡 HIGH USAGE' : '🟢 ON TRACK'}
            </span>
          </div>
          <NeonProgress pct={pct} color={progressColor} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
            <span>₹0</span>
            <span style={{ color: progressColor }}>₹{spent.toLocaleString()} spent</span>
            <span>₹{savedBudget.toLocaleString()}</span>
          </div>
        </div>
      )}

      {/* ── Charts Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 20, marginBottom: 24, alignItems: 'start' }}>

        {/* Monthly spend area chart */}
        <div style={{
          background: 'rgba(6,12,26,0.82)', border: '1px solid rgba(0,212,255,0.13)',
          borderRadius: 16, padding: '22px 24px',
          backdropFilter: 'blur(14px)',
          animation: 'fadeSlideUp .5s ease .35s both',
        }}>
          <h3 style={{ margin: '0 0 18px', fontSize: '1rem', fontWeight: 700, color: 'rgba(255,255,255,0.85)' }}>
            Monthly Healthcare Spend
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip
                formatter={v => [`₹${Number(v).toLocaleString()}`, 'Spent']}
                contentStyle={tooltipStyle}
                cursor={{ stroke: 'rgba(0,212,255,0.2)', strokeWidth: 1 }}
              />
              <Area type="monotone" dataKey="amount" stroke="#00d4ff" strokeWidth={2} fill="url(#spendGrad)" dot={{ fill: '#00d4ff', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, boxShadow: '0 0 12px #00d4ff' }} />
              {savedBudget > 0 && (
                <Bar dataKey={() => savedBudget} fill="rgba(99,102,241,0.1)" radius={[4,4,0,0]} />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart by specialization */}
        {data.bySpecialization?.length > 0 && (
          <div style={{
            background: 'rgba(6,12,26,0.82)', border: '1px solid rgba(99,102,241,0.15)',
            borderRadius: 16, padding: '22px 24px', minWidth: 300,
            backdropFilter: 'blur(14px)',
            animation: 'fadeSlideUp .5s ease .45s both',
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1rem', fontWeight: 700, color: 'rgba(255,255,255,0.85)' }}>
              By Specialization
            </h3>
            <PieChart width={260} height={200}>
              <Pie
                data={data.bySpecialization}
                dataKey="amount" nameKey="specialization"
                cx="50%" cy="50%"
                outerRadius={88} innerRadius={46}
                paddingAngle={3}
                onMouseEnter={(_, i) => setActiveSlice(i)}
                onMouseLeave={() => setActiveSlice(null)}
              >
                {data.bySpecialization.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]}
                    opacity={activeSlice === null || activeSlice === i ? 1 : 0.45}
                    style={{ filter: activeSlice === i ? `drop-shadow(0 0 8px ${PALETTE[i % PALETTE.length]})` : 'none', cursor: 'pointer' }}
                  />
                ))}
              </Pie>
              <Tooltip formatter={v => [`₹${Number(v).toLocaleString()}`, '']} contentStyle={tooltipStyle} />
            </PieChart>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {data.bySpecialization.map((s, i) => (
                <div key={i}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', opacity: activeSlice === null || activeSlice === i ? 1 : 0.45, transition: 'opacity .2s' }}
                  onMouseEnter={() => setActiveSlice(i)}
                  onMouseLeave={() => setActiveSlice(null)}
                >
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: PALETTE[i % PALETTE.length], boxShadow: `0 0 6px ${PALETTE[i % PALETTE.length]}80`, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>{s.specialization}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: PALETTE[i % PALETTE.length], fontFamily: 'monospace' }}>₹{Number(s.amount).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Monthly breakdown bar chart ── */}
      <div style={{
        background: 'rgba(6,12,26,0.82)', border: '1px solid rgba(168,85,247,0.15)',
        borderRadius: 16, padding: '22px 24px',
        backdropFilter: 'blur(14px)',
        animation: 'fadeSlideUp .5s ease .5s both',
      }}>
        <h3 style={{ margin: '0 0 18px', fontSize: '1rem', fontWeight: 700, color: 'rgba(255,255,255,0.85)' }}>
          Spending Breakdown
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
            <Tooltip formatter={v => [`₹${Number(v).toLocaleString()}`, 'Spent']} contentStyle={tooltipStyle} />
            <Bar dataKey="amount" radius={[5,5,0,0]}>
              {monthlyData.map((_, i) => (
                <Cell key={i}
                  fill={PALETTE[i % PALETTE.length]}
                  style={{ filter: `drop-shadow(0 0 6px ${PALETTE[i % PALETTE.length]}60)` }}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeSlideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
      `}</style>
    </div>
  );
};

export default BudgetTracker;
