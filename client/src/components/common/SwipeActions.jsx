import React, { useRef, useState } from 'react';

const SwipeActions = ({ children, onSwipeLeft, onSwipeRight, leftLabel='Cancel', rightLabel='Confirm', leftColor='#ef4444', rightColor='#10b981' }) => {
  const startX = useRef(null);
  const [offset, setOffset] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const THRESHOLD = 80;

  const onTouchStart = (e) => { startX.current = e.touches[0].clientX; setSwiping(true); };
  const onTouchMove = (e) => {
    if (!startX.current) return;
    const diff = e.touches[0].clientX - startX.current;
    setOffset(Math.max(-120, Math.min(120, diff)));
  };
  const onTouchEnd = () => {
    if (offset < -THRESHOLD && onSwipeLeft) onSwipeLeft();
    else if (offset > THRESHOLD && onSwipeRight) onSwipeRight();
    setOffset(0); setSwiping(false); startX.current = null;
  };

  return (
    <div style={{ position:'relative', overflow:'hidden', borderRadius:12 }}>
      {/* Background actions */}
      <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'stretch' }}>
        <div style={{ flex:1, background:rightColor, display:'flex', alignItems:'center', justifyContent:'flex-start', padding:'0 20px', color:'#fff', fontWeight:700, opacity: offset > 20 ? 1 : 0 }}>{rightLabel}</div>
        <div style={{ flex:1, background:leftColor, display:'flex', alignItems:'center', justifyContent:'flex-end', padding:'0 20px', color:'#fff', fontWeight:700, opacity: offset < -20 ? 1 : 0 }}>{leftLabel}</div>
      </div>
      {/* Content */}
      <div
        onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}
        style={{ transform:`translateX(${offset}px)`, transition: swiping ? 'none' : 'transform .3s ease', willChange:'transform', position:'relative', zIndex:1 }}>
        {children}
      </div>
    </div>
  );
};
export default SwipeActions;
