import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getSocket } from '../../socket';
import api from '../../api/axios';
import { formatTime } from '../../utils/helpers';

const EMOJIS = ['👍','❤️','😊','🎉','👏','🙏'];

const ChatWidget = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const [recording, setRecording] = useState(false);
  const [reactions, setReactions] = useState({}); // msgId -> emoji
  const [showEmojiFor, setShowEmojiFor] = useState(null);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    if (open) api.get('/chat/rooms').then(r => setRooms(r.data || [])).catch(() => {});
  }, [open]);

  useEffect(() => {
    if (!active) return;
    api.get(`/chat/rooms/${active.id}/messages`).then(r => setMessages(r.data || [])).catch(() => {});
    const socket = getSocket();
    if (!socket) return;
    socket.emit('chat:join', { roomId: active.id });
    socket.on('chat:message', msg => { setMessages(prev => [...prev, msg]); markRead(msg.id); });
    socket.on('chat:typing', ({ userId, isTyping }) => { if (userId !== user?.id) setOtherTyping(isTyping); });
    socket.on('chat:reaction', ({ messageId, emoji, userId }) => setReactions(prev => ({ ...prev, [messageId]: [...(prev[messageId]||[]), { emoji, userId }] })));
    return () => { socket.off('chat:message'); socket.off('chat:typing'); socket.off('chat:reaction'); };
  }, [active]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const markRead = async (id) => { try { await api.patch(`/chat/messages/${id}/read`); } catch {} };

  const send = async () => {
    if (!text.trim() || !active) return;
    const msg = { content: text, type: 'TEXT', roomId: active.id, tempId: Date.now() };
    setMessages(prev => [...prev, { ...msg, id: msg.tempId, senderId: user?.id, createdAt: new Date().toISOString(), pending: true }]);
    setText('');
    try {
      const r = await api.post(`/chat/rooms/${active.id}/messages`, msg);
      setMessages(prev => prev.map(m => m.tempId === msg.tempId ? r.data : m));
    } catch { setMessages(prev => prev.filter(m => m.tempId !== msg.tempId)); }
  };

  const handleTyping = (val) => {
    setText(val);
    const socket = getSocket();
    if (!socket || !active) return;
    if (!typing) { setTyping(true); socket.emit('chat:typing', { roomId: active.id, isTyping: true }); }
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => { setTyping(false); socket.emit('chat:typing', { roomId: active.id, isTyping: false }); }, 1500);
  };

  const startVoice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = e => chunksRef.current.push(e.data);
      rec.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const fd = new FormData(); fd.append('audio', blob, 'voice.webm');
        fd.append('roomId', active.id);
        try { const r = await api.post(`/chat/rooms/${active.id}/voice`, fd); setMessages(prev => [...prev, r.data]); }
        catch {}
        stream.getTracks().forEach(t => t.stop());
      };
      rec.start();
      mediaRef.current = rec;
      setRecording(true);
    } catch { toast.error('Microphone access denied'); }
  };

  const stopVoice = () => { mediaRef.current?.stop(); setRecording(false); };

  const react = async (msgId, emoji) => {
    setShowEmojiFor(null);
    setReactions(prev => ({ ...prev, [msgId]: [...(prev[msgId]||[]), { emoji, userId: user?.id }] }));
    try { await api.post(`/chat/messages/${msgId}/react`, { emoji }); } catch {}
    const socket = getSocket();
    socket?.emit('chat:reaction', { roomId: active?.id, messageId: msgId, emoji, userId: user?.id });
  };

  return (
    <>
      <button onClick={() => setOpen(o => !o)}
        style={{ position:'fixed', bottom:24, right:24, width:56, height:56, borderRadius:'50%', background: open ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#ec4899,#8b5cf6)', border:'none', cursor:'pointer', fontSize:22, boxShadow:`0 6px 24px rgba(${open ? '239,68,68' : '236,72,153'},0.45)`, zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', transition:'all .28s cubic-bezier(.34,1.56,.64,1)', transform: open ? 'rotate(90deg)' : 'rotate(0deg)', color:'#fff' }}>
        {open ? '✕' : '💬'}
      </button>

      {open && (
        <div style={{ position:'fixed', bottom:96, right:24, width:368, height:530, background:'rgba(6,10,22,0.97)', backdropFilter:'blur(24px)', border:'1px solid rgba(236,72,153,0.2)', borderRadius:18, boxShadow:'0 24px 60px rgba(0,0,0,0.6), 0 0 30px rgba(236,72,153,0.07)', zIndex:200, display:'flex', flexDirection:'column', overflow:'hidden', animation:'chatPop .25s cubic-bezier(.34,1.56,.64,1)' }}>
          {/* Header */}
          <div style={{ padding:'13px 18px', borderBottom:'1px solid rgba(236,72,153,0.15)', background:'linear-gradient(135deg,rgba(236,72,153,0.12),rgba(139,92,246,0.08))', color:'#fff', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div style={{ fontWeight:700 }}>{active ? active.name : '💬 Messages'}</div>
              {active && otherTyping && <div style={{ fontSize:11, opacity:.8 }}>typing...</div>}
            </div>
            {active && <button onClick={() => setActive(null)} style={{ background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.15)', borderRadius:8, cursor:'pointer', color:'rgba(255,255,255,0.7)', padding:'5px 12px', fontSize:12, fontFamily:'inherit', fontWeight:600 }}>← Back</button>}
          </div>

          {/* Room list */}
          {!active && (
            <div style={{ flex:1, overflowY:'auto' }}>
              {rooms.length === 0
                ? <div style={{ padding:32, textAlign:'center', color:'rgba(255,255,255,0.4)', fontSize:14 }}>No conversations yet.<br/>Messages from providers appear here.</div>
                : rooms.map(r => (
                  <div key={r.id} onClick={() => setActive(r)}
                    style={{ padding:'13px 16px', display:'flex', gap:12, alignItems:'center', cursor:'pointer', borderBottom:'1px solid rgba(255,255,255,0.04)', transition:'background .15s' }}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.03)'}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                    <div style={{ width:40, height:40, borderRadius:'50%', background:'linear-gradient(135deg,#ec4899,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:15, flexShrink:0, boxShadow:'0 0 10px rgba(236,72,153,0.4)' }}>{r.name?.[0]}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:600, fontSize:14 }}>{r.name}</div>
                      <div style={{ fontSize:12, color:'rgba(255,255,255,0.4)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.lastMessage || 'No messages yet'}</div>
                    </div>
                    {r.unreadCount > 0 && <span style={{ background:'linear-gradient(135deg,#ec4899,#8b5cf6)', color:'#fff', borderRadius:'50%', width:20, height:20, display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:800, flexShrink:0, boxShadow:'0 0 6px rgba(236,72,153,0.6)' }}>{r.unreadCount}</span>}
                  </div>
                ))}
            </div>
          )}

          {/* Messages */}
          {active && (
            <>
              <div style={{ flex:1, overflowY:'auto', padding:14, display:'flex', flexDirection:'column', gap:8 }}>
                {messages.map(m => {
                  const mine = m.senderId === user?.id;
                  const msgReactions = reactions[m.id] || [];
                  return (
                    <div key={m.id} style={{ display:'flex', flexDirection:'column', alignItems: mine ? 'flex-end' : 'flex-start' }}>
                      <div style={{ position:'relative' }}
                        onMouseEnter={() => setShowEmojiFor(m.id)} onMouseLeave={() => setShowEmojiFor(null)}>
                        {showEmojiFor === m.id && (
                          <div style={{ position:'absolute', bottom:'100%', [mine?'right':'left']:0, background:'rgba(6,10,22,0.97)', backdropFilter:'blur(20px)', border:'1px solid rgba(236,72,153,0.25)', borderRadius:20, padding:'5px 10px', display:'flex', gap:4, zIndex:10, boxShadow:'0 8px 28px rgba(0,0,0,0.5)' }}>
                            {EMOJIS.map(e => <button key={e} onClick={() => react(m.id, e)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:18, padding:'0 2px', transition:'transform .1s' }} onMouseEnter={el => el.currentTarget.style.transform='scale(1.3)'} onMouseLeave={el => el.currentTarget.style.transform='scale(1)'}>{e}</button>)}
                          </div>
                        )}
                        <div style={{ maxWidth:220, padding:'9px 13px', borderRadius: mine?'14px 14px 4px 14px':'14px 14px 14px 4px', background: mine?'linear-gradient(135deg,#ec4899,#8b5cf6)':'rgba(255,255,255,0.06)', border: mine?'none':'1px solid rgba(255,255,255,0.08)', color:'#fff', fontSize:14, opacity: m.pending ? 0.7 : 1, boxShadow: mine?'0 2px 10px rgba(236,72,153,0.3)':'none' }}>
                          {m.type === 'VOICE'
                            ? <audio controls src={m.audioUrl} style={{ width:'100%', height:32 }} />
                            : m.content}
                        </div>
                      </div>
                      {msgReactions.length > 0 && (
                        <div style={{ display:'flex', gap:2, marginTop:2 }}>
                          {[...new Set(msgReactions.map(r => r.emoji))].map(e => (
                            <span key={e} style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, padding:'1px 6px', fontSize:12 }}>{e} {msgReactions.filter(r => r.emoji===e).length}</span>
                          ))}
                        </div>
                      )}
                      <div style={{ fontSize:10, color:'rgba(255,255,255,0.4)', marginTop:2, display:'flex', gap:4 }}>
                        {formatTime(m.createdAt)}
                        {mine && <span style={{ color: m.readAt ? '#10b981' : 'rgba(255,255,255,0.4)' }}>{m.readAt ? '✓✓' : '✓'}</span>}
                      </div>
                    </div>
                  );
                })}
                {otherTyping && (
                  <div style={{ display:'flex', gap:4, padding:'8px 12px', background:'rgba(255,255,255,0.04)', borderRadius:'12px 12px 12px 4px', width:'fit-content' }}>
                    {[0,1,2].map(i => <span key={i} style={{ width:6, height:6, background:'rgba(255,255,255,0.4)', borderRadius:'50%', animation:`typingBounce .8s ${i*0.2}s infinite` }} />)}
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              <div style={{ padding:'10px 12px', borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', gap:8, alignItems:'center', background:'rgba(4,6,16,0.5)' }}>
                <button onClick={recording ? stopVoice : startVoice} style={{ background: recording ? 'rgba(239,68,68,.15)' : 'none', border:'none', cursor:'pointer', fontSize:20, padding:6, borderRadius:8, transition:'background .2s', color: recording ? '#ef4444' : 'inherit' }}>{recording ? '⏹' : '🎤'}</button>
                <input value={text} onChange={e => handleTyping(e.target.value)} onKeyDown={e => e.key==='Enter' && send()} placeholder="Type a message…" style={{ flex:1, background:'rgba(8,14,28,0.85)', border:'1px solid rgba(236,72,153,0.2)', borderRadius:20, padding:'9px 16px', color:'rgba(255,255,255,0.85)', fontSize:13, outline:'none', fontFamily:'inherit', transition:'border-color .2s' }} onFocus={e=>e.target.style.borderColor='rgba(236,72,153,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(236,72,153,0.2)'} />
                <button onClick={send} disabled={!text.trim()} style={{ background: text.trim() ? 'linear-gradient(135deg,#ec4899,#8b5cf6)' : 'rgba(255,255,255,0.05)', border:'none', cursor: text.trim() ? 'pointer' : 'not-allowed', borderRadius:'50%', width:36, height:36, color:'#fff', fontSize:15, display:'flex', alignItems:'center', justifyContent:'center', transition:'all .2s', boxShadow: text.trim() ? '0 4px 12px rgba(236,72,153,0.4)' : 'none', opacity: text.trim() ? 1 : 0.4 }}>➤</button>
              </div>
            </>
          )}
        </div>
      )}
      <style>{`@keyframes typingBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
    </>
  );
};
export default ChatWidget;
