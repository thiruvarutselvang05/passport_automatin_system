import React, { useState } from 'react';

const PasswordInput = ({ value, onChange, placeholder = 'Password', style: extraStyle = {}, id, name, autoComplete, accent = '#6366f1' }) => {
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ position: 'relative' }}>
      <input
        id={id} name={name}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete || 'current-password'}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: '100%', padding: '13px 48px 13px 16px',
          background: 'rgba(8,14,28,0.85)',
          border: `1px solid ${focused ? accent + '55' : 'rgba(255,255,255,0.1)'}`,
          borderRadius: 12, color: '#e2e8f0', fontSize: 15,
          outline: 'none', fontFamily: 'inherit',
          boxSizing: 'border-box',
          boxShadow: focused ? `0 0 0 3px ${accent}15` : 'none',
          transition: 'all .2s',
          ...extraStyle,
        }}
      />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: show ? accent : 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', padding: 0, transition: 'color .2s' }}>
        {show
          ? <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
          : <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        }
      </button>
    </div>
  );
};

export default PasswordInput;
