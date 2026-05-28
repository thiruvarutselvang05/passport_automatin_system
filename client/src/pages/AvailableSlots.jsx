import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import SkeletonLoader from '../components/common/SkeletonLoader';
import AvatarInitials from '../components/common/AvatarInitials';
import BackButton from '../components/common/BackButton';
import toast from 'react-hot-toast';

const AvailableSlots = () => {
  const navigate = useNavigate();
  const [slots, setSlots] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [providers, setProviders] = useState({});
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('available');
  const [selectedDate, setSelectedDate] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadData(); }, [selectedDate, tab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (tab === 'available') {
        const params = new URLSearchParams();
        if (selectedDate) params.set('date', selectedDate);
        const res = await api.get(`/slots?${params}`);
        setSlots(res.data || []);
        const providerIds = [...new Set((res.data || []).map(s => s.providerId))];
        const provMap = {};
        for (const pid of providerIds) {
          try { provMap[pid] = (await api.get(`/providers/${pid}`)).data; } 
          catch { provMap[pid] = null; }
        }
        setProviders(provMap);
      } else {
        setAppointments((await api.get('/user/appointments')).data?.content || (await api.get('/user/appointments')).data || []);
      }
    } catch { setSlots([]); setAppointments([]); }
    finally { setLoading(false); }
  };

  const handleJoinCall = (apt) => {
    if (apt.videoLink || apt.meetingLink) window.open(apt.videoLink || apt.meetingLink, '_blank');
    else toast.error('No video link available yet');
  };

  const handleReschedule = (apt) => navigate(`/dashboard/appointments/reschedule?id=${apt.id}`);

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : '';
  const formatTime = (d) => d ? new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '';
  const today = new Date().toISOString().split('T')[0];

  const handleBook = (slot) => {
    if (slot.availableCount < 1) { toast.error('No spots available'); return; }
    navigate(`/dashboard/checkout?slotId=${slot.id}&providerId=${slot.providerId}`);
  };

  const handleCancel = async (apt) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try { await api.patch(`/appointments/${apt.id}/cancel`); toast.success('Cancelled'); loadData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const getStatusColor = (status) => {
    const colors = { CONFIRMED: { bg: 'rgba(16,185,129,0.12)', b: 'rgba(16,185,129,0.3)', c: '#10b981' }, PENDING: { bg: 'rgba(245,158,11,0.12)', b: 'rgba(245,158,11,0.3)', c: '#f59e0b' }, COMPLETED: { bg: 'rgba(99,102,241,0.12)', b: 'rgba(99,102,241,0.3)', c: '#6366f1' }, CANCELLED: { bg: 'rgba(239,68,68,0.12)', b: 'rgba(239,68,68,0.3)', c: '#ef4444' } };
    return colors[status] || { bg: 'rgba(255,255,255,0.06)', b: 'rgba(255,255,255,0.1)', c: 'rgba(255,255,255,0.5)' };
  };

  return (
    <div className="page-content">
      <BackButton />
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Appointments</h1>
        <p style={{ color: 'var(--text-muted)', margin: '8px 0 0', fontSize: 14 }}>Browse slots and manage appointments</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {['available', 'my'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '10px 20px', background: tab === t ? 'linear-gradient(135deg,#10b981,#059669)' : 'rgba(255,255,255,0.04)', border: `1px solid ${tab === t ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.1)'}`, borderRadius: 10, color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
            {t === 'available' ? '📅 Available Slots' : '📋 My Appointments'}
          </button>
        ))}
      </div>

      {tab === 'available' && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          <input type="date" value={selectedDate} min={today} onChange={e => setSelectedDate(e.target.value)} style={{ padding: '12px 16px', background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 12, color: 'var(--text)', fontSize: 14 }} />
          <button onClick={() => setSelectedDate('')} style={{ padding: '12px 18px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>Clear</button>
        </div>
      )}

      {loading ? <SkeletonLoader count={4} /> : tab === 'available' ? (
        slots.length === 0 ? (
          <div style={{ padding: '56px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: 48, marginBottom: 14 }}>📅</div>
            <h3>No slots available</h3>
            <p style={{ color: 'var(--text-muted)' }}>{selectedDate ? 'Try a different date' : 'No providers have created slots yet'}</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {slots.map((slot, i) => {
              const p = providers[slot.providerId];
              return (
                <div key={slot.id || i} style={{ padding: 20, borderRadius: 16, background: 'rgba(14,20,32,0.92)', border: '1px solid rgba(16,185,129,0.15)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#10b981,transparent)' }} />
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <AvatarInitials name={p?.name || slot.providerName || 'Provider'} size={56} />
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <span style={{ fontWeight: 700 }}>{p?.name || slot.providerName || 'Provider'}</span>
                        {p?.specialization && <span style={{ padding: '2px 8px', borderRadius: 10, background: 'rgba(16,185,129,0.12)', fontSize: 11, color: '#10b981' }}>{p.specialization}</span>}
                      </div>
                      <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
                        <span>📅 {formatDate(slot.startTime)}</span>
                        <span>⏰ {formatTime(slot.startTime)} - {formatTime(slot.endTime)}</span>
                        <span>⏱️ {slot.durationMinutes || 30}min</span>
                      </div>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <span style={{ padding: '4px 12px', borderRadius: 10, background: slot.price > 0 ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.12)', border: `1px solid ${slot.price > 0 ? 'rgba(245,158,11,0.25)' : 'rgba(16,185,129,0.25)'}`, fontSize: 13, color: slot.price > 0 ? '#f59e0b' : '#10b981', fontWeight: 700 }}>
                          {slot.price > 0 ? `₹${slot.price}` : 'Free'}
                        </span>
                        <span style={{ padding: '4px 12px', borderRadius: 10, background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', fontSize: 13, color: '#6366f1', fontWeight: 600 }}>
                          {slot.availableCount}/{slot.capacity} spots
                        </span>
                      </div>
                    </div>
                    <button onClick={() => handleBook(slot)} disabled={slot.availableCount < 1} style={{ padding: '12px 24px', background: slot.availableCount < 1 ? 'rgba(255,255,255,0.06)' : 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: 12, color: '#fff', fontWeight: 700, fontSize: 14, cursor: slot.availableCount < 1 ? 'not-allowed' : 'pointer', alignSelf: 'center' }}>
                      {slot.availableCount < 1 ? 'Full' : 'Book Now'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        appointments.length === 0 ? (
          <div style={{ padding: '56px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: 48, marginBottom: 14 }}>📋</div>
            <h3>No appointments</h3>
            <p style={{ color: 'var(--text-muted)' }}>Book a slot to get started</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {appointments.map((apt, i) => {
              const s = getStatusColor(apt.status);
              return (
                <div key={apt.id || i} style={{ padding: 20, borderRadius: 16, background: 'rgba(14,20,32,0.92)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <AvatarInitials name={apt.providerName || apt.provider?.firstName || 'Provider'} size={56} />
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <span style={{ fontWeight: 700 }}>{apt.providerName || apt.provider?.firstName || 'Provider'}</span>
                        <span style={{ padding: '4px 10px', borderRadius: 10, background: s.bg, border: `1px solid ${s.b}`, fontSize: 11, color: s.c, fontWeight: 700, textTransform: 'uppercase' }}>{apt.status}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 16 }}>
                        <span>📅 {formatDate(apt.appointmentDate || apt.date)}</span>
                        <span>⏰ {formatTime(apt.appointmentDate || apt.time)}</span>
                      </div>
                    </div>
                    {apt.status === 'CONFIRMED' && (
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignSelf: 'center' }}>
                        {(apt.videoLink || apt.meetingLink) && <button onClick={() => handleJoinCall(apt)} style={{ padding: '10px 16px', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 10, color: '#6366f1', fontWeight: 600, fontSize: 13 }}>📹 Join</button>}
                        <button onClick={() => handleReschedule(apt)} style={{ padding: '10px 16px', background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 10, color: '#f59e0b', fontWeight: 600, fontSize: 13 }}>📝 Reschedule</button>
                        <button onClick={() => handleCancel(apt)} style={{ padding: '10px 16px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, color: '#ef4444', fontWeight: 600, fontSize: 13 }}>✕ Cancel</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
};

export default AvailableSlots;