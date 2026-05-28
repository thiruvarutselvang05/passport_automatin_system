import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import SkeletonLoader from '../components/common/SkeletonLoader';

const PrescriptionPage = () => {
  const { user } = useAuth();
  const isProvider = user?.role === 'PROVIDER';

  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [appointments, setAppointments]   = useState([]);
  const [showForm, setShowForm]           = useState(false);
  const [form, setForm] = useState({ appointmentId:'', patientName:'', medications:'', notes:'' });
  const [submitting, setSubmitting]       = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [rxRes, apptRes] = await Promise.allSettled([
          api.get('/documents'),
          isProvider
            ? api.get('/appointments/provider?filter=completed')
            : api.get('/user/appointments?filter=completed'),
        ]);
        if (rxRes.status === 'fulfilled') {
          const d = rxRes.value.data;
          setPrescriptions(Array.isArray(d) ? d : (d?.content || []));
        }
        if (apptRes.status === 'fulfilled') {
          const d = apptRes.value.data;
          setAppointments(Array.isArray(d) ? d : (d?.content || []));
        }
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [isProvider]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.patientName || !form.medications) { toast.error('Fill required fields'); return; }
    setSubmitting(true);
    try {
      const body = {
        type: 'PRESCRIPTION',
        title: `Prescription — ${form.patientName}`,
        content: form.medications,
        notes: form.notes,
        patientName: form.patientName,
      };
      const apptId = form.appointmentId || 'general';
      const res = await api.post(`/documents/${apptId}`, body);
      setPrescriptions(prev => [res.data, ...prev]);
      setForm({ appointmentId:'', patientName:'', medications:'', notes:'' });
      setShowForm(false);
      toast.success('Prescription saved! Patient notified.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save prescription');
    } finally { setSubmitting(false); }
  };

  const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : '';

  return (
    <div className="page-content">
      <BackButton />
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div>
          <h1 style={{ margin:'0 0 4px' }}>Prescriptions 💊</h1>
          <p style={{ color:'var(--text-muted)', margin:0 }}>
            {isProvider ? 'Manage prescriptions for your patients' : 'Your medical prescriptions'}
          </p>
        </div>
        {isProvider && (
          <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#10b981,#06b6d4)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s" }} onClick={() => setShowForm(s => !s)}>
            {showForm ? '✕ Close' : '+ New Prescription'}
          </button>
        )}
      </div>

      {/* Provider: New prescription form */}
      {isProvider && showForm && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", padding:24, marginBottom:24, border:'1px solid #10b981'  }}>
          <h3 style={{ margin:'0 0 16px' }}>Create Prescription</h3>
          <form onSubmit={submit}>
            {appointments.length > 0 && (
              <div style={{ marginBottom:14 }}>
                <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Link to Appointment (optional)</label>
                <select style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.appointmentId}
                  onChange={e => {
                    const a = appointments.find(x => x.id === e.target.value);
                    setForm(f => ({ ...f, appointmentId: e.target.value, patientName: a?.patientName || f.patientName }));
                  }}>
                  <option value="">— Select appointment —</option>
                  {appointments.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.patientName} — {fmtDate(a.startTime)}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Patient Name *</label>
              <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.patientName} required
                onChange={e => setForm(f => ({ ...f, patientName: e.target.value }))} />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Medications * (one per line)</label>
              <textarea style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} rows={4} required value={form.medications}
                placeholder="e.g. Metformin 500mg – twice daily after meals"
                onChange={e => setForm(f => ({ ...f, medications: e.target.value }))} />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Notes / Instructions</label>
              <textarea style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} rows={2} value={form.notes}
                placeholder="Special instructions, follow-up date..."
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button type="button" style={{ padding:"9px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"rgba(255,255,255,0.6)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }} onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" style={{ padding:"10px 22px", background:"linear-gradient(135deg,#10b981,#06b6d4)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s" }} disabled={submitting}>
                {submitting ? 'Saving...' : '💊 Save Prescription'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Prescription list */}
      {loading ? <SkeletonLoader count={3} /> : prescriptions.length === 0 ? (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding:48, textAlign:'center'  }}>
          <div style={{ fontSize:52, marginBottom:14 }}>💊</div>
          <h3 style={{ marginBottom:8 }}>No prescriptions yet</h3>
          <p style={{ color:'var(--text-muted)' }}>
            {isProvider ? 'Create a prescription after a completed appointment.'
                        : 'Your doctor\'s prescriptions will appear here.'}
          </p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {prescriptions.map(rx => (
            <div key={rx.id} style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding:20  }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:8 }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:16, marginBottom:4 }}>
                    {rx.title || `Prescription — ${fmtDate(rx.createdAt)}`}
                  </div>
                  <div style={{ fontSize:13, color:'var(--text-muted)', marginBottom:8 }}>
                    {fmtDate(rx.createdAt)} {rx.patientName ? `· Patient: ${rx.patientName}` : ''}
                  </div>
                  {rx.content && (
                    <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:8, padding:'8px 12px', fontSize:13 }}>
                      {rx.content.split('\n').filter(Boolean).map((m, i) => (
                        <div key={i} style={{ marginBottom:2 }}>💊 {m}</div>
                      ))}
                    </div>
                  )}
                  {rx.notes && (
                    <div style={{ marginTop:8, fontSize:13, color:'var(--text-muted)', fontStyle:'italic' }}>
                      📝 {rx.notes}
                    </div>
                  )}
                </div>
                <span style={{ background:'rgba(16,185,129,0.1)', color:'#10b981',
                  padding:'3px 10px', borderRadius:20, fontSize:12, fontWeight:600 }}>
                  Active
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default PrescriptionPage;
