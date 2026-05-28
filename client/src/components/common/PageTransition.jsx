import React, { useEffect, useState } from 'react';

const PageTransition = ({ children, className = '' }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  return (
    <div
      className={className}
      style={{
        opacity:    visible ? 1 : 0,
        transform:  visible ? 'translateY(0)' : 'translateY(14px)',
        transition: 'opacity .28s ease-out, transform .28s ease-out',
      }}>
      {children}
    </div>
  );
};

export default PageTransition;
