import React from 'react';

const MapView = ({ providers = [], onSelect }) => (
  <div style={{ background: 'rgba(8,12,24,0.9)', borderRadius: 16, overflow: 'hidden', position: 'relative', minHeight: 320, border: '1px solid rgba(0,212,255,0.15)' }}>
    {/* Grid overlay for map feel */}
    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,212,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.04) 1px, transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none' }} />

    {/* Radial glow */}
    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />

    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14, padding: '24px 20px' }}>
      <div style={{ fontSize: 48, filter: 'drop-shadow(0 0 16px rgba(0,212,255,0.5))' }}>🗺️</div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 5 }}>Map View</div>
        <p style={{ color: 'rgba(255,255,255,0.4)', margin: '0 0 14px', fontSize: 13 }}>
          {providers.length} provider{providers.length !== 1 ? 's' : ''} nearby
        </p>
      </div>
      {providers.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {providers.slice(0, 5).map((p, i) => (
            <button key={i} onClick={() => onSelect?.(p)}
              style={{ padding: '7px 14px', background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.25)', borderRadius: 9, color: '#00d4ff', fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', transition: 'background .2s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.18)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,212,255,0.08)'}>
              📍 {p.name || p.providerName || `Provider ${i + 1}`}
            </button>
          ))}
        </div>
      )}
      <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: 11, margin: 0, textAlign: 'center' }}>
        Add a Google Maps API key in .env to enable live map
      </p>
    </div>
  </div>
);

export default MapView;
