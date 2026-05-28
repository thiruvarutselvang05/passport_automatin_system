import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import SkeletonLoader from '../components/common/SkeletonLoader';
import BackButton from '../components/common/BackButton';

const VideoConsultPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [showAdd, setShowAdd]           = useState(null); // appointmentId
  const [form, setForm]                 = useState({ platform:'zoom', link:'', notes:'' });
  const [saving, setSaving]             = useState(false);

  useEffect(() => {
    // Get confirmed appointments that could have video links
    api.get('/user/appointments?filter=upcoming')
      .then(r => {
        const d = r.data;
        setAppointments(Array.isArray(d) ? d : (d?.content || []));
      })
      .catch(() => setAppointments([]))
      .finally(() => setLoading(false));
  }, []);

  const saveVideoLink = async (aptId) => {
    if (!form.link.trim()) { toast.error('Enter a meeting link'); return; }
    setSaving(true);
    try {
      await api.put(`/documents/appointments/${aptId}/link`, { videoLink: form.link, platform: form.platform, notes: form.notes });
      setAppointments(prev => prev.map(a => a.id === aptId ? { ...a, videoLink: form.link } : a));
      setShowAdd(null);
      setForm({ platform:'zoom', link:'', notes:'' });
      toast.success('Video link saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save video link');
    } finally { setSaving(false); }
  };

  const join = (link, platform) => {
    if (!link) { toast.error('No meeting link available'); return; }
    window.open(link, '_blank');
    toast.success(`Joining ${platform} meeting...`, { icon:'📹' });
  };

  const fmt = (dt) => {
    if (!dt) return '';
    const d = new Date(dt);
    return d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' })
         + ' at ' + d.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
  };

  const PLATFORMS = [
    { id:'zoom',  name:'Zoom',         icon:'🔵' },
    { id:'meet',  name:'Google Meet',   icon:'🟢' },
    { id:'teams', name:'MS Teams',      icon:'🟣' },
  ];

  if (loading) return <div className="page-content"><SkeletonLoader count={3} /></div>;

  return (
    <div className="page-content">
      <BackButton />
      <h1 style={{ margin:'0 0 4px' }}>Video Consultations 📹</h1>
      <p style={{ color:'var(--text-muted)', margin:'0 0 24px' }}>Join or manage your video appointments</p>

      {appointments.length === 0 ? (
        <div className="card" style={{ padding:48, textAlign:'center' }}>
          <div style={{ fontSize:52, marginBottom:14 }}>📹</div>
          <h3 style={{ marginBottom:8 }}>No upcoming appointments</h3>
          <p style={{ color:'var(--text-muted)' }}>Book a video consultation from the provider's page</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {appointments.map(a => {
            const isOpen = showAdd === a.id;
            return (
              <div key={a.id} className="card" style={{ padding:20 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:12 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:16, marginBottom:4 }}>
                      {a.providerName || `Appointment #${a.bookingReference || a.id?.slice(-6)}`}
                    </div>
                    <div style={{ fontSize:13, color:'var(--text-muted)', marginBottom:4 }}>{fmt(a.startTime)}</div>
                    {a.videoLink && (
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:8 }}>
                        <span style={{ fontSize:12, background:'rgba(16,185,129,0.1)', color:'#10b981',
                          padding:'2px 8px', borderRadius:12, fontWeight:600 }}>Video Link Ready</span>
                        <button onClick={() => { navigator.clipboard?.writeText(a.videoLink); toast.success('Link copied!'); }}
                          style={{ background:'none', border:'none', cursor:'pointer', fontSize:12, color:'var(--text-muted)' }}>
                          📋 Copy
                        </button>
                      </div>
                    )}
                  </div>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    {a.videoLink ? (
                      <button onClick={() => join(a.videoLink, "Video")}
                        style={{ padding:"8px 20px", background:"linear-gradient(135deg,#00d4ff,#6366f1)", border:"none", borderRadius:9, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px rgba(0,212,255,0.35)" }}>
                        📹 Join Meeting
                      </button>
                    ) : (
                      <button onClick={() => setShowAdd(isOpen ? null : a.id)}
                        style={{ padding:"8px 16px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:9, color:"rgba(255,255,255,0.55)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }}>
                        {isOpen ? "✕ Cancel" : "+ Add Video Link"}
                      </button>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div style={{ marginTop:16, paddingTop:16, borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                    <h4 style={{ margin:'0 0 12px' }}>Add Meeting Link</h4>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginBottom:12 }}>
                      {PLATFORMS.map(p => (
                        <button key={p.id} onClick={() => setForm(f => ({ ...f, platform: p.id }))}
                          style={{ padding:'8px 12px', borderRadius:8, border:`2px solid ${form.platform===p.id ? 'var(--primary)' : 'var(--border)'}`,
                            background: form.platform===p.id ? 'var(--primary-light)' : 'transparent',
                            cursor:'pointer', fontSize:13, fontWeight: form.platform===p.id ? 700 : 400 }}>
                          {p.icon} {p.name}
                        </button>
                      ))}
                    </div>
                    <div style={{ marginBottom:12 }}>
                      <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Meeting Link *</label>
                      <input value={form.link} style={{ width:"100%", padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(0,212,255,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"}
                        onChange={e => setForm(f => ({ ...f, link: e.target.value }))}
                        placeholder={`Paste ${PLATFORMS.find(p=>p.id===form.platform)?.name} meeting link`} />
                    </div>
                    <div style={{ marginBottom:12 }}>
                      <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Notes (optional)</label>
                      <input value={form.notes} style={{ width:"100%", padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(0,212,255,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"}
                        onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                        placeholder="Passcode, waiting room instructions..." />
                    </div>
                    <button onClick={() => saveVideoLink(a.id)} disabled={saving}
                      style={{ padding:"10px 24px", background:"linear-gradient(135deg,#00d4ff,#6366f1)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:14, cursor:saving?"not-allowed":"pointer", opacity:saving?0.7:1, fontFamily:"inherit", boxShadow:"0 4px 14px rgba(0,212,255,0.35)" }}>
                      {saving ? "Saving…" : "💾 Save Link"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default VideoConsultPage;
