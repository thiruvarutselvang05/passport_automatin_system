import React from 'react';

const LEVELS = [
  { score: 0, label: '',           color: '' },
  { score: 1, label: 'Very Weak',  color: '#ef4444' },
  { score: 2, label: 'Weak',       color: '#f97316' },
  { score: 3, label: 'Fair',       color: '#f59e0b' },
  { score: 4, label: 'Good',       color: '#3b82f6' },
  { score: 5, label: 'Strong',     color: '#10b981' },
];

const PasswordStrength = ({ password }) => {
  if (!password) return null;

  let score = 0;
  if (password.length >= 8)          score++;
  if (password.length >= 12)         score++;
  if (/[A-Z]/.test(password))        score++;
  if (/[0-9]/.test(password))        score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const { label, color } = LEVELS[score] || LEVELS[5];

  const reqs = [
    { met: password.length >= 8,          text: 'At least 8 characters' },
    { met: /[A-Z]/.test(password),        text: 'One uppercase letter'  },
    { met: /[0-9]/.test(password),        text: 'One number'            },
    { met: /[^A-Za-z0-9]/.test(password), text: 'One special character' },
  ];

  return (
    <div style={{ marginTop: 8 }}>
      {/* Bar */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
        {[1,2,3,4,5].map(i => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: i <= score ? color : 'rgba(255,255,255,0.06)', transition: 'background .3s', boxShadow: i <= score && score >= 4 ? `0 0 6px ${color}60` : 'none' }} />
        ))}
      </div>
      {/* Label */}
      {label && (
        <div style={{ fontSize: 11, fontWeight: 700, color, marginBottom: 8, textShadow: `0 0 8px ${color}50` }}>
          Strength: {label}
        </div>
      )}
      {/* Requirements */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {reqs.map((r, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, color: r.met ? '#10b981' : 'rgba(255,255,255,0.3)', transition: 'color .2s' }}>
            <span style={{ filter: r.met ? 'drop-shadow(0 0 3px rgba(16,185,129,0.7))' : 'none', fontSize: 12 }}>{r.met ? '✓' : '○'}</span>
            {r.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordStrength;
