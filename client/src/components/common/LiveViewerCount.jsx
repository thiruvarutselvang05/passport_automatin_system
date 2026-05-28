import React, { useState, useEffect } from 'react';
import { getSocket } from '../../socket';

const LiveViewerCount = ({ slotId }) => {
  const [count, setCount] = useState(1);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !slotId) return;
    socket.emit('slot:view', { slotId });
    socket.on(`slot:viewers:${slotId}`, setCount);
    return () => {
      socket.emit('slot:leave', { slotId });
      socket.off(`slot:viewers:${slotId}`);
    };
  }, [slotId]);

  if (count <= 1) return null;

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '4px 11px', borderRadius: 20,
      background: 'rgba(239,68,68,0.1)',
      border: '1px solid rgba(239,68,68,0.28)',
      fontSize: 11, fontWeight: 700, color: '#ef4444',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ef4444', display: 'inline-block', boxShadow: '0 0 6px rgba(239,68,68,0.8)', animation: 'livePulse 1.5s ease infinite' }} />
      {count} viewing this slot
      <style>{`@keyframes livePulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(1.35)}}`}</style>
    </div>
  );
};

export default LiveViewerCount;
