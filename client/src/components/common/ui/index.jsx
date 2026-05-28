/**
 * AppointMed Premium UI Component Library
 * Reusable glassmorphism + neon design system components
 */
import React, { useState, useRef, useCallback } from 'react';

/* ──────────────────────────────────────────────────────────────
   NeonButton — Glowing interactive button with multiple variants
──────────────────────────────────────────────────────────────── */
export function NeonButton({
  children, onClick, variant = 'primary', size = 'md', disabled = false,
  loading = false, fullWidth = false, icon, style: extStyle = {}, type = 'button',
}) {
  const [active, setActive] = useState(false);
  const variants = {
    primary:  { bg: 'linear-gradient(135deg,#00d4ff,#6366f1)', color: '#fff', border: 'none', shadow: '0 4px 20px rgba(0,212,255,0.35)', hoverShadow: '0 8px 32px rgba(0,212,255,0.55)' },
    secondary: { bg: 'transparent', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.4)', shadow: 'none', hoverShadow: '0 0 20px rgba(0,212,255,0.2)' },
    success:   { bg: 'linear-gradient(135deg,#10b981,#059669)', color: '#fff', border: 'none', shadow: '0 4px 20px rgba(16,185,129,0.35)', hoverShadow: '0 8px 32px rgba(16,185,129,0.5)' },
    danger:    { bg: 'linear-gradient(135deg,#ef4444,#dc2626)', color: '#fff', border: 'none', shadow: '0 4px 20px rgba(239,68,68,0.35)', hoverShadow: '0 8px 32px rgba(239,68,68,0.5)' },
    amber:     { bg: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#fff', border: 'none', shadow: '0 4px 20px rgba(245,158,11,0.35)', hoverShadow: '0 8px 32px rgba(245,158,11,0.5)' },
    ghost:     { bg: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.1)', shadow: 'none', hoverShadow: 'none' },
  };
  const sizes = { sm: { padding: '7px 16px', fontSize: 12, borderRadius: 8 }, md: { padding: '10px 22px', fontSize: 14, borderRadius: 10 }, lg: { padding: '14px 32px', fontSize: 16, borderRadius: 12 }, xl: { padding: '17px 40px', fontSize: 18, borderRadius: 14 } };
  const v = variants[variant] || variants.primary;
  const s = sizes[size] || sizes.md;
  const [hover, setHover] = useState(false);

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setActive(false); }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        background: v.bg, color: disabled ? 'rgba(255,255,255,0.3)' : v.color,
        border: v.border, borderRadius: s.borderRadius,
        padding: s.padding, fontSize: s.fontSize, fontWeight: 700,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        width: fullWidth ? '100%' : 'auto',
        boxShadow: hover && !disabled ? v.hoverShadow : v.shadow,
        transform: active ? 'scale(0.97)' : hover ? 'translateY(-2px)' : 'none',
        transition: 'all .25s cubic-bezier(.4,0,.2,1)',
        fontFamily: 'inherit', position: 'relative', overflow: 'hidden',
        backdropFilter: variant === 'secondary' || variant === 'ghost' ? 'blur(8px)' : 'none',
        ...extStyle,
      }}>
      {hover && !disabled && (variant === 'primary' || variant === 'success' || variant === 'danger' || variant === 'amber') && (
        <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.12) 50%,transparent 60%)', animation: 'btnShimmer .6s ease forwards', pointerEvents: 'none' }} />
      )}
      {loading ? (
        <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin .7s linear infinite', flexShrink: 0 }} />
      ) : icon ? (
        <span style={{ fontSize: s.fontSize * 1.1 }}>{icon}</span>
      ) : null}
      {children}
      <style>{`@keyframes btnShimmer{from{transform:translateX(-100%)}to{transform:translateX(200%)}} @keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </button>
  );
}

/* ──────────────────────────────────────────────────────────────
   GlassCard — Glassmorphism card with optional glow and tilt
──────────────────────────────────────────────────────────────── */
export function GlassCard({
  children, color = '#00d4ff', padding = '24px', style: extStyle = {},
  onClick, tilt = false, glow = false, topAccent = false,
}) {
  const [hover, setHover] = useState(false);
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 });
  const ref = useRef(null);
  const onMove = useCallback(e => {
    if (!tilt) return;
    const r = ref.current ? ref.current.getBoundingClientRect() : null; if (!r) return;
    setMouse({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  }, [tilt]);
  const tX = tilt && hover ? (mouse.y - 0.5) * 8 : 0;
  const tY = tilt && hover ? (mouse.x - 0.5) * -8 : 0;

  return (
    <div ref={ref} onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setMouse({ x: 0.5, y: 0.5 }); }}
      onMouseMove={onMove}
      style={{
        position: 'relative', borderRadius: 16, overflow: 'hidden',
        background: hover && glow
          ? 'radial-gradient(circle at ' + (mouse.x * 100) + '% ' + (mouse.y * 100) + '%, ' + color + '10 0%, rgba(14,20,32,0.92) 65%)'
          : 'rgba(14,20,32,0.85)',
        backdropFilter: 'blur(20px)',
        border: '1px solid ' + (hover ? color + '40' : 'rgba(255,255,255,0.07)'),
        boxShadow: hover && glow
          ? '0 20px 60px rgba(0,0,0,0.4), 0 0 30px ' + color + '18'
          : '0 4px 24px rgba(0,0,0,0.25)',
        transform: tilt && hover
          ? 'perspective(700px) rotateX(' + tX + 'deg) rotateY(' + tY + 'deg) scale(1.01)'
          : 'scale(1)',
        transition: 'all .3s cubic-bezier(.4,0,.2,1)',
        cursor: onClick ? 'pointer' : 'default',
        padding, ...extStyle,
      }}>
      {topAccent && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,' + color + ',transparent)', opacity: hover ? 1 : 0.5, transition: 'opacity .3s' }} />
      )}
      {children}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   AnimatedInput — Premium styled input with floating label
──────────────────────────────────────────────────────────────── */
export function AnimatedInput({
  label, type = 'text', value, onChange, error, placeholder, icon,
  disabled = false, required = false, autoComplete, name, id,
  style: extStyle = {}, inputStyle = {}, onBlur, onFocus,
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = value !== '' && value !== undefined && value !== null;
  const accentColor = error ? '#ef4444' : focused ? '#00d4ff' : 'rgba(30,45,70,1)';

  return (
    <div style={{ position: 'relative', ...extStyle }}>
      <div style={{
        position: 'relative',
        background: 'rgba(14,20,32,0.8)',
        border: '1px solid ' + accentColor,
        borderRadius: 12,
        transition: 'border-color .25s, box-shadow .25s',
        boxShadow: focused ? '0 0 0 3px ' + (error ? 'rgba(239,68,68,0.15)' : 'rgba(0,212,255,0.12)') : 'none',
        display: 'flex', alignItems: 'center',
      }}>
        {icon && (
          <span style={{ position: 'absolute', left: 14, fontSize: 16, color: focused ? '#00d4ff' : 'rgba(255,255,255,0.3)', transition: 'color .25s', pointerEvents: 'none', zIndex: 1 }}>{icon}</span>
        )}
        <input
          id={id} name={name} type={type} value={value}
          onChange={onChange} disabled={disabled} required={required}
          autoComplete={autoComplete} placeholder={focused ? placeholder : ''}
          onFocus={e => { setFocused(true); onFocus && onFocus(e); }}
          onBlur={e => { setFocused(false); onBlur && onBlur(e); }}
          style={{
            width: '100%', padding: label ? '22px 14px 8px ' + (icon ? '42px' : '14px') : '13px 14px 13px ' + (icon ? '42px' : '14px'),
            background: 'transparent', border: 'none', outline: 'none',
            color: disabled ? 'rgba(255,255,255,0.3)' : 'var(--text, #e2e8f0)',
            fontSize: 14, fontFamily: 'inherit', fontWeight: 500,
            cursor: disabled ? 'not-allowed' : 'text',
            ...inputStyle,
          }}
        />
        {label && (
          <label style={{
            position: 'absolute', left: icon ? 42 : 14, pointerEvents: 'none',
            fontSize: focused || hasValue ? 10 : 14,
            top: focused || hasValue ? 7 : '50%',
            transform: focused || hasValue ? 'none' : 'translateY(-50%)',
            color: error ? '#ef4444' : focused ? '#00d4ff' : 'rgba(255,255,255,0.35)',
            fontWeight: focused || hasValue ? 700 : 400,
            letterSpacing: focused || hasValue ? '.5px' : 0,
            textTransform: focused || hasValue ? 'uppercase' : 'none',
            transition: 'all .2s cubic-bezier(.4,0,.2,1)',
          }}>
            {label}{required && ' *'}
          </label>
        )}
      </div>
      {error && (
        <div style={{ fontSize: 11, color: '#ef4444', marginTop: 5, paddingLeft: 4, fontWeight: 600 }}>
          ⚠ {error}
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   PageContainer — Full-screen page wrapper with optional header
──────────────────────────────────────────────────────────────── */
export function PageContainer({ children, title, subtitle, actions, maxWidth = 1260, style: extStyle = {} }) {
  return (
    <div style={{ padding: 'clamp(16px,2.5vw,32px) clamp(16px,3vw,36px)', maxWidth, animation: 'fadeSlideUp .35s ease both', ...extStyle }}>
      {(title || actions) && (
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
          {title && (
            <div>
              <h1 style={{ margin: '0 0 4px', fontSize: 'clamp(1.3rem,2.5vw,1.9rem)', fontWeight: 800, color: 'var(--text, #e2e8f0)', lineHeight: 1.2 }}>{title}</h1>
              {subtitle && <p style={{ margin: 0, color: 'var(--text-muted, #64748b)', fontSize: 14, lineHeight: 1.5 }}>{subtitle}</p>}
            </div>
          )}
          {actions && <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   SectionHeader — Consistent section headings
──────────────────────────────────────────────────────────────── */
export function SectionHeader({ title, subtitle, action, color = '#00d4ff' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, gap: 12, flexWrap: 'wrap' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 3, height: 18, background: color, borderRadius: 2, boxShadow: '0 0 8px ' + color + '70' }} />
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text, #e2e8f0)' }}>{title}</h3>
        </div>
        {subtitle && <p style={{ margin: '4px 0 0 13px', fontSize: 12, color: 'var(--text-muted, #64748b)' }}>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   EmptyState — Elegant empty/no-data state
──────────────────────────────────────────────────────────────── */
export function EmptyState({ icon = '📭', title = 'Nothing here yet', subtitle, action, color = '#00d4ff' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '56px 24px', textAlign: 'center', animation: 'fadeSlideUp .4s ease both' }}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: color + '10', border: '2px solid ' + color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, marginBottom: 20, boxShadow: '0 0 30px ' + color + '10' }}>
        {icon}
      </div>
      <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 700, color: 'var(--text, #e2e8f0)' }}>{title}</h3>
      {subtitle && <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--text-muted, #64748b)', maxWidth: 320, lineHeight: 1.6 }}>{subtitle}</p>}
      {action && action}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   LoadingSpinner — Various spinner styles
──────────────────────────────────────────────────────────────── */
export function LoadingSpinner({ size = 32, color = '#00d4ff', label, fullScreen = false }) {
  const spinner = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, justifyContent: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <div style={{ position: 'absolute', inset: 0, border: '2px solid ' + color + '20', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', inset: 0, border: '2px solid transparent', borderTopColor: color, borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
        <div style={{ position: 'absolute', inset: size * 0.2 + 'px', border: '2px solid transparent', borderTopColor: color + '60', borderRadius: '50%', animation: 'spin .5s linear infinite reverse' }} />
      </div>
      {label && <span style={{ fontSize: 13, color: 'var(--text-muted, #64748b)', fontWeight: 500 }}>{label}</span>}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (fullScreen) {
    return (
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,16,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
        {spinner}
      </div>
    );
  }

  return spinner;
}

/* ──────────────────────────────────────────────────────────────
   StatCard — Premium metric card with animation
──────────────────────────────────────────────────────────────── */
export function StatCard({ icon, value, label, color = '#00d4ff', trend, onClick, loading = false }) {
  const [hover, setHover] = useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        padding: '22px', borderRadius: 16, position: 'relative', overflow: 'hidden',
        background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(20px)',
        border: '1px solid ' + (hover ? color + '40' : 'rgba(255,255,255,0.07)'),
        boxShadow: hover ? '0 0 32px ' + color + '20, 0 12px 32px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.25)',
        transform: hover ? 'translateY(-4px)' : 'none',
        transition: 'all .28s cubic-bezier(.4,0,.2,1)',
        cursor: onClick ? 'pointer' : 'default',
      }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,' + color + ',transparent)', opacity: hover ? 1 : 0.6, transition: 'opacity .3s' }} />
      <div style={{ position: 'absolute', bottom: -15, right: -10, fontSize: 56, opacity: 0.04, filter: 'grayscale(1)' }}>{icon}</div>
      {loading ? (
        <div style={{ height: 60, display: 'flex', alignItems: 'center' }}>
          <div style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.06)', width: '60%', animation: 'skelPulse 1.4s ease infinite' }} />
          <style>{`@keyframes skelPulse{0%,100%{opacity:.5}50%{opacity:1}}`}</style>
        </div>
      ) : (
        <>
          <div style={{ fontSize: 28, marginBottom: 10, filter: 'drop-shadow(0 0 6px ' + color + '60)' }}>{icon}</div>
          <div style={{ fontSize: 'clamp(1.4rem,2.5vw,2rem)', fontWeight: 800, color, textShadow: '0 0 12px ' + color + '50', letterSpacing: '-0.5px', marginBottom: 4 }}>{value}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted, #64748b)', fontWeight: 500, marginBottom: trend !== undefined ? 8 : 0 }}>{label}</div>
          {trend !== undefined && (
            <div style={{ fontSize: 11, color: trend >= 0 ? '#10b981' : '#ef4444', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 3 }}>
              {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% vs last month
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   InfoBadge — Colored label badges
──────────────────────────────────────────────────────────────── */
export function InfoBadge({ label, color = '#00d4ff', dot = false, style: extStyle = {} }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: color + '15', border: '1px solid ' + color + '30',
      borderRadius: 20, padding: '3px 10px',
      fontSize: 11, color, fontWeight: 700, letterSpacing: '.4px',
      ...extStyle,
    }}>
      {dot && <span style={{ width: 5, height: 5, borderRadius: '50%', background: color, boxShadow: '0 0 6px ' + color, display: 'block' }} />}
      {label}
    </div>
  );
}
