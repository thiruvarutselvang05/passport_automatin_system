import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import ConfettiEffect from '../components/common/ConfettiEffect';
import SkeletonLoader from '../components/common/SkeletonLoader';
import BackButton from '../components/common/BackButton';

const QRCheckinPage = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [selected, setSelected]         = useState(null);
  const [checking, setChecking]         = useState(false);
  const [checked, setChecked]           = useState({});
  const [confetti, setConfetti]         = useState(false);

  useEffect(() => {
    api.get('/user/appointments?filter=upcoming')
      .then(r => {
        const d = r.data;
        const apts = Array.isArray(d) ? d : (d?.content || []);
        const confirmed = apts.filter(a => a.status === 'CONFIRMED');
        setAppointments(confirmed);
        if (confirmed.length > 0) setSelected(confirmed[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const doCheckin = async () => {
    if (!selected) return;
    setChecking(true);
    try {
      await api.post(`/appointments/${selected.id}/checkin`);
      setChecked(prev => ({ ...prev, [selected.id]: true }));
      setConfetti(true);
      toast.success(`✅ Checked in for ${selected.providerName || 'your appointment'}!`, { duration: 4000 });
      setTimeout(() => setConfetti(false), 4000);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error;
      if (msg?.includes('Already checked in') || err.response?.status === 409) {
        setChecked(prev => ({ ...prev, [selected.id]: true }));
        toast.success('Already checked in ✅');
      } else {
        toast.error(msg || 'Check-in failed. Please try again.');
      }
    } finally { setChecking(false); }
  };

  const fmt = (dt) => {
    if (!dt) return '';
    const d = new Date(dt);
    return d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' })
         + ' at ' + d.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
  };

  if (loading) return <div className="page-content"><BackButton /><SkeletonLoader count={3} /></div>;

  return (
    <div className="page-content">
      <ConfettiEffect trigger={confetti} />
      <h1 style={{ margin:'0 0 4px' }}>QR Check-In 📱</h1>
      <p style={{ color:'var(--text-muted)', margin:'0 0 24px' }}>Check in to your upcoming appointments</p>

      {appointments.length === 0 ? (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding:48, textAlign:'center'  }}>
          <div style={{ fontSize:52, marginBottom:14 }}>📭</div>
          <h3 style={{ marginBottom:8 }}>No upcoming appointments</h3>
          <p style={{ color:'var(--text-muted)', marginBottom:20 }}>You need a confirmed appointment to check in</p>
          <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#00d4ff,#6366f1)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #00d4ff35", transition:"all .2s" }} onClick={() => navigate('/dashboard/book')}>Book Appointment</button>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
          {/* Appointment list */}
          <div>
            <h3 style={{ margin:'0 0 12px' }}>Select Appointment</h3>
            {appointments.map(a => (
              <div key={a.id} onClick={() => setSelected(a)}
                style={{ borderRadius:16, background: selected?.id===a.id ? '#00d4ff15' : 'rgba(14,20,32,0.85)', backdropFilter:"blur(16px)", padding:16, marginBottom:10, cursor:'pointer', border:`2px solid ${selected?.id===a.id ? '#00d4ff' : 'rgba(255,255,255,0.07)' }` }}>
                <div style={{ fontWeight:700, marginBottom:4 }}>
                  {checked[a.id] ? '✅ ' : ''}{a.providerName || `Appointment #${a.bookingReference || a.id?.slice(-6)}`}
                </div>
                <div style={{ fontSize:13, color:'var(--text-muted)' }}>{fmt(a.startTime)}</div>
                <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:2 }}>Ref: {a.bookingReference || a.id?.slice(-8)}</div>
              </div>
            ))}
          </div>

          {/* QR display */}
          {selected && (
            <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)", padding:28, textAlign:'center' }}>
              <h3 style={{ margin:'0 0 20px' }}>Your Check-In Code</h3>

              {/* QR-like display */}
              <div style={{ margin:'0 auto 20px', width:180, height:180, background:'#fff',
                border:'2px solid rgba(255,255,255,0.07)', borderRadius:12, display:'flex',
                alignItems:'center', justifyContent:'center', flexDirection:'column',
                boxShadow:'0 4px 20px rgba(0,0,0,0.1)' }}>
                {checked[selected.id] ? (
                  <>
                    <div style={{ fontSize:64 }}>✅</div>
                    <div style={{ fontSize:14, fontWeight:700, color:'#10b981', marginTop:8 }}>Checked In!</div>
                  </>
                ) : (
                  <>
                    {/* Simple visual QR placeholder */}
                    <div style={{ fontSize:13, fontWeight:700, color:'#1e293b', textAlign:'center', padding:'0 12px' }}>
                      <div style={{ fontSize:10, letterSpacing:1, color:'#64748b', marginBottom:6 }}>APPOINTMENT ID</div>
                      <div style={{ fontSize:16, fontFamily:'monospace', fontWeight:900 }}>
                        {(selected.bookingReference || selected.id?.slice(-8) || '').toUpperCase()}
                      </div>
                      <div style={{ width:120, height:120, margin:'12px auto 0',
                        backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Crect width='120' height='120' fill='white'/%3E%3Crect x='10' y='10' width='30' height='30' fill='%23000'/%3E%3Crect x='80' y='10' width='30' height='30' fill='%23000'/%3E%3Crect x='10' y='80' width='30' height='30' fill='%23000'/%3E%3Crect x='15' y='15' width='20' height='20' fill='white'/%3E%3Crect x='85' y='15' width='20' height='20' fill='white'/%3E%3Crect x='15' y='85' width='20' height='20' fill='white'/%3E%3Crect x='50' y='10' width='10' height='10' fill='%23000'/%3E%3Crect x='50' y='30' width='10' height='10' fill='%23000'/%3E%3Crect x='10' y='50' width='10' height='10' fill='%23000'/%3E%3Crect x='30' y='50' width='20' height='10' fill='%23000'/%3E%3Crect x='60' y='50' width='20' height='10' fill='%23000'/%3E%3Crect x='90' y='50' width='20' height='10' fill='%23000'/%3E%3Crect x='50' y='80' width='10' height='30' fill='%23000'/%3E%3Crect x='70' y='70' width='10' height='10' fill='%23000'/%3E%3Crect x='80' y='80' width='10' height='10' fill='%23000'/%3E%3Crect x='100' y='70' width='10' height='40' fill='%23000'/%3E%3C/svg%3E")`,
                        backgroundSize:'cover' }} />
                    </div>
                  </>
                )}
              </div>

              <div style={{ marginBottom:16, fontSize:14 }}>
                <div style={{ fontWeight:700 }}>{selected.providerName || 'Your Provider'}</div>
                <div style={{ color:'var(--text-muted)', fontSize:13 }}>{fmt(selected.startTime)}</div>
              </div>

              {!checked[selected.id] ? (
                <button onClick={doCheckin} disabled={checking}
                  style={{ width:'100%', padding:'12px 0', fontSize:16, fontWeight:700, background:"linear-gradient(135deg,#00d4ff,#6366f1)", border:"none", borderRadius:10, color:"#fff", cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #00d4ff35", transition:"all .2s" }}>
                  {checking ? '⏳ Checking in...' : '✓ Check In Now'}
                </button>
              ) : (
                <div style={{ background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.3)',
                  borderRadius:10, padding:'14px 20px', color:'#10b981', fontWeight:700 }}>
                  ✅ Successfully Checked In!
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default QRCheckinPage;
