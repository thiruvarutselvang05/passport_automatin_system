import React, { useState } from 'react';
import { formatTime, formatDate } from '../../utils/helpers';

const SlotPicker = ({ slots = [], onSelect, selected }) => {
  const [activeDate, setActiveDate] = useState(null);

  const grouped = slots.reduce((acc, slot) => {
    const date = new Date(slot.startTime).toDateString();
    (acc[date] = acc[date] || []).push(slot);
    return acc;
  }, {});

  const dates = Object.keys(grouped).sort((a, b) => new Date(a) - new Date(b));
  const currentDate = activeDate || dates[0];

  if (dates.length === 0) return (
    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
      <div style={{ fontSize: 40, marginBottom: 12, filter: 'drop-shadow(0 0 10px rgba(0,212,255,0.3))' }}>📅</div>
      <div style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.4)' }}>No available slots</div>
    </div>
  );

  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 10 }}>
        Select a Date
      </div>

      {/* Date tabs */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, marginBottom: 18, scrollbarWidth: 'none' }}>
        {dates.map(date => {
          const d = new Date(date);
          const isActive = date === currentDate;
          const hasSelected = grouped[date].some(s => s.id === selected?.id);
          return (
            <button key={date} onClick={() => setActiveDate(date)}
              style={{ flexShrink: 0, padding: '8px 14px', borderRadius: 11, border: `1px solid ${isActive ? 'rgba(0,212,255,0.5)' : hasSelected ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.08)'}`, background: isActive ? 'rgba(0,212,255,0.1)' : hasSelected ? 'rgba(16,185,129,0.07)' : 'rgba(255,255,255,0.03)', color: isActive ? '#00d4ff' : hasSelected ? '#10b981' : 'rgba(255,255,255,0.55)', fontWeight: isActive ? 700 : 500, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s', textAlign: 'center', minWidth: 54 }}>
              <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2 }}>{d.getDate()}</div>
              <div style={{ fontSize: 10, opacity: 0.7 }}>{d.toLocaleDateString('en', { weekday: 'short' })}</div>
            </button>
          );
        })}
      </div>

      {/* Time slots for selected date */}
      {currentDate && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 10 }}>
            {formatDate(currentDate)} — {grouped[currentDate].length} slot{grouped[currentDate].length !== 1 ? 's' : ''}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {grouped[currentDate].map(slot => {
              const isFull     = (slot.bookedCount || 0) >= (slot.capacity || 1);
              const isSelected = selected?.id === slot.id;
              return (
                <button key={slot.id} disabled={isFull} onClick={() => !isFull && onSelect?.(slot)}
                  style={{ padding: '9px 16px', borderRadius: 11, border: `1.5px solid ${isSelected ? '#00d4ff' : isFull ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)'}`, background: isSelected ? 'rgba(0,212,255,0.12)' : isFull ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.04)', color: isSelected ? '#00d4ff' : isFull ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.75)', cursor: isFull ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: isSelected ? 700 : 500, fontFamily: 'inherit', transition: 'all .18s', opacity: isFull ? 0.5 : 1, boxShadow: isSelected ? '0 0 10px rgba(0,212,255,0.25)' : 'none' }}
                  onMouseEnter={e => { if (!isFull && !isSelected) { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.4)'; e.currentTarget.style.color = '#00d4ff'; } }}
                  onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.borderColor = isFull ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = isFull ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.75)'; } }}>
                  {formatTime(slot.startTime)}
                  {isFull && <span style={{ marginLeft: 5, fontSize: 10, opacity: 0.7 }}>Full</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selected && (
        <div style={{ marginTop: 16, padding: '10px 14px', borderRadius: 10, background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.25)', fontSize: 13, color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ filter: 'drop-shadow(0 0 4px rgba(16,185,129,0.7))' }}>✓</span>
          Selected: {formatDate(selected.startTime)} at {formatTime(selected.startTime)}
        </div>
      )}
    </div>
  );
};

export default SlotPicker;
