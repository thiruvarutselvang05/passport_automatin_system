import React, { useState } from 'react';
import BackButton from '../components/common/BackButton';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ProgressStepper from '../components/common/ProgressStepper';
import { formatDate, handleApiError } from '../utils/helpers';
import toast from 'react-hot-toast';

const FREQS = [{ v:'WEEKLY', l:'Weekly' },{ v:'BIWEEKLY', l:'Every 2 Weeks' },{ v:'MONTHLY', l:'Monthly' }];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const RecurringBooking = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ providerId: '', frequency: 'WEEKLY', dayOfWeek: 1, time: '09:00', occurrences: 4, notes: '' });
  const [providers, setProviders] = useState([]);
  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(false);
  const [provSearch, setProvSearch] = useState('');

  const searchProviders = async (q) => {
    setProvSearch(q);
    if (q.length < 2) return;
    try { const r = await api.get(`/providers?search=${q}&size=8`); setProviders(r.data?.content || r.data || []); }
    catch {}
  };

  const generatePreview = async () => {
    try {
      const r = await api.post('/appointments/recurring/preview', form);
      setPreview(r.data || []);
      setStep(3);
    } catch { toast.error('Failed to generate preview'); }
  };

  const confirmBooking = async () => {
    setLoading(true);
    try {
      await api.post('/appointments/recurring', form);
      toast.success(`${form.occurrences} appointments booked!`);
      navigate('/dashboard/appointments');
    } catch (err) { toast.error(handleApiError(err)); } finally { setLoading(false); }
  };

  const steps = ['Choose Provider', 'Set Schedule', 'Preview & Confirm'];

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton />
      <h1 style={{ margin: '0 0 8px' }}>Recurring Appointment 🔄</h1>
      <p style={{ color: 'var(--text-muted)', margin: '0 0 24px' }}>Book repeated appointments on a regular schedule</p>
      <ProgressStepper steps={steps} currentStep={step} />

      {step === 1 && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 24, marginTop: 24  }}>
          <h3 style={{ margin: '0 0 16px' }}>Search Provider</h3>
          <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={provSearch} onChange={e => searchProviders(e.target.value)} placeholder="Type provider name or specialization..." />
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {providers.map(p => (
              <div key={p.id} onClick={() => { setForm(f => ({...f, providerId: p.id})); setProvSearch(p.firstName + ' ' + p.lastName); setProviders([]); }}
                style={{ padding: '12px 16px', borderRadius: 10, border: `2px solid ${form.providerId === p.id ? '#10b981' : 'rgba(255,255,255,0.07)'}`, cursor: 'pointer', transition: 'border-color .15s', background: form.providerId === p.id ? '#10b98115' : 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 16 }}>{p.firstName?.[0]}{p.lastName?.[0]}</div>
                <div><div style={{ fontWeight: 600 }}>Dr. {p.firstName} {p.lastName}</div><div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{p.specialization} · ⭐{(p.rating||4.5).toFixed(1)}</div></div>
              </div>
            ))}
          </div>
          {form.providerId && <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#10b981,#06b6d4)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s", marginTop: 20, width: '100%' }} onClick={() => setStep(2)}>Next: Set Schedule →</button>}
        </div>
      )}

      {step === 2 && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 24, marginTop: 24  }}>
          <h3 style={{ margin: '0 0 20px' }}>Schedule Settings</h3>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Frequency</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {FREQS.map(f => (
                <button key={f.v} type="button" onClick={() => setForm(x => ({...x, frequency: f.v}))}
                  style={{ flex: 1, padding: '10px', borderRadius: 10, border: '2px solid', borderColor: form.frequency === f.v ? '#10b981' : 'rgba(255,255,255,0.07)', background: form.frequency === f.v ? '#10b98115' : 'transparent', color: form.frequency === f.v ? '#10b981' : 'var(--text)', cursor: 'pointer', fontWeight: form.frequency === f.v ? 600 : 400, fontSize: 13 }}>
                  {f.l}
                </button>
              ))}
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Day of Week</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {DAYS.map((d, i) => (
                <button key={i} type="button" onClick={() => setForm(f => ({...f, dayOfWeek: i}))}
                  style={{ width: 44, height: 44, borderRadius: 10, border: '2px solid', borderColor: form.dayOfWeek === i ? '#10b981' : 'rgba(255,255,255,0.07)', background: form.dayOfWeek === i ? '#10b981' : 'transparent', color: form.dayOfWeek === i ? '#fff' : 'var(--text-muted)', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Preferred Time</label>
              <input type="time" style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.time} onChange={e => setForm(f => ({...f, time: e.target.value}))} />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Number of Sessions</label>
              <input type="number" style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.occurrences} onChange={e => setForm(f => ({...f, occurrences: Math.min(52, Math.max(1, Number(e.target.value)))}))} min={1} max={52} />
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Notes (optional)</label>
            <textarea style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} rows={2} value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} placeholder="Ongoing physiotherapy, follow-up care..." />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button style={{ padding:"9px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"rgba(255,255,255,0.6)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }} onClick={() => setStep(1)}>← Back</button>
            <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#10b981,#06b6d4)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s", flex: 1 }} onClick={generatePreview}>Preview Appointments →</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 24, marginTop: 24  }}>
          <h3 style={{ margin: '0 0 16px' }}>📅 Appointment Preview</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16 }}>{preview.length} appointments will be booked:</p>
          <div style={{ maxHeight: 280, overflowY: 'auto', marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {preview.map((p, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 10 }}>
                <span style={{ fontSize: 20 }}>📅</span>
                <div><div style={{ fontWeight: 600, fontSize: 14 }}>{formatDate(p.date)}</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.time}</div></div>
                <span style={{ marginLeft: 'auto', padding: '2px 8px', borderRadius: 20, fontSize: 11, background: 'rgba(99,102,241,.12)', color: '#10b981' }}>#{i+1}</span>
              </div>
            ))}
          </div>
          <div style={{ padding: '12px 16px', background: '#10b98115', borderRadius: 10, marginBottom: 20, fontSize: 14 }}>
            💡 If a slot is unavailable, the system will find the nearest available time
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button style={{ padding:"9px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"rgba(255,255,255,0.6)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }} onClick={() => setStep(2)}>← Modify</button>
            <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#10b981,#06b6d4)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s", flex: 1 }} onClick={confirmBooking} disabled={loading}>{loading ? 'Booking...' : `✓ Confirm ${form.occurrences} Appointments`}</button>
          </div>
        </div>
      )}
    </div>
  );
};
export default RecurringBooking;
