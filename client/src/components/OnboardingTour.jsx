import React, { useState } from 'react';

const steps = [
  { title: 'Welcome to AppointMed! 👋', desc: 'Your smart appointment scheduling platform. Let us show you around.', icon: '🏥' },
  { title: 'Find Providers 🔍', desc: 'Search and discover qualified healthcare providers near you by specialization, rating, or price.', icon: '👨‍⚕️' },
  { title: 'Book Appointments 📅', desc: 'Pick an available slot, add notes, and confirm your booking in seconds.', icon: '📅' },
  { title: 'Get Reminders ⏰', desc: 'We\'ll send you email and push notification reminders 7 days, 24 hours, and 1 hour before.', icon: '🔔' },
  { title: 'Track Everything 📊', desc: 'View your appointment history, payments, and analytics all in one place.', icon: '📊' },
];

const OnboardingTour = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const next = () => { if (step < steps.length - 1) setStep(s => s + 1); else { localStorage.setItem('onboarded', 'true'); onComplete?.(); } };
  const skip = () => { localStorage.setItem('onboarded', 'true'); onComplete?.(); };

  const s = steps[step];

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="card" style={{ maxWidth: 420, width: '100%', padding: 36, textAlign: 'center', animation: 'slideUp 0.3s ease' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>{s.icon}</div>
        <h2 style={{ margin: '0 0 12px', color: 'var(--text)' }}>{s.title}</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 28, lineHeight: 1.6 }}>{s.desc}</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 24 }}>
          {steps.map((_, i) => <div key={i} style={{ width: i === step ? 24 : 8, height: 8, borderRadius: 4, background: i === step ? 'var(--primary)' : 'var(--border)', transition: 'all 0.3s' }} />)}
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-outline" onClick={skip} style={{ flex: 1 }}>Skip</button>
          <button className="btn btn-primary" onClick={next} style={{ flex: 2 }}>{step === steps.length - 1 ? '🚀 Get Started' : 'Next →'}</button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTour;
