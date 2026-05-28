import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import AvatarInitials from '../common/AvatarInitials';

const QuickRebook = () => {
  const navigate = useNavigate();
  const [last, setLast] = useState([]);

  useEffect(() => {
    api.get('/recent-providers?size=3').then(r => setLast(r.data || [])).catch(() => {});
  }, []);

  if (!last.length) return null;

  return (
    <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', marginBottom: 20 }}>
      <div style={{ padding: '12px 18px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 3, height: 14, background: '#f59e0b', borderRadius: 2, boxShadow: '0 0 6px rgba(245,158,11,0.6)' }} />
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>⚡ Quick Re-book</h3>
      </div>
      <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {last.map(p => (
          <div key={p.id}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', transition: 'all .2s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(245,158,11,0.04)'; e.currentTarget.style.borderColor = 'rgba(245,158,11,0.2)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; }}>
            <AvatarInitials name={`${p.firstName} ${p.lastName}`} size={38} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 2 }}>Dr. {p.firstName} {p.lastName}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{p.specialization}</div>
            </div>
            <button onClick={() => navigate(`/dashboard/provider/${p.id}`)}
              style={{ padding: '6px 14px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.28)', borderRadius: 8, color: '#f59e0b', fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', transition: 'background .2s', whiteSpace: 'nowrap' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,158,11,0.2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(245,158,11,0.1)'}>
              Book Again
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuickRebook;
