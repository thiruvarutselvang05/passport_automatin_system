import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ProviderCard from '../components/user/ProviderCard';

import SkeletonLoader from '../components/common/SkeletonLoader';
import useDebounce from '../hooks/useDebounce';

const UserBooking = () => {
  const navigate = useNavigate();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [spec, setSpec] = useState('');
  const dSearch = useDebounce(search, 400);

  const SPECS = ['All','Cardiology','Dermatology','General Medicine','Neurology','Orthopedics','Pediatrics','Psychiatry'];

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (dSearch) params.set('search', dSearch);
    if (spec && spec !== 'All') params.set('specialization', spec);
    api.get(`/providers?${params}`)
      .then(r => setProviders(r.data?.content || r.data || []))
      .catch(() => setProviders([]))
      .finally(() => setLoading(false));
  }, [dSearch, spec]);

  return (
    <div className="page-content">
      <BackButton />
      <div style={{ marginBottom:26 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
          <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#6366f1,#a855f7)', borderRadius:2, boxShadow:'0 0 10px rgba(99,102,241,0.5)' }} />
          <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>Book Appointment</h1>
        </div>
        <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>Find a provider and book your appointment in seconds</p>
      </div>
      <div style={{ display:'flex', gap:12, marginBottom:22, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ flex:1, minWidth:200, position:'relative' }}>
          <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:15, pointerEvents:'none' }}>🔍</span>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, specialization..."
            style={{ width:'100%', padding:'12px 14px 12px 40px', background:'rgba(14,20,32,0.85)', border:'1px solid rgba(99,102,241,0.2)', borderRadius:12, color:'var(--text)', fontSize:14, outline:'none', fontFamily:'inherit', boxSizing:'border-box', transition:'all .2s' }}
            onFocus={e => { e.target.style.borderColor='rgba(99,102,241,0.5)'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,0.1)'; }}
            onBlur={e => { e.target.style.borderColor='rgba(99,102,241,0.2)'; e.target.style.boxShadow='none'; }} />
        </div>
        <select value={spec} onChange={e => setSpec(e.target.value)}
          style={{ padding:'12px 14px', background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:12, color:'var(--text)', fontSize:13, fontFamily:'inherit', cursor:'pointer', outline:'none' }}>
          {SPECS.map(s => <option key={s}>{s}</option>)}
        </select>
        <button onClick={() => navigate('/dashboard/find')}
          style={{ padding:'12px 18px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, color:'rgba(255,255,255,0.6)', fontWeight:600, fontSize:13, cursor:'pointer', fontFamily:'inherit', transition:'all .2s', whiteSpace:'nowrap' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(99,102,241,0.4)'; e.currentTarget.style.color='#6366f1'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'; e.currentTarget.style.color='rgba(255,255,255,0.6)'; }}>
          🗺 Map View
        </button>
      </div>
      {loading ? <SkeletonLoader count={6} /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
          {providers.length === 0 ? (
            <div style={{ padding:'56px 24px', textAlign:'center', borderRadius:18, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.06)', gridColumn:'1/-1' }}>
              <div style={{ fontSize:48, marginBottom:14, filter:'drop-shadow(0 0 12px rgba(99,102,241,0.4))' }}>🔍</div>
              <h3 style={{ margin:'0 0 8px' }}>No providers found</h3>
              <p style={{ color:'var(--text-muted)', margin:0, fontSize:14 }}>Try adjusting your search or filters</p>
            </div>
          ) : providers.map(p => <ProviderCard key={p.id} provider={p} />)}
        </div>
      )}
    </div>
  );
};
export default UserBooking;
