import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AvatarInitials from '../common/AvatarInitials';
import { formatCurrency } from '../../utils/helpers';

const ProviderCard = ({ provider }) => {
  const navigate = useNavigate();
  const [hover, setHover] = useState(false);
  const { id, name, specialization, rating, reviewCount, price, consultationFee, availableSlots, photo, bio, experience } = provider;
  const fee = price || consultationFee || 0;

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        borderRadius: 18, overflow: 'hidden', cursor: 'pointer',
        background: 'rgba(14,20,32,0.88)', backdropFilter: 'blur(20px)',
        border: `1px solid ${hover ? 'rgba(0,212,255,0.35)' : 'rgba(255,255,255,0.07)'}`,
        boxShadow: hover ? '0 16px 48px rgba(0,0,0,0.4), 0 0 30px rgba(0,212,255,0.08)' : '0 4px 20px rgba(0,0,0,0.25)',
        transform: hover ? 'translateY(-4px)' : 'none',
        transition: 'all .3s cubic-bezier(.4,0,.2,1)',
        position: 'relative',
      }}
      onClick={() => navigate(`/dashboard/provider/${id}`)}>

      {/* Top accent line */}
      <div style={{ height: 2, background: hover ? 'linear-gradient(90deg,transparent,#00d4ff,#6366f1,transparent)' : 'linear-gradient(90deg,transparent,rgba(0,212,255,0.3),transparent)', transition: 'background .3s' }} />

      <div style={{ padding: '20px 20px 18px' }}>
        {/* Header row */}
        <div style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <AvatarInitials name={name} photo={photo} size={54} />
            {availableSlots > 0 && (
              <div style={{ position: 'absolute', bottom: 1, right: 1, width: 13, height: 13, borderRadius: '50%', background: '#10b981', border: '2px solid rgba(14,20,32,0.88)', boxShadow: '0 0 5px rgba(16,185,129,0.7)' }} />
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: hover ? '#00d4ff' : 'rgba(255,255,255,0.92)', transition: 'color .2s' }}>
              {name}
            </div>
            <div style={{ color: '#00d4ff', fontSize: 12, fontWeight: 600, marginBottom: 5 }}>{specialization}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ color: '#f59e0b', fontSize: 13, filter: 'drop-shadow(0 0 4px rgba(245,158,11,0.5))' }}>★</span>
              <span style={{ fontSize: 13, fontWeight: 700 }}>{rating?.toFixed(1) || '—'}</span>
              <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11 }}>({reviewCount || 0})</span>
            </div>
          </div>
        </div>

        {/* Chips */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: '#10b981', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', padding: '4px 10px', borderRadius: 20, fontWeight: 600 }}>
            💰 {formatCurrency(fee)}/slot
          </span>
          {availableSlots > 0 ? (
            <span style={{ fontSize: 11, color: '#00d4ff', background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)', padding: '4px 10px', borderRadius: 20, fontWeight: 600 }}>
              ✅ {availableSlots} slots
            </span>
          ) : (
            <span style={{ fontSize: 11, color: '#ef4444', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', padding: '4px 10px', borderRadius: 20, fontWeight: 600 }}>
              ⚫ Unavailable
            </span>
          )}
          {experience && (
            <span style={{ fontSize: 11, color: '#a855f7', background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)', padding: '4px 10px', borderRadius: 20, fontWeight: 600 }}>
              🎓 {experience} yrs
            </span>
          )}
        </div>

        {/* Bio (shown on hover) */}
        {bio && (
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', lineHeight: 1.6, marginBottom: 14, overflow: 'hidden', maxHeight: hover ? 60 : 0, transition: 'max-height .35s ease', opacity: hover ? 1 : 0 }}>
            {bio.slice(0, 120)}{bio.length > 120 ? '…' : ''}
          </div>
        )}

        {/* CTA */}
        <button
          onClick={e => { e.stopPropagation(); navigate(`/dashboard/provider/${id}`); }}
          style={{ width: '100%', padding: '10px', background: hover ? 'linear-gradient(135deg,#00d4ff,#6366f1)' : 'rgba(0,212,255,0.07)', border: '1px solid rgba(0,212,255,0.25)', borderRadius: 11, color: hover ? '#fff' : '#00d4ff', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .3s', boxShadow: hover ? '0 4px 16px rgba(0,212,255,0.35)' : 'none' }}>
          {availableSlots > 0 ? '📅 Book Appointment' : '👁 View Profile'}
        </button>
      </div>
    </div>
  );
};

export default ProviderCard;
