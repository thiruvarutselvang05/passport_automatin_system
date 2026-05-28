import React, { useState } from 'react';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'];

const RatingSlider = ({ value = 0, onChange, max = 5, readonly = false, showLabel = false }) => {
  const [hover, setHover] = useState(0);
  const display = hover || value;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {Array.from({ length: max }).map((_, i) => {
        const filled = display > i;
        return (
          <button
            key={i}
            type="button"
            disabled={readonly}
            onClick={() => !readonly && onChange?.(i + 1)}
            onMouseEnter={() => !readonly && setHover(i + 1)}
            onMouseLeave={() => setHover(0)}
            style={{
              background: 'none', border: 'none', padding: '1px',
              cursor: readonly ? 'default' : 'pointer',
              fontSize: readonly ? 15 : 20,
              lineHeight: 1,
              transition: 'transform .15s, filter .15s',
              transform: filled ? (readonly ? 'scale(1)' : 'scale(1.2)') : 'scale(1)',
              filter: filled ? 'drop-shadow(0 0 4px rgba(245,158,11,0.7))' : 'none',
              color: filled ? '#f59e0b' : 'rgba(255,255,255,0.15)',
            }}>
            ★
          </button>
        );
      })}
      {!readonly && showLabel && value > 0 && (
        <span style={{ marginLeft: 6, fontSize: 12, color: '#f59e0b', fontWeight: 700 }}>
          {LABELS[value]}
        </span>
      )}
      {!readonly && !showLabel && value > 0 && (
        <span style={{ marginLeft: 6, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
          {value}/{max}
        </span>
      )}
    </div>
  );
};

export default RatingSlider;
