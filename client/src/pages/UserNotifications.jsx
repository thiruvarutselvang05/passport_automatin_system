import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import toast from 'react-hot-toast';
import SkeletonLoader from '../components/common/SkeletonLoader';

const TYPE_META = {
  BOOKING:           { icon: '📅', color: '#6366f1' },
  REMINDER:          { icon: '⏰', color: '#f59e0b' },
  CANCELLATION:      { icon: '❌', color: '#ef4444' },
  PAYMENT:           { icon: '💳', color: '#10b981' },
  WAITLIST:          { icon: '⏳', color: '#8b5cf6' },
  SYSTEM:            { icon: '🔔', color: '#6b7280' },
  WELCOME:           { icon: '🎉', color: '#10b981' },
  LOGIN:             { icon: '🔑', color: '#3b82f6' },
  REVIEW:            { icon: '⭐', color: '#f59e0b' },
  FOLLOWUP:          { icon: '🔄', color: '#6366f1' },
  PRESCRIPTION:      { icon: '💊', color: '#a855f7' },
  PROVIDER_APPROVED: { icon: '✅', color: '#10b981' },
  BROADCAST:         { icon: '📢', color: '#6366f1' },
  REFUND:            { icon: '↩️', color: '#10b981' },
  PENALTY:           { icon: '⚠️', color: '#ef4444' },
  CHECKIN:           { icon: '✔️', color: '#10b981' },
  COMPLETED:         { icon: '✅', color: '#6366f1' },
};

const fmt = (ts) => {
  if (!ts) return '';
  const diff = Date.now() - new Date(ts).getTime();
  if (diff < 60000)    return 'Just now';
  if (diff < 3600000)  return Math.floor(diff / 60000) + 'm ago';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const UserNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [filter, setFilter]               = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/user/notifications');
      const d = res.data;
      setNotifications(Array.isArray(d) ? d : (d?.content || []));
    } catch { setNotifications([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    try {
      await api.patch(`/user/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch { /* silent */ }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/user/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      toast.success('All notifications marked as read');
    } catch { toast.error('Failed'); }
  };

  const deleteNotif = async (id) => {
    try {
      await api.delete(`/user/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch { /* silent */ }
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const displayed   = notifications.filter(n =>
    filter === 'unread' ? !n.read : filter === 'read' ? n.read : true
  );

  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#6366f1,#a855f7)', borderRadius: 2, boxShadow: '0 0 10px rgba(99,102,241,0.5)' }} />
            <div>
              <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Notifications</h1>
              <p style={{ margin: '3px 0 0', color: 'var(--text-muted)', fontSize: 13 }}>
                {unreadCount > 0
                  ? <span style={{ color: '#6366f1', fontWeight: 700 }}>{unreadCount} unread</span>
                  : <span style={{ color: '#10b981' }}>✓ All caught up!</span>}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={load}
              style={{ padding: '8px 14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: 'rgba(255,255,255,0.5)', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)'; e.currentTarget.style.color = '#6366f1'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}>
              🔄 Refresh
            </button>
            {unreadCount > 0 && (
              <button onClick={markAllRead}
                style={{ padding: '8px 16px', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 10, color: '#6366f1', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.18)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(99,102,241,0.1)'}>
                ✓ Mark all read
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 3, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 4, marginBottom: 22, width: 'fit-content' }}>
        {[['all', 'All', notifications.length], ['unread', 'Unread', unreadCount], ['read', 'Read', notifications.length - unreadCount]].map(([v, l, cnt]) => (
          <button key={v} onClick={() => setFilter(v)}
            style={{ padding: '8px 18px', borderRadius: 9, border: filter === v ? '1px solid rgba(99,102,241,0.4)' : '1px solid transparent', cursor: 'pointer', background: filter === v ? 'rgba(99,102,241,0.12)' : 'transparent', color: filter === v ? '#6366f1' : 'rgba(255,255,255,0.4)', fontWeight: filter === v ? 700 : 500, fontSize: 13, fontFamily: 'inherit', transition: 'all .2s', display: 'flex', alignItems: 'center', gap: 6 }}>
            {l}
            {cnt > 0 && (
              <span style={{ background: filter === v ? '#6366f1' : 'rgba(255,255,255,0.1)', color: filter === v ? '#fff' : 'rgba(255,255,255,0.4)', borderRadius: 10, padding: '1px 7px', fontSize: 11, fontWeight: 800 }}>
                {cnt}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <SkeletonLoader count={6} />
      ) : displayed.length === 0 ? (
        <div style={{ padding: '60px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)' }}>
          <div style={{ fontSize: 52, marginBottom: 14, filter: 'drop-shadow(0 0 12px rgba(99,102,241,0.4))' }}>🔕</div>
          <h3 style={{ margin: '0 0 8px', fontSize: 17 }}>No notifications</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>
            {filter === 'unread' ? 'All notifications are read — you\'re up to date!' : 'Nothing here yet.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {displayed.map((n, i) => {
            const meta  = TYPE_META[n.type] || { icon: '🔔', color: '#6366f1' };
            const color = meta.color;
            return (
              <div key={n.id}
                onClick={() => !n.read && markRead(n.id)}
                style={{
                  padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: 14,
                  borderRadius: 14, backdropFilter: 'blur(16px)',
                  background: n.read ? 'rgba(14,20,32,0.7)' : 'rgba(14,20,32,0.92)',
                  border: '1px solid ' + (n.read ? 'rgba(255,255,255,0.05)' : color + '25'),
                  borderLeft: '3px solid ' + (n.read ? 'rgba(255,255,255,0.08)' : color),
                  opacity: n.read ? 0.72 : 1,
                  cursor: n.read ? 'default' : 'pointer',
                  transition: 'all .22s',
                  boxShadow: n.read ? 'none' : '0 2px 16px rgba(0,0,0,0.2)',
                  animation: 'fadeSlideUp .3s ease ' + (i * 0.04) + 's both',
                }}
                onMouseEnter={e => { if (!n.read) { e.currentTarget.style.borderLeft = '3px solid ' + color; e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.3), 0 0 20px ' + color + '10'; } }}
                onMouseLeave={e => { if (!n.read) { e.currentTarget.style.boxShadow = '0 2px 16px rgba(0,0,0,0.2)'; } }}>

                {/* Icon */}
                <div style={{ width: 40, height: 40, borderRadius: 12, background: color + '15', border: '1px solid ' + color + '25', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0, filter: n.read ? 'none' : 'drop-shadow(0 0 6px ' + color + '50)' }}>
                  {meta.icon}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 5 }}>
                    <div style={{ fontWeight: n.read ? 500 : 700, fontSize: 14, color: n.read ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.92)', lineHeight: 1.3 }}>{n.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{fmt(n.createdAt)}</span>
                      {!n.read && (
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, boxShadow: '0 0 6px ' + color, display: 'inline-block', flexShrink: 0 }} />
                      )}
                      <button onClick={e => { e.stopPropagation(); deleteNotif(n.id); }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.25)', fontSize: 18, padding: '0 2px', lineHeight: 1, transition: 'color .15s', fontFamily: 'inherit' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                        onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.25)'}>
                        ×
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.55 }}>{n.message}</div>
                  {n.type && (
                    <div style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 4, background: color + '10', border: '1px solid ' + color + '22', borderRadius: 10, padding: '2px 8px', fontSize: 10, color: color, fontWeight: 700, letterSpacing: '.5px', textTransform: 'uppercase' }}>
                      {n.type}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <style>{`@keyframes fadeSlideUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
};

export default UserNotifications;
