import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useLang } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import BackButton from '../components/common/BackButton';

const TIMEZONES = ['Asia/Kolkata', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris', 'Asia/Dubai', 'Asia/Tokyo', 'Australia/Sydney'];
const LANGUAGES = [{ code: 'en', label: '🇺🇸 English' }, { code: 'hi', label: '🇮🇳 Hindi' }, { code: 'ta', label: '🇮🇳 Tamil' }, { code: 'te', label: '🇮🇳 Telugu' }, { code: 'ar', label: '🇸🇦 Arabic' }, { code: 'fr', label: '🇫🇷 French' }];

const Toggle = ({ checked, onChange }) => (
  <button onClick={() => onChange(!checked)}
    style={{ width: 50, height: 28, borderRadius: 14, background: checked ? 'linear-gradient(135deg,#00d4ff,#6366f1)' : 'rgba(255,255,255,0.08)', border: checked ? 'none' : '1px solid rgba(255,255,255,0.12)', cursor: 'pointer', position: 'relative', transition: 'all .25s', flexShrink: 0, boxShadow: checked ? '0 0 12px rgba(0,212,255,0.35)' : 'none' }}>
    <span style={{ position: 'absolute', width: 22, height: 22, borderRadius: '50%', background: '#fff', top: 3, left: checked ? 25 : 3, transition: 'left .25s cubic-bezier(.4,0,.2,1)', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }} />
  </button>
);

const SECTION_COLORS = { '🎨': '#6366f1', '🔐': '#00d4ff', '🔑': '#f59e0b', '🔔': '#a855f7', '🛡️': '#10b981', '📦': '#06b6d4', '⚠️': '#ef4444' };

const Section = ({ title, icon, children }) => {
  const color = SECTION_COLORS[icon] || '#00d4ff';
  return (
    <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.07)', marginBottom: 16, overflow: 'hidden' }}>
      <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 3, height: 18, background: color, borderRadius: 2, boxShadow: '0 0 8px ' + color + '70', flexShrink: 0 }} />
        <span style={{ fontSize: 18 }}>{icon}</span>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{title}</h3>
      </div>
      <div style={{ padding: '8px 24px 20px' }}>{children}</div>
    </div>
  );
};

const Row = ({ label, desc, children }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
    <div style={{ flex: 1, paddingRight: 16 }}>
      <div style={{ fontWeight: 500, fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>{label}</div>
      {desc && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>{desc}</div>}
    </div>
    {children}
  </div>
);

// ─── WebAuthn helpers ────────────────────────────────────────────────────────

/**
 * Convert a base64url string from the server into a Uint8Array buffer
 * as required by the WebAuthn credential creation / get APIs.
 */
function b64urlToBuffer(b64url) {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}

/**
 * Convert an ArrayBuffer to base64url so we can send it to the backend.
 */
function bufferToB64url(buffer) {
  const bytes = new Uint8Array(buffer);
  let bin = '';
  bytes.forEach(b => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

/**
 * Register a new WebAuthn credential for the current user.
 * Flow: GET challenge from backend → navigator.credentials.create() → POST result back.
 */
async function registerBiometric(userId) {
  // 1. Get registration options from the backend
  const { data: opts } = await api.post('/auth/webauthn/register/start', { userId });

  // 2. Decode base64url fields that the browser requires as ArrayBuffers
  opts.challenge = b64urlToBuffer(opts.challenge);
  opts.user.id   = b64urlToBuffer(opts.user.id);
  if (opts.excludeCredentials) {
    opts.excludeCredentials = opts.excludeCredentials.map(c => ({
      ...c, id: b64urlToBuffer(c.id),
    }));
  }

  // 3. Prompt the user for biometric (fingerprint / Face ID / Windows Hello)
  const credential = await navigator.credentials.create({ publicKey: opts });

  // 4. Encode the credential for transport and send to backend
  const payload = {
    id:    credential.id,
    rawId: bufferToB64url(credential.rawId),
    type:  credential.type,
    response: {
      attestationObject: bufferToB64url(credential.response.attestationObject),
      clientDataJSON:    bufferToB64url(credential.response.clientDataJSON),
    },
  };

  await api.post('/auth/webauthn/register/finish', { userId, credential: payload });
}

/**
 * Authenticate with an existing WebAuthn credential.
 * Flow: GET challenge from backend → navigator.credentials.get() → POST result back.
 * Returns the JWT from the backend on success.
 */
// ─── Component ───────────────────────────────────────────────────────────────

const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const { lang, changeLanguage } = useLang();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [pw, setPw] = useState({ current: '', newPw: '', confirm: '', showCurrent: false, showNew: false });
  const [loading, setLoading] = useState(false);
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [notifs, setNotifs] = useState({
    emailBooking: true, emailReminder24h: true, emailReminder7d: true, emailReminder1h: true,
    emailCancellation: true, emailPayment: true, emailWeeklyDigest: true, emailMonthlyDigest: false,
    emailLoginAlert: true, emailSuspiciousLogin: true,
    smsReminder: true, smsCancellation: false,
    pushAll: true, pushReminder: true, pushWaitlist: true,
  });
  const [privacy, setPrivacy] = useState({ profileVisible: true, showOnMap: true, allowProviderContact: true });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');

  // ── Biometric state ──────────────────────────────────────────────────────
  const [biometric, setBiometric]           = useState(false);   // is it currently enrolled?
  const [biometricLoading, setBiometricLoading] = useState(false);
  const [webAuthnSupported, setWebAuthnSupported] = useState(false);

  // ── Timezone auto-detect ─────────────────────────────────────────────────
  const [autoTimezone, setAutoTimezone] = useState(true);

  const setNotif = (k) => setNotifs(n => ({ ...n, [k]: !n[k] }));
  const setPriv  = (k) => setPrivacy(p => ({ ...p, [k]: !p[k] }));

  // ── On mount: check WebAuthn support + auto-detect timezone ─────────────
  useEffect(() => {
    // Feature detect WebAuthn
    const supported = !!(window.PublicKeyCredential && navigator.credentials?.create);
    setWebAuthnSupported(supported);

    // Auto-detect timezone using the Intl API
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) {
        setTimezone(detected);
        // If the detected timezone isn't in our fixed list, add it so it displays correctly
      }
    } catch (_) {/* ignore if Intl unavailable */}

    // Load saved biometric preference from server
    api.get('/auth/webauthn/status').then(r => setBiometric(!!r.data?.registered)).catch(() => {});
  }, []);

  // ── Biometric toggle handler ─────────────────────────────────────────────
  const handleBiometricToggle = async (enable) => {
    if (!webAuthnSupported) {
      toast.error('WebAuthn / biometric login is not supported in this browser or device.');
      return;
    }
    setBiometricLoading(true);
    try {
      if (enable) {
        await registerBiometric(user?.id);
        setBiometric(true);
        toast.success('🔐 Biometric login registered! You can now use fingerprint or Face ID to sign in.');
      } else {
        // Ask backend to remove stored credential
        await api.delete('/auth/webauthn/credential');
        setBiometric(false);
        toast.success('Biometric login disabled.');
      }
    } catch (err) {
      if (err.name === 'NotAllowedError') {
        toast.error('Biometric prompt cancelled or timed out.');
      } else if (err.name === 'InvalidStateError') {
        toast.error('A credential is already registered for this device.');
      } else {
        toast.error(err?.response?.data?.message || 'Biometric setup failed. Please try again.');
      }
    } finally {
      setBiometricLoading(false);
    }
  };

  const changePw = async () => {
    if (pw.newPw !== pw.confirm) { toast.error('New passwords do not match'); return; }
    if (pw.newPw.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await api.put('/auth/change-password', { currentPassword: pw.current, newPassword: pw.newPw });
      toast.success('Password changed successfully!');
      setPw({ current: '', newPw: '', confirm: '', showCurrent: false, showNew: false });
    } catch (err) { toast.error(err.response?.data?.message || 'Password change failed'); }
    finally { setLoading(false); }
  };

  const saveNotifs = async () => {
    try { await api.put('/user/preferences', { notifications: notifs, timezone, language: lang }); toast.success('Preferences saved!'); }
    catch { toast.error('Failed to save preferences'); }
  };

  const deleteAccount = async () => {
    if (deleteInput !== 'DELETE') return;
    try {
      await api.delete('/user/account');
      toast.success('Account deleted. Goodbye!');
      logout(); navigate('/');
    } catch { toast.error('Failed to delete account'); }
  };

  return (
    <div className="page-content">
      <BackButton />
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#00d4ff,#6366f1)', borderRadius: 2, boxShadow: '0 0 10px rgba(0,212,255,0.5)' }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Settings</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>Manage your account, security, and preferences</p>
      </div>

      {/* ── Appearance ── */}
      <Section title="Appearance" icon="🎨">
        <Row label="Theme" desc="Switch between light and dark mode">
          <button onClick={toggleTheme} className="btn btn-outline btn-sm">
            {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </Row>
        <Row label="Language" desc="Choose your preferred language">
          <select className="form-input" style={{ width: 160 }} value={lang} onChange={e => changeLanguage(e.target.value)}>
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </Row>
        <Row label="Timezone" desc={autoTimezone ? `Auto-detected: ${timezone}` : 'Select your timezone manually'}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={autoTimezone}
                onChange={e => {
                  setAutoTimezone(e.target.checked);
                  if (e.target.checked) {
                    try {
                      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
                      if (detected) { setTimezone(detected); toast.success(`Timezone auto-set to ${detected}`); }
                    } catch (_) {}
                  }
                }}
              />
              Auto-detect
            </label>
            {!autoTimezone && (
              <select className="form-input" style={{ width: 180 }} value={timezone} onChange={e => setTimezone(e.target.value)}>
                {/* Include detected TZ even if not in the fixed list */}
                {[...new Set([timezone, ...TIMEZONES])].map(tz => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
            )}
          </div>
        </Row>
      </Section>

      {/* ── Security ── */}
      <Section title="Security & Access" icon="🔐">
        <Row label="Two-Factor Authentication" desc="Add extra security with email or SMS OTP">
          <Link to="2fa"><button className="btn btn-outline btn-sm">Configure 2FA →</button></Link>
        </Row>
        <Row label="Login History & Sessions" desc="View and manage active sessions across devices">
          <Link to="sessions"><button className="btn btn-outline btn-sm">View Sessions →</button></Link>
        </Row>

        {/* ── Feature #170: Real WebAuthn Biometric ── */}
        <Row
          label="Biometric Login"
          desc={
            !webAuthnSupported
              ? 'Not supported in this browser/device'
              : biometric
                ? 'Fingerprint / Face ID enrolled — tap to remove'
                : 'Register fingerprint or Face ID for passwordless login'
          }
        >
          {webAuthnSupported ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {biometricLoading && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {biometric ? 'Removing…' : 'Setting up…'}
                </span>
              )}
              <Toggle
                checked={biometric}
                onChange={enable => !biometricLoading && handleBiometricToggle(enable)}
              />
            </div>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--surface-2)', padding: '4px 10px', borderRadius: 8 }}>
              Unavailable
            </span>
          )}
        </Row>

        <Row label="Login Alert Emails" desc="Get notified when someone logs in with your account">
          <Toggle checked={notifs.emailLoginAlert} onChange={() => setNotif('emailLoginAlert')} />
        </Row>
        <Row label="Suspicious Login Warnings" desc="Alert when login from unrecognized device/location">
          <Toggle checked={notifs.emailSuspiciousLogin} onChange={() => setNotif('emailSuspiciousLogin')} />
        </Row>
      </Section>

      {/* ── Change Password ── */}
      <Section title="Change Password" icon="🔑">
        <div className="form-group">
          <label className="form-label">Current Password</label>
          <div style={{ position: 'relative' }}>
            <input type={pw.showCurrent ? 'text' : 'password'} className="form-input" value={pw.current} onChange={e => setPw(p => ({ ...p, current: e.target.value }))} placeholder="••••••••" style={{ paddingRight: 44 }} />
            <button type="button" onClick={() => setPw(p => ({ ...p, showCurrent: !p.showCurrent }))} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>{pw.showCurrent ? '🙈' : '👁️'}</button>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">New Password</label>
          <div style={{ position: 'relative' }}>
            <input type={pw.showNew ? 'text' : 'password'} className="form-input" value={pw.newPw} onChange={e => setPw(p => ({ ...p, newPw: e.target.value }))} placeholder="Min 8 characters" style={{ paddingRight: 44 }} />
            <button type="button" onClick={() => setPw(p => ({ ...p, showNew: !p.showNew }))} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>{pw.showNew ? '🙈' : '👁️'}</button>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Confirm New Password</label>
          <input type="password" className={`form-input ${pw.confirm && pw.newPw !== pw.confirm ? 'error' : ''}`} value={pw.confirm} onChange={e => setPw(p => ({ ...p, confirm: e.target.value }))} placeholder="••••••••" />
          {pw.confirm && pw.newPw !== pw.confirm && <span className="form-error">⚠ Passwords do not match</span>}
        </div>
        <button className="btn btn-primary" onClick={changePw} disabled={loading || !pw.current || !pw.newPw || pw.newPw !== pw.confirm}>
          {loading ? 'Updating…' : 'Update Password'}
        </button>
      </Section>

      {/* ── Notifications ── */}
      <Section title="Notification Preferences" icon="🔔">
        {[
          ['emailBooking',      'Booking confirmation emails'],
          ['emailReminder7d',   '7-day appointment reminder'],
          ['emailReminder24h',  '24-hour appointment reminder'],
          ['emailReminder1h',   '1-hour appointment reminder'],
          ['emailCancellation', 'Cancellation alerts'],
          ['emailPayment',      'Payment receipt emails'],
          ['emailWeeklyDigest', 'Weekly schedule digest (Sundays)'],
          ['emailMonthlyDigest','Monthly appointment history digest'],
          ['smsReminder',       'SMS appointment reminders'],
          ['smsCancellation',   'SMS cancellation alerts'],
          ['pushAll',           'Push notifications (browser)'],
          ['pushWaitlist',      'Waitlist availability alerts'],
        ].map(([k, label]) => (
          <Row key={k} label={label}>
            <Toggle checked={notifs[k]} onChange={() => setNotif(k)} />
          </Row>
        ))}
        <div style={{ marginTop: 14 }}>
          <button className="btn btn-primary btn-sm" onClick={saveNotifs}>Save Notification Preferences</button>
        </div>
      </Section>

      {/* ── Privacy ── */}
      <Section title="Privacy" icon="🛡️">
        <Row label="Public Profile" desc="Allow other users to see your profile">
          <Toggle checked={privacy.profileVisible} onChange={() => setPriv('profileVisible')} />
        </Row>
        <Row label="Show on Map" desc="Appear in nearby provider searches">
          <Toggle checked={privacy.showOnMap} onChange={() => setPriv('showOnMap')} />
        </Row>
        <Row label="Allow Provider Contact" desc="Let providers message you directly">
          <Toggle checked={privacy.allowProviderContact} onChange={() => setPriv('allowProviderContact')} />
        </Row>
      </Section>

      {/* ── Data & GDPR ── */}
      <Section title="Data & Privacy (GDPR)" icon="📦">
        <Row label="Export My Data" desc="Download all your data as a JSON file">
          <button className="btn btn-outline btn-sm" onClick={async () => {
            try {
              const r = await api.get('/user/export-data', { responseType: 'blob' });
              const url = URL.createObjectURL(r.data);
              const a = document.createElement('a'); a.href = url; a.download = 'appointmed-data.json'; a.click();
            } catch { toast.error('Export failed'); }
          }}>⬇ Export</button>
        </Row>
        <Row label="Data Retention Policy" desc="View how long we keep your data">
          <Link to="/support/faq"><button className="btn btn-outline btn-sm">View Policy →</button></Link>
        </Row>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '12px 0 0', lineHeight: 1.6 }}>
          ✅ AppointMed is fully GDPR-compliant. We never sell your data to third parties. All medical information is encrypted at rest and in transit.
        </p>
      </Section>

      {/* ── Danger Zone ── */}
      <Section title="Danger Zone" icon="⚠️">
        {!showDeleteConfirm ? (
          <Row label="Delete Account" desc="Permanently delete your account and all data (GDPR Article 17)">
            <button className="btn btn-danger btn-sm" onClick={() => setShowDeleteConfirm(true)}>Delete Account</button>
          </Row>
        ) : (
          <div style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10, padding: 16 }}>
            <p style={{ fontSize: 14, marginBottom: 12, color: '#ef4444', fontWeight: 600 }}>⚠️ This will permanently delete ALL your data including appointments, medical records and payment history. This cannot be undone.</p>
            <div className="form-group">
              <label className="form-label">Type DELETE to confirm</label>
              <input className="form-input" value={deleteInput} onChange={e => setDeleteInput(e.target.value)} placeholder="DELETE" />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-danger" onClick={deleteAccount} disabled={deleteInput !== 'DELETE'}>Confirm Delete</button>
              <button className="btn btn-outline" onClick={() => { setShowDeleteConfirm(false); setDeleteInput(''); }}>Cancel</button>
            </div>
          </div>
        )}
      </Section>
    </div>
  );
};

export default SettingsPage;
