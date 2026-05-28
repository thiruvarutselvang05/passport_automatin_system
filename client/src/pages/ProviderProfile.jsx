import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AvatarInitials from '../components/common/AvatarInitials';
import { handleApiError } from '../utils/helpers';
import toast from 'react-hot-toast';

const SPECS = [
  'Cardiology','Dermatology','General Medicine','Neurology','Orthopedics',
  'Pediatrics','Psychiatry','Ophthalmology','ENT','Dentistry',
  'Gynecology','Urology','Radiology','Oncology','Endocrinology'
];

const Lbl = ({ children }) => (
  <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase', letterSpacing: '.8px', display: 'block', marginBottom: 7 }}>
    {children}
  </label>
);

const Input = ({ value, onChange, placeholder, type = 'text', min, rows }) => {
  const base = {
    width: '100%', padding: '11px 14px',
    background: 'rgba(8,14,28,0.8)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10, color: 'var(--text)', fontSize: 14,
    outline: 'none', fontFamily: 'inherit',
    boxSizing: 'border-box', transition: 'border-color .2s',
  };
  const handlers = {
    onFocus: e => (e.target.style.borderColor = 'rgba(16,185,129,0.5)'),
    onBlur:  e => (e.target.style.borderColor = 'rgba(255,255,255,0.1)'),
  };
  if (rows) return <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows} style={{ ...base, resize: 'vertical' }} {...handlers} />;
  return <input type={type} value={value} onChange={onChange} placeholder={placeholder} min={min} style={base} {...handlers} />;
};

const Section = ({ title, icon, children }) => (
  <div style={{ borderRadius: 16, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', marginBottom: 18 }}>
    <div style={{ padding: '14px 22px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 9 }}>
      <div style={{ width: 3, height: 16, background: '#10b981', borderRadius: 2, boxShadow: '0 0 8px rgba(16,185,129,0.6)', flexShrink: 0 }} />
      <span style={{ fontSize: 17 }}>{icon}</span>
      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{title}</h3>
    </div>
    <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
  </div>
);

const ProviderProfile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);
  const [form, setForm] = useState({
    firstName: '', lastName: '', phone: '', bio: '',
    specialization: '', experience: '', qualifications: '',
    consultationFee: '', languages: '', clinicName: '',
    address: '', licenseNumber: ''
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    api.get('/provider/profile')
      .then(r => {
        const p = r.data;
        setForm({
          firstName:       p.firstName       || user?.firstName || '',
          lastName:        p.lastName        || user?.lastName  || '',
          phone:           p.phone           || user?.phone     || '',
          bio:             p.bio             || '',
          specialization:  p.specialization  || '',
          experience:      p.experience > 0  ? String(p.experience) : '',
          qualifications:  p.licenseNumber   || '',
          consultationFee: p.consultationFee > 0 ? String(p.consultationFee) : '',
          languages:       p.languages       || '',
          clinicName:      p.clinicName      || '',
          address:         p.address         || '',
          licenseNumber:   p.licenseNumber   || '',
        });
      })
      .catch(() => {
        if (user) setForm(f => ({ ...f, firstName: user.firstName || '', lastName: user.lastName || '', phone: user.phone || '' }));
      })
      .finally(() => setFetching(false));
  }, [user]);

  const save = async () => {
    if (!form.firstName.trim()) { toast.error('First name is required'); return; }
    setLoading(true);
    try {
      const payload = {
        firstName: form.firstName.trim(), lastName: form.lastName.trim(),
        phone: form.phone.trim(), bio: form.bio.trim(),
        specialization: form.specialization,
        clinicName: form.clinicName.trim(), address: form.address.trim(),
        licenseNumber: form.licenseNumber.trim() || form.qualifications.trim(),
        languages: form.languages.trim(),
      };
      const fee = parseFloat(form.consultationFee);
      if (!isNaN(fee) && fee >= 0) payload.consultationFee = fee;
      const exp = parseInt(form.experience, 10);
      if (!isNaN(exp) && exp >= 0) payload.experience = exp;

      await api.put('/provider/profile', payload);
      updateUser({ firstName: payload.firstName, lastName: payload.lastName });
      toast.success('Profile saved! ✅');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setLoading(false); }
  };

  if (fetching) return (
    <div className="page-content">
      <BackButton />
      <div style={{ height: 200, borderRadius: 16, background: 'linear-gradient(90deg,rgba(255,255,255,0.03) 25%,rgba(255,255,255,0.07) 50%,rgba(255,255,255,0.03) 75%)', backgroundSize: '400% 100%', animation: 'skelShimmer 1.4s ease infinite' }} />
    </div>
  );

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ marginBottom: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 5 }}>
          <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#10b981,#06b6d4)', borderRadius: 2, boxShadow: '0 0 10px rgba(16,185,129,0.5)' }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Provider Profile</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>Keep your profile up to date so patients can find and trust you</p>
      </div>

      {/* Avatar hero card */}
      <div style={{ borderRadius: 18, background: 'linear-gradient(135deg,rgba(16,185,129,0.08),rgba(6,182,212,0.05))', border: '1px solid rgba(16,185,129,0.25)', backdropFilter: 'blur(18px)', padding: '24px 26px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#10b981,#06b6d4,transparent)' }} />
        <div style={{ position: 'relative' }}>
          <AvatarInitials name={`${form.firstName} ${form.lastName}`} size={76} />
          <div style={{ position: 'absolute', bottom: 2, right: 2, width: 18, height: 18, borderRadius: '50%', background: '#10b981', border: '2px solid rgba(14,20,32,0.9)', boxShadow: '0 0 6px rgba(16,185,129,0.8)' }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>
            Dr. {form.firstName || 'Your'} {form.lastName || 'Name'}
          </div>
          <div style={{ color: '#10b981', fontWeight: 600, fontSize: 14, marginBottom: 8 }}>
            {form.specialization || 'No specialization set'}
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {[
              form.consultationFee && `₹${form.consultationFee} / visit`,
              form.experience      && `${form.experience} yrs exp`,
              form.clinicName,
            ].filter(Boolean).map(t => (
              <span key={t} style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(16,185,129,0.6)', display: 'inline-block' }} />
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Basic Info */}
      <Section title="Basic Information" icon="👤">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[['firstName','First Name *'],['lastName','Last Name']].map(([k, l]) => (
            <div key={k}>
              <Lbl>{l}</Lbl>
              <Input value={form[k] || ''} onChange={e => set(k, e.target.value)} placeholder={k === 'firstName' ? 'Rajesh' : 'Kumar'} />
            </div>
          ))}
        </div>
        <div>
          <Lbl>Phone Number</Lbl>
          <Input value={form.phone || ''} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" />
        </div>
        <div>
          <Lbl>Professional Bio</Lbl>
          <Input value={form.bio || ''} onChange={e => set('bio', e.target.value)} placeholder="Describe your expertise, approach to patient care, and what makes your practice unique..." rows={3} />
        </div>
      </Section>

      {/* Professional Details */}
      <Section title="Professional Details" icon="🩺">
        <div>
          <Lbl>Specialization</Lbl>
          <select value={form.specialization || ''} onChange={e => set('specialization', e.target.value)}
            style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit', cursor: 'pointer', transition: 'border-color .2s' }}
            onFocus={e => (e.target.style.borderColor = 'rgba(16,185,129,0.5)')}
            onBlur={e =>  (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}>
            <option value="">Select specialization…</option>
            {SPECS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div>
            <Lbl>Years of Experience</Lbl>
            <Input type="number" value={form.experience || ''} onChange={e => set('experience', e.target.value)} placeholder="10" min={0} />
          </div>
          <div>
            <Lbl>Consultation Fee (₹)</Lbl>
            <Input type="number" value={form.consultationFee || ''} onChange={e => set('consultationFee', e.target.value)} placeholder="500" min={0} />
          </div>
        </div>
        <div>
          <Lbl>Qualifications / License No.</Lbl>
          <Input value={form.qualifications || ''} onChange={e => set('qualifications', e.target.value)} placeholder="MBBS, MD Cardiology — MCI-12345" />
        </div>
        <div>
          <Lbl>Languages Spoken</Lbl>
          <Input value={form.languages || ''} onChange={e => set('languages', e.target.value)} placeholder="English, Hindi, Tamil" />
        </div>
      </Section>

      {/* Clinic Details */}
      <Section title="Clinic Details" icon="🏥">
        <div>
          <Lbl>Clinic / Hospital Name</Lbl>
          <Input value={form.clinicName || ''} onChange={e => set('clinicName', e.target.value)} placeholder="Apollo Clinic" />
        </div>
        <div>
          <Lbl>Address</Lbl>
          <Input value={form.address || ''} onChange={e => set('address', e.target.value)} placeholder="123 Main Street, Chennai, Tamil Nadu 600001" />
        </div>
      </Section>

      <button onClick={save} disabled={loading}
        style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: 13, color: '#fff', fontWeight: 700, fontSize: 16, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, boxShadow: '0 6px 24px rgba(16,185,129,0.4)', fontFamily: 'inherit', transition: 'all .25s' }}
        onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 32px rgba(16,185,129,0.55)'; } }}
        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 6px 24px rgba(16,185,129,0.4)'; }}>
        {loading ? 'Saving…' : '💾 Save Profile'}
      </button>
    </div>
  );
};

export default ProviderProfile;
