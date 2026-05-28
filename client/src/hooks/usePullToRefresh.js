import { useEffect } from 'react';
const usePullToRefresh = (onRefresh) => {
  useEffect(() => {
    let startY = 0;
    const onTouchStart = e => { startY = e.touches[0].clientY; };
    const onTouchEnd = e => {
      const diff = e.changedTouches[0].clientY - startY;
      if (diff > 80 && window.scrollY === 0) onRefresh();
    };
    document.addEventListener('touchstart', onTouchStart);
    document.addEventListener('touchend', onTouchEnd);
    return () => { document.removeEventListener('touchstart', onTouchStart); document.removeEventListener('touchend', onTouchEnd); };
  }, [onRefresh]);
};
export default usePullToRefresh;
