import React from 'react';

/* Single skeleton bar */
const Bar = ({ w = '100%', h = 16, r = 8, style = {} }) => (
  <div style={{
    width: w, height: h, borderRadius: r,
    background: 'linear-gradient(90deg,rgba(255,255,255,0.03) 25%,rgba(255,255,255,0.07) 50%,rgba(255,255,255,0.03) 75%)',
    backgroundSize: '400% 100%',
    animation: 'skelShimmer 1.4s ease infinite',
    ...style,
  }} />
);

/* Card skeleton */
const SkeletonCard = () => (
  <div style={{
    padding: 20, borderRadius: 14,
    background: 'rgba(14,20,32,0.7)',
    border: '1px solid rgba(255,255,255,0.05)',
    backdropFilter: 'blur(12px)',
  }}>
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
      <Bar w={44} h={44} r="50%" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Bar w="65%" h={14} />
        <Bar w="40%" h={11} />
      </div>
    </div>
    <Bar h={11} style={{ marginBottom: 8 }} />
    <Bar w="80%" h={11} style={{ marginBottom: 8 }} />
    <Bar w="55%" h={11} />
  </div>
);

/* Row skeleton (for tables / lists) */
const SkeletonRow = () => (
  <div style={{
    display: 'flex', gap: 16, alignItems: 'center',
    padding: '14px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.04)',
  }}>
    <Bar w={36} h={36} r="50%" style={{ flexShrink: 0 }} />
    <Bar w="28%" h={13} />
    <Bar w="22%" h={13} />
    <Bar w="16%" h={13} />
    <Bar w={60} h={22} r={20} />
  </div>
);

/* ── Default export ────────────────────────────────────────── */
const SkeletonLoader = ({ type = 'card', count = 3 }) => {
  if (type === 'table') {
    return (
      <div style={{
        borderRadius: 14,
        background: 'rgba(14,20,32,0.7)',
        border: '1px solid rgba(255,255,255,0.05)',
        overflow: 'hidden',
      }}>
        {Array.from({ length: count }).map((_, i) => <SkeletonRow key={i} />)}
      </div>
    );
  }

  if (type === 'row') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} style={{ padding: 18, borderRadius: 14, background: 'rgba(14,20,32,0.7)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: 14, alignItems: 'center' }}>
            <Bar w={46} h={46} r={12} style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Bar w="50%" h={14} />
              <Bar w="35%" h={11} />
            </div>
            <Bar w={70} h={22} r={20} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(260px,1fr))' }}>
      {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  );
};

export { SkeletonCard, SkeletonRow };
export default SkeletonLoader;
