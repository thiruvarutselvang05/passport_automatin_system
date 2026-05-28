import React from 'react';

const QRCodeCard = ({ appointmentId, appointmentRef }) => {
  const ref = appointmentRef || `APPT-${(appointmentId?.slice(0, 8) || '').toUpperCase()}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(ref)}&bgcolor=0e1420&color=00d4ff&margin=10`;

  return (
    <div style={{ padding: 22, borderRadius: 16, background: 'rgba(14,20,32,0.88)', backdropFilter: 'blur(18px)', border: '1px solid rgba(0,212,255,0.2)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#00d4ff,transparent)' }} />
      <h4 style={{ margin: '0 0 14px', fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '1px' }}>Check-in QR Code</h4>
      <div style={{ display: 'inline-block', padding: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 14, marginBottom: 14 }}>
        <img src={qrUrl} alt="QR Code" style={{ width: 150, height: 150, borderRadius: 8, display: 'block', filter: 'drop-shadow(0 0 12px rgba(0,212,255,0.3))' }} />
      </div>
      <p style={{ margin: '0 0 6px', fontWeight: 800, letterSpacing: 3, fontSize: 14, color: '#00d4ff', textShadow: '0 0 10px rgba(0,212,255,0.5)', fontFamily: 'monospace' }}>
        {ref}
      </p>
      <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Show this at the clinic for check-in</p>
    </div>
  );
};

export default QRCodeCard;
