import React, { useState, useRef } from 'react';
import toast from 'react-hot-toast';

const VoiceSearch = ({ onResult, placeholder = 'Say something...' }) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);

  const start = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { toast.error('Voice search not supported in this browser'); return; }

    const rec = new SpeechRecognition();
    rec.lang = 'en-IN';
    rec.continuous = false;
    rec.interimResults = true;

    rec.onstart = () => setListening(true);
    rec.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join('');
      setTranscript(t);
      if (e.results[0].isFinal) { onResult?.(t); setListening(false); }
    };
    rec.onerror = (e) => { toast.error(`Voice error: ${e.error}`); setListening(false); };
    rec.onend = () => setListening(false);

    recognitionRef.current = rec;
    rec.start();
  };

  const stop = () => { recognitionRef.current?.stop(); setListening(false); };

  return (
    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
      {transcript && <span style={{ fontSize:13, color:'var(--text-muted)', fontStyle:'italic' }}>"{transcript}"</span>}
      <button
        onClick={listening ? stop : start}
        title={listening ? 'Stop listening' : 'Voice search'}
        style={{ padding:'8px', borderRadius:'50%', border:'none', cursor:'pointer', width:38, height:38, display:'flex', alignItems:'center', justifyContent:'center', background: listening ? 'rgba(239,68,68,.15)' : 'var(--surface-2)', transition:'all .2s', position:'relative' }}>
        {listening && <span style={{ position:'absolute', inset:-4, borderRadius:'50%', border:'2px solid #ef4444', animation:'voicePulse 1s infinite' }} />}
        <span style={{ fontSize:18 }}>{listening ? '⏹' : '🎤'}</span>
      </button>
      <style>{`@keyframes voicePulse{0%{transform:scale(1);opacity:1}100%{transform:scale(1.6);opacity:0}}`}</style>
    </div>
  );
};
export default VoiceSearch;
