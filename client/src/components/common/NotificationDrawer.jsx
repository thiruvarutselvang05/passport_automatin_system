import React from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { timeAgo } from '../../utils/helpers';

const TYPE_ICON = {
  APPOINTMENT: '📅', PAYMENT: '💳', REMINDER: '⏰', ALERT: '🚨',
  SUCCESS: '✅', INFO: 'ℹ️', SYSTEM: '⚙️', REVIEW: '⭐',
};

const NotificationDrawer = ({ open, onClose }) => {
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          onClick={onClose}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', zIndex: 998, animation: 'fadeIn .2s ease' }}
        />
      )}

      {/* Drawer panel */}
      <div style={{
        position: 'fixed', top: 0, right: 0, height: '100%', width: 380,
        background: 'linear-gradient(180deg,rgba(8,12,24,0.99),rgba(4,7,18,0.99))',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRight: 'none',
        zIndex: 999,
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform .32s cubic-bezier(.4,0,.2,1)',
        boxShadow: '-8px 0 48px rgba(0,0,0,0.5), -1px 0 0 rgba(0,212,255,0.08)',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Top accent */}
        <div style={{ height: 2, background: 'linear-gradient(90deg,transparent,#00d4ff,#6366f1)', flexShrink: 0 }} />

        {/* Header */}
        <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 3, height: 18, background: '#00d4ff', borderRadius: 2, boxShadow: '0 0 8px rgba(0,212,255,0.6)' }} />
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Notifications</h3>
              {unreadCount > 0 && (
                <span style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)', color: '#fff', borderRadius: 20, padding: '2px 9px', fontSize: 11, fontWeight: 800, boxShadow: '0 2px 8px rgba(99,102,241,0.4)' }}>
                  {unreadCount}
                </span>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {unreadCount > 0 && (
              <button onClick={markAllRead}
                style={{ background: 'rgba(0,212,255,0.07)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, color: '#00d4ff', fontWeight: 700, fontSize: 11, cursor: 'pointer', padding: '5px 11px', fontFamily: 'inherit', transition: 'background .2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.15)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,212,255,0.07)'}>
                Mark all read
              </button>
            )}
            <button onClick={onClose}
              style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', fontSize: 16, color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}>
              ✕
            </button>
          </div>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 10px', scrollbarWidth: 'thin' }}>
          {notifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 20px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 14, filter: 'drop-shadow(0 0 10px rgba(0,212,255,0.25))' }}>🔔</div>
              <div style={{ fontWeight: 600, marginBottom: 6, color: 'rgba(255,255,255,0.5)' }}>All caught up!</div>
              <div style={{ fontSize: 13 }}>No notifications yet</div>
            </div>
          ) : notifications.map((n, idx) => {
            const icon = TYPE_ICON[n.type] || '🔔';
            return (
              <div key={n.id}
                onClick={() => markAsRead(n.id)}
                style={{ display: 'flex', gap: 12, padding: '12px 12px', borderRadius: 12, marginBottom: 4, cursor: 'pointer', background: !n.read ? 'rgba(99,102,241,0.07)' : 'transparent', border: `1px solid ${!n.read ? 'rgba(99,102,241,0.18)' : 'transparent'}`, transition: 'all .2s', position: 'relative', animation: `fadeSlideUp .3s ease ${idx * 0.03}s both` }}
                onMouseEnter={e => e.currentTarget.style.background = !n.read ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.025)'}
                onMouseLeave={e => e.currentTarget.style.background = !n.read ? 'rgba(99,102,241,0.07)' : 'transparent'}>

                {/* Icon */}
                <div style={{ width: 36, height: 36, borderRadius: 10, background: !n.read ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.05)', border: `1px solid ${!n.read ? 'rgba(99,102,241,0.25)' : 'rgba(255,255,255,0.07)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, flexShrink: 0 }}>
                  {icon}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 3 }}>
                    <span style={{ fontWeight: !n.read ? 700 : 500, fontSize: 13, color: !n.read ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.65)', lineHeight: 1.4 }}>
                      {n.title || n.subject}
                    </span>
                    {!n.read && (
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#6366f1', boxShadow: '0 0 6px rgba(99,102,241,0.8)', flexShrink: 0, marginTop: 4 }} />
                    )}
                  </div>
                  <p style={{ margin: '0 0 5px', fontSize: 12, color: 'rgba(255,255,255,0.4)', lineHeight: 1.55 }}>
                    {n.message}
                  </p>
                  <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', fontWeight: 500 }}>
                    {timeAgo(n.createdAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes fadeSlideUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
      </div>
    </>
  );
};

export default NotificationDrawer;
