import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import PasswordStrength from '../components/common/PasswordStrength';
import PasswordInput from '../components/common/PasswordInput';
import BackButton from '../components/common/BackButton';

/**
 * Feature #21 — Provider registration with specialization
 * Separate registration flow for healthcare providers
 */
const SPECS = ['Cardiology','Dermatology','General Medicine','Neurology','Orthopedics','Pediatrics','Psychiatry','Ophthalmology','ENT','Dentistry','Gynecology','Urology','Radiology','Oncology','Endocrinology'];

const ProviderRegisterPage = () => {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', phone: '',
    specialization: '', licenseNumber: '', clinicName: '', address: '',
    bio: '', experience: '', qualification: ''
  });

  const set = (k) => (e) => setForm(p => ({...p, [k]: e.target.value}));

  const submit = async () => {
    setLoading(true); setError('');
    try {
      await api.post('/auth/register/provider', form);
      nav('/login', { state: { message: 'Registration successful! Pending admin approval.' } });
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    }
    setLoading(false);
  };

  const steps = ['Personal Info', 'Professional', 'Clinic Details'];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <BackButton />
      <div style={{ background: '#fff', borderRadius: 20, padding: '40px', width: '100%', maxWidth: 520, boxShadow: '0 25px 50px rgba(0,0,0,0.15)' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🏥</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#1e293b', margin: 0 }}>Join as Provider</h1>
          <p style={{ color: '#64748b', margin: '8px 0 0', fontSize: 14 }}>Register to start accepting appointments</p>
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
          {steps.map((s, i) => (
            <div key={i} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ height: 4, borderRadius: 4, background: i <= step ? '#6366f1' : '#e2e8f0', marginBottom: 4, transition: 'background .3s' }} />
              <span style={{ fontSize: 11, color: i <= step ? '#6366f1' : '#94a3b8', fontWeight: i <= step ? 600 : 400 }}>{s}</span>
            </div>
          ))}
        </div>

        {error && <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: '#dc2626', fontSize: 14 }}>{error}</div>}

        {/* Step 0: Personal Info */}
        {step === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>First Name *</label>
                <input value={form.firstName} onChange={set('firstName')} className="form-input" placeholder="Priya" />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Last Name *</label>
                <input value={form.lastName} onChange={set('lastName')} className="form-input" placeholder="Sharma" />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Email Address *</label>
              <input type="email" value={form.email} onChange={set('email')} className="form-input" placeholder="doctor@clinic.com" />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Password *</label>
              <PasswordInput value={form.password} onChange={set('password')} placeholder="Create a strong password" autoComplete="new-password" />
              <PasswordStrength password={form.password} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Phone Number *</label>
              <input type="tel" value={form.phone} onChange={set('phone')} className="form-input" placeholder="+91 98765 43210" />
            </div>
          </div>
        )}

        {/* Step 1: Professional */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Specialization *</label>
              <select value={form.specialization} onChange={set('specialization')} className="form-input">
                <option value="">Select specialization</option>
                {SPECS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Medical License Number *</label>
              <input value={form.licenseNumber} onChange={set('licenseNumber')} className="form-input" placeholder="e.g. MH-12345" />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Qualification</label>
              <input value={form.qualification} onChange={set('qualification')} className="form-input" placeholder="MBBS, MD, DM..." />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Years of Experience</label>
              <input type="number" value={form.experience} onChange={set('experience')} className="form-input" placeholder="e.g. 8" min="0" max="60" />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Professional Bio</label>
              <textarea value={form.bio} onChange={set('bio')} className="form-input" rows={3} placeholder="Brief description of your experience and approach..." style={{ resize: 'vertical' }} />
            </div>
          </div>
        )}

        {/* Step 2: Clinic */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Clinic / Hospital Name *</label>
              <input value={form.clinicName} onChange={set('clinicName')} className="form-input" placeholder="Apollo Clinic Chennai" />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Clinic Address</label>
              <textarea value={form.address} onChange={set('address')} className="form-input" rows={2} placeholder="Full address including city and PIN" />
            </div>
            <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 10, padding: 14, fontSize: 13, color: '#0369a1' }}>
              ℹ️ Your application will be reviewed by our team within <strong>2-3 business days</strong>. You'll receive an email once approved.
            </div>
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          {step > 0 && (
            <button onClick={() => setStep(s => s-1)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: 10, fontWeight: 600, cursor: 'pointer', color: '#475569' }}>
              ← Back
            </button>
          )}
          {step < 2 ? (
            <button onClick={() => setStep(s => s+1)} style={{ flex: 2, padding: '12px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: 15 }}>
              Next →
            </button>
          ) : (
            <button onClick={submit} disabled={loading} style={{ flex: 2, padding: '12px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: 15, opacity: loading ? 0.7 : 1 }}>
              {loading ? '⏳ Submitting...' : '🚀 Submit Application'}
            </button>
          )}
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#64748b' }}>
          Already registered? <a href="/login" style={{ color: '#6366f1', fontWeight: 600 }}>Sign in</a>
        </p>
      </div>
    </div>
  );
};

export default ProviderRegisterPage;
