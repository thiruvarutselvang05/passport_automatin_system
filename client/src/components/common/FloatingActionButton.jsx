import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ACTIONS = [
  { icon: '📅', label: 'Book Appointment', path: '/dashboard/find' },
  { icon: '📋', label: 'My Appointments',  path: '/dashboard/appointments' },
  { icon: '💬', label: 'Messages',         path: '/dashboard/chat' },
  { icon: '⭐', label: 'Loyalty Points',   path: '/dashboard/loyalty' },
];

const FloatingActionButton = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 1000 }}>
      {/* Backdrop */}
      {open && <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: -1 }} />}

      {/* Action items */}
      {open && (
        <div style={{ position: 'absolute', bottom: 70, right: 0, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
          {ACTIONS.map((a, i) => (
            <button key={i}
              onClick={() => { navigate(a.path); setOpen(false); }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', background: 'rgba(6,10,22,0.97)', backdropFilter: 'blur(20px)', border: '1px solid rgba(0,212,255,0.25)', borderRadius: 24, cursor: 'pointer', boxShadow: '0 8px 28px rgba(0,0,0,0.5), 0 0 14px rgba(0,212,255,0.08)', fontWeight: 700, fontSize: 13, color: 'rgba(255,255,255,0.85)', fontFamily: 'inherit', whiteSpace: 'nowrap', animation: `fabItem .2s ease ${i * 0.05}s both`, transition: 'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.5)'; e.currentTarget.style.color = '#00d4ff'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.25)'; e.currentTarget.style.color = 'rgba(255,255,255,0.85)'; }}>
              <span style={{ fontSize: 17 }}>{a.icon}</span> {a.label}
            </button>
          ))}
        </div>
      )}

      {/* FAB button */}
      <button onClick={() => setOpen(o => !o)}
        style={{ width: 58, height: 58, borderRadius: '50%', background: open ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#6366f1,#a855f7)', border: 'none', cursor: 'pointer', fontSize: open ? 20 : 26, boxShadow: `0 8px 24px rgba(${open ? '239,68,68' : '99,102,241'},0.45)`, transform: open ? 'rotate(45deg)' : 'rotate(0deg)', transition: 'all .28s cubic-bezier(.34,1.56,.64,1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
        {open ? '✕' : '＋'}
      </button>

      <style>{`@keyframes fabItem{from{opacity:0;transform:translateX(16px) scale(.9)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
};

export default FloatingActionButton;
