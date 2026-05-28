export const fadeIn = { animation: 'fadeIn 0.3s ease' };
export const slideUp = { animation: 'slideUp 0.4s ease' };
export const shake = (el) => { if (!el) return; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); };
export const confetti = () => {
  const colors = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981'];
  for (let i = 0; i < 80; i++) {
    const el = document.createElement('div');
    el.style.cssText = `position:fixed;width:8px;height:8px;background:${colors[i%colors.length]};left:${Math.random()*100}vw;top:-10px;border-radius:${Math.random()>0.5?'50%':'2px'};z-index:9999;pointer-events:none;animation:confettiFall ${1+Math.random()*2}s ease forwards`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
};
