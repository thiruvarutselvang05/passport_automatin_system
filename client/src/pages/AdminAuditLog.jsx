import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDateTime } from '../utils/helpers';
import { exportCSV } from '../utils/exportHelpers';
import SkeletonLoader from '../components/common/SkeletonLoader';

const ACTION_COLORS = {
  LOGIN:'#10b981', REGISTER:'#6366f1', BOOK:'#00d4ff',
  CANCEL:'#ef4444', RESCHEDULE:'#f59e0b', CREATE_SLOT:'#10b981',
  DELETE_SLOT:'#ef4444', PAYMENT:'#10b981', ADMIN_ACTION:'#f59e0b',
};
const ACTIONS = ['','LOGIN','REGISTER','BOOK','CANCEL','RESCHEDULE','CREATE_SLOT','DELETE_SLOT','PAYMENT','ADMIN_ACTION'];

const AdminAuditLog = () => {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [action, setAction]   = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/admin/audit?action=${action}`)
      .then(r => setLogs(r.data?.content || r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [action]);

  return (
    <div className="page-content">
      <BackButton />
      <div className="page-header">
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
            <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#f59e0b,#ef4444)', borderRadius:2, boxShadow:'0 0 10px rgba(245,158,11,0.5)' }} />
            <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>Audit Log</h1>
          </div>
          <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>
            {!loading && <><span style={{ color:'#f59e0b', fontWeight:700 }}>{logs.length}</span> entries</>}
          </p>
        </div>
        <button onClick={() => exportCSV(logs, 'audit-log.csv')}
          style={{ padding:'9px 20px', background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.3)', borderRadius:10, color:'#f59e0b', fontWeight:700, fontSize:13, cursor:'pointer', fontFamily:'inherit', transition:'all .2s' }}
          onMouseEnter={e => e.currentTarget.style.background='rgba(245,158,11,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background='rgba(245,158,11,0.1)'}>
          ⬇ Export CSV
        </button>
      </div>

      <select value={action} onChange={e => setAction(e.target.value)}
        style={{ padding:'9px 14px', background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:10, color:'var(--text)', fontSize:13, fontFamily:'inherit', cursor:'pointer', outline:'none', marginBottom:20 }}>
        {ACTIONS.map(a => <option key={a} value={a}>{a || 'All Actions'}</option>)}
      </select>

      {loading ? <SkeletonLoader type="table" count={8} /> : logs.length === 0 ? (
        <div style={{ padding:'56px 24px', textAlign:'center', borderRadius:18, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize:44, marginBottom:12 }}>🔍</div>
          <h3 style={{ margin:'0 0 8px' }}>No audit logs found</h3>
          <p style={{ color:'var(--text-muted)', margin:0, fontSize:14 }}>Try selecting a different action filter</p>
        </div>
      ) : (
        <div style={{ borderRadius:18, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.07)', backdropFilter:'blur(16px)', overflow:'hidden' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>
                {['Time','User','Action','Resource','Details'].map(h => (
                  <th key={h} style={{ padding:'11px 16px', textAlign:'left', fontSize:10, fontWeight:800, letterSpacing:'1px', textTransform:'uppercase', color:'rgba(245,158,11,0.6)', borderBottom:'1px solid rgba(245,158,11,0.08)', background:'rgba(245,158,11,0.025)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((l, i) => {
                const color = ACTION_COLORS[l.action] || '#64748b';
                return (
                  <tr key={l.id}
                    style={{ transition:'background .15s', borderBottom: i < logs.length-1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(245,158,11,0.025)'}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                    <td style={{ padding:'11px 16px', fontSize:11, color:'var(--text-muted)', whiteSpace:'nowrap', fontFamily:'monospace' }}>{formatDateTime(l.timestamp)}</td>
                    <td style={{ padding:'11px 16px', fontSize:12 }}>{l.userEmail || (l.userId?.slice(0,8) || '—')}</td>
                    <td style={{ padding:'11px 16px' }}>
                      <span style={{ background:color+'15', border:`1px solid ${color}30`, color, borderRadius:20, padding:'3px 10px', fontSize:10, fontWeight:800, letterSpacing:'.5px', whiteSpace:'nowrap' }}>
                        {l.action}
                      </span>
                    </td>
                    <td style={{ padding:'11px 16px', fontSize:12, color:'rgba(255,255,255,0.6)' }}>{l.resource || '—'}</td>
                    <td style={{ padding:'11px 16px', fontSize:11, color:'var(--text-muted)', maxWidth:220, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{l.details || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminAuditLog;
