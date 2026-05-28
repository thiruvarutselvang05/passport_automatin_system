import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { formatDateTime, handleApiError } from '../utils/helpers';
import StatusBadge from '../components/common/StatusBadge';
import SkeletonLoader from '../components/common/SkeletonLoader';
import InvoiceDownload from '../components/provider/InvoiceDownload';
import QuickRebook from '../components/user/QuickRebook';
import toast from 'react-hot-toast';

const FILTERS = [
  { value: 'upcoming', label: 'Upcoming', icon: '📅', color: '#6366f1' },
  { value: 'completed', label: 'Completed', icon: '✅', color: '#10b981' },
  { value: 'cancelled', label: 'Cancelled', icon: '❌', color: '#ef4444' },
  { value: 'all', label: 'All', icon: '📋', color: '#00d4ff' },
];

const UserAppointments = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('upcoming');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancel, setShowCancel] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [rebookTarget, setRebookTarget] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get(`/user/appointments?filter=${filter}`)
      .then(r => setAppointments(r.data?.content || r.data || []))
      .catch(() => setAppointments([]))
      .finally(() => setLoading(false));
  }, [filter]);

  const cancel = async (id) => {
    setCancelLoading(true);
    try {
      await api.patch(`/appointments/${id}/cancel`, { reason: cancelReason });
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'CANCELLED' } : a));
      toast.success('Appointment cancelled');
      setShowCancel(null);
      setCancelReason('');
    } catch (err) {
      toast.error(handleApiError(err));
    } finally {
      setCancelLoading(false);
    }
  };

  const filtered = appointments.filter(a =>
    !search || (a.providerName || a.provider?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  const activeFilterObj = FILTERS.find(f => f.value === filter) || FILTERS[0];

  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#6366f1,#a855f7)', borderRadius: 2, boxShadow: '0 0 10px rgba(99,102,241,0.5)' }} />
            <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>My Appointments</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>
            Track and manage all your healthcare bookings
            {!loading && <span style={{ marginLeft: 8, color: activeFilterObj.color, fontWeight: 600 }}>— {filtered.length} {filter !== 'all' ? filter : 'total'}</span>}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/dashboard/appointments/recurring')}
            style={{ padding: '9px 16px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'rgba(255,255,255,0.6)', fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all .2s', fontFamily: 'inherit' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.color = '#6366f1'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; }}>
            🔄 Recurring
          </button>
          <button onClick={() => navigate('/dashboard/find')}
            style={{ padding: '9px 20px', background: 'linear-gradient(135deg,#6366f1,#a855f7)', border: 'none', borderRadius: 10, color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer', boxShadow: '0 4px 16px rgba(99,102,241,0.35)', transition: 'all .2s', fontFamily: 'inherit' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(99,102,241,0.5)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 16px rgba(99,102,241,0.35)'; }}>
            + Book New
          </button>
        </div>
      </div>

      {/* Filter tabs + search */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 22, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 4, gap: 3 }}>
          {FILTERS.map(f => (
            <button key={f.value} onClick={() => setFilter(f.value)}
              style={{ padding: '8px 16px', borderRadius: 9, border: filter === f.value ? '1px solid ' + f.color + '40' : '1px solid transparent', cursor: 'pointer', fontSize: 13, fontWeight: filter === f.value ? 700 : 500, background: filter === f.value ? f.color + '12' : 'transparent', color: filter === f.value ? f.color : 'rgba(255,255,255,0.4)', transition: 'all .2s', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{f.icon}</span> {f.label}
            </button>
          ))}
        </div>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14, pointerEvents: 'none' }}>🔍</span>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by provider..."
            style={{ width: '100%', padding: '9px 12px 9px 36px', background: 'rgba(14,20,32,0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: 'var(--text)', fontSize: 13, outline: 'none', transition: 'border-color .2s', fontFamily: 'inherit', boxSizing: 'border-box' }}
            onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.4)'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
          />
        </div>
        <button onClick={() => navigate('/dashboard/appointments/group')}
          style={{ padding: '9px 14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: 'rgba(255,255,255,0.5)', fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all .2s', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
          👨‍👩‍👧 Group
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <SkeletonLoader count={5} />
      ) : filtered.length === 0 ? (
        <div style={{ padding: '60px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)' }}>
          <div style={{ fontSize: 54, marginBottom: 16, filter: 'drop-shadow(0 0 14px rgba(99,102,241,0.4))' }}>📅</div>
          <h3 style={{ margin: '0 0 10px', fontSize: 18 }}>No appointments found</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 24px', fontSize: 14 }}>
            {filter === 'upcoming' ? "You have no upcoming appointments." : `No ${filter} appointments found.`}
          </p>
          <button onClick={() => navigate('/dashboard/find')}
            style={{ padding: '11px 28px', background: 'linear-gradient(135deg,#6366f1,#a855f7)', border: 'none', borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 18px rgba(99,102,241,0.4)' }}>
            Find a Doctor
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(a => {
            const isSelected = selected?.id === a.id;
            const statusColor = { CONFIRMED: '#10b981', PENDING: '#f59e0b', CANCELLED: '#ef4444', COMPLETED: '#6366f1' }[a.status] || '#64748b';
            return (
              <div key={a.id}
                onClick={() => setSelected(isSelected ? null : a)}
                style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(16px)', border: '1px solid ' + (isSelected ? statusColor + '35' : 'rgba(255,255,255,0.07)'), cursor: 'pointer', transition: 'all .25s', overflow: 'hidden', boxShadow: isSelected ? '0 8px 32px rgba(0,0,0,0.35), 0 0 20px ' + statusColor + '10' : '0 2px 12px rgba(0,0,0,0.2)' }}
                onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.transform = 'translateY(-1px)'; } }}
                onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'none'; } }}>
                {/* Top accent */}
                <div style={{ height: 2, background: 'linear-gradient(90deg,transparent,' + statusColor + ',transparent)', opacity: isSelected ? 1 : 0.4, transition: 'opacity .3s' }} />
                <div style={{ padding: '18px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 14, flex: 1, minWidth: 0 }}>
                      <div style={{ width: 50, height: 50, borderRadius: 14, background: 'linear-gradient(135deg,' + statusColor + '20,' + statusColor + '10)', border: '1px solid ' + statusColor + '30', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>👨‍⚕️</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          Dr. {a.providerName || a.provider?.name || 'Provider'}
                        </div>
                        <div style={{ color: statusColor, fontSize: 12, fontWeight: 600, marginBottom: 5 }}>
                          {a.specialization || a.provider?.specialization || ''}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span>📅 {formatDateTime(a.startTime || a.slot?.startTime)}</span>
                          {a.amount && <span>💳 ₹{a.amount}</span>}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                      <StatusBadge status={a.status} />
                      <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 18, transition: 'transform .2s', transform: isSelected ? 'rotate(180deg)' : 'none' }}>⌄</span>
                    </div>
                  </div>

                  {isSelected && (
                    <div style={{ marginTop: 18, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 16, animation: 'fadeIn .2s ease' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: 12, marginBottom: 18 }}>
                        {[
                          ['🆔 Booking ID', (a.id?.slice(0, 8) || '—').toUpperCase()],
                          ['⏱ Duration', (a.duration || 30) + ' min'],
                          ['💰 Amount', a.amount ? '₹' + a.amount : '—'],
                          ['📡 Mode', a.consultationType || 'In-person'],
                        ].map(([label, val]) => (
                          <div key={label} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 10 }}>
                            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 4 }}>{label}</div>
                            <div style={{ fontSize: 13, fontWeight: 700 }}>{val}</div>
                          </div>
                        ))}
                      </div>
                      {a.notes && (
                        <div style={{ padding: '10px 12px', background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.1)', borderRadius: 10, fontSize: 13, color: 'rgba(255,255,255,0.65)', marginBottom: 16 }}>
                          📝 {a.notes}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {(a.status === 'CONFIRMED' || a.status === 'PENDING') && (
                          <button onClick={e => { e.stopPropagation(); setShowCancel(a.id); }}
                            style={{ padding: '8px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 9, color: '#ef4444', fontWeight: 700, fontSize: 12, cursor: 'pointer', transition: 'background .2s', fontFamily: 'inherit' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.18)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}>
                            ❌ Cancel
                          </button>
                        )}
                        {a.status === 'COMPLETED' && (
                          <>
                            <button onClick={e => { e.stopPropagation(); navigate('/dashboard/feedback?appointmentId=' + a.id); }}
                              style={{ padding: '8px 16px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 9, color: '#f59e0b', fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                              ⭐ Review
                            </button>
                            <button onClick={e => { e.stopPropagation(); setRebookTarget(a); }}
                              style={{ padding: '8px 16px', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 9, color: '#6366f1', fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                              🔄 Rebook
                            </button>
                            <span onClick={e => e.stopPropagation()}>
                              <InvoiceDownload appointment={a} />
                            </span>
                          </>
                        )}
                        {a.videoLink && (
                          <button onClick={e => { e.stopPropagation(); window.open(a.videoLink, '_blank'); }}
                            style={{ padding: '8px 16px', background: 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 9, color: '#fff', fontWeight: 700, fontSize: 12, cursor: 'pointer', boxShadow: '0 3px 12px rgba(0,212,255,0.3)', fontFamily: 'inherit' }}>
                            📹 Join Video
                          </button>
                        )}
                        <button onClick={e => { e.stopPropagation(); navigate('/dashboard/appointments/checkin', { state: { appointment: a } }); }}
                          style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 9, color: 'rgba(255,255,255,0.55)', fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                          📱 QR Check-in
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Modal */}
      {showCancel && (
        <>
          <div onClick={() => setShowCancel(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)', zIndex: 300 }} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 301, width: 'min(95vw,440px)', background: 'linear-gradient(180deg,rgba(6,10,22,0.99),rgba(3,6,16,0.99))', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 20, overflow: 'hidden', animation: 'modalPop .25s ease', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>
            <div style={{ height: 2, background: 'linear-gradient(90deg,transparent,#ef4444,transparent)' }} />
            <div style={{ padding: '26px 26px 22px' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 800 }}>Cancel Appointment</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: 13, lineHeight: 1.6 }}>⚠️ Cancellations within 24 hours may incur a penalty fee. Please provide a reason.</p>
              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 8 }}>Reason</label>
                <select value={cancelReason} onChange={e => setCancelReason(e.target.value)}
                  style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit', cursor: 'pointer' }}>
                  <option value="">Select reason...</option>
                  <option>Schedule conflict</option>
                  <option>Medical emergency</option>
                  <option>Feeling better</option>
                  <option>Provider unavailable</option>
                  <option>Other</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setShowCancel(null)}
                  style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Keep It
                </button>
                <button onClick={() => cancel(showCancel)} disabled={cancelLoading}
                  style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg,#ef4444,#dc2626)', border: 'none', borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 14, cursor: cancelLoading ? 'not-allowed' : 'pointer', opacity: cancelLoading ? 0.7 : 1, fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(239,68,68,0.35)' }}>
                  {cancelLoading ? 'Cancelling…' : 'Confirm Cancel'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {rebookTarget && <QuickRebook appointment={rebookTarget} onClose={() => setRebookTarget(null)} />}
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes modalPop{from{opacity:0;transform:translate(-50%,-50%) scale(.9)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}`}</style>
    </div>
  );
};

export default UserAppointments;
