import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDateTime, handleApiError } from '../utils/helpers';
import StatusBadge from '../components/common/StatusBadge';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { exportCSV } from '../utils/exportHelpers';
import toast from 'react-hot-toast';

const STATUS_OPTS = ['', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'PENDING'];

const AdminAppointments = () => {
  const [appts, setAppts]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus]   = useState('');
  const [search, setSearch]   = useState('');
  const [acting, setActing]   = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get(`/admin/appointments?status=${status}`)
      .then(r => setAppts(r.data?.content || r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [status]);

  const forceComplete = async (id) => {
    setActing(id + 'complete');
    try {
      await api.patch(`/admin/appointments/${id}/complete`);
      setAppts(prev => prev.map(a => a.id === id ? { ...a, status: 'COMPLETED' } : a));
      toast.success('Marked as completed');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setActing(null); }
  };

  const adminCancel = async (id) => {
    if (!window.confirm('Cancel and auto-refund this appointment?')) return;
    setActing(id + 'cancel');
    try {
      await api.delete(`/admin/appointments/${id}`);
      setAppts(prev => prev.filter(a => a.id !== id));
      toast.success('Cancelled with refund');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setActing(null); }
  };

  const displayed = appts.filter(a =>
    !search ||
    (a.userName || '').toLowerCase().includes(search.toLowerCase()) ||
    (a.providerName || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
            <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#f59e0b,#ef4444)', borderRadius:2, boxShadow:'0 0 10px rgba(245,158,11,0.5)' }} />
            <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>All Appointments</h1>
          </div>
          <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>
            {!loading && <><span style={{ color:'#f59e0b', fontWeight:700 }}>{displayed.length}</span> appointments</>}
          </p>
        </div>
        <button onClick={() => exportCSV(appts, 'appointments.csv')}
          style={{ padding:'9px 20px', background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.3)', borderRadius:10, color:'#f59e0b', fontWeight:700, fontSize:13, cursor:'pointer', fontFamily:'inherit', transition:'all .2s' }}
          onMouseEnter={e => e.currentTarget.style.background='rgba(245,158,11,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background='rgba(245,158,11,0.1)'}>
          ⬇ Export CSV
        </button>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:12, marginBottom:22, flexWrap:'wrap', alignItems:'center' }}>
        <select value={status} onChange={e => setStatus(e.target.value)}
          style={{ padding:'9px 14px', background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:10, color:'var(--text)', fontSize:13, fontFamily:'inherit', cursor:'pointer', outline:'none' }}>
          {STATUS_OPTS.map(s => <option key={s} value={s}>{s || 'All Status'}</option>)}
        </select>
        <div style={{ position:'relative', flex:1, minWidth:200 }}>
          <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:14, pointerEvents:'none' }}>🔍</span>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patient or provider..."
            style={{ width:'100%', padding:'9px 12px 9px 36px', background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:10, color:'var(--text)', fontSize:13, outline:'none', fontFamily:'inherit', boxSizing:'border-box', transition:'border-color .2s' }}
            onFocus={e => e.target.style.borderColor='rgba(245,158,11,0.45)'}
            onBlur={e  => e.target.style.borderColor='rgba(255,255,255,0.08)'} />
        </div>
      </div>

      {loading ? <SkeletonLoader type="table" count={6} /> : displayed.length === 0 ? (
        <div style={{ padding:'56px 24px', textAlign:'center', borderRadius:18, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize:48, marginBottom:14 }}>📅</div>
          <h3 style={{ margin:'0 0 8px' }}>No appointments found</h3>
          <p style={{ color:'var(--text-muted)', margin:0, fontSize:14 }}>Try adjusting your filters</p>
        </div>
      ) : (
        <div style={{ borderRadius:18, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.07)', backdropFilter:'blur(16px)', overflow:'hidden' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>
                {['Patient', 'Provider', 'Date & Time', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding:'11px 16px', textAlign:'left', fontSize:10, fontWeight:800, letterSpacing:'1px', textTransform:'uppercase', color:'rgba(245,158,11,0.6)', borderBottom:'1px solid rgba(245,158,11,0.08)', background:'rgba(245,158,11,0.025)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map((a, i) => (
                <tr key={a.id}
                  style={{ transition:'background .15s', borderBottom: i < displayed.length-1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(245,158,11,0.025)'}
                  onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                  <td style={{ padding:'12px 16px', fontWeight:600, fontSize:13 }}>{a.userName || '—'}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'var(--text-muted)' }}>{a.providerName || '—'}</td>
                  <td style={{ padding:'12px 16px', fontSize:12, color:'var(--text-muted)' }}>{formatDateTime(a.slotStartTime)}</td>
                  <td style={{ padding:'12px 16px' }}><StatusBadge status={a.status} /></td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      {a.status === 'CONFIRMED' && (
                        <button disabled={acting === a.id+'complete'} onClick={() => forceComplete(a.id)}
                          style={{ padding:'5px 12px', background:'rgba(16,185,129,0.12)', border:'1px solid rgba(16,185,129,0.3)', borderRadius:7, color:'#10b981', fontWeight:700, fontSize:11, cursor:'pointer', fontFamily:'inherit', opacity: acting===a.id+'complete' ? 0.6 : 1 }}>
                          {acting===a.id+'complete' ? '…' : '✓ Complete'}
                        </button>
                      )}
                      {['CONFIRMED','PENDING'].includes(a.status) && (
                        <button disabled={acting === a.id+'cancel'} onClick={() => adminCancel(a.id)}
                          style={{ padding:'5px 12px', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.22)', borderRadius:7, color:'#ef4444', fontWeight:700, fontSize:11, cursor:'pointer', fontFamily:'inherit', opacity: acting===a.id+'cancel' ? 0.6 : 1 }}>
                          {acting===a.id+'cancel' ? '…' : '✕ Cancel + Refund'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminAppointments;
