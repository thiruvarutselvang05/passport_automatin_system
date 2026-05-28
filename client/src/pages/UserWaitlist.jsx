import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDateTime, handleApiError } from '../utils/helpers';
import StatusBadge from '../components/common/StatusBadge';
import SkeletonLoader from '../components/common/SkeletonLoader';
import toast from 'react-hot-toast';

const SPECS = ['General Medicine','Cardiology','Dermatology','Neurology','Orthopedics','Pediatrics','Psychiatry'];
const TIMES = [
  { v:'morning',   l:'Morning (9AM–12PM)'  },
  { v:'afternoon', l:'Afternoon (12PM–4PM)' },
  { v:'evening',   l:'Evening (4PM–8PM)'   },
  { v:'any',       l:'Any time'            },
];

const iStyle = {
  width:'100%', padding:'11px 14px', background:'rgba(8,14,28,0.8)',
  border:'1px solid rgba(255,255,255,0.1)', borderRadius:10,
  color:'var(--text)', fontSize:14, outline:'none', fontFamily:'inherit',
  boxSizing:'border-box', transition:'border-color .2s',
};
const iFocus = e => (e.target.style.borderColor = 'rgba(0,212,255,0.5)');
const iBlur  = e => (e.target.style.borderColor = 'rgba(255,255,255,0.1)');
const Lbl = ({ c }) => <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:7 }}>{c}</label>;

const UserWaitlist = () => {
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [adding, setAdding]     = useState(false);
  const [removing, setRemoving] = useState(null);
  const [form, setForm] = useState({ providerId:'', specialization:'General Medicine', preferredDate:'', preferredTime:'morning', notes:'' });
  const setF = (k,v) => setForm(f => ({ ...f, [k]:v }));

  useEffect(() => {
    api.get('/waitlist/user')
      .then(r => setWaitlist(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const add = async () => {
    if (!form.specialization) { toast.error('Select a specialization'); return; }
    setAdding(true);
    try {
      const res = await api.post('/waitlist', form);
      setWaitlist(prev => [res.data, ...prev]);
      toast.success("Added to waitlist! We'll notify you when a slot opens.");
      setShowForm(false);
      setForm({ providerId:'', specialization:'General Medicine', preferredDate:'', preferredTime:'morning', notes:'' });
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setAdding(false); }
  };

  const remove = async (id) => {
    setRemoving(id);
    try {
      await api.delete(`/waitlist/${id}`);
      setWaitlist(prev => prev.filter(w => w.id !== id));
      toast.success('Removed from waitlist');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setRemoving(null); }
  };

  return (
    <div className="page-content" style={{ maxWidth: '100%' }}>
      <BackButton />
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
            <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#8b5cf6,#6366f1)', borderRadius:2, boxShadow:'0 0 10px rgba(139,92,246,0.5)' }} />
            <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>Waitlist</h1>
          </div>
          <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>Get notified the moment your preferred slot opens up</p>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          style={{ padding:'9px 20px', background: showForm ? 'rgba(239,68,68,0.1)' : 'linear-gradient(135deg,#8b5cf6,#6366f1)', border: showForm ? '1px solid rgba(239,68,68,0.3)' : 'none', borderRadius:10, color: showForm ? '#ef4444' : '#fff', fontWeight:700, fontSize:13, cursor:'pointer', boxShadow: showForm ? 'none' : '0 4px 16px rgba(139,92,246,0.35)', transition:'all .2s', fontFamily:'inherit' }}>
          {showForm ? '✕ Close' : '+ Join Waitlist'}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div style={{ borderRadius:18, background:'rgba(14,20,32,0.92)', border:'1px solid rgba(139,92,246,0.3)', backdropFilter:'blur(18px)', overflow:'hidden', marginBottom:22, animation:'fadeSlideUp .2s ease', boxShadow:'0 8px 40px rgba(0,0,0,0.35), 0 0 28px rgba(139,92,246,0.07)' }}>
          <div style={{ padding:'14px 22px', borderBottom:'1px solid rgba(139,92,246,0.12)', display:'flex', alignItems:'center', gap:9 }}>
            <div style={{ width:3, height:16, background:'#8b5cf6', borderRadius:2 }} />
            <h3 style={{ margin:0, fontSize:15, fontWeight:700 }}>Join Waitlist</h3>
          </div>
          <div style={{ padding:'20px 22px', display:'flex', flexDirection:'column', gap:14 }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <div>
                <Lbl c="Specialization" />
                <select value={form.specialization} onChange={e => setF('specialization',e.target.value)}
                  style={{ ...iStyle, cursor:'pointer' }} onFocus={iFocus} onBlur={iBlur}>
                  {SPECS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <Lbl c="Preferred Date (optional)" />
                <input type="date" value={form.preferredDate} onChange={e => setF('preferredDate',e.target.value)} min={new Date().toISOString().slice(0,10)} style={iStyle} onFocus={iFocus} onBlur={iBlur} />
              </div>
              <div>
                <Lbl c="Preferred Time" />
                <select value={form.preferredTime} onChange={e => setF('preferredTime',e.target.value)}
                  style={{ ...iStyle, cursor:'pointer' }} onFocus={iFocus} onBlur={iBlur}>
                  {TIMES.map(t => <option key={t.v} value={t.v}>{t.l}</option>)}
                </select>
              </div>
              <div>
                <Lbl c="Notes" />
                <input value={form.notes} onChange={e => setF('notes',e.target.value)} placeholder="Urgency, specific doctor, etc." style={iStyle} onFocus={iFocus} onBlur={iBlur} />
              </div>
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={() => setShowForm(false)}
                style={{ padding:'11px 20px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:11, color:'rgba(255,255,255,0.55)', fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                Cancel
              </button>
              <button onClick={add} disabled={adding}
                style={{ flex:1, padding:'11px', background:'linear-gradient(135deg,#8b5cf6,#6366f1)', border:'none', borderRadius:11, color:'#fff', fontWeight:700, fontSize:14, cursor:adding?'not-allowed':'pointer', opacity:adding?0.7:1, fontFamily:'inherit', boxShadow:'0 4px 16px rgba(139,92,246,0.4)', transition:'all .2s' }}
                onMouseEnter={e => { if(!adding) e.currentTarget.style.transform='translateY(-2px)'; }}
                onMouseLeave={e => e.currentTarget.style.transform=''}>
                {adding ? 'Adding…' : '⏳ Join Waitlist'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? <SkeletonLoader type="row" count={3} /> : waitlist.length === 0 ? (
        <div style={{ padding:'60px 24px', textAlign:'center', borderRadius:18, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.06)', backdropFilter:'blur(16px)' }}>
          <div style={{ fontSize:54, marginBottom:14, filter:'drop-shadow(0 0 14px rgba(139,92,246,0.4))' }}>⏳</div>
          <h3 style={{ margin:'0 0 10px', fontSize:18 }}>No waitlist entries</h3>
          <p style={{ color:'var(--text-muted)', margin:'0 0 22px', fontSize:14 }}>Join a waitlist to be notified instantly when your preferred slot opens</p>
          <button onClick={() => setShowForm(true)}
            style={{ padding:'11px 28px', background:'linear-gradient(135deg,#8b5cf6,#6366f1)', border:'none', borderRadius:11, color:'#fff', fontWeight:700, fontSize:14, cursor:'pointer', fontFamily:'inherit', boxShadow:'0 4px 18px rgba(139,92,246,0.4)' }}>
            Join Waitlist
          </button>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {waitlist.map((w, i) => (
            <div key={w.id}
              style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(16px)', border:'1px solid rgba(255,255,255,0.07)', padding:'18px 20px', display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:14, flexWrap:'wrap', transition:'all .22s', animation:`fadeSlideUp .3s ease ${i*0.05}s both` }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(139,92,246,0.3)'; e.currentTarget.style.boxShadow='0 4px 24px rgba(0,0,0,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'; e.currentTarget.style.boxShadow='none'; }}>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:15, marginBottom:8, display:'flex', alignItems:'center', gap:10 }}>
                  <span style={{ width:10, height:10, borderRadius:'50%', background:'#8b5cf6', boxShadow:'0 0 6px rgba(139,92,246,0.8)', display:'inline-block', flexShrink:0 }} />
                  {w.specialization || w.providerName || 'General'}
                </div>
                <div style={{ display:'flex', gap:16, flexWrap:'wrap', fontSize:12, color:'var(--text-muted)' }}>
                  {w.preferredDate && <span>📅 {formatDateTime(w.preferredDate)}</span>}
                  {w.preferredTime && <span>⏰ {w.preferredTime}</span>}
                  <span style={{ color:'#8b5cf6', fontWeight:600 }}>📍 #{w.position || 1} in queue</span>
                </div>
                {w.notes && (
                  <div style={{ marginTop:8, fontSize:12, color:'rgba(255,255,255,0.4)', fontStyle:'italic' }}>"{w.notes}"</div>
                )}
              </div>
              <div style={{ display:'flex', gap:8, alignItems:'center', flexShrink:0 }}>
                <StatusBadge status={w.status || 'PENDING'} />
                <button onClick={() => remove(w.id)} disabled={removing===w.id}
                  style={{ padding:'5px 12px', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.22)', borderRadius:8, color:'#ef4444', fontWeight:700, fontSize:11, cursor:removing===w.id?'not-allowed':'pointer', fontFamily:'inherit', transition:'background .2s', opacity:removing===w.id?0.6:1 }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(239,68,68,0.16)'}
                  onMouseLeave={e => e.currentTarget.style.background='rgba(239,68,68,0.08)'}>
                  {removing===w.id ? '…' : 'Remove'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <style>{`@keyframes fadeSlideUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
};

export default UserWaitlist;
