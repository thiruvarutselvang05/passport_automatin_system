import React from 'react';

const PLATFORM_META = {
  zoom:  { icon: '🔵', name: 'Zoom Meeting',       color: '#2D8CFF', glow: 'rgba(45,140,255,0.4)' },
  meet:  { icon: '🟢', name: 'Google Meet',         color: '#00AC47', glow: 'rgba(0,172,71,0.4)'  },
  teams: { icon: '🟣', name: 'Microsoft Teams',     color: '#7B5EA7', glow: 'rgba(123,94,167,0.4)'},
};

const VideoLinkCard = ({ link, platform = 'zoom', appointmentTime }) => {
  const meta = PLATFORM_META[platform] || { icon: '📹', name: 'Video Consultation', color: '#00d4ff', glow: 'rgba(0,212,255,0.4)' };

  if (!link) return (
    <div style={{ padding: 20, borderRadius: 14, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', textAlign: 'center', opacity: 0.7 }}>
      <div style={{ fontSize: 32, marginBottom: 10, filter: 'grayscale(0.4)' }}>🎥</div>
      <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
        Video link will appear 30 minutes before your appointment
      </p>
    </div>
  );

  return (
    <div style={{ padding: 18, borderRadius: 14, background: 'rgba(14,20,32,0.88)', backdropFilter: 'blur(18px)', border: `1px solid ${meta.color}28`, boxShadow: `0 0 20px ${meta.color}10`, overflow: 'hidden', position: 'relative' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${meta.color},transparent)` }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div style={{ width: 46, height: 46, borderRadius: 12, background: `${meta.color}15`, border: `1px solid ${meta.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, filter: `drop-shadow(0 0 8px ${meta.glow})`, flexShrink: 0 }}>
          {meta.icon}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{meta.name}</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>Click below to join your consultation</div>
        </div>
      </div>
      <a href={link} target="_blank" rel="noopener noreferrer"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px 20px', background: `linear-gradient(135deg,${meta.color},${meta.color}bb)`, borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 14, textDecoration: 'none', boxShadow: `0 4px 16px ${meta.glow}`, transition: 'all .25s' }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${meta.glow}`; }}
        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = `0 4px 16px ${meta.glow}`; }}>
        🎥 Join Video Call
      </a>
    </div>
  );
};

export default VideoLinkCard;
