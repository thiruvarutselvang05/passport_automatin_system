import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const FIELDS = [
  { key: 'firstName',        label: 'First Name',        path: '/dashboard/profile' },
  { key: 'phone',            label: 'Phone Number',      path: '/dashboard/profile' },
  { key: 'bloodType',        label: 'Blood Type',        path: '/dashboard/profile' },
  { key: 'avatar',           label: 'Profile Photo',     path: '/dashboard/profile' },
  { key: 'emergencyContact', label: 'Emergency Contact', path: '/dashboard/profile' },
];

const ProfileCompleteness = ({ compact = false }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const completed = FIELDS.filter(f => user?.[f.key]).length;
  const pct = Math.round((completed / FIELDS.length) * 100);
  const color = pct === 100 ? '#10b981' : pct >= 60 ? '#6366f1' : '#f59e0b';
  const missing = FIELDS.filter(f => !user?.[f.key]);

  if (compact) return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 16px', background: 'rgba(14,20,32,0.85)', borderRadius: 12, border: `1px solid ${color}20` }}>
      <div style={{ position: 'relative', width: 40, height: 40, flexShrink: 0 }}>
        <svg width="40" height="40" viewBox="0 0 40 40" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
          <circle cx="20" cy="20" r="16" fill="none" stroke={color} strokeWidth="3"
            strokeDasharray={`${pct * 1.005} 100.5`} strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 4px ${color}80)`, transition: 'stroke-dasharray .6s ease' }} />
        </svg>
        <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, color }}>{pct}%</span>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>Profile {pct === 100 ? 'Complete ✓' : `${pct}% Complete`}</div>
        {pct < 100 && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{missing.length} field{missing.length > 1 ? 's' : ''} missing</div>}
      </div>
      {pct < 100 && (
        <button onClick={() => navigate('/dashboard/profile')}
          style={{ padding: '6px 14px', background: `${color}12`, border: `1px solid ${color}30`, borderRadius: 8, color, fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
          Complete
        </button>
      )}
    </div>
  );

  return (
    <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(16px)', border: `1px solid ${color}20`, overflow: 'hidden', padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 3, height: 14, background: color, borderRadius: 2, boxShadow: `0 0 6px ${color}60` }} />
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Profile Completeness</h3>
        </div>
        <span style={{ fontWeight: 800, color, fontSize: 18, textShadow: `0 0 10px ${color}50` }}>{pct}%</span>
      </div>
      <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 20, overflow: 'hidden', marginBottom: 14 }}>
        <div style={{ height: '100%', width: `${pct}%`, background: `linear-gradient(90deg,${color},${color}cc)`, borderRadius: 20, transition: 'width .6s ease', boxShadow: `0 0 8px ${color}50` }} />
      </div>
      {pct < 100 ? (
        <>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginBottom: 10 }}>Complete your profile for better recommendations:</div>
          {missing.map(f => (
            <div key={f.key} style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 8 }}>
              <span style={{ color, fontSize: 11, filter: `drop-shadow(0 0 3px ${color})` }}>◯</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>{f.label}</span>
              <button onClick={() => navigate(f.path)}
                style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color, fontWeight: 700, fontSize: 12, fontFamily: 'inherit' }}>
                Add →
              </button>
            </div>
          ))}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '10px 0', color: '#10b981', fontWeight: 700, fontSize: 14 }}>
          ✅ Profile complete!
        </div>
      )}
    </div>
  );
};

export default ProfileCompleteness;
