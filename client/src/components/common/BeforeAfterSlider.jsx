import React, { useState, useRef, useCallback, useEffect } from 'react';

/**
 * BeforeAfterSlider — Feature #187
 *
 * A draggable divider that reveals a "before" panel on the left and an
 * "after" panel on the right. Used in HealthGamification to compare health
 * metrics over time. Can also be used anywhere two states need visual comparison.
 *
 * Props
 * ─────
 *  beforeLabel   string   Label for the left panel  (default "Before")
 *  afterLabel    string   Label for the right panel (default "After")
 *  beforeContent ReactNode  Content for the left panel
 *  afterContent  ReactNode  Content for the right panel
 *  initialPct    number   Starting divider position 0–100 (default 50)
 *  height        number   Panel height in px (default 280)
 *  accentColor   string   Divider / handle colour (default var(--primary))
 */
const BeforeAfterSlider = ({
  beforeLabel   = 'Before',
  afterLabel    = 'After',
  beforeContent,
  afterContent,
  initialPct    = 50,
  height        = 280,
  accentColor   = 'var(--primary)',
}) => {
  const [pct, setPct]         = useState(initialPct);   // 0–100
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef(null);

  // ── pointer maths ────────────────────────────────────────────────────────
  const calcPct = useCallback((clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPct(Math.min(98, Math.max(2, raw)));
  }, []);

  // Mouse
  const onMouseMove = useCallback((e) => { if (dragging) calcPct(e.clientX); }, [dragging, calcPct]);
  const onMouseUp   = useCallback(() => setDragging(false), []);

  // Touch
  const onTouchMove = useCallback((e) => { calcPct(e.touches[0].clientX); }, [calcPct]);

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup',   onMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup',   onMouseUp);
    };
  }, [dragging, onMouseMove, onMouseUp]);

  return (
    <div
      ref={containerRef}
      style={{
        position:   'relative',
        width:      '100%',
        height:     height,
        borderRadius: 16,
        overflow:   'hidden',
        border:     '1px solid var(--border)',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        cursor:     dragging ? 'ew-resize' : 'default',
      }}
    >
      {/* ── AFTER panel (full width, underneath) ── */}
      <div style={{
        position:   'absolute', inset: 0,
        background: 'var(--surface)',
        display:    'flex', flexDirection: 'column',
      }}>
        <div style={{
          position:   'absolute', top: 10, right: 14,
          fontSize:   11, fontWeight: 800, letterSpacing: '0.7px',
          textTransform: 'uppercase', color: '#10b981',
          background: 'rgba(16,185,129,0.12)',
          border:     '1px solid rgba(16,185,129,0.3)',
          borderRadius: 8, padding: '3px 10px',
        }}>
          {afterLabel}
        </div>
        <div style={{ flex: 1, overflow: 'auto', padding: 20, paddingTop: 40 }}>
          {afterContent}
        </div>
      </div>

      {/* ── BEFORE panel (clipped to left of divider) ── */}
      <div style={{
        position:   'absolute', inset: 0,
        clipPath:   `inset(0 ${100 - pct}% 0 0)`,
        background: 'var(--surface-2)',
        display:    'flex', flexDirection: 'column',
      }}>
        <div style={{
          position:   'absolute', top: 10, left: 14,
          fontSize:   11, fontWeight: 800, letterSpacing: '0.7px',
          textTransform: 'uppercase', color: '#6366f1',
          background: 'rgba(99,102,241,0.12)',
          border:     '1px solid rgba(99,102,241,0.3)',
          borderRadius: 8, padding: '3px 10px',
        }}>
          {beforeLabel}
        </div>
        <div style={{ flex: 1, overflow: 'auto', padding: 20, paddingTop: 40 }}>
          {beforeContent}
        </div>
      </div>

      {/* ── Divider line ── */}
      <div style={{
        position:    'absolute', top: 0, bottom: 0,
        left:        `${pct}%`,
        width:       2,
        background:  accentColor,
        transform:   'translateX(-50%)',
        pointerEvents: 'none',
        boxShadow:   `0 0 8px ${accentColor}60`,
      }} />

      {/* ── Handle ── */}
      <div
        style={{
          position:  'absolute',
          top:       '50%',
          left:      `${pct}%`,
          transform: 'translate(-50%, -50%)',
          width:     38, height: 38,
          borderRadius: '50%',
          background: accentColor,
          border:    '3px solid #fff',
          boxShadow: '0 3px 14px rgba(0,0,0,0.3)',
          cursor:    'ew-resize',
          display:   'flex', alignItems: 'center', justifyContent: 'center',
          zIndex:    2,
          transition: dragging ? 'none' : 'box-shadow .15s',
        }}
        onMouseDown={(e) => { e.preventDefault(); setDragging(true); }}
        onTouchStart={() => setDragging(true)}
        onTouchMove={onTouchMove}
        onTouchEnd={() => setDragging(false)}
      >
        <span style={{ color: '#fff', fontSize: 14, fontWeight: 700, letterSpacing: '-1px' }}>◀▶</span>
      </div>

      {/* ── Percentage readout ── */}
      <div style={{
        position:   'absolute', bottom: 10, left: '50%',
        transform:  'translateX(-50%)',
        fontSize:   10, color: 'var(--text-muted)',
        background: 'var(--surface)',
        border:     '1px solid var(--border)',
        borderRadius: 20, padding: '2px 10px',
        pointerEvents: 'none',
      }}>
        drag to compare
      </div>
    </div>
  );
};

export default BeforeAfterSlider;
