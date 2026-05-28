import React, { useState, useEffect, useRef } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import SkeletonLoader from '../components/common/SkeletonLoader';
import AvatarInitials from '../components/common/AvatarInitials';

const ChatPage = () => {
  const { user }          = useAuth();
  const [rooms, setRooms]       = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText]         = useState('');
  const [loading, setLoading]   = useState(true);
  const [sending, setSending]   = useState(false);
  const [newRoom, setNewRoom]   = useState(false);
  const [providers, setProviders] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    api.get('/chat/rooms')
      .then(r => { const d = r.data; setRooms(Array.isArray(d) ? d : (d?.content || [])); })
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    api.get(`/chat/rooms/${selected.id}/messages`)
      .then(r => { const d = r.data; setMessages(Array.isArray(d) ? d : (d?.content || [])); })
      .catch(() => setMessages([]));
  }, [selected]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    if (newRoom) {
      api.get('/providers').then(r => { const d = r.data; setProviders(Array.isArray(d) ? d : (d?.content || [])); }).catch(() => setProviders([]));
    }
  }, [newRoom]);

  const sendMessage = async () => {
    if (!text.trim() || !selected) return;
    setSending(true);
    try {
      const res = await api.post(`/chat/rooms/${selected.id}/messages`, { content: text.trim() });
      setMessages(prev => [...prev, res.data]);
      setText('');
    } catch { toast.error('Failed to send message'); }
    finally { setSending(false); }
  };

  const startRoom = async (providerId, providerName) => {
    try {
      const res = await api.post('/chat/rooms', { providerId: providerId, participantName: providerName });
      setRooms(prev => [res.data, ...prev.filter(r => r.id !== res.data.id)]);
      setSelected(res.data);
      setNewRoom(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Could not start chat'); }
  };

  const fmt = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
          <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#ec4899,#8b5cf6)', borderRadius: 2, boxShadow: '0 0 10px rgba(236,72,153,0.5)' }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Messages</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>Secure messaging with your healthcare providers</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16, height: 560 }}>

        {/* Sidebar */}
        <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '13px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>Conversations</span>
            <button onClick={() => setNewRoom(true)}
              style={{ background: 'linear-gradient(135deg,#ec4899,#8b5cf6)', color: '#fff', border: 'none', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>
              + New
            </button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'thin' }}>
            {loading ? (
              <div style={{ padding: 12 }}><SkeletonLoader type="row" count={3} /></div>
            ) : rooms.length === 0 ? (
              <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>💬</div>
                No conversations yet.
                <button onClick={() => setNewRoom(true)} style={{ display: 'block', margin: '10px auto 0', background: 'none', border: 'none', color: '#ec4899', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
                  Start a chat →
                </button>
              </div>
            ) : rooms.map(r => (
              <div key={r.id} onClick={() => setSelected(r)}
                style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.04)', background: selected?.id === r.id ? 'rgba(236,72,153,0.08)' : 'transparent', borderLeft: `3px solid ${selected?.id === r.id ? '#ec4899' : 'transparent'}`, transition: 'all .15s' }}
                onMouseEnter={e => { if (selected?.id !== r.id) e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}
                onMouseLeave={e => { if (selected?.id !== r.id) e.currentTarget.style.background = 'transparent'; }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <AvatarInitials name={r.participantName || r.name || 'Chat'} size={36} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: selected?.id === r.id ? '#ec4899' : 'rgba(255,255,255,0.85)' }}>
                      {r.participantName || r.name || 'Chat Room'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {r.lastMessage || 'No messages yet'}
                    </div>
                  </div>
                  {r.unread > 0 && (
                    <span style={{ background: '#ec4899', color: '#fff', borderRadius: '50%', width: 18, height: 18, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, boxShadow: '0 0 6px rgba(236,72,153,0.6)', flexShrink: 0 }}>
                      {r.unread}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat area */}
        {newRoom ? (
          <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.07)', padding: 20, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Start New Conversation</h3>
              <button onClick={() => setNewRoom(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: 'var(--text-muted)', lineHeight: 1 }}>×</button>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: 0 }}>Select a provider to start chatting</p>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {providers.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>Loading providers…</div>
              ) : providers.map(p => (
                <div key={p.id} onClick={() => startRoom(p.id, `${p.firstName || ''} ${p.lastName || ''}`.trim())}
                  style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, transition: 'all .2s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(236,72,153,0.4)'; e.currentTarget.style.background = 'rgba(236,72,153,0.05)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}>
                  <AvatarInitials name={`${p.firstName || ''} ${p.lastName || ''}`} size={40} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Dr. {p.firstName} {p.lastName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.specialization || 'General'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : !selected ? (
          <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 52, filter: 'drop-shadow(0 0 16px rgba(236,72,153,0.4))' }}>💬</div>
            <h3 style={{ margin: 0, fontSize: 17 }}>Select a conversation</h3>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>or start a new one</p>
            <button onClick={() => setNewRoom(true)}
              style={{ padding: '10px 24px', background: 'linear-gradient(135deg,#ec4899,#8b5cf6)', border: 'none', borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(236,72,153,0.35)' }}>
              + New Conversation
            </button>
          </div>
        ) : (
          <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Chat header */}
            <div style={{ padding: '13px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(236,72,153,0.04)' }}>
              <AvatarInitials name={selected.participantName || selected.name || 'Chat'} size={38} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{selected.participantName || selected.name || 'Chat Room'}</div>
                <div style={{ fontSize: 11, color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 6px rgba(16,185,129,0.8)', animation: 'onlinePulse 2s ease infinite' }} />
                  Online
                </div>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10, scrollbarWidth: 'thin' }}>
              {messages.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: 14 }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>👋</div>
                  No messages yet. Say hello!
                </div>
              ) : messages.map((m, i) => {
                const isMe = m.senderId === user?.id || m.sender === 'user';
                return (
                  <div key={m.id || i} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', animation: 'msgSlide .2s ease' }}>
                    <div style={{ maxWidth: '72%', padding: '10px 14px', borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px', background: isMe ? 'linear-gradient(135deg,#ec4899,#8b5cf6)' : 'rgba(255,255,255,0.06)', border: isMe ? 'none' : '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: 14, boxShadow: isMe ? '0 2px 12px rgba(236,72,153,0.3)' : 'none' }}>
                      <div>{m.text || m.content || m.message}</div>
                      <div style={{ fontSize: 10, opacity: 0.6, marginTop: 4, textAlign: 'right' }}>{fmt(m.createdAt || m.timestamp)}</div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 8 }}>
              <input value={text} onChange={e => setText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                placeholder="Type a message… (Enter to send)"
                style={{ flex: 1, padding: '11px 16px', background: 'rgba(8,14,28,0.85)', border: '1px solid rgba(236,72,153,0.2)', borderRadius: 12, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit', transition: 'border-color .2s' }}
                onFocus={e => e.target.style.borderColor = 'rgba(236,72,153,0.6)'}
                onBlur={e => e.target.style.borderColor = 'rgba(236,72,153,0.2)'} />
              <button onClick={sendMessage} disabled={sending || !text.trim()}
                style={{ width: 44, height: 44, background: text.trim() ? 'linear-gradient(135deg,#ec4899,#8b5cf6)' : 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 12, color: '#fff', fontSize: 18, cursor: !text.trim() ? 'not-allowed' : 'pointer', opacity: !text.trim() ? 0.4 : 1, transition: 'all .2s', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: text.trim() ? '0 4px 12px rgba(236,72,153,0.35)' : 'none' }}>
                {sending ? '…' : '➤'}
              </button>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes onlinePulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.3)}} @keyframes msgSlide{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
};

export default ChatPage;
