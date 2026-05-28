import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { formatCurrency } from '../utils/helpers';
import HeatmapCalendar from '../components/provider/HeatmapCalendar';

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981'];

const AdminAnalytics = () => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/admin/analytics').then(r => setData(r.data || {})).catch(() => {}).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="page-content">
      <BackButton /><div style={{ height:200, borderRadius:16, background:'linear-gradient(90deg,rgba(255,255,255,0.03) 25%,rgba(255,255,255,0.07) 50%,rgba(255,255,255,0.03) 75%)', backgroundSize:'400% 100%', animation:'skelShimmer 1.4s ease infinite' }} /></div>;

  return (
    <div className="page-content">
      <div style={{ marginBottom:26 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
          <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#f59e0b,#ef4444)', borderRadius:2, boxShadow:'0 0 10px rgba(245,158,11,0.5)' }} />
          <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>Platform Analytics</h1>
        </div>
        <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>Live insights into platform performance, revenue, and user activity</p>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:24 }}>
        {[['📅','#6366f1', data.totalAppointments||0,'Appointments'],['👥','#00d4ff', data.totalUsers||0,'Users'],['💰','#10b981', formatCurrency(data.totalRevenue||0),'Revenue'],['⭐','#f59e0b', (data.avgRating||0).toFixed(1),'Avg Rating']].map(([icon,color,val,label]) => (
          <div key={label}
            style={{ padding:20, borderRadius:16, position:'relative', overflow:'hidden', background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:`1px solid ${color}20`, transition:'all .28s', boxShadow:`0 0 16px ${color}10` }}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow=`0 0 28px ${color}20, 0 12px 28px rgba(0,0,0,0.35)`; }}
            onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow=`0 0 16px ${color}10`; }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${color},transparent)` }} />
            <div style={{ fontSize:28, marginBottom:8, filter:`drop-shadow(0 0 8px ${color}60)` }}>{icon}</div>
            <div style={{ fontWeight:800, fontSize:'1.5rem', color, textShadow:`0 0 12px ${color}50`, marginBottom:4 }}>{val}</div>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.4)' }}>{label}</div>
          </div>
        ))}
      </div>
      {data.monthly?.length > 0 && (
        <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid rgba(255,255,255,0.07)', padding:20, marginBottom:20, overflow:'hidden' }}>
          <h3 style={{ margin: '0 0 16px' }}>Monthly Revenue & Bookings</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data.monthly}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" /><XAxis dataKey="month" stroke="rgba(255,255,255,0)" tick={{ fontSize:11, fill:"rgba(255,255,255,0.4)" }} fontSize={12} /><YAxis stroke="rgba(255,255,255,0)" tick={{ fontSize:11, fill:"rgba(255,255,255,0.4)" }} fontSize={12} /><Tooltip contentStyle={{ background:"rgba(4,8,20,0.97)", border:"1px solid rgba(245,158,11,0.2)", borderRadius:10, fontSize:12 }} /><Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={false} /><Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} dot={false} /></LineChart>
          </ResponsiveContainer>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {data.bySpecialization?.length > 0 && (
          <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid rgba(255,255,255,0.07)', padding:20, overflow:'hidden' }}>
            <h3 style={{ margin: '0 0 16px' }}>By Specialization</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart><Pie data={data.bySpecialization} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={e => e.name}>{data.bySpecialization.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ background:"rgba(4,8,20,0.97)", border:"1px solid rgba(245,158,11,0.2)", borderRadius:10, fontSize:12 }} /></PieChart>
            </ResponsiveContainer>
          </div>
        )}
        {data.byStatus?.length > 0 && (
          <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid rgba(255,255,255,0.07)', padding:20, overflow:'hidden' }}>
            <h3 style={{ margin: '0 0 16px' }}>By Status</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.byStatus} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" /><XAxis type="number" stroke="rgba(255,255,255,0)" tick={{ fontSize:11, fill:"rgba(255,255,255,0.4)" }} fontSize={12} /><YAxis type="category" dataKey="status" stroke="rgba(255,255,255,0)" tick={{ fontSize:11, fill:"rgba(255,255,255,0.4)" }} fontSize={12} width={90} /><Tooltip contentStyle={{ background:"rgba(4,8,20,0.97)", border:"1px solid rgba(245,158,11,0.2)", borderRadius:10, fontSize:12 }} /><Bar dataKey="count" fill="#6366f1" radius={[0,4,4,0]} /></BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid rgba(255,255,255,0.07)', padding:20, overflow:'hidden' }}>
        <h3 style={{ margin: '0 0 16px' }}>Booking Heatmap</h3>
        <HeatmapCalendar data={data.heatmap || {}} />
      </div>
    </div>
  );
};
export default AdminAnalytics;
