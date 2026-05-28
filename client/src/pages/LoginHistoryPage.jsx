import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDateTime } from '../utils/helpers';
import SkeletonLoader from '../components/common/SkeletonLoader';
import toast from 'react-hot-toast';

const LoginHistoryPage = () => {
  const [sessions, setSessions] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('sessions');

  useEffect(() => {
    Promise.all([
      api.get('/auth/sessions').catch(() => ({ data: [] })),
      api.get('/auth/login-history').catch(() => ({ data: [] }))
    ]).then(([s, h]) => { setSessions(s.data || []); setHistory(h.data || []); }).finally(() => setLoading(false));
  }, []);

  const revoke = async (id) => {
    try { await api.delete(`/auth/sessions/${id}`); setSessions(prev => prev.filter(s => s.id !== id)); toast.success('Session revoked'); }
    catch { toast.error('Failed to revoke'); }
  };

  const revokeAll = async () => {
    if (!window.confirm('Revoke all other sessions?')) return;
    try { await api.delete('/auth/sessions'); setSessions(prev => prev.filter(s => s.current)); toast.success('All other sessions revoked'); }
    catch { toast.error('Failed'); }
  };

  const DEVICE_ICON = (ua = '') => {
    if (/mobile|android|iphone/i.test(ua)) return '📱';
    if (/tablet|ipad/i.test(ua)) return '📟';
    return '🖥️';
  };

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton />
      <h1 style={{ margin: '0 0 24px' }}>Sessions & Login History 🔍</h1>
      <div style={{ display: 'flex', gap: 4, background: 'rgba(14,20,32,0.85)', borderRadius: 10, padding: 4, marginBottom: 24, width: 'fit-content' }}>
        {[['sessions','Active Sessions'],['history','Login History']].map(([v,l]) => (
          <button key={v} onClick={() => setTab(v)} style={{ padding: '7px 18px', borderRadius: 8, border: 'none', cursor: 'pointer', background: tab === v ? '#6366f1' : 'transparent', color: tab === v ? '#fff' : 'var(--text)', fontWeight: tab === v ? 600 : 400, fontSize: 14 }}>{l}</button>
        ))}
      </div>

      {tab === 'sessions' && (
        <>
          {sessions.length > 1 && <button className="btn btn-danger btn-sm" style={{ marginBottom: 14 }} onClick={revokeAll}>Revoke All Other Sessions</button>}
          {loading ? <SkeletonLoader count={3} /> : sessions.length === 0 ? (
            <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 32, textAlign: 'center'  }}><p style={{ color: 'var(--text-muted)' }}>No active sessions found</p></div>
          ) : sessions.map(s => (
            <div key={s.id} style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 18, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 16, borderColor: s.current ? '#6366f1' : 'rgba(255,255,255,0.07)'  }}>
              <div style={{ fontSize: 32 }}>{DEVICE_ICON(s.userAgent)}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 3 }}>{s.deviceName || 'Unknown Device'}{s.current && <span style={{ marginLeft: 8, fontSize: 11, background: '#6366f115', color: '#6366f1', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>Current</span>}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>📍 {s.ipAddress || 'Unknown IP'} · {s.location || 'Unknown Location'}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Last active: {formatDateTime(s.lastActive)}</div>
              </div>
              {!s.current && <button className="btn btn-sm btn-danger" onClick={() => revoke(s.id)}>Revoke</button>}
            </div>
          ))}
        </>
      )}

      {tab === 'history' && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  overflow: 'hidden'  }}>
          {loading ? <div style={{ padding: 20 }}><SkeletonLoader type="table" count={6} /></div> : (
            <table className="table">
              <thead><tr><th>Time</th><th>Status</th><th>IP Address</th><th>Device</th><th>Location</th></tr></thead>
              <tbody>
                {history.length === 0 ? <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No login history</td></tr> : history.map((h, i) => (
                  <tr key={i}>
                    <td style={{ fontSize: 13 }}>{formatDateTime(h.timestamp)}</td>
                    <td><span style={{ padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: h.success ? 'rgba(16,185,129,.12)' : 'rgba(239,68,68,.12)', color: h.success ? '#10b981' : '#ef4444' }}>{h.success ? '✓ Success' : '✗ Failed'}</span></td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{h.ipAddress || '—'}</td>
                    <td style={{ fontSize: 13 }}>{DEVICE_ICON(h.userAgent)} {h.deviceName || 'Unknown'}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{h.location || '—'}</td>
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
export default LoginHistoryPage;
