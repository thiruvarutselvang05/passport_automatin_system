import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDateTime, handleApiError } from '../utils/helpers';
import StatusBadge from '../components/common/StatusBadge';
import AvatarInitials from '../components/common/AvatarInitials';
import SkeletonLoader from '../components/common/SkeletonLoader';
import toast from 'react-hot-toast';

const FILTERS = [
  { value: 'upcoming', label: 'Upcoming', color: '#10b981' },
  { value: 'today',    label: 'Today',    color: '#00d4ff' },
  { value: 'past',     label: 'Past',     color: '#6366f1' },
  { value: 'all',      label: 'All',      color: '#f59e0b' },
];

const Modal = ({ title, icon, onClose, onConfirm, confirmLabel, confirmColor = '#10b981', children, loading }) => (
  <>
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.72)', backdropFilter:'blur(6px)', zIndex:400 }} />
    <div style={{ position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', zIndex:401,
      width:'min(95vw,460px)', background:'linear-gradient(180deg,rgba(6,10,22,0.99),rgba(3,6,16,0.99))',
      border:'1px solid rgba(16,185,129,0.3)', borderRadius:20, overflow:'hidden',
      animation:'modalPop .22s cubic-bezier(.34,1.56,.64,1)', boxShadow:'0 32px 80px rgba(0,0,0,0.6)' }}>
      <div style={{ height:2, background:'linear-gradient(90deg,transparent,#10b981,#06b6d4,transparent)' }} />
      <div style={{ padding:'24px 24px 20px' }}>
        <h3 style={{ margin:'0 0 14px', fontSize:17, fontWeight:800 }}>{icon} {title}</h3>
        {children}
        <div style={{ display:'flex', gap:10, marginTop:18 }}>
          <button onClick={onClose}
            style={{ flex:1, padding:'11px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:11, color:'rgba(255,255,255,0.6)', fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            style={{ flex:1, padding:'11px', background:`linear-gradient(135deg,${confirmColor},${confirmColor}99)`, border:'none', borderRadius:11, color:'#fff', fontWeight:700, cursor:loading?'not-allowed':'pointer', fontFamily:'inherit', opacity:loading?0.7:1, boxShadow:`0 4px 16px ${confirmColor}40` }}>
            {loading ? 'Saving…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  </>
);

const ProviderAppointments = () => {
  const [appts, setAppts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('upcoming');
  const [selected, setSelected]     = useState(null);
  const [prescription, setPrescription] = useState('');
  const [videoLink, setVideoLink]   = useState('');
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get(`/appointments/provider?filter=${filter}`)
      .then(r => setAppts(r.data?.content || r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter]);

  const updateStatus = async (id, action) => {
    setActionLoading(id + action);
    try {
      await api.patch(`/appointments/${id}/${action}`);
      setAppts(prev => prev.map(a => a.id === id ? {
        ...a, status: action === 'confirm' ? 'CONFIRMED' : action === 'complete' ? 'COMPLETED' : a.status
      } : a));
      toast.success(action === 'confirm' ? '✅ Confirmed! Patient notified.' : '✅ Marked as completed');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setActionLoading(null); }
  };

  const uploadPrescription = async () => {
    if (!prescription.trim()) { toast.error('Enter prescription text'); return; }
    setActionLoading('rx');
    try {
      await api.post(`/appointments/${selected.id}/prescription`, { notes: prescription });
      setAppts(prev => prev.map(a => a.id === selected.id ? { ...a, prescription } : a));
      setPrescription(''); setSelected(null);
      toast.success('Prescription uploaded');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setActionLoading(null); }
  };

  const addVideoLink = async () => {
    if (!videoLink.trim()) { toast.error('Enter video link'); return; }
    setActionLoading('video');
    try {
      await api.patch(`/appointments/${showVideoModal}`, { videoLink });
      setAppts(prev => prev.map(a => a.id === showVideoModal ? { ...a, videoLink } : a));
      setVideoLink(''); setShowVideoModal(false);
      toast.success('Video link saved');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setActionLoading(null); }
  };

  const activeFilter = FILTERS.find(f => f.value === filter) || FILTERS[0];

  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div style={{ marginBottom: 26 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
          <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#10b981,#06b6d4)', borderRadius:2, boxShadow:'0 0 10px rgba(16,185,129,0.5)' }} />
          <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>Patient Appointments</h1>
        </div>
        <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>
          {!loading && <><span style={{ color: activeFilter.color, fontWeight:700 }}>{appts.length}</span> {filter} appointments</>}
        </p>
      </div>

      {/* Filter tabs */}
      <div style={{ display:'flex', gap:3, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:12, padding:4, marginBottom:22, width:'fit-content' }}>
        {FILTERS.map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            style={{ padding:'8px 18px', borderRadius:9, border: filter===f.value ? `1px solid ${f.color}40` : '1px solid transparent', cursor:'pointer', background: filter===f.value ? `${f.color}12` : 'transparent', color: filter===f.value ? f.color : 'rgba(255,255,255,0.4)', fontWeight: filter===f.value ? 700 : 500, fontSize:13, fontFamily:'inherit', transition:'all .2s' }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Prescription modal */}
      {selected && (
        <Modal title="Add Prescription" icon="📋" onClose={() => setSelected(null)} onConfirm={uploadPrescription} confirmLabel="Upload Prescription" loading={actionLoading === 'rx'}>
          <p style={{ color:'var(--text-muted)', fontSize:13, marginBottom:12 }}>
            Patient: <strong style={{ color:'rgba(255,255,255,0.85)' }}>{selected.userName}</strong>
          </p>
          <textarea rows={5} value={prescription} onChange={e => setPrescription(e.target.value)}
            placeholder="Diagnosis, medication, dosage, follow-up instructions..."
            style={{ width:'100%', padding:'11px 14px', background:'rgba(8,14,28,0.8)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'var(--text)', fontSize:13, outline:'none', fontFamily:'inherit', boxSizing:'border-box', resize:'vertical', transition:'border-color .2s' }}
            onFocus={e => e.target.style.borderColor='rgba(16,185,129,0.5)'}
            onBlur={e  => e.target.style.borderColor='rgba(255,255,255,0.1)'} />
        </Modal>
      )}

      {/* Video link modal */}
      {showVideoModal && (
        <Modal title="Add Video Link" icon="🎥" onClose={() => setShowVideoModal(false)} onConfirm={addVideoLink} confirmLabel="Save Link" loading={actionLoading === 'video'}>
          <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:8 }}>Meeting URL</label>
          <input value={videoLink} onChange={e => setVideoLink(e.target.value)} placeholder="https://zoom.us/j/... or meet.google.com/..."
            style={{ width:'100%', padding:'11px 14px', background:'rgba(8,14,28,0.8)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'var(--text)', fontSize:14, outline:'none', fontFamily:'inherit', boxSizing:'border-box', transition:'border-color .2s' }}
            onFocus={e => e.target.style.borderColor='rgba(16,185,129,0.5)'}
            onBlur={e  => e.target.style.borderColor='rgba(255,255,255,0.1)'} />
        </Modal>
      )}

      {/* Content */}
      {loading ? <SkeletonLoader type="row" count={5} /> : appts.length === 0 ? (
        <div style={{ padding:'56px 24px', textAlign:'center', borderRadius:18, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.06)', backdropFilter:'blur(16px)' }}>
          <div style={{ fontSize:52, marginBottom:14, filter:'drop-shadow(0 0 14px rgba(16,185,129,0.3))' }}>📅</div>
          <h3 style={{ margin:'0 0 10px', fontSize:18 }}>No {filter} appointments</h3>
          <p style={{ color:'var(--text-muted)', margin:0, fontSize:14 }}>Appointments will appear here when patients book your slots</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {appts.map(a => {
            const statusColor = { CONFIRMED:'#10b981', PENDING:'#f59e0b', COMPLETED:'#6366f1', CANCELLED:'#ef4444' }[a.status] || '#64748b';
            return (
              <div key={a.id}
                style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(16px)', border:`1px solid rgba(255,255,255,0.07)`, padding:'16px 20px', display:'flex', alignItems:'center', gap:16, flexWrap:'wrap', transition:'all .22s', overflow:'hidden', position:'relative' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = statusColor + '30'; e.currentTarget.style.boxShadow = `0 4px 24px rgba(0,0,0,0.3), 0 0 16px ${statusColor}08`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.boxShadow = 'none'; }}>
                <div style={{ position:'absolute', left:0, top:0, bottom:0, width:3, background:statusColor, borderRadius:'3px 0 0 3px' }} />
                <AvatarInitials name={a.userName || 'Patient'} size={46} />
                <div style={{ flex:1, minWidth:160 }}>
                  <div style={{ fontWeight:700, fontSize:14, marginBottom:3 }}>{a.userName || 'Patient'}</div>
                  <div style={{ fontSize:12, color:'var(--text-muted)', display:'flex', alignItems:'center', gap:10 }}>
                    <span>📅 {formatDateTime(a.slotStartTime)}</span>
                    {a.amount && <span>💳 ₹{a.amount}</span>}
                  </div>
                  {a.notes && <div style={{ fontSize:11, color:'rgba(255,255,255,0.35)', marginTop:4, fontStyle:'italic' }}>"{a.notes.slice(0,80)}"</div>}
                </div>
                <StatusBadge status={a.status} />
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                  {a.status === 'PENDING' && (
                    <button disabled={actionLoading === a.id+'confirm'} onClick={() => updateStatus(a.id,'confirm')}
                      style={{ padding:'6px 14px', background:'rgba(16,185,129,0.12)', border:'1px solid rgba(16,185,129,0.3)', borderRadius:8, color:'#10b981', fontWeight:700, fontSize:12, cursor:'pointer', fontFamily:'inherit', transition:'background .2s' }}
                      onMouseEnter={e => e.currentTarget.style.background='rgba(16,185,129,0.22)'}
                      onMouseLeave={e => e.currentTarget.style.background='rgba(16,185,129,0.12)'}>
                      {actionLoading===a.id+'confirm' ? '…' : '✓ Confirm'}
                    </button>
                  )}
                  {a.status === 'CONFIRMED' && (
                    <button disabled={actionLoading === a.id+'complete'} onClick={() => updateStatus(a.id,'complete')}
                      style={{ padding:'6px 14px', background:'rgba(99,102,241,0.12)', border:'1px solid rgba(99,102,241,0.3)', borderRadius:8, color:'#6366f1', fontWeight:700, fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>
                      {actionLoading===a.id+'complete' ? '…' : '✓ Complete'}
                    </button>
                  )}
                  <button onClick={() => { setSelected(a); setPrescription(a.prescription || ''); }}
                    style={{ padding:'6px 12px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'rgba(255,255,255,0.55)', fontWeight:600, fontSize:12, cursor:'pointer', fontFamily:'inherit', transition:'all .2s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(0,212,255,0.3)'; e.currentTarget.style.color='#00d4ff'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'; e.currentTarget.style.color='rgba(255,255,255,0.55)'; }}>
                    📋 Rx
                  </button>
                  <button onClick={() => { setShowVideoModal(a.id); setVideoLink(a.videoLink || ''); }}
                    style={{ padding:'6px 12px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'rgba(255,255,255,0.55)', fontWeight:600, fontSize:12, cursor:'pointer', fontFamily:'inherit', transition:'all .2s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(99,102,241,0.3)'; e.currentTarget.style.color='#6366f1'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'; e.currentTarget.style.color='rgba(255,255,255,0.55)'; }}>
                    🎥 Video
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <style>{`@keyframes modalPop{from{opacity:0;transform:translate(-50%,-50%) scale(.9)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}`}</style>
    </div>
  );
};

export default ProviderAppointments;
