import React, { useEffect, useRef } from 'react';

const ParallaxHero = ({ children, bgContent, speed = 0.4 }) => {
  const bgRef = useRef(null);

  useEffect(() => {
    const handler = () => {
      if (bgRef.current) bgRef.current.style.transform = `translateY(${window.scrollY * speed}px)`;
    };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, [speed]);

  return (
    <div style={{ position:'relative', overflow:'hidden', minHeight:'60vh' }}>
      <div ref={bgRef} style={{ position:'absolute', inset:0, willChange:'transform' }}>{bgContent}</div>
      <div style={{ position:'relative', zIndex:1 }}>{children}</div>
    </div>
  );
};
export default ParallaxHero;
