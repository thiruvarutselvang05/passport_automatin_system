import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDateTime } from '../utils/helpers';
import toast from 'react-hot-toast';

const TEMPLATES = [
  { id: 'maintenance', title: '🛠 Scheduled Maintenance', message: 'AppointMed will be undergoing scheduled maintenance on [DATE] from [TIME]. Services may be briefly unavailable.' },
  { id: 'promo', title: '🎁 Special Offer', message: 'Exclusive offer for you! Use code HEALTH20 for 20% off your next appointment. Valid till [DATE].' },
  { id: 'feature', title: '✨ New Feature Alert', message: 'We\'ve just launched a new feature to make your healthcare experience even better. Check it out!' },
  { id: 'reminder', title: '📅 Health Check Reminder', message: 'It\'s time for your routine health checkup. Book an appointment with a specialist today!' },
];

const AdminNotifications = () => {
  const [form, setForm] = useState({ title: '', message: '', target: 'ALL', type: 'INFO', sendEmail: false, sendPush: true });
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState('compose');
  const [stats, setStats] = useState({ sent: 0, delivered: 0, opened: 0 });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    api.get('/admin/notifications/history').catch(() => ({ data: [] }))
      .then(r => setHistory(r.data?.content || r.data || []));
    api.get('/admin/notifications/stats').catch(() => ({ data: {} }))
      .then(r => setStats(prev => ({ ...prev, ...r.data })));
  }, []);

  const applyTemplate = (tpl) => {
    set('title', tpl.title);
    set('message', tpl.message);
  };

  const send = async () => {
    if (!form.title.trim() || !form.message.trim()) { toast.error('Fill all fields'); return; }
    setLoading(true);
    try {
      const res = await api.post('/admin/notifications/broadcast', form);
      toast.success(`📢 Notification sent to ${form.target === 'ALL' ? 'all users' : form.target === 'USER' ? 'patients' : 'providers'}!`);
      setForm({ title: '', message: '', target: 'ALL', type: 'INFO', sendEmail: false, sendPush: true });
      // Add to history
      const newEntry = { id: Date.now().toString(), ...form, sentAt: new Date().toISOString(), recipientCount: res.data?.count || 0, status: 'SENT' };
      setHistory(prev => [newEntry, ...prev]);
      setTab('history');
    } catch { toast.error('Failed to send notification'); }
    finally { setLoading(false); }
  };

  const AUDIENCE_LABELS = { ALL: 'All Users', USER: 'Patients Only', PROVIDER: 'Providers Only' };
  const TYPE_COLORS = { INFO: '#6366f1', SUCCESS: '#10b981', WARNING: '#f59e0b', ALERT: '#ef4444' };

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton />
      <div style={{ marginBottom:26 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
          <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#f59e0b,#ef4444)', borderRadius:2, boxShadow:'0 0 10px rgba(245,158,11,0.5)' }} />
          <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>Broadcast Notifications</h1>
        </div>
        <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>Send system-wide notifications to users and providers</p>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:22 }}>
        {[
          { label:'Total Sent', value:stats.sent||0, icon:'📤', color:'#6366f1' },
          { label:'Delivered',  value:stats.delivered||0, icon:'✅', color:'#10b981' },
          { label:'Opened',     value:stats.opened||0, icon:'👁', color:'#f59e0b' },
        ].map(s => (
          <div key={s.label}
            style={{ padding:'18px 16px', borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:`1px solid ${s.color}20`, display:'flex', alignItems:'center', gap:14, transition:'all .28s' }}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow=`0 8px 24px rgba(0,0,0,0.3), 0 0 20px ${s.color}12`; }}
            onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; }}>
            <div style={{ width:44, height:44, borderRadius:12, background:`${s.color}15`, border:`1px solid ${s.color}25`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, filter:`drop-shadow(0 0 6px ${s.color}50)` }}>{s.icon}</div>
            <div>
              <div style={{ fontSize:22, fontWeight:800, color:s.color, textShadow:`0 0 12px ${s.color}50` }}>{s.value.toLocaleString()}</div>
              <div style={{ fontSize:12, color:'var(--text-muted)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:3, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:12, padding:4, marginBottom:22, width:'fit-content' }}>
        {[['compose','✏️ Compose'],['history','📋 History']].map(([v,l]) => (
          <button key={v} onClick={() => setTab(v)} style={{
            padding: '8px 20px', borderRadius: 8, border: 'none', cursor: 'pointer',
            background: tab === v ? 'var(--primary)' : 'transparent',
            color: tab === v ? '#fff' : 'var(--text-muted)',
            fontWeight: tab === v ? 600 : 400, fontSize: 14,
          }}>{l}</button>
        ))}
      </div>

      {tab === 'compose' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 20 }}>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ margin: '0 0 18px', fontSize: 15 }}>Compose Message</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div style={{ margin: 0 }}>
                <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:7 }}>Target Audience</label>
                <select value={form.target} style={{ width:'100%', padding:'11px 14px', background:'rgba(8,14,28,0.8)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'var(--text)', fontSize:13, fontFamily:'inherit', cursor:'pointer', outline:'none', transition:'border-color .2s' }} onFocus={e=>e.target.style.borderColor='rgba(245,158,11,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'} onChange={e => set('target', e.target.value)}>
                  <option value="ALL">👥 All Users</option>
                  <option value="USER">🧑‍💼 Patients Only</option>
                  <option value="PROVIDER">👨‍⚕️ Providers Only</option>
                </select>
              </div>
              <div style={{ margin: 0 }}>
                <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:7 }}>Type</label>
                <select value={form.type} style={{ width:'100%', padding:'11px 14px', background:'rgba(8,14,28,0.8)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'var(--text)', fontSize:13, fontFamily:'inherit', cursor:'pointer', outline:'none', transition:'border-color .2s' }} onFocus={e=>e.target.style.borderColor='rgba(245,158,11,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'} onChange={e => set('type', e.target.value)}>
                  <option value="INFO">ℹ️ Info</option>
                  <option value="SUCCESS">✅ Success</option>
                  <option value="WARNING">⚠️ Warning</option>
                  <option value="ALERT">🚨 Alert</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:7 }}>Title *</label>
              <input value={form.title} style={{ width:'100%', padding:'11px 14px', background:'rgba(8,14,28,0.8)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'var(--text)', fontSize:14, outline:'none', fontFamily:'inherit', boxSizing:'border-box', transition:'border-color .2s' }} onFocus={e=>e.target.style.borderColor='rgba(245,158,11,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'} onChange={e => set('title', e.target.value)} placeholder="Notification title" maxLength={100} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{form.title.length}/100</span>
            </div>

            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:7 }}>Message *</label>
              <textarea rows={5} value={form.message} style={{ width:'100%', padding:'11px 14px', background:'rgba(8,14,28,0.8)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'var(--text)', fontSize:14, outline:'none', fontFamily:'inherit', boxSizing:'border-box', transition:'border-color .2s', resize:'vertical' }} onFocus={e=>e.target.style.borderColor='rgba(245,158,11,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'} onChange={e => set('message', e.target.value)} placeholder="Write your notification message here..." maxLength={500} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{form.message.length}/500</span>
            </div>

            <div style={{ display: 'flex', gap: 20, marginBottom: 20 }}>
              {[['sendPush', '📱 Push Notification'], ['sendEmail', '📧 Email']].map(([key, label]) => (
                <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                  <input type="checkbox" checked={form[key]} onChange={e => set(key, e.target.checked)} />
                  {label}
                </label>
              ))}
            </div>

            {/* Preview */}
            {(form.title || form.message) && (
              <div style={{ background:'rgba(255,255,255,0.025)', border:'1px solid rgba(255,255,255,0.07)', borderLeft:`3px solid ${TYPE_COLORS[form.type]||'#6366f1'}`, borderRadius:12, padding:16, marginBottom:16 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Preview → {AUDIENCE_LABELS[form.target]}</div>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{form.title || 'No title'}</div>
                <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{form.message || 'No message'}</div>
              </div>
            )}

            <button onClick={send} disabled={loading}
              style={{ width:'100%', padding:'13px', background:'linear-gradient(135deg,#f59e0b,#d97706)', border:'none', borderRadius:12, color:'#fff', fontWeight:700, fontSize:15, cursor:loading?'not-allowed':'pointer', opacity:loading?0.7:1, fontFamily:'inherit', boxShadow:'0 4px 18px rgba(245,158,11,0.4)', transition:'all .25s' }}
              onMouseEnter={e => { if(!loading) e.currentTarget.style.transform='translateY(-2px)'; }}
              onMouseLeave={e => e.currentTarget.style.transform=''}>
              {loading ? 'Sending…' : '📢 Send Broadcast'}
            </button>
          </div>

          {/* Templates */}
          <div>
            <div style={{ borderRadius:14, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(16px)', border:'1px solid rgba(255,255,255,0.07)', padding:18 }}>
              <h4 style={{ margin: '0 0 14px', fontSize: 14 }}>📝 Quick Templates</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {TEMPLATES.map(tpl => (
                  <button key={tpl.id} onClick={() => applyTemplate(tpl)} style={{ textAlign:'left', padding:'10px 12px', background:'rgba(255,255,255,0.025)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:9, cursor:'pointer', fontSize:13, color:'rgba(255,255,255,0.65)', transition:'all .2s', fontFamily:'inherit', width:'100%' }} onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(245,158,11,0.4)'; e.currentTarget.style.color='#f59e0b'; }} onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'; e.currentTarget.style.color='rgba(255,255,255,0.65)'; }}>
                    {tpl.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.07)', backdropFilter:'blur(16px)', overflow:'hidden' }}>
          {history.length === 0 ? (
            <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
              <div>No notifications sent yet</div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => setTab('compose')}>Send First Notification</button>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Title</th><th>Audience</th><th>Sent</th><th>Recipients</th><th>Status</th></tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.id}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{h.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{h.message?.slice(0, 60)}...</div>
                    </td>
                    <td style={{ fontSize: 13 }}>{AUDIENCE_LABELS[h.target] || h.target}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDateTime(h.sentAt)}</td>
                    <td style={{ fontWeight: 600 }}>{h.recipientCount?.toLocaleString() || '—'}</td>
                    <td><span style={{ background: 'rgba(16,185,129,.12)', color: '#10b981', padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Sent</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};
export default AdminNotifications;
