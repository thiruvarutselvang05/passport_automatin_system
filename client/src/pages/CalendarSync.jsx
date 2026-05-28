import React, { useState } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import toast from 'react-hot-toast';

const CalendarSync = () => {
  const [connected, setConnected] = useState({ google: false, apple: false, outlook: false });
  const [loading, setLoading] = useState('');
  const [icalLink, setIcalLink] = useState('');

  const connect = async (provider) => {
    setLoading(provider);
    try {
      if (provider === 'google') {
        const r = await api.get('/calendar/google/auth-url');
        window.open(r.data.url, '_blank', 'width=500,height=600');
        setTimeout(() => { setConnected(c => ({...c, google: true})); toast.success('Google Calendar connected!'); }, 2000);
      } else if (provider === 'outlook') {
        const r = await api.get('/calendar/outlook/auth-url');
        window.open(r.data.url, '_blank', 'width=500,height=600');
        setTimeout(() => { setConnected(c => ({...c, outlook: true})); toast.success('Outlook Calendar connected!'); }, 2000);
      } else if (provider === 'ical') {
        const r = await api.get('/calendar/ical-link');
        setIcalLink(r.data.url);
      }
    } catch { toast.error(`Failed to connect ${provider}`); } finally { setLoading(''); }
  };

  const disconnect = async (provider) => {
    try { await api.delete(`/calendar/${provider}`); setConnected(c => ({...c, [provider]: false})); toast.success('Disconnected'); }
    catch { toast.error('Disconnect failed'); }
  };

  const exportAll = async () => {
    try {
      const r = await api.get('/calendar/export', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([r.data]));
      const a = document.createElement('a'); a.href = url; a.download = 'appointments.ics'; a.click();
      toast.success('Calendar exported!');
    } catch { toast.error('Export failed'); }
  };

  const PROVIDERS = [
    { id:'google', icon:'📅', name:'Google Calendar', desc:'Sync appointments with Google Calendar', color:'#4285f4' },
    { id:'outlook', icon:'📆', name:'Outlook / Office 365', desc:'Sync with Microsoft Outlook calendar', color:'#0078d4' },
    { id:'apple', icon:'🍎', name:'Apple Calendar', desc:'Subscribe via iCal link for Apple Calendar', color:'#555' },
  ];

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton />
      <h1 style={{ margin:'0 0 8px' }}>Calendar Sync 📅</h1>
      <p style={{ color:'var(--text-muted)', margin:'0 0 24px' }}>Keep your appointments synced with your favourite calendar app</p>

      <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:24 }}>
        {PROVIDERS.map(p => (
          <div key={p.id} style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding:20, display:'flex', alignItems:'center', gap:16  }}>
            <div style={{ width:48, height:48, borderRadius:12, background:`${p.color}20`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:24, flexShrink:0 }}>{p.icon}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, marginBottom:3 }}>{p.name}</div>
              <div style={{ fontSize:13, color:'var(--text-muted)' }}>{p.desc}</div>
            </div>
            {connected[p.id]
              ? <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span style={{ fontSize:12, color:'#10b981', fontWeight:600 }}>✓ Connected</span>
                  <button className="btn btn-sm btn-outline" onClick={() => disconnect(p.id)}>Disconnect</button>
                </div>
              : <button className="btn btn-sm btn-primary" onClick={() => connect(p.id === 'apple' ? 'ical' : p.id)} disabled={loading === p.id}>{loading === p.id ? '...' : 'Connect'}</button>}
          </div>
        ))}
      </div>

      {icalLink && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding:20, marginBottom:20, borderColor:'#00d4ff'  }}>
          <h3 style={{ margin:'0 0 10px' }}>🔗 iCal Subscription Link</h3>
          <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:12 }}>Copy this URL and add it as a calendar subscription in Apple Calendar or any app that supports iCal:</p>
          <div style={{ display:'flex', gap:8 }}>
            <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", outline:"none", boxSizing:"border-box", transition:"border-color .2s", fontFamily:'monospace', fontSize:12 }} readOnly value={icalLink} />
            <button style={{ padding:"9px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"rgba(255,255,255,0.6)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }} onClick={() => { navigator.clipboard.writeText(icalLink); toast.success('Copied!'); }}>📋</button>
          </div>
        </div>
      )}

      <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding:20  }}>
        <h3 style={{ margin:'0 0 10px' }}>📤 Export Appointments</h3>
        <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:14 }}>Download all your appointments as a .ics file to import into any calendar app</p>
        <button style={{ padding:"9px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"rgba(255,255,255,0.6)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }} onClick={exportAll}>⬇️ Export All Appointments (.ics)</button>
      </div>
    </div>
  );
};
export default CalendarSync;
