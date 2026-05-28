import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

/**
 * Minimal brand-only navbar — used by standalone pages (login, register, etc).
 * Dashboard layouts build their own full navbar inline per role.
 */
const Navbar = ({ title = 'AppointMed' }) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav style={{
      height: 60, display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', padding: '0 24px',
      background: 'rgba(8,12,24,0.95)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(0,212,255,0.1)',
      position: 'sticky', top: 0, zIndex: 200,
      boxShadow: '0 2px 20px rgba(0,0,0,0.3)',
    }}>
      {/* Brand */}
      <div
        onClick={() => navigate('/')}
        style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
        <div style={{ fontSize: 24, filter: 'drop-shadow(0 0 8px rgba(0,212,255,0.5))' }}>🏥</div>
        <span style={{ fontWeight: 800, fontSize: 17, background: 'linear-gradient(135deg,#00d4ff,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.3px' }}>
          {title}
        </span>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={toggleTheme}
          title="Toggle theme"
          style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', fontSize: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}>
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
