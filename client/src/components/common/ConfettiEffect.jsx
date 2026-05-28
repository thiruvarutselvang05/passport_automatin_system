import { useEffect } from 'react';

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#00d4ff','#f43f5e'];

const ConfettiEffect = ({ trigger = false }) => {
  useEffect(() => {
    if (!trigger) return;

    const style = document.createElement('style');
    style.textContent = `@keyframes confettiFall{to{transform:translateY(110vh) rotate(720deg);opacity:0}}`;
    document.head.appendChild(style);

    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;overflow:hidden';
    document.body.appendChild(container);

    for (let i = 0; i < 120; i++) {
      const el = document.createElement('div');
      const color  = COLORS[i % COLORS.length];
      const size   = 5 + Math.random() * 7;
      const delay  = Math.random() * 0.6;
      const dur    = 1.8 + Math.random() * 1.8;
      const shapes = Math.random() > 0.5 ? '50%' : '2px';
      el.style.cssText = `
        position:absolute;
        width:${size}px;height:${size}px;
        background:${color};
        left:${Math.random() * 100}%;
        top:-20px;
        border-radius:${shapes};
        transform:rotate(${Math.random() * 360}deg);
        box-shadow:0 0 ${size * 0.5}px ${color}80;
        animation:confettiFall ${dur}s ease-in ${delay}s forwards;
      `;
      container.appendChild(el);
    }

    const cleanup = setTimeout(() => {
      container.remove();
      style.remove();
    }, 4500);

    return () => { clearTimeout(cleanup); container.remove(); style.remove(); };
  }, [trigger]);

  return null;
};

export default ConfettiEffect;
