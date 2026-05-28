import React from 'react';

const STEP_COLORS = ['#6366f1', '#00d4ff', '#10b981', '#f59e0b'];

const ProgressStepper = ({ steps = [], current = 0 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 28 }}>
    {steps.map((step, i) => {
      const done   = i < current;
      const active = i === current;
      const color  = STEP_COLORS[i] || '#6366f1';
      return (
        <React.Fragment key={i}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: done ? color : active ? color + '20' : 'rgba(255,255,255,0.05)',
              border: `2px solid ${done || active ? color : 'rgba(255,255,255,0.1)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 800, color: done ? '#fff' : active ? color : 'rgba(255,255,255,0.25)',
              transition: 'all .3s', boxShadow: active ? `0 0 12px ${color}50` : 'none',
            }}>
              {done ? '✓' : i + 1}
            </div>
            <span style={{ fontSize: 10, fontWeight: active ? 700 : 500, color: active ? color : done ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.25)', whiteSpace: 'nowrap', letterSpacing: '.3px', transition: 'color .3s' }}>
              {step}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ flex: 1, height: 2, background: i < current ? STEP_COLORS[i] : 'rgba(255,255,255,0.08)', transition: 'background .3s', margin: '0 4px', marginBottom: 20 }} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

export default ProgressStepper;
