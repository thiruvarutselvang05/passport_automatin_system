import React, { useState, useRef } from 'react';

const PinchZoomCalendar = ({ children }) => {
  const [scale, setScale] = useState(1);
  const lastDist = useRef(null);
  const containerRef = useRef(null);

  const dist = (touches) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);

  const onTouchStart = (e) => { if (e.touches.length === 2) lastDist.current = dist(e.touches); };
  const onTouchMove = (e) => {
    if (e.touches.length !== 2 || !lastDist.current) return;
    e.preventDefault();
    const d = dist(e.touches);
    const delta = d / lastDist.current;
    setScale(s => Math.min(3, Math.max(0.5, s * delta)));
    lastDist.current = d;
  };
  const onTouchEnd = () => { lastDist.current = null; };
  const reset = () => setScale(1);

  return (
    <div ref={containerRef} onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} style={{ userSelect:'none', touchAction:'none', position:'relative' }}>
      <div style={{ transform:`scale(${scale})`, transformOrigin:'top left', transition: scale === 1 ? 'transform .3s' : 'none' }}>{children}</div>
      {scale !== 1 && (
        <button onClick={reset} style={{ position:'absolute', top:8, right:8, background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, padding:'4px 10px', cursor:'pointer', fontSize:12, zIndex:10 }}>Reset Zoom</button>
      )}
    </div>
  );
};
export default PinchZoomCalendar;
