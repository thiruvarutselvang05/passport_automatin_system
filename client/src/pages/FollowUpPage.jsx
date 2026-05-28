import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import SkeletonLoader from '../components/common/SkeletonLoader';
import BackButton from '../components/common/BackButton';

const FollowUpPage = () => {
  const navigate = useNavigate();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [dismissed, setDismissed]     = useState([]);

  useEffect(() => {
    api.get('/appointments/my/stats').then(() => {}).catch(() => {});
    // Get completed appointments that suggest follow-up
    api.get('/user/appointments?filter=completed')
      .then(r => {
        const d = r.data;
        const apts = Array.isArray(d) ? d : (d?.content || []);
        const withFollowup = apts.filter(a => a.followUpSuggested);
        setSuggestions(withFollowup);
      })
      .catch(() => setSuggestions([]))
      .finally(() => setLoading(false));
  }, []);

  const dismiss = (id) => {
    setDismissed(prev => [...prev, id]);
    setSuggestions(prev => prev.filter(s => s.id !== id));
    toast.success('Reminder dismissed');
  };

  const bookFollowUp = (apt) => {
    navigate(`/dashboard/book?providerId=${apt.providerId}`);
  };

  if (loading) return <div className="page-content"><BackButton /><SkeletonLoader count={3} /></div>;

  return (
    <div className="page-content">
      <h1 style={{ margin:'0 0 4px' }}>Follow-Up Reminders 🔄</h1>
      <p style={{ color:'var(--text-muted)', margin:'0 0 24px' }}>
        Appointments that suggest a follow-up visit
      </p>

      {suggestions.length === 0 ? (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding:48, textAlign:'center'  }}>
          <div style={{ fontSize:52, marginBottom:14 }}>🎉</div>
          <h3 style={{ marginBottom:8 }}>All caught up!</h3>
          <p style={{ color:'var(--text-muted)', marginBottom:20 }}>
            No follow-up appointments suggested right now.
          </p>
          <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#f59e0b,#f97316)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #f59e0b35", transition:"all .2s" }} onClick={() => navigate('/dashboard/appointments')}>
            View All Appointments
          </button>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {suggestions.map(apt => (
<div key={apt.id} style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", padding:20, border:'1px solid rgba(99,102,241,0.3)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:12 }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:16, marginBottom:4 }}>
                    {apt.providerName || 'Your Provider'}
                  </div>
                  <div style={{ color:'var(--text-muted)', fontSize:13, marginBottom:8 }}>
                    Last visit: {apt.startTime ? new Date(apt.startTime).toLocaleDateString('en-IN') : 'N/A'}
                  </div>
                  <div style={{ background:'rgba(99,102,241,0.08)', borderRadius:8, padding:'8px 12px',
                    fontSize:13, color:'#6366f1', display:'inline-block' }}>
                    🔄 Follow-up suggested by provider
                  </div>
                </div>
                <div style={{ display:'flex', gap:8, flexShrink:0 }}>
                  <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#f59e0b,#f97316)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #f59e0b35", transition:"all .2s" }} onClick={() => bookFollowUp(apt)}>
                    Book Follow-up
                  </button>
                  <button style={{ padding:"9px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"rgba(255,255,255,0.6)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }} onClick={() => dismiss(apt.id)}>
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default FollowUpPage;
