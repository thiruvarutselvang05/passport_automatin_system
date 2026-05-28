import React, { useState } from 'react';
import { formatDateTime } from '../../utils/helpers';
import StatusBadge from '../common/StatusBadge';

const STATUS_COLOR = { CONFIRMED: '#10b981', PENDING: '#f59e0b', CANCELLED: '#ef4444', COMPLETED: '#6366f1' };

const AppointmentCard = ({ appointment, appt: apptProp, onCancel, onReschedule, onFeedback, showActions = true }) => {
  const appt  = appointment || apptProp || {};
  const [hover, setHover] = useState(false);
  const isPast      = new Date(appt.slotStartTime || appt.startTime) < new Date();
  const canCancel   = !isPast && ['CONFIRMED', 'PENDING'].includes(appt.status);
  const canFeedback = isPast && appt.status === 'COMPLETED' && !appt.hasReview;
  const statusColor = STATUS_COLOR[appt.status] || '#64748b';

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        borderRadius: 14, overflow: 'hidden',
        background: 'rgba(14,20,32,0.88)', backdropFilter: 'blur(18px)',
        border: `1px solid ${hover ? statusColor + '35' : 'rgba(255,255,255,0.07)'}`,
        boxShadow: hover ? `0 8px 32px rgba(0,0,0,0.35), 0 0 20px ${statusColor}08` : '0 2px 12px rgba(0,0,0,0.2)',
        transform: hover ? 'translateY(-2px)' : 'none',
        transition: 'all .25s cubic-bezier(.4,0,.2,1)',
        position: 'relative',
      }}>
      {/* Status accent bar */}
      <div style={{ height: 2, background: `linear-gradient(90deg,transparent,${statusColor},transparent)`, opacity: hover ? 1 : 0.5, transition: 'opacity .3s' }} />

      <div style={{ padding: '16px 18px' }}>
        {/* Top row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Dr. {appt.providerName || appt.provider?.name || 'Provider'}
            </div>
            {(appt.providerSpecialization || appt.specialization) && (
              <div style={{ color: statusColor, fontSize: 12, fontWeight: 600 }}>{appt.providerSpecialization || appt.specialization}</div>
            )}
          </div>
          <StatusBadge status={appt.status} />
        </div>

        {/* Date */}
        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
          <span>📅</span> {formatDateTime(appt.slotStartTime || appt.startTime)}
        </div>

        {/* Notes */}
        {appt.notes && (
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 10, fontStyle: 'italic', lineHeight: 1.5 }}>
            "{appt.notes.slice(0, 80)}{appt.notes.length > 80 ? '…' : ''}"
          </div>
        )}

        {/* Footer chips + actions */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 4 }}>
          {appt.id && (
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: 10, fontFamily: 'monospace', letterSpacing: 0.5 }}>
              #{(appt.id?.slice(0, 8) || '').toUpperCase()}
            </span>
          )}
          {appt.paymentStatus && (
            <span style={{ fontSize: 10, color: '#10b981', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', padding: '2px 8px', borderRadius: 10, fontWeight: 600 }}>
              {appt.paymentStatus}
            </span>
          )}
          {showActions && (
            <>
              {canCancel && (
                <button onClick={() => onCancel?.(appt.id)}
                  style={{ marginLeft: 'auto', padding: '4px 12px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)', borderRadius: 8, color: '#ef4444', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', transition: 'background .2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.18)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}>
                  Cancel
                </button>
              )}
              {canFeedback && (
                <button onClick={() => onFeedback?.(appt)}
                  style={{ padding: '4px 12px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.22)', borderRadius: 8, color: '#f59e0b', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>
                  ⭐ Review
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppointmentCard;
