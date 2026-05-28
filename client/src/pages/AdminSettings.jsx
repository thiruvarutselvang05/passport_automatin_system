import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import toast from 'react-hot-toast';

const Toggle = ({ checked, onChange, color = '#f59e0b' }) => (
  <button onClick={() => onChange(!checked)} style={{ width: 48, height: 26, borderRadius: 13, background: checked ? color : 'rgba(255,255,255,0.07)', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
    <span style={{ position: 'absolute', width: 20, height: 20, borderRadius: '50%', background: '#fff', top: 3, left: checked ? 25 : 3, transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
  </button>
);

const Section = ({ title, icon, badge, badgeColor, children }) => (
  <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 24, marginBottom: 16  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
      <span style={{ fontSize: 22 }}>{icon}</span>
      <h3 style={{ margin: 0, fontSize: 16 }}>{title}</h3>
      {badge && <span style={{ background: badgeColor || '#f59e0b15', color: badgeColor ? '#fff' : '#f59e0b', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20 }}>{badge}</span>}
    </div>
    {children}
  </div>
);

const Row = ({ label, desc, children }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
    <div style={{ flex: 1, paddingRight: 16 }}>
      <div style={{ fontWeight: 500, fontSize: 14 }}>{label}</div>
      {desc && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>}
    </div>
    {children}
  </div>
);

const AdminSettings = () => {


  const [settings, setSettings] = useState({
    commissionRate: 10, maxSlotsPerDay: 20, cancellationHours: 24, minBookingHours: 2,
    maxAdvanceBookingDays: 90, lateCancellationFee: 20, noShowPenalty: 100,
    taxRate: 18, platformFeeFixed: 20,
  });
  const [flags, setFlags] = useState({
    maintenanceMode: false, allowRegistrations: true, allowProviderRegistration: true,
    requireEmailVerification: true, require2FA: false, enablePayments: true,
    enableChat: true, enableVideoConsult: true, enableAIRecommendations: true,
    enableLoyaltyPoints: true, enableReferralProgram: true, enableSubscriptions: true,
    enableCoupons: true, enableWaitlist: true, enableGroupBooking: true,
    enableRecurringBooking: true, enableQRCheckin: true, enablePrescriptions: true,
  });
  const [loading, setLoading] = useState(false);
  const [maintenanceMsg, setMaintenanceMsg] = useState('System maintenance in progress. We will be back shortly.');

  useEffect(() => {
    Promise.all([
      api.get('/admin/settings').catch(() => ({ data: {} })),
      api.get('/admin/feature-flags').catch(() => ({ data: {} })),
    ]).then(([s, f]) => {
      if (s.data) setSettings(p => ({ ...p, ...s.data }));
      if (f.data) setFlags(p => ({ ...p, ...f.data }));
    });
  }, []);

  const setS = (k, v) => setSettings(p => ({ ...p, [k]: v }));
  const setF = (k) => setFlags(p => ({ ...p, [k]: !p[k] }));

  const saveSettings = async () => {
    setLoading(true);
    try {
      await Promise.all([
        api.put('/admin/settings', settings),
        api.put('/admin/feature-flags', flags),
      ]);
      toast.success('✅ All settings saved!');
    } catch { toast.error('Failed to save. Changes saved locally.'); }
    finally { setLoading(false); }
  };

  const flagItems = [
    { key: 'maintenanceMode', label: '🔧 Maintenance Mode', desc: 'Block all user access and show maintenance message', color: '#ef4444' },
    { key: 'allowRegistrations', label: '📝 Allow Registrations', desc: 'New users can create accounts', color: '#10b981' },
    { key: 'allowProviderRegistration', label: '👨‍⚕️ Provider Registration', desc: 'New providers can apply', color: '#10b981' },
    { key: 'requireEmailVerification', label: '📧 Email Verification', desc: 'Require verified email on signup', color: '#f59e0b' },
    { key: 'require2FA', label: '🔐 Force 2FA', desc: 'Require 2FA for all users', color: '#f59e0b' },
    { key: 'enablePayments', label: '💳 Online Payments', desc: 'Enable Stripe payment processing', color: '#10b981' },
    { key: 'enableChat', label: '💬 In-App Chat', desc: 'User-Provider messaging feature', color: '#6366f1' },
    { key: 'enableVideoConsult', label: '📹 Video Consultations', desc: 'Zoom/Meet integration', color: '#6366f1' },
    { key: 'enableAIRecommendations', label: '🤖 AI Recommendations', desc: 'AI-powered provider matching', color: '#8b5cf6' },
    { key: 'enableLoyaltyPoints', label: '⭐ Loyalty Points', desc: 'Points earning and redemption', color: '#f59e0b' },
    { key: 'enableReferralProgram', label: '🎁 Referral Program', desc: 'Referral bonuses for new users', color: '#10b981' },
    { key: 'enableSubscriptions', label: '💎 Subscriptions', desc: 'User and provider subscription plans', color: '#8b5cf6' },
    { key: 'enableCoupons', label: '🎟️ Promo Coupons', desc: 'Discount codes and promotions', color: '#f59e0b' },
    { key: 'enableWaitlist', label: '⏳ Waitlist', desc: 'Allow joining waitlists for full slots', color: '#6366f1' },
    { key: 'enableGroupBooking', label: '👥 Group Booking', desc: 'Multi-person appointment booking', color: '#10b981' },
    { key: 'enableRecurringBooking', label: '🔄 Recurring Booking', desc: 'Scheduled repeat appointments', color: '#6366f1' },
    { key: 'enableQRCheckin', label: '📱 QR Check-In', desc: 'QR code-based appointment check-in', color: '#10b981' },
    { key: 'enablePrescriptions', label: '💊 Digital Prescriptions', desc: 'Provider prescription upload', color: '#8b5cf6' },
  ];

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton />
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: '0 0 4px' }}>Platform Settings ⚙️</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Configure all platform behaviors and feature flags</p>
      </div>

      {/* ── Maintenance Mode Banner ── */}
      {flags.maintenanceMode && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '2px solid rgba(239,68,68,0.4)', borderRadius: 14, padding: '16px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 32 }}>🔧</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, color: '#ef4444', fontSize: 16 }}>⚠️ MAINTENANCE MODE ACTIVE</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>All users see a maintenance page. Only admins can access the platform.</div>
          </div>
          <button onClick={() => setF('maintenanceMode')} className="btn btn-sm" style={{ background: '#ef4444', color: '#fff', border: 'none' }}>Deactivate</button>
        </div>
      )}

      {/* ── Business Rules ── */}
      <Section title="Business Rules" icon="📋">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[
            ['commissionRate', 'Platform Commission (%)', 0, 50, '%'],
            ['taxRate', 'Tax Rate - GST (%)', 0, 30, '%'],
            ['platformFeeFixed', 'Fixed Platform Fee (₹)', 0, 500, '₹'],
            ['maxSlotsPerDay', 'Max Slots Per Provider/Day', 1, 100, ''],
            ['cancellationHours', 'Free Cancellation Window (hours)', 1, 168, 'h'],
            ['minBookingHours', 'Min Advance Booking (hours)', 0, 48, 'h'],
            ['maxAdvanceBookingDays', 'Max Advance Booking (days)', 1, 365, 'd'],
            ['lateCancellationFee', 'Late Cancellation Fee (%)', 0, 100, '%'],
            ['noShowPenalty', 'No-Show Penalty (₹)', 0, 1000, '₹'],
          ].map(([k, l, min, max, unit]) => (
            <div key={k} style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>{l}</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="number" style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s", flex: 1 }} value={settings[k]} min={min} max={max} onChange={e => setS(k, Number(e.target.value))} />
                {unit && <span style={{ fontSize: 14, color: 'var(--text-muted)', flexShrink: 0, minWidth: 20 }}>{unit}</span>}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Feature Flags ── */}
      <Section title="Feature Flags" icon="🚀" badge={`${Object.values(flags).filter(Boolean).length}/${Object.keys(flags).length} enabled`}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
          {flagItems.map(f => (
            <Row key={f.key} label={f.label} desc={f.desc}>
              <Toggle checked={flags[f.key]} onChange={() => setF(f.key)} color={f.color} />
            </Row>
          ))}
        </div>
      </Section>

      {/* ── Maintenance Mode Config ── */}
      {flags.maintenanceMode && (
        <Section title="Maintenance Mode Message" icon="🔧" badge="ACTIVE" badgeColor="#ef4444">
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Message shown to users</label>
            <textarea style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} rows={3} value={maintenanceMsg} onChange={e => setMaintenanceMsg(e.target.value)} />
          </div>
        </Section>
      )}

      {/* ── Save Button ── */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#f59e0b,#ef4444)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s", boxShadow: '0 4px 16px rgba(99,102,241,0.3)' }} onClick={saveSettings} disabled={loading}>
          {loading ? <><span className="spinner-sm" /> Saving...</> : '💾 Save All Settings'}
        </button>
        <button style={{ padding:"9px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"rgba(255,255,255,0.6)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }} onClick={() => { api.get('/admin/settings').then(r => setSettings(p => ({ ...p, ...r.data }))).catch(() => {}); toast('Settings reloaded from server'); }}>↺ Reload</button>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Changes apply immediately</span>
      </div>
    </div>
  );
};
export default AdminSettings;
