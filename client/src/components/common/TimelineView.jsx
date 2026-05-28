import React from 'react';
import { formatTime, formatDate } from '../../utils/helpers';
import StatusBadge from './StatusBadge';

const TimelineView = ({ appointments = [] }) => {
  const grouped = appointments.reduce((acc, a) => {
    const date = formatDate(a.slotStartTime);
    if (!acc[date]) acc[date] = [];
    acc[date].push(a);
    return acc;
  }, {});

  if (appointments.length === 0) return (
    <div style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>
      <div style={{ fontSize:40, marginBottom:10 }}>📅</div>
      <p>No appointments to show</p>
    </div>
  );

  return (
    <div style={{ position:'relative', paddingLeft:24 }}>
      <div style={{ position:'absolute', left:9, top:0, bottom:0, width:2, background:'var(--border)', borderRadius:2 }} />
      {Object.entries(grouped).map(([date, appts]) => (
        <div key={date} style={{ marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
            <div style={{ position:'absolute', left:0, width:20, height:20, borderRadius:'50%', background:'var(--primary)', border:'3px solid var(--bg)', zIndex:1 }} />
            <div style={{ marginLeft:20, fontWeight:700, color:'var(--primary)', fontSize:14 }}>{date}</div>
          </div>
          <div style={{ marginLeft:20, display:'flex', flexDirection:'column', gap:10 }}>
            {appts.map(a => (
              <div key={a.id} className="card" style={{ padding:16, display:'flex', alignItems:'center', gap:14 }}>
                <div style={{ textAlign:'center', minWidth:50 }}>
                  <div style={{ fontSize:16, fontWeight:800, color:'var(--primary)' }}>{formatTime(a.slotStartTime)}</div>
                </div>
                <div style={{ width:2, height:40, background:'var(--border)', flexShrink:0 }} />
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600, marginBottom:2 }}>Dr. {a.providerName || a.userName}</div>
                  <div style={{ fontSize:12, color:'var(--text-muted)' }}>{a.specialization || 'Appointment'}</div>
                  {a.notes && <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:3, fontStyle:'italic' }}>"{a.notes}"</div>}
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
export default TimelineView;
