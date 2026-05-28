import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';

import SkeletonLoader from '../components/common/SkeletonLoader';

const POLICY = [
  { rule:'Free Cancellation',    detail:'Cancel > 24 hours before — no charge',        icon:'✅' },
  { rule:'Late Cancellation Fee', detail:'Cancel within 24 hours — 20% of booking fee', icon:'⚠️' },
  { rule:'No-Show Penalty',      detail:'Miss without cancelling — fixed ₹200 charge',  icon:'🚫' },
  { rule:'Emergency Waiver',     detail:'Penalty waived on medical proof submission',    icon:'🏥' },
];

const NoShowPenaltyPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    // Fetch cancelled/no-show appointments — these show penalty info
    api.get('/user/appointments')
      .then(r => {
        const d = r.data;
        const apts = Array.isArray(d) ? d : (d?.content || []);
        // Show appointments with late cancel fees or no-show penalties
        const penalised = apts.filter(a =>
          (a.status === 'CANCELLED' && a.lateCancelFee > 0) ||
          a.status === 'NO_SHOW'
        );
        setAppointments(penalised);
      })
      .catch(() => setAppointments([]))
      .finally(() => setLoading(false));
  }, []);

  const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString('en-IN') : 'N/A';

  return (
    <div className="page-content">
      <BackButton />
      <h1 style={{ margin:'0 0 4px' }}>No-Show & Penalty Policy 🚫</h1>
      <p style={{ color:'var(--text-muted)', margin:'0 0 24px' }}>
        Understand our cancellation and no-show policies
      </p>

      {/* Policy cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:14, marginBottom:28 }}>
        {POLICY.map(p => (
          <div key={p.rule} style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding:18  }}>
            <div style={{ fontSize:28, marginBottom:10 }}>{p.icon}</div>
            <div style={{ fontWeight:700, fontSize:15, marginBottom:6 }}>{p.rule}</div>
            <div style={{ fontSize:13, color:'var(--text-muted)', lineHeight:1.5 }}>{p.detail}</div>
          </div>
        ))}
      </div>

      {/* My penalties */}
      <h3 style={{ margin:'0 0 14px' }}>My Penalty History</h3>
      {loading ? <SkeletonLoader count={3} /> : appointments.length === 0 ? (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding:40, textAlign:'center'  }}>
          <div style={{ fontSize:48, marginBottom:12 }}>✅</div>
          <h3 style={{ marginBottom:6 }}>No penalties on your account</h3>
          <p style={{ color:'var(--text-muted)' }}>Keep it up! Always cancel on time.</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {appointments.map(a => {
            const isNoShow    = a.status === 'NO_SHOW';
            const penalty     = isNoShow ? (a.noShowPenalty || 200) : (a.lateCancelFee || 0);
            const statusColor = isNoShow ? '#ef4444' : '#f59e0b';
            return (
              <div key={a.id} style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)", padding:18, borderLeft:`4px solid ${statusColor}` }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:10 }}>
                  <div>
                    <div style={{ fontWeight:700 }}>
                      {isNoShow ? '🚫 No-Show' : '⚠️ Late Cancellation'}
                      {' — '}{a.providerName || 'Provider'}
                    </div>
                    <div style={{ fontSize:13, color:'var(--text-muted)', marginTop:4 }}>
                      Appointment: {fmtDate(a.startTime)} · Booking: {a.bookingReference || a.id?.slice(-8)}
                    </div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:20, fontWeight:800, color:statusColor }}>₹{penalty.toFixed(0)}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)' }}>
                      {a.paymentStatus === 'REFUNDED' ? 'Refunded' : 'Deducted from refund'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default NoShowPenaltyPage;
