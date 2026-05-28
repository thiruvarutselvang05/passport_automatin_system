import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import VJBackground from '../components/common/VJBackground';
import BackButton from '../components/common/BackButton';

const TwoFactorPage = () => {
  const navigate = useNavigate();
  const [enabled, setEnabled] = useState(false);
  const [qr, setQr] = useState('');
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('check'); // check, setup, verify, done
  const [loading, setLoading] = useState(false);

  const setup2FA = async () => {
    setLoading(true);
    try {
      const res = await api.post('/auth/2fa/setup');
      setQr(res.data.qrCode); setSecret(res.data.secret); setStep('setup');
    } catch { toast.error('Failed to setup 2FA'); } finally { setLoading(false); }
  };

  const verify2FA = async () => {
    if (code.length !== 6) { toast.error('Enter 6-digit code'); return; }
    setLoading(true);
    try {
      await api.post('/auth/2fa/verify', { code });
      setEnabled(true); setStep('done'); toast.success('2FA enabled successfully!');
    } catch { toast.error('Invalid code. Try again.'); } finally { setLoading(false); }
  };

  const disable2FA = async () => {
    if (!window.confirm('Disable 2FA? Your account will be less secure.')) return;
    try { await api.post('/auth/2fa/disable'); setEnabled(false); setStep('check'); toast.success('2FA disabled'); }
    catch { toast.error('Failed to disable 2FA'); }
  };

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <VJBackground />
      <BackButton label="Back to Settings" />
      <h1 style={{ margin: '0 0 8px' }}>Two-Factor Authentication 🔐</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Add an extra layer of security to your account</p>

      {step === 'check' && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 28, textAlign: 'center'  }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>{enabled ? '🟢' : '🔴'}</div>
          <h3 style={{ marginBottom: 8 }}>2FA is {enabled ? 'Enabled' : 'Disabled'}</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: 14 }}>
            {enabled ? 'Your account is protected with an authenticator app.' : 'Use an authenticator app like Google Authenticator or Authy.'}
          </p>
          {!enabled
            ? <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#10b981,#00d4ff)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s" }} onClick={setup2FA} disabled={loading}>{loading ? 'Setting up...' : '🔒 Enable 2FA'}</button>
            : <button className="btn btn-danger" onClick={disable2FA}>Disable 2FA</button>}
        </div>
      )}

      {step === 'setup' && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 28  }}>
          <h3 style={{ margin: '0 0 16px' }}>Step 1: Scan QR Code</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>Scan this QR with Google Authenticator, Authy or any TOTP app:</p>
          {qr && <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <img src={qr} alt="2FA QR" style={{ width: 180, height: 180, border: '4px solid rgba(255,255,255,0.07)', borderRadius: 12 }} />
          </div>}
          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '10px 16px', marginBottom: 20, fontFamily: 'monospace', fontSize: 13, wordBreak: 'break-all', color: 'var(--text-muted)' }}>
            Manual key: <strong style={{ color: 'var(--text)' }}>{secret}</strong>
          </div>
          <h3 style={{ margin: '0 0 12px' }}>Step 2: Enter verification code</h3>
          <div style={{ display: 'flex', gap: 10 }}>
            <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:18, letterSpacing: 6, fontWeight: 700, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={code} onChange={e => setCode(e.target.value.replace(/\D/,'').slice(0,6))} placeholder="6-digit code" />
            <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#10b981,#00d4ff)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s" }} onClick={verify2FA} disabled={loading}>{loading ? '...' : 'Verify'}</button>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 28, textAlign: 'center', borderColor: 'var(--success)'  }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>✅</div>
          <h3 style={{ marginBottom: 8, color: 'var(--success)' }}>2FA Enabled!</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Your account is now secured with two-factor authentication.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button style={{ padding:"9px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"rgba(255,255,255,0.6)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }} onClick={() => navigate(-1)}>← Back</button>
            <button className="btn btn-danger" style={{ fontSize: 13 }} onClick={disable2FA}>Disable 2FA</button>
          </div>
        </div>
      )}
    </div>
  );
};
export default TwoFactorPage;
