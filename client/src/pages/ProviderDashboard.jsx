import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import StatusBadge from '../components/common/StatusBadge';
import SkeletonLoader from '../components/common/SkeletonLoader';
import SlotCard from '../components/provider/SlotCard';
import useSocket from '../hooks/useSocket';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function Counter({ value, color }) {
  const [live, setLive] = useState(0);
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true;
    let v = 0; const step = Math.max(1, value / 40);
    const t = setInterval(() => { v = Math.min(v + step, value); setLive(Math.floor(v)); if (v >= value) clearInterval(t); }, 16);
    return () => clearInterval(t);
  }, [value]);
  return <span style={{ color, fontFamily: 'monospace' }}>{live}</span>;
}

const ProviderDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [slots, setSlots] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showSlotForm, setShowSlotForm] = useState(false);
  const [slotForm, setSlotForm] = useState({ date: '', startTime: '', endTime: '' });
  const [slotLoading, setSlotLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchData = async () => {
    try {
      const [apptRes, slotRes, statsRes] = await Promise.allSettled([
        API.get('/provider/appointments'),
        API.get('/provider/slots'),
        API.get('/provider/stats'),
      ]);
      if (apptRes.status === 'fulfilled') setAppointments(apptRes.value.data || []);
      if (slotRes.status === 'fulfilled') setSlots(slotRes.value.data || []);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data || {});
    } catch {
      setAppointments([]); setSlots([]); setStats({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);
  useSocket('appointmentCreated', fetchData);
  useSocket('slotUpdated', fetchData);

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setSlotLoading(true);
    try {
      if (!slotForm.date || !slotForm.startTime || !slotForm.endTime) {
        toast.error('Please fill in date, start time and end time');
        setSlotLoading(false);
        return;
      }
      const payload = {
        startTime: slotForm.date + 'T' + slotForm.startTime + ':00',
        endTime:   slotForm.date + 'T' + slotForm.endTime   + ':00',
        capacity: 1,
        price: 0,
        durationMinutes: 30,
        visibility: 'PUBLIC',
      };
      await API.post('/provider/slots', payload);
      toast.success('✓ Slot added successfully!');
      setSlotForm({ date: '', startTime: '', endTime: '' });
      setShowSlotForm(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add slot.');
    } finally {
      setSlotLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    setActionLoading(id + action);
    try {
      await API.patch(`/appointments/${id}/${action}`);
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: action === 'confirm' ? 'CONFIRMED' : 'CANCELLED' } : a));
      toast.success('Updated successfully');
    } catch {
      toast.error('Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const availableSlots = slots.filter(s => s.status !== 'BOOKED').length;

  const STAT_CARDS = [
    { label: "Today's Appointments", value: stats.today || 0, icon: '📅', color: '#10b981' },
    { label: 'Upcoming', value: stats.upcoming || 0, icon: '🔜', color: '#06b6d4' },
    { label: 'Completed', value: stats.completed || 0, icon: '✅', color: '#6366f1' },
    { label: 'Available Slots', value: availableSlots, icon: '🕐', color: '#f59e0b' },
  ];

  if (loading) return (
    <div style={{ padding: 'clamp(16px,3vw,32px)' }}>
      <SkeletonLoader count={4} />
    </div>
  );

  return (
    <div className="page-content">
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#10b981,#06b6d4)', borderRadius: 2, boxShadow: '0 0 10px rgba(16,185,129,0.5)' }} />
            <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>
              Welcome, Dr. <span style={{ background: 'linear-gradient(135deg,#10b981,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user?.firstName}</span>
            </h1>
          </div>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>
            Manage appointments, slots, and your practice
            <span style={{ marginLeft: 10, display: 'inline-flex', alignItems: 'center', gap: 4, color: '#10b981', fontSize: 12, fontWeight: 600 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 6px rgba(16,185,129,0.8)', animation: 'lp 2s ease infinite' }} />
              Live
            </span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/provider/analytics')}
            style={{ padding: '9px 16px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 10, color: '#10b981', fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all .2s', fontFamily: 'inherit' }}>
            📊 Analytics
          </button>
          <button onClick={() => setShowSlotForm(o => !o)}
            style={{ padding: '9px 20px', background: showSlotForm ? 'rgba(239,68,68,0.1)' : 'linear-gradient(135deg,#10b981,#059669)', border: showSlotForm ? '1px solid rgba(239,68,68,0.3)' : 'none', borderRadius: 10, color: showSlotForm ? '#ef4444' : '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer', boxShadow: showSlotForm ? 'none' : '0 4px 16px rgba(16,185,129,0.35)', transition: 'all .2s', fontFamily: 'inherit' }}>
            {showSlotForm ? '✕ Close' : '+ Add Slot'}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px,1fr))', gap: 24, marginBottom: 32 }}>
        {STAT_CARDS.map((s, i) => (
          <div key={s.label}
            style={{ padding: '26px', borderRadius: 18, position: 'relative', overflow: 'hidden', background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid ' + s.color + '20', boxShadow: '0 0 24px ' + s.color + '15, 0 6px 28px rgba(0,0,0,0.3)', transition: 'all .28s', cursor: 'default' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 0 36px ' + s.color + '25, 0 12px 32px rgba(0,0,0,0.4)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 0 20px ' + s.color + '12, 0 4px 20px rgba(0,0,0,0.25)'; }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,' + s.color + ',transparent)' }} />
            <div style={{ position: 'absolute', bottom: -12, right: -8, fontSize: 52, opacity: 0.05 }}>{s.icon}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.38)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 10 }}>{s.label}</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, textShadow: '0 0 14px ' + s.color + '50' }}>
              <Counter value={s.value} color={s.color} />
            </div>
          </div>
        ))}
      </div>

      {/* Add Slot Form */}
      {showSlotForm && (
        <div style={{ marginBottom: 24, borderRadius: 18, background: 'rgba(14,20,32,0.92)', border: '1px solid rgba(16,185,129,0.3)', backdropFilter: 'blur(18px)', overflow: 'hidden', animation: 'fadeIn .2s ease', boxShadow: '0 8px 40px rgba(0,0,0,0.35), 0 0 30px rgba(16,185,129,0.08)' }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(16,185,129,0.12)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 3, height: 16, background: '#10b981', borderRadius: 2 }} />
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Add Availability Slot</h3>
          </div>
          <form onSubmit={handleAddSlot} style={{ padding: '24px 28px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px,1fr))', gap: 20, marginBottom: 24 }}>
              {[['Date', 'date', 'date', new Date().toISOString().split('T')[0]], ['Start Time', 'startTime', 'time', null], ['End Time', 'endTime', 'time', null]].map(([label, key, type, min]) => (
                <div key={key}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(16,185,129,0.7)', textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 7 }}>{label}</label>
                  <input type={type} value={slotForm[key]} min={min} required
                    onChange={e => setSlotForm(f => ({ ...f, [key]: e.target.value }))}
                    style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', transition: 'border-color .2s', fontFamily: 'inherit', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = 'rgba(16,185,129,0.6)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(16,185,129,0.2)'}
                  />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" disabled={slotLoading}
                style={{ padding: '11px 28px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: 10, color: '#fff', fontWeight: 700, fontSize: 14, cursor: slotLoading ? 'not-allowed' : 'pointer', opacity: slotLoading ? 0.7 : 1, boxShadow: '0 4px 16px rgba(16,185,129,0.35)', fontFamily: 'inherit', transition: 'all .2s' }}
                onMouseEnter={e => { if (!slotLoading) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => e.currentTarget.style.transform = ''}>
                {slotLoading ? 'Saving…' : '✓ Save Slot'}
              </button>
              <button type="button" onClick={() => setShowSlotForm(false)}
                style={{ padding: '11px 20px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: 'rgba(255,255,255,0.5)', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main content grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 28 }}>
        {/* Appointments table */}
        <div style={{ borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 3, height: 16, background: '#10b981', borderRadius: 2 }} />
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Upcoming Appointments</h3>
            </div>
            <button onClick={() => navigate('/provider/appointments')} className="btn-link" style={{ fontSize: 12 }}>View all →</button>
          </div>
          {appointments.length === 0 ? (
            <div style={{ padding: '48px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12, filter: 'drop-shadow(0 0 10px rgba(16,185,129,0.4))' }}>📭</div>
              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>No appointments yet</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Patient', 'Date / Time', 'Status', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 10, fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: 'rgba(16,185,129,0.6)', borderBottom: '1px solid rgba(16,185,129,0.08)', background: 'rgba(16,185,129,0.03)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {appointments.slice(0, 8).map(a => (
                  <tr key={a.id} style={{ transition: 'background .15s', cursor: 'default' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(16,185,129,0.03)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{a.patientName || a.userName || '—'}</div>
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{a.appointmentDate ? new Date(a.appointmentDate).toLocaleDateString() : '—'}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.startTime || ''}</div>
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <StatusBadge status={a.status} />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {a.status === 'PENDING' && (
                          <button onClick={() => handleAction(a.id, 'confirm')} disabled={actionLoading === a.id + 'confirm'}
                            style={{ padding: '5px 12px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 7, color: '#10b981', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', transition: 'background .2s' }}>
                            {actionLoading === a.id + 'confirm' ? '…' : '✓ Confirm'}
                          </button>
                        )}
                        {['PENDING', 'CONFIRMED'].includes(a.status) && (
                          <button onClick={() => handleAction(a.id, 'cancel')} disabled={actionLoading === a.id + 'cancel'}
                            style={{ padding: '5px 10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)', borderRadius: 7, color: '#ef4444', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>
                            {actionLoading === a.id + 'cancel' ? '…' : '✕'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Slots sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 3, height: 16, background: '#f59e0b', borderRadius: 2 }} />
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Availability Slots</h3>
              </div>
              <button onClick={() => navigate('/provider/slots')} className="btn-link" style={{ fontSize: 12 }}>Manage →</button>
            </div>
            <div style={{ padding: 16 }}>
              {slots.length === 0 ? (
                <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>🕐</div>
                  No slots added yet<br />
                  <button onClick={() => setShowSlotForm(true)} style={{ marginTop: 10, padding: '7px 16px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8, color: '#10b981', fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>+ Add Slot</button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
                  {slots.slice(0, 4).map(slot => (
                    <SlotCard key={slot.id} slot={slot} showBook={false} showDelete={false} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick nav */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { icon: '💰', label: 'Earnings', path: '/provider/earnings', color: '#f59e0b' },
              { icon: '📊', label: 'Analytics', path: '/provider/analytics', color: '#6366f1' },
              { icon: '💬', label: 'Chat', path: '/provider/chat', color: '#ec4899' },
              { icon: '👤', label: 'Profile', path: '/provider/profile', color: '#10b981' },
            ].map(l => (
              <button key={l.label} onClick={() => navigate(l.path)}
                style={{ padding: '14px 12px', borderRadius: 12, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(12px)', cursor: 'pointer', color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: 600, fontFamily: 'inherit', transition: 'all .2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = l.color + '40'; e.currentTarget.style.color = l.color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; e.currentTarget.style.transform = 'none'; }}>
                <span style={{ fontSize: 22 }}>{l.icon}</span>
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <style>{`@keyframes lp{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.4)}} @keyframes fadeIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
};

export default ProviderDashboard;
