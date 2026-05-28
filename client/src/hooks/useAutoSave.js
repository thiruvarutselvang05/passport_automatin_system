import { useEffect, useRef } from 'react';
const useAutoSave = (data, key, delay = 1000) => {
  const timer = useRef(null);
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      localStorage.setItem(`draft_${key}`, JSON.stringify(data));
    }, delay);
    return () => clearTimeout(timer.current);
  }, [data, key, delay]);
  const load = () => { try { return JSON.parse(localStorage.getItem(`draft_${key}`)) || null; } catch { return null; } };
  const clear = () => localStorage.removeItem(`draft_${key}`);
  return { load, clear };
};
export default useAutoSave;
