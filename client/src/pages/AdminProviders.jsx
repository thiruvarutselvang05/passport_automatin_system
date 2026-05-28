import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import AvatarInitials from '../components/common/AvatarInitials';
import StatusBadge from '../components/common/StatusBadge';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { handleApiError } from '../utils/helpers';
import toast from 'react-hot-toast';

const FILTER_TABS = [
  { value: 'all',       label: 'All',              color: '#f59e0b' },
  { value: 'pending',   label: 'Pending Approval', color: '#f59e0b' },
  { value: 'approved',  label: 'Approved',         color: '#10b981' },
  { value: 'suspended', label: 'Suspended',        color: '#ef4444' },
];

const AdminProviders = () => {
  const [providers, setProviders]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [filter, setFilter]             = useState('all');
  const [suspendModal, setSuspendModal] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [acting, setActing]             = useState(null);
  const [search, setSearch]             = useState('');

  const load = () => {
    setLoading(true);
    api.get(`/admin/providers?filter=${filter}`)
      .then(r => {
        const data = r.data;
        setProviders(Array.isArray(data) ? data : (data?.content || []));
      })
      .catch(err => toast.error(handleApiError(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]); // eslint-disable-line

  const approve = async (id) => {
    setActing(id);
    try {
      await api.put(`/admin/providers/${id}/approve`);
      setProviders(prev => prev.map(p => p.id === id ? { ...p, approved: true, status: 'ACTIVE' } : p));
      toast.success('✅ Provider approved! Notification sent.');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setActing(null); }
  };

  const confirmSuspend = async () => {
    if (!suspendModal) return;
    setActing(suspendModal.id);
    try {
      await api.put(`/admin/providers/${suspendModal.id}/suspend`, { reason: suspendReason || 'Suspended by admin' });
      setProviders(prev => prev.map(p => p.id === suspendModal.id ? { ...p, approved: false, status: 'SUSPENDED' } : p));
      toast.success('Provider suspended.');
      setSuspendModal(null);
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setActing(null); }
  };

  const activate = async (id) => {
    setActing(id);
    try {
      await api.put(`/admin/providers/${id}/activate`);
      setProviders(prev => prev.map(p => p.id === id ? { ...p, approved: true, status: 'ACTIVE' } : p));
      toast.success('Provider reactivated!');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setActing(null); }
  };

  const providerName = (p) => [p.firstName, p.lastName].filter(Boolean).join(' ') || p.name || p.email || 'Unknown';
  const badgeStatus  = (p) => p.status === 'SUSPENDED' ? 'SUSPENDED' : (p.approved && p.status === 'ACTIVE') ? 'ACTIVE' : 'PENDING';

  const displayed = providers.filter(p =>
    !search || providerName(p).toLowerCase().includes(search.toLowerCase()) || (p.email || '').toLowerCase().includes(search.toLowerCase())
  );

  const pendingCount = providers.filter(p => !p.approved && p.status !== 'SUSPENDED').length;

  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#f59e0b,#ef4444)', borderRadius: 2, boxShadow: '0 0 10px rgba(245,158,11,0.5)' }} />
            <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Provider Management</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>
            {!loading && <span style={{ color: '#f59e0b', fontWeight: 600 }}>{providers.length} providers</span>}
            {pendingCount > 0 && <span style={{ marginLeft: 10, color: '#ef4444', fontWeight: 700 }}>⚠ {pendingCount} pending approval</span>}
          </p>
        </div>
        <button onClick={load}
          style={{ padding: '9px 16px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'rgba(255,255,255,0.5)', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(245,158,11,0.4)'; e.currentTarget.style.color = '#f59e0b'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}>
          🔄 Refresh
        </button>
      </div>

      {/* Filters + search */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 22, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 3, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 4 }}>
          {FILTER_TABS.map(f => (
            <button key={f.value} onClick={() => setFilter(f.value)}
              style={{ padding: '8px 16px', borderRadius: 9, border: filter === f.value ? '1px solid ' + f.color + '40' : '1px solid transparent', cursor: 'pointer', background: filter === f.value ? f.color + '12' : 'transparent', color: filter === f.value ? f.color : 'rgba(255,255,255,0.4)', fontWeight: filter === f.value ? 700 : 500, fontSize: 13, fontFamily: 'inherit', transition: 'all .2s', whiteSpace: 'nowrap' }}>
              {f.label}
            </button>
          ))}
        </div>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14, pointerEvents: 'none' }}>🔍</span>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search providers..."
            style={{ width: '100%', padding: '9px 12px 9px 36px', background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: 'var(--text)', fontSize: 13, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color .2s' }}
            onFocus={e => e.target.style.borderColor = 'rgba(245,158,11,0.45)'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
          />
        </div>
      </div>

      {/* Table */}
      {loading ? <SkeletonLoader count={6} /> : displayed.length === 0 ? (
        <div style={{ padding: '60px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>👨‍⚕️</div>
          <h3 style={{ margin: '0 0 8px' }}>No providers found</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>Try a different filter or search term</p>
        </div>
      ) : (
        <div style={{ borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Provider', 'Specialization', 'Fee', 'Rating', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 10, fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: 'rgba(245,158,11,0.6)', borderBottom: '1px solid rgba(245,158,11,0.08)', background: 'rgba(245,158,11,0.025)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map((p, i) => (
                <tr key={p.id}
                  style={{ transition: 'background .15s', borderBottom: i < displayed.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,158,11,0.025)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '13px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <AvatarInitials name={providerName(p)} size={36} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>Dr. {providerName(p)}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.email || ''}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '13px 16px' }}>
                    {p.specialization ? (
                      <span style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.22)', color: '#f59e0b', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>
                        {p.specialization}
                      </span>
                    ) : <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>—</span>}
                  </td>
                  <td style={{ padding: '13px 16px', fontSize: 13, fontWeight: 600 }}>
                    {p.consultationFee > 0 ? '₹' + p.consultationFee : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td style={{ padding: '13px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ color: '#f59e0b', filter: 'drop-shadow(0 0 3px rgba(245,158,11,0.5))' }}>★</span>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{(p.rating || 0).toFixed(1)}</span>
                    </div>
                  </td>
                  <td style={{ padding: '13px 16px' }}><StatusBadge status={badgeStatus(p)} /></td>
                  <td style={{ padding: '13px 16px' }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {!p.approved && p.status !== 'SUSPENDED' && (
                        <button disabled={acting === p.id} onClick={() => approve(p.id)}
                          style={{ padding: '5px 12px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 7, color: '#10b981', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', opacity: acting === p.id ? 0.6 : 1, transition: 'background .2s' }}
                          onMouseEnter={e => { if (acting !== p.id) e.currentTarget.style.background = 'rgba(16,185,129,0.22)'; }}
                          onMouseLeave={e => e.currentTarget.style.background = 'rgba(16,185,129,0.12)'}>
                          {acting === p.id ? '…' : '✓ Approve'}
                        </button>
                      )}
                      {p.status === 'SUSPENDED' && (
                        <button disabled={acting === p.id} onClick={() => activate(p.id)}
                          style={{ padding: '5px 12px', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.28)', borderRadius: 7, color: '#6366f1', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', opacity: acting === p.id ? 0.6 : 1 }}>
                          {acting === p.id ? '…' : '↺ Reactivate'}
                        </button>
                      )}
                      {p.status !== 'SUSPENDED' && (
                        <button disabled={acting === p.id} onClick={() => { setSuspendReason(''); setSuspendModal({ id: p.id, name: providerName(p) }); }}
                          style={{ padding: '5px 10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)', borderRadius: 7, color: '#ef4444', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', opacity: acting === p.id ? 0.6 : 1 }}>
                          Suspend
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

      {/* Suspend Modal */}
      {suspendModal && (
        <>
          <div onClick={() => setSuspendModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)', zIndex: 400 }} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 401, width: 'min(95vw,440px)', background: 'linear-gradient(180deg,rgba(6,10,22,0.99),rgba(3,6,16,0.99))', border: '1px solid rgba(239,68,68,0.35)', borderRadius: 20, overflow: 'hidden', animation: 'modalPop .22s ease', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>
            <div style={{ height: 2, background: 'linear-gradient(90deg,transparent,#ef4444,transparent)' }} />
            <div style={{ padding: '26px' }}>
              <div style={{ fontSize: 40, textAlign: 'center', marginBottom: 14 }}>⚠️</div>
              <h3 style={{ margin: '0 0 8px', textAlign: 'center', fontSize: 17 }}>Suspend Provider</h3>
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>
                Suspending <strong>Dr. {suspendModal.name}</strong> will hide their slots from patients and notify them.
              </p>
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 8 }}>Reason (shown to provider)</label>
                <textarea value={suspendReason} onChange={e => setSuspendReason(e.target.value)} rows={3}
                  placeholder="e.g. Licence verification required, Policy violation..."
                  style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 13, outline: 'none', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color .2s' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(239,68,68,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setSuspendModal(null)}
                  style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Cancel
                </button>
                <button onClick={confirmSuspend} disabled={acting === suspendModal?.id}
                  style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg,#ef4444,#dc2626)', border: 'none', borderRadius: 11, color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(239,68,68,0.35)', opacity: acting === suspendModal?.id ? 0.7 : 1 }}>
                  {acting === suspendModal?.id ? 'Suspending…' : 'Confirm Suspend'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      <style>{`@keyframes modalPop{from{opacity:0;transform:translate(-50%,-50%) scale(.9)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}`}</style>
    </div>
  );
};

export default AdminProviders;
