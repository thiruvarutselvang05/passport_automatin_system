import React, { useState, useEffect } from 'react';

const CountdownTimer = ({ targetDate, onExpire, label = '' }) => {
  const [timeLeft, setTimeLeft] = useState({});

  useEffect(() => {
    const calc = () => {
      const diff = new Date(targetDate) - Date.now();
      if (diff <= 0) { setTimeLeft({ expired: true }); onExpire?.(); return; }
      setTimeLeft({
        days:  Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins:  Math.floor((diff % 3600000) / 60000),
        secs:  Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [targetDate, onExpire]);

  if (timeLeft.expired) return (
    <span style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>
      Expired
    </span>
  );

  const blocks = [
    ...(timeLeft.days > 0 ? [{ val: timeLeft.days, unit: 'days' }] : []),
    { val: String(timeLeft.hours).padStart(2, '0'), unit: 'hrs' },
    { val: String(timeLeft.mins).padStart(2, '0'),  unit: 'min' },
    { val: String(timeLeft.secs).padStart(2, '0'),  unit: 'sec' },
  ];

  const isUrgent = !timeLeft.days && timeLeft.hours < 1;
  const accentColor = isUrgent ? '#ef4444' : '#00d4ff';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      {label && <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{label}</span>}
      <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
        {blocks.map((b, i) => (
          <React.Fragment key={b.unit}>
            <div style={{ textAlign: 'center', background: `${accentColor}10`, border: `1px solid ${accentColor}28`, borderRadius: 8, padding: '4px 8px', minWidth: 34 }}>
              <div style={{ fontSize: 15, fontWeight: 800, fontFamily: 'monospace', color: accentColor, lineHeight: 1, textShadow: `0 0 10px ${accentColor}60` }}>
                {b.val}
              </div>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', fontWeight: 600, marginTop: 2, textTransform: 'uppercase', letterSpacing: '.5px' }}>
                {b.unit}
              </div>
            </div>
            {i < blocks.length - 1 && <span style={{ color: accentColor, fontWeight: 800, fontSize: 14, opacity: 0.6 }}>:</span>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default CountdownTimer;
