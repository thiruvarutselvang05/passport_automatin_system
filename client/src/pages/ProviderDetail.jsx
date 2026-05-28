import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AvatarInitials from '../components/common/AvatarInitials';
import BookingWizard from '../components/user/BookingWizard';
import RatingSlider from '../components/common/RatingSlider';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { formatCurrency } from '../utils/helpers';

const ProviderDetail = () => {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const [provider, setProvider] = useState(null);
  const [slots, setSlots]       = useState([]);
  const [reviews, setReviews]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [isFav, setIsFav]       = useState(false);

  useEffect(() => {
    Promise.allSettled([
      api.get(`/providers/${id}`),
      api.get(`/slots/provider/${id}/available`),
      api.get(`/reviews/provider/${id}`),
    ]).then(([p, s, r]) => {
      if (p.status === 'fulfilled') setProvider(p.value.data);
      if (s.status === 'fulfilled') setSlots(s.value.data || []);
      if (r.status === 'fulfilled') setReviews(r.value.data?.content || r.value.data || []);
    }).finally(() => setLoading(false));
  }, [id]);

  const toggleFav = async () => {
    try {
      if (isFav) { await api.delete(`/favourites/${id}`); } else { await api.post('/favourites', { providerId: id }); }
      setIsFav(f => !f);
    } catch { /* silent */ }
  };

  if (loading) return <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton /><SkeletonLoader count={3} /></div>;
  if (!provider) return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <div style={{ padding:'56px 24px', textAlign:'center', borderRadius:18, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize:44, marginBottom:12 }}>🏥</div>
        <h3 style={{ margin:'0 0 8px' }}>Provider not found</h3>
        <button onClick={() => navigate(-1)} style={{ marginTop:16, padding:'9px 22px', background:'linear-gradient(135deg,#00d4ff,#6366f1)', border:'none', borderRadius:10, color:'#fff', fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>Go Back</button>
      </div>
    </div>
  );

  const slotsAvailable = slots.length;
  const avgRating = provider.rating || 0;

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      {showBooking && <BookingWizard provider={provider} slots={slots} onClose={() => setShowBooking(false)} onComplete={() => setShowBooking(false)} />}

      {/* Hero card */}
      <div style={{ borderRadius:20, background:'rgba(14,20,32,0.92)', backdropFilter:'blur(20px)', border:'1px solid rgba(0,212,255,0.18)', overflow:'hidden', marginBottom:20, position:'relative', boxShadow:'0 8px 40px rgba(0,0,0,0.4), 0 0 30px rgba(0,212,255,0.06)' }}>
        <div style={{ height:2, background:'linear-gradient(90deg,transparent,#00d4ff,#6366f1,transparent)' }} />

        {/* Back + fav */}
        <div style={{ padding:'16px 22px 0', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <button onClick={() => navigate(-1)}
            style={{ padding:'7px 16px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:9, color:'rgba(255,255,255,0.6)', fontWeight:600, fontSize:13, cursor:'pointer', fontFamily:'inherit', transition:'all .2s', display:'flex', alignItems:'center', gap:6 }}
            onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(0,212,255,0.4)'; e.currentTarget.style.color='#00d4ff'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'; e.currentTarget.style.color='rgba(255,255,255,0.6)'; }}>
            ← Back
          </button>
          <button onClick={toggleFav}
            style={{ padding:'7px 14px', background: isFav ? 'rgba(236,72,153,0.12)' : 'rgba(255,255,255,0.04)', border:`1px solid ${isFav ? 'rgba(236,72,153,0.4)' : 'rgba(255,255,255,0.1)'}`, borderRadius:9, color: isFav ? '#ec4899' : 'rgba(255,255,255,0.5)', fontWeight:700, fontSize:13, cursor:'pointer', fontFamily:'inherit', transition:'all .2s' }}>
            {isFav ? '❤️ Saved' : '🤍 Save'}
          </button>
        </div>

        {/* Profile section */}
        <div style={{ padding:'20px 24px 24px', display:'flex', gap:22, alignItems:'flex-start', flexWrap:'wrap' }}>
          <div style={{ position:'relative', flexShrink:0 }}>
            <AvatarInitials name={provider.name} photo={provider.photo} size={88} />
            {slotsAvailable > 0 && (
              <div style={{ position:'absolute', bottom:3, right:3, width:16, height:16, borderRadius:'50%', background:'#10b981', border:'2.5px solid rgba(14,20,32,0.92)', boxShadow:'0 0 6px rgba(16,185,129,0.8)' }} />
            )}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ display:'flex', alignItems:'flex-start', gap:12, marginBottom:5 }}>
              <h2 style={{ margin:0, fontSize:'clamp(1.2rem,2.5vw,1.7rem)', fontWeight:800 }}>{provider.name}</h2>
            </div>
            <div style={{ color:'#00d4ff', fontWeight:600, fontSize:14, marginBottom:8 }}>{provider.specialization}</div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
              <RatingSlider value={avgRating} readonly max={5} />
              <span style={{ fontSize:13, color:'rgba(255,255,255,0.4)' }}>({reviews.length} reviews)</span>
            </div>
            <p style={{ color:'rgba(255,255,255,0.55)', fontSize:14, margin:'0 0 16px', lineHeight:1.7 }}>
              {provider.bio || 'Experienced healthcare professional dedicated to delivering quality patient care.'}
            </p>

            {/* Info chips */}
            <div style={{ display:'flex', gap:9, flexWrap:'wrap', marginBottom:20 }}>
              {[
                { icon:'💰', label: formatCurrency(provider.price || provider.consultationFee || 0) + '/slot', color:'#10b981' },
                { icon:'📅', label: slotsAvailable + ' slots', color: slotsAvailable > 0 ? '#00d4ff' : '#ef4444' },
                provider.experience && { icon:'🎓', label: provider.experience + ' yrs exp', color:'#a855f7' },
                provider.clinicName && { icon:'🏥', label: provider.clinicName, color:'#6366f1' },
              ].filter(Boolean).map(chip => (
                <span key={chip.label} style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'5px 12px', borderRadius:20, background:`${chip.color}12`, border:`1px solid ${chip.color}28`, fontSize:12, color:chip.color, fontWeight:600 }}>
                  {chip.icon} {chip.label}
                </span>
              ))}
            </div>

            <button onClick={() => setShowBooking(true)} disabled={slotsAvailable === 0}
              style={{ padding:'13px 32px', background: slotsAvailable === 0 ? 'rgba(255,255,255,0.06)' : 'linear-gradient(135deg,#00d4ff,#6366f1)', border:'none', borderRadius:12, color: slotsAvailable === 0 ? 'rgba(255,255,255,0.3)' : '#fff', fontWeight:700, fontSize:15, cursor: slotsAvailable === 0 ? 'not-allowed' : 'pointer', boxShadow: slotsAvailable === 0 ? 'none' : '0 6px 22px rgba(0,212,255,0.4)', transition:'all .25s', fontFamily:'inherit' }}
              onMouseEnter={e => { if(slotsAvailable > 0) { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 10px 30px rgba(0,212,255,0.55)'; }}}
              onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=slotsAvailable===0?'none':'0 6px 22px rgba(0,212,255,0.4)'; }}>
              {slotsAvailable === 0 ? '⚫ No Slots Available' : '📅 Book Appointment'}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews */}
      {reviews.length > 0 && (
        <div style={{ borderRadius:18, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(16px)', border:'1px solid rgba(255,255,255,0.07)', overflow:'hidden' }}>
          <div style={{ padding:'14px 22px', borderBottom:'1px solid rgba(255,255,255,0.05)', display:'flex', alignItems:'center', gap:9 }}>
            <div style={{ width:3, height:16, background:'#f59e0b', borderRadius:2 }} />
            <h3 style={{ margin:0, fontSize:15, fontWeight:700 }}>Patient Reviews</h3>
            <span style={{ marginLeft:'auto', fontSize:13, color:'rgba(255,255,255,0.4)', fontWeight:600 }}>{reviews.length} total</span>
          </div>
          <div style={{ padding:'8px 0' }}>
            {reviews.slice(0, 5).map((r, i) => (
              <div key={r.id}
                style={{ padding:'14px 22px', borderBottom: i < Math.min(reviews.length,5)-1 ? '1px solid rgba(255,255,255,0.04)' : 'none', transition:'background .15s' }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(245,158,11,0.02)'}
                onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                  <span style={{ fontWeight:700, fontSize:14 }}>{r.userName || 'Patient'}</span>
                  <RatingSlider value={r.rating} readonly max={5} />
                </div>
                <p style={{ margin:0, fontSize:13.5, color:'rgba(255,255,255,0.55)', lineHeight:1.6 }}>{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderDetail;
