/**
 * DribbbleAnimations.jsx
 * Premium animation components inspired by the Dribbble healthcare
 * dashboard motion video — ECG lines, radial rings, floating nodes,
 * morphing cards, stagger reveals, glowing stats.
 */
import React, { useEffect, useRef, useState } from 'react';

/* ══════════════════════════════════════════════════════════
   1. ECG HEARTBEAT CANVAS
   Full animated electrocardiogram line on a canvas.
══════════════════════════════════════════════════════════ */
export function EcgCanvas({ width = 320, height = 80, color = '#00d4ff', speed = 1.6 }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width  = width;
    canvas.height = height;
    const cy = height / 2;
    let offset = 0;
    // ECG waveform points (one cycle, normalised 0–1)
    const wave = [
      [0,.5],[.08,.5],[.10,.35],[.12,.65],[.14,.5],  // P wave
      [.20,.5],[.22,.5],                              // PR segment
      [.23,.52],[.25,.1],[.27,.85],[.29,.5],          // QRS complex
      [.32,.5],[.38,.38],[.44,.5],                    // T wave
      [1,.5],
    ];
    // Build spline pts across full width
    const buildPts = (off) => wave.map(([x,y]) => [
      (x * width + off * speed * 40) % (width + 40) - 20,
      cy + (y - 0.5) * (height * 0.82)
    ]);

    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      // Trail gradient
      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0,   'rgba(0,212,255,0)');
      grad.addColorStop(0.4, color + '60');
      grad.addColorStop(1,   color);
      ctx.strokeStyle = grad;
      ctx.lineWidth   = 1.8;
      ctx.shadowColor = color;
      ctx.shadowBlur  = 8;
      ctx.lineCap     = 'round';
      ctx.lineJoin    = 'round';
      const pts = buildPts(offset);
      ctx.beginPath();
      pts.forEach(([x,y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      ctx.stroke();
      // Moving bright dot at head
      const head = pts[pts.length - 2];
      ctx.save();
      ctx.shadowBlur = 20;
      ctx.fillStyle  = color;
      ctx.beginPath();
      ctx.arc(head[0], head[1], 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      offset += 0.18 * speed;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [width, height, color, speed]);
  return (
    <canvas ref={canvasRef}
      style={{ display: 'block', borderRadius: 8, opacity: 0.9 }} />
  );
}

/* ══════════════════════════════════════════════════════════
   2. RADIAL PROGRESS RING
   Animated SVG ring — draws from 0 to value %.
══════════════════════════════════════════════════════════ */
export function RadialRing({
  value = 75, size = 100, stroke = 8,
  color = '#00d4ff', trackColor = 'rgba(0,212,255,0.1)',
  label = '', sublabel = '', delay = 0
}) {
  const [displayed, setDisplayed] = useState(0);
  const r   = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (displayed / 100) * circ;

  useEffect(() => {
    const timer = setTimeout(() => {
      let start = null;
      const dur = 1200;
      const animate = (ts) => {
        if (!start) start = ts;
        const progress = Math.min((ts - start) / dur, 1);
        // ease-out-cubic
        const ease = 1 - Math.pow(1 - progress, 3);
        setDisplayed(Math.round(ease * value));
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
        {/* Track */}
        <circle cx={size/2} cy={size/2} r={r}
          fill="none" stroke={trackColor} strokeWidth={stroke} />
        {/* Progress */}
        <circle cx={size/2} cy={size/2} r={r}
          fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: 'center',
            transition: 'stroke-dashoffset 0.05s linear',
            filter: `drop-shadow(0 0 6px ${color})`,
          }} />
      </svg>
      <div style={{ textAlign: 'center', zIndex: 1 }}>
        <div style={{ fontSize: size * 0.22, fontWeight: 800, fontFamily: 'monospace', color, lineHeight: 1, textShadow: `0 0 12px ${color}80` }}>
          {displayed}<span style={{ fontSize: size * 0.12 }}>%</span>
        </div>
        {label && <div style={{ fontSize: size * 0.1, color: 'rgba(255,255,255,0.6)', marginTop: 2, lineHeight: 1.2, fontWeight: 600 }}>{label}</div>}
        {sublabel && <div style={{ fontSize: size * 0.09, color: 'rgba(255,255,255,0.35)', lineHeight: 1.2 }}>{sublabel}</div>}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   3. FLOATING DATA NODE CLUSTER
   Orbiting glowing bubbles — like the Dribbble video nodes.
══════════════════════════════════════════════════════════ */
export function FloatingNodes({ nodes = [], size = 260 }) {
  const defaultNodes = [
    { label: 'Heart Rate', value: '72 bpm', color: '#ec4899', angle: 0,    dist: 95 },
    { label: 'Blood O₂',  value: '98%',    color: '#00d4ff', angle: 72,   dist: 90 },
    { label: 'Glucose',   value: '94 mg',  color: '#10b981', angle: 144,  dist: 100 },
    { label: 'Pressure',  value: '120/80', color: '#a855f7', angle: 216,  dist: 88 },
    { label: 'Steps',     value: '8,420',  color: '#f59e0b', angle: 288,  dist: 95 },
  ];
  const allNodes = nodes.length > 0 ? nodes : defaultNodes;
  const cx = size / 2;

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      {/* Central orb */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        width: 64, height: 64, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,212,255,0.3) 0%, rgba(99,102,241,0.1) 60%, transparent 100%)',
        border: '1.5px solid rgba(0,212,255,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'nodePulse 2.5s ease-in-out infinite',
        boxShadow: '0 0 20px rgba(0,212,255,0.25), 0 0 40px rgba(0,212,255,0.1)',
      }}>
        <span style={{ fontSize: 26, filter: 'drop-shadow(0 0 8px #00d4ff)' }}>❤️</span>
      </div>

      {/* Orbit ring */}
      <div style={{
        position: 'absolute', inset: 20, borderRadius: '50%',
        border: '1px dashed rgba(0,212,255,0.15)',
        animation: 'arcRotate 20s linear infinite',
      }} />
      <div style={{
        position: 'absolute', inset: 10, borderRadius: '50%',
        border: '1px solid rgba(99,102,241,0.08)',
        animation: 'arcRotate 14s linear infinite reverse',
      }} />

      {/* Data nodes */}
      {allNodes.map((node, i) => {
        const rad = (node.angle - 90) * Math.PI / 180;
        const x = cx + Math.cos(rad) * node.dist;
        const y = cx + Math.sin(rad) * node.dist;
        return (
          <div key={i} style={{
            position: 'absolute',
            left: x, top: y,
            transform: 'translate(-50%,-50%)',
            background: `linear-gradient(135deg, ${node.color}20, ${node.color}08)`,
            border: `1px solid ${node.color}40`,
            borderRadius: 10,
            padding: '6px 10px',
            minWidth: 72,
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
            boxShadow: `0 4px 16px rgba(0,0,0,0.3), 0 0 12px ${node.color}20`,
            animation: `floatNode ${3.5 + i * 0.4}s ease-in-out infinite`,
            animationDelay: `${-i * 0.7}s`,
            cursor: 'default',
            zIndex: 2,
          }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: node.color, lineHeight: 1.2 }}>{node.value}</div>
            <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.45)', marginTop: 2, fontWeight: 600, letterSpacing: '0.3px' }}>{node.label}</div>
          </div>
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   4. ANIMATED STAT BAR ROW
   Horizontal progress bars that fill on mount.
══════════════════════════════════════════════════════════ */
export function AnimatedStatBars({ stats = [] }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 100); return () => clearTimeout(t); }, []);

  const defaults = [
    { label: 'Appointments', value: 78, color: '#6366f1' },
    { label: 'Completed',    value: 92, color: '#10b981' },
    { label: 'Satisfaction', value: 96, color: '#00d4ff' },
    { label: 'On-time Rate', value: 84, color: '#f59e0b' },
  ];
  const rows = stats.length > 0 ? stats : defaults;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {rows.map((s, i) => (
        <div key={i} style={{ animation: `cardFlyIn 0.5s ease ${i * 0.08}s both` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.65)' }}>{s.label}</span>
            <span style={{ fontSize: 12, fontWeight: 800, color: s.color, fontFamily: 'monospace' }}>
              {mounted ? s.value : 0}%
            </span>
          </div>
          <div style={{ height: 5, borderRadius: 5, background: `${s.color}18`, overflow: 'hidden', position: 'relative' }}>
            <div style={{
              height: '100%', borderRadius: 5,
              background: `linear-gradient(90deg, ${s.color}, ${s.color}cc)`,
              width: mounted ? `${s.value}%` : '0%',
              transition: `width 1.1s cubic-bezier(0.4,0,0.2,1) ${i * 0.12}s`,
              boxShadow: `0 0 8px ${s.color}60`,
              position: 'relative', overflow: 'hidden',
            }}>
              {/* Shimmer */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
                backgroundSize: '200% 100%',
                animation: mounted ? 'barShimmer 2s linear infinite' : 'none',
                animationDelay: `${1.1 + i * 0.12}s`,
              }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   5. NEON GLOW CARD (wrapper)
   Wrap any content in a card with hover depth + neon trace.
══════════════════════════════════════════════════════════ */
export function NeonCard({ children, color = '#6366f1', style = {}, className = '', delay = 0 }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`card-fly-in ${className}`}
      style={{
        background: hover
          ? `linear-gradient(135deg, ${color}08, ${color}03)`
          : 'var(--surface)',
        border: `1px solid ${hover ? color + '50' : 'var(--border)'}`,
        borderRadius: 16,
        padding: '20px',
        transform: hover ? 'translateY(-5px) perspective(500px) rotateX(2deg)' : 'translateY(0)',
        boxShadow: hover
          ? `0 20px 50px rgba(0,0,0,0.3), 0 0 30px ${color}18`
          : '0 2px 8px rgba(0,0,0,0.15)',
        transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
        animationDelay: `${delay}s`,
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Top glow beam */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        opacity: hover ? 1 : 0.3,
        transition: 'opacity 0.3s',
      }} />
      {children}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   6. PARTICLE FIELD (reusable version of the landing one)
══════════════════════════════════════════════════════════ */
export function MiniParticleField({ style = {} }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = canvas.width  = canvas.offsetWidth  || 400;
    let H = canvas.height = canvas.offsetHeight || 200;
    const resize = () => { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; };
    window.addEventListener('resize', resize);
    const pts = Array.from({ length: 30 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1 + 0.3,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.3 + 0.05,
      color: ['#00d4ff','#6366f1','#10b981'][Math.floor(Math.random() * 3)],
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return (
    <canvas ref={canvasRef} style={{
      position: 'absolute', inset: 0, pointerEvents: 'none',
      width: '100%', height: '100%', ...style
    }} />
  );
}

/* ══════════════════════════════════════════════════════════
   7. ANIMATED HEALTH DASHBOARD WIDGET
   Full mini-dashboard card as seen in Dribbble video:
   ECG line + radial rings + stat bars all together.
══════════════════════════════════════════════════════════ */
export function HealthDashboardWidget({ style = {} }) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(4,8,16,0.96), rgba(10,16,30,0.96))',
      border: '1px solid rgba(0,212,255,0.15)',
      borderRadius: 20,
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
      ...style,
    }}>
      <MiniParticleField />
      {/* Top beam */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#00d4ff,#6366f1,transparent)' }} />
      {/* HUD grid */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,212,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,1) 1px,transparent 1px)', backgroundSize: '30px 30px', opacity: 0.018, pointerEvents: 'none' }} />

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, position: 'relative', zIndex: 1 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'rgba(255,255,255,0.9)', letterSpacing: '0.3px' }}>Health Overview</div>
          <div style={{ fontSize: 11, color: 'rgba(0,212,255,0.6)', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>Live Monitoring</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 20, padding: '4px 10px', fontSize: 10, color: '#10b981', fontWeight: 700 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px rgba(16,185,129,0.8)', display: 'inline-block', animation: 'livePulse 1.5s ease infinite' }} />
          LIVE
        </div>
      </div>

      {/* ECG Line */}
      <div style={{ marginBottom: 20, position: 'relative', zIndex: 1 }}>
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 6 }}>Cardiac Rhythm</div>
        <EcgCanvas width={280} height={60} color="#ec4899" speed={1.4} />
      </div>

      {/* Radial rings row */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-around', marginBottom: 20, position: 'relative', zIndex: 1 }}>
        <RadialRing value={87} size={80} stroke={7} color="#00d4ff"  label="Oxygen"   delay={200} />
        <RadialRing value={94} size={80} stroke={7} color="#10b981"  label="Fitness"  delay={350} />
        <RadialRing value={73} size={80} stroke={7} color="#a855f7"  label="Recovery" delay={500} />
      </div>

      {/* Stat bars */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <AnimatedStatBars stats={[
          { label: 'Appointments kept', value: 88, color: '#6366f1' },
          { label: 'Health score',      value: 91, color: '#00d4ff' },
          { label: 'Medication rate',   value: 76, color: '#10b981' },
        ]} />
      </div>
    </div>
  );
}
