import React, { useState } from 'react';
import { getInitials } from '../../utils/helpers';

const GRADIENTS = [
  'linear-gradient(135deg,#6366f1,#8b5cf6)',
  'linear-gradient(135deg,#ec4899,#f43f5e)',
  'linear-gradient(135deg,#10b981,#06b6d4)',
  'linear-gradient(135deg,#f59e0b,#f97316)',
  'linear-gradient(135deg,#3b82f6,#6366f1)',
  'linear-gradient(135deg,#8b5cf6,#ec4899)',
  'linear-gradient(135deg,#00d4ff,#10b981)',
];

const getGradient = name => GRADIENTS[(name?.charCodeAt(0) || 0) % GRADIENTS.length];

const AvatarInitials = ({ name, photo, size = 40, className = '', style: extraStyle = {} }) => {
  const [imgErr, setImgErr] = useState(false);

  if (photo && !imgErr) {
    return (
      <img
        src={photo}
        alt={name}
        onError={() => setImgErr(true)}
        style={{
          width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0,
          boxShadow: `0 0 0 2px rgba(255,255,255,0.08), 0 2px 8px rgba(0,0,0,0.3)`,
          ...extraStyle,
        }}
        className={className}
      />
    );
  }

  const initials = getInitials(name) || '?';

  return (
    <div
      className={className}
      style={{
        width: size, height: size, borderRadius: '50%', flexShrink: 0,
        background: getGradient(name),
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: Math.floor(size * 0.36), fontWeight: 700, color: '#fff',
        letterSpacing: '-0.5px',
        boxShadow: `0 0 0 2px rgba(255,255,255,0.08), 0 2px 10px rgba(0,0,0,0.3)`,
        userSelect: 'none',
        ...extraStyle,
      }}>
      {initials}
    </div>
  );
};

export default AvatarInitials;
