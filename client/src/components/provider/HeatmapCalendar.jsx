import React, { useState } from 'react';

const HeatmapCalendar = ({ data = {} }) => {
  const [tooltip, setTooltip] = useState(null);
  const today = new Date();
  const weeks = [];
  const start = new Date(today);
  start.setDate(start.getDate() - 52 * 7);
  start.setDate(start.getDate() - start.getDay());

  for (let w = 0; w < 53; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      const key = date.toISOString().split('T')[0];
      week.push({ date: key, count: data[key] || 0 });
    }
    weeks.push(week);
  }

  const getColor = count => {
    if (count === 0) return 'rgba(255,255,255,0.04)';
    if (count < 2)  return 'rgba(99,102,241,0.28)';
    if (count < 4)  return 'rgba(99,102,241,0.52)';
    if (count < 6)  return 'rgba(99,102,241,0.76)';
    return '#6366f1';
  };

  const getGlow = count => count >= 4 ? '0 0 6px rgba(99,102,241,0.6)' : 'none';

  return (
    <div style={{ overflowX: 'auto', paddingBottom: 4, position: 'relative' }}>
      <div style={{ display: 'flex', gap: 3 }}>
        {weeks.map((week, wi) => (
          <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {week.map((day, di) => (
              <div
                key={di}
                title={`${day.date}: ${day.count} appointment${day.count !== 1 ? 's' : ''}`}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'scale(1.4)';
                  e.currentTarget.style.zIndex = '10';
                  setTooltip({ date: day.date, count: day.count });
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.zIndex = '1';
                  setTooltip(null);
                }}
                style={{
                  width: 12, height: 12, borderRadius: 3,
                  background: getColor(day.count),
                  border: '1px solid rgba(255,255,255,0.04)',
                  cursor: day.count > 0 ? 'pointer' : 'default',
                  transition: 'transform .12s, box-shadow .12s',
                  boxShadow: getGlow(day.count),
                  position: 'relative',
                }}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 5, alignItems: 'center', marginTop: 10, fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
        <span>Less</span>
        {[0, 1, 3, 5, 7].map(c => (
          <div key={c} style={{ width: 10, height: 10, borderRadius: 2, background: getColor(c), border: '1px solid rgba(255,255,255,0.06)', boxShadow: getGlow(c) }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
};

export default HeatmapCalendar;
