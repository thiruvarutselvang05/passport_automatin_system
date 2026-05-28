import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDate, handleApiError } from '../utils/helpers';
import toast from 'react-hot-toast';

const iStyle = {
  width:'100%', padding:'11px 14px', background:'rgba(8,14,28,0.8)',
  border:'1px solid rgba(255,255,255,0.1)', borderRadius:10,
  color:'var(--text)', fontSize:14, outline:'none', fontFamily:'inherit',
  boxSizing:'border-box', transition:'border-color .2s',
};

const ProviderBlackout = () => {
  const [dates, setDates]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding]   = useState(false);
  const [removing, setRemoving] = useState(null);
  const [form, setForm]     = useState({ startDate:'', endDate:'', reason:'' });
  const setF = (k,v) => setForm(f => ({ ...f, [k]:v }));

  useEffect(() => {
    api.get('/provider/blackout')
      .then(r => { const d = r.data; setDates(Array.isArray(d) ? d : (d ? [d] : [])); })
      .catch(() => setDates([]))
      .finally(() => setLoading(false));
  }, []);

  const add = async () => {
    if (!form.startDate) { toast.error('Select a start date'); return; }
    setAdding(true);
    try {
      const res = await api.post('/provider/blackout', form);
      setDates(prev => [res.data, ...(Array.isArray(prev) ? prev : [])]);
      toast.success('Blackout date added');
      setForm({ startDate:'', endDate:'', reason:'' });
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setAdding(false); }
  };

  const remove = async (id) => {
    setRemoving(id);
    try {
      await api.delete(`/provider/blackout/${id}`);
      setDates(prev => prev.filter(d => d.id !== id));
      toast.success('Removed');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setRemoving(null); }
  };

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton />
      {/* Header */}
      <div style={{ marginBottom:26 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
          <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#ef4444,#f97316)', borderRadius:2, boxShadow:'0 0 10px rgba(239,68,68,0.5)' }} />
          <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>Blackout Dates</h1>
        </div>
        <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>Block dates when you are unavailable — patients cannot book during these periods</p>
      </div>

      {/* Add form */}
      <div style={{ borderRadius:18, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid rgba(239,68,68,0.2)', overflow:'hidden', marginBottom:18 }}>
        <div style={{ padding:'14px 22px', borderBottom:'1px solid rgba(239,68,68,0.1)', display:'flex', alignItems:'center', gap:9 }}>
          <div style={{ width:3, height:16, background:'#ef4444', borderRadius:2 }} />
          <h3 style={{ margin:0, fontSize:15, fontWeight:700 }}>Add Blackout Period</h3>
        </div>
        <div style={{ padding:'20px 22px', display:'flex', flexDirection:'column', gap:14 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            <div>
              <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:7 }}>Start Date *</label>
              <input type="date" value={form.startDate} onChange={e => setF('startDate', e.target.value)} style={iStyle}
                onFocus={e => { e.target.style.borderColor='rgba(239,68,68,0.5)'; }}
                onBlur={e  => { e.target.style.borderColor='rgba(255,255,255,0.1)'; }} />
            </div>
            <div>
              <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:7 }}>End Date (optional)</label>
              <input type="date" value={form.endDate} onChange={e => setF('endDate', e.target.value)} min={form.startDate} style={iStyle}
                onFocus={e => { e.target.style.borderColor='rgba(239,68,68,0.5)'; }}
                onBlur={e  => { e.target.style.borderColor='rgba(255,255,255,0.1)'; }} />
            </div>
          </div>
          <div>
            <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:7 }}>Reason (optional)</label>
            <input value={form.reason} onChange={e => setF('reason', e.target.value)} placeholder="Holiday, personal leave, conference…" style={iStyle}
              onFocus={e => { e.target.style.borderColor='rgba(239,68,68,0.5)'; }}
              onBlur={e  => { e.target.style.borderColor='rgba(255,255,255,0.1)'; }} />
          </div>
          <button onClick={add} disabled={adding}
            style={{ alignSelf:'flex-start', padding:'10px 26px', background:'linear-gradient(135deg,#ef4444,#dc2626)', border:'none', borderRadius:11, color:'#fff', fontWeight:700, fontSize:14, cursor:adding?'not-allowed':'pointer', opacity:adding?0.7:1, fontFamily:'inherit', boxShadow:'0 4px 16px rgba(239,68,68,0.35)', transition:'all .2s' }}
            onMouseEnter={e => { if(!adding) e.currentTarget.style.transform='translateY(-2px)'; }}
            onMouseLeave={e => e.currentTarget.style.transform=''}>
            {adding ? 'Adding…' : '+ Add Blackout'}
          </button>
        </div>
      </div>

      {/* Existing dates */}
      <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(16px)', border:'1px solid rgba(255,255,255,0.07)', overflow:'hidden' }}>
        <div style={{ padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.05)', display:'flex', alignItems:'center', gap:8 }}>
          <div style={{ width:3, height:16, background:'#f59e0b', borderRadius:2 }} />
          <h3 style={{ margin:0, fontSize:14, fontWeight:700 }}>Current Blackout Dates</h3>
          {!loading && <span style={{ marginLeft:'auto', fontSize:12, color:'rgba(255,255,255,0.35)', fontWeight:600 }}>{dates.length} period{dates.length !== 1 ? 's' : ''}</span>}
        </div>
        {loading ? (
          <div style={{ padding:'32px 20px', display:'flex', flexDirection:'column', gap:10 }}>
            {[1,2].map(i => <div key={i} style={{ height:52, borderRadius:10, background:'linear-gradient(90deg,rgba(255,255,255,0.03) 25%,rgba(255,255,255,0.07) 50%,rgba(255,255,255,0.03) 75%)', backgroundSize:'400% 100%', animation:'skelShimmer 1.4s ease infinite' }} />)}
          </div>
        ) : dates.length === 0 ? (
          <div style={{ padding:'44px 24px', textAlign:'center', color:'var(--text-muted)' }}>
            <div style={{ fontSize:42, marginBottom:10, filter:'drop-shadow(0 0 10px rgba(16,185,129,0.4))' }}>✅</div>
            <div style={{ fontSize:14, fontWeight:600, color:'#10b981', marginBottom:4 }}>Fully Available</div>
            <div style={{ fontSize:13 }}>No blackout dates — patients can book any available slot</div>
          </div>
        ) : (
          <div style={{ padding:'8px 0' }}>
            {dates.map((d, i) => (
              <div key={d.id}
                style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'13px 20px', borderBottom: i < dates.length-1 ? '1px solid rgba(255,255,255,0.04)' : 'none', transition:'background .15s', gap:12 }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(239,68,68,0.025)'}
                onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:34, height:34, borderRadius:10, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>🚫</div>
                  <div>
                    <div style={{ fontWeight:700, fontSize:14, marginBottom:2 }}>
                      {formatDate(d.startDate)}
                      {d.endDate && d.endDate !== d.startDate && <span style={{ color:'rgba(255,255,255,0.4)', fontWeight:400 }}> → {formatDate(d.endDate)}</span>}
                    </div>
                    {d.reason && <div style={{ fontSize:12, color:'rgba(255,255,255,0.4)' }}>{d.reason}</div>}
                  </div>
                </div>
                <button onClick={() => remove(d.id)} disabled={removing===d.id}
                  style={{ padding:'5px 14px', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.22)', borderRadius:8, color:'#ef4444', fontWeight:700, fontSize:12, cursor:removing===d.id?'not-allowed':'pointer', fontFamily:'inherit', transition:'background .2s', opacity:removing===d.id?0.6:1, flexShrink:0 }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(239,68,68,0.16)'}
                  onMouseLeave={e => e.currentTarget.style.background='rgba(239,68,68,0.08)'}>
                  {removing===d.id ? '…' : 'Remove'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderBlackout;
