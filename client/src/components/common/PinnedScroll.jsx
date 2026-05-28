import React, { useRef, useEffect } from "react";

const PinnedScroll = ({ children, id }) => {
  const containerRef = useRef(null);
  const scrollRef = useRef(null);
  const targetProgress = useRef(0);
  const currentProgress = useRef(0);
  const animationFrame = useRef(null);
  const ticking = useRef(false);
  
  // To handle children elegantly if it's an array or a single element
  const totalPanels = React.Children.count(children);

  useEffect(() => {
    const render = () => {
      const diff = targetProgress.current - currentProgress.current;
      
      if (Math.abs(diff) < 0.0001) {
        currentProgress.current = targetProgress.current;
        ticking.current = false;
      } else {
        currentProgress.current += diff * 0.08;
      }
      
      if (scrollRef.current) {
        const translateX = currentProgress.current * (totalPanels - 1) * 100;
        // Using translate3d for hardware acceleration
        scrollRef.current.style.transform = `translate3d(-${translateX}vw, 0, 0)`;
      }
      
      if (ticking.current) {
        animationFrame.current = requestAnimationFrame(render);
      }
    };
    
    const triggerRender = () => {
        if (!ticking.current) {
            ticking.current = true;
            animationFrame.current = requestAnimationFrame(render);
        }
    };

    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const { top, height } = containerRef.current.getBoundingClientRect();
      const scrollableDistance = height - window.innerHeight;
      
      let progress = -top / scrollableDistance;
      progress = Math.max(0, Math.min(1, progress));
      
      targetProgress.current = progress;
      triggerRender();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
    };
  }, [totalPanels]);

  return (
    <div id={id} ref={containerRef} className="pinned-scroll-container" style={{ position: 'relative', width: '100%', height: `${totalPanels * 100}vh` }}>
      <div className="pinned-scroll-sticky" style={{ position: 'sticky', top: 0, width: '100%', height: '100vh', overflow: 'hidden' }}>
        <div ref={scrollRef} className="pinned-scroll-content" style={{ display: 'flex', height: '100%', width: 'fit-content', willChange: 'transform' }}>
          {/* We ensure every child takes up 100vw */}
          {React.Children.map(children, child => (
             <div style={{ width: '100vw', height: '100vh', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               {child}
             </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PinnedScroll;
