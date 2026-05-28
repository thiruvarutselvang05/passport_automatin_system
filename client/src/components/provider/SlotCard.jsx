import React, { useState, useRef, useCallback } from 'react';
import { formatTime, formatDate, formatCurrency } from '../../utils/helpers';
import CountdownTimer from '../common/CountdownTimer';

const LONG_PRESS_DELAY = 600;

/* ── Slot Preview Popup ───────────────────────────────────────────────── */
const SlotPreviewPopup = ({ slot, onClose }) => {
  if (!slot) return null;
  const isFull    = (slot.bookedCount || 0) >= (slot.capacity || 1);
  const remaining = (slot.capacity || 1) - (slot.bookedCount || 0);
  const isUpcoming = slot.startTime && new Date(slot.startTime) > new Date();

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)', zIndex: 1000, animation: 'fadeIn .18s ease' }} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)', zIndex: 1001,
        width: 'min(380px,94vw)',
        background: 'linear-gradient(180deg,rgba(6,10,22,0.99),rgba(3,6,16,0.99))',
        border: '1px solid rgba(0,212,255,0.3)',
        borderRadius: 22, overflow: 'hidden',
        boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 40px rgba(0,212,255,0.08)',
        animation: 'modalPop .22s cubic-bezier(.34,1.56,.64,1)',
      }}>
        <div style={{ height: 2, background: 'linear-gradient(90deg,transparent,#00d4ff,#6366f1,transparent)' }} />
        <div style={{ padding: '22px 24px 20px' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: '#00d4ff', marginBottom: 5 }}>Slot Preview</div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{formatDate(slot.startTime)}</h3>
            </div>
            <button onClick={onClose}
              style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', fontSize: 16, color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
          </div>

          {/* Time block */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, padding: '12px 16px', background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 13 }}>
            <span style={{ fontSize: 24, filter: 'drop-shadow(0 0 8px rgba(0,212,255,0.5))' }}>⏰</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>{formatTime(slot.startTime)} — {formatTime(slot.endTime)}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{slot.duration || slot.durationMinutes || 30} min session</div>
            </div>
          </div>

          {/* Details grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
            {[
              ['💰', 'Price',    slot.price > 0 ? formatCurrency(slot.price) : 'Free', '#10b981'],
              ['👥', 'Capacity', `${remaining} / ${slot.capacity || 1} spots`, remaining <= 2 ? '#f59e0b' : '#00d4ff'],
              ['📍', 'Location', slot.location || 'In-clinic / Online', '#a855f7'],
              ['🏷️', 'Type',     slot.type || 'Consultation', '#6366f1'],
            ].map(([icon, label, value, color]) => (
              <div key={label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 11, padding: '11px 13px' }}>
                <div style={{ fontSize: 18, marginBottom: 5 }}>{icon}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '.5px', fontWeight: 600 }}>{label}</div>
                <div style={{ fontWeight: 700, fontSize: 13, color }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Notes */}
          {slot.notes && (
            <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 11, padding: '10px 14px', marginBottom: 12, fontSize: 13, color: 'rgba(255,255,255,0.65)', lineHeight: 1.6 }}>
              📝 {slot.notes}
            </div>
          )}

          {/* Urgency banners */}
          {remaining <= 3 && remaining > 0 && (
            <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 10, padding: '9px 14px', marginBottom: 10, fontSize: 13, color: '#f59e0b', fontWeight: 700 }}>
              ⚡ Only {remaining} spot{remaining > 1 ? 's' : ''} left — book now!
            </div>
          )}
          {isFull && (
            <div style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10, padding: '9px 14px', marginBottom: 10, fontSize: 13, color: '#ef4444', fontWeight: 700 }}>
              🔴 Fully booked
            </div>
          )}
          {isUpcoming && <div style={{ marginBottom: 12 }}><CountdownTimer targetDate={slot.startTime} label="Starts in:" /></div>}

          <p style={{ textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.25)', margin: 0 }}>Tap outside to dismiss</p>
        </div>
      </div>
    </>
  );
};

/* ── SlotCard ─────────────────────────────────────────────────────────── */
const SlotCard = ({ slot, onBook, onDelete, showBook = true, showDelete = false, viewerCount = 0 }) => {
  const [hovering, setHovering] = useState(false);
  const [preview,  setPreview]  = useState(false);
  const [pressing, setPressing] = useState(false);
  const pressTimer = useRef(null);

  const isFull    = (slot.bookedCount || 0) >= (slot.capacity || 1);
  const remaining = (slot.capacity || 1) - (slot.bookedCount || 0);
  const isUpcoming = slot.startTime && new Date(slot.startTime) > new Date();

  const startPress = useCallback(() => {
    setPressing(true);
    pressTimer.current = setTimeout(() => { setPressing(false); setPreview(true); }, LONG_PRESS_DELAY);
  }, []);
  const cancelPress = useCallback(() => { clearTimeout(pressTimer.current); setPressing(false); }, []);

  const statusColor = isFull ? '#ef4444' : remaining <= 2 ? '#f59e0b' : '#10b981';

  return (
    <>
      {preview && <SlotPreviewPopup slot={slot} onClose={() => setPreview(false)} />}

      <div
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => { setHovering(false); cancelPress(); }}
        onMouseDown={startPress}
        onMouseUp={cancelPress}
        onTouchStart={e => { e.preventDefault(); startPress(); }}
        onTouchEnd={cancelPress}
        onTouchCancel={cancelPress}
        onTouchMove={cancelPress}
        onContextMenu={e => { e.preventDefault(); setPreview(true); }}
        style={{
          borderRadius: 16, overflow: 'hidden', position: 'relative',
          background: 'rgba(14,20,32,0.88)', backdropFilter: 'blur(18px)',
          border: `1px solid ${pressing ? statusColor + '55' : hovering ? 'rgba(0,212,255,0.3)' : 'rgba(255,255,255,0.07)'}`,
          padding: 18,
          transform: pressing ? 'scale(0.97)' : hovering ? 'translateY(-3px)' : 'none',
          boxShadow: pressing ? `0 2px 12px ${statusColor}30` : hovering ? `0 10px 32px rgba(0,0,0,0.35), 0 0 20px rgba(0,212,255,0.07)` : '0 2px 12px rgba(0,0,0,0.2)',
          transition: 'all .25s cubic-bezier(.4,0,.2,1)',
          cursor: 'pointer', userSelect: 'none', WebkitUserSelect: 'none',
          outline: pressing ? `2px solid ${statusColor}80` : 'none',
        }}>

        {/* Top accent */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${statusColor},transparent)`, opacity: hovering ? 1 : 0.4, transition: 'opacity .3s' }} />

        {/* Viewer badge */}
        {viewerCount > 1 && (
          <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444', padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 700 }}>
            👀 {viewerCount} viewing
          </div>
        )}

        {/* Long-press hint */}
        {pressing && (
          <div style={{ position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)', fontSize: 10, color: statusColor, fontWeight: 700, zIndex: 1, whiteSpace: 'nowrap' }}>
            Hold to preview…
          </div>
        )}

        {/* Main content */}
        <div style={{ marginBottom: 12, marginTop: pressing ? 18 : 0, transition: 'margin .1s' }}>
          <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 3 }}>{formatDate(slot.startTime)}</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>
            {formatTime(slot.startTime)} — {formatTime(slot.endTime)}
          </div>
        </div>

        {/* Chips */}
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 12 }}>
          <span style={{ fontSize: 11, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', padding: '3px 10px', borderRadius: 20, color: 'rgba(255,255,255,0.55)', fontWeight: 600 }}>
            ⏱ {slot.duration || slot.durationMinutes || 30} min
          </span>
          <span style={{ fontSize: 11, background: `${statusColor}10`, border: `1px solid ${statusColor}28`, padding: '3px 10px', borderRadius: 20, color: statusColor, fontWeight: 700 }}>
            👥 {remaining}/{slot.capacity || 1} left
          </span>
          {slot.price > 0 && (
            <span style={{ fontSize: 11, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', padding: '3px 10px', borderRadius: 20, color: '#10b981', fontWeight: 700 }}>
              💰 {formatCurrency(slot.price)}
            </span>
          )}
        </div>

        {/* Urgency */}
        {remaining <= 3 && remaining > 0 && (
          <div style={{ fontSize: 11, color: '#f59e0b', marginBottom: 10, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ filter: 'drop-shadow(0 0 4px rgba(245,158,11,0.7))' }}>⚡</span>
            Only {remaining} spot{remaining > 1 ? 's' : ''} left!
          </div>
        )}

        {/* Countdown on hover */}
        {hovering && isUpcoming && (
          <div style={{ marginBottom: 10 }}>
            <CountdownTimer targetDate={slot.startTime} label="Starts in:" />
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8 }}>
          {showBook && (
            <button
              onClick={e => { e.stopPropagation(); onBook?.(slot); }}
              disabled={isFull}
              style={{ flex: 1, padding: '9px 12px', background: isFull ? 'rgba(255,255,255,0.04)' : 'linear-gradient(135deg,#00d4ff,#6366f1)', border: isFull ? '1px solid rgba(255,255,255,0.08)' : 'none', borderRadius: 10, color: isFull ? 'rgba(255,255,255,0.3)' : '#fff', fontWeight: 700, fontSize: 13, cursor: isFull ? 'not-allowed' : 'pointer', fontFamily: 'inherit', boxShadow: isFull ? 'none' : '0 4px 14px rgba(0,212,255,0.3)', transition: 'all .2s' }}>
              {isFull ? 'Fully Booked' : 'Book Slot'}
            </button>
          )}
          {showDelete && (
            <button
              onClick={e => { e.stopPropagation(); onDelete?.(slot.id); }}
              style={{ padding: '9px 13px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)', borderRadius: 10, cursor: 'pointer', fontSize: 16, color: '#ef4444', transition: 'background .2s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.18)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
              title="Delete slot">🗑</button>
          )}
        </div>

        {hovering && !pressing && (
          <div style={{ textAlign: 'center', fontSize: 10, color: 'rgba(255,255,255,0.2)', marginTop: 8 }}>
            Long-press for full details
          </div>
        )}
      </div>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes modalPop{from{opacity:0;transform:translate(-50%,-50%) scale(.9)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}`}</style>
    </>
  );
};

export default SlotCard;
