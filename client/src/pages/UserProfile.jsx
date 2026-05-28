import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AvatarInitials from '../components/common/AvatarInitials';
import ProfileCompleteness from '../components/user/ProfileCompleteness';
import { handleApiError } from '../utils/helpers';
import toast from 'react-hot-toast';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const CONDITION_OPTIONS = ['Diabetes', 'Hypertension', 'Asthma', 'Heart Disease', 'Arthritis', 'Thyroid', 'Kidney Disease', 'Epilepsy', 'Depression', 'Anxiety'];
const ALLERGY_OPTIONS = ['Penicillin', 'Aspirin', 'Latex', 'Pollen', 'Dust', 'Nuts', 'Dairy', 'Gluten', 'Shellfish', 'Ibuprofen'];

const Tab = ({ label, active, onClick, icon }) => (
  <button onClick={onClick}
    style={{ padding: '9px 16px', borderRadius: 10, border: active ? '1px solid rgba(99,102,241,0.45)' : '1px solid transparent', cursor: 'pointer', background: active ? 'rgba(99,102,241,0.12)' : 'transparent', color: active ? '#6366f1' : 'rgba(255,255,255,0.45)', fontWeight: active ? 700 : 500, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, transition: 'all .2s', fontFamily: 'inherit' }}>
    {icon} {label}
  </button>
);

const UserProfile = () => {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('basic');
  const [form, setForm] = useState({
    firstName: '', lastName: '', phone: '', bio: '', dateOfBirth: '', gender: '',
    address: '', city: '', pincode: '',
    bloodType: '', height: '', weight: '', allergies: [], conditions: [],
    emergencyName: '', emergencyRelation: '', emergencyPhone: '', emergencyEmail: '',
    emailNotif: true, smsNotif: true, pushNotif: true,
  });
  const [loading, setLoading] = useState(false);

  const [photoPreview, setPhotoPreview] = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    if (user) setForm(f => ({ ...f, ...user, allergies: user.allergies || [], conditions: user.conditions || [] }));
  }, [user]);

  const toggleAllergy = (a) => setForm(f => ({ ...f, allergies: f.allergies.includes(a) ? f.allergies.filter(x => x !== a) : [...f.allergies, a] }));
  const toggleCondition = (c) => setForm(f => ({ ...f, conditions: f.conditions.includes(c) ? f.conditions.filter(x => x !== c) : [...f.conditions, c] }));

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('File too large. Max 5MB'); return; }
    const reader = new FileReader();
    reader.onload = e => setPhotoPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const save = async () => {
    if (!form.firstName?.trim()) { toast.error('First name is required'); return; }
    setLoading(true);
    try {
      // Build a clean JSON payload — backend expects Map<String,Object>
      const payload = {
        firstName:  form.firstName?.trim(),
        lastName:   form.lastName?.trim(),
        phone:      form.phone?.trim(),
        bio:        form.bio?.trim(),
        bloodType:  form.bloodType,
        language:   form.language,
        timezone:   form.timezone,
        emergencyContactName:  form.emergencyName?.trim(),
        emergencyContactPhone: form.emergencyPhone?.trim(),
        notificationPreferences: {
          emailNotif: form.emailNotif,
          smsNotif:   form.smsNotif,
          pushNotif:  form.pushNotif,
        },
      };
      // Only include arrays if they have items (avoid null overwrite)
      if (form.allergies?.length)   payload.allergies   = form.allergies;
      if (form.conditions?.length)  payload.conditions  = form.conditions;

      const res = await api.put('/user/profile', payload);   // ✅ correct endpoint
      updateUser(res.data);
      toast.success('✅ Profile saved!');
    } catch (err) {
      console.error('[UserProfile] Save error:', err.response?.data || err.message);
      toast.error(handleApiError(err));
    } finally { setLoading(false); }
  };

  /* ── Completeness score ── */
  const completeness = (() => {
    const fields = [form.firstName, form.lastName, form.phone, form.bio, form.dateOfBirth, form.gender, form.address, form.bloodType, form.height, form.weight, form.allergies.length, form.conditions.length, form.emergencyName, form.emergencyPhone, photoPreview || user?.photo];
    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
  })();

  const name = `${form.firstName} ${form.lastName}`.trim() || user?.email;

  return (
    <div className="page-content">
      <BackButton />
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: '0 0 4px' }}>My Profile 👤</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Manage your personal and health information</p>
      </div>

      {/* ── Photo & Completeness ── */}
      <div className="card" style={{ padding: 24, marginBottom: 20, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative' }}>
          {photoPreview || user?.photo ? (
            <img src={photoPreview || user.photo} alt="Profile" style={{ width: 90, height: 90, borderRadius: 20, objectFit: 'cover', border: '3px solid #6366f1' }} />
          ) : (
            <AvatarInitials name={name} size={90} />
          )}
          <label style={{ position: 'absolute', bottom: -4, right: -4, background: '#6366f1', color: '#fff', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>
            📷 <input type="file" accept="image/*" hidden onChange={handlePhotoChange} />
          </label>
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: '0 0 2px', fontSize: 20 }}>{name || 'Your Name'}</h3>
          <p style={{ margin: '0 0 10px', color: 'var(--text-muted)', fontSize: 14 }}>{user?.email}</p>
          <ProfileCompleteness score={completeness} />
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--surface-2)', borderRadius: 12, padding: 4, flexWrap: 'wrap' }}>
        {[
          { id: 'basic', label: 'Personal', icon: '👤' },
          { id: 'health', label: 'Health Profile', icon: '🩺' },
          { id: 'emergency', label: 'Emergency', icon: '🆘' },
          { id: 'notif', label: 'Notifications', icon: '🔔' },
        ].map(t => <Tab key={t.id} label={t.label} icon={t.icon} active={tab === t.id} onClick={() => setTab(t.id)} />)}
      </div>

      {/* ── Basic Info ── */}
      {tab === 'basic' && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(18px)", border:"1px solid rgba(255,255,255,0.07)", padding:24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {[['firstName', 'First Name *'], ['lastName', 'Last Name']].map(([k, l]) => (
              <div key={k} style={{ marginBottom:14 }}>
                <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>{l}</label>
                <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form[k] || ''} onChange={e => set(k, e.target.value)} placeholder={k === 'firstName' ? 'John' : 'Doe'} />
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Phone Number</label>
              <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.phone || ''} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Date of Birth</label>
              <input type="date" style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.dateOfBirth || ''} onChange={e => set('dateOfBirth', e.target.value)} />
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Gender</label>
            <select style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.gender || ''} onChange={e => set('gender', e.target.value)}>
              <option value="">Select gender</option>
              {['Male', 'Female', 'Non-binary', 'Prefer not to say'].map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Bio</label>
            <textarea style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} rows={3} value={form.bio || ''} onChange={e => set('bio', e.target.value)} placeholder="Brief description about yourself and your health goals..." />
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Address</label>
            <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.address || ''} onChange={e => set('address', e.target.value)} placeholder="Street, Area" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>City</label>
              <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.city || ''} onChange={e => set('city', e.target.value)} placeholder="Chennai" />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Pincode</label>
              <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.pincode || ''} onChange={e => set('pincode', e.target.value)} placeholder="600001" />
            </div>
          </div>
          <button className="btn btn-primary" onClick={save} disabled={loading}>{loading ? 'Saving...' : '💾 Save Personal Info'}</button>
        </div>
      )}

      {/* ── Health Profile ── */}
      {tab === 'health' && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(18px)", border:"1px solid rgba(255,255,255,0.07)", padding:24 }}>
          <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: 'var(--text-muted)' }}>
            🔒 Your health data is encrypted and only shared with providers you book with.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 20 }}>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Blood Type</label>
              <select style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.bloodType || ''} onChange={e => set('bloodType', e.target.value)}>
                <option value="">Select</option>
                {BLOOD_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Height (cm)</label>
              <input type="number" style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.height || ''} onChange={e => set('height', e.target.value)} placeholder="170" min={50} max={250} />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Weight (kg)</label>
              <input type="number" style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.weight || ''} onChange={e => set('weight', e.target.value)} placeholder="70" min={10} max={300} />
            </div>
          </div>
          {form.height && form.weight && (
            <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '10px 16px', marginBottom: 20, fontSize: 14 }}>
              BMI: <strong>{(form.weight / ((form.height / 100) ** 2)).toFixed(1)}</strong>
              <span style={{ marginLeft: 8, color: (() => { const bmi = form.weight / ((form.height / 100) ** 2); return bmi < 18.5 ? '#3b82f6' : bmi < 25 ? '#10b981' : bmi < 30 ? '#f59e0b' : '#ef4444'; })() }}>
                ({(() => { const bmi = form.weight / ((form.height / 100) ** 2); return bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal ✅' : bmi < 30 ? 'Overweight ⚠️' : 'Obese 🔴'; })()})
              </span>
            </div>
          )}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Allergies (select all that apply)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              {ALLERGY_OPTIONS.map(a => (
                <button key={a} type="button" onClick={() => toggleAllergy(a)} style={{
                  padding: '5px 12px', borderRadius: 20, fontSize: 13, cursor: 'pointer',
                  border: '1px solid ' + (form.allergies.includes(a) ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.08)'),
                  background: form.allergies.includes(a) ? 'rgba(239,68,68,0.1)' : 'transparent',
                  color: form.allergies.includes(a) ? '#ef4444' : 'rgba(255,255,255,0.4)',
                  transition: 'all 0.15s',
                }}>{form.allergies.includes(a) ? '✓ ' : ''}{a}</button>
              ))}
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Existing Conditions</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              {CONDITION_OPTIONS.map(c => (
                <button key={c} type="button" onClick={() => toggleCondition(c)} style={{
                  padding: '5px 12px', borderRadius: 20, fontSize: 13, cursor: 'pointer',
                  border: '1px solid ' + (form.conditions.includes(c) ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)'),
                  background: form.conditions.includes(c) ? 'rgba(99,102,241,0.1)' : 'transparent',
                  color: form.conditions.includes(c) ? '#6366f1' : 'rgba(255,255,255,0.4)',
                  transition: 'all 0.15s',
                }}>{form.conditions.includes(c) ? '✓ ' : ''}{c}</button>
              ))}
            </div>
          </div>
          <button onClick={save} disabled={loading} style={{ marginTop:8, padding:"11px 28px", background:"linear-gradient(135deg,#6366f1,#a855f7)", border:"none", borderRadius:11, color:"#fff", fontWeight:700, fontSize:14, cursor:loading?"not-allowed":"pointer", opacity:loading?0.7:1, fontFamily:"inherit", boxShadow:"0 4px 16px rgba(99,102,241,0.4)" }}>{loading ? "Saving…" : "💾 Save Health Profile"}</button>
        </div>
      )}

      {/* ── Emergency Contact ── */}
      {tab === 'emergency' && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(18px)", border:"1px solid rgba(255,255,255,0.07)", padding:24 }}>
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: '12px 16px', marginBottom: 20, fontSize: 14 }}>
            🆘 This information is only accessed in case of a medical emergency.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Contact Name *</label>
              <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.emergencyName || ''} onChange={e => set('emergencyName', e.target.value)} placeholder="Jane Doe" />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Relationship</label>
              <select style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.emergencyRelation || ''} onChange={e => set('emergencyRelation', e.target.value)}>
                <option value="">Select</option>
                {['Spouse', 'Parent', 'Sibling', 'Child', 'Friend', 'Colleague', 'Other'].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Phone Number *</label>
              <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.emergencyPhone || ''} onChange={e => set('emergencyPhone', e.target.value)} placeholder="+91 98765 43210" />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Email (optional)</label>
              <input type="email" style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", width:"100%", transition:"border-color .2s" }} onFocus={e=>e.target.style.borderColor="rgba(99,102,241,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} value={form.emergencyEmail || ''} onChange={e => set('emergencyEmail', e.target.value)} placeholder="emergency@example.com" />
            </div>
          </div>
          {form.emergencyName && form.emergencyPhone && (
            <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 12, padding: '14px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 28 }}>🆘</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{form.emergencyName}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{form.emergencyRelation} · {form.emergencyPhone}</div>
              </div>
              <span style={{ marginLeft: 'auto', color: '#10b981', fontWeight: 600 }}>✓ Saved</span>
            </div>
          )}
          <button onClick={save} disabled={loading} style={{ padding:"11px 28px", background:"linear-gradient(135deg,#6366f1,#a855f7)", border:"none", borderRadius:11, color:"#fff", fontWeight:700, fontSize:14, cursor:loading?"not-allowed":"pointer", opacity:loading?0.7:1, fontFamily:"inherit", boxShadow:"0 4px 16px rgba(99,102,241,0.4)" }}>{loading ? "Saving…" : "💾 Save Emergency Contact"}</button>
        </div>
      )}

      {/* ── Notification Prefs ── */}
      {tab === 'notif' && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(18px)", border:"1px solid rgba(255,255,255,0.07)", padding:24 }}>
          {[
            ['emailNotif', '📧 Email Notifications', 'Booking confirmations, reminders, receipts'],
            ['smsNotif', '📱 SMS Notifications', 'Appointment reminders via text'],
            ['pushNotif', '🔔 Push Notifications', 'Browser and mobile push alerts'],
          ].map(([k, l, d]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{l}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{d}</div>
              </div>
              <button onClick={() => set(k, !form[k])} style={{ width: 46, height: 26, borderRadius: 13, background: form[k] ? 'linear-gradient(135deg,#6366f1,#a855f7)' : 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' }}>
                <span style={{ position: 'absolute', width: 20, height: 20, borderRadius: '50%', background: '#fff', top: 3, left: form[k] ? 23 : 3, transition: 'left 0.2s' }} />
              </button>
            </div>
          ))}
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 14 }}>For detailed notification settings, visit <button onClick={() => {}} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', textDecoration: 'underline', padding: 0 }}>Settings → Notifications</button></p>
          <button onClick={save} disabled={loading} style={{ marginTop:14, padding:"11px 28px", background:"linear-gradient(135deg,#6366f1,#a855f7)", border:"none", borderRadius:11, color:"#fff", fontWeight:700, fontSize:14, cursor:loading?"not-allowed":"pointer", opacity:loading?0.7:1, fontFamily:"inherit", boxShadow:"0 4px 16px rgba(99,102,241,0.4)" }}>{loading ? "Saving…" : "💾 Save Preferences"}</button>
        </div>
      )}
    </div>
  );
};
export default UserProfile;
