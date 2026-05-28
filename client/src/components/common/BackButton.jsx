import React from 'react';
import { useNavigate } from 'react-router-dom';

const BackButton = ({ to, label, style = {} }) => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => to ? navigate(to) : navigate(-1)}
      title={label || 'Go back'}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 9, padding: '7px 14px',
        cursor: 'pointer', fontSize: 13, fontWeight: 600,
        color: 'rgba(255,255,255,0.5)',
        transition: 'all .2s', marginBottom: 16, lineHeight: 1,
        fontFamily: 'inherit', backdropFilter: 'blur(8px)',
        ...style,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(0,212,255,0.08)';
        e.currentTarget.style.color = '#00d4ff';
        e.currentTarget.style.borderColor = 'rgba(0,212,255,0.35)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
        e.currentTarget.style.color = 'rgba(255,255,255,0.5)';
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
      }}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="15 18 9 12 15 6" />
      </svg>
      {label || 'Back'}
    </button>
  );
};

export default BackButton;
